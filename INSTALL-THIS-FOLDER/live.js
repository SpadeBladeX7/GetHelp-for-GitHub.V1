// Fetches a project's details from GitHub's public API. No account or key is needed.
globalThis.liveSource = (() => {
  const API = 'https://api.github.com';
  const KEEP_FOR = 60 * 60 * 1000;

  class GitHubError extends Error {}

  async function ask(path, accept = 'application/vnd.github+json') {
    let answer;
    try {
      answer = await fetch(API + path, { headers: { Accept: accept }, credentials: 'omit' });
    } catch {
      throw new GitHubError('GitHub didn’t answer. Check your internet connection and try again.');
    }
    if (answer.ok) return answer;
    if (answer.status === 429 || (answer.status === 403 && answer.headers.get('x-ratelimit-remaining') === '0')) {
      const reset = Number(answer.headers.get('x-ratelimit-reset'));
      const when = reset ? new Date(reset * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'an hour from now';
      throw new GitHubError(`GitHub only allows so many free lookups an hour, and they’re used up. Try again at ${when}.`);
    }
    if (answer.status === 404) return null;
    throw new GitHubError(`GitHub had a problem (code ${answer.status}). Try again in a minute.`);
  }

  // Remembers answers for an hour so repeat visits don't use up lookups.
  async function remember(key, fetcher, fresh) {
    if (!fresh) {
      const saved = (await chrome.storage.session.get(key))[key];
      if (saved && Date.now() - saved.at < KEEP_FOR) return saved.value;
    }
    const value = await fetcher();
    await chrome.storage.session.set({ [key]: { at: Date.now(), value } }).catch(() => {}); // storage full: just skip saving
    return value;
  }

  const trimRelease = (r) => ({
    tag: r.tag_name, name: r.name || r.tag_name, date: r.published_at || r.created_at, prerelease: r.prerelease, body: r.body || '', url: r.html_url,
    assets: r.assets.filter((a) => a.state === 'uploaded').map((a) => ({
      name: a.name, size: a.size, downloads: a.download_count, checksum: Boolean(a.digest), url: a.browser_download_url,
    })),
  });

  async function releases(repo) {
    const answer = await ask(`/repos/${repo}/releases?per_page=30`);
    return answer ? (await answer.json()).filter((r) => !r.draft).map(trimRelease) : [];
  }

  return {
    ai: true,
    releases,
    project: (repo, fresh) => remember(`project:${repo.toLowerCase()}`, async () => {
      const [about, list, readme] = await Promise.all([
        ask(`/repos/${repo}`), releases(repo), ask(`/repos/${repo}/readme`, 'application/vnd.github.raw+json'),
      ]);
      if (!about) throw new GitHubError('GitHub says this project doesn’t exist, or it’s private. This only works on public projects.');
      const info = await about.json();
      return {
        repo: info.full_name, description: info.description, stars: info.stargazers_count, updated: info.pushed_at, archived: info.archived,
        copyOf: info.fork && info.parent ? info.parent.full_name : null, releases: list, readme: readme ? await readme.text() : '',
      };
    }, fresh),
    problems: (repo) => remember(`problems:${repo.toLowerCase()}`, async () => {
      const query = encodeURIComponent(`repo:${repo} is:issue is:open`);
      const answer = await ask(`/search/issues?q=${query}&sort=comments&order=desc&per_page=30`);
      if (!answer) return [];
      return (await answer.json()).items.map((i) => ({ title: i.title, url: i.html_url, comments: i.comments, labels: i.labels.map((l) => l.name) }));
    }),
    guides: (repo) => remember(`guides:${repo.toLowerCase()}`, async () => {
      const answer = await ask(`/repos/${repo}/contents/`);
      if (!answer) return [];
      return (await answer.json()).filter((f) => f.type === 'file').map((f) => ({ name: f.name, url: f.html_url }));
    }),
    download: (url) => chrome.downloads.download({ url }),
    watching: async () => (await chrome.storage.local.get('watching')).watching || {},
    setWatching: (watching) => chrome.storage.local.set({ watching }),
    setting: async (name) => (await chrome.storage.local.get(name))[name],
    removeSetting: (name) => chrome.storage.local.remove(name),
    saveSetting: (name, value) => chrome.storage.local.set({ [name]: value }),
  };
})();
