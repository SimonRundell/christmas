# Operation Permafrost: Christmas Python Challenge Site

**Design document for a Claude agent build**
**Owner:** Simon Rundell, Programme Leader, Faculty of Cybersecurity and Information Technologies, Exeter College
**Audience for the site:** T-Level Digital Software Development students (16-19)
**Working title:** Operation Permafrost: The North Pole IT Emergency
**Proposed address:** `christmas.toolsforteaching.co.uk` (subdomain name is an open point, see section 14)
**Needed by:** live and smoke tested by Tuesday 15 December 2026, for use in next week's final lesson

---

## 0. How to use this document

Read the whole file before writing code. Anything marked **Decided** was settled with Simon and should not be re-opened. If you hit a real blocker, ask Simon, but batch everything into one message of five questions or fewer. For anything small, pick the sensible default and write it into a `DECISIONS.md` at the project root so he can review it later.

Simon's standing conventions apply throughout and are repeated in section 7 where they affect the build. Documentation, comments and written copy should read like a person wrote them: mixed sentence lengths, no em-dashes, and none of the stock phrases that make text sound machine-written.

---

## 1. Purpose and outcomes

On the last morning of term, each student works alone for about 2 to 2.5 hours on a set of Christmas-themed Python challenges. They write real Python, get instant feedback, collect points, and at the end download a PDF that rates their performance. They upload that PDF to a Teams Assignment.

The lesson is meant to be fun, but it is still a lesson. Each challenge exercises a skill the students already meet in the T-Level programme: string handling, list and dictionary processing, nested loops, parsing, validation, recursion, simple algorithms and basic classes. Cryptography and pattern matching are the flavour that makes it feel like a puzzle hunt rather than a worksheet.

Success looks like this:

- A student of average ability can open the site, understand what to do within two minutes, and be productively stuck on something within ten.
- A strong student cannot finish everything in the time, so there is always another puzzle to chase.
- A weaker student still collects points and a rank they are not embarrassed by, through partial credit and hints.
- Simon can look at a PDF and see quickly how a student did, and can tell if it has been edited.
- Nothing needs installing on the student machine, and nothing leaves the browser.

## 2. Scope

### 2.1 In scope (all **Decided**)

- Static single-page app: **Vite + React + JavaScript**. No TypeScript.
- **No backend.** No PHP, no MariaDB. Checking is client-side using hashed answers.
- Python runs **in the browser using Pyodide**, with a code editor and instant checks. Students can *also* download stub `.py` files and work in their own IDE, then bring their work back to the site to be checked.
- 12 core challenges in 3 tiers (4 easy, 5 medium, 3 hard) plus 3 bonus stretch challenges.
- Per-student **variants** of each challenge, so neighbours do not get identical data or answers.
- Three hints per challenge, each costing points.
- Festive **rank titles plus points**, with a per-challenge breakdown, shown on screen and in a downloadable **results PDF**.
- A tamper-evident **verification code** in the PDF, and a small verify page for Simon.
- Progress autosaved in the browser, with export and import as a safety net.
- Custom artwork produced through the Canva MCP connection (section 9).

### 2.2 Out of scope for this build

- Accounts, logins, a server-side leaderboard, or a live teacher dashboard. (A later version could add a small PHP endpoint for this. Do not build it now.)
- Any analytics, tracking, cookies or third-party network requests.
- A Content Security Policy header. Pyodide needs relaxed settings and there is no time to tune it. Revisit later.
- Mobile layout polish. It should not break on a tablet, but the target is a Windows college PC with Edge or Chrome.

### 2.3 Honest limits of client-side checking

Answers are hashed, so they are not sitting in the bundle as plain text. A determined student who reads the minified JavaScript, finds the salt and writes a brute-force script has beaten the system. That is a good outcome for a T-Level lesson and Simon is comfortable with it. The verify page (section 8.4) catches casual edits to the PDF and flags implausible results. It does not stop a determined cheat.

---

## 3. Story and tone

The framing is light and a little daft, written for 16 to 19 year olds, in British English.

**The premise.** It is the week before Christmas. Professor Permafrost, a disgruntled former sysadmin of the North Pole, has scrambled the workshop systems. The students are the emergency IT team, drafted in by Pixel, the overworked Chief Elf. Every challenge is one broken system. Fixing it earns points and brings the North Pole closer to being ready.

**Characters.** Invent them. Do not use the Grinch, Elf (the film), Rudolph, Frosty or anything else from a commercial franchise. The eight traditional reindeer from the 1823 poem (Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, Blitzen) are fine and are used in one challenge. Rudolph is not used. No song lyrics anywhere. The twelve days of Christmas counts are fine, as a counting problem only.

**Tiers as locations.**

| Tier | Location name | Feel |
|---|---|---|
| Easy | The Workshop Floor | Friendly, quick wins |
| Medium | The Sorting Office | Needs a plan |
| Hard | Control Tower | Take your time |
| Bonus | Permafrost's Vault | Optional, for people who finish early |

**Voice sample for the start page** (adapt, do not treat as final):

> Right, listen up. Somebody has been in the North Pole's servers and everything is a mess. The naughty list has no idea what it is. The sleigh logs are corrupted. The gift codes have stopped adding up. I need people who can read Python and keep calm. That is you. You have until the end of the morning. Pixel

