// Works out which project a GitHub address belongs to. Returns "owner/name" or null.
globalThis.repoFromUrl = (address) => {
  const notProjects = new Set(['about', 'account', 'apps', 'codespaces', 'collections', 'contact', 'copilot', 'customer-stories',
    'dashboard', 'enterprise', 'events', 'explore', 'features', 'gist', 'issues', 'join', 'login', 'logout', 'marketplace',
    'mobile', 'models', 'new', 'notifications', 'orgs', 'organizations', 'pricing', 'pulls', 'readme', 'resources', 'search',
    'security', 'sessions', 'settings', 'signup', 'site', 'solutions', 'sponsors', 'stars', 'team', 'topics', 'trending', 'users']);
  let url;
  try { url = new URL(address); } catch { return null; }
  if (url.protocol !== 'https:' || url.hostname !== 'github.com') return null;
  const [owner, name] = url.pathname.split('/').filter(Boolean);
  if (!owner || !name || notProjects.has(owner.toLowerCase())) return null;
  if (!/^[\w-]+$/.test(owner) || !/^[\w.-]+$/.test(name)) return null;
  return `${owner}/${name}`;
};
