# Marginalia (`dsh-plugin-marginalia`)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24932701.svg)](https://doi.org/10.5281/zenodo.24932701)
[![Release](https://img.shields.io/github/v/release/yangdw2024/dsh-plugin-marginalia?style=flat-square&color=2563eb&label=Release)](https://github.com/yangdw2024/dsh-plugin-marginalia/releases) [![CI](https://img.shields.io/github/actions/workflow/status/yangdw2024/dsh-plugin-marginalia/ci.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI)](https://github.com/yangdw2024/dsh-plugin-marginalia/actions/workflows/ci.yml) [![Website](https://img.shields.io/badge/Website-Live_Portal-2563eb?style=flat-square&logo=githubpages&logoColor=white)](https://yangdw2024.github.io/dsh-plugin-marginalia/) [![License](https://img.shields.io/github/license/yangdw2024/dsh-plugin-marginalia?style=flat-square)](LICENSE) [![Platform](https://img.shields.io/badge/platform-Windows_%7C_macOS_%7C_Linux-475569?style=flat-square)](https://yangdw2024.github.io/dsh-plugin-marginalia/)

**旁注对话 · Marginalia** — A DeepSeek Harness (DSH) right-sidebar plugin that embeds a full native side-channel conversation synced with your active main thread, without cluttering the left workspace sidebar.

## Features

- **Right-Sidebar & Header Quick-Launch**: Open **Marginalia / 旁注对话** from the session header utility icon (`conversation.session.header.utilities`) or from the right sidebar's Guide tab (`sidebar.right.pane.tab`).
- **100% Native DSH Composer & Chat**: Runs a dedicated DSH session inside the right sidebar with full support for `+` file/image uploads, `/` skills & commands, `@` mentions, permission presets, model & reasoning effort selection, tool calls, and streaming Markdown.
- **Zero Left-Sidebar Pollution**: Side sessions use isolated `marginalia-*` identifiers without attaching to any workspace and are hidden from the left sidebar tree while the plugin is active. (Note: persisted `marginalia-*` session logs remain on disk; if you disable or uninstall the plugin, any previously created `marginalia-*` sessions will become visible in the standard session list.)
- **Live Main-Context Sync**: Dynamically injects the latest main-conversation transcript into the side session's runtime prompt context on every turn.
- **Text-Selection Floating Bar**: Select any text in the main conversation to pop up **Add to chat / 添加到对话** or **Ask in side chat / 在侧边聊天中提问**, inserting native quote chips (`insertQuote`) into the target composer.

## Installation

### 1. From DSH Plugin Manager (npm)
Install `dsh-plugin-marginalia` in DSH **Plugins** → **Add plugin**, or via a DSH Plugin Market index.

### 2. From DSH Plugin Market (Discover)
Add the format-1 market index URL in DSH **Plugins** → **Discover** → **Indexes**:
```
https://raw.githubusercontent.com/yangdw2024/dsh-plugin-marginalia/main/market-index.example.json
```

### 3. From Local Checkout
In DSH **Plugins** → **Add plugin** → choose the `dsh-plugin-marginalia` directory, then restart DSH to load the Host endpoint (`index.js`).

## Links

- **npm**: https://www.npmjs.com/package/dsh-plugin-marginalia
- **GitHub**: https://github.com/yangdw2024/dsh-plugin-marginalia
- **DSH Market Index (Format 1)**: `market-index.example.json`

---

## Governance & Resources

- **Interactive Website**: [https://yangdw2024.github.io/dsh-plugin-marginalia/](https://yangdw2024.github.io/dsh-plugin-marginalia/)
- **Trust & Policies**: [Security Policy](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md)
