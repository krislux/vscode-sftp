const mockRemotes: Record<string, object> = {};
jest.mock('../../host', () => ({
  ...jest.requireActual('../../host'),
  getUserSetting: () => ({ get: (key: string) => mockRemotes[key] }),
}));

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import FileService from '../fileService';
import { validateConfig } from '../../modules/config';
import app from '../../app';

function configOf(raw: object) {
  const service = new FileService('/project', '/project', raw as any);
  service.setConfigValidator(validateConfig);
  return service.getConfig();
}

function sshConfigFile(text: string) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sshcfg-')), 'config');
  fs.writeFileSync(file, text);
  return file;
}

beforeEach(() => app.fsCache.clear());

describe('the `remote` user setting (ISSUES #11)', () => {
  beforeEach(() => {
    mockRemotes.myftp = { scheme: 'ftp', host: 'ftp.example.com', port: 2121, connectTimeout: 3000, secure: true };
  });

  test('fills in protocol and options the file leaves out, instead of the defaults', () => {
    const config = configOf({ remote: 'myftp', username: 'me', remotePath: '/www' });
    expect(config).toMatchObject({ protocol: 'ftp', host: 'ftp.example.com', port: 2121, connectTimeout: 3000, secure: true });
  });

  test('values in the file still win', () => {
    const config = configOf({ remote: 'myftp', username: 'me', remotePath: '/www', connectTimeout: 7000 });
    expect(config.connectTimeout).toBe(7000);
  });
});

describe('~/.ssh/config (ISSUES #12)', () => {
  const sshConfigPath = sshConfigFile(`
Host myalias
  HostName real.example.com
  Port 2222
  ServerAliveInterval 15
  ServerAliveCountMax 5
  ConnectTimeout 7
`);

  test('timeouts and keepalive are taken over, converted from seconds', () => {
    const config: any = configOf({ host: 'myalias', username: 'me', remotePath: '/', sshConfigPath });
    expect(config).toMatchObject({
      host: 'real.example.com',
      port: 2222,
      keepaliveInterval: 15000,
      keepaliveCountMax: 5,
      connectTimeout: 7000,
    });
  });

  test('values in the file still win', () => {
    const config = configOf({ host: 'myalias', username: 'me', remotePath: '/', sshConfigPath, connectTimeout: 1000, port: 22 });
    expect(config).toMatchObject({ connectTimeout: 1000, port: 22 });
  });
});

describe('defaults', () => {
  test('are applied to everything left unset', () => {
    const config = configOf({ host: 'h', username: 'me', remotePath: '/', sshConfigPath: '/nonexistent' });
    expect(config).toMatchObject({ protocol: 'sftp', connectTimeout: 10000, concurrency: 4, remoteExplorer: { order: 0 } });
  });

  test('remoteExplorer.filesExclude keeps the default order (ISSUES #40)', () => {
    const config = configOf({
      host: 'h', username: 'me', remotePath: '/', sshConfigPath: '/nonexistent',
      remoteExplorer: { filesExclude: ['node_modules'] },
    });
    expect(config.remoteExplorer).toEqual({ order: 0, filesExclude: ['node_modules'] });
  });
});

describe('ignore with a remote path that starts like the local folder (ISSUES #55)', () => {
  test('the remote path is matched relative to remotePath', () => {
    const service = new FileService('/srv/app', '/srv/app', { host: 'h', username: 'u', remotePath: '/srv/app2', ignore: ['node_modules'], sshConfigPath: '/nonexistent' } as any);
    const ignore = service.getConfig().ignore as any;
    expect(ignore('/srv/app2/node_modules/x.js')).toBe(true);
    expect(ignore('/srv/app/node_modules/x.js')).toBe(true);
    expect(ignore('/srv/app2/src/x.js')).toBe(false);
  });
});

describe('a profile without host and username (e.g. one that only turns syncing off)', () => {
  const sshConfigPath = sshConfigFile(`
Host *
  ServerAliveInterval 15
`);
  const raw = {
    remotePath: '/',
    sshConfigPath,
    profiles: {
      local: { uploadOnSave: false },
      dev: { host: 'dev.example.com', username: 'me', uploadOnSave: true },
    },
  };

  function serviceWith(config: object) {
    const service = new FileService('/project', '/project', config as any);
    service.setConfigValidator(validateConfig);
    return service;
  }

  test('loads without error, even with an ~/.ssh/config', () => {
    const config = serviceWith(raw).getConfig('local');
    expect(config.host).toBeUndefined();
    expect(config.username).toBeUndefined();
    expect(config.uploadOnSave).toBe(false);
  });

  test('getAllConfig() includes it next to the profiles that have a host', () => {
    const configs = serviceWith(raw).getAllConfig();
    expect(configs.map(c => c.host)).toEqual([undefined, 'dev.example.com']);
  });

  test('fails with a clear message only when connecting', async () => {
    const service = serviceWith(raw);
    const config = service.getConfig('local');
    await expect(service.getRemoteFileSystem(config)).rejects.toThrow('No "host" or "username" is set');
  });

  test('a host alone is not enough to connect', async () => {
    const service = serviceWith({ ...raw, profiles: { nouser: { host: 'h' } } });
    const config = service.getConfig('nouser');
    await expect(service.getRemoteFileSystem(config)).rejects.toThrow('No "username" is set');
  });
});
