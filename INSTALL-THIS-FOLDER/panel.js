// Draws the panel. "source" supplies the data, so the same panel runs on live GitHub or on saved test pages.
globalThis.createPanel = (root, source) => {
  const S = Sorter;
  let project = null, repo = null, turn = 0;
  let pick = { os: '', kind: '', tag: '' };
  const ai = createAi(source);
  let aiOn = false, hasKey = false;
  let wantsPlain = false; // every project opens in the author's own words until the switch is flipped

  // Text always goes in as text, never as HTML, because project pages are written by strangers.
  function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined || value === false) continue;
      if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
      else if (key in el && key !== 'list') el[key] = value;
      else el.setAttribute(key, value);
    }
    el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
    return el;
  }
  const safe = (url) => (/^https:\/\//.test(url) ? url : '#');
  const link = (url, text, cls) => h('a', { href: safe(url), target: '_blank', rel: 'noopener noreferrer', className: cls }, text);
  const page = (path = '') => `https://github.com/${project.repo}${path}`;

  // ---------- Plain wording ----------

  const plural = (n, word) => `${n.toLocaleString('en')} ${word}${n === 1 ? '' : 's'}`;
  const short = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  function size(bytes) {
    const units = ['bytes', 'KB', 'MB', 'GB'];
    let i = 0;
    while (bytes >= 1000 && i < 3) { bytes /= 1000; i++; }
    return `${bytes >= 10 || i === 0 ? Math.round(bytes) : bytes.toFixed(1)} ${units[i]}`;
  }
  function ago(date) {
    const days = Math.floor((Date.now() - new Date(date)) / 864e5);
    if (days < 1) return 'today';
    if (days < 2) return 'yesterday';
    if (days < 60) return `${days} days ago`;
    if (days < 730) return `${Math.round(days / 30.4)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  }
  const day = (date) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  // ---------- Top of the panel ----------

  const THEMES = { purple: 'Colors: purple', light: 'Colors: light' };
  let theme = 'purple';
  function setTheme(next) {
    theme = next in THEMES ? next : 'purple';
    root.dataset.colors = theme;
    themeButton.textContent = THEMES[theme];
  }
  const themeButton = h('button', { type: 'button', className: 'quiet', onclick: () => {
    const names = Object.keys(THEMES);
    setTheme(names[(names.indexOf(theme) + 1) % names.length]);
    source.saveSetting('colors', theme);
  } });
  const offerBar = h('div', { className: 'offer', hidden: true });
  const body = h('div', { className: 'body', 'aria-live': 'polite' });
  root.replaceChildren(h('header', {}, h('strong', {}, 'Get Help for GitHub'), themeButton), offerBar, body);
  setTheme('purple');
  source.setting('colors').then(setTheme);

  // Shows the author's own words at once, then swaps in the AI wording if a key is saved and it works.
  function plainly(ask, draw, plain) {
    const box = h('div', {}, plain());
    if (!aiOn) return box;
    const status = h('p', { className: 'small' }, 'Writing this in plain English…');
    box.append(status);
    ask().then((told) => {
      if (!told) { status.remove(); return; }
      box.replaceChildren(...draw(told).flat(Infinity).filter(Boolean), h('p', { className: 'small' }, 'Written by AI, so it can be wrong.'));
    }).catch((error) => { status.textContent = `${error.message} Showing the author’s words instead.`; });
    return box;
  }

  function heading() {
    const { summary } = project;
    const checked = project.releases[0] ? project.releases.find((r) => r.tag === (project.latest || project.releases[0].tag)) : null;
    const withSum = checked ? checked.files.filter((f) => f.checksum).length : 0;
    const old = Date.now() - new Date(project.updated) > 2 * 365 * 864e5;
    return h('section', { className: 'about' },
      h('div', { className: 'title' }, h('h1', {}, project.repo.split('/')[1]), h('span', {}, `by ${project.repo.split('/')[0]}`), plainSwitch),
      plainly(() => ai.summary(project), (told) => [h('p', { className: 'lead' }, told.what), h('p', {}, told.use)], () => [
        summary.line && h('p', { className: 'lead' }, summary.line),
        summary.more && summary.more !== summary.line && h('p', {}, summary.more),
        !summary.line && !summary.more && h('p', {}, 'The author didn’t write a short description.'),
      ]),
      project.copyOf && h('p', { className: 'warn' }, 'This is someone’s copy of another project. The original is ', link(`https://github.com/${project.copyOf}`, project.copyOf), '.'),
      project.archived && h('p', { className: 'warn' }, 'The author has closed this project. It won’t get fixes.'),
      old && !project.archived && h('p', { className: 'warn' }, 'Nobody has worked on this for over two years.'),
      h('dl', { className: 'hints' },
        project.stars !== null && [h('div', {}, h('dt', {}, 'Stars'), h('dd', {}, short(project.stars)))],
        h('div', {}, h('dt', {}, 'Last worked on'), h('dd', {}, ago(project.updated))),
        checked && checked.files.length > 0 && h('div', {}, h('dt', {}, 'Checksums'), h('dd', {}, withSum === checked.files.length ? 'All files' : withSum ? `${withSum} of ${checked.files.length} files` : 'None'))),
      h('p', { className: 'small' }, 'These are hints, not proof that it’s safe.'),
    );
  }

  // ---------- The drop-down menus ----------

  function dropdown(id, label, value, options, onpick) {
    const select = h('select', { id, onchange: () => onpick(select.value) },
      options.map((o) => h('option', { value: o.value, disabled: o.disabled }, o.label)));
    select.value = value;
    return h('div', { className: 'step' }, h('label', { htmlFor: id }, label), select);
  }

  // The version list can be very long, and Chrome's own pop-up list can close as soon as the mouse is let go.
  // This one is part of the panel, so it stays open until something is picked or the button is pressed again.
  const FIRST_VERSIONS = 8;
  function versionPicker(versions, onpick) {
    const label = (r) => `${r.tag}${r.newest ? ' (latest stable)' : r.test ? ' (test version)' : ''}, ${day(r.date)}`;
    const list = h('div', { id: 'version-list', className: 'versions', role: 'group', 'aria-label': 'Versions', hidden: true });
    const button = h('button', { type: 'button', id: 'pick-version', className: 'picker', value: pick.tag, 'aria-expanded': 'false', 'aria-controls': 'version-list', 'aria-labelledby': 'version-label version-now', onclick: () => open(list.hidden) },
      h('span', { id: 'version-now' }, label(versions.find((r) => r.tag === pick.tag))));
    const row = (r) => h('button', { type: 'button', value: r.tag, 'aria-pressed': String(r.tag === pick.tag), onclick: () => onpick(r.tag) }, label(r));
    function open(yes) {
      list.hidden = !yes;
      button.setAttribute('aria-expanded', String(yes));
      if (!yes) return;
      // Older versions stay tucked away, unless the picked one is among them.
      const older = versions.slice(FIRST_VERSIONS);
      const tuck = older.length > 1 && !older.some((r) => r.tag === pick.tag);
      list.replaceChildren(...(tuck ? versions.slice(0, FIRST_VERSIONS) : versions).map(row));
      if (tuck) {
        const more = h('button', { type: 'button', className: 'more', onclick: () => {
          const rows = older.map(row);
          more.replaceWith(...rows);
          rows[0].focus();
        } }, `Show ${older.length} older versions`);
        list.append(more);
      }
    }
    return h('div', { className: 'step', onkeydown: (e) => { if (e.key === 'Escape' && !list.hidden) { open(false); button.focus(); } } },
      h('span', { id: 'version-label', className: 'label' }, 'Which version?'), button, list);
  }

  const storesFor = (os) => project.stores.filter((s) => s.oses.includes(os));

  function choose(change, focusId) {
    pick = { ...pick, ...change };
    if ('os' in change) {
      const kinds = S.kindsFor(project, pick.os);
      pick.kind = kinds.length === 1 ? kinds[0].id : '';
      pick.tag = '';
    }
    if (('os' in change || 'kind' in change) && pick.kind) {
      const versions = S.versionsFor(project, pick.os, pick.kind);
      pick.tag = (versions.find((r) => r.newest && /\d/.test(r.tag)) || versions.find((r) => !r.test) || versions[0]).tag;
    }
    drawMenu();
    document.getElementById(focusId)?.focus();
  }

  const menu = h('section', { className: 'menu' });
  function drawMenu() {
    if (!project.hasFiles) { menu.replaceChildren(noDownloads()); return; }
    const systems = S.OSES.map((o) => ({ ...o, count: S.kindsFor(project, o.id).length, stores: storesFor(o.id).length }))
      .filter((o) => o.id !== 'other' || o.count);
    const parts = [dropdown('pick-os', 'What do you want it for?', pick.os, [
      { value: '', label: 'Pick one', disabled: true },
      ...systems.map((o) => ({ value: o.id, label: o.count || o.stores ? o.label : `${o.label} (nothing here)`, disabled: !o.count && !o.stores })),
    ], (os) => choose({ os }, 'pick-os'))];

    if (pick.os) {
      const kinds = S.kindsFor(project, pick.os);
      if (kinds.length) {
        parts.push(dropdown('pick-kind', 'Which kind?', pick.kind,
          [{ value: '', label: 'Pick one', disabled: true }, ...kinds.map((k) => ({ value: k.id, label: k.label }))],
          (kind) => choose({ kind }, 'pick-kind')));
      }
      const stores = storesFor(pick.os);
      if (stores.length) {
        parts.push(h('p', { className: 'stores' }, kinds.length ? 'Also in: ' : 'No files here, but the author links to: ',
          stores.map((s, i) => [i ? ', ' : '', link(s.url, s.name)])));
      }
    }
    if (pick.os === 'linux' && !pick.kind) {
      const withFiles = project.releases.filter((r) => r.files.some((f) => f.os === 'linux'));
      const release = withFiles.find((r) => r.newest && /\d/.test(r.tag)) || withFiles[0];
      if (release) parts.push(linuxGuideView(release));
    }
    if (pick.kind) {
      parts.push(versionPicker(S.versionsFor(project, pick.os, pick.kind), (tag) => choose({ tag }, 'pick-version')));
      parts.push(...versionView(project.releases.find((r) => r.tag === pick.tag)));
    }
    menu.replaceChildren(...parts);
  }

  function noDownloads() {
    return h('div', {},
      h('h2', {}, 'Nothing to download and run'),
      h('p', {}, project.releases.length ? 'The author posts versions here, but no ready-made program files.' : 'The author hasn’t posted any ready-made files. This page is the project’s code.'),
      project.stores.length > 0 && h('p', {}, 'The author links to: ', project.stores.map((s, i) => [i ? ', ' : '', link(s.url, s.name)])),
      h('p', {}, 'You can still get the code as a zip. To use it, follow the project’s readme.'),
      link(page('/archive/HEAD.zip'), 'Download the code', 'button'));
  }

  function worksList(on) {
    if (!on) return null;
    const rows = [['Made for', on.made], ['Should work on', on.should], ['May work on', on.maybe], ['Won’t work on', on.no]].filter(([, list]) => list.length);
    return h('div', { className: 'works' }, rows.map(([name, list]) => h('p', {}, h('b', {}, `${name}: `), list.join(', '))), on.tip && h('p', {}, on.tip));
  }

  // Answers "what about my Linux?" when the menu above only names one or two of them.
  function linuxGuideView(release) {
    const chip = pick.kind ? pick.kind.split('-')[0] : 'x64'; // before a kind is picked, answer for normal PCs
    const rows = Works.linuxGuide(release.files, chip, project.repo);
    const say = (row) => {
      if (!row.file) return ['No file here. ', link(row.lookup.url, `Look in ${row.lookup.place}`)];
      const start = { made: 'Yes', should: 'Should work', maybe: 'May work' }[row.tier];
      const only = row.exact.length ? `, on ${row.exact.join(' or ')}` : '';
      return [`${start}${only}: ${row.file.title.toLowerCase().startsWith('installer') ? `the ${row.file.name.split('.').pop()} installer` : row.file.title}. `,
        row.lookup && [row.exact.length ? 'Other versions: ' : 'Or ', link(row.lookup.url, `look in ${row.lookup.place}`)]];
    };
    return h('details', { className: 'distros', open: true }, h('summary', {}, 'What about my kind of Linux?'), h('div', { className: 'inside' },
      h('ul', { className: 'links' }, rows.map((row) => h('li', {}, h('b', {}, row.label), h('div', {}, say(row))))),
      h('p', { className: 'small' }, 'The links search another store. The program may not be there, and other people may have packed it.')));
  }

  function fileCard(file, suggested, differs) {
    const button = source.download
      ? h('button', { type: 'button', className: 'button', onclick: async () => {
        button.disabled = true;
        try { await source.download(file.url); button.textContent = 'Download started'; } catch { button.textContent = 'That didn’t work. Try again'; }
        setTimeout(() => { button.disabled = false; button.textContent = 'Download'; }, 4000);
      } }, 'Download')
      : link(file.url, 'Download', 'button');
    button.setAttribute('aria-label', `Download ${file.name}`);
    return h('li', { className: 'file' },
      h('h3', {}, file.title, suggested && h('span', { className: 'badge' }, 'Start with this one')),
      h('p', {}, file.does),
      differs && h('p', {}, `Set apart by “${differs}” in its name.`),
      worksList(Works.worksOn(file, pick.os)),
      file.note && h('p', {}, file.note),
      file.warn && h('p', { className: 'warn' }, file.warn),
      h('p', { className: 'after' }, h('b', {}, 'After downloading: '), file.after),
      h('p', { className: 'small name' }, file.name),
      h('p', { className: 'small' }, `${size(file.size)} · ${plural(file.downloads, 'download')} · ${file.checksum ? 'has a checksum' : 'no checksum'}`),
      button);
  }

  function versionView(release) {
    const files = S.filesFor(release, pick.os, pick.kind);
    const differs = S.tellApart(files);
    const newer = S.newerWithout(project, release, pick.os, pick.kind);
    return [
      newer && h('p', { className: 'warn' }, `The newest version is ${newer}, but it has no file for what you picked. This older one does.`),
      release.test && h('p', { className: 'warn' }, 'This is a test version. It may have more bugs than usual.'),
      h('ul', { className: 'files' }, files.map((f, i) => fileCard(f, i === 0 && files.length > 1, differs[i]))),
      pick.os === 'linux' && linuxGuideView(release),
      h('h2', {}, `What changed in ${release.tag}`),
      plainly(() => ai.changes(project, release), (told) => [
        h('p', {}, told.short),
        told.changes.length > 0 && h('ul', {}, told.changes.map((t) => h('li', {}, t))),
        told.careful && h('p', { className: 'warn' }, told.careful),
        h('p', {}, link(release.url, 'Read the author’s full notes')),
      ], () => (release.body === null
        ? h('p', {}, 'The author’s notes weren’t saved for this test page. ', link(release.url, 'Read them on GitHub'))
        : notesView(S.readNotes(release.body), release.url))),
    ].filter(Boolean);
  }

  function notesView({ items, prose = [] }, url) {
    const groups = S.groupNotes(items);
    const SHOW = 4;
    return h('div', { className: 'notes' },
      groups.filter((g) => g.title !== 'Behind the scenes').map((g) => {
        const list = h('ul', {}, g.items.slice(0, SHOW).map((t) => h('li', {}, t)));
        const more = g.items.length > SHOW && h('button', { type: 'button', className: 'quiet', onclick: () => {
          list.append(...g.items.slice(SHOW).map((t) => h('li', {}, t)));
          more.remove();
        } }, `Show ${g.items.length - SHOW} more`);
        return [h('h3', {}, g.title), list, more];
      }),
      groups.filter((g) => g.title === 'Behind the scenes').map((g) => h('p', { className: 'small' }, `Plus ${plural(g.items.length, 'change')} behind the scenes that you won’t notice.`)),
      prose.map((t) => h('p', {}, t)),
      !groups.length && !prose.length && h('p', {}, 'The author didn’t write down what changed.'),
      url && h('p', {}, link(url, 'Read the author’s full notes')));
  }

  // ---------- Folded sections ----------

  // Each section fills itself the first time it is opened.
  function fold(title, fill) {
    const inside = h('div', { className: 'inside' });
    let filled = false;
    return h('details', { ontoggle: async (event) => {
      if (!event.target.open || filled) return;
      filled = true;
      inside.replaceChildren(h('p', { className: 'small' }, 'Loading…'));
      try {
        inside.replaceChildren(...[await fill()].flat(Infinity).filter(Boolean));
      } catch (error) {
        filled = false;
        inside.replaceChildren(h('p', { className: 'warn' }, error.message));
      }
    } }, h('summary', {}, title), inside);
  }

  function compareView() {
    const options = project.releases.map((r) => ({ value: r.tag, label: r.tag }));
    const newest = project.latest || options[0].value;
    let older = (project.releases.slice(project.releases.findIndex((r) => r.tag === newest) + 1).find((r) => S.compare(project, r.tag, newest)) || project.releases.find((r) => r.tag !== newest)).tag, newer = newest;
    const result = h('div', {});
    const draw = () => {
      if (older === newer) { result.replaceChildren(h('p', {}, 'Those are the same version. Pick two different ones.')); return; }
      const c = S.compare(project, older, newer);
      if (!c) { result.replaceChildren(h('p', {}, 'Those two are separate lines, not an older and a newer copy of the same thing, so they can’t be compared.')); return; }
      const total = (r) => r.files.length;
      result.replaceChildren(
        h('p', {}, `${c.newer.tag} came out ${day(c.newer.date)}. ${c.older.tag} came out ${day(c.older.date)}.`),
        h('p', {}, `Files to choose from: ${total(c.older)} in ${c.older.tag}, ${total(c.newer)} in ${c.newer.tag}.`),
        h('h3', {}, `Going from ${c.older.tag} to ${c.newer.tag} gets you`),
        notesView({ items: c.groups.flatMap((g) => g.items.map((text) => ({ text, group: g.title }))) }));
    };
    draw();
    return [
      dropdown('compare-old', 'This version', older, options, (v) => { older = v; draw(); }),
      dropdown('compare-new', 'Against this one', newer, options, (v) => { newer = v; draw(); }),
      result,
    ];
  }

  async function problemsView() {
    const issues = (await source.problems(project.repo)).filter(S.isProblem).filter((i) => i.comments > 0).slice(0, 5);
    const list = (all, meanings) => h('ul', { className: 'links' }, all.map((i, n) => h('li', {},
      meanings[n] && h('div', {}, meanings[n]), link(i.url, S.tidy(i.title)), h('span', { className: 'small' }, plural(i.comments, 'comment')))));
    if (!issues.length) return h('p', {}, 'No much-discussed problems are open right now.');
    return [
      h('p', {}, 'The open problems people talk about most. Some may be old or may not affect you.'),
      plainly(() => ai.problems(project, issues), (told) => [list(issues, told.meanings)], () => list(issues, [])),
      link(page('/issues'), 'See every reported problem'),
    ];
  }

  const GUIDES = [
    [/^readme/i, 'Start here. What it is and how to use it.'],
    [/^install/i, 'How to install it.'],
    [/^change ?log|^history|^news|^releases/i, 'Every change, version by version.'],
    [/^(licen[sc]e|copying|unlicense)/i, 'What you’re allowed to do with it.'],
    [/^security/i, 'How to report a safety problem.'],
    [/^contributing/i, 'For people who want to help write it.'],
    [/^(support|faq|help|troubleshoot)/i, 'Where to get help.'],
  ];
  async function guidesView() {
    const files = await source.guides(project.repo);
    const known = GUIDES.flatMap(([rule, what]) => files.filter((f) => rule.test(f.name)).map((f) => ({ ...f, what })));
    if (!known.length) return h('p', {}, 'This project has no readme or guides on its front page.');
    return h('ul', { className: 'links' }, known.map((f) => h('li', {}, link(f.url, f.name), h('span', { className: 'small' }, f.what))));
  }

  function extrasView() {
    const release = project.releases.find((r) => r.tag === (pick.tag || project.latest)) || project.releases[0];
    const list = release.extras.map((f) => h('li', {}, link(f.url, f.name), h('span', { className: 'small' }, `${size(f.size)}. ${f.extra}`)));
    return [
      h('p', {}, `These come with ${release.tag}, but you don’t need them to use the program.`),
      h('ul', { className: 'links' }, list,
        h('li', {}, link(page(`/archive/refs/tags/${encodeURIComponent(release.tag)}.zip`), 'Source code (zip)'), h('span', { className: 'small' }, 'The program’s code. You would have to build it yourself.'))),
    ];
  }

  // ---------- Plain-English setup ----------

  const aiArea = h('section', { className: 'folds' });

  // The switch beside the project's name. Turning it off keeps the key, so it can be flipped back and forth.
  const plainState = h('span', { className: 'state', 'aria-hidden': 'true' });
  const plainSwitch = h('button', { type: 'button', className: 'switch', role: 'switch', 'aria-label': 'Plain English', onclick: async () => {
    if (!hasKey) { // it needs a key first, so show how to get one
      const how = aiArea.querySelector('details');
      how.open = true;
      how.scrollIntoView({ block: 'start' });
      how.querySelector('summary').focus();
      return;
    }
    const next = !aiOn;
    showSwitch(next);
    wantsPlain = next;
    await new Promise((done) => setTimeout(done, 160)); // let it finish sliding before the page is drawn again
    await drawAi();
    redraw();
    plainSwitch.focus();
  } }, h('span', { 'aria-hidden': 'true' }, 'Plain English'), h('span', { className: 'track', 'aria-hidden': 'true' }), plainState);
  function showSwitch(on) {
    plainSwitch.setAttribute('aria-checked', String(on));
    plainState.textContent = on ? 'On' : 'Off';
  }

  async function drawAi(open = false, news = '') {
    hasKey = Boolean(await ai.key());
    aiOn = hasKey && wantsPlain;
    showSwitch(aiOn);
    const message = h('p', { role: 'status' }, news);
    if (hasKey) {
      aiArea.replaceChildren(h('details', { open }, h('summary', {}, 'Your Groq key'), h('div', { className: 'inside' },
        message,
        h('p', {}, 'Groq’s AI uses this key to rewrite summaries, changes and problems in simple words. Flip the Plain English switch at the top to see it. Every project starts with the author’s own words, and your key stays saved.'),
        h('button', { type: 'button', className: 'second', onclick: async () => { await ai.forget(); await drawAi(true, 'Your key was removed from this browser.'); redraw(); } }, 'Remove my key'))));
      return;
    }
    const box = h('input', { type: 'password', id: 'groq-key', autocomplete: 'off', spellcheck: false, placeholder: 'Paste your key here', disabled: !source.ai });
    const save = h('button', { type: 'submit', className: 'button', disabled: !source.ai }, 'Save and turn on');
    aiArea.replaceChildren(h('details', { open }, h('summary', {}, 'Turn on plain-English mode (free)'), h('div', { className: 'inside' },
      h('p', {}, 'An AI from a company called Groq can rewrite the hard parts in simple words. You need your own free key, which is like a password for their AI.'),
      h('ol', {},
        h('li', {}, 'Open ', link('https://console.groq.com/keys', 'Groq’s key page'), ' and sign in. Google, GitHub or email all work. The free plan doesn’t ask for a card.'),
        h('li', {}, 'Press “Create API Key” and give it any name.'),
        h('li', {}, 'Copy the key right away. Groq only shows it once.'),
        h('li', {}, 'Paste it below and press Save.')),
      h('form', { onsubmit: async (event) => {
        event.preventDefault();
        save.disabled = true;
        message.textContent = 'Checking your key…';
        try {
          await ai.saveKey(box.value);
          wantsPlain = true;
          await drawAi(true, 'It works. Plain-English mode is on.');
          redraw();
        } catch (error) {
          message.textContent = error.message;
          save.disabled = false;
        }
      } }, h('label', { htmlFor: 'groq-key' }, 'Your Groq key'), box, save),
      message,
      h('p', { className: 'small' }, source.ai
        ? 'The key stays in this browser and is only ever sent to Groq. Groq gets the project’s public text, nothing about you.'
        : 'Switched off on this test page. It works in the real extension.'))));
  }

  // ---------- Watching ----------

  const watchArea = h('section', { className: 'watch' });
  async function drawWatch() {
    const watching = await source.watching();
    const others = Object.keys(watching).filter((r) => r !== (project && project.repo));
    const set = async (name, on) => {
      const next = { ...(await source.watching()) };
      if (on) next[name] = project.latest || ''; else delete next[name];
      await source.setWatching(next);
      drawWatch();
    };
    const on = project && project.repo in watching;
    watchArea.replaceChildren(...[
      project && h('button', { type: 'button', className: on ? 'second on' : 'second', 'aria-pressed': String(on), onclick: () => set(project.repo, !on) },
        on ? 'Watching. Press to stop' : 'Tell me about new versions'),
      project && h('p', { className: 'small' }, on ? 'You’ll get a pop-up when a new stable version comes out.' : 'Checks every six hours while your browser is open.'),
      others.length > 0 && h('details', {}, h('summary', {}, `Also watching ${plural(others.length, 'project')}`),
        h('ul', { className: 'links inside' }, others.map((r) => h('li', {}, link(`https://github.com/${r}`, r),
          h('button', { type: 'button', className: 'quiet', 'aria-label': `Stop watching ${r}`, onclick: () => set(r, false) }, 'Stop'))))),
    ].filter(Boolean));
  }

  // ---------- Loading ----------

  // Draws the open project again but keeps the choices made in the menus.
  function redraw() {
    if (!project) return;
    const title = (fold) => fold.querySelector('summary').textContent;
    const open = [...body.querySelectorAll('.folds details[open]')].map(title);
    drawProject(pick);
    for (const fold of body.querySelectorAll('.folds details')) if (open.includes(title(fold))) fold.open = true;
  }

  function drawProject(choices = { os: '', kind: '', tag: '' }) {
    pick = choices;
    drawMenu();
    body.replaceChildren(...[
      heading(), menu,
      h('section', { className: 'folds' }, [
        project.releases.length > 1 && fold('Compare two versions', compareView),
        fold('Known problems', problemsView),
        fold('Readmes and guides', guidesView),
        // Redrawn on every opening, because it follows the version picked above.
        project.hasFiles && (() => {
          const inside = h('div', { className: 'inside' });
          return h('details', { ontoggle: (e) => { if (e.target.open) inside.replaceChildren(...extrasView()); } }, h('summary', {}, 'Stuff you won’t need'), inside);
        })(),
      ].filter(Boolean)),
      aiArea, watchArea,
    ]);
    drawWatch();
  }

  async function show(name, fresh = false) {
    offerBar.hidden = true;
    const mine = ++turn;
    repo = name;
    project = null;
    wantsPlain = false;
    if (!name) {
      body.replaceChildren(h('section', {}, h('h1', {}, 'Open a project on GitHub'), h('p', {}, 'Go to any project page on github.com, then press “Show downloads”.')), aiArea, watchArea);
      drawAi();
      drawWatch();
      return;
    }
    body.replaceChildren(h('section', {}, h('p', {}, `Looking at ${name}…`)));
    try {
      const [data] = await Promise.all([source.project(name, fresh), drawAi()]);
      if (mine !== turn) return; // another project was opened meanwhile
      project = S.build(data);
      drawProject();
    } catch (error) {
      if (mine !== turn) return;
      body.replaceChildren(h('section', {}, h('h1', {}, 'That didn’t work'), h('p', {}, error.message),
        h('button', { type: 'button', className: 'button', onclick: () => show(name, true) }, 'Try again')));
    }
  }

  function offer(name) {
    offerBar.hidden = !name || Boolean(repo && name.toLowerCase() === repo.toLowerCase());
    if (!offerBar.hidden) offerBar.replaceChildren(h('span', {}, `You’re now on ${name}.`), h('button', { type: 'button', className: 'second', onclick: () => show(name) }, 'Show its downloads'));
  }

  return { show, offer };
};
