import { randomUUID } from 'node:crypto';

/**
 * Host plugin for Marginalia:
 * 1. Creates isolated side-chat sessions (`marginalia-<uuid>`) with the active conversation's
 *    working directory, model, and approval policy without attaching to any left-sidebar workspace.
 * 2. Dynamically injects the live main-conversation transcript into the side-chat's prompt
 *    synchronously (`interpolate: false`) on every step.
 */
export const inject = [
  'connection',
  'sessions',
  'agents',
  'sessionController',
  'systemPrompt',
];

const PLUGIN_VERSION = '0.4.8';

function isCrossSiteOrRelayed(request) {
  const h = request?.headers;
  if (!h || typeof h.get !== 'function') return false;
  if (h.get('x-dsh-via') || h.get('x-dsh-instance')) return true;
  if (String(h.get('sec-fetch-site') || '').toLowerCase() === 'cross-site') return true;
  return false;
}
const MAX_CONTEXT_MESSAGES = 24;
const MAX_CONTEXT_CHARS = 24000;

function extractBlockText(blocks) {
  if (!Array.isArray(blocks)) return '';
  const parts = [];
  for (const block of blocks) {
    if (!block || typeof block !== 'object') continue;
    if (block.type === 'text' && typeof block.text === 'string') {
      parts.push(block.text);
    } else if (block.type === 'tool-call' && typeof block.name === 'string') {
      parts.push(`[Tool call: ${block.name}]`);
    } else if (block.type === 'image') {
      parts.push('[Image]');
    } else if (block.type === 'file' && block.attachment?.name) {
      parts.push(`[File: ${block.attachment.name}]`);
    }
  }
  return parts.join('\n').trim();
}

function formatMessagesTranscript(messages) {
  const lines = [];
  const slice = messages.slice(-MAX_CONTEXT_MESSAGES);
  for (const msg of slice) {
    if (!msg || typeof msg !== 'object') continue;
    if (msg.role === 'user') {
      const text = extractBlockText(msg.content);
      if (text) lines.push(`User: ${text}`);
    } else if (msg.role === 'assistant') {
      const text = extractBlockText(msg.content);
      if (text) lines.push(`Assistant: ${text}`);
    } else if (msg.role === 'tool') {
      const text = extractBlockText(msg.content);
      if (text) {
        const clipped = text.length > 500 ? `${text.slice(0, 500)}…` : text;
        lines.push(`ToolResult: ${clipped}`);
      }
    }
  }
  let joined = lines.join('\n\n');
  if (joined.length > MAX_CONTEXT_CHARS) {
    joined = '…(earlier messages omitted)…\n\n' + joined.slice(-MAX_CONTEXT_CHARS);
  }
  return joined;
}

function formatColdRecordsTranscript(records) {
  const lines = [];
  for (const rec of records) {
    const ev = rec?.event;
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type === 'user/message') {
      const text = extractBlockText(ev.data?.content);
      if (text) lines.push(`User: ${text}`);
    } else if (ev.type === 'assistant/message') {
      const text = extractBlockText(ev.data?.message?.content);
      if (text) lines.push(`Assistant: ${text}`);
    }
  }
  let joined = lines.join('\n\n');
  if (joined.length > MAX_CONTEXT_CHARS) {
    joined = '…(earlier messages omitted)…\n\n' + joined.slice(-MAX_CONTEXT_CHARS);
  }
  return joined;
}

function hasTurnStart(session) {
  if (!session || typeof session.seq !== 'number' || typeof session.eventAt !== 'function') {
    return false;
  }
  for (let seq = session.seq - 1; seq >= 0; seq -= 1) {
    const ev = session.eventAt(seq);
    if (ev?.type === 'turn/start') return true;
  }
  return false;
}

function readLatestEventField(session, eventType, field) {
  if (!session || typeof session.seq !== 'number' || typeof session.eventAt !== 'function') {
    return undefined;
  }
  for (let seq = session.seq - 1; seq >= 0; seq -= 1) {
    const ev = session.eventAt(seq);
    if (ev?.type === eventType && ev.data?.[field] !== undefined) {
      return ev.data[field];
    }
  }
  return undefined;
}

