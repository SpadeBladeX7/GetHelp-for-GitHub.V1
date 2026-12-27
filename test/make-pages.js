// Builds pages.js: saved copies of fifteen real GitHub projects, used by the test page and the checks.
// File names, sizes and download counts were copied from GitHub's API on the "saved" date of each project.
// Usage: node make-pages.js <folder with readmes and change logs>
const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');

const files = (repo, tag, table) => table.trim().split(/\s*\n\s*/).map((line) => {
  const [name, size, downloads, checksum] = line.split('|');
  return { name, size: +size, downloads: +downloads, checksum: checksum === 'Y', url: `https://github.com/${repo}/releases/download/${tag}/${name}` };
});
const release = (repo, tag, date, body, table, name = tag) => ({
  tag, name, date, prerelease: /b\d/.test(tag), body, url: `https://github.com/${repo}/releases/tag/${tag}`, assets: files(repo, tag, table),
});
const issues = (repo, table) => table.trim().split(/\s*\n\s*/).map((line) => {
  const [number, title, comments, labels] = line.split('|');
  return { url: `https://github.com/${repo}/issues/${number}`, title, comments: +comments, labels: labels ? labels.split(',') : [] };
});
const guides = (repo, branch, names) => names.split(' ').map((name) => ({ name, url: `https://github.com/${repo}/blob/${branch}/${name}` }));
const between = (text, start, end) => { const from = text.indexOf(start); return text.slice(from + start.length, text.indexOf(end, from + start.length)); };

