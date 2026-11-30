window.__ModuleLoader__.load({
  id: 'dsh-plugin-marginalia',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PLUGIN_ID = 'dsh-plugin-marginalia';
    const TAB_KIND = 'marginalia';
    const STORAGE_PREFIX = 'dsh.marginalia.v2.';
    const MAX_STORED_MESSAGES = 40;

    const en = {
      'tab.title': 'Marginalia',
      'guide.title': 'Marginalia',
      'guide.description': 'Select text or ask side-channel questions about the main chat',
      'header.tooltip': 'Ask Marginalia (Side Chat)',
      'sel.addToChat': 'Add to chat',
      'sel.askSide': 'Ask in side chat',
      'mode.side': 'Side Chat',
      'mode.main': 'To Main Chat',
      'context.on': 'With main context',
      'context.off': 'Standalone',
      'newChat': 'New side chat',
      'quote.count': '{n} selected snippet',
      'quote.countPlural': '{n} selected snippets',
      'empty.title': 'Ask anything in the side chat',
      'empty.subtitle.side': 'Select any text in the main conversation and click "Ask in side chat", or type a question below without interrupting the main thread.',
      'empty.subtitle.main': 'Send a prompt directly into the main conversation queue from the sidebar.',
      'chip.summarize': 'Summarize progress so far',
      'chip.explain': 'Explain the latest response',
      'chip.next': 'What should we do next?',
      'placeholder.side': 'Ask about this conversation…',
      'placeholder.main': 'Send a message to the main conversation…',
      'send': 'Send',
      'stop': 'Stop',
      'copy': 'Copy',
      'copied': 'Copied',
      'promote': 'Send to main',
      'sentToMain': 'Sent to main conversation',
      'addedToMain': 'Copied & sent to main chat',
      'thinking': 'Thinking…',
      'error.noSession': 'Open or start a conversation first.',
      'error.sendFailed': 'Failed to send request',
    };

    const zh = {
      'tab.title': '旁注提问',
      'guide.title': '旁注提问 Marginalia',
      'guide.description': '划词或直接在右侧边栏向主对话提问，不打断主流程',
      'header.tooltip': '打开旁注提问 (Marginalia)',
      'sel.addToChat': '添加到对话',
      'sel.askSide': '在侧边聊天中提问',
      'mode.side': '旁注提问',
      'mode.main': '直发主对话',
      'context.on': '携带主对话上下文',
      'context.off': '独立提问',
      'newChat': '新旁注对话',
      'quote.count': '{n} 个已选文本片段',
      'quote.countPlural': '{n} 个已选文本片段',
      'empty.title': '在侧边聊天中随时提问',
      'empty.subtitle.side': '在主对话中划选任意文字即可「在侧边聊天中提问」，也可以直接输入问题，不会打断或污染主对话。',
      'empty.subtitle.main': '「直发主对话」会将你的问题直接排队或插队发送到主会话中。',
      'chip.summarize': '总结目前为止的进展',
      'chip.explain': '解释一下刚才的回复',
      'chip.next': '接下来建议做什么？',
      'placeholder.side': '针对当前对话提问…',
      'placeholder.main': '直接发送消息到主对话…',
      'send': '发送',
      'stop': '停止',
      'copy': '复制',
      'copied': '已复制',
      'promote': '发到主对话',
      'sentToMain': '已发送到主对话',
      'addedToMain': '已添加到主对话',
      'thinking': '思考中…',
      'error.noSession': '请先打开或创建一个会话。',
      'error.sendFailed': '发送失败',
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
      .mg-root {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-size: 14px;
        line-height: 1.65;
      }
      .mg-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 14px;
        border-bottom: 1px solid var(--dsw-alias-border-l1);
        flex-wrap: wrap;
      }
      .mg-seg {
        display: inline-flex;
        padding: 2px;
        border-radius: 10px;
        background: var(--dsw-alias-bg-layer-2);
      }
      .mg-seg-btn {
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 12.5px;
        font-weight: 500;
        padding: 4px 10px;
        border-radius: 8px;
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
        display: inline-flex;
        align-items: center;
        gap: 4px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        padding: 3px 9px;
        border-radius: 999px;
        cursor: pointer;
        transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
      }
      .mg-pill-btn:hover {
        background: var(--dsw-alias-bg-layer-2);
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
        padding: 16px 16px 12px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .mg-empty {
        margin: auto 0;
        padding: 24px 12px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .mg-empty-icon {
        width: 36px;
        height: 36px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-brand-primary);
      }
      .mg-empty-title {
        font-size: 15px;
        font-weight: 600;
        color: var(--dsw-alias-label-primary);
      }
      .mg-empty-sub {
        font-size: 13px;
        color: var(--dsw-alias-label-secondary);
        max-width: 300px;
        line-height: 1.55;
      }
      .mg-chips {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin-top: 6px;
      }
      .mg-chip {
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font-size: 12.5px;
        padding: 6px 12px;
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
        gap: 6px;
      }
      .mg-msg.is-user {
        align-items: flex-end;
      }
      .mg-msg.is-assistant {
        align-items: flex-start;
      }
      .mg-user-quotes {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 4px;
        max-width: 88%;
      }
      .mg-user-bubble {
        max-width: 88%;
        padding: 10px 16px;
        border-radius: 18px;
        background: var(--dsw-specific-user-bubble, var(--dsw-alias-bg-layer-2));
        color: var(--dsw-alias-label-primary);
        white-space: pre-wrap;
        word-break: break-word;
        font-size: var(--dsh-content-font-size, 14px);
        line-height: 1.6;
      }
      .mg-assistant-body {
        width: 100%;
        color: var(--dsw-alias-label-primary);
        word-break: break-word;
        font-size: 14px;
        line-height: 1.65;
      }
      .mg-assistant-body.is-error {
        padding: 10px 12px;
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1);
        border: 1px solid var(--dsw-alias-state-error-primary);
        color: var(--dsw-alias-state-error-primary);
      }
      .mg-md p {
        margin: 0 0 10px;
      }
      .mg-md p:last-child {
        margin-bottom: 0;
      }
      .mg-md h1, .mg-md h2, .mg-md h3, .mg-md h4 {
        margin: 14px 0 6px;
        font-weight: 600;
        line-height: 1.35;
      }
      .mg-md h1 { font-size: 17px; }
      .mg-md h2 { font-size: 15.5px; }
      .mg-md h3, .mg-md h4 { font-size: 14.5px; }
      .mg-md ul, .mg-md ol {
        margin: 6px 0 10px;
        padding-left: 20px;
      }
      .mg-md li {
        margin: 3px 0;
      }
      .mg-md blockquote {
        margin: 8px 0;
        padding: 4px 12px;
        border-left: 3px solid var(--dsw-alias-border-l2);
        color: var(--dsw-alias-label-secondary);
      }
      .mg-md a {
        color: var(--dsw-alias-brand-primary);
        text-decoration: none;
      }
      .mg-md a:hover {
        text-decoration: underline;
      }
      .mg-md code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12.5px;
        padding: 1px 5px;
        border-radius: 5px;
        background: var(--dsw-alias-bg-layer-2);
      }
      .mg-code-wrap {
        margin: 10px 0;
        border-radius: 10px;
        overflow: hidden;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1);
      }
      .mg-code-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 5px 10px;
        font-size: 11.5px;
        color: var(--dsw-alias-label-secondary);
        border-bottom: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2);
      }
      .mg-code-pre {
        margin: 0;
        padding: 10px 12px;
        overflow-x: auto;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12.5px;
        line-height: 1.5;
      }
      .mg-thinking {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
      }
      .mg-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--dsw-alias-brand-primary);
        animation: mgPulse 1.1s ease-in-out infinite;
      }
      @keyframes mgPulse {
        0%, 100% { opacity: 0.35; transform: scale(0.85); }
        50% { opacity: 1; transform: scale(1.1); }
      }
      .mg-msg-meta {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: var(--dsw-alias-label-secondary);
        padding: 2px 0;
      }
      .mg-action-link {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        padding: 2px 4px;
        border-radius: 6px;
        cursor: pointer;
      }
      .mg-action-link:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .mg-notice {
        margin: 0 14px 8px;
        padding: 7px 12px;
        border-radius: 10px;
        font-size: 12.5px;
        background: var(--dsw-alias-bg-layer-2);
        border: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-state-success-primary);
      }
      .mg-notice.is-error {
        color: var(--dsw-alias-state-error-primary);
        border-color: var(--dsw-alias-state-error-primary);
      }
      .mg-composer {
        padding: 4px 14px 12px;
        background: var(--dsw-alias-bg-base);
      }
      .mg-input-box {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px 14px 10px;
        border-radius: var(--dsw-radius-panel, 20px);
        border: 1px solid var(--dsw-alias-border-l2);
        background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1));
        box-shadow: var(--dsw-elevation-soft, 0 2px 10px rgba(0, 0, 0, 0.06));
        font-size: var(--dsh-content-font-size, 14px);
      }
      .mg-input-box:focus-within {
        border-color: var(--dsw-alias-border-l2);
      }
      .mg-model-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .mg-model-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 12.5px;
        font-weight: 500;
        padding: 4px 8px;
        border-radius: 8px;
        cursor: pointer;
        max-width: 190px;
        transition: background-color 0.15s ease, color 0.15s ease;
      }
      .mg-model-btn:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .mg-model-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .mg-model-menu {
        position: absolute;
        right: 0;
        bottom: calc(100% + 8px);
        width: 260px;
        max-height: 320px;
        overflow-y: auto;
        padding: 6px;
        border-radius: 14px;
        background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1));
        border: 1px solid var(--dsw-alias-border-l1);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);
        z-index: 100;
      }
      .mg-model-group {
        padding: 4px 8px 2px;
        font-size: 11px;
        font-weight: 600;
        color: var(--dsw-alias-label-secondary);
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .mg-model-item {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-size: 12.5px;
        padding: 6px 8px;
        border-radius: 8px;
        cursor: pointer;
        text-align: left;
      }
      .mg-model-item:hover {
        background: var(--dsw-alias-bg-layer-2);
      }
      .mg-model-item.is-selected {
        color: var(--dsw-alias-brand-primary);
        font-weight: 600;
      }
      .mg-effort-row {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        padding: 4px 8px 6px;
      }
      .mg-effort-pill {
        border: 1px solid var(--dsw-alias-border-l1);
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        padding: 2px 7px;
        border-radius: 999px;
        cursor: pointer;
      }
      .mg-effort-pill.is-selected {
        border-color: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-brand-primary);
      }
      .mg-quote-strip {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .mg-quote-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        align-self: flex-start;
        padding: 4px 10px;
        border-radius: 10px;
        background: var(--dsw-alias-bg-layer-2);
        border: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-label-primary);
        font-size: 12.5px;
        font-weight: 500;
        cursor: pointer;
      }
      .mg-quote-x {
        border: none;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 14px;
        line-height: 1;
        padding: 0 2px;
        cursor: pointer;
      }
      .mg-quote-x:hover {
        color: var(--dsw-alias-label-primary);
      }
      .mg-quote-preview {
        padding: 6px 10px;
        border-radius: 8px;
        background: var(--dsw-alias-bg-base);
        border: 1px solid var(--dsw-alias-border-l1);
        font-size: 12px;
        color: var(--dsw-alias-label-secondary);
        max-height: 96px;
        overflow-y: auto;
        white-space: pre-wrap;
      }
      .mg-textarea {
        width: 100%;
        min-height: 24px;
        max-height: 160px;
        resize: none;
        border: none;
        outline: none;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        font-size: 14px;
        line-height: 1.5;
        padding: 0;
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
      .mg-composer-tag {
        font-size: 12px;
        color: var(--dsw-alias-label-secondary);
      }
      .mg-circle-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 30px;
        height: 30px;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        background: var(--dsw-alias-brand-primary);
        color: #ffffff;
        transition: opacity 0.15s ease, transform 0.1s ease;
      }
      .mg-circle-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
      .mg-circle-btn.is-stop {
        background: var(--dsw-alias-label-primary);
        color: var(--dsw-alias-bg-base);
      }
      .mg-header-btn:focus-visible,
      .mg-sel-btn:focus-visible,
      .mg-seg-btn:focus-visible,
      .mg-pill-btn:focus-visible,
      .mg-chip:focus-visible,
      .mg-action-link:focus-visible,
      .mg-circle-btn:focus-visible {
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

    function renderInline(text, keyPrefix) {
      const nodes = [];
      const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
      let last = 0;
      let match;
      let idx = 0;
      while ((match = tokenRe.exec(text)) !== null) {
        if (match.index > last) {
          nodes.push(text.slice(last, match.index));
        }
        const tok = match[0];
        const k = keyPrefix + '-' + idx++;
        if (tok.startsWith('`') && tok.endsWith('`')) {
          nodes.push(h('code', { key: k }, tok.slice(1, -1)));
        } else if (tok.startsWith('**') && tok.endsWith('**')) {
          nodes.push(h('strong', { key: k }, tok.slice(2, -2)));
        } else if (tok.startsWith('*') && tok.endsWith('*')) {
          nodes.push(h('em', { key: k }, tok.slice(1, -1)));
        } else if (tok.startsWith('[')) {
          const split = tok.indexOf('](');
          const label = tok.slice(1, split);
          const href = tok.slice(split + 2, -1);
          nodes.push(
            h(
              'a',
              { key: k, href, target: '_blank', rel: 'noopener noreferrer' },
              label,
            ),
          );
        }
        last = tokenRe.lastIndex;
      }
      if (last < text.length) {
        nodes.push(text.slice(last));
      }
      return nodes;
    }

    function MarkdownBlock({ text, copyLabel, copiedLabel }) {
      const [copiedCodeIdx, setCopiedCodeIdx] = React.useState(null);
      if (!text) return null;

      const blocks = [];
      const fenceRe = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
      let last = 0;
      let m;
      let partIdx = 0;
      while ((m = fenceRe.exec(text)) !== null) {
        if (m.index > last) {
          blocks.push({ kind: 'prose', content: text.slice(last, m.index), key: 'p-' + partIdx++ });
        }
        blocks.push({ kind: 'code', lang: m[1] || 'code', content: m[2].replace(/\n$/, ''), key: 'c-' + partIdx++ });
        last = fenceRe.lastIndex;
      }
      if (last < text.length) {
        blocks.push({ kind: 'prose', content: text.slice(last), key: 'p-' + partIdx++ });
      }

      const elements = [];
      for (const blk of blocks) {
        if (blk.kind === 'code') {
          const codeKey = blk.key;
          elements.push(
            h(
              'div',
              { key: codeKey, className: 'mg-code-wrap' },
              h(
                'div',
                { className: 'mg-code-head' },
                h('span', null, blk.lang),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'mg-action-link',
                    onClick: () => {
                      navigator.clipboard?.writeText(blk.content).then(() => {
                        setCopiedCodeIdx(codeKey);
                        window.setTimeout(() => {
                          setCopiedCodeIdx((c) => (c === codeKey ? null : c));
                        }, 1500);
                      }).catch(() => {});
                    },
                  },
                  copiedCodeIdx === codeKey ? copiedLabel : copyLabel,
                ),
              ),
              h('pre', { className: 'mg-code-pre' }, h('code', null, blk.content)),
            ),
          );
          continue;
        }

        const lines = blk.content.split(/\r?\n/);
        let listItems = [];
        let listOrdered = false;
        let pLines = [];
        let subIdx = 0;

        const flushPara = () => {
          if (pLines.length === 0) return;
          const joined = pLines.join('\n').trim();
          pLines = [];
          if (!joined) return;
          elements.push(h('p', { key: blk.key + '-p-' + subIdx++ }, renderInline(joined, blk.key + '-i-' + subIdx)));
        };

        const flushList = () => {
          if (listItems.length === 0) return;
          const items = listItems;
          const ordered = listOrdered;
          listItems = [];
          elements.push(
            h(
              ordered ? 'ol' : 'ul',
              { key: blk.key + '-l-' + subIdx++ },
              items.map((item, i) =>
                h('li', { key: i }, renderInline(item, blk.key + '-li-' + subIdx + '-' + i)),
              ),
            ),
          );
        };

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) {
            flushPara();
            flushList();
            continue;
          }
          const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
          if (headingMatch) {
            flushPara();
            flushList();
            const lvl = headingMatch[1].length;
            elements.push(
              h('h' + lvl, { key: blk.key + '-h-' + subIdx++ }, renderInline(headingMatch[2], blk.key + '-hi-' + subIdx)),
            );
            continue;
          }
          const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
          if (ulMatch) {
            flushPara();
            if (listItems.length > 0 && listOrdered) flushList();
            listOrdered = false;
            listItems.push(ulMatch[1]);
            continue;
          }
          const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
          if (olMatch) {
            flushPara();
            if (listItems.length > 0 && !listOrdered) flushList();
            listOrdered = true;
            listItems.push(olMatch[1]);
            continue;
          }
          if (trimmed.startsWith('> ')) {
            flushPara();
            flushList();
            elements.push(
              h('blockquote', { key: blk.key + '-q-' + subIdx++ }, renderInline(trimmed.slice(2), blk.key + '-qi-' + subIdx)),
            );
            continue;
          }
          flushList();
          pLines.push(line);
        }
        flushPara();
        flushList();
      }

      return h('div', { className: 'mg-md' }, elements);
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
          quotes: m.quotes,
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
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'remote', 'uiSession'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register('marginalia', { en, zh }), 'marginalia: locale');
        const t = ctx.locale.bind('marginalia');

        // Shared quote bus so selecting text in the main chat immediately populates the side chat.
        let pendingQuotes = [];
        const quoteListeners = new Set();
        function pushQuote(text) {
          const clean = (text || '').trim();
          if (!clean) return;
          if (!pendingQuotes.includes(clean)) {
            pendingQuotes = [...pendingQuotes, clean].slice(-5);
          }
          for (const fn of quoteListeners) fn(pendingQuotes);
        }
        function clearQuotes() {
          pendingQuotes = [];
          for (const fn of quoteListeners) fn(pendingQuotes);
        }
        function removeQuoteAt(index) {
          pendingQuotes = pendingQuotes.filter((_, i) => i !== index);
          for (const fn of quoteListeners) fn(pendingQuotes);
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

          const currentSessionId = ctx.uiSession?.adapter?.current?.getSnapshot()?.key;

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
                  navigator.clipboard?.writeText(quoted).catch(() => {});
                  if (currentSessionId && typeof ctx.remote?.session?.prompt === 'function') {
                    // Focus main composer if available; otherwise copy quote.
                    const composer = document.querySelector('textarea:not([data-marginalia-input])');
                    if (composer) {
                      composer.focus();
                      const setter = Object.getOwnPropertyDescriptor(
                        window.HTMLTextAreaElement.prototype,
                        'value',
                      )?.set;
                      const nextVal = (composer.value ? composer.value + '\n' : '') + quoted;
                      setter?.call(composer, nextVal);
                      composer.dispatchEvent(new Event('input', { bubbles: true }));
                    }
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
                  pushQuote(sel.text);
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
          const sessionId = props?.sessionId;
          const isMainRunning =
            typeof props?.useSessionStatus === 'function'
              ? Boolean(props.useSessionStatus((s) => Boolean(s?.running)))
              : false;

          const [, setLocaleTick] = React.useState(0);
          React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick((v) => v + 1)), []);

          const [mode, setMode] = React.useState('side');
          const [includeContext, setIncludeContext] = React.useState(true);
          const [messages, setMessages] = React.useState(() => loadStoredMessages(sessionId));
          const [quotes, setQuotes] = React.useState(() => pendingQuotes);
          const [showQuotePreview, setShowQuotePreview] = React.useState(false);
          const [draft, setDraft] = React.useState('');
          const [streaming, setStreaming] = React.useState(false);
          const [copiedId, setCopiedId] = React.useState(null);
          const [notice, setNotice] = React.useState(null);
          const [catalog, setCatalog] = React.useState(null);
          const [selectedModel, setSelectedModel] = React.useState(() => {
            try {
              const raw = window.localStorage.getItem('dsh.marginalia.model.v1');
              return raw ? JSON.parse(raw) : null;
            } catch {
              return null;
            }
          });
          const [modelMenuOpen, setModelMenuOpen] = React.useState(false);

          const abortRef = React.useRef(null);
          const scrollRef = React.useRef(null);
          const textareaRef = React.useRef(null);
          const modelMenuRef = React.useRef(null);

          React.useEffect(() => {
            let cancelled = false;
            const loadCatalog = async () => {
              const fn = ctx.remote?.session?.modelCatalog;
              if (typeof fn !== 'function') return;
              try {
                const res = await fn();
                if (!cancelled && res) {
                  setCatalog(res);
                  setSelectedModel((curr) => curr || res.default || null);
                }
              } catch {
                // Ignore catalog load failure; server falls back to session/default model.
              }
            };
            loadCatalog();
            return () => {
              cancelled = true;
            };
          }, []);

          React.useEffect(() => {
            if (!modelMenuOpen) return;
            const onDocDown = (e) => {
              if (modelMenuRef.current && !modelMenuRef.current.contains(e.target)) {
                setModelMenuOpen(false);
              }
            };
            document.addEventListener('mousedown', onDocDown);
            return () => document.removeEventListener('mousedown', onDocDown);
          }, [modelMenuOpen]);

          function chooseModel(next) {
            setSelectedModel(next);
            try {
              window.localStorage.setItem('dsh.marginalia.model.v1', JSON.stringify(next));
            } catch {
              // Ignore storage error.
            }
          }

          React.useEffect(() => {
            const listener = (nextQuotes) => {
              setQuotes(nextQuotes);
              if (nextQuotes.length > 0) {
                setMode('side');
                window.setTimeout(() => textareaRef.current?.focus(), 40);
              }
            };
            quoteListeners.add(listener);
            return () => quoteListeners.delete(listener);
          }, []);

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
            const el = textareaRef.current;
            if (!el) return;
            el.style.height = 'auto';
            el.style.height = Math.min(el.scrollHeight, 160) + 'px';
          }, [draft]);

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
            const activeQuotes = quotes.slice();
            if ((!text && activeQuotes.length === 0) || streaming) return;

            if (mode === 'main') {
              const combined =
                activeQuotes.length > 0
                  ? activeQuotes.map((q) => '> ' + q.replace(/\n/g, '\n> ')).join('\n\n') +
                    (text ? '\n\n' + text : '')
                  : text;
              setDraft('');
              clearQuotes();
              await sendToMainChat(combined);
              return;
            }

            if (!overrideText) setDraft('');
            clearQuotes();
            setShowQuotePreview(false);

            const userMsg = {
              id: makeId(),
              role: 'user',
              text: text || activeQuotes[0],
              quotes: text ? activeQuotes : [],
            };
            const assistantId = makeId();
            const assistantMsg = { id: assistantId, role: 'assistant', text: '' };

            const priorHistory = messages
              .filter((m) => !m.error && m.text)
              .map((m) => ({
                role: m.role,
                text:
                  m.quotes && m.quotes.length > 0
                    ? m.quotes.map((q) => '> ' + q).join('\n') + '\n\n' + m.text
                    : m.text,
              }));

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
                  quotes: activeQuotes,
                  includeContext,
                  history: priorHistory,
                  model: selectedModel || undefined,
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
                    m.id === assistantId
                      ? { ...m, text: msg || t('error.sendFailed'), error: true }
                      : m,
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
            navigator.clipboard
              .writeText(msg.text)
              .then(() => {
                setCopiedId(msg.id);
                window.setTimeout(() => {
                  setCopiedId((curr) => (curr === msg.id ? null : curr));
                }, 1600);
              })
              .catch(() => {});
          }

          const chips = [t('chip.summarize'), t('chip.explain'), t('chip.next')];
          const quoteLabel = (
            quotes.length === 1 ? t('quote.count') : t('quote.countPlural')
          ).replace('{n}', String(quotes.length));

          return h(
            'div',
            { className: 'mg-root', 'data-marginalia-root': 'true' },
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
                      t('newChat'),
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
                    h('div', { className: 'mg-empty-icon' }, h(MarginaliaGlyph, { size: 20 })),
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
                    msg.role === 'user'
                      ? h(
                          'div',
                          { key: msg.id, className: 'mg-msg is-user' },
                          msg.quotes && msg.quotes.length > 0
                            ? h(
                                'div',
                                { className: 'mg-user-quotes' },
                                h(
                                  'span',
                                  { className: 'mg-quote-chip' },
                                  (msg.quotes.length === 1 ? t('quote.count') : t('quote.countPlural')).replace(
                                    '{n}',
                                    String(msg.quotes.length),
                                  ),
                                ),
                              )
                            : null,
                          h('div', { className: 'mg-user-bubble' }, msg.text),
                        )
                      : h(
                          'div',
                          { key: msg.id, className: 'mg-msg is-assistant' },
                          msg.text
                            ? h(
                                'div',
                                { className: 'mg-assistant-body' + (msg.error ? ' is-error' : '') },
                                msg.error
                                  ? msg.text
                                  : h(MarkdownBlock, {
                                      text: msg.text,
                                      copyLabel: t('copy'),
                                      copiedLabel: t('copied'),
                                    }),
                              )
                            : h(
                                'div',
                                { className: 'mg-thinking' },
                                h('span', { className: 'mg-dot' }),
                                h('span', null, t('thinking')),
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
                quotes.length > 0
                  ? h(
                      'div',
                      { className: 'mg-quote-strip' },
                      h(
                        'div',
                        {
                          className: 'mg-quote-chip',
                          onClick: () => setShowQuotePreview((v) => !v),
                        },
                        h('span', null, quoteLabel),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'mg-quote-x',
                            'aria-label': 'Clear',
                            onClick: (e) => {
                              e.stopPropagation();
                              clearQuotes();
                              setShowQuotePreview(false);
                            },
                          },
                          '×',
                        ),
                      ),
                      showQuotePreview
                        ? quotes.map((q, idx) =>
                            h(
                              'div',
                              { key: idx, className: 'mg-quote-preview' },
                              q,
                              quotes.length > 1
                                ? h(
                                    'button',
                                    {
                                      type: 'button',
                                      className: 'mg-quote-x',
                                      onClick: () => removeQuoteAt(idx),
                                    },
                                    ' ×',
                                  )
                                : null,
                            ),
                          )
                        : null,
                    )
                  : null,
                h('textarea', {
                  ref: textareaRef,
                  'data-marginalia-input': 'true',
                  className: 'mg-textarea',
                  rows: 1,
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
                  h(
                    'span',
                    { className: 'mg-composer-tag' },
                    mode === 'side'
                      ? includeContext
                        ? t('context.on')
                        : t('context.off')
                      : t('mode.main'),
                  ),
                  h(
                    'div',
                    { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } },
                    mode === 'side' && catalog && Array.isArray(catalog.groups) && catalog.groups.length > 0
                      ? h(
                          'div',
                          { className: 'mg-model-wrap', ref: modelMenuRef },
                          h(
                            'button',
                            {
                              type: 'button',
                              className: 'mg-model-btn',
                              onClick: () => setModelMenuOpen((v) => !v),
                            },
                            h(
                              'span',
                              { className: 'mg-model-name' },
                              (() => {
                                const grp = catalog.groups.find((g) => g.id === selectedModel?.provider);
                                const mod = grp?.models?.find((m) => m.id === selectedModel?.model);
                                const name = mod?.name || selectedModel?.model || 'Model';
                                return selectedModel?.reasoningEffort
                                  ? name + ' · ' + selectedModel.reasoningEffort
                                  : name;
                              })(),
                            ),
                            h(
                              'svg',
                              {
                                width: 12,
                                height: 12,
                                viewBox: '0 0 24 24',
                                fill: 'none',
                                stroke: 'currentColor',
                                strokeWidth: 2,
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                              },
                              h('path', { d: 'M6 9l6 6 6-6' }),
                            ),
                          ),
                          modelMenuOpen
                            ? h(
                                'div',
                                { className: 'mg-model-menu' },
                                catalog.groups.map((grp) =>
                                  h(
                                    'div',
                                    { key: grp.id },
                                    h('div', { className: 'mg-model-group' }, grp.name || grp.id),
                                    (grp.models || []).map((mod) => {
                                      const isSel =
                                        selectedModel?.provider === grp.id &&
                                        selectedModel?.model === mod.id;
                                      const efforts = mod.reasoning?.efforts || [];
                                      return h(
                                        'div',
                                        { key: mod.id },
                                        h(
                                          'button',
                                          {
                                            type: 'button',
                                            className: 'mg-model-item' + (isSel ? ' is-selected' : ''),
                                            onClick: () => {
                                              chooseModel({
                                                provider: grp.id,
                                                model: mod.id,
                                                ...(mod.reasoning?.defaultEffort
                                                  ? { reasoningEffort: mod.reasoning.defaultEffort }
                                                  : {}),
                                              });
                                              if (efforts.length === 0) setModelMenuOpen(false);
                                            },
                                          },
                                          h('span', null, mod.name || mod.id),
                                          isSel ? h('span', null, '✓') : null,
                                        ),
                                        isSel && efforts.length > 0
                                          ? h(
                                              'div',
                                              { className: 'mg-effort-row' },
                                              efforts.map((eff) =>
                                                h(
                                                  'button',
                                                  {
                                                    key: eff.id,
                                                    type: 'button',
                                                    className:
                                                      'mg-effort-pill' +
                                                      (selectedModel?.reasoningEffort === eff.id
                                                        ? ' is-selected'
                                                        : ''),
                                                    onClick: () => {
                                                      chooseModel({
                                                        provider: grp.id,
                                                        model: mod.id,
                                                        reasoningEffort: eff.id,
                                                      });
                                                      setModelMenuOpen(false);
                                                    },
                                                  },
                                                  eff.name || eff.id,
                                                ),
                                              ),
                                            )
                                          : null,
                                      );
                                    }),
                                  ),
                                ),
                              )
                            : null,
                        )
                      : null,
                    streaming
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'mg-circle-btn is-stop',
                            title: t('stop'),
                            'aria-label': t('stop'),
                            onClick: handleStop,
                          },
                          h(
                            'svg',
                            { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'currentColor' },
                            h('rect', { x: 2, y: 2, width: 8, height: 8, rx: 1.5 }),
                          ),
                        )
                      : h(
                          'button',
                          {
                            type: 'button',
                            className: 'mg-circle-btn',
                            title: t('send'),
                            'aria-label': t('send'),
                            disabled: !draft.trim() && quotes.length === 0,
                            onClick: () => handleSubmit(),
                          },
                          h(
                            'svg',
                            {
                              width: 15,
                              height: 15,
                              viewBox: '0 0 24 24',
                              fill: 'none',
                              stroke: 'currentColor',
                              strokeWidth: 2.3,
                              strokeLinecap: 'round',
                              strokeLinejoin: 'round',
                            },
                            h('path', { d: 'M12 19V5M5 12l7-7 7 7' }),
                          ),
                        ),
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
