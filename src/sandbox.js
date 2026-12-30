addEventListener('message', (event) => {
  if (event.source !== parent) return;
  document.open(); // also removes this listener
  document.write(event.data);
  document.close();

  // Many sites refuse to load inside a frame, so open web links in a new tab.
  document.addEventListener('click', (click) => {
    const link = click.target.closest?.('a[href]');
    if (link && /^https?:$/.test(link.protocol)) link.target = '_blank';
  }, true);

  // Esc closes the preview, unless the file uses Esc itself.
  document.addEventListener('keydown', (key) => {
    if (key.key === 'Escape' && !key.defaultPrevented) parent.postMessage('close', '*');
  });
});
