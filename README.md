# Codex RTL Hebrew

Tools for keeping Hebrew and other RTL text readable inside the OpenAI Codex VS Code panel.

As of April 26, 2026, the local build `openai.chatgpt-26.5422.30944-darwin-x64` renders Hebrew correctly in native mode, so no patch is preferred on that build. This repo keeps the patch workflow available for older or regressed builds.

## What is in this repo

- A VS Code extension that can apply, restore, and check an RTL patch.
- CLI scripts for the same workflow.
- A Codex skill snapshot under [`skill/`](skill) for users who want the automation instructions packaged with the repo.

## Quick status check

```bash
npm run status
```

If you see `Patched: false` together with `Preferred mode: native`, the current extension build is already good and you can leave it unpatched.

## Apply the patch

```bash
npm run apply
```

Then reload VS Code and reopen the Codex panel.

## Restore original files

```bash
npm run restore
```

## VS Code command palette

After installing the extension locally, these commands are available:

- `Codex RTL Hebrew: Apply RTL Patch`
- `Codex RTL Hebrew: Restore Original Codex Files`
- `Codex RTL Hebrew: Show Patch Status`

## Notes

The patcher looks for the newest installed `openai.chatgpt-*` or `openai.codex-*` extension under `~/.vscode/extensions`.

When applied, it keeps code blocks, inline code, diffs, Monaco/editor widgets, commands, and file paths left-to-right so mixed Hebrew and technical text stay readable.

If the OpenAI extension updates and RTL regresses again, run the patch command again.