export function apply(ctx) {
  const sideToMain = new Map();
  const cachedTranscripts = new Map();
  const contextDisposers = new Map();

  async function warmColdTranscript(mainSessionId, signal) {
    if (!mainSessionId) return;
    const live = ctx.sessions.get(mainSessionId);
    if (live) {
      cachedTranscripts.set(mainSessionId, formatMessagesTranscript(live.deriveMessages()));
      return;
    }
    try {
      const page = await ctx.sessionController.events(
        { address: { kind: 'session', sessionId: mainSessionId }, maxMessages: MAX_CONTEXT_MESSAGES },
        signal,
      );
      if (Array.isArray(page?.records)) {
        cachedTranscripts.set(mainSessionId, formatColdRecordsTranscript(page.records));
      }
    } catch {
      // Best-effort cold warm.
    }
  }

  function getMainTranscriptSync(mainSessionId) {
    if (!mainSessionId) return '';
    const live = ctx.sessions.get(mainSessionId);
    if (live) {
      const text = formatMessagesTranscript(live.deriveMessages());
      cachedTranscripts.set(mainSessionId, text);
      return text;
    }
    return cachedTranscripts.get(mainSessionId) || '';
  }

  async function resolveMainCwd(mainSessionId, signal) {
    if (mainSessionId) {
      const live = ctx.sessions.get(mainSessionId);
      if (live?.header?.cwd) return live.header.cwd;
      const sq = ctx.get('sessionQuery');
      if (sq && typeof sq.observeSession === 'function') {
        try {
          const obs = await sq.observeSession(mainSessionId, signal);
          try {
            if (obs?.header?.cwd) return obs.header.cwd;
          } finally {
            obs?.[Symbol.dispose]?.();
          }
        } catch {
          // Fallback below.
        }
      }
    }
    return ctx.get('workingDirectory')?.defaultDirectory || process.cwd();
  }

  function attachContextToAgent(agent) {
    if (!agent?.id || !String(agent.id).startsWith('marginalia-')) return;
    if (contextDisposers.has(agent.id)) return;
    const register =
      typeof agent.ctx?.systemPrompt?.context === 'function'
        ? agent.ctx.systemPrompt.context.bind(agent.ctx.systemPrompt)
        : agent.ctx?.systemPrompt?.section?.bind(agent.ctx.systemPrompt);
    if (!register) return;

    const dispose = register({
      name: 'marginalia-main-context',
      order: 250,
      interpolate: false,
      required: true,
      text: () => {
        const mainSessionId = sideToMain.get(agent.id);
        const header = [
          'You are running inside Marginalia, a side-channel conversation docked in the right sidebar of DeepSeek Harness.',
          'The user is asking side questions alongside their active main conversation without cluttering the main thread.',
          'Answer directly and concisely in the user\'s language.',
        ].join(' ');
        if (!mainSessionId) return header;
        const transcript = getMainTranscriptSync(mainSessionId);
        if (!transcript) return header;
        return (
          header +
          '\n\n<main_conversation_context>\n' +
          transcript +
          '\n</main_conversation_context>'
        );
      },
    });
    contextDisposers.set(agent.id, dispose);
  }

  ctx.effect(() => {
    for (const agent of ctx.agents.list()) {
      attachContextToAgent(agent);
    }
    const offCreated = ctx.on('agent/created', ({ agent }) => {
      attachContextToAgent(agent);
    });
    const offDisposed = ctx.on('agent/disposed', ({ agent }) => {
      const dispose = contextDisposers.get(agent.id);
      if (dispose) {
        contextDisposers.delete(agent.id);
        try {
          dispose();
        } catch {
          // Ignore teardown error.
        }
      }
      const linkedMain = sideToMain.get(agent.id);
      sideToMain.delete(agent.id);
      if (linkedMain && !Array.from(sideToMain.values()).includes(linkedMain)) {
        cachedTranscripts.delete(linkedMain);
      }
    });
    return () => {
      offCreated();
      offDisposed();
      for (const dispose of contextDisposers.values()) {
        try {
          dispose();
        } catch {
          // Ignore teardown error.
        }
      }
      contextDisposers.clear();
      sideToMain.clear();
      cachedTranscripts.clear();
    };
  }, 'dsh-plugin-marginalia: context-sections');

  ctx.effect(() => {
    const disposeCreate = ctx.connection.fetch.register({
      path: '/api/marginalia/session',
      methods: ['POST'],
      requestBody: 'buffered',
      async fetch(request) {
        let body = {};
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
        }

        if (isCrossSiteOrRelayed(request)) {
          return Response.json({ error: 'Forbidden: local host session only' }, { status: 403 });
        }
        const mainSessionId = typeof body?.mainSessionId === 'string' ? body.mainSessionId.trim() : '';
        if (mainSessionId.startsWith('marginalia-')) {
          return Response.json({ error: 'Cannot attach side session to another Marginalia session' }, { status: 400 });
        }
        const cwd = await resolveMainCwd(mainSessionId, request.signal);
        await warmColdTranscript(mainSessionId, request.signal);
        const sideId = `marginalia-${randomUUID()}`;

        try {
          await ctx.sessionController.create({
            sessionId: sideId,
            cwd,
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          return Response.json({ error: message || 'Failed to create side session' }, { status: 500 });
        }

        if (mainSessionId) {
          sideToMain.set(sideId, mainSessionId);
        }

        const sideSession = ctx.sessions.get(sideId);
        const liveAgent = ctx.agents.get(sideId);
        if (liveAgent) {
          attachContextToAgent(liveAgent);
        }

        // Inherit current model, approval policy, and sandbox mode from the main session when available
        // without mutating global agentDefaultModel or injecting synthetic user messages.
        if (mainSessionId) {
          const mainAgent = ctx.agents.get(mainSessionId);
          const mainModel = mainAgent?.model?.current?.();
          if (mainModel?.provider && mainModel?.model && liveAgent) {
            try {
              const nextModel = {
                provider: mainModel.provider,
                model: mainModel.model,
                ...(mainModel.reasoningEffort ? { reasoningEffort: mainModel.reasoningEffort } : {}),
              };
              if (typeof liveAgent.model?.select === 'function') {
                liveAgent.model.select(nextModel);
              } else if (typeof ctx.agents?.selectForNextRequest === 'function') {
                ctx.agents.selectForNextRequest(liveAgent, nextModel);
              }
            } catch {
              // Best-effort model sync.
            }
          }
          const mainSession = ctx.sessions.get(mainSessionId);
          const approval = ctx.get?.('approval');
          if (mainSession && sideSession) {
            try {
              const policy =
                approval?.overrideOf?.(mainSession) ??
                readLatestEventField(mainSession, 'approval/policy', 'policy');
              if (policy !== undefined) {
                sideSession.append('approval/policy', { policy });
              }
            } catch {
              // Best-effort policy sync.
            }
            try {
              const sandboxPolicy = ctx.get?.('sandboxPolicy');
              const sandboxMode =
                sandboxPolicy?.overrideOf?.(mainSession) ??
                readLatestEventField(mainSession, 'sandbox/mode', 'mode');
              if (sandboxMode !== undefined) {
                sideSession.append('sandbox/mode', { mode: sandboxMode });
              }
            } catch {
              // Best-effort sandbox sync.
            }
          }
        }

        // Seed one empty completed turn so the session is non-blank (keeps the
        // embedded sidebar composer active even without a workspace attachment)
        // without injecting any synthetic messages into the LLM history.
        if (sideSession && !hasTurnStart(sideSession)) {
          sideSession.append('turn/start', { turn: 1 });
          sideSession.append('turn/end', { turn: 1, reason: { kind: 'completed' } });
        }

        return Response.json({ sessionId: sideId, hostVersion: PLUGIN_VERSION });
      },
    });

    const disposeLink = ctx.connection.fetch.register({
      path: '/api/marginalia/link',
      methods: ['POST'],
      requestBody: 'buffered',
      async fetch(request) {
        let body = {};
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
        }
        const sideSessionId = typeof body?.sideSessionId === 'string' ? body.sideSessionId.trim() : '';
        const mainSessionId = typeof body?.mainSessionId === 'string' ? body.mainSessionId.trim() : '';
        if (isCrossSiteOrRelayed(request)) {
          return Response.json({ ok: false, error: 'Forbidden: local host session only' }, { status: 403 });
        }
        if (!sideSessionId || !mainSessionId || !sideSessionId.startsWith('marginalia-') || mainSessionId.startsWith('marginalia-')) {
          return Response.json({ ok: false, error: 'Invalid sideSessionId or mainSessionId' }, { status: 400 });
        }
        sideToMain.set(sideSessionId, mainSessionId);
        await warmColdTranscript(mainSessionId, request.signal);
        const liveAgent = ctx.agents.get(sideSessionId);
        if (liveAgent) {
          attachContextToAgent(liveAgent);
        }
        return Response.json({ ok: true, hostVersion: PLUGIN_VERSION });
      },
    });

    return () => {
      void disposeCreate();
      void disposeLink();
    };
  }, 'dsh-plugin-marginalia: routes');
}
