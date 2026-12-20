# Slint AI plugins

Official Slint plugin and skills for AI coding agents — build, debug, and
review [Slint](https://slint.dev) GUI applications with Claude Code, Cursor,
Codex, and more.

> [!IMPORTANT]
> **This repository is generated.** Its content is published from the
> [`ai-plugins/`](https://github.com/slint-ui/slint/tree/master/ai-plugins)
> directory of the [slint-ui/slint](https://github.com/slint-ui/slint) monorepo
> by a scheduled workflow. **Do not edit files here** — they are overwritten on
> every sync. Open pull requests against the monorepo instead.

## Install

For installation instructions, see the [AI coding assistants
guide](https://slint.dev/docs/slint/guide/tooling/ai-coding-assistants/).

For the nightly plugin, which follows Slint's `master` branch, use
[slint-ui/ai-plugins-nightly](https://github.com/slint-ui/ai-plugins-nightly).

## Optional: Slint CLI tools

The plugin doesn't download or install any programs. Two optional Slint tools
add to what it can do when you install them yourself on your `PATH`:

- `slint-lsp`, the Slint language server. The plugin configures Claude Code to
  use it for diagnostics, hover, and go-to-definition in `.slint` files.
- `slint-viewer`, which shows a `.slint` file in a window and reloads it on
  change. Its MCP server lets Claude inspect and drive the running UI.

These steps install version 1.19.1, the Slint release this plugin is built
from.

### With Cargo

```sh
cargo install --locked slint-lsp@1.19.1
cargo install --locked slint-viewer@1.19.1 --features mcp
```

Cargo checks each downloaded crate against its checksum in the crates.io
index.

### Prebuilt binaries

Download the archive for your platform from the
[v1.19.1 release](https://github.com/slint-ui/slint/releases/tag/v1.19.1),
check that its SHA-256 matches the table, and copy the binary to a directory on
your `PATH`. The prebuilt `slint-viewer` includes the MCP server.

| Archive | SHA-256 |
| --- | --- |
| `slint-lsp-universal-apple-darwin.tar.gz` | `4cb613b99d38ed76346a440530dd793128229cab911b1338ac08f4763b79b2c2` |
| `slint-lsp-x86_64-unknown-linux-gnu.tar.gz` | `a8a1aa5a023a3eaef4b97394db3e8037adf18a4bf14c48bf8dd961e0a0eb78ff` |
| `slint-lsp-aarch64-unknown-linux-gnu.tar.gz` | `d541b4a281ee3f387d99cbb2d9fbaaf11c3084663d0541f7fedd4283eac6efaa` |
| `slint-lsp-armv7-unknown-linux-gnueabihf.tar.gz` | `6252e1067e22ada6ae093b33bb5f34a4f6c298c7fbeb8a3952282cf5db2a53dd` |
| `slint-lsp-x86_64-pc-windows-msvc.zip` | `7a70df2576e76b1e5335ae661763fc90af657d4e105f528f650a74ec7c1e93e0` |
| `slint-lsp-aarch64-pc-windows-msvc.zip` | `bc68c2a0380fbeb0b0d69016edc89e2b418ef6cf56471aa60617d6879b047dab` |
| `slint-viewer-universal-apple-darwin.tar.gz` | `5bac1264877c2c296aed382023ba2835e4a554d4cd6c5e906bfcf82199302b97` |
| `slint-viewer-x86_64-unknown-linux-gnu.tar.gz` | `ae41f8e0b61c7f746d78f7240de9dd110bc9e86606cf43dcebfebd6e6ed8af1e` |
| `slint-viewer-aarch64-unknown-linux-gnu.tar.gz` | `1387d16c0716f39ccb000fc5294527df6124b438aa0f42ce2989f5da7e72e5c1` |
| `slint-viewer-armv7-unknown-linux-gnueabihf.tar.gz` | `0b4d2915c6d1c045fee7de27cddec84bf26aa538a3be5c0d935e7f756b8047df` |
| `slint-viewer-x86_64-pc-windows-msvc.zip` | `3963bb1346c4717c5f77b2b23179691428534f281ccb0eae1446c7fdcd6f44ac` |
| `slint-viewer-aarch64-pc-windows-msvc.zip` | `c771d912d533b7bb5c29ffe7640e8de767b2e2736c691bc1d5d9c9ba844ef572` |

For example, to install `slint-lsp` on macOS:

```sh
curl -fsSLO https://github.com/slint-ui/slint/releases/download/v1.19.1/slint-lsp-universal-apple-darwin.tar.gz
echo "4cb613b99d38ed76346a440530dd793128229cab911b1338ac08f4763b79b2c2  slint-lsp-universal-apple-darwin.tar.gz" | shasum -a 256 -c
tar xzf slint-lsp-universal-apple-darwin.tar.gz
install slint-lsp/slint-lsp ~/.local/bin/
```

The macOS and x86_64 Linux archives hold the binary in `slint-lsp/` or
`slint-viewer/`. The other Linux archives hold it in a folder named after the
archive, such as `slint-lsp-aarch64-unknown-linux-gnu/`. The Windows archives
hold the `.exe` at the top level.

On Debian and Ubuntu, the prebuilt `slint-viewer` also needs these libraries:

```sh
sudo apt install libx11-xcb1 libxkbcommon0 libinput10 libgbm1
```

## What's inside

This `claude-directory` branch holds only the Claude Code plugin, at the
repository root, for the Claude plugin directory. It is a copy of the `mcp/`
folder on the default branch, which also holds the marketplace and the plugins
for other agents.

- `.claude-plugin/plugin.json` — the Claude Code plugin manifest.
- `claude-skills/slint/` — the Slint skill for Claude Code.
- `guidance/` — the reference files that the skill links to.
- `slint-preview/` — the MCP server that checks `.slint` files and renders a
  preview.

## License

Same as Slint: `GPL-3.0-only OR LicenseRef-Slint-Royalty-free-2.0 OR
LicenseRef-Slint-Software-3.0`. See the
[monorepo](https://github.com/slint-ui/slint) for details.
