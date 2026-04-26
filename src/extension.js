const vscode = require("vscode");
const { applyPatch, restorePatch, getPatchStatus } = require("./core");

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand("codexRtlHebrew.applyPatch", applyPatchCommand),
    vscode.commands.registerCommand("codexRtlHebrew.restorePatch", restorePatchCommand),
    vscode.commands.registerCommand("codexRtlHebrew.status", statusCommand),
  );

  const autoApply = vscode.workspace
    .getConfiguration("codexRtlHebrew")
    .get("autoApply", false);

  if (autoApply) {
    try {
      applyPatch();
    } catch (error) {
      console.error("Codex RTL Hebrew auto-apply failed:", error);
    }
  }
}

function deactivate() {}

async function applyPatchCommand() {
  try {
    const target = applyPatch();
    await vscode.window.showInformationMessage(
      `Codex RTL Hebrew: patched ${target.extensionDir}. Reload VS Code, then reopen Codex.`,
      "Reload Window",
    ).then((choice) => {
      if (choice === "Reload Window") {
        vscode.commands.executeCommand("workbench.action.reloadWindow");
      }
    });
  } catch (error) {
    vscode.window.showErrorMessage(`Codex RTL Hebrew: ${error.message}`);
  }
}

async function restorePatchCommand() {
  try {
    const target = restorePatch();
    await vscode.window.showInformationMessage(
      `Codex RTL Hebrew: restored ${target.extensionDir}. Reload VS Code.`,
      "Reload Window",
    ).then((choice) => {
      if (choice === "Reload Window") {
        vscode.commands.executeCommand("workbench.action.reloadWindow");
      }
    });
  } catch (error) {
    vscode.window.showErrorMessage(`Codex RTL Hebrew: ${error.message}`);
  }
}

async function statusCommand() {
  try {
    const status = getPatchStatus();
    let message;
    if (status.patched) {
      message = `Patched: ${status.target.extensionDir}`;
    } else if (status.preferredMode === "native") {
      message = `Not patched: ${status.target.extensionDir}. Native RTL is preferred for this build.`;
    } else {
      message = `Not patched: ${status.target.extensionDir}. Apply the patch if RTL still looks wrong.`;
    }
    vscode.window.showInformationMessage(`Codex RTL Hebrew: ${message}`);
  } catch (error) {
    vscode.window.showErrorMessage(`Codex RTL Hebrew: ${error.message}`);
  }
}

module.exports = {
  activate,
  deactivate,
};
