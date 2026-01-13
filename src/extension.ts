import * as vscode from "vscode";
import * as path from "path";

function getRelativePath(doc: vscode.TextDocument): string {
  const ws = vscode.workspace.getWorkspaceFolder(doc.uri);
  if (!ws) return doc.fileName;
  return path.relative(ws.uri.fsPath, doc.fileName).replaceAll("\\", "/");
}

export function activate(context: vscode.ExtensionContext) {
  const copySelection = vscode.commands.registerCommand(
    "copyWithContext.copySelection",
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;

      const sel = editor.selection;
      if (sel.isEmpty) {
        vscode.window.showInformationMessage("Select some code first.");
        return;
      }

      const doc = editor.document;
      const rel = getRelativePath(doc);
      const lang = doc.languageId || "";

      const startLine = sel.start.line + 1;
      const endLine = sel.end.line + 1;

      const code = doc.getText(sel);

      const output =
        `// ${rel} (lines ${startLine}–${endLine})\n` +
        `\`\`\`${lang}\n` +
        `${code}\n` +
        `\`\`\``;

      await vscode.env.clipboard.writeText(output);
      vscode.window.showInformationMessage("Copied with context ✅");
    }
  );

  const copyFilePath = vscode.commands.registerCommand(
    "copyWithContext.copyFilePath",
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;

      const rel = getRelativePath(editor.document);
      await vscode.env.clipboard.writeText(rel);
      vscode.window.showInformationMessage("Copied file path ✅");
    }
  );

  context.subscriptions.push(copySelection, copyFilePath);
}

export function deactivate() {}
