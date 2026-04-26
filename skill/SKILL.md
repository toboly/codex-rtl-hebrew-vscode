---
name: codex-rtl-hebrew-vscode
description: Fix Hebrew and other RTL text rendering in the OpenAI Codex VS Code panel by applying, checking, or restoring a local RTL patch to the installed Codex extension webview. Use when Hebrew appears left-to-right, mixed Hebrew/English messages are hard to read, or the Codex VS Code extension was updated and needs the RTL patch reapplied.
---

# Codex RTL Hebrew for VS Code

Use this skill when the user wants Hebrew/RTL text in the OpenAI Codex VS Code panel to render right-to-left.

## Quick Workflow

1. Check whether the patch is already applied:

   ```bash
   node skill/scripts/codex-rtl-hebrew.js status
   ```

   If status says `Patched: false` and `Preferred mode: native`, stop there unless the panel still looks wrong.

2. Apply or reapply the patch:

   ```bash
   node skill/scripts/codex-rtl-hebrew.js apply
   ```

3. Tell the user to reload VS Code and reopen the Codex panel.

4. If the user wants to undo the change:

   ```bash
   node skill/scripts/codex-rtl-hebrew.js restore
   ```

## What The Script Does

- Finds the newest installed `openai.chatgpt-*` or `openai.codex-*` extension under `~/.vscode/extensions`.
- Patches its `webview/index.html` with RTL CSS.
- Patches the webview main script with a runtime observer that marks Hebrew/RTL text, including newly streamed assistant messages and Hebrew text typed into prompt fields.
- Keeps `pre`, `code`, diffs, Monaco/editor areas, commands, and paths left-to-right.
- Creates `.codex-rtl-hebrew.bak` backups before changing files.
- Removes only its own marked blocks when restoring, including older `0.1.0` blocks.

## Safety Notes

- Reapply after the OpenAI Codex VS Code extension updates.
- If the script cannot find `~/.vscode/extensions/openai.chatgpt-*` or `~/.vscode/extensions/openai.codex-*`, ask the user to install or open the Codex VS Code extension first.
- If VS Code is installed in a nonstandard extension directory, adapt the script rather than guessing.
- Do not edit unrelated VS Code extension files.
