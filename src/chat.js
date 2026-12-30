// Runs in the Google Chat page. Clicking an .html file shows the rendered page
// on top of Chat instead of Google's source code preview.
//
// Chat's class names change often, so files are recognised by their URLs.

// Older chips: the URL serves the file itself.
const ATTACHMENT = /^https:\/\/chat\.google\.com\/[^?#]*\/get_attachment_url\?/;
// Chips since December 2026: a thumbnail made by Drive's viewer for Chat.
const DRIVE_THUMBNAIL = /^https:\/\/drive\.google\.com\/viewer\/thumb\?.*\bck=dynamite\b/;

function sourceOf(element) {
  const url = element.href || element.src || '';
  if (ATTACHMENT.test(url)) {
    // Edited as text because Google rejects re-encoded tokens.
    return {
      url: url
        .replace(/([?&]url_type=)[^&]*/, '$1DOWNLOAD_URL')
        .replace(/&(sz|allow_caching)=[^&]*/g, ''),
    };
  }
  if (DRIVE_THUMBNAIL.test(url)) return { thumbnail: url };
}

function htmlNameOf(...elements) {
  for (const { title, alt } of elements) {
    const name = [title, alt].find((text) => /\.html?$/i.test(text?.trim() ?? ''));
    if (name) return name.trim();
  }
  for (const element of elements) {
    // For example "HTML, report.html."
    const label = element.getAttribute('aria-label') ?? '';
    const name = label.match(/(?:^|,)([^,]*\.html?)[\s.,]*$/i)?.[1];
    if (name) return name.trim();
  }
}

function findFile(target) {
  const chip = target.closest('[role="button"], button, a[href]') ?? target;
  const found = [chip, ...chip.querySelectorAll('a[href], img[src]')]
    .map((element) => ({ element, source: sourceOf(element) }))
    .filter(({ source }) => source);
  if (found.filter(({ element }) => element.tagName === 'IMG').length > 1) return; // not one file
  const best = found.find(({ source }) => source.url) ?? found[0];
  const name = best && htmlNameOf(chip, best.element);
  if (name) return { chip, file: { name, ...best.source } };
}

// Clicked files, so that a preview in another tab can return to Google's preview.
const clickedChips = new Map();

async function onActivate(event) {
  // After an update, this old script stays in the tab until Chat is reloaded.
  if (!chrome.runtime?.id) return;
  // Untrusted events include our own chip.click() below.
  if (!event.isTrusted || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (event.type === 'keydown' && event.key !== 'Enter') return;
  const match = event.target instanceof Element && findFile(event.target);
  if (!match) return;
  event.preventDefault();
  event.stopImmediatePropagation();

  const openGooglePreview = () => match.chip.click();
  clickedChips.set(match.file.thumbnail ?? match.file.url, match.chip);
  try {
    const { viewerUrl, error } = await chrome.runtime.sendMessage({ preview: match.file });
    if (error) throw new Error(error);
    // Without an address, the file was opened in a new tab.
    if (viewerUrl && !(await openOverlay(viewerUrl, openGooglePreview))) openGooglePreview();
  } catch (error) {
    console.warn('HTML preview failed:', error); // e.g. the extension was just updated
    openGooglePreview();
  }
}

addEventListener('click', onActivate, true);
addEventListener('keydown', onActivate, true);

chrome.runtime.onMessage.addListener(({ viewerUrl, googlePreview }, sender, sendResponse) => {
  if (googlePreview) {
    const chip = clickedChips.get(googlePreview);
    sendResponse(Boolean(chip?.isConnected));
    chip?.click();
    return;
  }
  // Downloads caught by background.js are shown here too.
  openOverlay(viewerUrl).then(sendResponse);
  return true;
});

// Resolves to false if the page blocks the overlay.
function openOverlay(viewerUrl, openGooglePreview) {
  return new Promise((resolve) => {
    const previousFocus = document.activeElement;
    const frame = document.createElement('iframe');
    frame.title = 'HTML preview';
    frame.src = viewerUrl;
    frame.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647';

    const close = () => {
      removeEventListener('message', onMessage);
      frame.remove();
      previousFocus?.focus();
    };
    const timer = setTimeout(() => {
      close();
      resolve(false);
    }, 3000);
    const onMessage = ({ source, data }) => {
      if (source !== frame.contentWindow) return;
      if (data === 'ready') {
        clearTimeout(timer);
        frame.focus();
        resolve(true);
      }
      if (data === 'close' || data === 'google') close();
      if (data === 'google') openGooglePreview?.();
    };
    addEventListener('message', onMessage);
    document.body.append(frame);
  });
}