Keep all copy short. A student should never face a wall of text. Briefs are under about 250 words each.

---

## 4. Learner experience

### 4.1 Pages and routes

Use `react-router-dom`. The `.htaccess` fallback in section 11 makes hard refreshes work.

| Route | Purpose |
|---|---|
| `/` | Start page: story, name and group entry, "how it works", browser check, Pyodide preloading progress |
| `/challenges` | Hub: live points, rank, session clock, cards for all challenges grouped by tier |
| `/challenge/:id` | A single challenge: brief, editor, console, checkpoints, hints |
| `/results` | Summary, rank badge, breakdown table, PDF download, export and import progress, reset |
| `/verify` | Teacher tool: paste or open a verification code and see the decoded result |
| `/about` | Credits, fonts, licence precis, asset licensing note |

### 4.2 Start page

- Fields: **Full name** (required) and **Group** (free text, for example "T2A"). Name is locked once the student starts. A small "Not you? Start again" link resets everything, with a confirmation.
- Shows a short "how it works" panel: all challenges are open from the start, points and hints, how to finish and submit.
- Starts loading Pyodide in the background as soon as the page opens, with a visible progress bar, so the first Run is not a long wait.
- Runs a **browser check**: `WebAssembly`, `Worker`, `localStorage` (inside try/catch) and `crypto.subtle`. If something fails, show a plain-English message and point the student to the IDE route (download the stubs, work locally, paste the answers).
- Chooses the student's **variant** (section 7.6) and stores it.

### 4.3 Hub

- Header strip: student name, live points, current rank title with badge, a session clock counting up, and time left against the configured session length. When the time is up, show a friendly banner saying "Time is up: download your PDF". Do not lock anything.
- Challenge cards grouped under the four location headings. Each card shows the icon, title, topic tags, points available, estimated minutes, and status: not started, in progress, partly done, solved.
- **Nothing is gated.** A stuck student can move on at any time. The tiers are a guide, not a path.
- A small "Download all starter files (.zip)" button for IDE users.

### 4.4 Challenge page

Two panes on a wide screen, stacked on a narrow one.

**Left pane (brief):**
- Title, tier badge, topic tags, estimated time.
- The story paragraph, then the task in plain steps, then worked examples.
- Checkpoint list with status ticks and points per checkpoint.
- Hints in an accordion. Each hint states its cost before it is revealed and asks for confirmation. Revealed hints stay revealed.
- "Download starter file" for this challenge's variant.

**Right pane (workbench):**
- CodeMirror editor preloaded with the stub.
- Buttons: **Run**, **Check my code**, **Reset to starter** (with confirm), **Load a .py file** (file picker), **Paste from clipboard**.
- Console with stdout and stderr. Tracebacks are trimmed so they only show the student's own lines, with line numbers matching the editor. Harness frames are hidden.
- For flag-type checkpoints, an answer box with a **Submit answer** button and a "Use last line of output" shortcut.
- Checkpoint results panel: pass or fail per checkpoint. For test checkpoints, show visible examples with expected against actual, and show only pass or fail for hidden cases.

**Behaviour details:**
- Run timeout of 5 seconds, test timeout of 10 seconds. On timeout the worker is terminated and recreated, and the student sees "Your code ran for too long. Is there an infinite loop?"
- Output is capped at around 20,000 characters.
- `input()` is replaced with a function that raises a friendly error: "This challenge does not need input()."
- Wrong flag answers have a short cooldown: 3 seconds after each wrong attempt, and 30 seconds after five wrong attempts on the same checkpoint. This stops guessing of short numeric answers.
- When every checkpoint is complete the challenge is marked solved, points are locked in, and the **Elf Notes** appear: a short explanation of the concept and one alternative approach. Elf Notes never contain a full solution.
- Tab key in the editor is indent. Show a one-line reminder that Escape then Tab leaves the editor, for keyboard users.

### 4.5 Results page and finishing

- Large rank badge and title, total points, percentage of core maximum, solved count, bonus count, hints used, total active time.
- Per-challenge table.
- **Download results PDF** (primary button), **Export progress** (JSON file), **Import progress** (JSON file).
- Plain instruction text, driven by config: "Upload the PDF to the Teams Assignment called X."
- The student can keep working after downloading and download again. The PDF always reflects the current state.

---

## 5. Challenge catalogue

All challenges are independent. All are open from the start. Python 3.9 compatible code only (see authoring rules, section 5.3).

### 5.1 Core challenges

Estimated times are for an average student and are deliberately generous in total: the full core set is around 215 minutes of work against a 150 minute session. Nobody should finish everything without hints. Playtest and adjust.

