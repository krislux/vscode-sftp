# Settings

These are VS Code settings (`File > Preferences > Settings`, search for `sftp`), not options in `sftp.json`. For those, see [Configuration](configuration.md).

### sftp.debug
Print debug messages to the `sftp` output channel (`View > Output`, then pick `sftp`): connection details, server responses and transfers. Passwords are masked. Reload VS Code after changing it.

| Key | Value | Default |
| --- | --- | --- |
| *sftp.debug* | *boolean* | `false` |

`sftp.printDebugLog` is an older name for the same setting. It still works.

### sftp.downloadWhenOpenInRemoteExplorer
When you open a file in the Remote Explorer, download it and open the local copy (like `Edit in Local`), instead of showing its content read-only (`View Content`).

| Key | Value | Default |
| --- | --- | --- |
| *sftp.downloadWhenOpenInRemoteExplorer* | *boolean* | `false` |

### sftp.templates
Templates for `SFTP: Config`: each key is a template name, each value the content of an `sftp.json`. Add them with `SFTP: Save Config as Template` and remove them with `SFTP: Delete Template`, or edit them here. They are synced with Settings Sync, so they must not contain passwords.

```json
"sftp.templates": {
  "Key login, local/test/prod": {
    "username": "me",
    "privateKeyPath": "~/.ssh/id_ed25519",
    "uploadOnSave": true,
    "profiles": {
      "local": { "uploadOnSave": false },
      "test": { "host": "test.example.com", "remotePath": "/var/www/site" },
      "prod": { "host": "example.com", "remotePath": "/var/www/site" }
    },
    "defaultProfile": "local"
  }
}
```

### remotefs.remote
Shared connection settings that several projects can refer to with the [remote](configuration.md#remote) option. See [Configuration in User Setting](../README.md#configuration-in-user-setting).
