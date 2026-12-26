# Helping with Hai

**Found a problem?** [Open an issue](https://github.com/nohov/hai-dictionary/issues/new/choose). A wrong meaning is best fixed at its source: every definition in Hai links to where it came from.

**Changing the code?** You need Node 24 or newer.

    npm install
    npm start        # build and open the app
    npm test         # must pass; GitHub runs it on every pull request

- `src/` is the app, `electron/` the desktop window, `extension/` the browser extension, `scripts/` the data builders and tests, `launch/` the website.
- `public/data/` is generated. Change `scripts/build-data.py` and its helpers, not the files.
- `main` is the code. `gh-pages` is the finished website and is replaced on every release, so don't edit it.
- `npm run site` needs the maintainer's own release script and won't run on your computer.

**Three rules**

1. Never write definitions, readings or word lists by hand. Everything comes from a published source with a license that allows it, listed in [NOTICES.md](NOTICES.md).
2. Nothing the user types, draws or opens leaves their computer.
3. For a larger change, open an issue first so you don't do work that can't be merged.

By contributing you agree that your code is released under [GPL-3.0](LICENSE).