| # | ID | Title | Tier | Skills | What the student does | Est. min |
|---|---|---|---|---|---|---|
| 1 | `naughty-or-nice` | The Naughty-or-Nice Ledger | Easy | lists, tuples, selection, sorting | Write `nice_list(records)` returning the alphabetically sorted names whose good deeds beat their mischief. Then run it on the full ledger and report the count and the nicest name. | 10 |
| 2 | `caesar-card` | Caesar's Christmas Card | Easy | cryptography, strings, `ord` and `chr`, modulo | Write `decrypt(text, shift)`. The shift is unknown, so try all 25 and read the card. Submit the hidden final word. | 10 |
| 3 | `twelve-days` | Twelve Days, Many Gifts | Easy | loops, accumulators, simple maths | Write `gifts_on_day(n)` and `total_gifts(days)`. Submit the total for the variant's number of days. | 8 |
| 4 | `tree-printer` | Print the Tree | Easy | nested loops, string repetition, formatting | Write `build_tree(height)` returning a centred multi-line tree with a trunk. Variants change the ornament pattern. | 10 |
| 5 | `scrambled-reindeer` | Scrambled Reindeer | Medium | dictionaries, sets, `sorted`, pattern matching | Given 20 scrambled words, identify which are anagrams of the eight reindeer names, ignoring decoys. Submit the names in order of appearance. | 15 |
| 6 | `snowy-wordsearch` | Hidden in the Snow | Medium | 2D lists, direction vectors, bounds checking | Write `find_word(grid, word)` searching all eight directions and returning row, column and direction. Submit the location of the hidden word in the big grid. | 20 |
| 7 | `vigenere-vault` | The Vigenère Vault | Medium | cryptography, key cycling, preserving case and punctuation | Decrypt a message with the supplied keyword. Submit the hidden code word. | 20 |
| 8 | `sleigh-telemetry` | Sleigh Telemetry | Medium | text parsing, `split`, optional regex, try/except, dictionaries | Parse a log of about 500 lines with some corrupted entries. Submit `REGION:MAXSPEED:BADLINES`. | 20 |
| 9 | `gift-code-inspector` | Gift Code Inspector | Medium | pattern matching, validation, checksums | Write `is_valid(code)` for codes shaped like `XMAS-1234-AB-7` where the last digit is a weighted checksum. Submit the count of valid codes in the batch and the first valid one. | 20 |
| 10 | `rail-fence` | Rail Fence Riddle | Hard | cryptography, index arithmetic, zigzag generation | Write `rail_fence_decrypt(text, rails)`. Variants use 3 to 5 rails. Submit the plaintext. | 25 |
| 11 | `sleigh-route` | Route to the Roof | Hard | BFS, queues (`collections.deque`), 2D grids | Write `shortest_path(grid)` for a map with walls, start and goal. Return the step count, or -1 if unreachable. Submit the length for the full map. | 30 |
| 12 | `nested-presents` | Presents Within Presents | Hard | recursion, nested lists | Write `count_presents`, `max_depth` and `find_path` on arbitrarily nested boxes. Submit the depth and the index path to the golden ticket. | 25 |

### 5.2 Bonus challenges

Optional, 100 points each, same hint rules. They do not count towards the core maximum, so they can lift a student past 100%.

| ID | Title | Skills | What the student does | Est. min |
|---|---|---|---|---|
| `frequency-forensics` | Frequency Forensics | dictionaries, counting, sorting by value, substitution cipher | Break a monoalphabetic substitution cipher using letter frequency. The stub supplies `letter_frequencies` and `apply_key`. Hints reveal a few key letters. Submit the secret word. | 30 |
| `pack-the-sleigh` | Pack the Sleigh | recursion or `itertools`, optimisation | Write `best_value(items, capacity)` for a 0/1 knapsack. The variant data is chosen so the greedy "best value per kilo" approach gives the wrong answer. Item counts stay small (18 or fewer) so brute force is legal. | 30 |
| `elf-workshop` | The Elf Workshop | classes, inheritance, polymorphism | Complete a class hierarchy of elf types with different `toys_per_hour()` rules, plus a `Workshop.run_shift(hours)` method. Submit the total toys for the roster. | 25 |

### 5.3 Authoring rules for every challenge

1. **Python 3.9 compatible.** No `match` statements, no `X | Y` type unions, no features newer than 3.9. Students may be on older IDEs.
2. **Deterministic.** Any randomness uses a seeded generator supplied by the build tool. No `random` without a seed, no dates, no network.
3. **No `input()`.** Data is embedded in the stub or in a string constant.
4. **The stub fails by default.** Running tests against an untouched stub must not score any points. The build checks this.
5. **One clear deliverable per checkpoint.** If the brief needs more than about 250 words, split it.
6. **Stub style.** Module docstring explaining the story and the task, Google-style docstrings on every function, `TODO` markers where the student works, and an `if __name__ == "__main__":` block that runs the function on the embedded data and prints a result. Students can run it in an IDE unchanged.
7. **Test outputs must be JSON-serialisable.** Return lists, not tuples or sets (sort sets into lists). Avoid floats. Hidden expected values are compared by hash of the canonical JSON.
8. **Every challenge has three hints**, graded: a nudge to the concept, a description of the approach in plain words, then a near-complete skeleton with a few blanks.
9. **Elf Notes** explain the idea, name the topic in the student's course vocabulary, and give one alternative approach. No full solution code.
10. **Reference solution runs in under one second** on every variant.

### 5.4 Checkpoints

A challenge has one to three **checkpoints**. Each has a weight (the weights of a challenge sum to 100) and a kind:

- `tests`: the student writes a named function. The browser runs a list of cases against it. Visible cases show expected output. Hidden cases show only pass or fail. The checkpoint passes when all its cases pass.
- `flag`: the student runs their program on the challenge data and types the resulting answer. The answer is normalised and compared with a stored hash.

