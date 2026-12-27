// Runs the real extension against the real GitHub: 21 projects a round.
// Goes through every menu choice, checks the first file someone is led to, and checks its download link.
// Usage: ROUND=1 node live.js [folder for results]. ROUND is 1, 2 or 3. Set GITHUB_TOKEN to allow enough lookups; without it GitHub stops at 60 an hour.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const walkMenus = require('./walk.js');
const { ANSWERS, contradiction } = require('./answers.js');
const ext = path.join(__dirname, '..', 'INSTALL-THIS-FOLDER'), out = process.argv[2], token = process.env.GITHUB_TOKEN;
// Six of the messiest go through every round, so they get checked three times. Each round adds 15 others.
const PROJECTS = [
  'obsproject/obs-studio', 'localsend/localsend', 'BtbN/FFmpeg-Builds', 'bitwarden/clients', 'home-assistant/operating-system', 'llvm/llvm-project',
];
const ROUNDS = [
  ['audacity/audacity', 'balena-io/etcher', 'FreeCAD/FreeCAD', 'cli/cli', 'sharkdp/bat', 'Kitware/CMake', 'flameshot-org/flameshot', 'syncthing/syncthing', 'HandBrake/HandBrake', 'raspberrypi/rpi-imager',
    'transmission/transmission', 'strawberrymusicplayer/strawberry', 'zed-industries/zed', 'logseq/logseq', 'marktext/marktext'],
  ['notepad-plus-plus/notepad-plus-plus', 'ShareX/ShareX', 'git-for-windows/git', 'PowerShell/PowerShell', 'mifi/lossless-cut', 'telegramdesktop/tdesktop', 'Ultimaker/Cura', 'qmk/qmk_toolbox', 'jesseduffield/lazygit', 'oven-sh/bun',
    'helix-editor/helix', 'Eugeny/tabby', 'alacritty/alacritty', 'standardnotes/app', 'hashcat/hashcat'],
  ['micropython/micropython', 'TeamNewPipe/NewPipe', 'termux/termux-app', 'openscad/openscad', 'darktable-org/darktable', 'containers/podman', 'Genymobile/scrcpy', 'junegunn/fzf', 'SoftFever/OrcaSlicer', 'jellyfin/jellyfin-desktop',
    'SubtitleEdit/subtitleedit', 'PCSX2/pcsx2', 'espressif/esptool', 'supercollider/supercollider', 'Zettlr/Zettlr'],
];
// Used the way a person would, down to pressing Download: project, system, kind of computer.
const TRIPS = [
  ['obsproject/obs-studio', 'windows', 'x64'], ['localsend/localsend', 'android', 'arm64'], ['BtbN/FFmpeg-Builds', 'windows', 'x64'],
  ['bitwarden/clients', 'mac', 'any'], ['home-assistant/operating-system', 'other', 'pi-5'], ['obsproject/obs-studio', 'linux', 'x64-Ubuntu 24.04'],
];
const round = Number(process.env.ROUND) || 1;
PROJECTS.push(...ROUNDS[round - 1]);
let bad = 0, picks = 0, keyed = 0;
const ok = (what, pass, extra = '') => { if (!pass) bad++; console.log(`${pass ? 'pass' : 'FAIL'}  ${what}${pass ? '' : `  ${extra}`}`); report.at(-1).checks.push({ what, pass, extra: pass ? '' : extra }); };
const report = [{ project: 'The button on GitHub pages', checks: [] }];

