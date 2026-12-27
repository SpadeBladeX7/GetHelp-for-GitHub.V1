// The right first choice for each project on live GitHub, written by hand from the real file names. In the kind of computer, "_" stands for a space.
// Patterns leave out version numbers, so they stay true when a new version comes out.
// Each line: project, system, kind of computer, pattern for the file a person should be led to.
const ANSWERS = String.raw`
obsproject/obs-studio windows x64 ^OBS-Studio-[\d.]+-Windows-x64-Installer\.exe$
obsproject/obs-studio windows arm64 -Windows-arm64
obsproject/obs-studio mac arm64 -macOS-Apple\.dmg$
obsproject/obs-studio mac x64 -macOS-Intel\.dmg$
localsend/localsend windows x64 ^LocalSend-[\d.]+-windows-x86-64\.exe$
localsend/localsend windows arm64 ^LocalSend-[\d.]+-windows-arm-64\.(exe|zip)$
localsend/localsend mac arm64 ^LocalSend-[\d.]+\.dmg$
localsend/localsend linux x64 ^LocalSend-[\d.]+-linux-x86-64\.deb$
localsend/localsend chromebook arm64 ^LocalSend-[\d.]+-linux-arm-64\.deb$
localsend/localsend android arm64 -android-arm64v8\.apk$
thonny/thonny windows x64 ^thonny-[\d.]+(-x64)?\.exe$
thonny/thonny mac arm64 ^thonny-[\d.]+-arm64\.pkg$
pbatard/rufus windows x64 ^rufus-[\d.]+\.exe$
pbatard/rufus windows arm64 ^rufus-[\d.]+_arm64\.exe$
yt-dlp/yt-dlp windows x64 ^yt-dlp\.exe$
yt-dlp/yt-dlp windows arm64 ^yt-dlp_arm64\.exe$
yt-dlp/yt-dlp linux x64 ^yt-dlp_linux$
yt-dlp/yt-dlp linux arm64 ^yt-dlp_linux_aarch64$
godotengine/godot windows x64 ^Godot_v[\d.]+-stable_win64\.exe\.zip$
godotengine/godot linux arm64 ^Godot_v[\d.]+-stable_linux\.arm64\.zip$
godotengine/godot android any _android_editor\.apk$
BtbN/FFmpeg-Builds windows x64 ^ffmpeg-n[\d.]+.*-win64-gpl-[\d.]+\.zip$
BtbN/FFmpeg-Builds windows arm64 ^ffmpeg-n[\d.]+.*-winarm64-gpl-[\d.]+\.zip$
BtbN/FFmpeg-Builds linux x64 ^ffmpeg-n[\d.]+.*-linux64-gpl-[\d.]+\.tar\.xz$
rustdesk/rustdesk windows x64 ^rustdesk-[\d.]+-x86_64\.msi$
rustdesk/rustdesk mac arm64 ^rustdesk-[\d.]+-aarch64\.dmg$
rustdesk/rustdesk linux x64 ^rustdesk-[\d.]+-x86_64\.deb$
rustdesk/rustdesk android arm64 -aarch64-signed\.apk$
bitwarden/clients windows x64 ^bit-Bitwarden-Installer-
bitwarden/clients windows arm64 ^bit-Bitwarden-[\d.]+-arm64\.appx$
bitwarden/clients mac any ^bit-Bitwarden-[\d.]+-universal\.dmg$
bitwarden/clients linux x64 ^bit-Bitwarden-[\d.]+-amd64\.deb$
bitwarden/clients linux arm64 ^bit-bitwarden_[\d.]+_arm64\.snap$
arduino/arduino-ide windows x64 _Windows_64bit\.msi$
arduino/arduino-ide mac arm64 _macOS_arm64\.dmg$
arduino/arduino-ide linux x64 _Linux_64bit\.AppImage$
home-assistant/operating-system other pi-5 ^haos_rpi5-64-
home-assistant/operating-system other pi-4 ^haos_rpi4-64-
home-assistant/operating-system other virtual ^haos_(ova|generic)
microsoft/PowerToys windows x64 ^PowerToysUserSetup-.*-x64\.exe$
microsoft/PowerToys windows arm64 ^PowerToysUserSetup-.*-arm64\.exe$
neovim/neovim windows x64 ^nvim-win64\.msi$
neovim/neovim mac arm64 ^nvim-macos-arm64\.tar\.gz$
neovim/neovim linux x64 ^nvim-linux-x86_64\.appimage$
BurntSushi/ripgrep windows x64 x86_64-pc-windows-msvc\.zip$
BurntSushi/ripgrep mac arm64 aarch64-apple-darwin\.tar\.gz$
BurntSushi/ripgrep linux x64 _amd64\.deb$
VSCodium/vscodium windows x64 ^VSCodiumUserSetup-x64-
VSCodium/vscodium mac arm64 ^VSCodium\.arm64\..*\.dmg$
VSCodium/vscodium linux x64 ^codium_.*_amd64\.deb$
VSCodium/vscodium linux arm32 ^codium_.*_armhf\.deb$
electron/electron windows x64 ^electron-v[\d.]+-win32-x64\.zip$
electron/electron mac arm64 ^electron-v[\d.]+-darwin-arm64\.zip$
electron/electron linux arm64 ^electron-v[\d.]+-linux-arm64\.zip$
llvm/llvm-project windows x64 ^LLVM-[\d.]+-win64\.(exe|msi)$
llvm/llvm-project windows arm64 ^LLVM-[\d.]+-woa64\.(exe|msi)$
llvm/llvm-project linux x64 ^LLVM-[\d.]+-Linux-X64\.tar\.\w+$
jgm/pandoc windows x64 -windows-x86_64\.msi$
jgm/pandoc mac arm64 -arm64-macOS\.pkg$
jgm/pandoc linux x64 -amd64\.deb$
ventoy/Ventoy windows x64 -windows\.zip$
ventoy/Ventoy linux x64 -linux\.tar\.gz$
keepassxreboot/keepassxc windows x64 ^KeePassXC-[\d.]+(-\d+)?-x64\.msi$
keepassxreboot/keepassxc mac arm64 ^KeePassXC-[\d.]+(-\d+)?-arm64\.dmg$
keepassxreboot/keepassxc linux x64 ^KeePassXC-[\d.]+(-\d+)?-x86_64\.AppImage$
espressif/arduino-esp32 other any ^esp32-core-[\d.]+\.zip$
prusa3d/PrusaSlicer windows x64 -setup\.exe$
prusa3d/PrusaSlicer mac any ^PrusaSlicer-[\d.]+\.dmg$
AppFlowy-IO/AppFlowy windows x64 -windows-x86_64\.exe$
AppFlowy-IO/AppFlowy mac arm64 -macos-(arm64|universal)\.dmg$
AppFlowy-IO/AppFlowy linux arm64 -linux-arm64\.deb$
ollama/ollama windows x64 ^OllamaSetup\.exe$
ollama/ollama windows arm64 ^ollama-windows-arm64\.zip$
ollama/ollama mac none ^Ollama\.dmg$
ollama/ollama linux x64 ^ollama-linux-amd64\.tar\.\w+$
audacity/audacity windows x64 ^audacity-win-[\d.]+-x86_64\.(msi|exe)$
audacity/audacity mac arm64 -universal\.dmg$
balena-io/etcher windows x64 Setup\.exe$
balena-io/etcher linux x64 _amd64\.deb$
FreeCAD/FreeCAD windows x64 -Windows-x86_64-installer\.exe$
FreeCAD/FreeCAD linux arm64 -Linux-aarch64\.AppImage$
cli/cli windows x64 _windows_amd64\.msi$
cli/cli linux arm32 _linux_armv6\.deb$
sharkdp/bat windows x64 x86_64-pc-windows-msvc\.zip$
sharkdp/bat linux x64 ^bat_.*_amd64\.deb$
Kitware/CMake windows x64 -windows-x86_64\.msi$
Kitware/CMake mac any -macos-universal\.dmg$
flameshot-org/flameshot windows x64 -win64\.(msi|exe)$
flameshot-org/flameshot linux x64 x86_64\.AppImage$
flameshot-org/flameshot linux x64-Ubuntu_20.04 ubuntu.20.04.*\.deb$
syncthing/syncthing windows x64 -windows-amd64-
syncthing/syncthing linux x64 _amd64\.deb$
HandBrake/HandBrake windows x64 -x86_64-Win_GUI\.exe$
HandBrake/HandBrake mac none ^HandBrake-[\d.]+\.dmg$
raspberrypi/rpi-imager windows x64 ^imager_[\d.]+\.exe$
raspberrypi/rpi-imager linux arm64 _arm64\.deb$
notepad-plus-plus/notepad-plus-plus windows x64 Installer\.x64\.(exe|msi)$
notepad-plus-plus/notepad-plus-plus windows arm64 Installer\.arm64\.(exe|msi)$
ShareX/ShareX windows x64 -setup(-x64)?\.exe$
git-for-windows/git windows x64 ^Git-[\d.]+-64-bit\.exe$
git-for-windows/git windows arm64 ^Git-[\d.]+-arm64\.exe$
PowerShell/PowerShell windows x64 \.(msixbundle|msi)$
PowerShell/PowerShell linux x64 _amd64\.deb$
PowerShell/PowerShell mac arm64 -osx-arm64\.pkg$
mifi/lossless-cut windows x64 ^LosslessCut-win-x64\.(7z|zip|exe)$
mifi/lossless-cut mac arm64 -mac-arm64\.dmg$
mifi/lossless-cut linux x64 -linux-x86_64\.AppImage$
telegramdesktop/tdesktop windows x64 setup.*x64.*\.exe$
telegramdesktop/tdesktop mac none \.dmg$
Ultimaker/Cura windows x64 -win64-X64\.(msi|exe)$
Ultimaker/Cura windows arm64 -win64-ARM64\.(msi|exe)$
qmk/qmk_toolbox windows x64 ^qmk_toolbox_install\.exe$
jesseduffield/lazygit windows x64 _windows_x86_64\.zip$
jesseduffield/lazygit linux arm64 _linux_arm64\.tar\.gz$
oven-sh/bun windows x64 ^bun-windows-x64\.zip$
oven-sh/bun linux arm64 ^bun-linux-aarch64\.zip$
TeamNewPipe/NewPipe android any ^NewPipe_v[\d.]+\.apk$
termux/termux-app android arm64 _arm64-v8a\.apk$
termux/termux-app android any _universal\.apk$
openscad/openscad windows x64 -x86-64-Installer\.exe$
darktable-org/darktable windows arm64 -woa64\.exe$
darktable-org/darktable linux x64 -x86_64\.AppImage$
containers/podman windows x64 ^podman-installer-windows-amd64\.(msi|exe)$
containers/podman mac arm64 ^podman-installer-macos-arm64\.pkg$
Genymobile/scrcpy windows x64 ^scrcpy-win64-
Genymobile/scrcpy linux x64 ^scrcpy-linux-x86_64-
junegunn/fzf windows x64 windows_amd64\.(msi|zip)$
junegunn/fzf linux x64 _amd64\.deb$
SoftFever/OrcaSlicer windows x64 _Windows_Installer_.*_x64\.exe$
SoftFever/OrcaSlicer mac arm64 _Mac_universal_.*\.dmg$
SoftFever/OrcaSlicer linux x64-Ubuntu_24.04 _Ubuntu2404_.*\.AppImage$
jellyfin/jellyfin-desktop windows x64 -windows-x64\.exe$
jellyfin/jellyfin-desktop mac arm64 -AppleSilicon\.dmg$
jellyfin/jellyfin-desktop linux x64-Debian_12 bookworm\.deb$
transmission/transmission windows x64 -x64\.msi$
transmission/transmission mac none \.dmg$
strawberrymusicplayer/strawberry linux x64-Ubuntu_24.04 -noble_amd64\.deb$
strawberrymusicplayer/strawberry chromebook x64-Debian_13 -trixie_amd64\.deb$
zed-industries/zed windows x64 ^Zed-x86_64\.exe$
zed-industries/zed mac arm64 ^Zed-aarch64\.dmg$
logseq/logseq windows x64 -win-x64-.*\.(exe|msi)$
logseq/logseq mac arm64 -darwin-arm64-.*\.dmg$
marktext/marktext windows x64 -win-x64-.*-setup\.exe$
marktext/marktext linux x64 \.deb$
helix-editor/helix windows x64 -x86_64-windows\.zip$
helix-editor/helix linux x64 _amd64\.deb$
Eugeny/tabby windows x64 -setup-x64\.exe$
Eugeny/tabby mac arm64 -macos-arm64\.dmg$
alacritty/alacritty windows x64 -installer\.msi$
alacritty/alacritty mac none \.dmg$
standardnotes/app windows x64 -win(-x64)?\.exe$
standardnotes/app mac arm64 -mac-arm64\.dmg$
hashcat/hashcat other any ^hashcat-[\d.]+\.7z$
SubtitleEdit/subtitleedit windows x64 -Windows-x64-Setup\.exe$
SubtitleEdit/subtitleedit mac arm64 -macOS-ARM64\.dmg$
PCSX2/pcsx2 windows x64 -windows-x64-(Qt|installer)\.(7z|exe)$
PCSX2/pcsx2 linux x64 \.AppImage$
espressif/esptool windows x64 -windows-amd64\.zip$
espressif/esptool linux arm64 -linux-aarch64\.tar\.gz$
supercollider/supercollider windows x64 -x64-.*\.exe$
supercollider/supercollider mac arm64 -macOS-universal\.dmg$
Zettlr/Zettlr windows x64 -x64\.exe$
Zettlr/Zettlr linux x64 -amd64\.deb$`.trim().split('\n').map((l) => { const [repo, os, kind, pattern] = l.split(' '); return { repo, os, kind: kind.replace('_', ' '), pattern: new RegExp(pattern) }; });

