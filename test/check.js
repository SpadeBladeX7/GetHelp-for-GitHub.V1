// Loads the real extension in Chromium and uses it on the fifteen saved projects.
// GitHub and Groq are stood in for by saved answers, so this needs no internet or key.
// Usage: node check.js [folder for screenshots]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
require('./pages.js');
// yt-dlp as people really meet it, with a long list of versions.
const ytdlp = SAVED_PAGES.find((p) => p.repo === 'yt-dlp/yt-dlp');
SAVED_PAGES.push({ ...ytdlp, repo: 'test/thirty-versions', releases: Array.from({ length: 30 }, (_, i) => ({ ...ytdlp.releases[0], tag: `2026.${30 - i}.1` })) });
const walkMenus = require('./walk.js');
const ext = path.join(__dirname, '..', 'INSTALL-THIS-FOLDER'), shots = process.argv[2];
let bad = 0;
const ok = (what, pass, extra = '') => { if (!pass) bad++; console.log(`${pass ? 'pass' : 'FAIL'}  ${what}${pass ? '' : `  ${extra}`}`); };

// Folded sections fill in a moment after they open, so wait for the text.
const seen = (locator) => locator.first().waitFor({ timeout: 3000 }).then(() => true, () => false);

const apiRelease = (r) => ({ tag_name: r.tag, name: r.name, published_at: r.date, prerelease: r.prerelease, draft: false, body: r.body, html_url: r.url,
  assets: r.assets.map((a) => ({ name: a.name, size: a.size, download_count: a.downloads, digest: a.checksum ? 'sha256:x' : null, state: 'uploaded', browser_download_url: a.url })) });