Splitting a challenge into checkpoints gives **partial credit**. A student whose function works on the examples but fails on edge cases still banks the basic checkpoint. For example, `caesar-card` has a `tests` checkpoint for `decrypt` (50) and a `flag` checkpoint for the hidden word (50).

Flag normalisation modes, chosen per checkpoint: `exact`, `trim`, `lower` (trim and lowercase), `digits` (digits only), `words` (lowercase, strip punctuation, collapse whitespace).

---

## 6. Scoring, hints and ranks

### 6.1 Points

| Tier | Base points |
|---|---|
| Easy | 50 |
| Medium | 100 |
| Hard | 150 |
| Bonus | 100 |

Core maximum is 4 x 50 + 5 x 100 + 3 x 150 = **1150**. With all three bonus challenges the absolute maximum is 1450.

Points for a challenge = base x (sum of weights of passed checkpoints / 100) x (1 minus hint penalty).

### 6.2 Hint penalty

Cumulative and capped, so any solved challenge keeps at least half its value.

| Hints revealed | Penalty on that challenge |
|---|---|
| 0 | 0% |
| 1 | 10% |
| 2 | 25% |
| 3 | 50% |

Wrong attempts carry no point penalty. They are counted and shown in the PDF, and the cooldown in 4.4 applies.

### 6.3 Ranks

Percentage is total points divided by the core maximum (1150). Thresholds live in config so Simon can tune them after playtesting.

| From | Rank title |
|---|---|
| 0% | Snowman in Training |
| 10% | Elf Apprentice |
| 25% | Toy Workshop Technician |
| 40% | Reindeer Wrangler |
| 55% | Sleigh Navigator |
| 70% | Chief Elf Engineer |
| 85% | Head of Santa's IT |
| 100% | Legend of the North Pole |

Sanity check: all easy and all medium with no hints is 700 points, about 61%, which lands on Sleigh Navigator. Reaching Legend needs essentially a clean sweep of the core set or core plus bonus work.

Each rank has a badge illustration (section 9).

### 6.4 Time

Time is recorded but not scored. For each challenge the app tracks **active time**: seconds while the challenge page is open and the browser tab is visible and focused. The PDF shows it, which helps Simon see where students struggled.

---

## 7. Technical design

### 7.1 Stack and conventions (all **Decided**)

- Scaffold with `npm create vite@latest` using the React JavaScript template. Keep its structure. React code in the project root (`src/`), not in a subfolder.
- JavaScript only. JSDoc on every function, component and hook.
- **One CSS file**, `src/index.css`. Delete `App.css`. No inline styles unless something genuinely cannot be done in the stylesheet (for example a width driven by a runtime value, and even then prefer a CSS custom property set from JS).
- Immediately after scaffolding, install the React review skill: `npx -y react-doctor@latest install` (pre-approved). Run its checks before calling a phase complete.
- `package.json` scripts: `dev`, `build`, `preview`, `build:challenges`, `check:hashes`.
- Config is read from `.config.json` at the project root. See 7.8 for how that works in a client-only app.
- Licence: CC BY-NC-SA 4.0 (section 13).
- **Local testing:** if port 5173 is already in use, an instance is already running. Test against it. Do not kill it and do not start another.
- This build has no PHP, so there is no `api/` folder and no `cors.php`. Do not create them.

Suggested dependencies (verify current versions when installing):

| Purpose | Package |
|---|---|
| Routing | `react-router-dom` |
| Editor | `@uiw/react-codemirror`, `@codemirror/lang-python` |
| Markdown briefs | `react-markdown` (no raw HTML allowed) |
| PDF | `@react-pdf/renderer`, loaded lazily with dynamic `import()` |
| Zip and compress | `fflate` |
| QR code (nice to have) | `qrcode-generator` |
| Python runtime | `pyodide`, self-hosted |

### 7.2 Project layout

```
/
  .config.json              build-time settings, not committed (commit .config.example.json)
  .htaccess                 SPA fallback, blocks config, wasm and cache rules
  index.html
  vite.config.js
  package.json
  README.md  DESIGN.md  DECISIONS.md
  public/
    pyodide/                self-hosted Pyodide files
    stubs/                  generated starter files, one per challenge per variant
    fonts/                  self-hosted woff2 and TTF (OFL fonts)
  src/
    main.jsx  App.jsx  index.css
    components/             Hub, ChallengeCard, Workbench, Console, HintList, RankBadge, ...
    pages/                  Start, Hub, Challenge, Results, Verify, About
    state/                  ProgressContext, reducer, persistence
    python/                 runner.js, pythonWorker.js, harness.py (as text)
    scoring/                points.js, ranks.js
    checking/               hash.js, normalise.js, checkpoints.js
    pdf/                    ResultsDocument.jsx, verification.js
    data/                   challenges.generated.json   (generated, committed)
    assets/                 artwork exported from Canva, plus SOURCES.md
  tools/
    build_challenges.py     authoring pipeline
    hash-vectors.json       shared test vectors for JS and Python hashing
  challenges-src/           PRIVATE authoring folder, see 7.7
```

`challenges-src/` holds reference solutions. Keep it out of `public/`, out of `dist/`, and out of any public repository.

### 7.3 State and persistence

A single React context with `useReducer`. Persist to `localStorage` under a versioned key, always wrapped in try/catch because storage can be empty or unavailable. Debounce writes (about 500 ms).

