# Contributing to Hai

Thanks for your interest in helping build Hai!

**Found a problem?** [Open an issue](https://github.com/nohov/hai-dictionary/issues/new/choose). A wrong dictionary definition is best fixed at its source: every entry in Hai links directly to where it came from.

## Quick start

You need **Node 20 LTS or newer** (tested on Node 20, 22, and 24). Python 3 is only needed if you rebuild dictionary data from `data-src/`.

```bash
npm install          # installs packages and populates strokes/cmaps into public/
npm start            # build and launch the Electron app
npm test             # unit tests (search, parts, FSRS, Anki export, handwriting)
npm run format:check # verify Prettier formatting (fix with `npm run format`)
```

## Build targets

```bash
npm run mac          # release/Hai-<ver>-mac.dmg (Apple silicon)
npm run mac:intel    # release/Hai-<ver>-mac-intel.dmg (Intel Mac)
npm run win          # release/Hai-<ver>-setup.exe (Windows x64)
npm run linux        # release/Hai-<ver>-linux-x86_64.AppImage & .deb
npm run extension    # Chrome/Edge & Firefox MV3 extensions in release/
npm run site         # full website + guides into launch/site/
npm run data         # rebuild public/data from data-src/ (Python 3)
npm run ocr          # rebuild the macOS Vision OCR helper (needs Xcode CLI tools)
```

### Integration tests (real Electron window)

```bash
npx electron scripts/smoke.cjs <fixtures> <screenshots>
npx electron scripts/ux.cjs
PART=0 npx electron scripts/layout.cjs <screenshots>   # PART=1 for the second half
npx electron scripts/website.cjs                       # after `npm run site`
npx electron scripts/guides.cjs                        # after `npm run site`
```

### Strictly DFSG-free builds (Linux packagers)

Taiwan's Ministry of Education dictionary (`data-src/moe-revised.zip`) is licensed `CC BY-ND 3.0 TW`. To build Hai without `CC BY-ND` data:

```bash
HAI_FREE_ONLY=1 npm run prepare-assets
HAI_FREE_ONLY=1 npm run data
```

## Repository layout

- `src/` — React + TDesign UI, dictionary engine (`dict.js`), FSRS scheduler (`srs.js`), Anki integration (`anki.js`), handwriting (`draw.js`, `ink.js`), reader (`Reader.jsx`, `files.js`).
- `electron/` — Desktop main process (`main.cjs`), preload bridge (`preload.cjs`), macOS Vision OCR (`ocr.swift`), Windows WinRT OCR (`ocr-win.ps1`).
- `extension/` — Chrome/Edge and Firefox hover-lookup browser extension.
- `scripts/` — Data pipeline, site builder, and unit/E2E tests.
- `launch/` — Website template, copy (`launch.json`), and screenshots.
- `packaging/` — Homebrew Cask, Winget, and Linux packaging manifests.
- `public/data/strokes/`, `public/cmaps/`, `public/data/moe/` — Generated on `npm install` (not committed to git).

## Three rules

1. **No hand-written dictionary data.** Everything comes from a published source with a compatible license listed in [NOTICES.md](NOTICES.md).
2. **Local-first privacy.** Nothing the user types, draws, or opens leaves their computer. (AnkiConnect talks only to `127.0.0.1:8765`, and update checks only run when the user asks.)
3. **Open an issue first for large changes** so we can align before you invest time.

Please run `npm run format` and `npm test` before opening a pull request. By contributing, you agree that your code is released under [GPL-3.0](LICENSE) and abide by the [Code of Conduct](CODE_OF_CONDUCT.md).
