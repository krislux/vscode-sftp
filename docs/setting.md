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

### remotefs.remote
Shared connection settings that several projects can refer to with the [remote](configuration.md#remote) option. See [Configuration in User Setting](../README.md#configuration-in-user-setting).
