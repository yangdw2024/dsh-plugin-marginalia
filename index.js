import { randomUUID } from 'node:crypto';

/**
 * Host plugin for Marginalia:
 * 1. Creates isolated side-chat sessions (`marginalia-<uuid>`) with the active conversation's
 *    working directory and without attaching them to any left-sidebar workspace.
 * 2. Dynamically injects the live main-conversation transcript into the side-chat's system prompt
 *    on every step so side questions always see up-to-date context without cluttering the thread.
 */
export const inject = [
  'connection',
  'sessions',
  'agents',
  'agentDefaultModel',
  'sessionController',
  'systemPrompt',
];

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

export function apply(ctx) {
  const sideToMain = new Map();
  const contextSections = new Map();

  async function resolveMainTranscript(mainSessionId, signal) {
    if (!mainSessionId) return '';
    const live = ctx.sessions.get(mainSessionId);
    if (live) {
      return formatMessagesTranscript(live.deriveMessages());
    }
    try {
      const page = await ctx.sessionController.events(
        { address: { kind: 'session', sessionId: mainSessionId }, maxMessages: MAX_CONTEXT_MESSAGES },
        signal,
      );
      if (Array.isArray(page?.records)) {
        return formatColdRecordsTranscript(page.records);
      }
    } catch {
      // Ignore cold read failure.
    }
    return '';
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
    if (contextSections.has(agent.id)) return;
    const disposeSection = agent.ctx.systemPrompt.section({
      name: 'marginalia-main-context',
      order: 45,
      text: async (assembleCtx) => {
        const mainSessionId = sideToMain.get(agent.id);
        if (!mainSessionId) return '';
        const transcript = await resolveMainTranscript(mainSessionId, assembleCtx?.signal);
        const header = [
          'You are running inside Marginalia, a side-channel conversation docked in the right sidebar of DeepSeek Harness.',
          'The user is asking side questions alongside their active main conversation without cluttering the main thread.',
          'Answer directly and concisely in the user\'s language.',
        ].join(' ');
        if (!transcript) return header;
        return (
          header +
          '\n\n<main_conversation_context>\n' +
          transcript +
          '\n</main_conversation_context>'
        );
      },
    });
    contextSections.set(agent.id, disposeSection);
  }

  ctx.effect(() => {
    for (const agent of ctx.agents.list()) {
      attachContextToAgent(agent);
    }
    const offCreated = ctx.on('agent/created', ({ agent }) => {
      attachContextToAgent(agent);
    });
    const offDisposed = ctx.on('agent/disposed', ({ agent }) => {
      const dispose = contextSections.get(agent.id);
      if (dispose) {
        contextSections.delete(agent.id);
        try {
          dispose();
        } catch {
          // Ignore teardown error.
        }
      }
    });
    return () => {
      offCreated();
      offDisposed();
      for (const dispose of contextSections.values()) {
        try {
          dispose();
        } catch {
          // Ignore teardown error.
        }
      }
      contextSections.clear();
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

        const mainSessionId = typeof body?.mainSessionId === 'string' ? body.mainSessionId.trim() : '';
        const cwd = await resolveMainCwd(mainSessionId, request.signal);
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

        // Seed one empty completed turn so the session is non-blank (keeps the
        // embedded sidebar composer active even without a workspace attachment)
        // without injecting any synthetic messages into the LLM history.
        if (sideSession && sideSession.seq === 0) {
          sideSession.append('turn/start', { turn: 1 });
          sideSession.append('turn/end', { turn: 1, reason: { kind: 'completed' } });
        }

        return Response.json({ sessionId: sideId });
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
        if (!sideSessionId || !mainSessionId) {
          return Response.json({ ok: false }, { status: 400 });
        }
        sideToMain.set(sideSessionId, mainSessionId);
        const liveAgent = ctx.agents.get(sideSessionId);
        if (liveAgent) {
          attachContextToAgent(liveAgent);
        }
        return Response.json({ ok: true });
      },
    });

    return () => {
      void disposeCreate();
      void disposeLink();
    };
  }, 'dsh-plugin-marginalia: routes');
}
