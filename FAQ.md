# FAQ

- [Can I use Quick SFTP alongside another SFTP extension?](#can-i-use-quick-sftp-alongside-another-sftp-extension)
- [Error: Failure](#error-failure)
- [The connection to an old server fails](#the-connection-to-an-old-server-fails)
- [ENFILE: file table overflow (macOS)](#enfile-file-table-overflow-macos)
- [How do I upload the content of a folder, but not the folder itself?](#how-do-i-upload-the-content-of-a-folder-but-not-the-folder-itself)
- [How do I upload files changed outside the editor, e.g. by git checkout?](#how-do-i-upload-files-changed-outside-the-editor-eg-by-git-checkout)
- [Dotfiles (hidden files) don't show in the Remote Explorer](#dotfiles-hidden-files-dont-show-in-the-remote-explorer)

## Can I use Quick SFTP alongside another SFTP extension?
No. Quick SFTP uses the same commands and settings as the SFTP extensions by liximomo and Natizyskunk, so they conflict. Uninstall or disable the other one. Your `sftp.json` keeps working as it is.

## Error: Failure
"Failure" is the generic error an SFTP server sends when an operation fails on its side. To find the cause, look in the server's log, or turn on [sftp.debug](docs/setting.md#sftpdebug). Common causes:

- `remotePath` is a symlink. Use the real path.
- The server runs out of file descriptors. Raise the limit on the server, or if you can't, set [limitOpenFilesOnRemote](docs/configuration.md#limitopenfilesonremote).

## The connection to an old server fails
Old SSH servers sometimes only support algorithms that are no longer offered by default. Turn on [sftp.debug](docs/setting.md#sftpdebug) and connect again: the log shows which algorithms the server offers. Then list the ones you need in [algorithms](docs/configuration.md#algorithms).

## ENFILE: file table overflow (macOS)
macOS has a low default limit on open files. Raise it:
```sh
echo kern.maxfiles=65536 | sudo tee -a /etc/sysctl.conf
echo kern.maxfilesperproc=65536 | sudo tee -a /etc/sysctl.conf
sudo sysctl -w kern.maxfiles=65536
sudo sysctl -w kern.maxfilesperproc=65536
ulimit -n 65536
```

## How do I upload the content of a folder, but not the folder itself?
Set [context](docs/configuration.md#context) to the folder. Its content is then mapped to `remotePath`. For example, to upload `build/` to `/var/www/site`:
```json
{
  "name": "My Server",
  "host": "server.example.com",
  "username": "user1",
  "context": "build",
  "remotePath": "/var/www/site"
}
```

## How do I upload files changed outside the editor, e.g. by git checkout?
Use the [watcher](docs/configuration.md#watcher). It uploads files that change on disk, and with `autoDelete` it also deletes files on the server that are deleted locally. It only goes from local to remote.
```json
{
  "name": "My Server",
  "host": "server.example.com",
  "username": "user1",
  "remotePath": "/var/www/site",
  "uploadOnSave": true,
  "watcher": {
    "files": "**/*",
    "autoUpload": true,
    "autoDelete": true
  }
}
```
With many changes at once (e.g. switching branches), [Upload Changed Files](docs/commands.md#sftp-upload-changed-files) or a [Sync](docs/commands.md#sftp-sync-local---remote) may be the better choice.

## Dotfiles (hidden files) don't show in the Remote Explorer
`.git`, `.svn`, `.hg`, `CVS` and `.DS_Store` are always hidden; other files can be hidden with [remoteExplorer.filesExclude](docs/configuration.md#remoteexplorer).

Over FTP, many servers leave dotfiles out of directory listings. Then they are also invisible to sync. For ProFTPD, set `ListOptions` to `"-la"` in `proftpd.conf` (usually `/etc/proftpd.conf` or `/etc/proftpd/proftpd.conf`):
```conf
<Global>
  ListOptions "-la"
</Global>
```
