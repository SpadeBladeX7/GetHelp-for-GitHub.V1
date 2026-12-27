// Puts a "Show downloads" button on GitHub project pages.
(() => {
  const host = document.createElement('div');
  host.id = 'get-help-for-github';
  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `
    button { position: fixed; right: 20px; bottom: 20px; z-index: 2147483000; display: flex; gap: 8px; align-items: center;
      padding: 12px 18px; border: 1px solid #8f6be0; border-radius: 12px; background: #2b0f5c; color: #fff; font: 600 15px system-ui, sans-serif;
      box-shadow: 0 4px 14px rgb(0 0 0 / .3); cursor: pointer; }
    button:hover { background: #4b2092; }
    button:focus-visible { outline: 3px solid #ccaeff; outline-offset: 2px; }`;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Show downloads';
  root.append(style, button);

  button.addEventListener('click', async () => {
    try {
      await chrome.runtime.sendMessage({ type: 'open-panel', repo: repoFromUrl(location.href) });
    } catch { // the extension was updated or removed while this page was open
      button.textContent = 'Refresh this page first';
    }
  });

  // GitHub swaps pages without a full reload, so keep checking the address.
  let address = null;
  const update = () => {
    if (location.href === address && (host.isConnected || !repoFromUrl(address))) return;
    address = location.href;
    if (repoFromUrl(address)) document.documentElement.append(host); else host.remove();
  };
  update();
  setInterval(update, 1000);
})();
