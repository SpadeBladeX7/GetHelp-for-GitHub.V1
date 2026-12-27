// Opens the side panel, and checks watched projects for new versions.
importScripts('repo.js', 'works.js', 'sort.js', 'live.js');

const HOURS_BETWEEN_CHECKS = 6;

// Only the extension's own pages may read saved data, such as the Groq key. Scripts on web pages can't.
chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type === 'open-panel' && sender.tab) chrome.sidePanel.open({ windowId: sender.tab.windowId });
});

async function ensureAlarm() {
  if (!(await chrome.alarms.get('check-watched'))) {
    chrome.alarms.create('check-watched', { delayInMinutes: 5, periodInMinutes: HOURS_BETWEEN_CHECKS * 60 });
  }
}
chrome.runtime.onInstalled.addListener(ensureAlarm);
chrome.runtime.onStartup.addListener(ensureAlarm);

async function checkWatched() {
  for (const repo of Object.keys(await liveSource.watching())) {
    let newest;
    try {
      newest = Sorter.latestStable(await liveSource.releases(repo));
    } catch {
      return; // offline or out of lookups: the next check tries again
    }
    const watching = await liveSource.watching(); // read again, as the person may have changed the list meanwhile
    if (!newest || !(repo in watching) || watching[repo] === newest.tag) continue;
    const first = !watching[repo];
    await liveSource.setWatching({ ...watching, [repo]: newest.tag });
    if (first) continue;
    chrome.notifications.create(`release:${repo}`, {
      type: 'basic', iconUrl: 'icons/128.png', title: `New version of ${repo.split('/')[1]}`, message: `${newest.tag} is out. Click to see it.`,
    });
  }
}
chrome.alarms.onAlarm.addListener((alarm) => { if (alarm.name === 'check-watched') checkWatched(); });

chrome.notifications.onClicked.addListener((id) => {
  if (!id.startsWith('release:')) return;
  chrome.tabs.create({ url: `https://github.com/${id.slice('release:'.length)}` });
  chrome.notifications.clear(id);
});
