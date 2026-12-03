window.__ModuleLoader__.load({
  id: 'dsh-plugin-marginalia',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PLUGIN_ID = 'dsh-plugin-marginalia';
    const CLIENT_VERSION = '0.4.7';
    const TAB_KIND = 'marginalia';
    const SIDE_SESSION_PREFIX = 'dsh.marginalia.side.v3.';

    const en = {
      'tab.title': 'Side Chat',
      'guide.title': 'Marginalia',
      'guide.description': 'Open a full native side conversation in the right sidebar',
      'header.tooltip': 'Open Side Chat (Marginalia)',
      'sel.addToChat': 'Add to chat',
      'sel.askSide': 'Ask in side chat',
      'bar.label': 'Side Chat · Synced with main conversation',
      'newChat': 'New side chat',
      'loading': 'Starting side chat…',
      'error.prefix': 'Unable to start side chat: ',
      'error.linkFailed': 'Failed to link side chat to main conversation. Please retry or restart DSH.',
      'error.restartRequired': 'Plugin updated to v0.4.7. Please restart DSH once to activate the new Host backend.',
      'retry': 'Retry',
    };

    const zh = {
      'tab.title': '旁注对话',
      'guide.title': '旁注对话 Marginalia',
      'guide.description': '在右侧边栏开启原生级独立侧边对话（不污染左侧栏，支持文件/技能/模型/权限）',
      'header.tooltip': '打开旁注对话 (Marginalia)',
      'sel.addToChat': '添加到对话',
      'sel.askSide': '在侧边聊天中提问',
      'bar.label': '旁注对话 · 已同步主对话实时上下文',
      'newChat': '新旁注对话',
      'loading': '正在开启旁注对话…',
      'error.prefix': '无法开启旁注对话：',
      'error.linkFailed': '无法将旁注对话同步至主对话后端，请重试或重启一次 DSH。',
      'error.restartRequired': '插件已更新到 v0.4.7，当前主进程仍在运行旧版后端，请重启一次 DSH 后即可正常使用。',
      'retry': '重试',
    };

    const CSS = `
      [data-row-key^="session:marginalia-"] {
        display: none !important;
      }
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

    function insertTextFallback(editorEl, text) {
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
        return false;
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

    function isMarginaliaId(id) {
      return typeof id === 'string' && id.startsWith('marginalia-');
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'sessions'],
      apply(ctx) {
        const missingHostApis = [];
        if (typeof ctx?.effect !== 'function') missingHostApis.push('ctx.effect');
        if (typeof ctx?.locale?.register !== 'function' || typeof ctx?.locale?.bind !== 'function') {
          missingHostApis.push('ctx.locale');
        }
        if (typeof ctx?.sidebarRightTabs?.register !== 'function') {
          missingHostApis.push('ctx.sidebarRightTabs');
        }
        if (typeof ctx?.slots?.inject !== 'function' || typeof ctx?.slots?.register !== 'function') {
          missingHostApis.push('ctx.slots');
        }
        if (missingHostApis.length > 0) {
          console.warn(
            `[${PLUGIN_ID}@${CLIENT_VERSION}] Skipping activation due to incompatible DSH host APIs (missing: ${missingHostApis.join(', ')})`,
          );
          return;
        }

        ctx.effect(() => ctx.locale.register('marginalia', { en, zh }), 'marginalia: locale');
        const t = ctx.locale.bind('marginalia');

        // Keep marginalia-* sessions out of the left sidebar tree while retaining byId metadata.
        ctx.effect(() => {
          const listStore = ctx.sessions?.list;
          if (!listStore || typeof listStore.set !== 'function' || typeof listStore.getSnapshot !== 'function') {
            return;
          }
          const origSet = listStore.set.bind(listStore);
          const filterState = (state) => {
            if (!state || !Array.isArray(state.ids) || !state.ids.some(isMarginaliaId)) {
              return state;
            }
            return {
              ...state,
              ids: state.ids.filter((id) => !isMarginaliaId(id)),
            };
          };
          listStore.set = (next) => origSet(filterState(next));
          const current = listStore.getSnapshot();
          const filtered = filterState(current);
          if (filtered !== current) {
            origSet(filtered);
          }
          return () => {
            listStore.set = origSet;
          };
        }, 'marginalia: hide-from-left-sidebar');

        const inputActionsBySession = new Map();
        const activeSideByMain = new Map();
        let pendingQuote = '';
        let pendingTargetMainId = '';
        const quoteListeners = new Set();

        function queueSideQuote(mainId, text) {
          pendingQuote = text;
          pendingTargetMainId = mainId || '';
          for (const fn of quoteListeners) fn();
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

        function InputActionsCollector(props) {
          const sid = props?.sessionId;
          const actions = props?.inputActions;
          React.useEffect(() => {
            if (!sid || !actions) return;
            inputActionsBySession.set(sid, actions);
            return () => {
              if (inputActionsBySession.get(sid) === actions) {
                inputActionsBySession.delete(sid);
              }
            };
          }, [sid, actions]);
          return null;
        }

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
              const convEl = anchorEl.closest('[data-conversation-session]');
              const mainSessionId = convEl?.getAttribute('data-conversation-session') || '';
              if (!mainSessionId || isMarginaliaId(mainSessionId)) {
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
              setSel({ text, left, top, mainSessionId });
            };

            let selTimer = null;
            const scheduleUpdate = () => {
              if (selTimer !== null) {
                window.clearTimeout(selTimer);
              }
              selTimer = window.setTimeout(() => {
                selTimer = null;
                updateSelection();
              }, 10);
            };
            const onMouseUp = () => scheduleUpdate();
            const onKeyUp = (e) => {
              if (e?.isComposing || e?.keyCode === 229) return;
              scheduleUpdate();
            };
            const onScroll = () => setSel(null);

            document.addEventListener('mouseup', onMouseUp);
            document.addEventListener('keyup', onKeyUp);
            window.addEventListener('scroll', onScroll, true);
            return () => {
              if (selTimer !== null) {
                window.clearTimeout(selTimer);
                selTimer = null;
              }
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
                  const mainActions = inputActionsBySession.get(sel.mainSessionId);
                  if (!mainActions || typeof mainActions.insertQuote !== 'function' || !mainActions.insertQuote(sel.text)) {
                    const editors = Array.from(document.querySelectorAll('[contenteditable="true"]'));
                    const mainEditor = editors.find((el) => !el.closest('[data-marginalia-root]'));
                    insertTextFallback(mainEditor, '> ' + sel.text.replace(/\n/g, '\n> ') + '\n\n');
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
                  queueSideQuote(sel.mainSessionId, sel.text);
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

        function FixedChatConversationView(props) {
          return props.renderSlot('conversation.session', { view: 'chat' });
        }

        function MarginaliaConversationPanel(props) {
          const session = props.useSession((v) => v);
          const conversation = props.useConversation((v) => v);
          const active =
            (conversation && conversation.activeTargets && conversation.activeTargets.size > 0) ||
            (session && !session.blank && !session.awaitingFirstTurn) ||
            Boolean(session && session.running);
          const shellPhase = active
            ? 'active'
            : session && session.promptAttempted
              ? 'engaging'
              : 'blank';
          const summaryBlank = props.useSessions((state) =>
            props.sessionId ? state.byId[props.sessionId]?.blank : undefined,
          );
          const settling =
            shellPhase === 'blank' &&
            session &&
            session.openState === 'loading' &&
            summaryBlank !== true;
          const phase = settling ? 'settling' : 'active';
          return props.renderFactorySlot(
            'conversation.content',
            { variant: 'embedded', phase, hero: false },
            { slots: { views: FixedChatConversationView } },
          );
        }

        class MarginaliaErrorBoundary extends React.Component {
          constructor(props) {
            super(props);
            this.state = { error: null };
          }
          static getDerivedStateFromError(error) {
            return { error };
          }
          componentDidCatch(error) {
            console.error('[dsh-plugin-marginalia] panel render error:', error);
          }
          render() {
            if (this.state.error) {
              const msg =
                this.state.error instanceof Error
                  ? this.state.error.message
                  : String(this.state.error);
              return h(
                'div',
                { className: 'mg-state mg-state-error' },
                h('div', null, (this.props.prefix || '') + msg),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'mg-native-btn',
                    onClick: () => {
                      this.setState({ error: null });
                      this.props.onRetry?.();
                    },
                  },
                  this.props.retryLabel || 'Retry',
                ),
              );
            }
            return this.props.children;
          }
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
          const quoteTimerRef = React.useRef(null);

          React.useEffect(() => {
            return () => {
              if (quoteTimerRef.current !== null) {
                window.clearTimeout(quoteTimerRef.current);
                quoteTimerRef.current = null;
              }
            };
          }, [mainSessionId]);

          const flushPendingQuote = React.useCallback((sideId) => {
            if (!pendingQuote || !sideId) return;
            if (pendingTargetMainId && mainSessionId && pendingTargetMainId !== mainSessionId) return;
            const text = pendingQuote;
            let attempts = 0;
            if (quoteTimerRef.current !== null) {
              window.clearTimeout(quoteTimerRef.current);
              quoteTimerRef.current = null;
            }
            const tryInsert = () => {
              quoteTimerRef.current = null;
              const actions = inputActionsBySession.get(sideId);
              if (actions && typeof actions.insertQuote === 'function') {
                if (actions.insertQuote(text)) {
                  pendingQuote = '';
                  pendingTargetMainId = '';
                  const editor = rootRef.current?.querySelector('[contenteditable="true"]');
                  editor?.focus();
                  return;
                }
              }
              const editor = rootRef.current?.querySelector('[contenteditable="true"]');
              if (editor && attempts >= 10) {
                pendingQuote = '';
                pendingTargetMainId = '';
                insertTextFallback(editor, '> ' + text.replace(/\n/g, '\n> ') + '\n\n');
                return;
              }
              if (++attempts < 25) {
                quoteTimerRef.current = window.setTimeout(tryInsert, 60);
              }
            };
            quoteTimerRef.current = window.setTimeout(tryInsert, 30);
          }, [mainSessionId]);

          React.useEffect(() => {
            const onQuote = () => {
              if (sideRef?.sessionId) flushPendingQuote(sideRef.sessionId);
            };
            quoteListeners.add(onQuote);
            return () => quoteListeners.delete(onQuote);
          }, [sideRef, flushPendingQuote]);

          React.useEffect(() => {
            if (sideRef?.sessionId) flushPendingQuote(sideRef.sessionId);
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
                if (sideId && (!isMarginaliaId(sideId) || (listSnap.phase === 'ready' && !listSnap.byId[sideId]))) {
                  sideId = null;
                }

                if (sideId) {
                  // Re-link stored side session to mainSessionId after Host/page reload.
                  const linkRes = await fetch('/api/marginalia/link', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sideSessionId: sideId, mainSessionId }),
                    signal: ac.signal,
                  });
                  const linkData = await linkRes.json().catch(() => ({}));
                  if (!linkRes.ok) {
                    throw new Error(linkData?.error || t('error.linkFailed'));
                  }
                  if (!String(linkData?.hostVersion || '').startsWith('0.4.')) {
                    throw new Error(t('error.restartRequired'));
                  }
                } else {
                  const res = await fetch('/api/marginalia/session', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ mainSessionId }),
                    signal: ac.signal,
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok || !data?.sessionId) {
                    throw new Error(data?.error || 'Failed to create side session');
                  }
                  if (!String(data.hostVersion || '').startsWith('0.4.')) {
                    throw new Error(t('error.restartRequired'));
                  }
                  sideId = data.sessionId;
                  setStoredSideSession(mainSessionId, sideId);
                }

                if (!sideId || ac.signal.aborted) return;
                activeSideByMain.set(mainSessionId, sideId);

                if (!ctx.sessions.list.getSnapshot().byId[sideId] && typeof ctx.sessions.refresh === 'function') {
                  await ctx.sessions.refresh();
                }
                if (ac.signal.aborted) return;

                activeRef = ctx.sessions.retain(
                  sideId,
                  { source: 'sidebarChat', facets: { conversation: true }, signal: ac.signal },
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
                      MarginaliaErrorBoundary,
                      {
                        key: sideRef.sessionId,
                        prefix: t('error.prefix'),
                        retryLabel: t('retry'),
                        onRetry: handleNewSideChat,
                      },
                      h(
                        SessionProvider,
                        { session: sideRef },
                        renderSlot('marginalia.chat.conversation', {}),
                      ),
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
              children: { 'marginalia.chat.conversation': { kind: 'single', scope: 'session' } },
            },
            MarginaliaBody,
          ),
        );

        ctx.slots.inject('marginalia.chat.conversation', () =>
          ctx.slots.register(
            {
              name: 'marginalia.chat.conversation',
            },
            MarginaliaConversationPanel,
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

        ctx.slots.inject('conversation.input.dock', () =>
          ctx.slots.register(
            {
              name: 'conversation.input.dock',
              id: 'marginalia-input-collector',
              order: 99,
            },
            InputActionsCollector,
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
