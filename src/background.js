// Prepares previews for chat.js. Also, when Google Chat starts downloading an
// .html file, cancels the download and shows the file instead. All other
// downloads are left alone.

const CHAT_HOSTS = new Set(['chat.google.com', 'chat.usercontent.google.com']);

const hostOf = (url) => (URL.canParse(url) ? new URL(url).hostname : '');
const isChat = (url) => CHAT_HOSTS.has(hostOf(url));

// Must be covered by host_permissions in manifest.json: we can only load these.
const isReadable = (url) =>
  url.startsWith('https:') &&
  /^chat\.google\.com$|\.usercontent\.google\.com$|\.googleusercontent\.com$/.test(hostOf(url));

// file: { name, url } or { name, thumbnail }. See chat.js.
async function createViewer(file) {
  await removeOldFiles();
  const id = crypto.randomUUID();
  await chrome.storage.local.set({ [`file:${id}`]: { ...file, openedAt: Date.now() } });
  return chrome.runtime.getURL(`src/viewer.html?id=${id}`);
}

// Names and addresses are kept for a while so that preview tabs still work after
// Chrome restarts. The files themselves are never stored.
const KEEP_FILES_MS = 30 * 24 * 60 * 60 * 1000;

async function removeOldFiles() {
  const saved = await chrome.storage.local.get();
  const isOld = (key) => key.startsWith('file:') && Date.now() - saved[key].openedAt > KEEP_FILES_MS;
  await chrome.storage.local.remove(Object.keys(saved).filter(isOld));
}

// Opens a new tab, unless the user prefers files on top of Chat. In that case,
// returns the address to show there.
async function openPreview(file) {
  const viewerUrl = await createViewer(file);
  const { openIn } = await chrome.storage.local.get({ openIn: 'tab' });
  if (openIn === 'chat') return viewerUrl;
  await chrome.tabs.create({ url: viewerUrl });
}

chrome.runtime.onMessage.addListener(({ preview }, sender, sendResponse) => {
  openPreview({ ...preview, chatTab: sender.tab.id }).then(
    (viewerUrl) => sendResponse({ viewerUrl }),
    (error) => sendResponse({ error: error.message }),
  );
  return true;
});

function shouldPreview(item) {
  return (
    item.byExtensionId !== chrome.runtime.id && // our own "Download" button
    /\.html?$/i.test(item.filename) &&
    [item.url, item.finalUrl].every(isReadable) &&
    [item.url, item.finalUrl, item.referrer].some(isChat)
  );
}

// Chat may open downloads in a temporary blank tab, which Chrome closes by
// itself. In that case, Chat is the tab that opened it. Returns undefined when
// Chat is used somewhere else, such as in Gmail.
async function findChatTab() {
  const [active] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!active || isChat(active.url)) return active;
  if (active.openerTabId === undefined) return;
  const opener = await chrome.tabs.get(active.openerTabId);
  if (isChat(opener.url)) return opener;
}

async function showInChat(viewerUrl) {
  try {
    const tab = await findChatTab();
    if (!tab) return false;
    await chrome.tabs.update(tab.id, { active: true });
    return await chrome.tabs.sendMessage(tab.id, { viewerUrl });
  } catch (error) {
    console.warn('Could not show the preview inside Chat:', error);
    return false;
  }
}

async function previewDownload(item) {
  const name = item.filename.split(/[\\/]/).pop();
  const viewerUrl = await openPreview({ name, url: item.url });
  if (viewerUrl && !(await showInChat(viewerUrl))) await chrome.tabs.create({ url: viewerUrl });
  // Cancel last: if anything above fails, the normal download still happens.
  await chrome.downloads.cancel(item.id);
  await chrome.downloads.erase({ id: item.id });
}

chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  if (!shouldPreview(item)) return;
  previewDownload(item).catch((error) => {
    console.error('Preview failed:', error);
    suggest(); // let the normal download continue
  });
  return true; // the download waits until it is cancelled or suggest() is called
});
