// Checks the sorting rules on all fifteen saved projects. Prints one line per project, and details only when something is wrong.
// Usage: node sorting.js
require('../INSTALL-THIS-FOLDER/repo.js'); require('../INSTALL-THIS-FOLDER/works.js'); require('../INSTALL-THIS-FOLDER/sort.js'); require('./pages.js');
const { answer, toText } = require('../tool/get-help.js');

// The file a person should be pointed to first: project, system, chip, file.
const FIRST = `
obsproject/obs-studio windows x64 OBS-Studio-33.0.3-Windows-x64-Installer.exe
obsproject/obs-studio mac arm64 OBS-Studio-33.0.3-macOS-Apple.dmg
localsend/localsend windows x64 LocalSend-1.18.2-windows-x86-64.exe
localsend/localsend mac arm64 LocalSend-1.18.2.dmg
localsend/localsend android arm64 LocalSend-1.18.2-android-arm64v8.apk
thonny/thonny windows x64 thonny-5.0.1-x64.exe
pbatard/rufus windows x64 rufus-4.16.exe
yt-dlp/yt-dlp linux x64 yt-dlp_linux
godotengine/godot windows x64 Godot_v4.7.2-stable_win64.exe.zip
godotengine/godot mac any Godot_v4.7.2-stable_macos.universal.zip
godotengine/godot android any Godot_v4.7.2-stable_android_editor.apk
BtbN/FFmpeg-Builds windows x64 ffmpeg-master-latest-win64-gpl.zip
BtbN/FFmpeg-Builds linux arm64 ffmpeg-master-latest-linuxarm64-gpl.tar.xz
rustdesk/rustdesk windows x64 rustdesk-1.5.3-x86_64.msi
rustdesk/rustdesk linux x64 rustdesk-1.5.3-x86_64.deb
rustdesk/rustdesk mac x64 rustdesk-1.5.3-x86_64.dmg
bitwarden/clients windows x64 bit-Bitwarden-Installer-2026.11.2.exe
bitwarden/clients mac any bit-Bitwarden-2026.11.2-universal.dmg
bitwarden/clients linux x64 bit-Bitwarden-2026.11.2-amd64.deb
arduino/arduino-ide windows x64 arduino-ide_2.3.11_Windows_64bit.msi
arduino/arduino-ide mac arm64 arduino-ide_2.3.11_macOS_arm64.dmg
home-assistant/operating-system other pi-5 haos_rpi5-64-18.4.img.xz
home-assistant/operating-system other virtual haos_ova-18.4.qcow2.xz
microsoft/PowerToys windows x64 PowerToysUserSetup-0.102.3101.0-x64.exe
neovim/neovim windows x64 nvim-win64.msi
neovim/neovim linux arm64 nvim-linux-arm64.appimage
BurntSushi/ripgrep linux x64 ripgrep_15.2.0-1_amd64.deb
BurntSushi/ripgrep mac arm64 ripgrep-15.2.0-aarch64-apple-darwin.tar.gz
BurntSushi/ripgrep windows x64 ripgrep-15.2.0-x86_64-pc-windows-msvc.zip`.trim().split('\n').map((l) => l.split(' '));

// How well-known Linux systems should be answered on a normal PC: project, system, answer, file ending ("-" for none).
const LINUX = `
obsproject/obs-studio ubuntu made .deb
obsproject/obs-studio mint should .deb
obsproject/obs-studio debian maybe .deb
obsproject/obs-studio arch no -
obsproject/obs-studio fedora no -
rustdesk/rustdesk arch made .pkg.tar.zst
rustdesk/rustdesk suse made .x86_64-suse.rpm
rustdesk/rustdesk fedora should .rpm
rustdesk/rustdesk debian should .deb
localsend/localsend arch should .AppImage
neovim/neovim fedora should .appimage
bitwarden/clients fedora should .rpm
BurntSushi/ripgrep mint should .deb
BurntSushi/ripgrep arch maybe .tar.gz`.trim().split('\n').map((l) => l.split(' '));