(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  const context = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'ghh-')), {
    channel: 'chromium', args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`], viewport: { width: 400, height: 900 },
  });
  // The extension itself sends no key. This only raises the lookup limit for the test.
  if (token) await context.route('https://api.github.com/**', (r) => r.fallback({ headers: { ...r.request().headers(), authorization: `Bearer ${token}` } }));
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const errors = [], results = {}, names = {};

  const page = await context.newPage();
  const button = page.getByRole('button', { name: 'Show downloads' });
  const buttonShows = () => button.waitFor({ timeout: 10000 }).then(() => true, () => false);
  await page.goto('https://github.com/obsproject/obs-studio', { waitUntil: 'domcontentloaded' });
  ok('button shows on a live project page', await buttonShows());
  if (out) await page.screenshot({ path: path.join(out, 'github-page.png') });
  await button.click();
  await page.waitForTimeout(2000);
  ok('pressing it opens the side panel', await worker.evaluate(async () => (await chrome.runtime.getContexts({ contextTypes: ['SIDE_PANEL'] })).length) === 1);
  await page.goto('https://github.com/obsproject/obs-studio/releases', { waitUntil: 'domcontentloaded' });
  ok('button shows on the releases page', await buttonShows());
  await page.goto('https://github.com/features', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  ok('no button on GitHub’s own pages', !(await button.isVisible()));

  const panel = await context.newPage();
  panel.on('pageerror', (e) => errors.push(e.message));
  await panel.goto(`chrome-extension://${new URL(worker.url()).host}/panel.html`);
  for (const repo of PROJECTS) {
    report.push({ project: repo, checks: [] });
    try {
      const shown = await panel.evaluate(async (r) => {
        globalThis.testPanel ||= createPanel(document.getElementById('panel'), liveSource);
        await testPanel.show(r);
        return Boolean(document.querySelector('.about')) || document.getElementById('panel').innerText.replace(/\s+/g, ' ');
      }, repo);
      if (shown !== true) { ok(repo, false, shown); continue; }
      const result = await panel.evaluate(walkMenus);
      results[repo] = result.first;
      names[repo] = await panel.evaluate(async (r) => (await liveSource.project(r)).releases.map((x) => [x.tag, x.prerelease ? 1 : 0, x.assets.map((a) => [a.name, a.downloads])]), repo);
      ok(`${repo}: ${result.views} menu choices all work`, !result.wrong.length, result.wrong.slice(0, 5).join('; '));

      // Is the first file someone is led to the right one?
      const slips = result.first.map(({ os, kind, file }) => {
        const answer = ANSWERS.find((x) => x.repo === repo && x.os === os && x.kind === kind);
        const why = contradiction(os, kind, file || '') || (answer && !answer.pattern.test(file) && `doesn’t match the answer key (${answer.pattern})`);
        picks++;
        if (answer) keyed++;
        return why && `${os} ${kind}: ${file} ${why}`;
      }).filter(Boolean);
      const missing = ANSWERS.filter((x) => x.repo === repo && !result.first.some((f) => f.os === x.os && f.kind === x.kind)).map((x) => `${x.os} ${x.kind} is missing from the menus`);
      ok(`${repo}: ${result.first.length} first picks are right`, !slips.length && !missing.length, [...slips, ...missing].join('; '));

      // Ask GitHub whether each of those files is really there, without fetching it
      const links = await panel.evaluate(async ([r, first]) => {
        const { releases } = await liveSource.project(r);
        return [...new Set(first.map((f) => releases.find((x) => x.tag === f.tag).assets.find((a) => a.name === f.file)?.url || `no link for ${f.file}`))];
      }, [repo, result.first]);
      const dead = [];
      for (const url of links) {
        const status = await fetch(url, { method: 'HEAD', redirect: 'manual' }).then((a) => a.status, (e) => e.message);
        if (status !== 200 && status !== 302) dead.push(`${status} ${url}`);
      }
      if (links.length) ok(`${repo}: ${links.length} download links work`, !dead.length, dead.join('; '));
      if (out) await panel.screenshot({ path: path.join(out, `${repo.replace('/', '-')}.png`), fullPage: true });
    } catch (e) { ok(repo, false, e.message.split('\n')[0]); }
  }
  report.push({ project: 'Used step by step', checks: [] });
  for (const [repo, os, kind] of TRIPS) {
    try {
      await panel.evaluate((r) => testPanel.show(r), repo);
      await panel.selectOption('#pick-os', os);
      await panel.selectOption('#pick-kind', kind);
      const name = await panel.locator('.file .name').first().textContent();
      await panel.locator('.file').first().getByRole('button').click();
      await panel.getByText('Download started').first().waitFor({ timeout: 15000 });
      // The browser really starts the download; stop it once we know which file it is
      const got = await worker.evaluate(async () => {
        const [d] = await chrome.downloads.search({ orderBy: ['-startTime'], limit: 1 });
        await chrome.downloads.cancel(d.id).catch(() => {});
        return d.url;
      });
      ok(`${repo} ${os}: pressing Download fetches ${name}`, decodeURIComponent(got).endsWith(`/${name}`), got);
    } catch (e) { ok(`${repo} ${os}: used step by step`, false, e.message.split('\n')[0]); }
  }
  report.push({ project: 'Everything else', checks: [] });
  const extras = await panel.evaluate(async () => [(await liveSource.problems('obsproject/obs-studio')).length, (await liveSource.guides('obsproject/obs-studio')).length]);
  ok('known problems and guides load', extras.every(Boolean), extras.join());
  ok('no errors along the way', !errors.length, errors.join(' | '));
  if (out) fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ round, picks, keyed, failed: bad, at: new Date().toISOString(), projects: report }));
  console.log(`::group::Every file name\n${JSON.stringify(names)}\n::endgroup::`);
  console.log('\nWhat each menu puts first:\n' + Object.entries(results).map(([r, list]) => `${r}\n${list.map((f) => `  ${f.os} ${f.kind}: ${f.file} (${f.tag})`).join('\n')}`).join('\n'));
  await context.close();
  console.log(`\nRound ${round}: ${PROJECTS.length} projects, ${picks} first picks, ${keyed} of them checked against the answer key`);
  console.log(bad ? `\n${bad} failed` : '\nAll passed');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
