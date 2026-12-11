import { execFile, execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface DesktopShortcutResult {
  platform: NodeJS.Platform;
  shortcutPath: string;
  label: string;
}

export function detectChromiumAppBinary(platform: NodeJS.Platform = process.platform): string | null {
  const candidates: string[] = [];
  if (platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium'
    );
  } else if (platform === 'win32') {
    const pf = process.env.PROGRAMFILES || 'C:\\Program Files';
    const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
    const localApp = process.env.LOCALAPPDATA || '';
    candidates.push(
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(localApp, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe')
    );
  } else {
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/microsoft-edge',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser'
    );
  }

  for (const bin of candidates) {
    if (bin && fs.existsSync(bin)) {
      return bin;
    }
  }
  return null;
}

export function openInDefaultBrowser(url: string): void {
  if (!/^https?:\/\//i.test(url)) return;
  try {
    if (process.platform === 'darwin') {
      execFile('open', [url], () => {});
    } else if (process.platform === 'win32') {
      execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], { windowsHide: true }, () => {});
    } else {
      execFile('xdg-open', [url], () => {});
    }
  } catch {
    // User can open the printed URL manually
  }
}

export function openInAppWindow(url: string): boolean {
  const bin = detectChromiumAppBinary();
  if (!bin) {
    openInDefaultBrowser(url);
    return false;
  }
  try {
    const child = spawn(bin, [`--app=${url}`, '--window-size=1280,860'], {
      detached: true,
      stdio: 'ignore',
    });
    child.unref();
    return true;
  } catch {
    openInDefaultBrowser(url);
    return false;
  }
}

export function normalizeStableCliEntry(cliEntryPath: string): string {
  return cliEntryPath.replace(
    /([\\/])(?:node_modules[\\/])?\.pnpm[\\/][^\\/]+[\\/]node_modules[\\/]/i,
    '$1node_modules$1'
  );
}

function resolveDefaultCliEntry(): string {
  const thisFile = fileURLToPath(import.meta.url);
  // dist/ui/desktop.js -> dist/index.js
  const resolved = path.resolve(path.dirname(thisFile), '..', 'index.js');
  const stable = normalizeStableCliEntry(resolved);
  if (stable !== resolved && fs.existsSync(stable)) {
    return stable;
  }
  return resolved;
}

function resolvePackageAsset(...segments: string[]): string | null {
  const thisFile = fileURLToPath(import.meta.url);
  const pkgRoot = path.resolve(path.dirname(thisFile), '..', '..');
  const candidate = path.join(pkgRoot, ...segments);
  return fs.existsSync(candidate) ? candidate : null;
}

