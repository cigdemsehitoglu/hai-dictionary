# Hai Browser Extension

Hover over Chinese text on any webpage to see pinyin and English meanings offline, and press `S` to save words and send them to the Hai desktop app (`hai://save?...`).

## Build

```bash
npm run extension
```

This outputs:

- `release/hai-browser-extension/` and `release/hai-browser-extension.zip` (Chrome, Edge, Brave, Arc)
- `release/hai-extension-firefox/` and `release/hai-extension-firefox.zip` (Firefox MV3)

## Store Publishing Notes

- **Privacy:** Zero network requests, zero analytics, zero third-party telemetry. Only requests the `storage` permission to save your word list and toggle state locally.
- **Chrome Web Store:** Upload `release/hai-browser-extension.zip`.
- **Firefox Add-ons (AMO):** Upload `release/hai-extension-firefox.zip` (add-on ID `hai-dictionary@nohov.github.io`).