const rufusLog = read('rufus.log'), sendLog = read('localsend.log'), thonnyLog = read('thonny.log'), dlpLog = read('ytdlp.log');
const rufusNotes = (v) => between(rufusLog, `o Version ${v} (`, '\no Version').replace(/^.*\n/, '').replace(/^ {4}(?=\S)/gm, '* ').replace(/^ {6}- /gm, '  * ');
const sendNotes = (v) => between(sendLog, `## ${v} (`, '\n## ').replace(/^.*\n/, '');
const thonnyNotes = (v) => between(thonnyLog, `\n${v} (`, '\n\n\n').replace(/^.*\n=+\n/, '').replace(/^(.+)\n-{3,}$/gm, '## $1').split(/\n\d+\.\d+\.\d+\w* \(/)[0];
const dlpNotes = (v) => between(dlpLog, `### ${v}\n`, '\n### ');

const OBS = 'obsproject/obs-studio', RUFUS = 'pbatard/rufus', SEND = 'localsend/localsend', THONNY = 'thonny/thonny', DLP = 'yt-dlp/yt-dlp', PICO = 'raspberrypi/pico-examples';

const pages = [
  {
    saved: '2026-11-26', repo: OBS, description: 'OBS Studio - Free and open source software for live streaming and screen recording', stars: 80955, updated: '2026-12-14T21:06:37Z',
    readme: read('obs.txt'),
    releases: [
      release(OBS, '33.0.3', '2026-11-22T02:06:35Z', `- Fixed a crash on Windows in 33.0.2 with certain older CPUs [R1CH/Warchamp7]
* Fixed macOS Screen Capture not working on Intel-based systems [jcm93]
* Fixed Hybrid MP4 not splitting by time [Johnsoac671]
* Fixed frequent audio dropouts on Decklink output [CyBeRoni]
* Fixed a potential crash when right-clicking a spinbox in certain places [Warchamp7]
* Fixed a crash during shutdown when a native device dialog is still open [prgmitchell]
* Fixed YouTube AutoStop being mistakenly set to the AutoStart value [fcolona]
* Fixed a crash when source properties change while a subdialog such as Font selection is open [prgmitchell]`, `
        OBS-Studio-33.0.3-macOS-Apple-dSYMs.tar.xz|39300540|620|Y
        OBS-Studio-33.0.3-macOS-Apple.dmg|209590030|13972|Y
        OBS-Studio-33.0.3-macOS-Intel-dSYMs.tar.xz|39998308|552|Y
        OBS-Studio-33.0.3-macOS-Intel.dmg|221815078|2836|Y
        OBS-Studio-33.0.3-Sources.tar.gz|16727001|1233|Y
        OBS-Studio-33.0.3-Ubuntu-26.04-x86_64-dbsym.ddeb|382256580|655|Y
        OBS-Studio-33.0.3-Ubuntu-26.04-x86_64.deb|159285850|991|Y
        OBS-Studio-33.0.3-Windows-arm64-PDBs.zip|59936488|486|Y
        OBS-Studio-33.0.3-Windows-arm64.zip|210119591|995|Y
        OBS-Studio-33.0.3-Windows-x64-Installer.exe|193809816|137935|Y
        OBS-Studio-33.0.3-Windows-x64-PDBs.zip|64725662|239|Y
        OBS-Studio-33.0.3-Windows-x64.zip|235774237|10966|Y`),
      release(OBS, '32.2.2', '2026-08-14T22:43:31Z', `* Fixed an issue where plugins might not load properly on the first start after updating OBS on Windows [notr1ch]
* Blocked OBS Studio from running on macOS 12 [RytoEX]
* Fixed game capture failing after updating OBS if the previous hook was still in use [notr1ch]
* Replaced add source dropdown with new dialog [Warchamp7]
* Added copy paste functions to frontend API [exeldro]
* Added filter to compose SDR into HDR [jpark37]
* Added delete as a hotkey to delete sources on macOS [PatTheMav]
* Added dynamic bitrate support to multitrack video [lexano-ivs]`, `
        OBS-Studio-32.2.2-macOS-Apple-dSYMs.tar.xz|38569688|4571|Y
        OBS-Studio-32.2.2-macOS-Apple.dmg|187703709|50388|Y
        OBS-Studio-32.2.2-macOS-Intel-dSYMs.tar.xz|39260752|1956|Y
        OBS-Studio-32.2.2-macOS-Intel.dmg|198863134|22017|Y
        OBS-Studio-32.2.2-Sources.tar.gz|16660601|9322|Y
        OBS-Studio-32.2.2-Ubuntu-24.04-x86_64-dbsym.ddeb|452157426|3119|Y
        OBS-Studio-32.2.2-Ubuntu-24.04-x86_64.deb|134324516|9573|Y
        OBS-Studio-32.2.2-Ubuntu-26.04-x86_64-dbsym.ddeb|455678022|3198|Y
        OBS-Studio-32.2.2-Ubuntu-26.04-x86_64.deb|134438766|3813|Y
        OBS-Studio-32.2.2-Windows-arm64-PDBs.zip|57317650|7016|Y
        OBS-Studio-32.2.2-Windows-arm64.zip|167128219|7829|Y
        OBS-Studio-32.2.2-Windows-x64-Installer.exe|159809104|592677|Y
        OBS-Studio-32.2.2-Windows-x64-PDBs.zip|64011684|1681|Y
        OBS-Studio-32.2.2-Windows-x64.zip|187851583|65690|Y`),
    ],
    problems: issues(OBS, `
      4191|Preview Stutter that appears in Streams/Recordings|184|platform/windows
      4600|Random short audio dropouts when recording or streaming|101|
      4531|Audio Monitoring Buffer Buildup / Offsync|60|platform/windows
      3929|v4l2 Virtual camera - Loopback device conflicts (Including droidcam)|50|platform/linux,issue/confirmed
      8181|Unable to select primary monitor, despite OBS claiming it is available|46|`),
    guides: guides(OBS, 'master', 'CONTRIBUTING.md COPYING INSTALL README.rst SECURITY.md'),
  },
  {
    saved: '2026-11-07', repo: SEND, description: 'An open-source cross-platform alternative to AirDrop', stars: 97400, updated: '2026-12-25T21:56:43+01:00',
    readme: read('localsend.txt'),
    releases: [
      release(SEND, 'v1.18.2', '2026-08-21T14:02:01Z', sendNotes('1.18.2'), `
        LocalSend-1.18.2-android-arm32v7.apk|39333444|24918|Y
        LocalSend-1.18.2-android-arm64v8.apk|46558706|219921|Y
        LocalSend-1.18.2-android-google-play.apk|128293112|23609|Y
        LocalSend-1.18.2-android-x64.apk|48939435|9925|Y
        LocalSend-1.18.2-linux-arm-64.deb|24662482|8050|Y
        LocalSend-1.18.2-linux-arm-64.tar.gz|32354331|3353|Y
        LocalSend-1.18.2-linux-x86-64.AppImage|66471104|32101|Y
        LocalSend-1.18.2-linux-x86-64.deb|24665458|112754|Y
        LocalSend-1.18.2-linux-x86-64.tar.gz|32011656|20361|Y
        LocalSend-1.18.2-windows-arm-64.zip|24414965|8990|Y
        LocalSend-1.18.2-windows-x86-64-unsigned.exe|18960550|173652|Y
        LocalSend-1.18.2-windows-x86-64.exe|19901144|954949|Y
        LocalSend-1.18.2-windows-x86-64.zip|26113764|176833|Y
        LocalSend-1.18.2.dmg|52700247|726019|Y
        LocalSend-CLI-1.18.2-linux-arm-64.tar.gz|4639269|1538|Y
        LocalSend-CLI-1.18.2-linux-x86-64.tar.gz|4762297|3706|Y
        LocalSend-CLI-1.18.2-macos-arm-64.tar.gz|4105018|2402|Y
        LocalSend-CLI-1.18.2-macos-x86-64.tar.gz|4397211|1620|Y
        LocalSend-CLI-1.18.2-windows-arm-64.exe|8355328|1778|Y
        LocalSend-CLI-1.18.2-windows-x86-64.exe|9725952|7771|Y`),
      release(SEND, 'v1.18.1', '2026-08-12T13:11:17Z', sendNotes('1.18.1'), `
        LocalSend-1.18.1-android-arm32v7.apk|39208952|4503|Y
        LocalSend-1.18.1-android-arm64v8.apk|46467598|24685|Y
        LocalSend-1.18.1-android-google-play.apk|127903992|5714|Y
        LocalSend-1.18.1-android-x64.apk|48831807|2785|Y`),
      release(SEND, 'v1.18.0', '2026-08-10T22:04:13Z', sendNotes('1.18.0'), `
        LocalSend-1.18.0-android-arm32v7.apk|39033432|2025|Y
        LocalSend-1.18.0-android-arm64v8.apk|46271582|12025|Y
        LocalSend-1.18.0-android-google-play.apk|127375608|2471|Y
        LocalSend-1.18.0-android-x64.apk|48636871|1433|Y
        LocalSend-1.18.0-linux-arm-64.deb|24545108|2571|Y
        LocalSend-1.18.0-linux-arm-64.tar.gz|32261100|553|Y
        LocalSend-1.18.0-linux-x86-64.AppImage|66397376|4580|Y
        LocalSend-1.18.0-linux-x86-64.deb|24582872|36085|Y
        LocalSend-1.18.0-linux-x86-64.tar.gz|31908325|2548|Y
        LocalSend-1.18.0-windows-arm-64.zip|24305037|60|Y
        LocalSend-1.18.0-windows-x86-64.exe|19828216|679|Y
        LocalSend-1.18.0-windows-x86-64.zip|25980657|2407|Y
        LocalSend-1.18.0.dmg|52491458|126414|Y
        LocalSend-1.18.1-android-arm32v7.apk|39208952|227|Y
        LocalSend-1.18.1-android-arm64v8.apk|46467598|17226|Y
        LocalSend-1.18.1-android-google-play.apk|127903992|622|Y
        LocalSend-1.18.1-android-x64.apk|48831807|331|Y
        LocalSend-1.18.2-no-proxy.dmg|52605704|274|Y
        LocalSend-CLI-1.18.0-linux-arm-64.tar.gz|4629372|327|Y
        LocalSend-CLI-1.18.0-linux-x86-64.tar.gz|4768899|517|Y
        LocalSend-CLI-1.18.0-macos-arm-64.tar.gz|4092992|428|Y
        LocalSend-CLI-1.18.0-macos-x86-64.tar.gz|4404212|298|Y
        LocalSend-CLI-1.18.0-windows-arm-64.exe|8359648|147|Y
        LocalSend-CLI-1.18.0-windows-x86-64.exe|9733856|351|Y`),
      release(SEND, 'v1.17.0', '2025-02-20T01:23:55Z', sendNotes('1.17.0'), `
        LocalSend-1.17.0-android-arm32v7.apk|17127455|134759|N
        LocalSend-1.17.0-android-arm64v8.apk|17491108|531594|N
        LocalSend-1.17.0-android-google-play.apk|42929474|70594|N
        LocalSend-1.17.0-android-x64.apk|17729207|68028|N
        LocalSend-1.17.0-linux-arm-64.deb|10841168|39061|N
        LocalSend-1.17.0-linux-arm-64.tar.gz|15880907|24296|N
        LocalSend-1.17.0-linux-x86-64.AppImage|49558720|118520|N
        LocalSend-1.17.0-linux-x86-64.deb|11709940|392315|N
        LocalSend-1.17.0-linux-x86-64.tar.gz|16337945|65544|N
        LocalSend-1.17.0-windows-x86-64.exe|14895464|4961608|N
        LocalSend-1.17.0-windows-x86-64.zip|18766124|766683|N
        LocalSend-1.17.0.dmg|32493186|972924|N`),
    ],
    problems: issues(SEND, `
      125|Socket Exception (Forbidden access)|59|bug
      345|Roadmap|34|
      850|Feature request: Bluetooth Discovery|27|enhancement,networking
      300|UI Redesign|27|enhancement
      1575|Main window not appearing|23|bug,windows
      1598|Bug report: Cannot discover other devices on VPN|23|
      2746|bug: SocketException: Failed to create server socket (port 53317)|23|bug
      527|Cannot discover other devices|23|bug,networking
      1591|Bug report: [500] Could not save file|22|bug,android`),
    guides: guides(SEND, 'main', 'AGENTS.md CHANGELOG.md CONTRIBUTING.md LICENSE README.md'),
  },
  {
    saved: '2026-12-15', repo: THONNY, description: 'Python IDE for beginners', stars: 4007, updated: '2026-12-11T11:21:39+02:00',
    readme: read('thonny.txt'),
    releases: [
      release(THONNY, 'v5.0.1', '2026-10-28T21:47:28Z', thonnyNotes('5.0.1'), `
        thonny-5.0.1-arm64.exe|29288584|39890|Y
        thonny-5.0.1-arm64.pkg|54269969|37330|Y
        thonny-5.0.1-windows-portable-x64.zip|46225570|34156|Y
        thonny-5.0.1-x64.exe|31109656|266109|Y
        thonny-5.0.1-x64.pkg|54619003|25073|Y
        thonny-5.0.1.bash|4604|2510|Y`),
      release(THONNY, 'v5.0.0', '2026-04-25T15:26:12Z', thonnyNotes('5.0.0'), `
        thonny-5.0.0-arm64.exe|23981584|96249|Y
        thonny-5.0.0-arm64.pkg|49058248|111183|Y
        thonny-5.0.0-windows-portable-x64.zip|37328460|103530|Y
        thonny-5.0.0-x64.exe|25356424|752113|Y
        thonny-5.0.0-x64.pkg|49115727|81800|Y
        thonny-5.0.0.bash|3765|4790|Y`),
      release(THONNY, 'v5.0.0b1', '2026-04-11T20:20:44Z', thonnyLog.slice(thonnyLog.indexOf('5.0.0b1 ('), thonnyLog.indexOf('4.1.7 (')).replace(/^.*\n=+\n/, '').replace(/^(.+)\n-{3,}$/gm, '## $1'), `
        thonny-5.0.0-b1-arm64.exe|23939595|848|Y
        thonny-5.0.0-b1-arm64.pkg|49058211|240|Y
        thonny-5.0.0-b1-windows-portable-x64.zip|38931636|450|Y
        thonny-5.0.0-b1-x64.exe|25198651|835|Y
        thonny-5.0.0-b1-x86_64.pkg|49116383|158|Y
        thonny-5.0.0-b1.bash|3768|112|Y`),
      release(THONNY, 'v4.1.7', '2024-12-16T18:36:15Z', thonnyLog.slice(thonnyLog.indexOf('4.1.7 ('), thonnyLog.indexOf('4.1.6 (')).replace(/^.*\n=+\n/, ''), `
        thonny-4.1.7-windows-portable.zip|34657325|427979|N
        thonny-4.1.7-x86_64.tar.gz|43437825|75760|N
        thonny-4.1.7.bash|4380|18915|N
        thonny-4.1.7.exe|23475936|1816229|N
        thonny-4.1.7.pkg|45080812|392719|N
        thonny-py38-4.1.7-windows-portable.zip|27496945|70285|N
        thonny-py38-4.1.7.exe|18403264|150709|N
        thonny-xxl-4.1.7.exe|80497424|20535|N`),
    ],
    problems: issues(THONNY, `
      2608|Thonny not compatible with new computer?|29|macOS
      1113|Menu bar, assistant, etc font super small|23|linux,tk
      1090|Request: Collapse functions|22|editor
      1115|Pillow install doesn't work with Mac OS Mojave|22|macOS
      636|Allow running part of the editor content|19|editor,shell,launch configuration
      871|Thonny manage packages not working on Mac - no error messages given|19|macOS,tk
      481|Unable to use debugger to step through code in imported functions|18|bug,editor
      401|Show images in the shell|17|shell
      1581|Cannot Stop/Reset if main.py is saved in ESP32 on thonny 3.3.3|17|MicroPython`),
    guides: guides(THONNY, 'master', 'AGENTS.md CHANGELOG.rst CONTRIBUTING.rst CREDITS.rst LICENSE.txt README.rst'),
  },
  {
    saved: '2026-12-02', repo: RUFUS, description: 'The Reliable USB Formatting Utility', stars: 38832, updated: '2026-12-17T12:07:18Z',
    readme: read('rufus.txt'),
    releases: [['4.16', '2026-11-17T13:02:46Z', `
        rufus-4.16.exe|1985016|1229242|Y
        rufus-4.16.exe.sig|256|163079|Y
        rufus-4.16p.exe|1985016|438857|Y
        rufus-4.16_arm64.exe|5490168|56951|Y
        rufus-4.16_arm64.exe.sig|256|1166|Y
        rufus-4.16_x86.exe|1929720|92371|Y
        rufus-4.16_x86.exe.sig|256|1090|Y`], ['4.15', '2026-06-30T11:28:34Z', `
        rufus-4.15.exe|1989992|9742600|Y
        rufus-4.15.exe.sig|256|820539|Y
        rufus-4.15p.exe|1989992|3743167|Y
        rufus-4.15_arm64.exe|5491048|581988|Y
        rufus-4.15_arm64.exe.sig|256|5595|Y
        rufus-4.15_x86.exe|1933672|816687|Y
        rufus-4.15_x86.exe.sig|256|5792|Y`], ['4.14', '2026-04-30T11:32:43Z', `
        rufus-4.14.exe|2002280|4012031|Y
        rufus-4.14.exe.sig|256|392682|Y
        rufus-4.14p.exe|2002280|1592354|Y
        rufus-4.14_arm64.exe|5353832|260857|Y
        rufus-4.14_arm64.exe.sig|256|3083|Y
        rufus-4.14_x86.exe|1950568|393766|Y
        rufus-4.14_x86.exe.sig|256|3225|Y`], ['4.13', '2026-02-17T21:05:01Z', `
        rufus-4.13.exe|1946984|3744480|Y
        rufus-4.13.exe.sig|256|352239|Y
        rufus-4.13p.exe|1946984|1533935|Y
        rufus-4.13_arm64.exe|5134184|265507|Y
        rufus-4.13_arm64.exe.sig|256|2495|Y
        rufus-4.13_x86.exe|1895784|386650|Y
        rufus-4.13_x86.exe.sig|256|2890|Y`]].map(([v, date, table]) => release(RUFUS, `v${v}`, date, rufusNotes(v), table)),
    problems: issues(RUFUS, `
      2244|Warn if media is no longer bootable through Secure Boot, due to the revocation of Microsoft's PCA2011 certificate|201|deferred
      111|Command line arguments|72|enhancement,deferred
      1778|[0xC0030002] The system cannot find the file specified.|8|deferred
      3088|Rufus 4.16 - Unable to create file: [0x00000050] The file exists.|7|
      3003|"Enable runtime UEFI media validation" checkbox breaks Ubuntu 26.04 installer|6|deferred
      2877|Feature request: "Disable BitLocker automatic device encryption" for Windows-to-Go installations|6|deferred
      1688|Feature request: Add button mnemonics|4|deferred
      322|Support custom file operations during ISO extraction|4|enhancement,deferred
      3094|Safety / Dev Drive fallback (#2873 / #2486): Broken Dev Drive VHD appears and auto-selects first on Win 11 Build 26300|1|
      3113|Cluster size regression introduced in 4.15|1|`),
    guides: guides(RUFUS, 'master', 'ChangeLog.txt LICENSE.txt README.md SECURITY.md'),
  },
  {
    saved: '2026-11-04', repo: DLP, description: 'A feature-rich command-line audio/video downloader', stars: 199413, updated: '2026-12-26T23:39:34Z',
    readme: read('ytdlp.txt').slice(0, 8000),
    releases: [
      release(DLP, '2026.10.26', '2026-10-26T22:25:26Z', dlpNotes('2026.10.26'), `
        SHA2-256SUMS|1595|497684|Y
        SHA2-256SUMS.sig|566|57850|Y
        SHA2-512SUMS|2811|871|Y
        SHA2-512SUMS.sig|566|590|Y
        yt-dlp|3073072|996760|Y
        yt-dlp.exe|23575744|695747|Y
        yt-dlp.tar.gz|6019106|5647|Y
        yt-dlp_arm64.exe|22809590|4120|Y
        yt-dlp_linux|41166968|161132|Y
        yt-dlp_linux.zip|41236547|6441|Y
        yt-dlp_linux_aarch64|40789792|12096|Y
        yt-dlp_linux_aarch64.zip|40835009|1804|Y
        yt-dlp_linux_armv7l.zip|39362808|1191|Y
        yt-dlp_macos|37466304|87628|Y
        yt-dlp_macos.zip|54165284|39344|Y
        yt-dlp_musllinux|41225600|6805|Y
        yt-dlp_musllinux.zip|41367877|1218|Y
        yt-dlp_musllinux_aarch64|40524824|1009|Y
        yt-dlp_musllinux_aarch64.zip|40628181|1065|Y
        yt-dlp_win.zip|23885596|29253|Y
        yt-dlp_win_arm64.zip|23179217|1618|Y
        yt-dlp_win_x86.zip|18729496|3137|Y
        yt-dlp_x86.exe|18618344|58233|Y
        _update_spec|2777|358273|Y`),
      release(DLP, '2026.10.21', '2026-10-21T21:54:37Z', dlpNotes('2026.10.21'), `
        SHA2-256SUMS|1595|308228|Y
        SHA2-256SUMS.sig|566|30959|Y
        SHA2-512SUMS|2811|555|Y
        SHA2-512SUMS.sig|566|423|Y
        yt-dlp|3074818|624792|Y
        yt-dlp.exe|17880111|454295|Y
        yt-dlp.tar.gz|6028705|4746|Y
        yt-dlp_arm64.exe|21695356|2753|Y
        yt-dlp_linux|40569080|100923|Y
        yt-dlp_linux.zip|40639382|4428|Y
        yt-dlp_linux_aarch64|40281264|8844|Y
        yt-dlp_linux_aarch64.zip|40328850|1015|Y
        yt-dlp_linux_armv7l.zip|38772464|856|Y
        yt-dlp_macos|37180736|52592|Y
        yt-dlp_macos.zip|53879210|25890|Y
        yt-dlp_musllinux|40659256|5133|Y
        yt-dlp_musllinux.zip|40802017|653|Y
        yt-dlp_musllinux_aarch64|39923576|490|Y
        yt-dlp_musllinux_aarch64.zip|40028067|606|Y
        yt-dlp_win.zip|18127019|20296|Y
        yt-dlp_win_arm64.zip|22022171|1160|Y
        yt-dlp_win_x86.zip|13303550|2119|Y
        yt-dlp_x86.exe|13230782|43889|Y
        _update_spec|2191|205526|Y`),
    ],
    problems: issues(DLP, `
      6539|CeskaTelevize broken|173|site-bug
      16529|[SBS] Unable to download SMIL file: HTTP Error 410: Gone|134|geo-blocked,site-bug
      13831|[YouTube] Unable to download video subtitles: HTTP Error 429: Too Many Requests|110|site-bug,site:youtube
      7271|\`--cookies-from-browser\` "Permission denied" errors when Chrome/chromium-based browser is open in Windows|105|bug,external-issue,core:cookies
      4311|[facebook] "No video found" (fka "Cannot parse data")|104|site-bug,can-share-account,regression,impersonation,site:facebook`),
    guides: guides(DLP, 'master', 'CONTRIBUTING.md Changelog.md LICENSE Maintainers.md README.md SECURITY.md supportedsites.md'),
  },
  {
    saved: '2026-12-26', repo: PICO, description: null, stars: 3998, updated: '2026-11-18T16:35:24Z', readme: read('pico.txt').slice(0, 8000), releases: [], problems: null,
    guides: guides(PICO, 'master', 'CONTRIBUTING.md LICENSE.TXT README.md'),
  },
].map((p) => ({ archived: false, copyOf: null, ...p }));

// Nine messier projects. Lists are "file|size|downloads"; problems and guides weren't saved for these.
const messy = require('./messy.js');
for (const m of messy) {
  const tables = m.releases.map(([tag, date, prerelease, body, table]) => ({
    tag, name: tag, date, prerelease, body: body === 'CHANGELOG' ? read('ripgrep.log').split(/^(?=\d+\.\d+\.\d+ \()/m).find((part) => part.startsWith(`${tag} (`)).replace(/^.*\n=+\n/, '') : body,
    url: `https://github.com/${m.repo}/releases/tag/${tag}`, assets: files(m.repo, tag, table.trim().replace(/$/gm, '|Y')),
  }));
  pages.push({ archived: false, copyOf: null, saved: m.saved, repo: m.repo, description: m.description, stars: m.stars, updated: m.updated, readme: read(m.readme).slice(0, 12000), releases: tables, problems: null, guides: null });
}

fs.writeFileSync(path.join(__dirname, 'pages.js'), `// Made by make-pages.js. Saved copies of real projects.\nglobalThis.SAVED_PAGES = ${JSON.stringify(pages, null, 1)};\n`);
