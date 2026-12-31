// Syncs generated runtime assets from node_modules and data-src into public/ so they do not bloat git.
// Runs automatically on `npm install` (postinstall) and before builds.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const DATA = path.join(PUB, 'data');

fs.mkdirSync(DATA, { recursive: true });

// 1. PWA icon
const iconSrc = path.join(ROOT, 'build', 'icon-128.png');
if (fs.existsSync(iconSrc)) {
  fs.copyFileSync(iconSrc, path.join(PUB, 'icon-128.png'));
}

// 2. Stroke order JSON files (~9,574 files) from node_modules/hanzi-writer-data
const strokesSrc = path.join(ROOT, 'node_modules', 'hanzi-writer-data');
const strokesDst = path.join(DATA, 'strokes');
if (fs.existsSync(strokesSrc)) {
  const existing = fs.existsSync(strokesDst) ? fs.readdirSync(strokesDst).length : 0;
  if (existing < 9000) {
    fs.mkdirSync(strokesDst, { recursive: true });
    let copied = 0;
    for (const name of fs.readdirSync(strokesSrc)) {
      if (name.length !== 6 || !name.endsWith('.json')) continue;
      const hex = name.codePointAt(0).toString(16);
      fs.copyFileSync(path.join(strokesSrc, name), path.join(strokesDst, `${hex}.json`));
      copied++;
    }
    console.log(`Prepared ${copied} stroke files in public/data/strokes/`);
  }
  const arphic = path.join(strokesSrc, 'ARPHICPL.TXT');
  if (fs.existsSync(arphic)) fs.copyFileSync(arphic, path.join(DATA, 'ARPHICPL.TXT'));
}

// 3. PDF.js CJK cmaps (~169 files) from node_modules/pdfjs-dist/cmaps
const cmapsSrc = path.join(ROOT, 'node_modules', 'pdfjs-dist', 'cmaps');
const cmapsDst = path.join(PUB, 'cmaps');
if (fs.existsSync(cmapsSrc)) {
  const existing = fs.existsSync(cmapsDst) ? fs.readdirSync(cmapsDst).length : 0;
  if (existing < 150) {
    fs.cpSync(cmapsSrc, cmapsDst, { recursive: true });
    console.log(`Prepared PDF cmaps in public/cmaps/`);
  }
}

// 4. Deduplicated data-src copies (meaning vectors + license notices)
for (const file of ['meaning.bin', 'meaning.txt', 'LICENSES.txt']) {
  const src = path.join(ROOT, 'data-src', file);
  const dst = path.join(DATA, file);
  if (fs.existsSync(src) && !fs.existsSync(dst)) {
    fs.copyFileSync(src, dst);
  }
}

// 5. Optional Taiwan MOE dictionary shards (CC BY-ND 3.0 TW). Skipped when HAI_FREE_ONLY=1.
const moeDst = path.join(DATA, 'moe');
const moeZip = path.join(ROOT, 'data-src', 'moe-revised.zip');
if (process.env.HAI_FREE_ONLY === '1') {
  fs.rmSync(moeDst, { recursive: true, force: true });
  console.log('HAI_FREE_ONLY=1: skipped Taiwan MOE (CC BY-ND) dictionary shards.');
} else if (
  fs.existsSync(moeZip) &&
  (!fs.existsSync(moeDst) || fs.readdirSync(moeDst).length < 500)
) {
  try {
    execFileSync(
      process.platform === 'win32' ? 'python' : 'python3',
      [path.join(ROOT, 'scripts', 'prepare-moe.py')],
      {
        cwd: ROOT,
        stdio: 'inherit',
      },
    );
  } catch {
    console.warn('Warning: could not unpack optional MOE dictionary shards (Python 3 required).');
  }
}
