// Which systems a file runs on, judged from its type and name. Facts last checked in December 2026.
// "made" = the file is for exactly this. "should" = built on the same base. "maybe" = often works, not promised. "no" = won't work.
(() => {
  // Linux systems that share a base, so a file for one normally suits the others.
  const BASES = {
    'Ubuntu 22.04': { mint: '21', family: ['Linux Mint 21', 'Zorin OS 17', 'Pop!_OS 22.04', 'elementary OS 7'] },
    'Ubuntu 24.04': { mint: '22', family: ['Linux Mint 22', 'Zorin OS 18', 'Pop!_OS 24.04', 'elementary OS 8'] },
    'Ubuntu 26.04': { mint: '27', family: ['Linux Mint 27', 'Pop!_OS 26.04'] },
    'Debian 12': { mint: null, family: ['Linux Mint Debian Edition 6'] },
    'Debian 13': { mint: null, family: ['Linux Mint Debian Edition 7'] },
  };
  const FLAVOURS = (version) => `Kubuntu, Xubuntu and Lubuntu ${version}`;
  const ARCH = ['Manjaro', 'EndeavourOS', 'CachyOS'];

  const DISTROS = [
    { id: 'ubuntu', label: 'Ubuntu' }, { id: 'mint', label: 'Linux Mint' }, { id: 'debian', label: 'Debian' },
    { id: 'fedora', label: 'Fedora' }, { id: 'arch', label: 'Arch and relatives' }, { id: 'suse', label: 'openSUSE' },
  ];
  // Each system's own software list, for when the author offers nothing. These links only search; the program may not be there.
  const LOOKUPS = {
    ubuntu: ['Flathub', (q) => `https://flathub.org/apps/search?q=${q}`],
    mint: ['Flathub', (q) => `https://flathub.org/apps/search?q=${q}`],
    debian: ['Debian’s own list', (q) => `https://packages.debian.org/search?keywords=${q}`],
    fedora: ['Fedora’s own list', (q) => `https://packages.fedoraproject.org/search?query=${q}`],
    arch: ['Arch’s own list', (q) => `https://archlinux.org/packages/?q=${q}`],
    suse: ['Flathub', (q) => `https://flathub.org/apps/search?q=${q}`],
  };

  // The Linux system and version a file name mentions, such as "ubuntu-24.04", "Ubuntu2404", "deb12" or "bookworm".
  const CODENAMES = { focal: 'Ubuntu 20.04', jammy: 'Ubuntu 22.04', noble: 'Ubuntu 24.04', buster: 'Debian 10', bullseye: 'Debian 11', bookworm: 'Debian 12', trixie: 'Debian 13',
    lunar: 'Ubuntu 23.04', mantic: 'Ubuntu 23.10', oracular: 'Ubuntu 24.10', plucky: 'Ubuntu 25.04', questing: 'Ubuntu 25.10', resolute: 'Ubuntu 26.04', stonking: 'Ubuntu 26.10' };
  function distroOf(fileName) {
    const name = fileName.toLowerCase();
    const numbered = name.match(/(ubuntu|debian|fedora|(?<=[-_.])deb)[-_. ]?v?(\d{2})(?!\d{3})(?:[._]?(\d{2}))?(?!\d)/);
    const code = name.match(new RegExp(`(?:^|[-_.~+])(${Object.keys(CODENAMES).join('|')})(?:[-_.~+]|$)`));
    const bare = name.match(/ubuntu|debian|fedora/);
    let [system, version = ''] = code ? CODENAMES[code[1]].split(' ') : numbered ? [numbered[1].replace(/^deb$/, 'debian'), numbered[2]] : bare ? [bare[0]] : [];
    if (!system) return null;
    system = system[0].toUpperCase() + system.slice(1);
    if (!code && numbered && system === 'Ubuntu') version = `${numbered[2]}.${numbered[3] || '04'}`;
    return { id: system.toLowerCase(), version, made: `${system} ${version}`.trim() };
  }

  const everyone = (tier) => Object.fromEntries(DISTROS.map((d) => [d.id, tier]));

  function linux(name) {
    const named = distroOf(name);
    if (/\.deb$/.test(name)) {
      if (named && named.version && named.id !== 'fedora') {
        const { made } = named, base = BASES[made];
        const isUbuntu = named.id === 'ubuntu';
        return {
          made: isUbuntu ? [made, FLAVOURS(named.version)] : [made], should: base ? base.family : [],
          maybe: isUbuntu ? ['Newer Ubuntu versions', 'Debian'] : ['Newer Debian versions', 'Ubuntu and Linux Mint'], no: ['Arch', 'Fedora', 'openSUSE'],
          distros: { [named.id]: 'made', mint: isUbuntu && base ? 'should' : 'maybe', [isUbuntu ? 'debian' : 'ubuntu']: 'maybe' },
          exact: { [named.id]: made, ...(base && base.mint && { mint: `Linux Mint ${base.mint}` }) },
        };
      }
      return { made: [], should: ['Ubuntu', 'Debian', 'Linux Mint', 'Zorin OS', 'Pop!_OS', 'elementary OS'], maybe: ['Older versions of those'], no: ['Arch', 'Fedora', 'openSUSE'],
        distros: { ubuntu: 'should', debian: 'should', mint: 'should' } };
    }
    if (/\.rpm$/.test(name)) {
      if (/[-_.](azl|cm)\d*[-_.]/.test(name)) return { made: ['Azure Linux'], should: [], maybe: [], no: ['Most other Linux systems'], distros: {} };
      if (/suse/.test(name)) return { made: ['openSUSE'], should: [], maybe: ['Fedora'], no: ['Ubuntu', 'Debian', 'Linux Mint', 'Arch'], distros: { suse: 'made', fedora: 'maybe' } };
      return { made: [], should: ['Fedora', 'Nobara'], maybe: ['openSUSE', 'Red Hat, Rocky and AlmaLinux'], no: ['Ubuntu', 'Debian', 'Linux Mint', 'Arch'], distros: { fedora: 'should', suse: 'maybe' } };
    }
    if (/\.pkg\.tar\.\w+$/.test(name)) return { made: ['Arch'], should: ARCH, maybe: [], no: ['Ubuntu', 'Debian', 'Linux Mint', 'Fedora', 'openSUSE'], distros: { arch: 'made' } };
    if (/\.appimage$/.test(name)) return { made: [], should: ['Ubuntu', 'Linux Mint', 'Debian', 'Fedora', 'Arch', 'openSUSE'], maybe: ['Older versions of those'], no: ['Alpine'], tip: 'If it won’t open, your system may need the small add-on called FUSE.', distros: everyone('should') };
    if (/\.flatpak$/.test(name)) return { made: ['Any Linux with Flatpak set up'], should: [], maybe: [], no: [], distros: everyone('should') };
    if (/\.snap$/.test(name)) return { made: ['Ubuntu'], should: [], maybe: ['Any Linux with Snap set up'], no: [], tip: 'Linux Mint blocks Snap until you allow it.', distros: { ...everyone('maybe'), ubuntu: 'made' } };
    if (/musl/.test(name)) return { made: ['Alpine'], should: [], maybe: ['Ubuntu, Mint, Debian, Fedora, Arch and most others'], no: [], distros: everyone('maybe') };
    if (named && named.version) return { made: [named.made], should: [], maybe: ['Other Linux systems of about the same age'], no: [], distros: { ...everyone('maybe'), [named.id]: 'made' } };
    return { made: [], should: [], maybe: ['Ubuntu, Mint, Debian, Fedora, Arch and most others'], no: ['Alpine'], distros: everyone('maybe') };
  }

  const WINDOWS = {
    x64: { made: [], should: ['Windows 11', 'Windows 10 (64-bit)'], maybe: ['Windows 11 on ARM, a bit slower'], no: ['32-bit Windows', 'Windows 10 on ARM'] },
    arm64: { made: [], should: ['Windows 11 on ARM'], maybe: ['Windows 10 on ARM'], no: ['Normal Intel and AMD PCs'] },
    x86: { made: [], should: ['Windows 10, 32-bit and 64-bit', 'Windows 11'], maybe: ['Windows on ARM', 'Windows 7 and 8'], no: [] },
  };
  const MAC = {
    arm64: { made: [], should: ['Macs with an Apple chip (M1 or later)'], maybe: [], no: ['Intel Macs'] },
    x64: { made: [], should: ['Intel Macs'], maybe: ['Apple-chip Macs up to macOS 27, using Apple’s Rosetta'], no: [] },
    any: { made: [], should: ['Apple-chip Macs', 'Intel Macs'], maybe: [], no: [] },
    none: { made: [], should: [], maybe: ['Apple-chip Macs', 'Intel Macs'], no: [] },
  };
  const ANDROID = {
    arm64: { made: [], should: ['Most phones and tablets from the last several years'], maybe: ['ARM Chromebooks that run Android apps'], no: ['Old 32-bit phones'] },
    arm32: { made: [], should: ['Older 32-bit phones'], maybe: ['Newer phones'], no: ['Phones that only run 64-bit apps'] },
    any: { made: [], should: ['Most Android phones and tablets'], maybe: ['Chromebooks that run Android apps'], no: [] },
    x64: { made: [], should: ['Intel tablets', 'Android emulators'], maybe: ['Intel Chromebooks that run Android apps'], no: ['Normal phones'] },
    x86: { made: [], should: ['Old Intel tablets', 'Android emulators'], maybe: [], no: ['Normal phones'] },
  };
  const VIRTUAL = { ova: ['VirtualBox', 'VMware'], vdi: ['VirtualBox'], vmdk: ['VMware', 'VirtualBox'], vhd: ['Hyper-V'], vhdx: ['Hyper-V'], qcow2: ['Proxmox', 'QEMU and virt-manager', 'UTM on a Mac'] };

  // "os" is the menu choice, which can be "chromebook" for a Linux file.
  function worksOn(file, os = file.os) {
    const name = file.name.toLowerCase(), chip = file.kind.id.split('-')[0];
    if (os === 'chromebook') {
      const madeFor = distroOf(name), madeForUbuntu = Boolean(madeFor && madeFor.id === 'ubuntu');
      return { made: [], should: madeForUbuntu ? [] : ['Chromebooks with Linux turned on'], maybe: madeForUbuntu ? ['Chromebooks with Linux turned on'] : [], no: ['Chromebooks where Linux is blocked'] };
    }
    if (os === 'linux') return linux(name);
    if (os === 'windows') return WINDOWS[chip] || null;
    if (os === 'mac') return MAC[chip] || null;
    if (os === 'android') return ANDROID[chip] || null;
    if (chip === 'pi') return { made: [file.kind.label], should: [], maybe: [], no: ['Other Raspberry Pi models'] };
    const disk = name.match(/\.(qcow2|vdi|vmdk|vhdx?|ova)(\.\w+)?$/);
    if (disk) return { made: [], should: VIRTUAL[disk[1]], maybe: [], no: [] };
    return null;
  }

  // A system's own file type beats one that merely runs there.
  const NATIVE = { ubuntu: /\.deb$/, mint: /\.deb$/, debian: /\.deb$/, fedora: /\.rpm$/, suse: /\.rpm$/, arch: /\.pkg\.tar\./ };

  // For each well-known Linux system, the best file in this release, or where else to look.
  function linuxGuide(files, chip, repo) {
    const order = ['made', 'should', 'maybe'];
    const usable = files.filter((f) => f.os === 'linux' && f.kind.id.split('-')[0] === chip).map((file) => ({ file, on: linux(file.name.toLowerCase()) }));
    const query = encodeURIComponent(repo.split('/')[1].toLowerCase());
    return DISTROS.map(({ id, label }) => {
      const fits = usable.filter((u) => u.on.distros[id]).sort((a, b) => order.indexOf(a.on.distros[id]) - order.indexOf(b.on.distros[id]) || NATIVE[id].test(b.file.name) - NATIVE[id].test(a.file.name) || a.file.rank - b.file.rank);
      const best = fits[0], tier = best && best.on.distros[id];
      // Files for different versions of the same system all count, such as Ubuntu 24.04 and 26.04.
      const exact = [...new Set(fits.filter((u) => u.on.distros[id] === tier && u.on.exact && u.on.exact[id]).map((u) => u.on.exact[id]))];
      const [place, address] = LOOKUPS[id];
      return { id, label, tier: tier || 'no', file: best ? best.file : null, exact, ...(tier !== 'made' && tier !== 'should' || exact.length ? { lookup: { place, url: address(query) } } : {}) };
    });
  }

  const mintFor = (made) => (BASES[made] && BASES[made].mint ? ` or Mint ${BASES[made].mint}` : '');

  globalThis.Works = { worksOn, linuxGuide, mintFor, distroOf };
})();
