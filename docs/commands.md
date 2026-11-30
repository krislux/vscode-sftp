# Commands

Run the commands from the command palette (`Ctrl+Shift+P`, type `SFTP`), or from the context menus of the Explorer, the editor, the Source Control view and the Remote Explorer. Most only appear once a workspace folder has an `sftp.json`.

Commands that work on files use the configuration whose `context` contains the file, and the active [profile](configuration.md#profiles).

## Setup

### SFTP: Config
Create `.vscode/sftp.json`, or open it if it exists. A new config gets `name` from the folder name. If you have saved templates, you pick one of them or the built-in default.

### SFTP: Save Config as Template
Save the `sftp.json` in the active editor (or of the workspace folder) as a template for new projects, under a name you choose. Templates are kept in the [sftp.templates](setting.md#sftptemplates) setting, so Settings Sync takes them to your other machines. A config with passwords or other secrets is refused: remove them first (leave out `password` to be asked when connecting, or use `"passphrase": true`).

### SFTP: Delete Template
Pick a saved template and delete it.

### SFTP: Set Profile
Pick the active profile, or `UNSET`. Also available from the status bar menu.

In a keybinding, pass the profile name as `args` to switch without the picker:
```json
{ "key": "ctrl+alt+p", "command": "sftp.setProfile", "args": "prod" }
```

## Upload

### Upload File / Upload Folder
Upload the selected files or folders (Explorer and editor context menus). Several can be selected at once.

### SFTP: Upload Active File / Upload Active Folder
Upload the file in the active editor, or the folder it is in.

### SFTP: Upload Project
Upload everything in `context`.

### SFTP: Upload Changed Files
Upload the files that Git reports as changed: modified, added and untracked files are uploaded, deleted files are deleted on the server, and renamed files are uploaded under their new name and removed under the old one. From the Source Control view, the button on "Changes" or "Staged Changes" only uploads that group. Default shortcut: `Ctrl+Alt+U`.

Needs VS Code's built-in Git extension.

### To All Profiles
`Upload File`, `Upload Active File`, `Upload Folder`, `Upload Active Folder`, `Upload Project` and `Force Upload` each have a `To All Profiles` variant, which uploads to every profile in the configuration. They ask for confirmation first.

## Download

### Download File / Download Folder
Download the selected files or folders, replacing the local copies.

### SFTP: Download Active File / Download Active Folder
Download the remote version of the file in the active editor, or of the folder it is in.

### SFTP: Download Project
Download everything in `remotePath` to `context`. With an empty local folder, this is a good way to start.

## Force Upload / Force Download
Like Upload and Download, but disregarding the [ignore](configuration.md#ignore) rules. In a context menu, hold `Alt` to turn Upload into Force Upload and Download into Force Download.

## Sync

### SFTP: Sync Local -> Remote
Make the remote folder match the local one: copy files that are missing on the server, and files whose modification time or size differ. Choose the folder, or run it on a folder in the Explorer. [syncOption](configuration.md#syncoption) changes what is copied, and can delete files on the server that don't exist locally.

### SFTP: Sync Remote -> Local
The same in the other direction.

### SFTP: Sync Both Directions
Copy the newer version of each file to the other side, and files that exist on only one side to the other. Nothing is deleted. Of [syncOption](configuration.md#syncoption), only `skipCreate` and `ignoreExisting` apply.

## Compare and browse

### Diff with Remote / SFTP: Diff Active File with Remote
Open a diff of the local file and the remote version.

### SFTP: List
Pick a remote file or folder from a list and download it. A file is opened afterwards.

### SFTP: List All
Like List, but also shows ignored files.

### SFTP: List Active Folder
Like List, starting in the remote folder of the file in the active editor.

### Reveal in Remote Explorer / Reveal in Explorer
Show the file in the Remote Explorer, or a remote file's local copy in the Explorer.

## Remote Explorer
These are in the context menu of the SFTP view in the Activity Bar.

- **View Content:** open a remote file read-only. With the setting [downloadWhenOpenInRemoteExplorer](setting.md#sftpdownloadwhenopeninremoteexplorer), clicking a file downloads it instead.
- **Edit in Local:** download the file and open the local copy.
- **Create File / Create Folder / Delete:** change files directly on the server. Delete asks for confirmation.
- **Refresh:** reload the selected folder, or all of them.
- **Open SSH in Terminal:** open an `ssh` session to the server in VS Code's terminal (SFTP configurations only). [sshCustomParams](configuration.md#sshcustomparams) adds arguments.

### SFTP: Refresh Active Remote File
Reload a remote file open in the editor (View Content). Also a button in the editor title bar.

## Other

### SFTP: Cancel All Transfers
Stop all running and queued transfers.

### sftp.upload / sftp.download (keybindings only)
Upload or download the given local paths, disregarding the ignore rules. They are not in the command palette; use them in a keybinding with `args`:
```json
{ "key": "ctrl+alt+d", "command": "sftp.upload", "args": ["/home/me/project/dist/app.js"] }
```
