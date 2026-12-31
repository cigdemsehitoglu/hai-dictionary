// Builds the browser extension for Chrome/Edge and Firefox, plus store-ready .zip archives.
// Run: npm run extension
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { build } from 'vite';

const out = 'release/hai-browser-extension';
const firefoxOut = 'release/hai-extension-firefox';

rmSync(out, { recursive: true, force: true });
rmSync(firefoxOut, { recursive: true, force: true });

await build({
  configFile: false,
  publicDir: false,
  logLevel: 'warn',
  build: {
    outDir: out,
    emptyOutDir: false,
    lib: {
      entry: 'extension/background.js',
      name: 'hai',
      formats: ['iife'],
      fileName: () => 'background.js',
    },
  },
});

for (const file of ['manifest.json', 'content.js', 'popup.html', 'popup.js']) {
  cpSync(`extension/${file}`, `${out}/${file}`);
}
mkdirSync(`${out}/data`, { recursive: true });
for (const file of ['chars', 'simp']) {
  cpSync(`public/data/${file}.json`, `${out}/data/${file}.json`);
}
// CC-CEDICT only: the browser reloads this file after every pause, so it has to stay small.
writeFileSync(
  `${out}/data/words.json`,
  JSON.stringify(
    JSON.parse(readFileSync('public/data/words.json', 'utf8'))
      .filter((w) => !w[8])
      .map((w) => w.slice(0, 8)),
  ),
);
cpSync('build/icon-128.png', `${out}/icon.png`);
cpSync('NOTICES.md', `${out}/NOTICES.md`);

// Build Firefox MV3 variant (uses background.scripts + browser_specific_settings.gecko).
cpSync(out, firefoxOut, { recursive: true });
const ffManifest = JSON.parse(readFileSync(`${firefoxOut}/manifest.json`, 'utf8'));
ffManifest.background = { scripts: ['background.js'] };
ffManifest.browser_specific_settings = {
  gecko: {
    id: 'hai-dictionary@nohov.github.io',
    strict_min_version: '109.0',
  },
};
writeFileSync(`${firefoxOut}/manifest.json`, JSON.stringify(ffManifest, null, 2) + '\n');

// Zip both packages when `zip` is available (macOS / Linux / CI).
function makeZip(dir, zipPath) {
  rmSync(zipPath, { force: true });
  try {
    execFileSync('zip', ['-qr', path.resolve(zipPath), '.'], { cwd: dir });
    console.log(`Built ${zipPath}`);
  } catch {
    console.log(`Built unpacked extension in ${dir} (zip CLI unavailable)`);
  }
}

makeZip(out, 'release/hai-browser-extension.zip');
makeZip(firefoxOut, 'release/hai-extension-firefox.zip');
