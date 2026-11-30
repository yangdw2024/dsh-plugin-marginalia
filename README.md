# Marginalia (`dsh-plugin-marginalia`)

**旁注问 · Marginalia** — A DeepSeek Harness (DSH) right-sidebar plugin for asking side-channel questions about your active conversation or sending prompts directly to the main chat.

## Features

- **Right-Sidebar Entry & Header Quick-Launch**: Adds a **Marginalia** entry to the right sidebar's Guide tab and a one-click icon button in the session header utilities bar (`conversation.session.header.utilities`).
- **Side-Ask Mode (旁注提问)**: Ask follow-up or clarifying questions using the active session's recent conversation context and model via a local Host SSE endpoint (`/api/marginalia/ask`), without interrupting or cluttering the main conversation thread.
- **Direct Main-Chat Mode (直发主对话)**: Switch to **To Main Chat** (or click **Send to main** on any message) to queue or steer a prompt directly into the main session.
- **Persistent Per-Session Thread**: Side-Ask history is saved per session in `localStorage`, with copy, clear, stop-streaming, and light/dark theme support using native `--dsw-alias-*` tokens.

## Installation

### From Local Directory (Development)
In DSH Web/Desktop: **Plugins** → **Add plugin** → select the `dsh-plugin-marginalia` directory.

### From npm / DSH Plugin Market
```bash
npm install dsh-plugin-marginalia
```
Or install via a DSH Plugin Market index that lists `dsh-plugin-marginalia`.

## Publishing to Marketplaces

1. **npm Registry**:
   ```bash
   cd dsh-plugin-marginalia
   npm publish --access public
   ```
2. **GitHub + DSH Plugin Market Index**:
   - Push this directory to a public GitHub repository.
   - Add the entry from `market-index.example.json` (with your repository URL, commit hash, and npm version) to any `dsh-plugin-market-index` v1 JSON feed.
