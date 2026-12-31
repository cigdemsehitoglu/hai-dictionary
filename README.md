<div align="center">

<img src="build/icon-128.png" width="96" alt="Hai icon">

# Hai 海

**A free, open source Chinese dictionary for Mac, Windows, Linux, and the browser.**
Look words up, draw characters, read PDFs/EPUBs, and study with FSRS flashcards or Anki. Works offline, with no account.

**[Download](#install)** &nbsp;·&nbsp; **[Try it in your browser](https://nohov.github.io/hai-dictionary/app/)** &nbsp;·&nbsp; **[Browser extension](extension/README.md)**

<picture><source media="(prefers-color-scheme: dark)" srcset="launch/shots/main-dark.webp"><img src="launch/shots/main.webp" alt="Searching for xihuan shows 喜欢, its meaning and example sentences"></picture>

</div>

<table>
<tr>
<td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/draw-dark.webp"><img src=".github/readme/draw.webp" alt="A quickly drawn 好, with 好 as the first match"></picture><br><b>Draw it</b><br>Can't type a character? Write it with your mouse—joined strokes work offline.</td>
<td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/reader-dark.webp"><img src=".github/readme/reader.webp" alt="A Chinese story with unknown words marked"></picture><br><b>Read it</b><br>Open a PDF, EPUB, DOCX or TXT. The words you don't know are marked.</td>
<td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/study-dark.webp"><img src=".github/readme/study.webp" alt="A flashcard for 安静 with its pinyin and meaning"></picture><br><b>Remember it</b><br>FSRS flashcards built in, plus one-click AnkiConnect push and Anki export.</td>
</tr>
</table>

- **339,000 entries**, each linked to the dictionary it came from (about 77,000 literary entries are explained only in Chinese)
- **Forgiving search**: characters, pinyin, zhuyin, English, typos, first letters (`xh`), or a description like `"feeling homesick"`
- **More than Mandarin**: Cantonese, plus Hokkien, Teochew, Hakka, Shanghainese and others
- **Anki & Pleco friendly**: import Pleco text exports, send decks straight to Anki via AnkiConnect, or export Anki `.txt` files
- **Private & offline**: what you type, draw and open stays on your computer; optionally mirror decks to an iCloud Drive, Dropbox, or Syncthing folder
- **Screen OCR & quick lookup**: look up copied text or capture Chinese from your screen on Mac and Windows

## Install

| Platform | Needs | Get it |
|---|---|---|
| **Mac** | Apple silicon (M1+) or Intel | [Download `.dmg`](https://github.com/nohov/hai-dictionary/releases/latest) |
| **Windows** | 64-bit (Windows 10/11) | [Download `.exe`](https://github.com/nohov/hai-dictionary/releases/latest) |
| **Linux** | x86_64 | [Download `.AppImage` or `.deb`](https://github.com/nohov/hai-dictionary/releases/latest) |
| **Browser / Phone** | Any modern browser (offline PWA) | [Open Hai](https://nohov.github.io/hai-dictionary/app/) |
| **Browser extension** | Chrome, Edge, or Firefox | [Download extension](https://github.com/nohov/hai-dictionary/releases/latest) ([docs](extension/README.md)) |

Your computer will warn you the first time on Mac or Windows, because Hai isn't code-signed yet. [Here is how to open it](https://nohov.github.io/hai-dictionary/#install). Package manager manifests (Homebrew, Winget, DFSG-free Linux builds) live in [packaging/](packaging/README.md).

## Is this Pleco for PC?

No. Pleco has no Windows, Mac or web version, and Hai is a separate, independent app that isn't connected with Pleco Software. Hai can import your Pleco flashcards, but it has no native phone app, paid dictionaries, or studio-recorded audio. See [what works on a computer](https://nohov.github.io/hai-dictionary/pleco-for-pc/), [in a browser](https://nohov.github.io/hai-dictionary/pleco-web-version/) and [how the alternatives compare](https://nohov.github.io/hai-dictionary/pleco-alternatives/).

## Help out

- [Report a problem or suggest a feature](https://github.com/nohov/hai-dictionary/issues/new/choose)
- [Join Discussions](https://github.com/nohov/hai-dictionary/discussions)
- [Build and contribute to Hai](CONTRIBUTING.md) — look for [`good first issue`](https://github.com/nohov/hai-dictionary/labels/good%20first%20issue) labels to jump in

## License

The code is [GPL-3.0](LICENSE). The dictionary data keeps its own licenses, listed in [NOTICES.md](NOTICES.md). Set `HAI_FREE_ONLY=1` when building to exclude non-DFSG (`CC BY-ND`) data.
