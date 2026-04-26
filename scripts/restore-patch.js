#!/usr/bin/env node
const { restorePatch, getPatchStatus } = require("../src/core");

const target = restorePatch();
const status = getPatchStatus();

console.log(`Patched: ${status.patched}`);
console.log(`Codex extension: ${target.extensionDir}`);
console.log("Reload VS Code and reopen the Codex panel.");
