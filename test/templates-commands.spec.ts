// SFTP: Save Config as Template / Delete Template.
jest.mock('vscode', () => {
  const base = require('./helper/vscodeWithUri');
  const settings: any = { templates: {} };
  const window = {
    activeTextEditor: undefined as any,
    showWarningMessage: jest.fn(),
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showInputBox: jest.fn(),
    showQuickPick: jest.fn(),
  };
  const workspace = {
    openTextDocument: jest.fn(),
    getConfiguration: () => ({
      get: (key: string, fallback: any) => settings[key] ?? fallback,
      update: jest.fn((key: string, value: any) => {
        settings[key] = value;
        return Promise.resolve();
      }),
    }),
  };
  const withBase = (o: any, b: any) => new Proxy(o, { get: (t, k) => (k in t ? t[k] : b[k]) });
  const overrides = { window: withBase(window, base.window), workspace: withBase(workspace, base.workspace), ConfigurationTarget: { Global: 1 }, __settings: settings };
  return new Proxy(overrides, { get: (o, key) => (key in o ? o[key] : base[key]) });
});
jest.mock('../src/helper', () => ({ ...jest.requireActual('../src/helper'), isConfigFile: () => true }));

import * as vscode from 'vscode';
import saveTemplate from '../src/commands/commandSaveTemplate';
import deleteTemplate from '../src/commands/commandDeleteTemplate';

const settings = (vscode as any).__settings;
const window = vscode.window as any;

function openConfig(config: any) {
  window.activeTextEditor = { document: { uri: vscode.Uri.file('/ws/.vscode/sftp.json') } };
  (vscode.workspace.openTextDocument as jest.Mock).mockResolvedValue({ getText: () => JSON.stringify(config) });
}

beforeEach(() => {
  jest.clearAllMocks();
  settings.templates = {};
});

describe('Save Config as Template', () => {
  test('refuses a config with secrets and lists them', async () => {
    openConfig({ name: 'site', host: 'h', profiles: { prod: { password: 'secret' } } });
    await saveTemplate.handleCommand();

    expect(window.showWarningMessage).toHaveBeenCalledWith(
      'Please remove all sensitive values before saving as a template.',
      expect.objectContaining({ modal: true, detail: 'Sensitive fields: profiles.prod.password' })
    );
    expect(window.showInputBox).not.toHaveBeenCalled();
    expect(settings.templates).toEqual({});
  });

  test('saves the config under the chosen name, suggesting its own name', async () => {
    const config = { name: 'site', host: 'h', privateKeyPath: '~/.ssh/id_rsa' };
    openConfig(config);
    window.showInputBox.mockResolvedValue('my template');
    await saveTemplate.handleCommand();

    expect(window.showInputBox).toHaveBeenCalledWith(expect.objectContaining({ value: 'site' }));
    expect(settings.templates).toEqual({ 'my template': config });
  });

  test('asks before replacing a template with the same name', async () => {
    settings.templates = { mine: { host: 'old' } };
    openConfig({ host: 'new' });
    window.showInputBox.mockResolvedValue('mine');
    window.showWarningMessage.mockResolvedValue(undefined);
    await saveTemplate.handleCommand();
    expect(settings.templates).toEqual({ mine: { host: 'old' } });

    window.showWarningMessage.mockResolvedValue('Replace');
    await saveTemplate.handleCommand();
    expect(settings.templates).toEqual({ mine: { host: 'new' } });
  });

  test('invalid JSON is reported, not saved', async () => {
    window.activeTextEditor = { document: { uri: vscode.Uri.file('/ws/.vscode/sftp.json') } };
    (vscode.workspace.openTextDocument as jest.Mock).mockResolvedValue({ getText: () => '{"host": ' });
    await saveTemplate.handleCommand();
    expect(window.showErrorMessage).toHaveBeenCalled();
    expect(window.showInputBox).not.toHaveBeenCalled();
  });
});

describe('Delete Template', () => {
  test('deletes the picked template after confirmation', async () => {
    settings.templates = { a: { host: 'a' }, b: { host: 'b' } };
    window.showQuickPick.mockResolvedValue('a');
    window.showWarningMessage.mockResolvedValue('Delete');
    await deleteTemplate.handleCommand();
    expect(settings.templates).toEqual({ b: { host: 'b' } });
  });

  test('keeps it when not confirmed', async () => {
    settings.templates = { a: { host: 'a' } };
    window.showQuickPick.mockResolvedValue('a');
    window.showWarningMessage.mockResolvedValue(undefined);
    await deleteTemplate.handleCommand();
    expect(settings.templates).toEqual({ a: { host: 'a' } });
  });
});
