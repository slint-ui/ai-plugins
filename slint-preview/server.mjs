#!/usr/bin/env node
// Copyright © SixtyFPS GmbH <info@slint.dev>
// SPDX-License-Identifier: GPL-3.0-only OR LicenseRef-Slint-Royalty-free-2.0 OR LicenseRef-Slint-Software-3.0

// MCP server over stdio that checks .slint source and renders its first frame.

import { readFileSync } from "node:fs";
import { isAbsolute } from "node:path";
import { createInterface } from "node:readline";

const pluginVersion = JSON.parse(
    readFileSync(
        new URL("../.claude-plugin/plugin.json", import.meta.url),
        "utf8",
    ),
).version;

const icons = [
    {
        src:
            "data:image/svg+xml;base64," +
            readFileSync(
                new URL("../icon.svg", import.meta.url),
            ).toString("base64"),
        mimeType: "image/svg+xml",
        sizes: ["any"],
    },
];

const tools = [
    {
        name: "check_slint",
        title: "Check Slint",
        icons,
        description:
            "Compile Slint source and render its initial frame with the MCP Wasm interpreter. " +
            "Inspect all diagnostics and the returned PNG. " +
            "Pass path for a saved file with imports, images, and optional projectRoot, or source for a snippet. " +
            "The MCP checker supports PNG, JPEG, SVG, and SVGZ images.",
        inputSchema: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description:
                        "Absolute path of the .slint file to preview. The last exported component is shown.",
                },
                source: {
                    type: "string",
                    description:
                        "The .slint source. The last exported component is shown.",
                },
                projectRoot: {
                    type: "string",
                    description:
                        "Absolute path of the directory with the slint-project.json to apply to `path`, for its library and include paths.",
                },
                style: {
                    type: "string",
                    enum: ["fluent", "material", "cupertino", "cosmic"],
                    description: "Widget style for std-widgets.slint.",
                },
            },
            oneOf: [{ required: ["path"] }, { required: ["source"] }],
            additionalProperties: false,
        },
        annotations: {
            readOnlyHint: true,
            destructiveHint: false,
            openWorldHint: false,
        },
    },
];

function textResult(text, isError = false) {
    return { content: [{ type: "text", text }], ...(isError && { isError }) };
}

const toolCalls = {
    check_slint: async (args) => {
        if (
            (typeof args.path === "string") ===
                (typeof args.source === "string") ||
            (Object.hasOwn(args, "path") && typeof args.path !== "string") ||
            (Object.hasOwn(args, "source") && typeof args.source !== "string")
        ) {
            throw rpcError(-32602, "Pass either 'path' or 'source'");
        }
        if (typeof args.path === "string" && !isAbsolute(args.path)) {
            throw rpcError(-32602, "'path' must be absolute");
        }
        if (args.projectRoot !== undefined) {
            if (typeof args.path !== "string") {
                throw rpcError(-32602, "'projectRoot' requires 'path'");
            }
            if (
                typeof args.projectRoot !== "string" ||
                !isAbsolute(args.projectRoot)
            ) {
                throw rpcError(-32602, "'projectRoot' must be absolute");
            }
        }
        if (
            args.style !== undefined &&
            !["fluent", "material", "cupertino", "cosmic"].includes(args.style)
        ) {
            throw rpcError(
                -32602,
                "'style' must be fluent, material, cupertino, or cosmic",
            );
        }
        let checked;
        try {
            const { checkSlint } = await import("./checker.mjs");
            checked = await checkSlint(args);
        } catch (error) {
            return textResult(error.message, true);
        }
        const { image, ...structuredContent } = checked;
        if (image)
            Object.assign(structuredContent, {
                width: image.width,
                height: image.height,
            });
        const summary = [
            `${checked.ok ? "Check passed" : "Check failed"} with ${checked.runtime}.`,
            ...checked.diagnostics.map(
                (diagnostic) =>
                    `${diagnostic.fileName}:${diagnostic.lineNumber}:${diagnostic.columnNumber}: ${diagnostic.severity}: ${diagnostic.message}`,
            ),
            ...(checked.renderError
                ? [`Rendering failed: ${checked.renderError}`]
                : []),
        ].join("\n");
        return {
            content: [
                { type: "text", text: summary },
                ...(image
                    ? [
                          {
                              type: "image",
                              data: image.png,
                              mimeType: "image/png",
                          },
                      ]
                    : []),
            ],
            structuredContent,
            ...(!checked.ok && { isError: true }),
        };
    },
};

const handlers = {
    initialize: (params) => ({
        protocolVersion: params?.protocolVersion ?? "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "slint-preview", version: pluginVersion, icons },
    }),
    ping: () => ({}),
    "tools/list": () => ({ tools }),
    "tools/call": (params) => {
        const name = params?.name;
        if (!tools.some((tool) => tool.name === name)) {
            throw rpcError(-32602, `Unknown tool: ${name}`);
        }
        return toolCalls[name](params.arguments ?? {});
    },
};

function rpcError(code, message) {
    return Object.assign(new Error(message), { code });
}

function send(message) {
    process.stdout.write(JSON.stringify(message) + "\n");
}

createInterface({ input: process.stdin }).on("line", (line) => {
    if (!line.trim()) return;
    let message;
    try {
        message = JSON.parse(line);
    } catch {
        send({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32700, message: "Parse error" },
        });
        return;
    }
    // Notifications have no id and get no response.
    if (message.id === undefined) return;
    const handler = handlers[message.method];
    if (!handler) {
        send({
            jsonrpc: "2.0",
            id: message.id,
            error: {
                code: -32601,
                message: `Method not found: ${message.method}`,
            },
        });
        return;
    }
    Promise.resolve()
        .then(() => handler(message.params))
        .then(
            (result) => send({ jsonrpc: "2.0", id: message.id, result }),
            (e) =>
                send({
                    jsonrpc: "2.0",
                    id: message.id,
                    error: { code: e.code ?? -32603, message: e.message },
                }),
        );
});
