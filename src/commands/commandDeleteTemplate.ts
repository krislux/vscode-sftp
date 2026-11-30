import * as vscode from 'vscode';
import { COMMAND_DELETE_TEMPLATE } from '../constants';
import { getTemplates, setTemplates } from '../modules/templates';
import { checkCommand } from './abstract/createCommand';

export default checkCommand({
  id: COMMAND_DELETE_TEMPLATE,

  async handleCommand() {
    const templates = getTemplates();
    const names = Object.keys(templates);
    if (names.length === 0) {
      vscode.window.showInformationMessage('There are no saved templates.');
      return;
    }

    const name = await vscode.window.showQuickPick(names, { placeHolder: 'Delete which template?' });
    if (!name) {
      return;
    }
    const answer = await vscode.window.showWarningMessage(`Delete the template "${name}"?`, { modal: true }, 'Delete');
    if (answer !== 'Delete') {
      return;
    }

    delete templates[name];
    await setTemplates(templates);
  },
});
