# Operation Permafrost: The North Pole IT Emergency

A Christmas-themed Python challenge site for T-Level Digital Software Development students at Exeter College. See [DESIGN.md](DESIGN.md) for the full design brief and [DECISIONS.md](DECISIONS.md) for defaults taken during the build.

## Stack

React + Vite + JavaScript, no backend. Python runs in the browser via a self-hosted [Pyodide](https://pyodide.org/) (no CDN), in a dedicated Web Worker so an infinite loop can't freeze the page. The code editor is [Monaco](https://microsoft.github.io/monaco-editor/), bundled locally (no CDN).

## Getting started

```
npm install
npm run build:challenges   # authors challenge content from challenges-src/ (needs Python 3.9+)
npm run dev
```

Copy `.config.example.json` to `.config.json` before building for real use; the committed `.config.json` in this repo (gitignored) holds a placeholder dev salt only.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |
| `npm run lint` | oxlint |
| `npm run build:challenges` | Runs `tools/build_challenges.py`: generates stubs and `src/data/challenges.generated.json` from `challenges-src/` |
| `npm run check:hashes` | Confirms the JS and Python SHA-256 hashing agree (the one automated test worth having — DESIGN.md 7.5) |

## Changelog

### 0.2.0

- **Code editor:** replaced CodeMirror with Monaco (`src/components/CodeEditor.jsx`). It is bundled locally so it works on networks that block CDNs. The high-contrast setting now uses Monaco's built-in `hc-black` theme. To leave the editor with the keyboard, press Ctrl+M then Tab (Escape no longer works for this). The challenge page chunk is now about 2.8 MB (about 720 KB gzipped), loaded only on that route.
- **Answer box:** the "Flag answer" box is now "Your answer to submit", with a plain-English instruction and an example for each challenge. These come from the new `prompt` and `example` fields on each flag checkpoint in `challenges-src/*/meta.json`, passed through by `tools/build_challenges.py`. The wrong-answer message now reminds students to type only what the instructions ask for.
- **Fixed, 07 Vigenère Vault:** the stored answer was the last word of the message instead of the hidden code word, so correct solutions were marked wrong. Answers are now `frostlight`, `parcel` and `snowbell` for the three variants.
- **Clarified:** 04 Tree Printer (spaces and newlines are not counted), 08 Sleigh Telemetry (region in capitals), 09 Gift Code Inspector (code exactly as shown), 12 Nested Presents (colon and hyphens, no spaces) and 13 Frequency Forensics (the answer is the last word of the final sentence).
- Challenges 08, 09 and 12 compare answers exactly, including case and spacing.
- Remember to run `npm run build:challenges` after pulling, as the generated challenge data and stubs changed.

### 0.1.0

- First build of the site: 15 challenges, in-browser Python via Pyodide, progress tracking and PDF results.

## Licence

Released under [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/). You may share and adapt this work with credit, for non-commercial use only, and any adaptation must carry the same licence. Full terms: https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode

Canva artwork, once added, is excluded from this licence (DESIGN.md 9.2, 13): all rights reserved to the respective owners, used under the Canva Content License Agreement. The Pyodide runtime and any self-hosted OFL fonts keep their own licences.
