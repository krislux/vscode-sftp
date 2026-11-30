import { findSensitiveFields } from '../templates';

describe('findSensitiveFields', () => {
  test('a config without secrets has none', () => {
    expect(
      findSensitiveFields({
        host: 'h',
        username: 'u',
        privateKeyPath: '~/.ssh/id_rsa',
        passphrase: true,
        interactiveAuth: true,
        secureOptions: { rejectUnauthorized: false },
        profiles: { prod: { host: 'p' } },
      })
    ).toEqual([]);
  });

  test('secrets are found at any depth', () => {
    expect(
      findSensitiveFields({
        password: 'top',
        passphrase: 'pp',
        interactiveAuth: ['123456'],
        secureOptions: { key: 'KEY', passphrase: 'x' },
        profiles: { prod: { password: 'prod-secret' } },
        hop: [{ host: 'jump', password: 'hop-secret' }],
      })
    ).toEqual([
      'password',
      'passphrase',
      'interactiveAuth',
      'secureOptions.key',
      'secureOptions.passphrase',
      'profiles.prod.password',
      'hop[0].password',
    ]);
  });

  test('empty values are not secrets', () => {
    expect(findSensitiveFields({ password: '', interactiveAuth: [], passphrase: null })).toEqual([]);
  });

  test('a list of configs is searched too', () => {
    expect(findSensitiveFields([{ name: 'a' }, { name: 'b', password: 'x' }])).toEqual(['[1].password']);
  });
});
