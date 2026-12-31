**Downloads:**
- **Mac (Apple silicon, M1+):** `Hai-0.3.0-mac.dmg`
- **Mac (Intel):** `Hai-0.3.0-mac-intel.dmg`
- **Windows (64-bit):** `Hai-0.3.0-setup.exe`
- **Linux (x86_64):** `.AppImage` or `.deb`
- **Browser extension:** `hai-browser-extension.zip` (Chrome/Edge) or `hai-extension-firefox.zip` (Firefox)

**New in 0.3.0**
- **FSRS-4.5 flashcards:** Upgraded spaced repetition scheduling with automatic migration from older cards.
- **Anki integration:** Push decks straight to Anki via AnkiConnect (`127.0.0.1:8765`), or export Anki 2.1.54+ `.txt` files with tone colors, decks, and tags preserved.
- **Folder-backed sync (desktop):** Point Hai at an iCloud Drive, Dropbox, or Syncthing folder in Settings to mirror and sync cards across computers.
- **Offline browser app (PWA) & faster startup:** The browser version caches offline after the first visit and loads examples and regional readings progressively after first paint.
- **Windows offline screen OCR:** "Read text on screen" now works on Windows 10/11 (via built-in Windows OCR) in addition to macOS.
- **Linux & Intel Mac builds:** Automated releases for Linux (`AppImage` / `.deb`) and Intel Macs, plus Firefox MV3 extension packages.
- **Manual update checker & improved voice handling:** Opt-in "Check for Updates…" in Settings/menu (no background tracking) and clearer Chinese voice setup guidance across macOS, Windows, and Linux.

**Known limits**
- Desktop installers are not code-signed yet, so macOS and Windows will show a first-run security warning. [Opening instructions](https://nohov.github.io/hai-dictionary/#install).
- Spoken words use your computer's own voices (Mandarin and Cantonese).
- Screen OCR is available on macOS and Windows (Linux Wayland OCR is tracked in #3).