function escapePosixSingleQuote(str: string): string {
  return `'${str.replace(/'/g, `'\\''`)}'`;
}

function escapeVbsString(str: string): string {
  return str.replace(/"/g, '""');
}

function escapePsSingleQuote(str: string): string {
  return str.replace(/'/g, "''");
}

function resolveDefaultDesktopDir(platform: NodeJS.Platform): string {
  if (platform === 'win32' && process.platform === 'win32') {
    try {
      const out = execFileSync(
        'powershell.exe',
        [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; [Environment]::GetFolderPath('Desktop')",
        ],
        { encoding: 'utf-8', timeout: 4000, windowsHide: true }
      ).trim();
      if (out && fs.existsSync(out)) {
        return out;
      }
    } catch {
      // Fall back to OneDrive / default Desktop below
    }
    const oneDrive = process.env.OneDrive || process.env.OneDriveConsumer || process.env.OneDriveCommercial;
    if (oneDrive) {
      for (const name of ['Desktop', '桌面']) {
        const candidate = path.join(oneDrive, name);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return path.join(os.homedir(), 'Desktop');
}

export function hasExistingDesktopShortcut(options?: {
  desktopDir?: string;
  platform?: NodeJS.Platform;
}): boolean {
  const platform = options?.platform ?? process.platform;
  const desktopDir = options?.desktopDir ?? resolveDefaultDesktopDir(platform);
  if (platform === 'darwin') {
    return fs.existsSync(path.join(desktopDir, 'AirBrowse Console.app'));
  }
  if (platform === 'win32') {
    return (
      fs.existsSync(path.join(desktopDir, 'AirBrowse Console.lnk')) ||
      fs.existsSync(path.join(desktopDir, 'AirBrowse Console.vbs'))
    );
  }
  return fs.existsSync(path.join(desktopDir, 'AirBrowse Console.desktop'));
}

export function launchDetachedUi(args: string[] = []): boolean {
  const cliEntry = resolveDefaultCliEntry();
  if (!fs.existsSync(cliEntry)) {
    return false;
  }
  const cleanArgs = args.filter((a) => a !== '--app' && a !== '--no-open');
  const child = spawn(process.execPath, [cliEntry, 'ui', '--app', ...cleanArgs], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
  return true;
}

export function installDesktopShortcut(options?: {
  desktopDir?: string;
  platform?: NodeJS.Platform;
  nodePath?: string;
  cliEntryPath?: string;
}): DesktopShortcutResult {
  const platform = options?.platform ?? process.platform;
  const desktopDir = options?.desktopDir ?? resolveDefaultDesktopDir(platform);
  const nodePath = options?.nodePath ?? process.execPath;
  const cliEntryPath = options?.cliEntryPath ?? resolveDefaultCliEntry();

  fs.mkdirSync(desktopDir, { recursive: true });

  if (platform === 'darwin') {
    const appDir = path.join(desktopDir, 'AirBrowse Console.app');
    const contentsDir = path.join(appDir, 'Contents');
    const macOsDir = path.join(contentsDir, 'MacOS');
    const resourcesDir = path.join(contentsDir, 'Resources');
    if (fs.existsSync(appDir)) {
      fs.rmSync(appDir, { recursive: true, force: true });
    }

    const icnsSrc = resolvePackageAsset('assets', 'icons', 'airbrowse.icns');
    const launcher = `#!/bin/bash
LOG_FILE="\${TMPDIR:-/tmp}/airbrowse-ui-launcher.log"
NODE_BIN=${escapePosixSingleQuote(nodePath)}
CLI_ENTRY=${escapePosixSingleQuote(cliEntryPath)}
if [ ! -x "$NODE_BIN" ]; then
  NODE_BIN="$(command -v node || true)"
fi
if [ -n "$NODE_BIN" ] && [ -f "$CLI_ENTRY" ]; then
  nohup "$NODE_BIN" "$CLI_ENTRY" ui --app </dev/null >> "$LOG_FILE" 2>&1 &
else
  NPX_BIN="$(command -v npx || true)"
  if [ -n "$NPX_BIN" ]; then
    nohup "$NPX_BIN" -y @aquelity/airbrowse@latest ui --app </dev/null >> "$LOG_FILE" 2>&1 &
  fi
fi
exit 0
`;

    let compiledNativeApplet = false;
    if (process.platform === 'darwin') {
      const appleScript = [
        'set launchScript to POSIX path of (path to resource "launch.sh")',
        'do shell script quoted form of launchScript & " >/dev/null 2>&1 &"',
      ].join('\n');
      try {
        execFileSync('/usr/bin/osacompile', ['-o', appDir], {
          input: appleScript,
          stdio: ['pipe', 'ignore', 'ignore'],
          timeout: 8000,
        });
        compiledNativeApplet = fs.existsSync(path.join(macOsDir, 'applet'));
      } catch {
        compiledNativeApplet = false;
      }
    }

    if (compiledNativeApplet) {
      fs.mkdirSync(resourcesDir, { recursive: true });
      const launchScriptPath = path.join(resourcesDir, 'launch.sh');
      fs.writeFileSync(launchScriptPath, launcher, { encoding: 'utf-8' });
      fs.chmodSync(launchScriptPath, 0o755);
      if (icnsSrc) {
        fs.copyFileSync(icnsSrc, path.join(resourcesDir, 'applet.icns'));
        fs.copyFileSync(icnsSrc, path.join(resourcesDir, 'AppIcon.icns'));
        const assetsCar = path.join(resourcesDir, 'Assets.car');
        if (fs.existsSync(assetsCar)) {
          fs.rmSync(assetsCar, { force: true });
        }
      }
      const plistPath = path.join(contentsDir, 'Info.plist');
      if (fs.existsSync(plistPath)) {
        let plist = fs.readFileSync(plistPath, 'utf-8');
        if (icnsSrc) {
          plist = plist.replace(
            /<key>CFBundleIconFile<\/key>\s*<string>[^<]*<\/string>/,
            '<key>CFBundleIconFile</key>\n\t<string>AppIcon</string>'
          );
          plist = plist.replace(
            /<key>CFBundleIconName<\/key>\s*<string>[^<]*<\/string>\s*/g,
            ''
          );
        }
        if (!plist.includes('LSUIElement') && !plist.includes('LSBackgroundOnly')) {
          plist = plist.replace(
            /<\/dict>\s*<\/plist>/,
            '\t<key>LSUIElement</key>\n\t<true/>\n</dict>\n</plist>'
          );
        }
        fs.writeFileSync(plistPath, plist, { encoding: 'utf-8' });
      }
      try {
        execFileSync('/usr/bin/codesign', ['--force', '--deep', '--sign', '-', appDir], {
          stdio: 'ignore',
          timeout: 8000,
        });
      } catch {
        // Ignore codesign errors if unavailable
      }
    } else {
      fs.mkdirSync(macOsDir, { recursive: true });
      fs.mkdirSync(resourcesDir, { recursive: true });
      let hasIcon = false;
      if (icnsSrc) {
        fs.copyFileSync(icnsSrc, path.join(resourcesDir, 'AppIcon.icns'));
        hasIcon = true;
      }
      const iconPlistEntry = hasIcon ? '  <key>CFBundleIconFile</key>\n  <string>AppIcon</string>\n' : '';
      const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>AirBrowse Console</string>
  <key>CFBundleDisplayName</key>
  <string>AirBrowse Console</string>
  <key>CFBundleIdentifier</key>
  <string>dev.aquelity.airbrowse.console</string>
  <key>CFBundleVersion</key>
  <string>0.1.0</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleExecutable</key>
  <string>AirBrowseConsole</string>
${iconPlistEntry}  <key>LSBackgroundOnly</key>
  <true/>
</dict>
</plist>
`;
      fs.writeFileSync(path.join(contentsDir, 'Info.plist'), plist, { encoding: 'utf-8' });
      const execPath = path.join(macOsDir, 'AirBrowseConsole');
      fs.writeFileSync(execPath, launcher, { encoding: 'utf-8' });
      fs.chmodSync(execPath, 0o755);
    }

    try {
      const now = new Date();
      fs.utimesSync(appDir, now, now);
      if (process.platform === 'darwin') {
        const lsregister =
          '/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister';
        if (fs.existsSync(lsregister)) {
          execFileSync(lsregister, ['-f', appDir], { stdio: 'ignore', timeout: 3000 });
        }
      }
    } catch {
      // Ignore mtime or LaunchServices refresh errors
    }

    return {
      platform,
      shortcutPath: appDir,
      label: 'AirBrowse Console.app',
    };
  }

  if (platform === 'win32') {
    const cmd = `"${nodePath}" "${cliEntryPath}" ui --app`;
    const fallbackCmd = 'cmd /c npx -y @aquelity/airbrowse@latest ui --app';
    const vbs = [
      'Set fso = CreateObject("Scripting.FileSystemObject")',
      'Set WshShell = CreateObject("WScript.Shell")',
      `If fso.FileExists("${escapeVbsString(nodePath)}") And fso.FileExists("${escapeVbsString(cliEntryPath)}") Then`,
      `  WshShell.Run "${escapeVbsString(cmd)}", 0, False`,
      'Else',
      `  WshShell.Run "${escapeVbsString(fallbackCmd)}", 0, False`,
      'End If',
      '',
    ].join('\r\n');

    if (process.platform === 'win32') {
      try {
        const dataDir = path.join(os.homedir(), '.airbrowse');
        fs.mkdirSync(dataDir, { recursive: true });
        const helperVbs = path.join(dataDir, 'launch-console.vbs');
        fs.writeFileSync(helperVbs, Buffer.from('\uFEFF' + vbs, 'utf16le'));

        const icoSrc = resolvePackageAsset('assets', 'icons', 'airbrowse.ico');
        let icoDest = '';
        if (icoSrc) {
          icoDest = path.join(dataDir, 'airbrowse.ico');
          fs.copyFileSync(icoSrc, icoDest);
        }

        const lnkPath = path.join(desktopDir, 'AirBrowse Console.lnk');
        const psLines = [
          "$ws = New-Object -ComObject WScript.Shell",
          `$s = $ws.CreateShortcut('${escapePsSingleQuote(lnkPath)}')`,
          "$s.TargetPath = 'wscript.exe'",
          `$s.Arguments = '//nologo "${escapePsSingleQuote(helperVbs)}"'`,
          `$s.WorkingDirectory = '${escapePsSingleQuote(dataDir)}'`,
          "$s.Description = 'AirBrowse Local Console'",
          ...(icoDest ? [`$s.IconLocation = '${escapePsSingleQuote(icoDest)}'`] : []),
          "$s.Save()",
        ];
        execFileSync(
          'powershell.exe',
          ['-NoProfile', '-NonInteractive', '-Command', psLines.join('; ')],
          { stdio: 'ignore', timeout: 8000, windowsHide: true }
        );
        if (fs.existsSync(lnkPath)) {
          return {
            platform,
            shortcutPath: lnkPath,
            label: 'AirBrowse Console.lnk',
          };
        }
      } catch {
        // Fall back to placing .vbs directly on Desktop
      }
    }

    const vbsPath = path.join(desktopDir, 'AirBrowse Console.vbs');
    fs.writeFileSync(vbsPath, Buffer.from('\uFEFF' + vbs, 'utf16le'));
    return {
      platform,
      shortcutPath: vbsPath,
      label: 'AirBrowse Console.vbs',
    };
  }

  const desktopFile = path.join(desktopDir, 'AirBrowse Console.desktop');
  const linuxIcon = resolvePackageAsset('assets', 'logo.svg');
  const iconLine = linuxIcon ? `Icon=${linuxIcon}\n` : '';
  const content = `[Desktop Entry]
Type=Application
Name=AirBrowse Console
Comment=AirBrowse Browser MCP Console
Exec=${escapePosixSingleQuote(nodePath)} ${escapePosixSingleQuote(cliEntryPath)} ui --app
${iconLine}Terminal=false
Categories=Utility;Development;
`;
  fs.writeFileSync(desktopFile, content, { encoding: 'utf-8' });
  fs.chmodSync(desktopFile, 0o755);

  return {
    platform,
    shortcutPath: desktopFile,
    label: 'AirBrowse Console.desktop',
  };
}
