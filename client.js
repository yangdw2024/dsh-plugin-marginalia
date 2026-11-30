window.__ModuleLoader__.load({
  id: 'dsh-plugin-marginalia',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PLUGIN_ID = 'dsh-plugin-marginalia';
    const TAB_KIND = 'marginalia';
    const SIDE_SESSION_PREFIX = 'dsh.marginalia.side.v1.';

    const en = {
      'tab.title': 'Side Chat',
      'guide.title': 'Marginalia',
      'guide.description': 'Open a full native side conversation in the right sidebar',
      'header.tooltip': 'Open Side Chat (Marginalia)',
      'sel.addToChat': 'Add to chat',
      'sel.askSide': 'Ask in side chat',
      'bar.label': 'Side Chat · Inherits main context',
      'newChat': 'New side chat',
      'loading': 'Starting side chat…',
      'error.prefix': 'Unable to start side chat: ',
      'retry': 'Retry',
    };

    const zh = {
      'tab.title': '旁注对话',
      'guide.title': '旁注对话 Marginalia',
      'guide.description': '在右侧边栏开启原生级完整子对话（支持文件、技能、模型与权限）',
      'header.tooltip': '打开旁注对话 (Marginalia)',
      'sel.addToChat': '添加到对话',
      'sel.askSide': '在侧边聊天中提问',
      'bar.label': '旁注对话 · 已继承主对话上下文',
      'newChat': '新旁注对话',
      'loading': '正在开启旁注对话…',
      'error.prefix': '无法开启旁注对话：',
      'retry': '重试',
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
      .mg-sel-bar {
        position: fixed;
        z-index: 9999;
        display: inline-flex;
        align-items: center;
        padding: 3px;
        border-radius: 12px;
        background: var(--dsw-alias-bg-overlay);
        border: 1px solid var(--dsw-alias-border-l1);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14), 0 1px 3px rgba(0, 0, 0, 0.08);
        transform: translate(-50%, -100%);
        pointer-events: auto;
        user-select: none;
      }
      .mg-sel-btn {
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        font-weight: 500;
        padding: 6px 12px;
        border-radius: 9px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.12s ease;
      }
      .mg-sel-btn:hover {
        background: var(--dsw-alias-bg-layer-2);
      }
      .mg-sel-sep {
        width: 1px;
        height: 16px;
        background: var(--dsw-alias-border-l1);
        margin: 0 1px;
      }
      .mg-native-wrap {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        width: 100%;
      }
      .mg-native-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 12px;
        border-bottom: 1px solid var(--dsw-alias-border-l1);
        font-size: 12px;
        color: var(--dsw-alias-label-secondary);
        flex-shrink: 0;
      }
      .mg-native-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .mg-native-btn {
        border: 1px solid var(--dsw-alias-border-l1);
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-size: 11.5px;
        font-weight: 500;
        padding: 3px 9px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
      .mg-native-btn:hover {
        background: var(--dsw-alias-bg-layer-2);
        border-color: var(--dsw-alias-border-l2);
      }
      .mg-native-conv {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      .mg-state {
        margin: auto;
        padding: 24px 16px;
        text-align: center;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .mg-state-error {
        color: var(--dsw-alias-state-error-primary);
      }
      .mg-header-btn:focus-visible,
      .mg-sel-btn:focus-visible,
      .mg-native-btn:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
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
        h('path', {
          d: 'M14 7.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1.8L15 17.5V15.5a1.5 1.5 0 0 1-1-1.4V7.5z',
        }),
      );
    }

    function insertTextIntoComposer(editorEl, text) {
      if (!editorEl || !text) return false;
      editorEl.focus();
      try {
        const dt = new DataTransfer();
        dt.setData('text/plain', text);
        const pasteEv = new ClipboardEvent('paste', {
          clipboardData: dt,
          bubbles: true,
          cancelable: true,
        });
        editorEl.dispatchEvent(pasteEv);
        return true;
      } catch {
        try {
          document.execCommand('insertText', false, text);
          return true;
        } catch {
          return false;
        }
      }
    }

    function getStoredSideSession(mainSessionId) {
      if (!mainSessionId) return null;
      try {
        return window.localStorage.getItem(SIDE_SESSION_PREFIX + mainSessionId);
      } catch {
        return null;
      }
    }

    function setStoredSideSession(mainSessionId, sideSessionId) {
      if (!mainSessionId) return;
      try {
        if (sideSessionId) {
          window.localStorage.setItem(SIDE_SESSION_PREFIX + mainSessionId, sideSessionId);
        } else {
          window.localStorage.removeItem(SIDE_SESSION_PREFIX + mainSessionId);
        }
      } catch {
        // Ignore storage errors.
      }
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'remote', 'remote.session', 'sessions'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register('marginalia', { en, zh }), 'marginalia: locale');
        const t = ctx.locale.bind('marginalia');

        let pendingQuote = '';
        const quoteListeners = new Set();
        function queueQuote(text) {
          pendingQuote = text;
          for (const fn of quoteListeners) fn(text);
        }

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

        function SelectionFloatingBar() {
          const [, setTick] = React.useState(0);
          const [sel, setSel] = React.useState(null);

          React.useEffect(() => ctx.locale.subscribe(() => setTick((v) => v + 1)), []);

          React.useEffect(() => {
            const updateSelection = () => {
              const s = window.getSelection();
              if (!s || s.isCollapsed || s.rangeCount === 0) {
                setSel(null);
                return;
              }
              const text = s.toString().trim();
              if (text.length < 2) {
                setSel(null);
                return;
              }
              const anchorEl =
                s.anchorNode?.nodeType === 1 ? s.anchorNode : s.anchorNode?.parentElement;
              if (!anchorEl) {
                setSel(null);
                return;
              }
              if (
                anchorEl.closest('[data-marginalia-root]') ||
                anchorEl.closest('input, textarea, [contenteditable="true"]')
              ) {
                setSel(null);
                return;
              }
              const range = s.getRangeAt(0);
              const rect = range.getBoundingClientRect();
              if (!rect || (rect.width === 0 && rect.height === 0)) {
                setSel(null);
                return;
              }
              const left = Math.min(Math.max(rect.left + rect.width / 2, 130), window.innerWidth - 130);
              const top = Math.max(rect.top - 8, 48);
              setSel({ text, left, top });
            };

            const onMouseUp = () => window.setTimeout(updateSelection, 10);
            const onKeyUp = () => window.setTimeout(updateSelection, 10);
            const onScroll = () => setSel(null);

            document.addEventListener('mouseup', onMouseUp);
            document.addEventListener('keyup', onKeyUp);
            window.addEventListener('scroll', onScroll, true);
            return () => {
              document.removeEventListener('mouseup', onMouseUp);
              document.removeEventListener('keyup', onKeyUp);
              window.removeEventListener('scroll', onScroll, true);
            };
          }, []);

          if (!sel) return null;

          return h(
            'div',
            {
              className: 'mg-sel-bar',
              style: { left: sel.left + 'px', top: sel.top + 'px' },
              onMouseDown: (e) => e.preventDefault(),
            },
            h(
              'button',
              {
                type: 'button',
                className: 'mg-sel-btn',
                onClick: () => {
                  const quoted = '> ' + sel.text.replace(/\n/g, '\n> ') + '\n\n';
                  const editors = Array.from(document.querySelectorAll('[contenteditable="true"]'));
                  const mainEditor = editors.find((el) => !el.closest('[data-marginalia-root]'));
                  if (!insertTextIntoComposer(mainEditor, quoted)) {
                    navigator.clipboard?.writeText(quoted).catch(() => {});
                  }
                  window.getSelection()?.removeAllRanges();
                  setSel(null);
                },
              },
              t('sel.addToChat'),
            ),
            h('div', { className: 'mg-sel-sep' }),
            h(
              'button',
              {
                type: 'button',
                className: 'mg-sel-btn',
                onClick: () => {
                  queueQuote(sel.text);
                  window.getSelection()?.removeAllRanges();
                  setSel(null);
                  ctx.sidebarRight.openTab(TAB_KIND);
                },
              },
              t('sel.askSide'),
            ),
          );
        }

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
          const mainSessionId = props?.sessionId;
          const SessionProvider = props?.SessionProvider;
          const renderSlot = props?.renderSlot;

          const [, setLocaleTick] = React.useState(0);
          React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick((v) => v + 1)), []);

          const [sideRef, setSideRef] = React.useState(null);
          const [errorMsg, setErrorMsg] = React.useState('');
          const [retryNonce, setRetryNonce] = React.useState(0);
          const rootRef = React.useRef(null);

          const flushPendingQuote = React.useCallback(() => {
            if (!pendingQuote || !rootRef.current) return;
            const text = pendingQuote;
            let attempts = 0;
            const tryInsert = () => {
              const editor = rootRef.current?.querySelector('[contenteditable="true"]');
              if (editor) {
                pendingQuote = '';
                const quoted = '> ' + text.replace(/\n/g, '\n> ') + '\n\n';
                insertTextIntoComposer(editor, quoted);
                return;
              }
              if (++attempts < 20) {
                window.setTimeout(tryInsert, 80);
              }
            };
            window.setTimeout(tryInsert, 60);
          }, []);

          React.useEffect(() => {
            const onQuote = () => {
              if (sideRef) flushPendingQuote();
            };
            quoteListeners.add(onQuote);
            return () => quoteListeners.delete(onQuote);
          }, [sideRef, flushPendingQuote]);

          React.useEffect(() => {
            if (sideRef) flushPendingQuote();
          }, [sideRef, flushPendingQuote]);

          React.useEffect(() => {
            if (!mainSessionId) return;
            const ac = new AbortController();
            let activeRef = null;

            const ensureSideSession = async () => {
              setErrorMsg('');
              setSideRef(null);
              try {
                const listSnap = ctx.sessions.list.getSnapshot();
                let sideId = getStoredSideSession(mainSessionId);
                if (sideId && !listSnap.byId[sideId]) {
                  sideId = null;
                }
                if (!sideId) {
                  const mainSummary = listSnap.byId[mainSessionId];
                  if (mainSummary && !mainSummary.blank && typeof ctx.remote?.session?.fork === 'function') {
                    const forked = await ctx.remote.session.fork({ sessionId: mainSessionId });
                    sideId = forked?.sessionId;
                  } else if (typeof ctx.remote?.session?.create === 'function') {
                    const created = await ctx.remote.session.create({
                      cwd: mainSummary?.cwd,
                    });
                    sideId = created?.sessionId;
                  }
                  if (sideId) {
                    setStoredSideSession(mainSessionId, sideId);
                  }
                }
                if (!sideId || ac.signal.aborted) return;

                activeRef = ctx.sessions.retain(
                  { kind: 'session', sessionId: sideId },
                  { source: 'sidebarChat', signal: ac.signal },
                );
                setSideRef(activeRef);
              } catch (err) {
                if (!ac.signal.aborted) {
                  setErrorMsg(err instanceof Error ? err.message : String(err));
                }
              }
            };

            ensureSideSession();
            return () => {
              ac.abort();
              if (activeRef) {
                try {
                  activeRef.release();
                } catch {
                  // Ignore release error.
                }
              }
            };
          }, [mainSessionId, retryNonce]);

          const handleNewSideChat = () => {
            if (!mainSessionId) return;
            setStoredSideSession(mainSessionId, null);
            setRetryNonce((n) => n + 1);
          };

          return h(
            'div',
            { className: 'mg-native-wrap', 'data-marginalia-root': 'true', ref: rootRef },
            h(
              'div',
              { className: 'mg-native-bar' },
              h('span', { className: 'mg-native-label' }, t('bar.label')),
              h(
                'button',
                {
                  type: 'button',
                  className: 'mg-native-btn',
                  onClick: handleNewSideChat,
                },
                t('newChat'),
              ),
            ),
            h(
              'div',
              { className: 'mg-native-conv' },
              errorMsg
                ? h(
                    'div',
                    { className: 'mg-state mg-state-error' },
                    h('div', null, t('error.prefix') + errorMsg),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'mg-native-btn',
                        onClick: () => setRetryNonce((n) => n + 1),
                      },
                      t('retry'),
                    ),
                  )
                : sideRef && SessionProvider && typeof renderSlot === 'function'
                  ? h(
                      SessionProvider,
                      { session: sideRef },
                      renderSlot('sidebar.chat.conversation', {}),
                    )
                  : h('div', { className: 'mg-state' }, t('loading')),
            ),
          );
        }

        ctx.slots.inject('sidebar.right.pane.tab', () =>
          ctx.slots.register(
            {
              name: 'sidebar.right.pane.tab',
              key: PLUGIN_ID,
              locale: 'marginalia',
              children: { 'sidebar.chat.conversation': { kind: 'single', scope: 'session' } },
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

        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            {
              name: 'shell.overlay',
              id: 'marginalia-selection-bar',
              order: 50,
            },
            SelectionFloatingBar,
          ),
        );
      },
    };
  },
});
