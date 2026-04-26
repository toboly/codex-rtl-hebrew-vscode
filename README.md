# Codex RTL Hebrew for VS Code

Tools for keeping Hebrew and other RTL text readable inside the OpenAI Codex VS Code panel.

As of April 26, 2026, the local build `openai.chatgpt-26.5422.30944-darwin-x64` renders Hebrew correctly in native mode, so no patch is preferred on that build. This repo keeps the patch workflow available for older or regressed builds.

This project is intended for users who see Hebrew rendered left-to-right, mixed punctuation in the wrong place, or broken RTL alignment in the Codex VS Code panel.

Suggested public repository name: `codex-rtl-hebrew-vscode`

## Recommended first step

Check whether your installed build already renders Hebrew correctly:

```bash
npm run status
```

If you see `Patched: false` together with `Preferred mode: native`, your current extension build is already good and you should leave it unpatched.

## When to use this repo

Use it when:

- Hebrew or other RTL text appears left-to-right in the Codex panel.
- Mixed Hebrew and English messages are hard to read.
- A new OpenAI Codex extension update regressed RTL rendering.

## What is in this repo

- A VS Code extension that can apply, restore, and check an RTL patch.
- CLI scripts for the same workflow.
- A Codex skill snapshot under [`skill/`](skill) for users who want the automation instructions packaged with the repo.

## Quick start

### 1. Check status

```bash
npm run status
```

### 2. Apply the patch only if needed

```bash
npm run apply
```

Then reload VS Code and reopen the Codex panel.

### 3. Restore original files if needed

```bash
npm run restore
```

## VS Code command palette

After installing the extension locally, these commands are available:

- `Codex RTL Hebrew: Apply RTL Patch`
- `Codex RTL Hebrew: Restore Original Codex Files`
- `Codex RTL Hebrew: Show Patch Status`

## What the patch changes

The patcher looks for the newest installed `openai.chatgpt-*` or `openai.codex-*` extension under `~/.vscode/extensions`.

When applied, it keeps code blocks, inline code, diffs, Monaco/editor widgets, commands, and file paths left-to-right so mixed Hebrew and technical text stay readable.

## Limitations

- This project modifies local installed VS Code extension files under `~/.vscode/extensions`.
- If the OpenAI extension updates and RTL regresses again, run the patch command again.
- This repository is not an official OpenAI project.
