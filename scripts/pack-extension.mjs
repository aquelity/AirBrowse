import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const extDir = path.join(rootDir, 'extension');
const distDir = path.join(rootDir, 'dist');

const REQUIRED_FILES = [
  'manifest.json',
  'background.js',
  'i18n.js',
  'styles.css',
  'popup.html',
  'popup.js',
  'options.html',
  'options.js',
  'options.css',
  'onboarding.html',
  'onboarding.js',
  'icons/icon16.png',
  'icons/icon32.png',
  'icons/icon48.png',
  'icons/icon128.png',
];

for (const rel of REQUIRED_FILES) {
  const full = path.join(extDir, rel);
  if (!fs.existsSync(full)) {
    console.error(`[pack:extension] Missing required file: extension/${rel}`);
    process.exit(1);
  }
}

const manifest = JSON.parse(fs.readFileSync(path.join(extDir, 'manifest.json'), 'utf-8'));
const version = typeof manifest.version === 'string' && manifest.version.trim()
  ? manifest.version.trim()
  : '0.5.0';

fs.mkdirSync(distDir, { recursive: true });
const outZip = path.join(distDir, `airbrowse-extension-v${version}.zip`);
if (fs.existsSync(outZip)) {
  fs.rmSync(outZip, { force: true });
}

if (process.platform === 'win32') {
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      `Compress-Archive -Path "${path.join(extDir, '*')}" -DestinationPath "${outZip}" -Force`,
    ],
    { stdio: 'inherit' }
  );
} else {
  execFileSync(
    'zip',
    ['-r', '-q', outZip, '.', '-x', '*.DS_Store', '__MACOSX/*'],
    { cwd: extDir, stdio: 'inherit' }
  );
}

const sizeKb = (fs.statSync(outZip).size / 1024).toFixed(1);
console.log(`[pack:extension] Built ${path.relative(rootDir, outZip)} (${sizeKb} KB)`);
