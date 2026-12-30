# HTML Preview for Google Chat

**English** | [Tiếng Việt](README.vi.md)

A Chrome extension that shows `.html` files in Google Chat as rendered pages.
Without it, clicking an `.html` file in Chat shows its source code.

- Click an `.html` file to open it on top of Chat, in the same tab.
- Press `Esc` or click **Close** to go back.
- Click **Open in new tab** to view the file in its own tab.
- Click **Download** to save the file.

## Install

1. [Download the ZIP](https://github.com/Annongkhanh/html-preview-for-google-chat/archive/refs/heads/main.zip)
   and unzip it.
2. Move the folder somewhere permanent. Chrome runs the extension from this
   folder, so it stops working if you move or delete it.
3. Open `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the folder that contains `manifest.json`.
5. Reload every open Google Chat tab.

If **Load unpacked** is missing or blocked, your company may manage your Chrome.
Ask your IT team.

## Update

1. Download the ZIP again and replace the files in the same folder.
2. Open `chrome://extensions` and click the reload icon on the extension.
3. Reload every open Google Chat tab.

## Safety

**Only open files from people you trust.** Files run as full web pages, with
scripts, forms and internet access.

- A file cannot read your chats, your cookies or your Google account.
- A file can show a fake login form. Never type a password into a file.
- A file can tell its sender that you opened it.

## Privacy

The extension collects nothing and has no server. It loads the file you click
from Google, using the account you are signed in to, and keeps the file's
name and address in memory until you close Chrome.

| Permission | Why it is needed |
| --- | --- |
| `chat.google.com` | Notice clicks on `.html` files and show the preview |
| `drive.google.com` | Load the file, because Chat shows files through Drive's viewer |
| `*.usercontent.google.com`, `*.googleusercontent.com` | Load the file when Chat serves it from there |
| `downloads` | Show an `.html` file from Chat instead of downloading it |
| `storage` | Pass the file's name and address to the preview |

## Limitations

- Works on `chat.google.com`. In Chat inside Gmail, only downloaded files are
  previewed, in a new tab.
- Files that use `localStorage` or cookies may not work.
- It relies on parts of Google Chat and Drive that are not a public API, so a
  Google update can break it.

This project is not affiliated with or endorsed by Google.

## Licence

[MIT](LICENSE)
