// Connects the panel to whichever GitHub page is open.
(async () => {
  const panel = createPanel(document.getElementById('panel'), liveSource);
  const { id: windowId } = await chrome.windows.getCurrent();

  async function openRepo() {
    const [tab] = await chrome.tabs.query({ active: true, windowId });
    return tab && tab.url ? repoFromUrl(tab.url) : null; // the address is only visible to us on github.com
  }

  // A different page only gets an offer to load, so browsing around doesn't use up lookups.
  const offer = async () => panel.offer(await openRepo());
  chrome.tabs.onActivated.addListener((info) => { if (info.windowId === windowId) offer(); });
  chrome.tabs.onUpdated.addListener((id, change, tab) => { if (tab.active && tab.windowId === windowId && change.url) offer(); });
  chrome.runtime.onMessage.addListener((message, sender) => {
    if (message.type === 'open-panel' && message.repo && sender.tab && sender.tab.windowId === windowId) panel.show(message.repo);
  });

  panel.show(await openRepo());
})();
