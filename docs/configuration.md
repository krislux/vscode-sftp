# Configuration

The configuration is stored in `.vscode/sftp.json` in the workspace folder. Run `SFTP: Config` from the command palette (`Ctrl+Shift+P`) to create or open it.

The file holds one configuration object, or an array of them (see [Multiple Context](../README.md#multiple-context)). Unknown options are ignored. Values are checked when a command runs, and a wrong type gives an error such as `"port" must be an integer`.

## Contents

- **General:** [name](#name), [context](#context), [protocol](#protocol), [host](#host), [port](#port), [username](#username), [password](#password), [remotePath](#remotepath), [connectTimeout](#connecttimeout)
- **Transfers:** [uploadOnSave](#uploadonsave), [downloadOnOpen](#downloadonopen), [useTempFile](#usetempfile), [openSsh](#openssh), [filePerm](#fileperm), [dirPerm](#dirperm), [concurrency](#concurrency), [remoteTimeOffsetInHours](#remotetimeoffsetinhours)
- **Selecting files:** [ignore](#ignore), [ignoreFile](#ignorefile), [watcher](#watcher), [syncOption](#syncoption)
- **Remote Explorer:** [remoteExplorer](#remoteexplorer)
- **Profiles and shared settings:** [profiles](#profiles), [defaultProfile](#defaultprofile), [remote](#remote)
- **SFTP only:** [privateKeyPath](#privatekeypath), [passphrase](#passphrase), [agent](#agent), [interactiveAuth](#interactiveauth), [sshConfigPath](#sshconfigpath), [hop](#hop), [algorithms](#algorithms), [limitOpenFilesOnRemote](#limitopenfilesonremote), [sshCustomParams](#sshcustomparams)
- **FTP only:** [secure](#secure), [secureOptions](#secureoptions)

## General

### name
A name for the configuration, shown in the Remote Explorer and in messages. Give each configuration a name when the file has more than one.

| Key | Value |
| --- | --- |
| *name* | *string* |

```json
{
  "name": "My Server"
}
```

### context
The local folder this configuration covers, relative to the workspace folder. It is mapped to `remotePath`. Use it to sync only a subfolder, or to have several configurations for different subfolders.

| Key | Value | Default |
| --- | --- | --- |
| *context* | *string* | *The workspace folder.* |

```json
{
  "context": "build"
}
```

### protocol
The transfer protocol. `local` copies to a folder on the same machine (`remotePath` is then a local path), for example a mounted network drive.

| Key | Value | Default |
| --- | --- | --- |
| *protocol* | `sftp`, `ftp` *or* `local` | `sftp` |

```json
{
  "protocol": "ftp"
}
```

### host
Hostname or IP address of the server. **Required to connect.** It may be left out of a profile that never connects (e.g. one that only turns syncing off); you get an error only when something tries to connect. For SFTP it can also be a `Host` alias from your [SSH config](#sshconfigpath).

| Key | Value |
| --- | --- |
| *host* | *string* |

```json
{
  "host": "server.example.com"
}
```

### port
Port of the server.

| Key | Value | Default |
| --- | --- | --- |
| *port* | *integer* | `22` *for SFTP,* `21` *for FTP* |

For implicit FTPS (`"secure": "implicit"`), set the port yourself, usually `990`.

```json
{
  "port": 2222
}
```

### username
Username for authentication. **Required to connect**, like `host`. For SFTP it can come from your [SSH config](#sshconfigpath) instead.

| Key | Value |
| --- | --- |
| *username* | *string* |

```json
{
  "username": "user1"
}
```

### password
Password for authentication. If it is left out, and there is no other way to log in (key, agent), you are asked for it when connecting.

> **Warning:** the password is stored in plain text in `sftp.json`. Leave it out, or use a key or an agent, if the file could be shared (e.g. committed to git).

| Key | Value |
| --- | --- |
| *password* | *string* |

```json
{
  "password": "Password123"
}
```

### remotePath
The folder on the server that `context` is mapped to. **Required.** Use an absolute path.

| Key | Value |
| --- | --- |
| *remotePath* | *string* |

```json
{
  "remotePath": "/var/www/site"
}
```

### connectTimeout
How long to wait for a connection, in milliseconds.

| Key | Value | Default |
| --- | --- | --- |
| *connectTimeout* | *integer* | `10000` |

```json
{
  "connectTimeout": 15000
}
```

## Transfers

### uploadOnSave
Upload a file when it is saved in VS Code.

| Key | Value | Default |
| --- | --- | --- |
| *uploadOnSave* | *boolean* | `false` |

```json
{
  "uploadOnSave": true
}
```

### downloadOnOpen
Download a file from the server when it is opened in VS Code, replacing the local copy. With `"confirm"`, you are asked first.

| Key | Value | Default |
| --- | --- | --- |
| *downloadOnOpen* | *boolean* *or* `"confirm"` | `false` |

```json
{
  "downloadOnOpen": "confirm"
}
```

### useTempFile
Upload to a temporary file (`<name>.new`) first, and replace the real file only when the upload has finished. Visitors of a website then never see a half-uploaded file. The file's permissions are kept.

| Key | Value | Default |
| --- | --- | --- |
| *useTempFile* | *boolean* | `false` |

```json
{
  "useTempFile": true
}
```

### openSsh
With `useTempFile`, replace the file in one atomic step, using an OpenSSH extension (`posix-rename`). Only works with OpenSSH servers, and only has an effect together with `useTempFile`.

| Key | Value | Default |
| --- | --- | --- |
| *openSsh* | *boolean* | `false` |

```json
{
  "useTempFile": true,
  "openSsh": true
}
```

### filePerm
Permissions to set on uploaded files, in octal, as a string or a number (`"644"` and `644` are the same). Without it, an existing file keeps its permissions and a new file gets the server's default (SFTP: the local file's permissions).

| Key | Value |
| --- | --- |
| *filePerm* | *string* *or* *integer* |

```json
{
  "filePerm": "644"
}
```

### dirPerm
Permissions to set on folders created on the server, in octal. Over FTP this needs `SITE CHMOD` support; if the server refuses, a warning is logged and the upload continues.

| Key | Value |
| --- | --- |
| *dirPerm* | *string* *or* *integer* |

```json
{
  "dirPerm": "755"
}
```

### concurrency
How many files are transferred at the same time over SFTP. Lower it if the server limits the number of open files or sessions. FTP always transfers one file at a time.

| Key | Value | Default |
| --- | --- | --- |
| *concurrency* | *integer* | `4` |

```json
{
  "concurrency": 2
}
```

### remoteTimeOffsetInHours
The difference between the server's clock (or time zone) and the local one, in hours: remote minus local. Sync compares modification times, so set this if the server reports times in another time zone. This is mostly needed for FTP, where many servers list times in their local time.

| Key | Value | Default |
| --- | --- | --- |
| *remoteTimeOffsetInHours* | *number* | `0` |

```json
{
  "remoteTimeOffsetInHours": -1
}
```

## Selecting files

### ignore
Files and folders to leave out of uploads, downloads and syncs, in [gitignore](https://git-scm.com/docs/gitignore) syntax, relative to `context`.

| Key | Value | Default |
| --- | --- | --- |
| *ignore* | *string[]* | `[]` |

```json
{
  "ignore": [".vscode", ".git", ".DS_Store", "*.log", "/node_modules"]
}
```

The `Force Upload` and `Force Download` commands disregard these rules.

### ignoreFile
A file with more ignore rules, one per line, in gitignore syntax. A relative path is relative to the workspace folder; `~` is your home folder. The rules are added to `ignore`.

| Key | Value |
| --- | --- |
| *ignoreFile* | *string* |

```json
{
  "ignoreFile": ".gitignore"
}
```

### watcher
Watch files for changes made outside the VS Code editor (by a build tool, `git checkout`, a file manager), and upload or delete them on the server. Saves in the editor are handled by `uploadOnSave`; a file is never uploaded twice for the same save. Only allowed at the top level, not in a profile.

| Key | Value | Default |
| --- | --- | --- |
| *watcher.files* | *string* (a glob pattern, relative to `context`) | *Nothing is watched.* |
| *watcher.autoUpload* | *boolean* | `false` |
| *watcher.autoDelete* | *boolean* | `false` |

```json
{
  "watcher": {
    "files": "dist/**/*.{js,css}",
    "autoUpload": true,
    "autoDelete": false
  }
}
```

Changes are collected for about half a second and then handled together. Files that the extension itself downloads are not uploaded back.

### syncOption
How the `Sync` commands behave. By default a sync copies files that are missing on the destination, and files whose modification time (to the second) or size differ, in either direction of age.

| Key | Value | Effect |
| --- | --- | --- |
| *syncOption.delete* | *boolean* | Delete files and folders on the destination that don't exist on the source (except ignored ones). If the source can't be read, nothing is deleted. |
| *syncOption.skipCreate* | *boolean* | Don't create files that only exist on the source; only update existing ones. |
| *syncOption.ignoreExisting* | *boolean* | Don't touch files that already exist on the destination; only create missing ones. Existing folders are still searched for new files. |
| *syncOption.update* | *boolean* | Only copy a file when the source is newer than the destination. |

```json
{
  "syncOption": {
    "delete": true,
    "update": true
  }
}
```

`Sync Both Directions` always copies the newer file, and copies files that exist on only one side to the other. It never deletes, so `delete` has no effect there.

## Remote Explorer

### remoteExplorer
Options for the SFTP view in the Activity Bar.

| Key | Value | Default |
| --- | --- | --- |
| *remoteExplorer.filesExclude* | *string[]* (gitignore syntax) | `[]` |
| *remoteExplorer.order* | *number* | `0` |

`filesExclude` hides files and folders in the Remote Explorer. `.git`, `.svn`, `.hg`, `CVS` and `.DS_Store` are always hidden. `order` sorts the configurations in the explorer, lowest first; equal values are sorted by name.

```json
{
  "remoteExplorer": {
    "filesExclude": ["node_modules", "*.log"],
    "order": 1
  }
}
```

## Profiles and shared settings

### profiles
Named sets of options that override the top-level ones, for example for a development and a production server. Switch between them with `SFTP: Set Profile`, or from the [status bar menu](../README.md#status-bar-menu). `context` and `watcher` are only allowed at the top level. See [Profiles](../README.md#profiles) for an example.

| Key | Value |
| --- | --- |
| *profiles* | *object* (profile name → options) |

### defaultProfile
The profile to use when the workspace is opened.

| Key | Value |
| --- | --- |
| *defaultProfile* | *string* |

### remote
Take the connection settings from the `remotefs.remote` user setting (as used by the remote-fs extension), so they don't have to be in every project. Options in `sftp.json` take precedence. See [Configuration in User Setting](../README.md#configuration-in-user-setting).

| Key | Value |
| --- | --- |
| *remote* | *string* (the name of an entry in `remotefs.remote`) |

## SFTP only

### privateKeyPath
Path to your private key. A relative path is relative to the workspace folder; `~` is your home folder. Don't combine it with `agent`.

| Key | Value |
| --- | --- |
| *privateKeyPath* | *string* |

```json
{
  "privateKeyPath": "~/.ssh/id_ed25519"
}
```

### passphrase
The passphrase of an encrypted private key. Set it to `true` to be asked for it when connecting, instead of storing it in the file.

| Key | Value |
| --- | --- |
| *passphrase* | *string* *or* `true` |

```json
{
  "passphrase": true
}
```

### agent
Log in through an SSH agent: the path to the agent's socket, or an environment variable that holds it, written with a `$`. On Windows, use `pageant` for PuTTY's Pageant, or `\\.\pipe\openssh-ssh-agent` for the Windows OpenSSH agent.

| Key | Value |
| --- | --- |
| *agent* | *string* |

```json
{
  "agent": "$SSH_AUTH_SOCK"
}
```

### interactiveAuth
Use keyboard-interactive authentication, as for one-time codes (two-factor login). With `true`, you are asked for each answer the server requests. With a list, the answers are given in that order, and you are asked for any further ones. The server must have keyboard-interactive authentication enabled.

| Key | Value | Default |
| --- | --- | --- |
| *interactiveAuth* | *boolean* *or* *string[]* | `false` |

```json
{
  "interactiveAuth": true
}
```

### sshConfigPath
Your SSH client configuration file. Values for the matching `Host` sections (wildcards included, first value wins, as with `ssh`) are used for anything `sftp.json` doesn't set: `HostName`, `Port`, `User`, `IdentityFile`, `ConnectTimeout`, `ServerAliveInterval` and `ServerAliveCountMax`. `Match exec` lines are never run.

| Key | Value | Default |
| --- | --- | --- |
| *sshConfigPath* | *string* | `~/.ssh/config` |

```json
{
  "sshConfigPath": "~/.ssh/work_config"
}
```

### hop
Connect through one or more jump hosts. The top-level `host`, `username` etc. are the first hop; `hop` is the next host (an object), or the following hosts in order (an array). See [Connection Hopping](../README.md#connection-hopping) for examples.

| Key | Value |
| --- | --- |
| *hop* | *object* *or* *object[]* |

### algorithms
Override the algorithms used for the connection: `kex`, `cipher`, `serverHostKey` and `hmac`, each a list in order of preference. Without it, the defaults of the [ssh2](https://github.com/mscdex/ssh2#client-methods) library are used, which suit current servers. Only set it for an old server that can't connect otherwise (the debug log shows what the server offers).

| Key | Value |
| --- | --- |
| *algorithms* | *object* |

```json
{
  "algorithms": {
    "kex": ["ecdh-sha2-nistp256", "diffie-hellman-group14-sha256", "diffie-hellman-group14-sha1"]
  }
}
```

### limitOpenFilesOnRemote
Limit how many files the extension has open on the server at the same time. Use it only if transfers fail because the server runs out of file descriptors ("Failure" errors). `true` sets the limit to 222; a number sets it to that value, at least 127.

| Key | Value | Default |
| --- | --- | --- |
| *limitOpenFilesOnRemote* | *boolean* *or* *integer* | `false` |

```json
{
  "limitOpenFilesOnRemote": true
}
```

### sshCustomParams
Extra arguments for the `ssh` command that `SFTP: Open SSH in Terminal` runs. They don't affect transfers.

| Key | Value |
| --- | --- |
| *sshCustomParams* | *string* |

```json
{
  "sshCustomParams": "-t \"cd /var/www; bash\""
}
```

## FTP only

### secure
Encrypt the connection with TLS (FTPS). `true` uses explicit FTPS (`AUTH TLS`) on the normal port, which encrypts both the control and the data connections. `"implicit"` uses implicit FTPS, an older variant that usually runs on port 990 (set [port](#port)).

| Key | Value | Default |
| --- | --- | --- |
| *secure* | *boolean* *or* `"implicit"` | `false` |

```json
{
  "secure": true
}
```

### secureOptions
Extra options for the TLS connection, passed to Node's [`tls.connect()`](https://nodejs.org/api/tls.html#tlsconnectoptions-callback). For example, `"rejectUnauthorized": false` accepts a self-signed certificate (this makes the connection open to impersonation).

| Key | Value |
| --- | --- |
| *secureOptions* | *object* |

```json
{
  "secureOptions": {
    "rejectUnauthorized": false
  }
}
```
