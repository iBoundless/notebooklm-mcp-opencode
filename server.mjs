#!/usr/bin/env node
// Точка входа MCP. По умолчанию берет Chromium из patchright, а не системный Chrome.
process.env.NOTEBOOKLM_BROWSER_CHANNEL ||= 'chromium';
const entry = new URL('./node_modules/notebooklm-mcp/dist/index.js', import.meta.url);
const { fileURLToPath } = await import('node:url');
process.argv[1] = fileURLToPath(entry);
await import(entry);