```js
/**
 * @typedef {Object} ChallengeProgress
 * @property {'unseen'|'open'|'partial'|'solved'} status
 * @property {string[]} passedCheckpoints   ids of passed checkpoints
 * @property {number} hintsUsed             0 to 3
 * @property {number} attempts              wrong plus right submissions
 * @property {number} wrongAttempts
 * @property {number} activeSeconds
 * @property {string} code                  the student's current editor contents
 * @property {number|null} firstOpenedAt    epoch ms
 * @property {number|null} solvedAt         epoch ms
 */

/**
 * @typedef {Object} Progress
 * @property {number} version               schema version, start at 1
 * @property {{name:string, group:string, startedAt:number}} student
 * @property {number} variant               chosen at start, see 7.6
 * @property {Object<string, ChallengeProgress>} challenges
 * @property {{snow:boolean, fontScale:number}} settings
 */
```

Export and import use the same JSON. On import, validate the version and shape, and refuse anything that does not match.

### 7.4 Python runner (Pyodide in a Web Worker)

- **Self-host Pyodide** under `public/pyodide/`. Do not load from a CDN, since the college network may block it and the page must make no third-party requests. Pin the latest stable release at build time and record the version in the README. Only the core files and standard library are needed. No extra packages, and no `micropip`.
- The core runtime is large (roughly ten megabytes uncompressed, much less when gzipped). Preload it from the start page and cache it with long-lived headers (section 11).
- Pyodide runs in a **dedicated worker**, `pythonWorker.js`, so that an infinite loop cannot freeze the page. The main thread owns a timer. On timeout it calls `worker.terminate()` and spins up a fresh worker.
- No `SharedArrayBuffer`, so **no cross-origin isolation headers are needed**. Do not add COOP or COEP.
- Worker messages, all JSON: `init`, `ready`, `run {code}`, `check {code, checkpoint}`, `stdout`, `stderr`, `result`, `error`.
- stdout and stderr are captured and streamed back. Cap total output.
- Tracebacks: catch the exception in the harness, drop frames that belong to the harness, and re-number lines so they match the editor.

**Test harness behaviour (Python side, shipped as text inside the app):**

1. `exec` the student code in a fresh namespace. If it fails to import or parse, report that as a single clear error.
2. Look up the named function. If missing, report "Function `x` not found. Check the name and spelling."
3. For each case, call the function with a `copy.deepcopy` of the arguments, so a student who mutates the input does not poison the next case.
4. Serialise the return value to canonical JSON: `json.dumps(value, sort_keys=True, separators=(",", ":"))`. If it cannot be serialised, fail that case with a helpful message ("Your function returned something I cannot compare, such as a set").
5. Compute `sha256(f"{salt}|{checkpointId}|{caseIndex}|{canonical}")` using `hashlib`.
6. Return per-case results to JavaScript, which compares the hash with the stored one. For visible cases the plain expected value is also stored, so the student sees expected against actual.

Each case runs in its own try/except. One crashing case must not hide the others.

### 7.5 Checking flags in the browser

- `src/checking/hash.js` exports `sha256Hex(string)`. Use `crypto.subtle.digest` when available. Provide a small pure-JS fallback, because `crypto.subtle` is missing on insecure origins and during some local testing.
- Hash input format is identical on both sides: `salt|checkpointId|normalisedAnswer`.
- `tools/hash-vectors.json` holds a few known inputs and outputs. `npm run check:hashes` verifies that the JS and Python implementations agree. This is the one automated test worth having, because a mismatch here silently breaks every challenge.

### 7.6 Variants

- Each challenge has `V` variants (config `variantCount`, default **3**). Variant data differs: shift values, messages, grids, ledgers, logs, numbers of days.
- The student's variant index is `parseInt(sha256Hex(salt + "|variant|" + normalisedName).slice(0, 8), 16) % V`, where `normalisedName` is trimmed, lowercased, with runs of spaces collapsed. It is computed once at start and stored.
- The stub file, the briefing examples and the stored hashes all follow the variant. The same student always sees the same data, even after a refresh or an import.
- If time gets tight, setting `variantCount` to 1 is the approved fallback.

### 7.7 Authoring pipeline (`tools/build_challenges.py`)

Authoring is done in Python, which suits the subject. Each challenge lives in a private folder:

```
challenges-src/01-naughty-or-nice/
  meta.json        id, tier, title, topics, estMinutes, story, brief (markdown),
                   hints [3], notes (markdown), checkpoints [...]
  generate.py      generate(rng, variant) -> dict of variant data
                   cases(rng, variant, data) -> list of test cases, each flagged visible or hidden
  stub.py.tmpl     the starter file, with {{placeholders}} filled from the data
  solution.py      reference solution, never shipped
```

The build script, for every challenge and every variant:

1. Seeds a generator deterministically from `salt`, challenge id and variant index.
2. Calls `generate` to get the data and `cases` to get test inputs.
3. Renders the stub into `public/stubs/<id>-v<n>.py`.
4. Runs `solution.py` against the data (subprocess, with a timeout) to obtain flag answers and test outputs.
5. Writes plain expected values for visible cases and hashes for everything else into `src/data/challenges.generated.json`.
6. **Self-checks:**
   - the reference solution passes every checkpoint on every variant, using the same harness code the browser uses;
   - the untouched stub passes none;
   - every stub and solution parses with `ast.parse(..., feature_version=(3, 9))`;
   - no answer appears in plain text in the generated JSON, other than visible-case expectations.
