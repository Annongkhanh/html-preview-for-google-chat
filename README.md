# HTML Preview for Google Chat

**English** | [Tiếng Việt](README.vi.md)

A Chrome extension that shows `.html` files in Google Chat as rendered pages.
Without it, clicking an `.html` file in Chat shows its source code.

- Click an `.html` file to open it in a new tab.
- If you prefer to stay in Chat, you can open files on top of it instead. See
  [Settings](#settings).
- Click **Download** to save the file.

## Settings

Click the extension's icon in the Chrome toolbar to choose where files open. If
you don't see the icon, click the puzzle piece icon first.

- **In a new tab** (default)
- **On top of Chat**: press `Esc` or click **Close** to go back to Chat, or click
  **Open in new tab** to move the file to its own tab.

## Install

1. [Download the ZIP](https://github.com/Annongkhanh/html-preview-for-google-chat/archive/refs/heads/main.zip)
   and unzip it.
2. Move the folder somewhere permanent. Chrome runs the extension from this
   folder, so it stops working if you move or delete it.
3. Open `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the folder that contains `manifest.json`.
5. Reload every open Google Chat tab.

If Chrome says **Manifest file is missing or unreadable**, you chose the outer
folder. Unzipping can create a folder inside a folder, so choose the inner one.

If **Load unpacked** is missing or blocked, your company may manage your Chrome.
Ask your IT team.

## Update

1. [Download the ZIP](https://github.com/Annongkhanh/html-preview-for-google-chat/archive/refs/heads/main.zip)
   again and unzip it somewhere else, **not** inside the old folder.
2. Delete the old folder, the one you chose when installing. To find it, open
   `chrome://extensions`, click **Details** on the extension and look for **Loaded
   from**.
3. Put the new folder in the same place, with the same name. `manifest.json` must be
   directly inside it.
4. In `chrome://extensions`, click the reload icon on the extension and check that the
   version number has changed.
5. Reload every open Google Chat tab.

If you installed it with `git clone`, run `git pull` instead of steps 1 to 3.

## Safety

**Only open files from people you trust.** Files run as full web pages, with
scripts, forms and internet access.

- A file cannot read your chats, your cookies or your Google account.
- A file can show a fake login form. Never type a password into a file.
- A file can tell its sender that you opened it.

## Privacy

The extension collects nothing and has no server. It loads the file you click
from Google, using the account you are signed in to. It keeps the file's name and
address on your computer for 30 days, so that preview tabs still work after Chrome
restarts. It never stores the file itself, unless you download it.

| Permission | Why it is needed |
| --- | --- |
| `chat.google.com` | Notice clicks on `.html` files and show the preview |
| `drive.google.com` | Load the file, because Chat shows files through Drive's viewer |
| `*.usercontent.google.com`, `*.googleusercontent.com` | Load the file when Chat serves it from there |
| `downloads` | Show an `.html` file from Chat instead of downloading it |
| `storage` | Remember your setting, and pass the file's name and address to the preview |

## Limitations

- Works on `chat.google.com`. In Chat inside Gmail, only downloaded files are
  previewed, in a new tab.
- Files that use `localStorage` or cookies may not work.
- It relies on parts of Google Chat and Drive that are not a public API, so a
  Google update can break it.

This project is not affiliated with or endorsed by Google.

## Licence

[MIT](LICENSE)
