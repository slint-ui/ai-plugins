# Slint CLI tools

Slint releases ship two CLI binaries:

- `slint-lsp` — language server (diagnostics, hover, go-to-definition,
  formatting); used by any editor or AI assistant that speaks LSP.
- `slint-viewer` — render a `.slint` file standalone (live preview with
  hot-reload, or headless screenshot with `--screenshot`).

The Claude Code plugin uses `slint-lsp` when it is on `PATH`, and provides `check_slint` for compiler diagnostics and screenshots without either tool.

Don't download, build, or install these tools yourself.
When a task needs a tool that isn't on `PATH`, tell the user and point them to the
[plugin README](https://github.com/slint-ui/ai-plugins/blob/claude-directory/README.md#optional-slint-cli-tools),
which pins the version and lists the SHA-256 of each download.

The prebuilt `slint-viewer` includes the `mcp` feature.
Built with Cargo, it needs `--features mcp` `(1.18+)` for MCP access to a running `.slint` file (see [debugging-and-mcp.md](reference/debugging-and-mcp.md)).