7. Fails loudly if any check fails.

The generated JSON is committed. Simon can re-run the pipeline to change a hint or regenerate with a new salt.

### 7.8 Configuration

`.config.json` at the project root, read by `vite.config.js` and the Python build tool, and **baked into the bundle at build time** through Vite's `define`. It is never served to the browser as a file. (A client-only app cannot keep anything secret at run time, so the point is simply that the file itself is not publicly fetchable, and `.htaccess` denies it as a second layer.) Commit a `.config.example.json` with placeholder values.

```json
{
  "eventName": "Operation Permafrost",
  "siteUrl": "https://christmas.toolsforteaching.co.uk",
  "salt": "change-me-before-build",
  "variantCount": 3,
  "sessionMinutes": 150,
  "submitInstructions": "Upload your PDF to the Teams Assignment called 'Christmas Challenge'.",
  "hintPenaltyPct": [0, 10, 25, 50],
  "rankThresholdsPct": [0, 10, 25, 40, 55, 70, 85, 100],
  "coreMaxPoints": 1150
}
```

Do not hard-code any of these values elsewhere. Check at build time that `coreMaxPoints` matches the sum of the core challenges' base points and fail the build if not.

---

## 8. Results PDF and verification

### 8.1 Generation

Preferred: `@react-pdf/renderer`, imported lazily when the student clicks the button. If it fights Vite, fall back to `pdf-lib` and do not spend more than an hour deciding. As a last resort, provide a print stylesheet and `window.print()` on the results page.

File name: `Christmas-Challenge-Results-Firstname-Surname.pdf`, with anything other than letters, digits and hyphens removed.

### 8.2 Contents

**Page 1**
- Festive header banner (Canva artwork).
- Student name, group, date and time generated, session length.
- Rank badge and title, large. Total points, percentage of core maximum.
- Summary line: challenges solved out of 12, bonus solved out of 3, hints used, total active time.
- Breakdown table, one row per challenge: tier, title, checkpoints passed, hints used, wrong attempts, active time, points. Solved, partial and not attempted should be distinguishable by text as well as colour.
- A short, positive closing line chosen from a few written variants by rank.

**Appendix pages (on by default, with a checkbox to leave them out)**
- Each solved or partly solved challenge's submitted code in Courier, with the challenge title above it. This gives Simon evidence to read when marking and costs nothing to produce.

**Last page footer**
- The verification code (8.3) as a monospace block, and a clickable link to `https://…/verify#<code>`. If `qrcode-generator` is in, a small QR of the same link.
- The code is also written into the PDF metadata (keywords or subject field).

### 8.3 Verification code

- Payload, compact JSON: student name, group, variant, start and generation times (epoch seconds), build version, and for each challenge `[index, checkpointMask, hintsUsed, attempts, activeSeconds]`, plus total points.
- Compress with `fflate` `deflateSync`, encode as base64url, append `.` and the first 16 hex characters of `sha256(payload + salt)`.
- The verify page does the reverse and **recomputes the points** from the per-challenge data using the public scoring rules.

### 8.4 Verify page (for Simon)

Paste a code, or arrive from the link in the PDF. The page shows:

- the decoded student, group and variant;
- the breakdown table, rebuilt from the payload;
- a **checksum status**: matches or does not match;
- **plausibility flags**, each shown plainly in words: points that do not match the recomputed value; a hard challenge solved in implausibly few active seconds; zero recorded attempts on a solved challenge; an unusually high number of wrong attempts; a generation time before the start time; a variant that does not match the one derived from the name.

State on the page that this is tamper-evident, not tamper-proof.

---

## 9. Visual design and the Canva brief

### 9.1 Look and feel

Cosy winter night, not a cartoon explosion. Dark navy backgrounds with warm lights, cream panels for reading, and clear contrast throughout.

| Role | Colour |
|---|---|
| Night navy (background) | `#0B1F3A` |
| Deep blue (panels on dark) | `#14335C` |
| Snow white (text on dark) | `#F7FAFC` |
| Cream (reading panels) | `#FFF8E7` |
| Holly green (easy, success) | `#1F7A4D` |
| Gold (medium, highlights) | `#F2B544` |
| Berry red (hard, alerts) | `#B3202F` |
| Ink (text on cream) | `#1B2433` |

Gold is for use on dark backgrounds only. Berry red text on navy fails contrast, so use it as a fill with light text. Check every text and background pair against **4.5:1** with a contrast tool before sign-off.

Tiers are distinguished by **shape and label as well as colour**: one, two or three bauble icons, plus the word Easy, Medium or Hard.

**Type.** Body: `"Trebuchet MS"` first in the stack, with a self-hosted OFL humanist sans such as Fira Sans behind it. Headings: **Mountains of Christmas** (SIL Open Font Licence, self-hosted, confirm the licence file when downloading). Code and the editor: `"Courier New"`, then `Courier`, then `monospace`. Trebuchet MS cannot be embedded in the PDF for licensing reasons, so the PDF body uses the bundled OFL sans, headings use Mountains of Christmas, and code uses the built-in Courier.