// Names that were sorted wrongly on live GitHub once: name, project, where it belongs ("extra" for "won't need").
const LIVE = `
LLVM-23.1.8-woa64.msi llvm/llvm-project windows/arm64
LLVM-23.1.8-woa64.msi.jsonl llvm/llvm-project extra
electron-v45.8.2-mas-arm64.zip electron/electron mac/arm64
electron.d.ts electron/electron extra
LLVM-23.1.8-win64.msi llvm/llvm-project windows/x64
vscodium-reh-linux-armhf-1.143.17232.tar.gz VSCodium/vscodium extra
esptool-v5.0.dev1-win64.zip espressif/arduino-esp32 extra
esptool-v5.0-win64.zip espressif/esptool windows/x64
install.ps1 ollama/ollama windows/x64
LosslessCut-win-x64-DONT-USE-THIS-FILE.appx mifi/lossless-cut extra
alacritty.bash alacritty/alacritty extra
thonny-5.0.1.bash thonny/thonny linux/any
VERSION logseq/logseq extra
PDB.zip SoftFever/OrcaSlicer extra
LICENSES-thirdparty.zip Ultimaker/Cura extra
mingw-w64-i686-git-for-windows-addons-2.56.1.1-1-any.pkg.tar.xz git-for-windows/git extra
rpi-imager_2.1.0-1.debian.tar.xz raspberrypi/rpi-imager extra
cmake-4.5.2-sunos-sparc64.sh Kitware/CMake other/bsd
termux-app_v0.118.3+github-debug_arm64-v8a.apk termux/termux-app android/arm64
ShareX-22.5.0-portable-x64.zip ShareX/ShareX windows/x64
flameshot_0.8.1-1_deb10.amd64.deb flameshot-org/flameshot linux/x64-Debian_10
flameshot_0.8.1-1_amd64_ubuntu_20_04.deb flameshot-org/flameshot linux/x64-Ubuntu_20.04
flameshot_ubuntu_0.8.0-1_amd64.deb flameshot-org/flameshot linux/x64-Ubuntu
OrcaSlicer_Linux_AppImage_Ubuntu2404_V2.5.4.AppImage SoftFever/OrcaSlicer linux/x64-Ubuntu_24.04
jellyfin-media-player_1.12.0-bookworm.deb jellyfin/jellyfin-desktop linux/x64-Debian_12`.trim().split('\n').map((l) => l.split(' '));

