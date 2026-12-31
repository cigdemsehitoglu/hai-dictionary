# Packaging & Distribution

This folder holds package manager manifests for distributing Hai across macOS, Windows, and Linux.

## Homebrew Cask (macOS)

1. Once a release has both `Hai-<ver>-mac.dmg` and `Hai-<ver>-mac-intel.dmg`, compute SHA-256 hashes:
   ```bash
   shasum -a 256 Hai-*-mac*.dmg
   ```
2. Update `version` and `sha256` in `packaging/homebrew/hai.rb`.
3. Submit to `homebrew-cask` (once the repository meets Homebrew's notability threshold, typically 75+ stars or 30+ forks) or host your own tap at `nohov/homebrew-tap`:
   ```bash
   brew install --cask nohov/tap/hai
   ```

## Winget (Windows)

Generate and submit a PR to `microsoft/winget-pkgs` with Microsoft's official CLI:

```powershell
wingetcreate new https://github.com/nohov/hai-dictionary/releases/download/v0.2.1/Hai-0.2.1-setup.exe
```

## Linux (AppImage, .deb, DFSG-free builds)

- Standard builds are created automatically by `.github/workflows/release.yml` on `v*` tags (`Hai-<ver>-linux-x86_64.AppImage` and `Hai-<ver>-linux-amd64.deb`).
- For strict DFSG-free packaging (Debian, Fedora, Flathub) that excludes Taiwan's Ministry of Education dictionary (`CC BY-ND 3.0 TW`), set:
  ```bash
  HAI_FREE_ONLY=1 npm run prepare-assets
  HAI_FREE_ONLY=1 npm run data
  ```
