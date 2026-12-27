#!/usr/bin/env node
// Prints a project's downloads in a few short lines, for scripts and AI assistants that can't use the side panel.
// Usage: node get-help.js owner/name [--for windows|mac|linux|chromebook|android|ios|other] [--chip x64|arm64|...] [--version tag] [--json]
// Needs Node 18 or newer and nothing else.
const fs = require('fs'), os = require('os'), path = require('path');
const code = path.join(__dirname, '..', 'INSTALL-THIS-FOLDER');

// The extension keeps answers in the browser's storage. Here they go in a small file instead.
const store = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'get-help-for-github.json');
const load = () => { try { return JSON.parse(fs.readFileSync(store, 'utf8')); } catch { return {}; } };
globalThis.chrome = { storage: { session: {
  get: async (key) => ({ [key]: load()[key] }),
  set: async (entry) => {
    const recent = Object.entries({ ...load(), ...entry }).filter(([, v]) => Date.now() - v.at < 36e5);
    fs.mkdirSync(path.dirname(store), { recursive: true });
    fs.writeFileSync(store, JSON.stringify(Object.fromEntries(recent)));
  },
} } };
for (const file of ['repo.js', 'works.js', 'sort.js', 'live.js']) require(path.join(code, file));

const MAX_FILES = 3, MAX_CHANGES = 3;
const clip = (text, length) => (text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text);

function works(file, os) {
  const on = Works.worksOn(file, os);
  if (!on) return {};
  const yes = [...on.made, ...on.should].join(', '), maybe = on.maybe.join(', ');
  return { ...(yes && { works: yes }), ...(maybe && { maybe }) };
}

// Turns a sorted project into the short answer.
function answer(project, want = {}) {
  const S = Sorter;
  const out = { project: project.repo, about: clip(project.summary.line || project.summary.more || 'No description.', 160), latest: project.latest, page: `https://github.com/${project.repo}` };
  if (project.archived) out.warning = 'The author has closed this project.';
  if (project.copyOf) out.warning = `This is a copy of ${project.copyOf}.`;
  if (!project.hasFiles) return { ...out, note: 'No ready-made downloads. Only the code is available.' };

  const systems = S.OSES.filter((o) => S.kindsFor(project, o.id).length).map((o) => o.id);
  if (!want.for) return { ...out, systems };
  const stores = project.stores.filter((s) => s.oses.includes(want.for)).map((s) => `${s.name}: ${s.url}`);
  if (stores.length) out.stores = stores;
  const kinds = S.kindsFor(project, want.for);
  if (!kinds.length) return { ...out, note: `No files for ${want.for}.`, systems };
  const kind = want.chip ? kinds.find((k) => k.id === want.chip || k.id.startsWith(`${want.chip}-`)) : kinds[0];
  if (!kind) return { ...out, note: `No files for chip ${want.chip}.`, chips: kinds.map((k) => k.id) };

  const versions = S.versionsFor(project, want.for, kind.id);
  const release = want.version ? versions.find((r) => r.tag === want.version) : versions.find((r) => r.newest && /\d/.test(r.tag)) || versions.find((r) => !r.test) || versions[0];
  if (!release) return { ...out, note: `Version ${want.version} has no files for that.`, versions: versions.map((r) => r.tag) };
  const { items } = S.readNotes(release.body);
  const newer = S.newerWithout(project, release, want.for, kind.id);
  return {
    ...out, for: `${want.for}, ${kind.label}`, version: release.tag, ...(newer && { older: `${newer} is newer but has no file for this` }), ...(kinds.length > 1 && { chips: kinds.map((k) => k.id) }),
    files: S.filesFor(release, want.for, kind.id).slice(0, MAX_FILES).map((f) => ({ type: f.title, size: `${Math.max(1, Math.round(f.size / 1e6))} MB`, url: f.url, ...works(f, want.for), after: f.after, ...(f.warn && { warning: f.warn }) })),
    changes: S.groupNotes(items).filter((g) => g.title !== 'Behind the scenes').flatMap((g) => g.items).slice(0, MAX_CHANGES).map((t) => clip(t, 110)),
  };
}

const toText = (a) => Object.entries(a).filter(([, v]) => v && v.length !== 0).map(([key, value]) => {
  if (key === 'files') return value.map((f, i) => `file ${i + 1}: ${f.type}, ${f.size}\n  ${f.url}${f.works ? `\n  works on: ${f.works}` : ''}${f.maybe ? `\n  may work on: ${f.maybe}` : ''}\n  after: ${f.after}${f.warning ? `\n  warning: ${f.warning}` : ''}`).join('\n');
  if (key === 'changes') return value.map((t) => `change: ${t}`).join('\n');
  return `${key}: ${Array.isArray(value) ? value.join(', ') : value}`;
}).join('\n');

async function main(args) {
  const want = {};
  let name = '';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') want.json = true;
    else if (['--for', '--chip', '--version'].includes(args[i])) want[args[i].slice(2)] = args[++i];
    else name = args[i];
  }
  const repo = repoFromUrl(/^https:/.test(name) ? name : `https://github.com/${name}`);
  if (!repo) throw new Error('Give a project such as obsproject/obs-studio.');
  if (want.for && !Sorter.OSES.some((o) => o.id === want.for)) throw new Error(`--for must be one of: ${Sorter.OSES.map((o) => o.id).join(', ')}`);
  const result = answer(Sorter.build(await liveSource.project(repo)), want);
  console.log(want.json ? JSON.stringify(result) : toText(result));
}

if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { answer, toText };
