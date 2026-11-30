/**
 * Host plugin for Marginalia: exposes an authenticated SSE endpoint `/api/marginalia/ask`
 * that answers side-channel questions using the active session's conversation context
 * and configured model without mutating the main session log.
 */

export const inject = ['connection', 'sessions', 'llm', 'agentDefaultModel'];

const MAX_CONTEXT_MESSAGES = 24;
const MAX_CONTEXT_CHARS = 24000;
const MAX_HISTORY_TURNS = 12;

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
        const clipped = text.length > 600 ? `${text.slice(0, 600)}…` : text;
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

function sseLine(payload) {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

export function apply(ctx) {
  ctx.effect(() => {
    const disposeRoute = ctx.connection.fetch.register({
      path: '/api/marginalia/ask',
      methods: ['POST'],
      requestBody: 'buffered',
      async fetch(request) {
        let body;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
        }

        const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
        const question = typeof body?.question === 'string' ? body.question.trim() : '';
        const includeContext = body?.includeContext !== false;
        const rawHistory = Array.isArray(body?.history) ? body.history : [];
        const rawQuotes = Array.isArray(body?.quotes)
          ? body.quotes.filter((q) => typeof q === 'string' && q.trim()).map((q) => q.trim().slice(0, 4000))
          : [];
        const requestedModel =
          body?.model && typeof body.model === 'object' && body.model.provider && body.model.model
            ? {
                provider: String(body.model.provider),
                model: String(body.model.model),
                ...(body.model.reasoningEffort ? { reasoningEffort: String(body.model.reasoningEffort) } : {}),
              }
            : undefined;

        if (!question && rawQuotes.length === 0) {
          return Response.json({ error: 'Question is required' }, { status: 400 });
        }

        let transcript = '';
        let modelConfig;

        if (sessionId) {
          const liveSession = ctx.sessions.get(sessionId);
          if (liveSession) {
            modelConfig = liveSession.requestHeader()?.config;
            if (includeContext) {
              transcript = formatMessagesTranscript(liveSession.deriveMessages());
            }
          } else if (includeContext) {
            const sc = ctx.get('sessionController');
            if (sc && typeof sc.events === 'function') {
              try {
                const page = await sc.events(
                  { address: { kind: 'session', sessionId }, maxMessages: MAX_CONTEXT_MESSAGES },
                  request.signal,
                );
                if (Array.isArray(page?.records)) {
                  transcript = formatColdRecordsTranscript(page.records);
                }
              } catch {
                // Best effort; proceed without transcript if cold read fails.
              }
            }
          }
        }

        if (requestedModel) {
          modelConfig = requestedModel;
        }

        if (!modelConfig?.provider || !modelConfig?.model) {
          modelConfig = ctx.agentDefaultModel.currentSelection();
        }

        if (!modelConfig?.provider || !modelConfig?.model) {
          return Response.json(
            { error: 'No active model configured. Select or configure a model first.' },
            { status: 400 },
          );
        }

        const systemParts = [
          'You are Marginalia, a concise side-channel Q&A assistant docked in the right sidebar of DeepSeek Harness.',
          'The user is asking a side question about their ongoing main conversation without wanting to interrupt or clutter the main thread.',
          'Answer clearly, directly, and in the same language as the user\'s question.',
        ];
        if (includeContext && transcript) {
          systemParts.push(
            'Here is the recent transcript of the main conversation for reference:\n\n<main_conversation>\n' +
              transcript +
              '\n</main_conversation>',
          );
        } else if (includeContext) {
          systemParts.push('The main conversation currently has no messages yet.');
        }

        const messages = [];
        for (const item of rawHistory.slice(-MAX_HISTORY_TURNS)) {
          if (!item || typeof item !== 'object') continue;
          const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
          const text = typeof item.text === 'string' ? item.text.trim() : '';
          if (!role || !text) continue;
          messages.push({
            role,
            content: [{ type: 'text', text }],
          });
        }
        const userText =
          rawQuotes.length > 0
            ? rawQuotes.map((q, i) => `> [Selected excerpt ${i + 1}]\n> ${q.replace(/\n/g, '\n> ')}`).join('\n\n') +
              '\n\n' +
              (question || 'Please explain the selected excerpt(s).')
            : question;

        messages.push({
          role: 'user',
          content: [{ type: 'text', text: userText }],
        });

        let prepared;
        try {
          prepared = await ctx.llm.prepareCall(
            {
              provider: modelConfig.provider,
              model: modelConfig.model,
              ...(modelConfig.reasoningEffort ? { reasoningEffort: modelConfig.reasoningEffort } : {}),
            },
            request.signal,
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          return Response.json({ error: message || 'Failed to prepare model call' }, { status: 500 });
        }

        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            const send = (obj) => {
              try {
                controller.enqueue(encoder.encode(sseLine(obj)));
              } catch {
                // Stream already closed.
              }
            };
            send({
              type: 'meta',
              provider: prepared.config.provider,
              model: prepared.config.model,
              hasContext: Boolean(transcript),
            });
            try {
              const chunks = prepared.stream({
                provider: prepared.config.provider,
                model: prepared.config.model,
                ...(prepared.config.reasoningEffort ? { reasoningEffort: prepared.config.reasoningEffort } : {}),
                system: systemParts.join('\n\n'),
                messages,
                signal: request.signal,
              });
              for await (const chunk of chunks) {
                if (request.signal.aborted) break;
                if (chunk.type === 'text-delta' && chunk.text) {
                  send({ type: 'delta', text: chunk.text });
                } else if (chunk.type === 'reasoning-delta' && chunk.text) {
                  send({ type: 'reasoning', text: chunk.text });
                } else if (chunk.type === 'finish') {
                  if (chunk.reason?.kind === 'error') {
                    send({
                      type: 'error',
                      message: chunk.reason.failure?.message || 'Model stream error',
                    });
                  }
                }
              }
              send({ type: 'done' });
            } catch (err) {
              if (!request.signal.aborted) {
                const message = err instanceof Error ? err.message : String(err);
                send({ type: 'error', message: message || 'Stream failed' });
              }
            } finally {
              try {
                controller.close();
              } catch {
                // Ignore double close.
              }
            }
          },
        });

        return new Response(stream, {
          status: 200,
          headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            'X-Accel-Buffering': 'no',
          },
        });
      },
    });

    return () => {
      void disposeRoute();
    };
  }, 'dsh-plugin-marginalia: route');
}
