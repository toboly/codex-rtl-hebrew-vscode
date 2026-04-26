#!/usr/bin/env node
const { getPatchStatus } = require("../src/core");

const status = getPatchStatus();

console.log(`Patched: ${status.patched}`);
console.log(`Preferred mode: ${status.preferredMode}`);
console.log(`Codex extension: ${status.target.extensionDir}`);

if (!status.patched && status.preferredMode === "native") {
  console.log("Native RTL is preferred for this installed build.");
} else if (!status.patched) {
  console.log("Apply the patch if Hebrew or mixed RTL text still renders incorrectly.");
}