// For projects without written answers: words that prove a file is for something else. Kept apart from the sorting rules on purpose.
const NOT = {
  windows: /\.(dmg|pkg|deb|rpm|appimage|apk)$|darwin|macos|linux/i,
  mac: /\.(exe|msi|deb|rpm|appimage|apk)$|windows|linux|win(32|64)/i,
  linux: /\.(exe|msi|dmg|pkg|apk)$|windows|darwin|macos|win(32|64)/i,
  chromebook: /\.(exe|msi|dmg|pkg|apk|rpm)$|windows|darwin|macos|ppc|riscv|s390/i,
  android: /\.(exe|msi|dmg|deb|rpm|appimage)$|windows|darwin|macos/i,
};
const NOT_CHIP = { x64: /arm-?64|aarch64|armv|armhf|woa|riscv|i[36]86|ia32/i, arm64: /x86[-_]64|amd64|x64|win64|i[36]86|ia32/i, x86: /arm|aarch|x86[-_]64|amd64|x64/i, arm32: /arm-?64|aarch64|amd64|x64|i[36]86/i };
const JUNK = /do-?n.?t-?use|\.(sig|asc|sha\w*|md5|json\w*|ya?ml|txt|blockmap|zsync)$|checksum|sha256|symbols|dsym|pdb|licen[sc]e|debug(?!.*\.apk$)|(^|[-_.])src([-_.]|$)/i;
function contradiction(os, kind, name) {
  const chip = kind.split('-')[0];
  if (JUNK.test(name)) return 'is not a program';
  if (NOT[os] && NOT[os].test(name)) return `is not for ${os}`;
  const said = name.replace(/win64(?=.*arm64)/i, ''); // "win64-ARM64" means 64-bit Windows on ARM
  if (os !== 'other' && NOT_CHIP[chip] && NOT_CHIP[chip].test(said)) return `is not for ${chip}`;
  return null;
}
module.exports = { ANSWERS, contradiction };