**Motion.** A light CSS-only snowfall behind the start page and hub, at most about 40 flakes, with a visible toggle. Disabled automatically under `prefers-reduced-motion`. A small celebratory animation when a challenge is solved, also honouring reduced motion. No heavy canvas work: college machines are modest.

### 9.2 Asset list for Canva

Use the Canva MCP tools to build these. Start with `list-brand-kits` in case Simon already has a palette set up, then check the available designs and elements with `search-designs` and the design tools.

**Style rule: hand-assembled, not generated.** Compose the pieces from Canva's own element library in one consistent flat vector style: simple shapes, limited palette locked to the colours above, a little texture at most. **Do not use the `generate-image` tool and do not use AI-generated imagery.** No photographs of people. Aim for something a good teacher with a sense of humour would have drawn, not stock clip art in six different styles. Characters are original (section 3).

| Asset | Size | Notes |
|---|---|---|
| Logo lockup "Operation Permafrost" | 1200 x 400, transparent | Wordmark with a snowflake or sleigh motif |
| Start page hero banner | 2400 x 700 | North Pole workshop at night, windows glowing |
| Rank badges x 8 | 512 x 512, transparent | One per rank, clearly escalating, titles baked into the design or left plain so text is live |
| Tier icons x 3 | 128 x 128 | One, two, three baubles |
| Challenge icons x 15 | 256 x 256, transparent | One per challenge, same family. Easy to read at 64 px |
| Location banners x 4 | 1600 x 300 | Workshop Floor, Sorting Office, Control Tower, Vault |
| PDF header banner | 1240 x 240 | A4 width at 150 dpi |
| Favicon | 512 x 512 and SVG if available | Snowflake or bauble |
| Optional corner ornaments | SVG or PNG | Holly sprigs, strings of lights, used sparingly |

**Export rules.** Prefer SVG where the account allows it, otherwise PNG at 2x. Compress PNGs (`oxipng` or similar) and clean SVGs (`svgo`). Keep the total image weight sensible: the hub should load quickly on a shared college connection.

**Record keeping.** In `src/assets/SOURCES.md` list every asset with its Canva design link and export date so Simon can edit it later. Give every image meaningful `alt` text, or an empty `alt` if purely decorative.

**Review step.** Before wiring the art into the build, send Simon the Canva share links for a quick look. Do not block the build on this. Use clean placeholder shapes until the art is approved, so the rest of the work is never waiting.

**Licensing note.** Canva's content licence does not let artwork be redistributed as reusable files under an open licence. Mark all artwork in `src/assets/` as **excluded from the CC licence**: all rights reserved to the respective owners, used here under the Canva Content License Agreement. Say so on the About page and in the README. Confirm Simon is happy with this (section 14).

---

## 10. Accessibility, performance and privacy

**Accessibility (aim for WCAG 2.1 AA)**
- Fully keyboard operable, visible focus styles, logical tab order, skip-to-content link.
- Do not rely on colour alone for status or tier.
- Console updates announced politely to screen readers (`aria-live="polite"`).
- Font size control (three steps) and a high-contrast editor theme option. Some of these students will have specific needs and a readable layout matters more than clever styling.
- The Escape-then-Tab note for the editor (4.4).
- Respect `prefers-reduced-motion` everywhere.

**Performance**
- Code-split the Python worker, the editor and the PDF library. Target an initial JavaScript payload under roughly 300 KB gzipped, excluding Pyodide.
- Thirty students may load Pyodide in the same few minutes from shared hosting. The preload on the start page spreads the cost, and the IDE route is the fallback if the network struggles.
- Target browsers: current Edge and Chrome on Windows, current Firefox. Test on the real college build if at all possible (section 12.3).

**Privacy**
- No data leaves the browser. No analytics, no cookies, no third-party requests (fonts and Pyodide are self-hosted).
- The student's name and group exist in local storage, in an exported progress file and in the PDF, and nowhere else.
- Say this in one plain sentence on the start page.

---

## 11. Deployment

Static hosting only. Hostinger and Dreamhost are both fine.

1. Create the subdomain and point its document root at an empty folder. Make sure HTTPS is active (needed for `crypto.subtle`).
2. `npm run build:challenges && npm run build`.
3. Upload the contents of `dist/` (including `public/pyodide`, `stubs`, `fonts`) and the root `.htaccess`.
4. Confirm `https://<site>/.config.json` returns 403 or 404, and that a hard refresh on `/challenges` still loads the app.

