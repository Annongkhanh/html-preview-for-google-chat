const $ = (id) => document.getElementById(id);
const DRIVE_VIEWER = 'https://drive.google.com/viewer/';

// Inside Chat this page is an overlay that can be closed; otherwise it is a tab.
const isOverlay = parent !== window;

if (isOverlay) {
  const tellChat = (message) => parent.postMessage(message, 'https://chat.google.com');
  $('close').hidden = false;
  $('close').onclick = () => tellChat('close');
  $('google').onclick = () => tellChat('google');
  $('new-tab').hidden = false;
  $('new-tab').onclick = async () => {
    await chrome.tabs.create({ url: location.href });
    tellChat('close');
  };
  addEventListener('keydown', (event) => event.key === 'Escape' && tellChat('close'));
  addEventListener('message', (event) => {
    if (event.source === $('frame').contentWindow && event.data === 'close') tellChat('close');
  });
  tellChat('ready');
}

const key = `file:${new URLSearchParams(location.search).get('id')}`;
const { [key]: file } = await chrome.storage.local.get(key);

if (file) {
  document.title = file.name;
  $('name').textContent = file.name;
  if (file.url) offerDownload(() => chrome.downloads.download({ url: file.url }));
  try {
    const html = file.url ? await loadFile(file.url) : await loadFromDrive(file.thumbnail);
    if (!file.url) offerDownload(() => saveAsFile(html, file.name));
    render(html);
  } catch (error) {
    console.error(error);
    $('google').hidden = !file.chatTab;
    if (!isOverlay) $('google').onclick = returnToGooglePreview;
    $('status').textContent = `Could not load this file (${error.message}). Use the buttons above instead.`;
  }
} else {
  $('status').textContent = 'This preview has expired. Open the file from Google Chat again.';
}

// Used when this page is a tab: goes back to Chat and closes this tab.
async function returnToGooglePreview() {
  try {
    // Ask first: after a restart, this tab number may belong to another page.
    const googlePreview = file.thumbnail ?? file.url;
    const opened = await chrome.tabs.sendMessage(file.chatTab, { googlePreview });
    if (!opened) throw new Error('The file is no longer on the Chat page');
    const { windowId } = await chrome.tabs.update(file.chatTab, { active: true });
    await chrome.windows.update(windowId, { focused: true });
    const { id } = await chrome.tabs.getCurrent();
    await chrome.tabs.remove(id);
  } catch (error) {
    console.warn(error); // e.g. the Chat tab was closed or reloaded
    $('status').textContent = 'Open the file from Google Chat again.';
  }
}

function offerDownload(download) {
  $('download').onclick = download;
  $('download').hidden = false;
}

// Uses a link because chrome.downloads.download() ignores the file name when
// the extension also listens to onDeterminingFilename.
function saveAsFile(text, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/html' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

async function loadFile(url) {
  const response = await fetch(url, { credentials: 'include' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

// Reads the source the way Google's own preview does: "upload" returns the
// addresses of "meta" (number of pages) and "page" (the text of each page).
// This is not a public API, so every answer is checked.
async function loadFromDrive(thumbnail) {
  const upload = await loadDriveJson(
    thumbnail.replace('/viewer/thumb?', '/viewer/upload?').replace(/&w=[^&]*/, ''),
  );
  const { pages } = await loadDriveJson(driveUrl(upload.meta));
  if (!Number.isInteger(pages) || pages < 1 || pages > 500) throw new Error('unexpected answer from Drive');

  let html = '';
  for (let page = 0; page < pages; page++) {
    const { data } = await loadDriveJson(`${driveUrl(upload.page)}&page=${page}`);
    if (typeof data !== 'string') throw new Error('unexpected answer from Drive');
    html += data;
  }
  return html;
}

async function loadDriveJson(url) {
  const text = await loadFile(url);
  try {
    return JSON.parse(text.replace(/^\)\]\}'/, ''));
  } catch {
    throw new Error('unexpected answer from Drive'); // e.g. a sign-in page
  }
}

function driveUrl(relative) {
  const { href } = new URL(relative, DRIVE_VIEWER);
  if (!href.startsWith(DRIVE_VIEWER)) throw new Error('unexpected answer from Drive');
  return href;
}

// The file is untrusted, so it runs in sandbox.html: a separate origin with no
// access to extension APIs, Google cookies, or this page.
function render(html) {
  const frame = $('frame');
  frame.addEventListener('load', () => frame.contentWindow.postMessage(html, '*'), { once: true });
  frame.src = 'sandbox.html';
  frame.hidden = false;
  $('status').hidden = true;
}
