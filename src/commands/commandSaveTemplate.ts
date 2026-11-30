import * as path from 'path';
import * as fs from 'fs';
import * as vscode from 'vscode';
import { COMMAND_SAVE_TEMPLATE, CONFIG_PATH } from '../constants';
import { getWorkspaceFolders } from '../host';
import { isConfigFile } from '../helper';
import { findSensitiveFields, getTemplates, setTemplates } from '../modules/templates';
import { checkCommand } from './abstract/createCommand';

/** The sftp.json in the active editor, or else the one in the (chosen) workspace folder. */
async function pickConfigFile(): Promise<vscode.Uri | undefined> {
  const editor = vscode.window.activeTextEditor;
  if (editor && isConfigFile(editor.document.uri)) {
    return editor.document.uri;
  }
  const files = (getWorkspaceFolders() || [])
    .map(folder => ({ label: folder.name, uri: vscode.Uri.file(path.join(folder.uri.fsPath, CONFIG_PATH)) }))
    .filter(item => fs.existsSync(item.uri.fsPath));
  if (files.length <= 1) {
    return files.length ? files[0].uri : undefined;
  }
  const item = await vscode.window.showQuickPick(files, { placeHolder: 'Save the sftp.json of which folder?' });
  return item && item.uri;
}

export default checkCommand({
  id: COMMAND_SAVE_TEMPLATE,

  async handleCommand() {
    const uri = await pickConfigFile();
    if (!uri) {
      vscode.window.showInformationMessage('There is no sftp.json to save as a template.');
      return;
    }

    // Unsaved changes in the editor are included.
    const document = await vscode.workspace.openTextDocument(uri);
    let config;
    try {
      config = JSON.parse(document.getText());
    } catch (error) {
      vscode.window.showErrorMessage(`${uri.fsPath} is not valid JSON: ${error.message}`);
      return;
    }

    // Templates are synced with Settings Sync, so secrets must not go in.
    const sensitive = findSensitiveFields(config);
    if (sensitive.length > 0) {
      vscode.window.showWarningMessage('Please remove all sensitive values before saving as a template.', {
        modal: true,
        detail: `Sensitive fields: ${sensitive.join(', ')}`,
      });
      return;
    }

    const name = await vscode.window.showInputBox({
      prompt: 'Template name',
      value: (!Array.isArray(config) && config.name) || '',
    });
    if (!name) {
      return;
    }

    const templates = getTemplates();
    if (templates[name] !== undefined) {
      const answer = await vscode.window.showWarningMessage(
        `A template named "${name}" already exists. Replace it?`,
        { modal: true },
        'Replace'
      );
      if (answer !== 'Replace') {
        return;
      }
    }

    templates[name] = config;
    await setTemplates(templates);
    vscode.window.showInformationMessage(`Saved template "${name}". It is offered by "SFTP: Config" in new projects.`);
  },
});
