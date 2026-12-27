// Saved file lists from nine messy projects, copied from GitHub's API. Dates are when each list was saved.
const nvim = (counts) => ['nvim-linux-arm64.appimage', 'nvim-linux-arm64.appimage.zsync', 'nvim-linux-arm64.tar.gz', 'nvim-linux-x86_64.appimage', 'nvim-linux-x86_64.appimage.zsync', 'nvim-linux-x86_64.tar.gz',
  'nvim-macos-arm64.tar.gz', 'nvim-macos-x86_64.tar.gz', 'nvim-wasm-emscripten.zip', 'nvim-win-arm64.msi', 'nvim-win-arm64.zip', 'nvim-win64.msi', 'nvim-win64.zip'].map((n, i) => `${n}|${counts[i]}`).join('\n');
module.exports = [
  { repo: 'godotengine/godot', saved: '2026-10-11', description: 'Godot Engine – Multi-platform 2D and 3D game engine', stars: 122345, updated: '2026-12-17T16:23:46Z', readme: 'godot.txt', releases: [['4.7.2-stable', '2026-08-18T16:12:28Z', false, `- [Release notes](https://godotengine.org/article/maintenance-release-godot-4-7-2/)
- [Complete changelog](https://godotengine.github.io/godot-interactive-changelog/#4.7.2)`, `
godot-4.7.2-stable.tar.xz|47744300|4640
godot-4.7.2-stable.tar.xz.sha256|92|1420
godot-lib.4.7.2.stable.mono.template_release.aar|103605746|234
godot-lib.4.7.2.stable.template_release.aar|103251267|1924
godot-lib.4.7.2.stable.template_release.perfetto.aar|105863162|152
Godot_native_debug_symbols.4.7.2.stable.editor.android.zip|1309969445|578
Godot_native_debug_symbols.4.7.2.stable.template_release.android.zip|780497672|766
Godot_v4.7.2-stable_android_debug.perfetto.apk|130087617|935
Godot_v4.7.2-stable_android_editor.aab|331935184|255
Godot_v4.7.2-stable_android_editor.apk|688166381|3382
Godot_v4.7.2-stable_android_editor_horizonos.apk|168981853|166
Godot_v4.7.2-stable_android_editor_picoos.apk|176377894|152
Godot_v4.7.2-stable_android_release.perfetto.apk|107415229|341
Godot_v4.7.2-stable_android_source.perfetto.zip|219513141|213
Godot_v4.7.2-stable_export_templates.tpz|1281349702|217825
Godot_v4.7.2-stable_linux.arm32.zip|74780990|549
Godot_v4.7.2-stable_linux.arm64.zip|77008699|8043
Godot_v4.7.2-stable_linux.x86_32.zip|78111204|349
Godot_v4.7.2-stable_linux.x86_64.zip|77860424|387205
Godot_v4.7.2-stable_macos.universal.zip|170622178|179186
Godot_v4.7.2-stable_mono_export_templates.tpz|1202598411|19376
Godot_v4.7.2-stable_mono_linux_arm32.zip|104613285|170
Godot_v4.7.2-stable_mono_linux_arm64.zip|106869118|567
Godot_v4.7.2-stable_mono_linux_x86_32.zip|107861168|205
Godot_v4.7.2-stable_mono_linux_x86_64.zip|107698034|42853
Godot_v4.7.2-stable_mono_macos.universal.zip|200756622|7035
Godot_v4.7.2-stable_mono_win32.zip|118429361|649
Godot_v4.7.2-stable_mono_win64.zip|116582061|21026
Godot_v4.7.2-stable_mono_windows_arm64.zip|114880839|527
Godot_v4.7.2-stable_web_editor.zip|54031095|463
Godot_v4.7.2-stable_win32.exe.zip|87837088|1037
Godot_v4.7.2-stable_win64.exe.zip|86013866|141025
Godot_v4.7.2-stable_windows_arm64.exe.zip|84263370|1234
SHA512-SUMS.txt|5682|64178`]] },
  { repo: 'BtbN/FFmpeg-Builds', saved: '2026-10-21', description: null, stars: 12213, updated: '2026-12-26T14:01:48Z', readme: 'ffmpeg.txt', releases: [['latest', '2026-10-20T13:31:54Z', false, null, `
checksums.sha256|5296|6934
ffmpeg-master-latest-linux64-gpl-shared.tar.xz|72155352|247
ffmpeg-master-latest-linux64-gpl.tar.xz|156643572|13938
ffmpeg-master-latest-linux64-lgpl-shared.tar.xz|66799220|38
ffmpeg-master-latest-linux64-lgpl.tar.xz|142508940|267
ffmpeg-master-latest-linuxarm64-gpl-shared.tar.xz|60984452|33
ffmpeg-master-latest-linuxarm64-gpl.tar.xz|131723312|1325
ffmpeg-master-latest-linuxarm64-lgpl-shared.tar.xz|57124388|18
ffmpeg-master-latest-linuxarm64-lgpl.tar.xz|120951284|190
ffmpeg-master-latest-win64-gpl-shared.zip|91427036|2368
ffmpeg-master-latest-win64-gpl.zip|200429206|15811
ffmpeg-master-latest-win64-lgpl-shared.zip|82074103|424
ffmpeg-master-latest-win64-lgpl.zip|177927578|1146
ffmpeg-master-latest-winarm64-gpl-shared.zip|64938871|43
ffmpeg-master-latest-winarm64-gpl.zip|141592175|166
ffmpeg-master-latest-winarm64-lgpl-shared.zip|58142684|48
ffmpeg-master-latest-winarm64-lgpl.zip|123683493|48
ffmpeg-n8.1-latest-linux64-gpl-8.1.tar.xz|150314360|4039
ffmpeg-n8.1-latest-linux64-gpl-shared-8.1.tar.xz|71974604|256
ffmpeg-n8.1-latest-linux64-lgpl-8.1.tar.xz|137046108|244
ffmpeg-n8.1-latest-linux64-lgpl-shared-8.1.tar.xz|65874516|110
ffmpeg-n8.1-latest-linuxarm64-gpl-8.1.tar.xz|126810236|466
ffmpeg-n8.1-latest-linuxarm64-gpl-shared-8.1.tar.xz|60644824|43
ffmpeg-n8.1-latest-linuxarm64-lgpl-8.1.tar.xz|116116628|91
ffmpeg-n8.1-latest-linuxarm64-lgpl-shared-8.1.tar.xz|56595020|45
ffmpeg-n8.1-latest-win64-gpl-8.1.zip|193045736|1088
ffmpeg-n8.1-latest-win64-gpl-shared-8.1.zip|90333359|799
ffmpeg-n8.1-latest-win64-lgpl-8.1.zip|170541873|342
ffmpeg-n8.1-latest-win64-lgpl-shared-8.1.zip|80984576|658
ffmpeg-n8.1-latest-winarm64-gpl-8.1.zip|134257215|53
ffmpeg-n8.1-latest-winarm64-gpl-shared-8.1.zip|62644009|39
ffmpeg-n8.1-latest-winarm64-lgpl-8.1.zip|116348450|53
ffmpeg-n8.1-latest-winarm64-lgpl-shared-8.1.zip|55848499|51
ffmpeg-n9.0-latest-linux64-gpl-9.0.tar.xz|151209988|2072
ffmpeg-n9.0-latest-linux64-gpl-shared-9.0.tar.xz|68884660|89
ffmpeg-n9.0-latest-linux64-lgpl-9.0.tar.xz|137942160|177
ffmpeg-n9.0-latest-linux64-lgpl-shared-9.0.tar.xz|63523912|127
ffmpeg-n9.0-latest-linuxarm64-gpl-9.0.tar.xz|127563248|131
ffmpeg-n9.0-latest-linuxarm64-gpl-shared-9.0.tar.xz|58001536|24
ffmpeg-n9.0-latest-linuxarm64-lgpl-9.0.tar.xz|116918552|16
ffmpeg-n9.0-latest-linuxarm64-lgpl-shared-9.0.tar.xz|54007068|19
ffmpeg-n9.0-latest-win64-gpl-9.0.zip|193977576|1965
ffmpeg-n9.0-latest-win64-gpl-shared-9.0.zip|86576035|631
ffmpeg-n9.0-latest-win64-lgpl-9.0.zip|171479032|354
ffmpeg-n9.0-latest-win64-lgpl-shared-9.0.zip|77224754|1399
ffmpeg-n9.0-latest-winarm64-gpl-9.0.zip|135894104|131
ffmpeg-n9.0-latest-winarm64-gpl-shared-9.0.zip|60545714|51
ffmpeg-n9.0-latest-winarm64-lgpl-9.0.zip|117987329|44
ffmpeg-n9.0-latest-winarm64-lgpl-shared-9.0.zip|53743887|43`]] },
  { repo: 'rustdesk/rustdesk', saved: '2026-11-15', description: 'An open-source remote desktop application designed for self-hosting, as an alternative to TeamViewer.', stars: 134021, updated: '2026-12-08T15:40:52Z', readme: 'rustdesk.txt', releases: [['1.5.3', '2026-11-09T09:43:52Z', false, `- [feat: request approval #16784](https://github.com/rustdesk/rustdesk/pull/16784)
- [Fix/windows ipc server auth #16755](https://github.com/rustdesk/rustdesk/pull/16755)
- [fix(drm): stop re-encoding a still screen #16888](https://github.com/rustdesk/rustdesk/pull/16888)
- [fix(ios): follow system dark mode on launch screen #16816](https://github.com/rustdesk/rustdesk/pull/16816)
- [fix(server): ignore spaces around IP whitelist entries #16692](https://github.com/rustdesk/rustdesk/pull/16692)
- [Fix/windows installer directory guard #16908](https://github.com/rustdesk/rustdesk/pull/16908)`, `
rustdesk-1.5.3-0-x86_64.pkg.tar.zst|27227502|15022
rustdesk-1.5.3-0.aarch64-suse.rpm|33551321|582
rustdesk-1.5.3-0.aarch64.rpm|33551269|491
rustdesk-1.5.3-0.x86_64-suse.rpm|34373365|793
rustdesk-1.5.3-0.x86_64.rpm|34373327|3406
rustdesk-1.5.3-aarch64-signed.apk|29282490|42059
rustdesk-1.5.3-aarch64.AppImage|85486088|614
rustdesk-1.5.3-aarch64.deb|23625528|5901
rustdesk-1.5.3-aarch64.dmg|31464911|92493
rustdesk-1.5.3-aarch64.exe|24277360|6480
rustdesk-1.5.3-aarch64.flatpak|23493120|1068
rustdesk-1.5.3-aarch64.msi|24862720|2895
rustdesk-1.5.3-armv7-sciter.deb|15249564|2342
rustdesk-1.5.3-armv7-signed.apk|27697346|6549
rustdesk-1.5.3-universal-signed.apk|78979838|41969
rustdesk-1.5.3-unsigned.tar.gz|268611576|420
rustdesk-1.5.3-x86-sciter.exe|13658480|21131
rustdesk-1.5.3-x86_64-sciter.deb|18361156|1117
rustdesk-1.5.3-x86_64-sciter.flatpak|18231904|178
rustdesk-1.5.3-x86_64-signed.apk|28795054|965
rustdesk-1.5.3-x86_64.AppImage|88492536|3164
rustdesk-1.5.3-x86_64.deb|25345980|45012
rustdesk-1.5.3-x86_64.dmg|37715587|31854
rustdesk-1.5.3-x86_64.exe|26233712|401606
rustdesk-1.5.3-x86_64.flatpak|25187184|4683
rustdesk-1.5.3-x86_64.msi|26734592|178902
rustdesk-unattended-wayland-1.5.3-x86_64.deb|25599048|2673
rustdesk-update.json|2173|124243
rustdesk-update.json.sig|174|115130
rustdesk.sbom.json|1864346|156`]] },
  { repo: 'bitwarden/clients', saved: '2026-12-17', description: 'Bitwarden client apps (web, browser extension, desktop, and cli).', stars: 14090, updated: '2026-12-17T21:42:55Z', readme: 'bitwarden.txt', releases: [
    ['web-v2026.11.5', '2026-12-17T20:02:48Z', false, null, `
web-2026.11.5-selfhosted-COMMERCIAL.zip|57676034|138
web-2026.11.5-selfhosted-open-source.zip|54828579|219`],
    ['desktop-v2026.11.2', '2026-12-17T21:42:55Z', false, null, ['bit', 'oss'].map((b, i) => `
${b}-Bitwarden-2026.11.2-amd64.deb|${[130621432, 130131380][i]}|${[14782, 620][i]}
${b}-Bitwarden-2026.11.2-arm64-store.appx|${[208398394, 207724383][i]}|${[96, 59][i]}
${b}-Bitwarden-2026.11.2-arm64.appx|${[208481968, 207807938][i]}|${[503, 65][i]}
${b}-bitwarden-2026.11.2-arm64.nsis.7z|${[146143440, 145658519][i]}|${[60, 1372][i]}
${b}-Bitwarden-2026.11.2-universal-mac.zip|${[300292832, 299246114][i]}|${[178, 59][i]}
${b}-Bitwarden-2026.11.2-universal.dmg|${[311507943, 310404749][i]}|${[91855, 749][i]}
${b}-Bitwarden-2026.11.2-universal.dmg.blockmap|${[326554, 324605][i]}|${[76, 60][i]}
${b}-Bitwarden-2026.11.2-universal.pkg.archive|${[308824601, 307727137][i]}|${[57, 35][i]}
${b}-Bitwarden-2026.11.2-x64-store.appx|${[210468471, 209794495][i]}|${[82, 75][i]}
${b}-Bitwarden-2026.11.2-x64.appx|${[210551998, 209878031][i]}|${[43929, 101][i]}
${b}-bitwarden-2026.11.2-x64.nsis.7z|${[152164657, 151679985][i]}|${[370, 6870][i]}
${b}-Bitwarden-2026.11.2-x86_64.AppImage|${[164800909, 164139740][i]}|${[1979, 350][i]}
${b}-Bitwarden-2026.11.2-x86_64.rpm|${[108870709, 108676893][i]}|${[1360, 326][i]}
${b}-Bitwarden-Installer-2026.11.2.exe|${[733776, 733800][i]}|${[96618, 15951][i]}
${b}-Bitwarden-Offline-Installer-2026.11.2-x64.zip|${[152898735, 152414087][i]}|${[642, 148][i]}
${b}-Bitwarden-Portable-2026.11.2.exe|${[258215600, 257777912][i]}|${[10048, 668][i]}
${b}-bitwarden.2026.11.2.nupkg|${[3739, 3740][i]}|${[97, 95][i]}
${b}-bitwarden_2026.11.2_amd64.snap|${[178667520, 177954816][i]}|${[40, 155][i]}
${b}-bitwarden_2026.11.2_arm64.snap|${[181018624, 180305920][i]}|${[35, 161][i]}
${b}-bitwarden_2026.11.2_arm64.tar.gz|${[163127374, 162484068][i]}|${[128, 53][i]}
${b}-bitwarden_2026.11.2_x64.tar.gz|${[162570392, 161927957][i]}|${[105, 63][i]}
${b}-latest-linux.yml|1359|${[186, 110][i]}
${b}-latest-mac.yml|867|${[134, 98][i]}
${b}-latest.yml|908|${[185, 113][i]}
${b}-macos-build-number.json|${[31, 29][i]}|${[95, 98][i]}`.trim()).join('\n')],
    ['browser-v2026.11.2', '2026-12-17T19:50:44Z', false, null, `
bit-browser-source-2026.11.2.zip|22129741|69
bit-dist-chrome-2026.11.2.zip|35003180|1079
bit-dist-edge-2026.11.2.zip|35381309|171
bit-dist-firefox-2026.11.2.zip|27396604|172
bit-dist-opera-2026.11.2.zip|35381387|51`]] },
  { repo: 'arduino/arduino-ide', saved: '2026-12-17', description: 'Arduino IDE 2.x', stars: 3338, updated: '2026-10-27T13:55:10Z', readme: 'arduino.txt', releases: [['2.3.11', '2026-11-12T15:27:47Z', false, `- Updated Arduino CLI to 1.6.0 (#2977)
- macOS menu items no longer fail after their window is closed (#2966)
- Upload no longer uses the previous build after a compile retry (#2962)
- Serial Monitor select-all and copy now copy the full output as plain text (#2936)
- Security fixes (#2969, #2976)`, `
arduino-ide_2.3.11_Linux_64bit.AppImage|205407957|5944
arduino-ide_2.3.11_Linux_64bit.zip|204872629|21461
arduino-ide_2.3.11_macOS_64bit.dmg|209182111|6882
arduino-ide_2.3.11_macOS_64bit.zip|204723235|4915
arduino-ide_2.3.11_macOS_arm64.dmg|198369391|65536
arduino-ide_2.3.11_macOS_arm64.zip|193066178|11162
arduino-ide_2.3.11_Windows_64bit.exe|160327776|96126
arduino-ide_2.3.11_Windows_64bit.msi|169410560|43517
arduino-ide_2.3.11_Windows_64bit.zip|208049500|21387
stable-linux.yml|399|1481
stable-mac.yml|859|1294
stable.yml|368|1428`]] },
  { repo: 'home-assistant/operating-system', saved: '2026-11-04', description: null, stars: null, updated: '2026-10-27T12:42:15Z', readme: 'haos.txt', releases: [['18.4', '2026-10-27T12:42:15Z', false, `* Bump Buildroot to 2025.02.19 (#5110) @sairon
* Update Go to v1.27.3 (#5111) @sairon
* Disable EROFS deduplication on all boards (#5055) @sairon
* Add RTL8761CU Bluetooth controller firmware (#5047) @sairon
* Update Raspberry Pi HW flow control patch (#5093) @sairon`, `
haos_generic-aarch64-18.4.img.xz|343421420|571
haos_generic-aarch64-18.4.qcow2.xz|343413556|2731
haos_generic-aarch64-18.4.raucb|241572129|8467
haos_generic-aarch64-18.4.vdi.zip|386555668|1907
haos_generic-aarch64-18.4.vmdk.zip|386564329|221
haos_generic-x86-64-18.4.img.xz|538830908|21815
haos_generic-x86-64-18.4.raucb|270813471|84411
haos_green-18.4.img.xz|331564644|302
haos_green-18.4.raucb|206846360|56282
haos_khadas-vim3-18.4.img.xz|293325796|40
haos_khadas-vim3-18.4.raucb|165837214|88
haos_odroid-c2-18.4.img.xz|293617312|28
haos_odroid-c2-18.4.raucb|166238619|218
haos_odroid-c4-18.4.img.xz|293762420|27
haos_odroid-c4-18.4.raucb|166459804|396
haos_odroid-m1-18.4.img.xz|331422300|30
haos_odroid-m1-18.4.raucb|206690718|461
haos_odroid-m1s-18.4.img.xz|331435520|57
haos_odroid-m1s-18.4.raucb|206703006|625
haos_odroid-n2-18.4.img.xz|293751180|111
haos_odroid-n2-18.4.raucb|166492573|5152
haos_ova-18.4.ova|575272960|2793
haos_ova-18.4.qcow2.xz|508539728|19037
haos_ova-18.4.raucb|235034899|145181
haos_ova-18.4.vdi.zip|560370635|12404
haos_ova-18.4.vhdx.zip|560616192|3490
haos_ova-18.4.vmdk.zip|560388845|2827
haos_rpi3-64-18.4.img.xz|306911304|3325
haos_rpi3-64-18.4.raucb|181201176|8384
haos_rpi4-64-18.4.img.xz|318286368|7769
haos_rpi4-64-18.4.raucb|193018137|71640
haos_rpi5-64-18.4.img.xz|328339908|5262
haos_rpi5-64-18.4.raucb|201541932|54803
haos_yellow-18.4.img.xz|317571360|176
haos_yellow-18.4.raucb|190601495|11449
SHA256SUMS|3234|1268
SHA256SUMS.sigstore.json|10803|299`]] },
  { repo: 'microsoft/PowerToys', saved: '2026-11-14', description: 'Microsoft PowerToys is a collection of utilities that supercharge productivity and customization on Windows', stars: 143023, updated: '2026-12-26T05:47:15Z', readme: 'powertoys.txt', releases: [['v0.102.3101', '2026-11-06T09:54:30Z', false, null, `
GroupPolicyObjectFiles-0.102.3101.0.zip|9137|922
PowerToysSetup-0.102.3101.0-arm64.exe|311830736|12181
PowerToysSetup-0.102.3101.0-x64.exe|323977120|667851
PowerToysUserSetup-0.102.3101.0-arm64.exe|311804080|55066
PowerToysUserSetup-0.102.3101.0-x64.exe|323951160|991340
symbols-arm64.zip|440845234|336
symbols-x64.zip|450272344|721`]] },
  { repo: 'neovim/neovim', saved: '2026-12-19', description: 'Vim-fork focused on extensibility and usability', stars: 103173, updated: '2026-12-19T05:23:33Z', readme: 'neovim.txt', releases: [
    ['nightly', '2026-12-19T05:23:33Z', true, null, nvim(['23902728|3', '81925|4', '25510362|52', '24246776|9', '83103|3', '25720890|181', '10984135|72', '11311464|21', '8526734|3', '20589876|5', '20878342|19', '20405557|9', '20665196|45'])],
    ['v0.13.0', '2026-12-09T17:42:01Z', false, null, nvim(['11823624|4930', '40639|87', '11865065|6966', '11917816|4463', '40963|789', '11911366|65797', '10047812|7350', '10308519|2051', '8300326|158', '13491160|964', '13702916|301', '12942297|22819', '13140088|14016'])],
    ['stable', '2026-12-09T17:41:56Z', false, null, nvim(['11823624|617', '40639|6', '11865065|461', '11917816|1670', '40963|14', '11911366|16993', '10047812|1198', '10308519|72', '8300326|28', '13491160|15', '13702916|18', '12942297|67', '13140088|2231'])]] },
  { repo: 'BurntSushi/ripgrep', saved: '2026-11-11', description: 'ripgrep recursively searches directories for a regex pattern while respecting your gitignore', stars: 71000, updated: '2026-11-24T14:57:01Z', readme: 'ripgrep.txt', releases: [['15.2.0', '2026-07-15T16:26:10Z', false, 'CHANGELOG', `
ripgrep-15.2.0-aarch64-apple-darwin.tar.gz|1764284|1699018
ripgrep-15.2.0-aarch64-apple-darwin.tar.gz.sha256|109|51199
ripgrep-15.2.0-aarch64-pc-windows-msvc.zip|1640124|178843
ripgrep-15.2.0-aarch64-pc-windows-msvc.zip.sha256|179|5353
ripgrep-15.2.0-aarch64-unknown-linux-gnu.tar.gz|1854661|1352120
ripgrep-15.2.0-aarch64-unknown-linux-gnu.tar.gz.sha256|114|15338
ripgrep-15.2.0-aarch64-unknown-linux-musl.tar.gz|1982561|526836
ripgrep-15.2.0-aarch64-unknown-linux-musl.tar.gz.sha256|115|16178
ripgrep-15.2.0-armv7-unknown-linux-gnueabihf.tar.gz|1811537|1206
ripgrep-15.2.0-armv7-unknown-linux-gnueabihf.tar.gz.sha256|118|1702
ripgrep-15.2.0-armv7-unknown-linux-musleabi.tar.gz|1830011|801
ripgrep-15.2.0-armv7-unknown-linux-musleabi.tar.gz.sha256|117|1326
ripgrep-15.2.0-armv7-unknown-linux-musleabihf.tar.gz|1826012|7348
ripgrep-15.2.0-armv7-unknown-linux-musleabihf.tar.gz.sha256|119|1474
ripgrep-15.2.0-i686-pc-windows-msvc.zip|1642641|3452
ripgrep-15.2.0-i686-pc-windows-msvc.zip.sha256|176|1985
ripgrep-15.2.0-s390x-unknown-linux-gnu.tar.gz|2243230|1221
ripgrep-15.2.0-s390x-unknown-linux-gnu.tar.gz.sha256|112|1361
ripgrep-15.2.0-x86_64-apple-darwin.tar.gz|1878284|376605
ripgrep-15.2.0-x86_64-apple-darwin.tar.gz.sha256|108|19198
ripgrep-15.2.0-x86_64-pc-windows-gnu.zip|1878957|11945
ripgrep-15.2.0-x86_64-pc-windows-gnu.zip.sha256|177|1809
ripgrep-15.2.0-x86_64-pc-windows-msvc.zip|1789611|2564835
ripgrep-15.2.0-x86_64-pc-windows-msvc.zip.sha256|178|35920
ripgrep-15.2.0-x86_64-unknown-linux-musl.tar.gz|2265718|4627788
ripgrep-15.2.0-x86_64-unknown-linux-musl.tar.gz.sha256|114|137632
ripgrep_15.2.0-1_amd64.deb|1703492|20740
ripgrep_15.2.0-1_amd64.deb.sha256|93|2818`]] },
];
