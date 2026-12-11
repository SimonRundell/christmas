# Operation Permafrost: The North Pole IT Emergency

A Christmas-themed Python challenge site for T-Level Digital Software Development students at Exeter College. See [DESIGN.md](DESIGN.md) for the full design brief and [DECISIONS.md](DECISIONS.md) for defaults taken during the build.

## Stack

React + Vite + JavaScript, no backend. Python runs in the browser via a self-hosted [Pyodide](https://pyodide.org/) (no CDN), in a dedicated Web Worker so an infinite loop can't freeze the page.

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

## Licence

Released under [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/). You may share and adapt this work with credit, for non-commercial use only, and any adaptation must carry the same licence. Full terms: https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode

Canva artwork, once added, is excluded from this licence (DESIGN.md 9.2, 13): all rights reserved to the respective owners, used under the Canva Content License Agreement. The Pyodide runtime and any self-hosted OFL fonts keep their own licences.
