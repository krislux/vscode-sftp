// Reading and creating sftp.json (fs-extra was replaced with plain fs).
import * as fs from 'fs';
jest.mock('../src/host', () => ({ ...jest.requireActual('../src/host'), showTextDocument: jest.fn(() => Promise.resolve()) }));
jest.mock('../src/modules/templates', () => ({ getTemplates: jest.fn(() => ({})) }));
jest.mock('vscode', () => {
  const base = require('./helper/vscodeWithUri');
  const window = new Proxy({ showQuickPick: jest.fn() }, { get: (o, k) => (k in o ? o[k] : base.window[k]) });
  return new Proxy({ window }, { get: (o, k) => (k in o ? o[k] : base[k]) });
});
import * as os from 'os';
import * as path from 'path';
import { window } from 'vscode';
import { readConfigsFromFile, tryLoadConfigs, newConfig, configFromTemplate } from '../src/modules/config';
import { getTemplates } from '../src/modules/templates';

let dir: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sftp-config-test-'));
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

const configFile = () => path.join(dir, '.vscode', 'sftp.json');
function writeConfig(text: string) {
  fs.mkdirSync(path.join(dir, '.vscode'));
  fs.writeFileSync(configFile(), text);
}

test('a single config becomes a list of one', async () => {
  writeConfig('{"host": "h"}');
  expect(await readConfigsFromFile(configFile())).toEqual([{ host: 'h' }]);
});

test('a list of configs is kept', async () => {
  writeConfig('[{"host": "a"}, {"host": "b"}]');
  expect(await tryLoadConfigs(dir)).toEqual([{ host: 'a' }, { host: 'b' }]);
});

test('a UTF-8 BOM is ignored', async () => {
  writeConfig('﻿{"host": "h"}');
  expect(await readConfigsFromFile(configFile())).toEqual([{ host: 'h' }]);
});

test('a syntax error names the file', async () => {
  writeConfig('{"host": ');
  await expect(readConfigsFromFile(configFile())).rejects.toThrow(configFile() + ':');
});

test('no config file gives no configs', async () => {
  expect(await tryLoadConfigs(dir)).toEqual([]);
});

test('newConfig creates .vscode/sftp.json with a template, 4-space indented', async () => {
  await newConfig(dir);
  const text = fs.readFileSync(configFile(), 'utf8');
  // Named after the folder.
  expect(text.startsWith(`{\n    "name": "${path.basename(dir)}",\n`)).toBe(true);
  expect(text.endsWith('}\n')).toBe(true);
  expect(JSON.parse(text)).toMatchObject({ host: 'localhost', protocol: 'sftp', port: 22, remotePath: '/' });
});

test('newConfig leaves an existing config alone', async () => {
  writeConfig('{"host": "mine"}');
  await newConfig(dir);
  expect(fs.readFileSync(configFile(), 'utf8')).toBe('{"host": "mine"}');
});

describe('templates', () => {
  const template = { name: 'Old project', host: 'test.example.com', profiles: { local: { uploadOnSave: false } } };
  afterEach(() => {
    (getTemplates as jest.Mock).mockReturnValue({});
    (window.showQuickPick as jest.Mock).mockReset();
  });

  test('without saved templates, no picker is shown', async () => {
    await newConfig(dir);
    expect(window.showQuickPick).not.toHaveBeenCalled();
    expect(fs.existsSync(configFile())).toBe(true);
  });

  test('a picked template is written, named after the folder', async () => {
    (getTemplates as jest.Mock).mockReturnValue({ mine: template });
    (window.showQuickPick as jest.Mock).mockImplementation(items => Promise.resolve(items[0]));
    await newConfig(dir);

    const items = (window.showQuickPick as jest.Mock).mock.calls[0][0];
    expect(items.map(i => i.label)).toEqual(['mine', 'Default (built-in)']);
    expect(JSON.parse(fs.readFileSync(configFile(), 'utf8'))).toEqual({ ...template, name: path.basename(dir) });
  });

  test('cancelling the picker creates nothing', async () => {
    (getTemplates as jest.Mock).mockReturnValue({ mine: template });
    (window.showQuickPick as jest.Mock).mockResolvedValue(undefined);
    await newConfig(dir);
    expect(fs.existsSync(configFile())).toBe(false);
  });

  test('configFromTemplate puts name first and leaves a list of configs alone', () => {
    expect(Object.keys(configFromTemplate({ host: 'h', name: 'x' }, '/work/site'))).toEqual(['name', 'host']);
    expect(configFromTemplate({ host: 'h' }, '/work/site').name).toBe('site');
    const list = [{ name: 'a' }, { name: 'b' }];
    expect(configFromTemplate(list, '/work/site')).toBe(list);
  });
});
