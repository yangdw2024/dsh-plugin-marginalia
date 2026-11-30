window.__ModuleLoader__.load({
  id: 'dsh-plugin-marginalia',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PLUGIN_ID = 'dsh-plugin-marginalia';
    const TAB_KIND = 'marginalia';
    const STORAGE_PREFIX = 'dsh.marginalia.v1.';
    const MAX_STORED_MESSAGES = 40;

    const en = {
      'tab.title': 'Marginalia',
      'guide.title': 'Marginalia',
      'guide.description': 'Ask side-channel questions about the main conversation',
      'header.tooltip': 'Ask Marginalia (Sidebar Q&A)',
      'mode.side': 'Side-Ask',
      'mode.main': 'To Main Chat',
      'context.on': 'With main context',
      'context.off': 'No main context',
      'clear': 'Clear',
      'empty.title': 'Ask anything without interrupting',
      'empty.subtitle.side': 'Side-Ask reads the main conversation context and answers here in the sidebar without cluttering the main thread.',
      'empty.subtitle.main': 'Send a prompt directly into the main conversation queue from the sidebar.',
      'chip.summarize': 'Summarize progress so far',
      'chip.explain': 'Explain the latest response',
      'chip.next': 'What should we do next?',
      'placeholder.side': 'Ask a side question about this conversation…',
      'placeholder.main': 'Send a message to the main conversation…',
      'send': 'Send',
      'stop': 'Stop',
      'copy': 'Copy',
      'copied': 'Copied',
      'promote': 'Send to main',
      'sentToMain': 'Sent to main conversation',
      'thinking': 'Thinking…',
      'error.noSession': 'Open or start a conversation first.',
      'error.sendFailed': 'Failed to send request',
      'hint.enter': 'Enter to send · Shift+Enter for newline',
    };

    const zh = {
      'tab.title': '旁注问',
      'guide.title': '旁注问 Marginalia',
      'guide.description': '在侧边栏向主对话提问，不打断主流程',
      'header.tooltip': '打开旁注问 (Marginalia)',
      'mode.side': '旁注提问',
      'mode.main': '直发主对话',
      'context.on': '携带主对话上下文',
      'context.off': '仅独立提问',
      'clear': '清空',
      'empty.title': '随时旁注提问，不打扰主对话',
      'empty.subtitle.side': '「旁注提问」会读取当前主对话上下文并在此处独立回答，不会污染或打断主对话。',
      'empty.subtitle.main': '「直发主对话」会将你的问题直接排队或插队发送到主会话中。',
      'chip.summarize': '总结目前为止的进展',
      'chip.explain': '解释一下刚才的回复',
      'chip.next': '接下来建议做什么？',
      'placeholder.side': '针对当前主对话提个旁注问题…',
      'placeholder.main': '直接发送消息到主对话…',
      'send': '发送',
      'stop': '停止',
      'copy': '复制',
      'copied': '已复制',
      'promote': '发到主对话',
      'sentToMain': '已发送到主对话',
      'thinking': '思考中…',
      'error.noSession': '请先打开或创建一个会话。',
      'error.sendFailed': '发送失败',
      'hint.enter': 'Enter 发送 · Shift+Enter 换行',
    };

    const CSS = `
      .mg-header-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease;
      }
      .mg-header-btn:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .mg-root {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.5;
      }
      .mg-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
        border-bottom: 1px solid var(--dsw-alias-border-l1);
        flex-wrap: wrap;
      }
      .mg-seg {
        display: inline-flex;
        padding: 2px;
        border-radius: 8px;
        background: var(--dsw-alias-bg-layer-2);
        border: 1px solid var(--dsw-alias-border-l1);
      }
      .mg-seg-btn {
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        font-weight: 500;
        padding: 4px 10px;
        border-radius: 6px;
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease;
      }
      .mg-seg-btn.is-active {
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
      }
      .mg-toolbar-right {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .mg-pill-btn {
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
        font-size: 11.5px;
        padding: 3px 8px;
        border-radius: 999px;
        cursor: pointer;
        transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
      }
      .mg-pill-btn:hover {
        border-color: var(--dsw-alias-border-l2);
        color: var(--dsw-alias-label-primary);
      }
      .mg-pill-btn.is-on {
        border-color: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-brand-primary);
      }
      .mg-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .mg-empty {
        margin: auto 0;
        padding: 18px 12px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .mg-empty-title {
        font-size: 14px;
        font-weight: 600;
        color: var(--dsw-alias-label-primary);
      }
      .mg-empty-sub {
        font-size: 12px;
        color: var(--dsw-alias-label-secondary);
        max-width: 280px;
      }
      .mg-chips {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
        margin-top: 4px;
      }
      .mg-chip {
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font-size: 12px;
        padding: 5px 10px;
        border-radius: 999px;
        cursor: pointer;
        transition: border-color 0.15s ease, background-color 0.15s ease;
      }
      .mg-chip:hover {
        border-color: var(--dsw-alias-brand-primary);
        background: var(--dsw-alias-bg-layer-2);
      }
      .mg-msg {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .mg-msg.is-user {
        align-items: flex-end;
      }
      .mg-msg.is-assistant {
        align-items: flex-start;
      }
      .mg-bubble {
        max-width: 92%;
        padding: 8px 11px;
        border-radius: 12px;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .mg-msg.is-user .mg-bubble {
        background: var(--dsw-alias-bg-layer-2);
        border: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-label-primary);
      }
      .mg-msg.is-assistant .mg-bubble {
        background: var(--dsw-alias-bg-layer-1);
        border: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-label-primary);
      }
      .mg-msg.is-error .mg-bubble {
        border-color: var(--dsw-alias-state-error-primary);
        color: var(--dsw-alias-state-error-primary);
      }
      .mg-msg-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: var(--dsw-alias-label-secondary);
        padding: 0 2px;
      }
      .mg-action-link {
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        padding: 0;
        cursor: pointer;
      }
      .mg-action-link:hover {
        color: var(--dsw-alias-brand-primary);
      }
      .mg-notice {
        margin: 0 12px 6px;
        padding: 6px 10px;
        border-radius: 8px;
        font-size: 12px;
        background: var(--dsw-alias-bg-layer-2);
        border: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-state-success-primary);
      }
      .mg-notice.is-error {
        color: var(--dsw-alias-state-error-primary);
        border-color: var(--dsw-alias-state-error-primary);
      }
      .mg-header-btn:focus-visible,
      .mg-seg-btn:focus-visible,
      .mg-pill-btn:focus-visible,
      .mg-chip:focus-visible,
      .mg-action-link:focus-visible,
      .mg-send-btn:focus-visible,
      .mg-stop-btn:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
      }
      .mg-composer {
        padding: 10px 12px 12px;
        border-top: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-base);
      }
      .mg-input-box {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1);
      }
      .mg-input-box:focus-within {
        border-color: var(--dsw-alias-brand-primary);
      }
      .mg-textarea {
        width: 100%;
        min-height: 44px;
        max-height: 150px;
        resize: none;
        border: none;
        outline: none;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        font-size: 13px;
        line-height: 1.45;
      }
      .mg-textarea::placeholder {
        color: var(--dsw-alias-label-secondary);
      }
      .mg-composer-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .mg-hint {
        font-size: 11px;
        color: var(--dsw-alias-label-secondary);
      }
      .mg-send-btn {
        border: none;
        border-radius: 8px;
        padding: 5px 12px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        background: var(--dsw-alias-brand-primary);
        color: #ffffff;
        transition: opacity 0.15s ease;
      }
      .mg-send-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .mg-stop-btn {
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 8px;
        padding: 5px 12px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
    `;

    function MarginaliaGlyph(props) {
      const size = props?.size || 16;
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          className: props?.className,
          'aria-hidden': true,
        },
        h('rect', { x: 3.5, y: 4, width: 9.5, height: 16, rx: 2 }),
        h('path', { d: 'M6.5 8.5h3.5M6.5 12h3.5M6.5 15.5h2' }),
        h('path', { d: 'M14 7.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1.8L15 17.5V15.5a1.5 1.5 0 0 1-1-1.4V7.5z' }),
      );
    }

    function loadStoredMessages(sessionId) {
      if (!sessionId) return [];
      try {
        const raw = window.localStorage.getItem(STORAGE_PREFIX + sessionId);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    function saveStoredMessages(sessionId, messages) {
      if (!sessionId) return;
      try {
        const compact = messages.slice(-MAX_STORED_MESSAGES).map((m) => ({
          id: m.id,
          role: m.role,
          text: m.text,
          model: m.model,
          error: m.error,
        }));
        window.localStorage.setItem(STORAGE_PREFIX + sessionId, JSON.stringify(compact));
      } catch {
        // Ignore storage quota errors.
      }
    }

    function makeId() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return 'mg-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'remote'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register('marginalia', { en, zh }), 'marginalia: locale');
        const t = ctx.locale.bind('marginalia');

        ctx.effect(() => {
          const styleEl = document.createElement('style');
          styleEl.setAttribute('data-marginalia-styles', 'true');
          styleEl.textContent = CSS;
          document.head.appendChild(styleEl);
          return () => {
            styleEl.remove();
          };
        }, 'marginalia: styles');

        ctx.effect(
          () =>
            ctx.sidebarRightTabs.register({
              id: PLUGIN_ID,
              kind: TAB_KIND,
              priority: 'extension',
              keepMounted: true,
              title: () => t('tab.title'),
              guide: [
                {
                  id: 'open',
                  order: 45,
                  title: () => t('guide.title'),
                  description: () => t('guide.description'),
                  icon: MarginaliaGlyph,
                },
              ],
            }),
          'marginalia: tab-type',
        );

        function HeaderTrigger() {
          const [, setTick] = React.useState(0);
          React.useEffect(() => ctx.locale.subscribe(() => setTick((v) => v + 1)), []);
          const label = t('header.tooltip');
          return h(
            'button',
            {
              type: 'button',
              className: 'mg-header-btn',
              title: label,
              'aria-label': label,
              onClick: () => {
                ctx.sidebarRight.openTab(TAB_KIND);
              },
            },
            h(MarginaliaGlyph, { size: 16 }),
          );
        }

        function MarginaliaBody(props) {
          const sessionId = props?.sessionId;
          const sessionStatus = typeof props?.useSessionStatus === 'function' ? props.useSessionStatus() : undefined;
          const isMainRunning = Boolean(sessionStatus?.running);

          const [, setLocaleTick] = React.useState(0);
          React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick((v) => v + 1)), []);

          const [mode, setMode] = React.useState('side');
          const [includeContext, setIncludeContext] = React.useState(true);
          const [messages, setMessages] = React.useState(() => loadStoredMessages(sessionId));
          const [draft, setDraft] = React.useState('');
          const [streaming, setStreaming] = React.useState(false);
          const [copiedId, setCopiedId] = React.useState(null);
          const [notice, setNotice] = React.useState(null);

          const abortRef = React.useRef(null);
          const scrollRef = React.useRef(null);
          const textareaRef = React.useRef(null);

          React.useEffect(() => {
            if (abortRef.current) {
              abortRef.current.abort();
              abortRef.current = null;
            }
            setStreaming(false);
            setMessages(loadStoredMessages(sessionId));
          }, [sessionId]);

          React.useEffect(() => {
            if (!streaming) {
              saveStoredMessages(sessionId, messages);
            }
          }, [sessionId, messages, streaming]);

          React.useEffect(() => {
            if (scrollRef.current) {
              scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
          }, [messages, streaming]);

          React.useEffect(() => {
            return () => {
              if (abortRef.current) {
                abortRef.current.abort();
                abortRef.current = null;
              }
            };
          }, []);

          function showNotice(text, isError) {
            const entry = { text, isError: Boolean(isError) };
            setNotice(entry);
            window.setTimeout(() => {
              setNotice((curr) => (curr === entry ? null : curr));
            }, 2400);
          }

          async function sendToMainChat(text) {
            const trimmed = text.trim();
            if (!trimmed) return;
            if (!sessionId) {
              showNotice(t('error.noSession'), true);
              return;
            }
            const promptFn = ctx.remote?.session?.prompt;
            if (typeof promptFn !== 'function') {
              showNotice(t('error.sendFailed'), true);
              return;
            }
            try {
              await promptFn({
                requestId: makeId(),
                sessionId,
                mode: isMainRunning ? 'steer' : 'queue',
                content: [{ type: 'text', text: trimmed }],
              });
              showNotice(t('sentToMain'), false);
            } catch (err) {
              const msg = err instanceof Error ? err.message : String(err);
              showNotice(msg || t('error.sendFailed'), true);
            }
          }

          async function handleSubmit(overrideText) {
            const text = (typeof overrideText === 'string' ? overrideText : draft).trim();
            if (!text || streaming) return;

            if (mode === 'main') {
              setDraft('');
              await sendToMainChat(text);
              return;
            }

            if (!overrideText) setDraft('');
            const userMsg = { id: makeId(), role: 'user', text };
            const assistantId = makeId();
            const assistantMsg = { id: assistantId, role: 'assistant', text: '' };

            const priorHistory = messages
              .filter((m) => !m.error && m.text)
              .map((m) => ({ role: m.role, text: m.text }));

            setMessages((prev) => [...prev, userMsg, assistantMsg]);
            setStreaming(true);

            const controller = new AbortController();
            abortRef.current = controller;

            try {
              const res = await fetch('/api/marginalia/ask', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  sessionId: sessionId || '',
                  question: text,
                  includeContext,
                  history: priorHistory,
                }),
                signal: controller.signal,
              });

              if (!res.ok || !res.body) {
                let errMsg = t('error.sendFailed');
                try {
                  const errJson = await res.json();
                  if (errJson?.error) errMsg = errJson.error;
                } catch {
                  // Ignore JSON parse failure.
                }
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, text: errMsg, error: true } : m)),
                );
                return;
              }

              const reader = res.body.getReader();
              const decoder = new TextDecoder();
              let buffer = '';
              let modelLabel = '';

              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const frames = buffer.split('\n\n');
                buffer = frames.pop() || '';
                for (const frame of frames) {
                  const line = frame.trim();
                  if (!line.startsWith('data:')) continue;
                  const jsonText = line.slice(5).trim();
                  if (!jsonText) continue;
                  let ev;
                  try {
                    ev = JSON.parse(jsonText);
                  } catch {
                    continue;
                  }
                  if (ev.type === 'meta' && ev.model) {
                    modelLabel = ev.model;
                  } else if (ev.type === 'delta' && ev.text) {
                    setMessages((prev) =>
                      prev.map((m) =>
                        m.id === assistantId
                          ? { ...m, text: m.text + ev.text, model: modelLabel || m.model }
                          : m,
                      ),
                    );
                  } else if (ev.type === 'error') {
                    setMessages((prev) =>
                      prev.map((m) =>
                        m.id === assistantId
                          ? { ...m, text: ev.message || t('error.sendFailed'), error: true }
                          : m,
                      ),
                    );
                  }
                }
              }
            } catch (err) {
              if (!controller.signal.aborted) {
                const msg = err instanceof Error ? err.message : String(err);
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, text: msg || t('error.sendFailed'), error: true } : m,
                  ),
                );
              }
            } finally {
              abortRef.current = null;
              setStreaming(false);
              setMessages((prev) => prev.filter((m) => !(m.id === assistantId && !m.text)));
            }
          }

          function handleStop() {
            if (abortRef.current) {
              abortRef.current.abort();
              abortRef.current = null;
            }
            setStreaming(false);
            setMessages((prev) => prev.filter((m) => !(m.role === 'assistant' && !m.text)));
          }

          function handleCopy(msg) {
            if (!msg?.text || !navigator.clipboard) return;
            navigator.clipboard.writeText(msg.text).then(() => {
              setCopiedId(msg.id);
              window.setTimeout(() => {
                setCopiedId((curr) => (curr === msg.id ? null : curr));
              }, 1600);
            }).catch(() => {});
          }

          const chips = [t('chip.summarize'), t('chip.explain'), t('chip.next')];

          return h(
            'div',
            { className: 'mg-root' },
            h(
              'div',
              { className: 'mg-toolbar' },
              h(
                'div',
                { className: 'mg-seg', role: 'tablist' },
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'tab',
                    'aria-selected': mode === 'side',
                    className: 'mg-seg-btn' + (mode === 'side' ? ' is-active' : ''),
                    onClick: () => setMode('side'),
                  },
                  t('mode.side'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'tab',
                    'aria-selected': mode === 'main',
                    className: 'mg-seg-btn' + (mode === 'main' ? ' is-active' : ''),
                    onClick: () => setMode('main'),
                  },
                  t('mode.main'),
                ),
              ),
              h(
                'div',
                { className: 'mg-toolbar-right' },
                mode === 'side'
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'mg-pill-btn' + (includeContext ? ' is-on' : ''),
                        onClick: () => setIncludeContext((v) => !v),
                      },
                      includeContext ? t('context.on') : t('context.off'),
                    )
                  : null,
                messages.length > 0 && !streaming
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'mg-pill-btn',
                        onClick: () => {
                          setMessages([]);
                          saveStoredMessages(sessionId, []);
                        },
                      },
                      t('clear'),
                    )
                  : null,
              ),
            ),
            h(
              'div',
              { className: 'mg-scroll', ref: scrollRef },
              messages.length === 0
                ? h(
                    'div',
                    { className: 'mg-empty' },
                    h('div', { className: 'mg-empty-title' }, t('empty.title')),
                    h(
                      'div',
                      { className: 'mg-empty-sub' },
                      mode === 'side' ? t('empty.subtitle.side') : t('empty.subtitle.main'),
                    ),
                    mode === 'side'
                      ? h(
                          'div',
                          { className: 'mg-chips' },
                          chips.map((chip) =>
                            h(
                              'button',
                              {
                                key: chip,
                                type: 'button',
                                className: 'mg-chip',
                                onClick: () => handleSubmit(chip),
                              },
                              chip,
                            ),
                          ),
                        )
                      : null,
                  )
                : messages.map((msg) =>
                    h(
                      'div',
                      {
                        key: msg.id,
                        className:
                          'mg-msg ' +
                          (msg.role === 'user' ? 'is-user' : 'is-assistant') +
                          (msg.error ? ' is-error' : ''),
                      },
                      h(
                        'div',
                        { className: 'mg-bubble' },
                        msg.text || (streaming && msg.role === 'assistant' ? t('thinking') : ''),
                      ),
                      msg.text
                        ? h(
                            'div',
                            { className: 'mg-msg-meta' },
                            msg.model ? h('span', null, msg.model) : null,
                            h(
                              'button',
                              {
                                type: 'button',
                                className: 'mg-action-link',
                                onClick: () => handleCopy(msg),
                              },
                              copiedId === msg.id ? t('copied') : t('copy'),
                            ),
                            !msg.error
                              ? h(
                                  'button',
                                  {
                                    type: 'button',
                                    className: 'mg-action-link',
                                    onClick: () => sendToMainChat(msg.text),
                                  },
                                  t('promote'),
                                )
                              : null,
                          )
                        : null,
                    ),
                  ),
            ),
            notice
              ? h('div', { className: 'mg-notice' + (notice.isError ? ' is-error' : '') }, notice.text)
              : null,
            h(
              'div',
              { className: 'mg-composer' },
              h(
                'div',
                { className: 'mg-input-box' },
                h('textarea', {
                  ref: textareaRef,
                  className: 'mg-textarea',
                  value: draft,
                  placeholder: mode === 'side' ? t('placeholder.side') : t('placeholder.main'),
                  onChange: (e) => setDraft(e.target.value),
                  onKeyDown: (e) => {
                    if (e.nativeEvent?.isComposing || e.isComposing) return;
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  },
                }),
                h(
                  'div',
                  { className: 'mg-composer-foot' },
                  h('span', { className: 'mg-hint' }, t('hint.enter')),
                  streaming
                    ? h(
                        'button',
                        {
                          type: 'button',
                          className: 'mg-stop-btn',
                          onClick: handleStop,
                        },
                        t('stop'),
                      )
                    : h(
                        'button',
                        {
                          type: 'button',
                          className: 'mg-send-btn',
                          disabled: !draft.trim(),
                          onClick: () => handleSubmit(),
                        },
                        t('send'),
                      ),
                ),
              ),
            ),
          );
        }

        ctx.slots.inject('sidebar.right.pane.tab', () =>
          ctx.slots.register(
            {
              name: 'sidebar.right.pane.tab',
              key: PLUGIN_ID,
              locale: 'marginalia',
            },
            MarginaliaBody,
          ),
        );

        ctx.slots.inject('conversation.session.header.utilities', () =>
          ctx.slots.register(
            {
              name: 'conversation.session.header.utilities',
              id: 'marginalia-trigger',
              order: 20,
              label: () => t('header.tooltip'),
            },
            HeaderTrigger,
          ),
        );
      },
    };
  },
});
