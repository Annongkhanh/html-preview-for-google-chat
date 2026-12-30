// Shown when the extension's icon is clicked. Choices are saved immediately.
const { openIn } = await chrome.storage.local.get({ openIn: 'tab' });

for (const option of document.querySelectorAll('input[name="openIn"]')) {
  option.checked = option.value === openIn;
  option.onchange = () => chrome.storage.local.set({ openIn: option.value });
}
