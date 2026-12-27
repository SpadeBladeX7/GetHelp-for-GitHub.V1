// Needs works.js loaded first.
// The sorting rules: what each file is, who it is for, and what changed.
// Everything here works from file names and the author's own words. The optional AI wording lives in ai.js.
(() => {
  const OSES = [
    { id: 'windows', label: 'Windows' },
    { id: 'mac', label: 'Mac' },
    { id: 'linux', label: 'Linux' },
    { id: 'chromebook', label: 'Chromebook' },
    { id: 'android', label: 'Android' },
    { id: 'ios', label: 'iPhone or iPad' },
    { id: 'other', label: 'A board, virtual machine or other' },
  ];

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- Files ----------

  const EXTRA_RULES = [
    [/\.(sig|asc|minisig|pem|crt|cert|sigstore)$|\.jsonl$|\.sigstore\.json$/, 'Signature. Experts use it to prove who made a file.'],
    [/sha-?\d*-?\d*sums?|checksums?|\.(sha\d+|sha\d*sum|md5|sum|digest)$/, 'Checksum list. Used to check that a download was not damaged or changed.'],
    [/do-?n.?t-?use/, 'The author says not to use this one. It’s here for an app store.'],
    [/^mingw-w64-.*\.pkg\.tar/, 'A part for people who build the Windows program themselves.'],
    [/^[a-z-]+\.(bash|fish|zsh|info|terminfo|desktop|1)(\.gz)?$|^version$/, 'A small settings or help file that goes with the program.'],
    [/licen[sc]es?([-_.]|$)|(^|[-_.])(manual|docs?|documentation|doxygen|man_pages)([-_.]|$)/, 'Instructions or legal notes, not a program.'],
    [/dsyms?|(^|[-_.])pdbs?([-_.]|$)|dbg?sym|(^|[-_.])(debug|symbols)([-_.]|$)(?!.*\.apk$)|\.ddeb$/, 'Crash-hunting data for the people who write the program.'],
    [/(^|[-_.])(src|sources?|vendor(ed)?)([-_.]|$)|\.(orig|debian)\.tar\.\w+$/, 'The program’s code. You would have to build it yourself.'],
    [/(^|[-_.])reh([-_.]|$)/, 'A helper the program sets up on other computers by itself.'],
    [/\.(blockmap|zsync|raucb|nupkg)$|(^|[-_])(latest|stable|beta).*\.ya?ml$|^_|appcast|^releases$|\.nsis\.7z$|\.pkg\.archive$/, 'Used by the program to update itself.'],
    [/sbom|\.(spdx|cdx)/, 'List of the parts inside the program, for security teams.'],
    [/\.(json|ya?ml|txt|md|xml|csv|d\.ts|buildinfo|changes|dsc|patch|diff|html|pdf|png|jpg|svg)$/, 'Notes or data that go with the release, not a program.'],
  ];

  const RARE_OS = /(free|open|net)bsd|sunos|solaris|illumos|(^|[-_.])aix([-_.]|$)/;

  function findOs(name) {
    if (/\.ps1$/.test(name)) return 'windows';
    if (RARE_OS.test(name)) return 'other';
    if (/\.(exe|msi|msix|msixbundle|appx|appxbundle)$/.test(name)) return 'windows';
    if (/\.pkg\.tar\.\w+$/.test(name)) return 'linux';
    if (/\.(dmg|pkg)$|\.app\.(zip|tar\.\w+)$/.test(name)) return 'mac';
    if (/\.(deb|rpm|appimage|snap|flatpak)$/.test(name)) return 'linux';
    if (/\.(apk|xapk|apks|aab)$/.test(name)) return 'android';
    if (/\.ipa$/.test(name)) return 'ios';
    if (/android/.test(name)) return 'android';
    if (/(^|[^a-z])(windows|win(32|64)?|win(dows)?arm64|woa(64)?|msvc|mingw)(?![a-z])/.test(name)) return 'windows';
    if (/macos|osx|darwin|(^|[^a-z])(mac|mas)(?![a-z])/.test(name)) return 'mac';
    if (/portable.*\.(zip|7z)$/.test(name)) return 'windows';
    if (/linux|ubuntu|debian|fedora|musl|flatpak/.test(name)) return 'linux';
    if (/(^|[^a-z])ios(?![a-z])/.test(name)) return 'ios';
    if (/\.(sh|bash|run)$/.test(name)) return 'linux';
    return 'other';
  }

  function findChip(name, os) {
    if (/riscv|ppc64|s390x|loong|mips/.test(name)) return 'rare';
    if (/universal/.test(name)) return 'any';
    if (/arm[-_]?64|aarch64|armv8|(^|[^a-z])woa(64)?(?![a-z])|apple[-_. ]?silicon/.test(name)) return 'arm64';
    if (/armv?[5-7]|armhf|arm32|armeabi/.test(name)) return 'arm32';
    if (/x86[-_]?64|x64|amd64|win64|linux64|64[-_]?bit/.test(name)) return 'x64';
    if (os === 'mac' && /intel/.test(name)) return 'x64';
    if (os === 'mac' && /apple/.test(name)) return 'arm64';
    if (/i[3-6]86|x86|ia32|win32|linux32|32[-_]?bit/.test(name)) return 'x86';
    return null;
  }

  const VIRTUAL = /\.(qcow2|vdi|vmdk|vhdx?|ova|ovf)(\.(xz|gz|zip|zst))?$/;
  const IMAGE = /\.(img|iso|wic|raw)(\.(xz|gz|bz2|zip|zst))?$/;

  const KINDS = {
    windows: {
      x64: [1, 'Most PCs (64-bit Intel or AMD)'],
      arm64: [2, 'ARM PCs (Snapdragon chip)'],
      x86: [3, 'Very old PCs (32-bit)'],
      arm32: [4, 'ARM, 32-bit (very rare)'],
    },
    mac: {
      arm64: [1, 'Newer Macs (Apple chip, M1 or later)'],
      x64: [2, 'Older Macs (Intel chip)'],
      any: [3, 'Any Mac'],
      none: [4, 'Mac (the file name doesn’t say which chip)'],
    },
    linux: {
      x64: [1, 'Most PCs (64-bit Intel or AMD)'],
      arm64: [2, 'ARM, 64-bit (newer Raspberry Pi)'],
      arm32: [3, 'ARM, 32-bit (older Raspberry Pi)'],
      x86: [4, 'Very old PCs (32-bit)'],
      any: [5, 'Any chip'],
    },
    android: {
      arm64: [1, 'Most phones and tablets'],
      any: [2, 'Works on any (bigger file)'],
      arm32: [3, 'Older phones'],
      x64: [4, 'Intel tablets and emulators'],
      x86: [5, 'Old Intel tablets and emulators'],
    },
    ios: { any: [1, 'iPhone and iPad'] },
    other: { any: [40, 'Files that don’t name a system'] },
  };

  function kindOf(os, chip, name) {
    if (chip === 'rare') return { id: 'rare', order: 9, label: 'Rare chips (RISC-V and others)' };
    let c = chip;
    if (os === 'windows') c = c === 'any' || !c ? 'x64' : c;
    else if (os === 'mac') c = c || 'none';
    else if (os === 'linux') c = c || (/\.(sh|bash|run)$/.test(name) ? 'any' : 'x64');
    else if (os === 'android') c = c || 'any';
    else if (os === 'other') {
      if (RARE_OS.test(name)) return { id: 'bsd', order: 41, label: 'FreeBSD and other rare systems' };
      const pi = name.match(/(?:rpi|raspberry-?pi)[-_]?(\d|zero\w*)/);
      if (pi) return { id: `pi-${pi[1]}`, order: 1, label: `Raspberry Pi ${cap(pi[1])}` };
      if (VIRTUAL.test(name)) return { id: 'virtual', order: 20, label: 'Virtual machines (a computer inside your computer)' };
      if (IMAGE.test(name)) return { id: 'image', order: 10, label: 'Other boards and PCs (whole system on a card or stick)' };
      if (/\.(uf2|bin|hex|elf)$/.test(name)) return { id: 'chip', order: 15, label: 'Small boards (ESP32, Pico and similar)' };
      c = 'any';
    } else c = 'any';
    const [order, base] = KINDS[os][c] || [8, `Other (${c})`];
    if (os === 'linux') {
      const distro = Works.distroOf(name);
      if (distro) {
        const { made } = distro;
        return { id: `${c}-${made}`, order: order + 0.1, label: `${made}${Works.mintFor(made)}: ${base}` };
      }
    }
    return { id: c, order, label: base };
  }

  const FORMATS = [
    [VIRTUAL, 'Virtual machine', 'A ready-made computer that runs inside your computer.', 'Open it with a virtual machine program, such as VirtualBox. Each file type suits a different one.', 2],
    [IMAGE, 'Whole operating system', 'Replaces everything on the card, stick or drive you put it on.', 'Write it to an SD card or USB stick with Raspberry Pi Imager or balenaEtcher. That wipes the card.', 1],
    [/\.pkg\.tar\.\w+$/, 'Package for Arch Linux', 'Installs like normal software on Arch and its relatives.', 'Install it from a terminal with: sudo pacman -U, then the file name.', 3],
    [/\.msi$/, 'Installer', 'Sets the program up on your PC like normal software.', 'Open it and follow the steps.', 1],
    [/\.(msix|msixbundle|appx|appxbundle)$/, 'Windows app package', 'Installs like an app from the Microsoft Store.', 'Double-click it and press Install.', 2],
    [/(setup|install(er)?)[^/]*\.exe$/, 'Installer', 'Sets the program up on your PC like normal software.', 'Open it and follow the steps.', 1],
    [/\.exe$/, 'Windows program', 'Either runs straight away or installs itself. The file name doesn’t say which.', 'Double-click it. If Windows warns you, check you got it from the right project first.', 2],
    [/\.dmg$/, 'Mac app', 'The usual way to get an app on a Mac.', 'Open it, then drag the app into Applications.', 1],
    [/\.pkg$/, 'Mac installer', 'Sets the app up for you, step by step.', 'Open it and follow the steps.', 2],
    [/\.deb$/, 'Installer for Ubuntu and relatives', 'Installs like normal software.', 'Double-click it and press Install.', 1],
    [/\.appimage$/, 'Single-file Linux app', 'Runs on most Linux systems without installing.', 'Right-click it, open Properties, allow it to run, then double-click.', 2],
    [/\.flatpak$/, 'Flatpak app', 'Installs on Linux systems that use Flatpak.', 'Double-click it, or open it with your software store.', 3],
    [/\.snap$/, 'Snap app', 'Installs on Linux systems that use Snap.', 'Install it from a terminal with: sudo snap install --dangerous, then the file name.', 4],
    [/\.rpm$/, 'Installer for Fedora and relatives', 'Installs like normal software.', 'Double-click it and press Install.', 3],
    [/\.(sh|bash|run|ps1)$/, 'Install script', 'A list of commands that sets the program up for you.', 'Read the project’s guide first, then run it from a terminal.', 5],
    [/\.(apk)$/, 'Android app', 'Installs straight from the file, without the Play Store.', 'Tap it. Your phone will ask you to allow installs from this source.', 1],
    [/\.(aab|xapk|apks)$/, 'Android app bundle', 'Meant for app stores. Phones can’t install it by tapping.', 'Look for an .apk file instead.', 6],
    [/\.ipa$/, 'iPhone app file', 'iPhones can’t install this by tapping it.', 'Use the App Store if the app is there.', 6],
    [/\.uf2$/, 'Program for a Pico-style board', 'Goes onto a microcontroller, not a computer.', 'Hold BOOTSEL, plug the board in, then drag this file onto the drive that appears.', 1],
    [/\.(bin|hex|elf)$/, 'Firmware', 'Goes onto a board or device, not a computer.', 'Flash it with the tool the project’s guide names.', 2],
    [/\.jar$/, 'Java program', 'Runs on any computer that has Java.', 'Install Java, then double-click it.', 2],
    [/\.(whl|gem|crate|tgz|aar)$/, 'Code package', 'For programmers to use inside their own code.', 'Install it with the project’s package tool.', 5],
    [/\.(crx|xpi|vsix)$/, 'Add-on', 'Adds features to a browser or code editor.', 'Install it from the extensions page of that program.', 2],
    [/\.(zip|7z|rar)$/, 'Zipped folder', 'The program in a folder. Usually nothing gets installed.', 'Unzip it, then open the program inside.', 4],
    [/\.(tar\.\w+|tbz2?|txz|tar)$/, 'Packed folder', 'The program in a packed folder. Usually nothing gets installed.', 'Extract it, then look inside for the program or a readme.', 5],
  ];

  // Words in file names that mean "the same program, but a bit different".
  const VARIANTS = [
    [/usersetup|user-?installer/, 'This one installs just for you, without an admin password.', -0.5],
    [/(^|[-_.])mono([-_.]|$)|dotnet/, 'This copy adds C# support. Skip it unless you code in C#.', 2],
    [/(^|[-_.])shared([-_.]|$)/, 'This copy is split into parts for programmers.', 2],
    [/^ffmpeg-n-\d+-g/, 'Built from the newest unfinished code, so it may have more bugs.', 0.5],
    [/(^|[-_.])lgpl([-_.]|$)/, 'This copy leaves out some features for licence reasons.', 1],
    [/musl/, 'Built for Alpine Linux, and often runs on other Linux systems too.', 0.5],
    [/[-_.](open)?suse/, '', 1],
    [/[-_.]store[-_.]/, 'This copy was made for an app store.', 3],
    [/unattended/, 'This is a special copy for computers nobody sits at.', 4],
    [/(^|[-_.])mas([-_.]|$)/, 'This copy is for programmers who publish in the Mac App Store.', 3],
    [/(^|[-_.])oss([-_.]|$)/, 'This copy has only the open-source parts, so some features may be missing.', 1],
    [/sciter/, 'This copy uses the older, simpler look.', 1.5],
    [/(^|[-_.])(rocm|cuda|mlx|jetpack\d*)([-_.]|$)/, 'This one is for computers with a certain graphics chip.', 1],
    [/(^|[-_.])debug([-_.]|$)/, 'This copy was built with extra checks for testing.', 1],
    [/[-_.](azl|cm)\d*[-_.].*\.rpm$/, 'This one is for Microsoft’s own Linux.', 2],
    [/perfetto/, 'This copy is for measuring speed problems.', 5],
    [/horizonos|picoos/, 'This one is for a VR headset.', 5],
    [/(^|[-_.])(web|wasm)([-_.]|$)/, 'This copy runs in a web browser and needs setting up on a website.', 5],
  ];

  function describe(raw, os, ctx) {
    const name = raw.toLowerCase();
    let [, title, does, after, rank] = FORMATS.find(([rule]) => rule.test(name))
      || (/\.[a-z][a-z0-9]{1,8}$/.test(name)
        ? [null, `Other file (${name.match(/\.[a-z0-9]+$/)[0]})`, 'Probably not something you open on its own.', 'Check the project’s guide for what it’s for.', 7]
        : null)
      || [null, 'Program file', 'The name has no file ending, so it is probably a command-line program.', 'Check the project’s guide for how to start it.', 3];
    const typed = /(^|[-_.])cli([-_.]|$)/.test(name);
    const portable = /portable/.test(name) || /\dp\.exe$/.test(name);

    if (portable) {
      title = 'Portable version';
      does = 'Runs without being installed, so you can keep it on a USB stick.';
      after = /\.(zip|7z)$/.test(name) ? 'Unzip it, then open the program inside.' : 'Double-click it. Nothing gets installed.';
      rank = 3;
    } else if (typed || (ctx.typed && ['Windows program', 'Zipped folder', 'Packed folder', 'Program file'].includes(title))) {
      title = typed ? 'Typed-commands version' : `${title} (typed commands)`;
      does = 'Has no window to click. You use it by typing in a terminal.';
      after = `${/\.(zip|7z|tar\.\w+)$/.test(name) ? 'Unpack it, then open' : 'Open'} a terminal in that folder and type the program’s name.`;
      if (typed) rank += 5;
    }
    const madeFor = os === 'linux' && /\.(deb|rpm)$/.test(name) && ((Works.distroOf(name) || {}).version ? Works.distroOf(name).made : /[-_.](open)?suse/.test(name) && 'openSUSE');
    if (madeFor) title = `Installer for ${madeFor}`;
    for (const [rule, what, worse] of VARIANTS) if (rule.test(name)) { does = `${does} ${what}`.trim(); rank += worse; }
    if (/unsigned/.test(name)) { does += ' This copy is unsigned, so expect more warnings.'; rank += 3; }
    if (/google-?play/.test(name)) { does = 'The copy made for the Play Store. It holds every phone type, so it is bigger.'; rank += 1; }
    return { title, does, after, rank };
  }

  // Three-part version numbers in a file name that don't match the release it sits in.
  function strayVersion(name, tag) {
    const own = name.replace(/x86_64|(arm|aarch|amd|x|win|linux)\d+/gi, ' ').match(/\d+\.\d+\.\d+/); // the 64 in "arm64.1.2.3" isn't part of the version
    const release = tag.match(/\d+\.\d+\.\d+/);
    return own && release && compareTags(own[0], release[0]) !== 0 ? own[0] : null; // 25.7.1 and 25.07.1 are the same
  }

  function sortFile(asset, release, ctx = {}) {
    const name = asset.name.toLowerCase();
    const extra = EXTRA_RULES.find(([rule]) => rule.test(name))
      || (/^esptool/.test(name) && !/\/esptool$/i.test(ctx.repo || '') && [null, 'A helper for putting programs on ESP32 boards. The main program fetches it by itself.']);
    if (extra) return { ...asset, extra: extra[1] };
    const os = findOs(name);
    const file = { ...asset, os, kind: kindOf(os, findChip(name, os), name), ...describe(asset.name, os, ctx) };
    if (os === 'mac' && file.kind.id === 'none') file.note = 'The file name doesn’t say which Mac chip it’s for. Files like that often work on both.';
    const stray = strayVersion(asset.name, release.tag);
    if (stray) file.warn = `The file name says ${stray}, but it sits in ${release.tag}.`;
    if (stray) file.rank += 4;
    return file;
  }

  // Chromebooks can use .deb files once Linux is turned on, so those are offered twice.
  function forOs(files, os) {
    if (os !== 'chromebook') return files.filter((f) => f.os === os);
    return files.filter((f) => f.os === 'linux' && f.kind.id !== 'rare' && /\.deb$/i.test(f.name)).map((f) => ({
      ...f,
      // Linux on a Chromebook is Debian underneath, so those files come first.
      kind: { ...f.kind, order: f.kind.order - (f.kind.label.startsWith('Debian') ? 0.05 : 0), label: f.kind.label.replace(/^(\w+ [\d.]+)[^:]*: /, 'Made for $1: ').replace('Most PCs (64-bit Intel or AMD)', 'Most Chromebooks (Intel or AMD chip)').replace('ARM, 64-bit (newer Raspberry Pi)', 'Chromebooks with an ARM chip') },
      title: 'Linux app for Chromebooks',
      does: `Works once Linux is turned on in your Chromebook’s settings. Schools often block that.${(Works.distroOf(f.name) || {}).id === 'ubuntu' ? ' This one was made for Ubuntu, so it may not install.' : ''}`,
      after: 'Turn on Linux in Settings, move the file into “Linux files”, then double-click it.',
    }));
  }

  // Some releases hold several versions of the program, with the version at the end of the name.
  const ending = (f) => (f.name.match(/-(\d+\.\d+)\.(zip|tar\.\w+)$/) || [])[1];
  // "App-2.8.0-1-x64" is a repaired copy of "App-2.8.0-x64".
  const repaired = (f) => f.name.replace(/(\d)-\d+(?=-)/, '$1');
  const byRank = (a, b) => a.rank - b.rank || (a.name !== b.name && repaired(a) === b.name ? -1 : 0) || (a.name !== b.name && repaired(b) === a.name ? 1 : 0) || (ending(a) && ending(b) ? compareTags(ending(b), ending(a)) : 0) || b.downloads - a.downloads;

  // ---------- Versions ----------

  const numbers = (tag) => (tag.match(/\d+/g) || []).map(Number);
  function compareTags(a, b) {
    const x = numbers(a), y = numbers(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
    }
    return 0;
  }
  const isTest = (r) => r.prerelease || /(alpha|beta|nightly|canary|preview|snapshot|[-_.\d](rc|dev|a|b)[-_.]?\d)/i.test(r.tag);
  // Some projects post several programs side by side, such as "web-v2" and "desktop-v3". Each is its own series.
  const series = (r) => r.tag.replace(/\d.*$/, '').toLowerCase();
  const newestIn = (list) => list.reduce((best, r) => (compareTags(r.tag, best.tag) > 0 ? r : best));
  function latestOfEach(releases) {
    const groups = new Map();
    for (const r of releases) if (!isTest(r)) groups.set(series(r), [...(groups.get(series(r)) || []), r]);
    return [...groups.values()].map(newestIn);
  }
  // The main one is a real version number, from the series with the most files.
  function latestStable(releases) {
    const score = (r) => (/\d/.test(r.tag) ? 1e6 : 0) + (r.assets || []).length;
    return latestOfEach(releases).reduce((best, r) => (!best || score(r) > score(best) ? r : best), null);
  }

  // ---------- What changed ----------

  function tidy(text) {
    return text
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+by (\[[^\]]+\]\(https:\/\/github\.com\/|@[\w-]).*$/i, '')
      .replace(/\(?\[(#\d+|[0-9a-f]{7,40})\]\([^)]*\)\)?/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\s*\(?https?:\/\/\S+/g, '')
      .replace(/\s*\((courtesy of|thanks|with thanks|reported by)[^)]*\)/gi, '')
      .replace(/\s*\((@[\w-]+(,\s*)?)+\)/g, '')
      .replace(/\s+@[\w-]+$/, '')
      .replace(/\s*\[[\w/, .-]+\]\s*$/, '')
      .replace(/\s*\((#\d+(,\s*)?)+\)?/g, '')
      .replace(/[,\s]*#\d+\s*$/, '')
      .replace(/\s*\(\s*$/, '')
      .replace(/\*\*|__|`/g, '').replace(/(^|\s)\*(\S[^*]*)\*/g, '$1$2')
      .replace(/:[a-z_]+:/g, '')
      .replace(/\s+Read more$/, '')
      .replace(/\s{2,}/g, ' ').trim();
  }

  const GROUPS = ['Safety fixes', 'Check before you update', 'New', 'Fixed', 'Better', 'Behind the scenes'];

  function groupOf(text, type, heading) {
    if (/^(security|sec)$/.test(type) || /vulnerab|\bCVE-|^security\b/i.test(text)) return 'Safety fixes';
    if (type === 'breaking' || /^breaking/i.test(text) || /breaking/i.test(heading)) return 'Check before you update';
    if (/^(ci|build|docs?|chore|refactor|test|tests|deps|style|i18n|l10n)$/.test(type) || /misc|internal|housekeeping/i.test(heading)
      || /\b(translations?|changelog|refactor)\b/i.test(text) || /^(update|bump|upgrade)\b.*(\bembedded|\bbundled|\blib|dependenc)/i.test(text)) return 'Behind the scenes';
    if (/^(fix|bug|bugfix)$/.test(type) || /^(finally )?(fix|resolve|correct|prevent|repair|work around|address)|\bagain\.?$/i.test(text)) return 'Fixed';
    if (/^(drop|remove|stop|block|require|deprecate|no longer)|has been raised|now requires?\b/i.test(text)) return 'Check before you update';
    if (/^feat(ure)?$/.test(type) || /^(add|new|support|introduce|allow|start|enable|initial)/i.test(text)) return 'New';
    return 'Better';
  }

  function readNotes(body) {
    const items = [];
    const parents = [];
    let heading = '', prose = [];
    // Some authors wrap a bullet over several lines, so join those back together first.
    const lines = [];
    for (const line of (body || '').replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
      const wrapped = lines.length && /^\s*[-*+•]\s/.test(lines.at(-1)) && line.trim() && !/^\s*([-*+•#|>]|\d+\.)\s|^\s*```|^[=-]{3,}$/.test(line);
      if (wrapped) lines[lines.length - 1] += ` ${line.trim()}`; else lines.push(line);
    }
    for (const line of lines) {
      const head = line.match(/^#{1,6}\s+(.*)/);
      if (head) { heading = tidy(head[1]); parents.length = 0; continue; }
      const bullet = line.match(/^(\s*)[-*+•]\s+(.*)/);
      if (!bullet) {
        const plain = tidy(line);
        if (plain.length > 25 && !/^[|>]|full changelog|^\W+$/i.test(plain)) prose.push(plain);
        continue;
      }
      const depth = bullet[1].replace(/\t/g, '  ').length;
      while (parents.length && parents.at(-1).depth >= depth) parents.pop();
      let text = tidy(bullet[2]);
      const typed = text.match(/^(\w+)(?:\([^)]*\))?(?: #\d+)?(!)?:\s+(.+)/);
      const known = typed && /^(feat|feature|fix|bug|bugfix|security|sec|perf|ci|build|docs?|chore|refactor|tests?|deps|style|i18n|l10n|breaking)$/i.test(typed[1]);
      const type = known ? (typed[2] ? 'breaking' : typed[1].toLowerCase()) : '';
      if (known) text = typed[3];
      const area = parents.length ? parents.at(-1) : null;
      // A bullet with only a name on it, such as "youtube", is a label for the bullets under it.
      const label = /^[\w./-]+:?$/.test(text) || /:$/.test(text);
      parents.push({ depth, label: label ? text.replace(/:$/, '') : null });
      if (label || text.length < 6) continue;
      if (area && !area.label) continue; // extra detail under a full bullet
      const behind = area && /^(build|ci|cleanup|docs|test)$/i.test(area.label);
      items.push({
        text: cap(area && area.label && !/ /.test(area.label) ? `${area.label}: ${text}` : text),
        group: behind ? 'Behind the scenes' : groupOf(text, type, heading),
      });
    }
    return { items, prose: items.length ? [] : prose.slice(0, 3) };
  }

  const groupNotes = (items) => GROUPS.map((title) => {
    const seen = new Set();
    return { title, items: items.filter((i) => i.group === title && !seen.has(i.text) && seen.add(i.text)).map((i) => i.text) };
  }).filter((g) => g.items.length);

  // ---------- Readme ----------

  function summarise(description, readme) {
    const flat = (readme || '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/^\s*\.\. .*(\n[ \t]+:.*)*/gm, '')
      .replace(/`([^`<]+?)\s*<[^>]+>`_+/g, '$1');
    const good = flat.split(/\n\s*\n/).map((p) => p.trim())
      .filter((p) => !/^(#|\||[-*+] |\d+\. |>|\[!|\[[^\]]+\]:|=+$|-+$|<)/.test(p))
      .map((p) => tidy(p.replace(/^.*\n[=\-~]{3,}$/gm, '').replace(/\n/g, ' ')))
      .filter((p) => p.length > 40 && /[a-z]{3}/.test(p));
    const says = good.slice(0, 12).find((p) => /\b(is|are) (a|an|the|software|free|open)\b/i.test(p.slice(0, 120)));
    const sentences = says ? says.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]?/g).slice(0, 2).join('').trim() : '';
    return { line: tidy(description || ''), more: sentences };
  }

  const STORES = [
    [/^https:\/\/apps\.apple\.com\//, 'App Store', ['ios', 'mac']],
    [/^https:\/\/play\.google\.com\/store\/apps\//, 'Google Play', ['android', 'chromebook']],
    [/^https:\/\/f-droid\.org\/([\w-]+\/)?packages\//, 'F-Droid', ['android']],
    [/^https:\/\/(www\.microsoft\.com\/([\w-]+\/)?(store|p)|apps\.microsoft\.com)\//, 'Microsoft Store', ['windows']],
    [/^https:\/\/flathub\.org\/([\w-]+\/)?apps\//, 'Flathub', ['linux']],
    [/^https:\/\/snapcraft\.io\/[\w-]+$/, 'Snap Store', ['linux']],
  ];
  function findStores(readme) {
    const found = [];
    for (const [url] of (readme || '').matchAll(/https:\/\/[^\s)\]>"'<]+/g)) {
      const store = STORES.find(([rule]) => rule.test(url));
      if (store && !found.some((f) => f.name === store[1])) found.push({ name: store[1], oses: store[2], url });
    }
    return found;
  }

  // ---------- Known problems ----------

  const isProblem = (issue) => !issue.labels.some((l) => /feature|enhance|request|question|discussion|proposal|idea/i.test(l))
    && !/^\W*(feature|request|roadmap|suggestion|proposal|add |allow |support |internal)/i.test(issue.title);

  // ---------- Whole project ----------

  // Some projects post side programs next to the main one. The main one has the project's name in its file name.
  function markCompanions(files, repo) {
    const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const own = repo.split('/')[1], named = (f) => plain(f.name).includes(plain(own));
    for (const f of files) {
      if (f.extra || named(f) || !files.some((o) => !o.extra && o.os === f.os && o.kind.id === f.kind.id && named(o))) continue;
      f.does = `A side program or part that goes with ${own}. The main files have “${own}” in their name.`;
      f.rank += 1;
    }
  }

  function build(project) {
    const typed = /command[- ]line|\bcli (tool|app|program)/i.test(project.description || '');
    const releases = project.releases.map((r) => {
      const all = r.assets.map((a) => sortFile(a, r, { typed, repo: project.repo }));
      markCompanions(all, project.repo);
      return { ...r, test: isTest(r), files: all.filter((f) => !f.extra), extras: all.filter((f) => f.extra) };
    });
    const latest = latestStable(releases);
    const newest = latestOfEach(releases);
    for (const r of releases) r.newest = newest.includes(r);
    return {
      ...project, releases, latest: latest && latest.tag, summary: summarise(project.description, project.readme), stores: findStores(project.readme),
      hasFiles: releases.some((r) => r.files.length),
    };
  }

  function kindsFor(project, os) {
    const kinds = new Map();
    for (const r of project.releases) for (const f of forOs(r.files, os)) kinds.set(f.kind.id, f.kind);
    // On a Mac, files that don't name a chip are listed under both chips instead of on their own.
    if (os === 'mac' && kinds.has('arm64') && kinds.has('x64')) { kinds.delete('none'); kinds.delete('any'); }
    // Otherwise the two go together, so nobody is led to an older version because the author changed how files are named.
    if (os === 'mac' && kinds.has('any')) kinds.delete('none');
    return [...kinds.values()].sort((a, b) => a.order - b.order || b.label.localeCompare(a.label, 'en', { numeric: true }));
  }
  const fits = (file, os, kind) => file.kind.id === kind || (os === 'mac' && ['arm64', 'x64'].includes(kind) && ['none', 'any'].includes(file.kind.id)) || (os === 'mac' && kind === 'any' && file.kind.id === 'none');
  const filesFor = (release, os, kind) => forOs(release.files, os).filter((f) => fits(f, os, kind)).sort(byRank);
  // When files look alike, points out the words that only one of them has in its name.
  function tellApart(files) {
    const words = (f) => new Set(f.name.toLowerCase().split(/[^a-z0-9]+|(?<=[a-z]{3})(?=\d)/).filter((w) => /[a-z]/.test(w)));
    return files.map((f) => {
      const twins = files.filter((o) => o !== f && o.title === f.title && o.does === f.does);
      if (!twins.length) return '';
      const other = twins.map(words);
      return [...words(f)].filter((w) => !other.every((o) => o.has(w))).join(', ');
    });
  }
  const versionsFor = (project, os, kind) => project.releases.filter((r) => filesFor(r, os, kind).length);

  // The project's newest version, when it has nothing for this system and the one being shown is the best there is.
  function newerWithout(project, release, os, kind) {
    const latest = project.releases.find((r) => r.tag === project.latest);
    if (!latest || series(latest) !== series(release) || compareTags(latest.tag, release.tag) <= 0) return null;
    return versionsFor(project, os, kind).some((r) => !r.test && series(r) === series(release) && compareTags(r.tag, release.tag) > 0) ? null : latest.tag;
  }

  function compare(project, tagA, tagB) {
    const [a, b] = [tagA, tagB].map((tag) => project.releases.find((r) => r.tag === tag));
    if (series(a) !== series(b)) return null;
    const at = (tag) => project.releases.findIndex((r) => r.tag === tag);
    const newer = Math.min(at(tagA), at(tagB)), older = Math.max(at(tagA), at(tagB));
    const between = project.releases.slice(newer, older).filter((r) => series(r) === series(a) && (!r.test || r.tag === tagA || r.tag === tagB));
    return {
      newer: project.releases[newer], older: project.releases[older], steps: between.length,
      groups: groupNotes(between.flatMap((r) => readNotes(r.body).items)),
    };
  }

  globalThis.Sorter = { OSES, build, kindsFor, versionsFor, filesFor, newerWithout, tellApart, compare, readNotes, groupNotes, isProblem, latestStable, sortFile, summarise, tidy };
})();
