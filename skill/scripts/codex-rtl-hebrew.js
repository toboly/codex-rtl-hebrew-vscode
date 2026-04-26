#!/usr/bin/env node
const path = require("path");
const { applyPatch, restorePatch, getPatchStatus } = require(path.join(
  __dirname,
  "..",
  "..",
  "src",
  "core",
));

function main() {
  const command = process.argv[2] || "status";

  if (!["apply", "restore", "status"].includes(command)) {
    console.error("Usage: node codex-rtl-hebrew.js [apply|restore|status]");
    process.exit(2);
  }

  if (command === "apply") {
    const target = applyPatch();
    const status = getPatchStatus();
    printStatus(status, target);
    console.log("Reload VS Code and reopen the Codex panel.");
    return;
  }

  if (command === "restore") {
    const target = restorePatch();
    const status = getPatchStatus();
    printStatus(status, target);
    console.log("Reload VS Code and reopen the Codex panel.");
    return;
  }

  const status = getPatchStatus();
  printStatus(status, status.target);
}

function printStatus(status, target) {
  console.log(`Patched: ${status.patched}`);
  console.log(`Preferred mode: ${status.preferredMode}`);
  console.log(`Codex extension: ${target.extensionDir}`);
}

main();