**`.htaccess`** (the first block is Simon's standard SPA fallback, kept verbatim; the rest is additional):

```apache
RewriteEngine On

# Let real files/directories (including /api/*) resolve normally.
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# Everything else falls back to index.html so React Router can handle
# client-side routes (e.g. a hard refresh).
RewriteRule ^ index.html [L]

# Never expose configuration or version-control files.
<FilesMatch "^\.(config\.json|config\.example\.json|git.*|env.*)$">
  Require all denied
</FilesMatch>

# WebAssembly and JSON types.
AddType application/wasm .wasm
AddType application/json .json

# Compression.
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json application/wasm
</IfModule>

# Long cache for the self-hosted Python runtime and fonts.
<IfModule mod_headers.c>
  <FilesMatch "\.(wasm|zip|woff2|ttf)$">
    Header set Cache-Control "public, max-age=2592000, immutable"
  </FilesMatch>
</IfModule>
```

Because the fallback rule fires only when the file is not real, also put the `FilesMatch` block above the rewrite rules if testing shows a request for `.config.json` slipping through. The test in step 4 is what decides.

---

## 12. Build plan for the agent

Work in phases. Each phase ends with something runnable. If time runs short, cut from the bottom of section 12.4.

### 12.1 Phases

**Phase 1: skeleton and the hard parts (aim: day 1)**
- Scaffold Vite React JS, install `react-doctor`, set up the single CSS file, router and state context with persistence.
- Pyodide self-hosted, worker, runner, timeout and restart, traceback trimming.
- Harness, hashing, flag normalisation, `check:hashes`.
- One complete challenge end to end (`caesar-card`), including its stub download and both checkpoint kinds.
- Minimal results page and a plain working PDF.

**Phase 2: the content pipeline (aim: day 2 and 3)**
- `build_challenges.py` with all self-checks.
- All 12 core challenges authored, three variants each, with briefs, hints and Elf Notes.
- Hub, challenge page, hints with confirmation, cooldowns, scoring and ranks.

**Phase 3: look, feel and finish (aim: day 4)**
- Start page, story copy, browser check, preloading.
- Canva artwork, snow toggle, solved animation, font controls, a11y pass.
- Full PDF design, appendix code, verification code, verify page.

**Phase 4: stretch (only if the above is solid)**
- Three bonus challenges.
- QR code in the PDF.
- Zip download of all stubs.

### 12.2 Cut order if time is short

1. QR code
2. Bonus challenges `pack-the-sleigh` and `elf-workshop` (keep `frequency-forensics` only if it is quick)
3. Appendix code in the PDF
4. Snowfall and solved animation
5. Variants (set `variantCount` to 1)

Never cut: the checkpoint and hint scoring, the PDF, partial credit, the IDE route, the accessibility basics.

### 12.3 Smoke tests

Simon supervises and runs all other testing. Do **smoke tests only**, and do not spend tokens on large end-to-end suites. If a browser tool is available, drive the running build through this list once per phase milestone:

1. Start page loads, the browser check passes, Pyodide preload reaches 100%.
2. Enter a name, land on the hub, and see 12 core cards plus the bonus group.
3. Open `caesar-card`, run the stub, see output with no harness noise in any traceback.
4. Paste in the reference solution (from the private folder), Check, and see both checkpoints pass and points appear.
5. Reveal a hint, confirm the cost shows and the points change.
6. Download the PDF, open it, and confirm name, rank, table and verification link are present.
7. Paste the code into `/verify` and confirm the checksum matches and no flags are raised.
8. Hard refresh on `/results` loads the app, and progress survives a reload.
9. An infinite loop (`while True: pass`) times out without freezing the page.
10. `https://<site>/.config.json` is not reachable.

Suggest more automated testing where it would genuinely help (the hash vectors are the obvious case), but leave it to Simon to approve anything larger.

### 12.4 Pre-lesson checks for Simon (give him this list when done)

- Open the live site on a college lab PC. Confirm the Pyodide preload completes and a Run works. If the college filter blocks WebAssembly, the IDE route is the plan B.
- Play through four or five challenges yourself and tune the base points, the estimated times and the rank thresholds in `.config.json`.
- Create the Teams Assignment and make sure its name matches `submitInstructions`.
- Have students use the same browser they test with, and tell them not to clear site data or use a private window.

---

## 13. Licence

Unless there is a compelling reason otherwise, the software and puzzle text are released under **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**.

**In short.** You may copy and redistribute the material in any medium or format, and remix, adapt and build on it, as long as you:

- **give credit** to the creator, provide a link to the licence, and say if you made changes;
- use it for **non-commercial** purposes only;
- **share alike**: if you remix or build on it, you must distribute your contributions under the same licence;
- add **no extra legal or technical restrictions** that stop others doing what the licence allows.

This is a plain-English summary and not a substitute for the licence itself.

- Human-readable summary: https://creativecommons.org/licenses/by-nc-sa/4.0/
- Full legal code: https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode

**Exclusions.** Canva artwork (section 9), the OFL fonts and the Pyodide runtime keep their own licences. List them on the About page. The private `challenges-src/` folder with reference solutions is not distributed.

Put a short licence notice in the README, in the footer and on the About page, each linking to the pages above.

---

## 14. Open points for Simon

None of these block the build. The agent should use the stated default and record it in `DECISIONS.md`.

| Point | Default used |
|---|---|
| Subdomain name | `christmas.toolsforteaching.co.uk` |
| Host (Hostinger or Dreamhost) | Either works, static files only |
| Teams Assignment name | "Christmas Challenge" |
| Group entry | Free text, not a fixed list |
| Appendix code in the PDF | On by default, with an opt-out checkbox |
| Canva artwork excluded from CC licence | Yes, as in section 9.2 |
| Student Python version in their IDE | Assume 3.9 or newer |
| Playtest and tune points and ranks | Simon, after the first working build |

A small note on naming: the licence you usually write as "NC-BY-SA" is formally **BY-NC-SA** (Attribution, NonCommercial, ShareAlike). The document uses the official form so the links and the badge text match.