(async () => {
  const context = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'ghh-')), {
    channel: 'chromium', args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`,
      '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND'] /* keeps the real side panel, which can't be stood in for, off the internet */, viewport: { width: 400, height: 900 },
  });
  let limited = false, groq = 200, groqCalls = [], apiCalls = 0;
  await context.route('https://github.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<title>x</title><h1>A GitHub page</h1>' }));
  await context.route('https://api.github.com/**', (route) => {
    apiCalls++;
    const url = new URL(route.request().url());
    const json = (body, status = 200, headers = {}) => route.fulfill({ status, headers: { 'access-control-allow-origin': '*', 'access-control-expose-headers': '*', ...headers }, contentType: 'application/json', body: JSON.stringify(body) });
    if (limited) return json({}, 403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 1800) });
    const query = url.searchParams.get('q');
    const repo = query ? query.match(/repo:(\S+)/)[1] : url.pathname.split('/').slice(2, 4).join('/');
    const p = SAVED_PAGES.find((x) => x.repo === repo);
    if (!p) return json({}, 404);
    if (query) return json({ items: (p.problems || []).map((i) => ({ title: i.title, html_url: i.url, comments: i.comments, labels: i.labels.map((name) => ({ name })) })) });
    if (url.pathname.endsWith('/releases')) return json(p.releases.map(apiRelease));
    if (url.pathname.endsWith('/readme')) return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'text/plain', body: p.readme });
    if (url.pathname.endsWith('/contents/')) return json((p.guides || []).map((g) => ({ type: 'file', name: g.name, html_url: g.url })));
    return json({ full_name: p.repo, description: p.description, stargazers_count: p.stars, pushed_at: p.updated, archived: false, fork: false });
  });
  await context.route('https://api.groq.com/**', (route) => {
    const request = route.request(), headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const good = request.headers().authorization === 'Bearer gsk_test_test_test_test_1234';
    if (!good) return route.fulfill({ status: 401, headers, body: '{}' });
    if (request.url().endsWith('/models')) return route.fulfill({ headers, contentType: 'application/json', body: '{"data":[]}' });
    const body = request.postDataJSON();
    groqCalls.push(body);
    if (groq !== 200) return route.fulfill({ status: groq, headers, body: '{}' });
    const name = body.response_format.json_schema.name;
    const said = { summary: { what: 'AI-WHAT <img src=x onerror=alert(1)>', use: 'AI-USE' }, changes: { short: 'AI-SHORT', changes: ['AI-CHANGE'], careful: '' }, problems: { meanings: ['1', '2', '3', '4', '5'].map((n) => 'AI-PROBLEM ' + n) } }[name];
    return route.fulfill({ headers, contentType: 'application/json', body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(said) } }] }) });
  });

  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const id = new URL(worker.url()).host;
  const errors = [];

  // The button on GitHub pages
  const page = await context.newPage();
  await page.goto('https://github.com/obsproject/obs-studio');
  const button = page.getByRole('button', { name: 'Show downloads' });
  ok('button shows on a project page', await button.isVisible());
  await button.click();
  await page.waitForTimeout(1500);
  const panels = await worker.evaluate(async () => (await chrome.runtime.getContexts({ contextTypes: ['SIDE_PANEL'] })).length);
  ok('pressing it opens the side panel', panels === 1, `panels: ${panels}`);
  await page.goto('https://github.com/settings/profile');
  ok('no button on GitHub’s own pages', !(await button.isVisible()));

  // The panel, opened as a page so it can be driven
  const panel = await context.newPage();
  panel.on('pageerror', (e) => errors.push(e.message));
  panel.on('console', (m) => { if (m.type() === 'error' && !/status of (4|5)/.test(m.text())) errors.push(m.text()); });
  await panel.goto(`chrome-extension://${id}/panel.html`);
  ok('asks for a project when none is open', await panel.getByText('Open a project on GitHub').isVisible());
  const show = async (repo) => {
    await panel.evaluate((r) => { globalThis.testPanel ||= createPanel(document.getElementById('panel'), liveSource); return testPanel.show(r); }, repo);
    await panel.locator('.about').waitFor();
  };
  const names = () => panel.locator('.file .name').allTextContents();
  const pickVersion = async (tag) => {
    await panel.locator('#pick-version').click();
    await panel.locator(`#version-list button[value="${tag}"]`).click();
  };
  const choose = async (os, kind, version) => {
    await panel.selectOption('#pick-os', { label: os });
    if (kind) await panel.selectOption('#pick-kind', { label: kind });
    if (version) await pickVersion(version);
    return names();
  };
  const shot = async (name) => { if (shots) await panel.screenshot({ path: path.join(shots, `${name}.png`), fullPage: true }); };

  await show('obsproject/obs-studio');
  ok('nothing is picked for you', await panel.inputValue('#pick-os') === '' && await panel.locator('#pick-kind').count() === 0);
  let got = await choose('Windows', 'Most PCs (64-bit Intel or AMD)');
  ok('OBS: installer first, then the zip', got[0].endsWith('Installer.exe') && got.length === 2, got.join());
  await shot('obs');
  await choose('Linux');
  ok('OBS: other kinds of Linux are answered as soon as Linux is picked', await panel.locator('.distros').getByText('Linux Mint', { exact: true }).isVisible());
  got = await choose('Linux', 'Ubuntu 24.04 or Mint 22: Most PCs (64-bit Intel or AMD)');
  ok('OBS: Ubuntu 24.04 leads to 32.2.2', got.join().includes('32.2.2-Ubuntu-24.04'), got.join());
  ok('OBS: says what else the Ubuntu file works on', await panel.locator('.works').getByText('Linux Mint 22, Zorin OS 18').isVisible());
  ok('OBS: Arch is told there is no file and where to look', await panel.locator('.distros li').filter({ hasText: 'Arch and relatives' }).getByText('No file here').isVisible());
  await shot('linux');
  await panel.getByText('Stuff you won’t need').click();
  ok('OBS: crash files are filed as not needed', await seen(panel.getByText('OBS-Studio-32.2.2-Windows-x64-PDBs.zip')));
  await panel.getByText('Compare two versions').click();
  ok('OBS: compare lists the changes', await seen(panel.locator('details').filter({ hasText: 'Compare two' }).getByText('Fixed Hybrid MP4')));
  await panel.getByText('Known problems').click();
  ok('OBS: known problems load', await seen(panel.getByText('Preview Stutter')));
  await panel.getByText('Readmes and guides').click();
  ok('OBS: readmes load', await seen(panel.getByRole('link', { name: 'README.rst' })));

  await show('localsend/localsend');
  got = await choose('Mac', 'Newer Macs (Apple chip, M1 or later)');
  ok('LocalSend: Mac app comes before typed commands', got[0] === 'LocalSend-1.18.2.dmg', got.join());
  await choose('iPhone or iPad');
  ok('LocalSend: iPhone points to the App Store', await panel.locator('.stores').getByText('App Store').isVisible());
  got = await choose('Android', 'Most phones and tablets', 'v1.18.0');
  ok('LocalSend: misplaced file is flagged and listed last', got[1].includes('1.18.1') && await panel.getByText('The file name says 1.18.1').isVisible(), got.join());
  got = await choose('Chromebook', 'Most Chromebooks (Intel or AMD chip)');
  ok('LocalSend: Chromebook gets the .deb', got.join() === 'LocalSend-1.18.2-linux-x86-64.deb', got.join());
  await shot('localsend');

  await show('thonny/thonny');
  got = await choose('Windows', 'Most PCs (64-bit Intel or AMD)');
  ok('Thonny: newest stable is picked', await panel.locator('#pick-version').getAttribute('value') === 'v5.0.1');
  await pickVersion('v5.0.0b1');
  ok('Thonny: test version is marked', await panel.getByText('This is a test version').isVisible());

  await show('pbatard/rufus');
  got = await choose('Windows', 'Most PCs (64-bit Intel or AMD)');
  ok('Rufus: normal and portable, no signatures', got.join() === 'rufus-4.16.exe,rufus-4.16p.exe', got.join());
  ok('Rufus: Mac can’t be picked', await panel.locator('#pick-os option[value=mac]').isDisabled());

  await show('yt-dlp/yt-dlp');
  got = await choose('Windows', 'Most PCs (64-bit Intel or AMD)');
  ok('yt-dlp: says you type commands', got[0] === 'yt-dlp.exe' && await panel.getByText('Has no window to click').first().isVisible(), got.join());

  await show('test/thirty-versions');
  await choose('Linux', 'Most PCs (64-bit Intel or AMD)');
  const picker = panel.locator('#pick-version'), list = panel.locator('#version-list'), rows = list.locator('button');
  for (const [where, block] of [['low', 'end'], ['high', 'start']]) {
    await picker.evaluate((b, at) => b.scrollIntoView({ block: at }), block);
    const box = await picker.boundingBox();
    await panel.mouse.move(box.x + 100, box.y + box.height / 2);
    await panel.mouse.down();
    await panel.waitForTimeout(80);
    await panel.mouse.up();
    await panel.waitForTimeout(1200);
    ok(`30 versions: one press ${where} on the screen keeps the list open`, await list.isVisible());
    if (where === 'low') await panel.screenshot({ path: path.join(shots || os.tmpdir(), 'versions.png') });
    await picker.click();
    ok('30 versions: pressing again closes it', !(await list.isVisible()));
  }
  await picker.click();
  ok('30 versions: the newest 8 show first', await rows.count() === 9 && await rows.last().textContent() === 'Show 22 older versions', String(await rows.count()));
  await rows.last().click();
  ok('30 versions: the rest show when asked, and it stays open', await rows.count() === 30 && await list.isVisible());
  await rows.last().click();
  ok('30 versions: the oldest can be picked', await picker.getAttribute('value') === '2026.1.1' && !(await list.isVisible()));
  await picker.click();
  ok('30 versions: an old pick is still in the list next time', await list.locator('[aria-pressed=true]').textContent().then((t) => t.startsWith('2026.1.1')));
  await panel.keyboard.press('Escape');
  ok('30 versions: Escape closes it', !(await list.isVisible()));

  await show('raspberrypi/pico-examples');
  ok('Pico: says there is nothing to run', await panel.getByText('Nothing to download and run').isVisible());
  await shot('pico');

  // Every saved project: open it and go through every menu choice, looking for blanks and spills
  for (const p of SAVED_PAGES) {
    await show(p.repo);
    const result = await panel.evaluate(walkMenus);
    ok(`${p.repo}: ${result.views} menu choices all work`, !result.wrong.length, result.wrong.slice(0, 5).join('; '));
  }
  await show('bitwarden/clients');
  got = await choose('Windows', 'Most PCs (64-bit Intel or AMD)');
  ok('Bitwarden: desktop app is found among the other programs', await panel.locator('#pick-version').getAttribute('value') === 'desktop-v2026.11.2' && got[0].includes('Installer'), got.join());
  await shot('bitwarden');

  // Repeat visits, limits and missing projects
  const before = apiCalls;
  await show('pbatard/rufus');
  ok('a repeat visit uses no lookups', apiCalls === before, `${apiCalls - before}`);
  await panel.evaluate(() => testPanel.show('nobody/nothing'));
  ok('missing project is explained', await panel.getByText('doesn’t exist, or it’s private').isVisible());
  limited = true;
  await panel.evaluate(() => testPanel.show('some/other'));
  ok('used-up lookups are explained', await panel.getByText('Try again at').isVisible());
  limited = false;

  // Watching
  await show('thonny/thonny');
  await panel.getByRole('button', { name: 'Tell me about new versions' }).click();
  await panel.getByText('Watching. Press to stop').waitFor();
  await worker.evaluate(async () => {
    globalThis.shown = [];
    chrome.notifications.create = (nid, o) => { shown.push(o.title + ' ' + o.message); };
    liveSource.releases = async () => [{ tag: 'v5.0.2', prerelease: false }];
    await checkWatched(); await checkWatched();
  });
  const popups = await worker.evaluate(() => shown);
  ok('a new version gives one pop-up', popups.length === 1 && popups[0].includes('v5.0.2'), popups.join());

  // Groq key
  const flip = panel.getByRole('switch', { name: 'Plain English' }), flipped = () => flip.getAttribute('aria-checked');
  ok('the switch starts off', await flipped() === 'false');
  await flip.click();
  ok('without a key, the switch shows how to get one', await flipped() === 'false' && await seen(panel.getByText('Paste it below')));
  await panel.fill('#groq-key', 'too short');
  await panel.getByRole('button', { name: 'Save and turn on' }).click();
  ok('half a key is refused', await panel.getByText('doesn’t look like a whole key').isVisible());
  await panel.fill('#groq-key', 'gsk_wrong_wrong_wrong_wrong_99');
  await panel.getByRole('button', { name: 'Save and turn on' }).click();
  await panel.getByText('Groq didn’t accept that key').waitFor();
  ok('a wrong key is refused', !(await panel.evaluate(() => liveSource.setting('groqKey'))));
  await shot('key');
  await choose('Windows', 'Most PCs (64-bit Intel or AMD)');
  await panel.fill('#groq-key', 'gsk_test_test_test_test_1234');
  await panel.getByRole('button', { name: 'Save and turn on' }).click();
  await panel.getByText('AI-SHORT').waitFor();
  ok('a good key turns plain-English mode on', await panel.getByText('AI-WHAT').isVisible() && await panel.getByText('It works. Plain').isVisible());
  ok('menu choices survive turning it on', await panel.inputValue('#pick-os') === 'windows');
  ok('AI text can’t add anything but text', await panel.locator('.about img').count() === 0);
  ok('the key is never in what gets sent as text', !JSON.stringify(groqCalls).includes('gsk_'));
  await panel.getByText('Known problems').click();
  await panel.getByText('AI-PROBLEM 1').waitFor();
  const calls = groqCalls.length;
  ok('the switch is on once a key is saved', await flipped() === 'true');
  await shot('plain-on');
  await flip.click();
  await panel.getByText('AI-WHAT').waitFor({ state: 'detached' });
  ok('the switch turns it off and keeps the key', await flipped() === 'false' && Boolean(await panel.evaluate(() => liveSource.setting('groqKey'))));
  ok('opened parts stay open after a flip', await seen(panel.locator('details[open]').filter({ hasText: 'Known problems' })) && await panel.getByText('AI-PROBLEM 1').count() === 0);
  await shot('plain-off');
  await show('localsend/localsend');
  ok('the next project starts with the author’s words', await flipped() === 'false' && await panel.getByText('AI-WHAT').count() === 0 && groqCalls.length === calls);
  await flip.click();
  await panel.getByText('AI-WHAT').waitFor();
  ok('the switch turns it back on without the key again', await flipped() === 'true');
  await show('localsend/localsend');
  ok('opening a project again starts with the author’s words, even after the switch was on', await flipped() === 'false' && await panel.getByText('AI-WHAT').count() === 0);
  const asked = groqCalls.length;
  await show('thonny/thonny');
  await flip.click();
  await panel.getByText('AI-WHAT').waitFor();
  ok('AI answers are remembered', groqCalls.length === asked);
  groq = 429;
  await show('pbatard/rufus');
  await flip.click();
  await panel.getByText('allowance is used up').first().waitFor();
  ok('used-up AI falls back to the author’s words', await panel.getByText('Rufus is a utility').isVisible());
  await panel.getByText('Your Groq key', { exact: true }).click();
  await panel.getByRole('button', { name: 'Remove my key' }).click();
  await panel.getByText('Your key was removed').waitFor();
  ok('the key can be removed', !(await panel.evaluate(() => liveSource.setting('groqKey'))));

  // Download goes to the browser's own downloader with the author's link
  await panel.evaluate(() => { globalThis.asked = []; chrome.downloads.download = async (o) => { asked.push(o.url); }; });
  await choose('Windows', 'Most PCs (64-bit Intel or AMD)');
  await panel.getByRole('button', { name: 'Download rufus-4.16.exe' }).click();
  ok('Download uses GitHub’s own link', (await panel.evaluate(() => asked)).join() === 'https://github.com/pbatard/rufus/releases/download/v4.16/rufus-4.16.exe');

  const ground = () => panel.evaluate(() => getComputedStyle(document.getElementById('panel')).backgroundColor);
  ok('dark purple unless you change it', await ground() === 'rgb(22, 6, 46)', await ground());
  await shot('rufus');
  await panel.getByRole('button', { name: 'Colors: purple' }).click();
  ok('the light colors still work', await ground() === 'rgb(255, 255, 255)', await ground());
  await shot('rufus-light');
  ok('no sideways scrolling', await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok('no errors along the way', !errors.length, errors.join(' | '));
  await context.close();
  console.log(bad ? `\n${bad} failed` : '\nAll passed');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