let bad = 0;
for (const [name, repo, place] of LIVE) {
  const f = Sorter.sortFile({ name, downloads: 0 }, { tag: 'v1' }, { repo });
  const got = f.extra ? 'extra' : `${f.os}/${f.kind.id}`.replace(' ', '_');
  if (got !== place) { bad++; console.log(`FAIL  ${name} went to ${got}, not ${place}`); }
}
{
  const release = (tag, ...names) => ({ tag, name: tag, date: '2026-01-01', prerelease: false, body: '', url: '', assets: names.map((name) => ({ name, size: 1, downloads: 1, url: '' })) });
  const p = Sorter.build({ repo: 'a/b', description: '', readme: '', releases: [release('v2.0', 'App-2.0.dmg', 'app-2.0-ppc64el.deb'), release('v1.0', 'App-1.0-universal.dmg', 'app-1.0-amd64.deb')] });
  const kinds = (os) => Sorter.kindsFor(p, os).map((k) => k.id).join();
  const older = Sorter.newerWithout(p, p.releases[1], 'chromebook', 'x64'), same = Sorter.newerWithout(p, p.releases[0], 'mac', 'any');
  const first = (repo, os, kind, ...names) => { const q = Sorter.build({ repo, description: '', readme: '', releases: [release('v2.8.0', ...names)] }); return Sorter.filesFor(q.releases[0], os, kind)[0]; };
  for (const [want, repo, os, kind, ...others] of [
    ['VSCodium.arm64.1.143.17232.dmg', 'VSCodium/vscodium', 'mac', 'arm64', 'VSCodium-darwin-arm64-1.143.17232.zip'],
    ['bit-bitwarden_2.8.0_arm64.snap', 'bitwarden/clients', 'linux', 'arm64', 'oss-bitwarden_2.8.0_arm64.snap'],
    ['KeePassXC-2.8.0-1-aarch64.AppImage', 'keepassxreboot/keepassxc', 'linux', 'arm64', 'KeePassXC-2.8.0-aarch64.AppImage'],
    ['electron-v2.8.0-win32-x64.zip', 'electron/electron', 'windows', 'x64', 'chromedriver-v2.8.0-win32-x64.zip', 'ffmpeg-v2.8.0-win32-x64.zip'],
    ['rustdesk-2.8.0-x86_64.deb', 'rustdesk/rustdesk', 'linux', 'x64', 'rustdesk-2.8.0-x86_64-sciter.deb'],
    ['ffmpeg-n9.1-63-g97b-win64-gpl-9.1.zip', 'BtbN/FFmpeg-Builds', 'windows', 'x64', 'ffmpeg-N-130956-g65a-win64-gpl.zip', 'ffmpeg-n8.1.4-49-gaa9-win64-gpl-8.1.zip'],
  ]) { const got = first(repo, os, kind, ...others, want).name; if (got !== want) { bad++; console.log(`FAIL  ${repo} ${os} ${kind} led to ${got}, not ${want}`); } }
  if (Sorter.sortFile({ name: 'helix_25.7.1-1_amd64.deb' }, { tag: '25.07.1' }).warn) { bad++; console.log('FAIL  25.7.1 and 25.07.1 are treated as different versions'); }
  if (kinds('mac') !== 'any' || Sorter.versionsFor(p, 'mac', 'any').length !== 2) { bad++; console.log('FAIL  a Mac file with no chip in its name is kept apart from the universal ones'); }
  if (kinds('chromebook') !== 'x64') { bad++; console.log(`FAIL  Chromebooks were offered ${kinds('chromebook')}`); }
  if (older !== 'v2.0' || same !== null) { bad++; console.log(`FAIL  the "older version" notice: ${older}, ${same}`); }
}
for (const saved of SAVED_PAGES) {
  const project = Sorter.build(saved), wrong = [];
  let checks = 0;
  const must = (pass, why) => { checks++; if (!pass) wrong.push(why); };
  for (const release of project.releases) {
    const offered = new Set();
    for (const { id: os } of Sorter.OSES) for (const kind of Sorter.kindsFor(project, os)) {
      const list = Sorter.filesFor(release, os, kind.id);
      list.forEach((f) => offered.add(f.name));
      if (list.length > 1) must(!/cli|unsigned|sciter|debug|portable/i.test(list[0].name) || list.every((f) => /cli/i.test(f.name)), `${release.tag} ${os} ${kind.id}: odd first choice ${list[0].name}`);
    }
    for (const f of release.files) {
      const on = Works.worksOn(f);
      if (['windows', 'mac', 'linux', 'android'].includes(f.os) && f.kind.id !== 'rare') must(on && on.made.length + on.should.length + on.maybe.length, `${f.name} doesn't say what it works on`);
      if (on) must(!on.no.some((n) => [...on.made, ...on.should, ...on.maybe].includes(n)), `${f.name} says both yes and no`);
      const n = f.name.toLowerCase();
      must(offered.has(f.name), `${f.name} can't be reached from the menus`);
      must(!/\.(sig|sha256|asc|json|ya?ml)$|sums/.test(n), `${f.name} should be under "won't need"`);
      if (/darwin|macos/.test(n)) must(f.os === 'mac', `${f.name} went to ${f.os}`);
      else if (/windows|win64|\.exe$/.test(n)) must(f.os === 'windows', `${f.name} went to ${f.os}`);
      else if (/linux|\.deb$/.test(n)) must(f.os === 'linux', `${f.name} went to ${f.os}`);
      if (/arm64|aarch64/.test(n) && f.os !== 'other') must(f.kind.id.startsWith('arm64'), `${f.name} went to chip ${f.kind.id}`);
      if (/x86_64|amd64|x64/.test(n) && f.os !== 'other') must(f.kind.id.startsWith('x64'), `${f.name} went to chip ${f.kind.id}`);
    }
    must(release.files.length + release.extras.length === release.assets.length, `${release.tag} lost a file`);
  }
  for (const [, os, chip, file] of FIRST.filter(([repo]) => repo === saved.repo)) {
    const told = answer(project, { for: os, chip });
    const got = told.files ? told.files[0].url.split('/').pop() : told.note;
    must(got === file, `${os} ${chip}: first choice was ${got}, not ${file}`);
    must(toText(told).length < 1600, `${os} ${chip}: short answer is ${toText(told).length} letters long`);
  }
  for (const [, id, tier, ending] of LINUX.filter(([repo]) => repo === saved.repo)) {
    const release = project.releases.find((r) => r.newest && /\d/.test(r.tag) && r.files.some((f) => f.os === 'linux'));
    const row = Works.linuxGuide(release.files, 'x64', saved.repo).find((d) => d.id === id);
    must(row.tier === tier && (ending === '-' ? !row.file : row.file && row.file.name.endsWith(ending)), `${id}: said ${row.tier} ${row.file && row.file.name}, not ${tier} ${ending}`);
    must(['made', 'should'].includes(row.tier) || row.lookup, `${id}: nowhere else to look`);
  }
  if (saved.repo === 'bitwarden/clients') must(!project.releases.some((r) => r.files.some((f) => /terminal/.test(f.does))), 'a normal app is described as typed commands');
  must(toText(answer(project)).includes(saved.repo), 'short answer is empty');
  const files = project.releases.reduce((n, r) => n + r.assets.length, 0);
  console.log(`${wrong.length ? 'FAIL' : 'pass'}  ${saved.repo}: ${files} files, ${checks} checks`);
  [...new Set(wrong)].slice(0, 12).forEach((w) => console.log(`      ${w}`));
  bad += wrong.length;
}
// Every version has to say what changed and why, on the What's new page and on the front page.
const fs = require('fs'), path = require('path'), read = (name) => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const { version } = JSON.parse(read('INSTALL-THIS-FOLDER/manifest.json'));
const notes = (read('WHATS-NEW.md').split(/^## /m).find((part) => part.startsWith(`${version} `)) || '');
const told = notes.includes('**What changed:**') && notes.includes('**Why:**') && read('README.md').includes(`**${version}:**`);
console.log(`${told ? 'pass' : 'FAIL'}  version ${version} says what changed and why`);
if (!told) bad++;

console.log(bad ? `\n${bad} wrong` : '\nAll passed');
process.exit(bad ? 1 : 0);
