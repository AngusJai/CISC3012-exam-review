# CISC3012 Exam Review Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a multi-page static bilingual study site for UM CISC3012 (Ch1–Ch6) with in-page PPT对照, ~132 annotated MCQs, one Ch6 written answer module, progress/wrong-book via localStorage, then deploy to GitHub + Cloudflare Pages.

**Architecture:** Pure static HTML pages share one CSS file and one JS MCQ/progress engine. Chapter teaching notes and PPT对照 live in HTML. MCQ banks and the Ch6 written module live in JSON under `assets/data/`, loaded at runtime. No build step.

**Tech Stack:** HTML5, CSS3, vanilla JS (ES modules optional but plain scripts preferred for zero tooling), JSON data files, GitHub, Cloudflare Pages.

## Global Constraints

- English primary, Chinese support under each block (never Chinese-only primary).
- No PPT download CTA; PPT becomes in-page EN↔ZH对照 cards.
- Written long-answer: **only** the Ch6 Logical Agent question (a)+(b).
- Midterm-style MCQs: options a–e, often All Above / None Above; every item has answer + annotation.
- localStorage keys: `cisc3012.progress`, `cisc3012.wrong`.
- No React/Next/build pipeline.
- Content must be grounded in course PPT extracts under `/Users/angusche/Desktop/UMAC/CISC3012/ppt-extract/*-clean.txt`.
- Repo root: `/Users/angusche/Desktop/UMAC/CISC3012/CISC3012-exam-review`.

## File Structure (locked)

```
CISC3012-exam-review/
├── index.html
├── ch1.html
├── ch2.html
├── ch3.html
├── ch4.html
├── ch5.html
├── ch6.html
├── practice.html
├── assets/
│   ├── css/site.css
│   ├── js/
│   │   ├── site.js          # nav active, progress helpers
│   │   └── mcq.js           # render/check MCQs, wrong-book writes
│   └── data/
│       ├── ch1-mcq.json
│       ├── ch2-mcq.json
│       ├── ch3-mcq.json
│       ├── ch4-mcq.json
│       ├── ch5-mcq.json
│       ├── ch6-mcq.json
│       └── written-ch6.json
├── scripts/
│   └── validate-data.mjs    # node schema check for JSON banks
├── README.md
└── docs/superpowers/...
```

### MCQ JSON schema (all chapter files)

```json
{
  "chapter": 1,
  "questions": [
    {
      "id": "ch1-q01",
      "stem_en": "...",
      "stem_zh": "...",
      "choices": [
        { "key": "a", "text_en": "...", "text_zh": "..." },
        { "key": "b", "text_en": "...", "text_zh": "..." },
        { "key": "c", "text_en": "...", "text_zh": "..." },
        { "key": "d", "text_en": "All Above", "text_zh": "以上皆是" },
        { "key": "e", "text_en": "None Above", "text_zh": "以上皆非" }
      ],
      "answer": "c",
      "explain_en": "...",
      "explain_zh": "...",
      "tags": ["turing"]
    }
  ]
}
```

### Progress localStorage shape

```json
{
  "ch1": { "attempted": 10, "correct": 7 },
  "ch2": { "attempted": 0, "correct": 0 }
}
```

### Wrong-book localStorage shape

```json
[
  { "id": "ch1-q03", "chapter": 1, "stem_en": "...", "answer": "c", "explain_en": "..." }
]
```

---

### Task 1: Scaffold shared CSS, JS engine, and data validator

**Files:**
- Create: `assets/css/site.css`
- Create: `assets/js/site.js`
- Create: `assets/js/mcq.js`
- Create: `scripts/validate-data.mjs`
- Create: `assets/data/ch1-mcq.json` (minimal 2-question stub for validation)
- Create: `README.md`

**Interfaces:**
- Consumes: none
- Produces:
  - `window.CISC = { getProgress(), setProgress(chapter, attempted, correct), getWrong(), addWrong(q), clearWrong() }`
  - `window.mountMcq(containerEl, dataUrl)` → fetches JSON, renders questions, wires check buttons
  - `node scripts/validate-data.mjs` exits 0 if all `assets/data/*-mcq.json` + `written-ch6.json` (if present) pass schema

- [ ] **Step 1: Write validator script**

```js
// scripts/validate-data.mjs
import fs from "node:fs";
import path from "node:path";

const dataDir = path.resolve("assets/data");
const files = fs.readdirSync(dataDir).filter((f) => f.endsWith(".json"));
if (files.length === 0) {
  console.error("No JSON files in assets/data");
  process.exit(1);
}

let failed = false;
for (const file of files) {
  const raw = fs.readFileSync(path.join(dataDir, file), "utf8");
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.error(file, "invalid JSON", e.message);
    failed = true;
    continue;
  }
  if (file.endsWith("-mcq.json")) {
    if (typeof data.chapter !== "number" || !Array.isArray(data.questions)) {
      console.error(file, "needs chapter:number and questions:[]");
      failed = true;
      continue;
    }
    for (const q of data.questions) {
      const keys = ["id", "stem_en", "stem_zh", "choices", "answer", "explain_en", "explain_zh"];
      for (const k of keys) {
        if (q[k] == null) {
          console.error(file, q.id || "?", "missing", k);
          failed = true;
        }
      }
      if (!Array.isArray(q.choices) || q.choices.length < 2) {
        console.error(file, q.id, "choices too short");
        failed = true;
      }
      const choiceKeys = new Set((q.choices || []).map((c) => c.key));
      if (!choiceKeys.has(q.answer)) {
        console.error(file, q.id, "answer not in choices", q.answer);
        failed = true;
      }
    }
  }
  if (file === "written-ch6.json") {
    for (const k of ["title_en", "parts", "timing_tip_en"]) {
      if (data[k] == null) {
        console.error(file, "missing", k);
        failed = true;
      }
    }
  }
}
if (failed) process.exit(1);
console.log("OK", files.length, "files");
```

- [ ] **Step 2: Create stub `assets/data/ch1-mcq.json` with 2 valid questions** (can be midterm Q1–Q2 paraphrases)

- [ ] **Step 3: Run validator — expect pass**

```bash
cd /Users/angusche/Desktop/UMAC/CISC3012/CISC3012-exam-review
node scripts/validate-data.mjs
```

Expected: `OK 1 files`

- [ ] **Step 4: Implement `assets/js/site.js`**

```js
const PROGRESS_KEY = "cisc3012.progress";
const WRONG_KEY = "cisc3012.wrong";

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

window.CISC = {
  getProgress() {
    return readJson(PROGRESS_KEY, {});
  },
  setProgress(chapter, attempted, correct) {
    const all = readJson(PROGRESS_KEY, {});
    all["ch" + chapter] = { attempted, correct };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  },
  getWrong() {
    return readJson(WRONG_KEY, []);
  },
  addWrong(q) {
    const list = readJson(WRONG_KEY, []);
    if (!list.some((x) => x.id === q.id)) {
      list.push({
        id: q.id,
        chapter: q.chapter,
        stem_en: q.stem_en,
        answer: q.answer,
        explain_en: q.explain_en,
        choices: q.choices,
        explain_zh: q.explain_zh,
        stem_zh: q.stem_zh,
      });
      localStorage.setItem(WRONG_KEY, JSON.stringify(list));
    }
  },
  clearWrong() {
    localStorage.setItem(WRONG_KEY, "[]");
  },
  markNav() {
    const path = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-nav]").forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === path);
    });
  },
};

document.addEventListener("DOMContentLoaded", () => window.CISC.markNav());
```

- [ ] **Step 5: Implement `assets/js/mcq.js` with `mountMcq(el, dataUrl)`**

Requirements inside `mountMcq`:
1. `fetch(dataUrl)` → parse JSON.
2. For each question, render stem (EN + ZH), radio choices, Check button, Show answer button, hidden explain panel.
3. On Check: compare selected key to `answer`; add `.is-correct` / `.is-wrong`; show explain; if wrong call `CISC.addWrong({...q, chapter: data.chapter})`; update chapter counters via `CISC.setProgress`.
4. Keep running tallies in the container header: `Correct x / Attempted y`.

- [ ] **Step 6: Write base `assets/css/site.css`**

Include at minimum:
- CSS variables for bg, text, accent, correct, wrong
- Layout: `.wrap` max-width ~920px, sticky `.subnav`, `.card` for PPT对照, `.mcq` blocks
- EN as default size; `.zh` slightly smaller / muted
- Avoid purple-glow AI cliché; use academic calm (ink + warm paper or cool slate)

- [ ] **Step 7: Write `README.md`** with local preview (`python3 -m http.server 8080`), chapter list, deploy note

- [ ] **Step 8: Commit**

```bash
git add assets scripts README.md
git commit -m "feat: scaffold CSS, MCQ engine, and JSON validator"
```

---

### Task 2: Home page + shared chrome

**Files:**
- Create: `index.html`
- Modify: `assets/css/site.css` (home grid only if needed)

**Interfaces:**
- Consumes: `CISC.getProgress()` for per-chapter %
- Produces: navigable home linking to `ch1.html`…`ch6.html`, `practice.html`

- [ ] **Step 1: Create `index.html`** with:
  - Site header “CISC3012 Artificial Intelligence — Exam Review”
  - How to use (EN + ZH support)
  - Mid (Ch1–3) vs Final (Ch1–6) scope map
  - Chapter cards: title, one-line summary, MCQ target count, progress placeholder `#progress-chN`
  - Link to Wrong-Question Book

- [ ] **Step 2: On DOMContentLoaded, fill progress from `CISC.getProgress()`**

```js
document.addEventListener("DOMContentLoaded", () => {
  const p = CISC.getProgress();
  for (let i = 1; i <= 6; i++) {
    const el = document.getElementById("progress-ch" + i);
    if (!el) continue;
    const s = p["ch" + i] || { attempted: 0, correct: 0 };
    el.textContent = s.attempted
      ? `${s.correct}/${s.attempted} correct`
      : "Not started";
  }
});
```

- [ ] **Step 3: Manual check**

```bash
python3 -m http.server 8080
# open http://127.0.0.1:8080/
```

Expected: home renders; nav links exist; progress shows Not started.

- [ ] **Step 4: Commit**

```bash
git add index.html assets/css/site.css
git commit -m "feat: add home page with chapter map and progress"
```

---

### Task 3: Chapter HTML template helper pattern + Ch1 notes/PPT对照

**Files:**
- Create: `ch1.html`
- Source reference: `/Users/angusche/Desktop/UMAC/CISC3012/ppt-extract/Ch1-clean.txt`

**Interfaces:**
- Consumes: shared header/nav markup pattern; `mcq.js` mount on `#mcq-root` with `assets/data/ch1-mcq.json`
- Produces: complete Ch1 teaching page (notes +对照 + examples + self-check); MCQ bank filled in Task 4

Chapter page required sections (in order):
1. Chapter at a Glance (detailed)
2. Must-know Keywords
3. PPT对照 Walkthrough (8–16 cards)
4. Worked Mini-Examples
5. MCQ Drill (`<div id="mcq-root" data-mcq="assets/data/ch1-mcq.json"></div>`)
6. Written: note “No written question on this chapter page — see Ch6.”
7. Quick Self-Check

- [ ] **Step 1: Build shared header snippet** (copy into each chapter later)

```html
<header class="site-header">
  <a class="brand" href="index.html">CISC3012 Review</a>
  <nav>
    <a data-nav href="index.html">Home</a>
    <a data-nav href="ch1.html">Ch1</a>
    <a data-nav href="ch2.html">Ch2</a>
    <a data-nav href="ch3.html">Ch3</a>
    <a data-nav href="ch4.html">Ch4</a>
    <a data-nav href="ch5.html">Ch5</a>
    <a data-nav href="ch6.html">Ch6</a>
    <a data-nav href="practice.html">Wrong Book</a>
  </nav>
</header>
```

- [ ] **Step 2: Write Ch1 Glance + Keywords + PPT对照 groups** covering:
  - Implementation ways (model/data)
  - State of the art examples
  - Humanly vs rational definitions
  - Turing / Total Turing / cognitive tasks
  - Prompt engineering; AI vs traditional algorithms; risks/jobs

Each对照 card HTML:

```html
<article class="ppt-card">
  <h3>Group title</h3>
  <div class="en">...</div>
  <p class="zh">中文 support…</p>
  <p class="tip"><strong>Exam tip:</strong> …</p>
</article>
```

- [ ] **Step 3: Add 2–3 mini-examples** (e.g., classify a system as humanly vs rational; map a chatbot to cognitive tasks)

- [ ] **Step 4: Wire scripts at bottom**

```html
<script src="assets/js/site.js"></script>
<script src="assets/js/mcq.js"></script>
<script>
  document.addEventListener("DOMContentLoaded", () => {
    const root = document.getElementById("mcq-root");
    if (root) mountMcq(root, root.dataset.mcq);
  });
</script>
```

- [ ] **Step 5: Open `ch1.html` in browser** — sections visible; MCQ stub loads.

- [ ] **Step 6: Commit**

```bash
git add ch1.html
git commit -m "feat: add Ch1 notes and PPT对照 walkthrough"
```

---

### Task 4: Ch1 full MCQ bank (20)

**Files:**
- Modify: `assets/data/ch1-mcq.json`
- Test: `node scripts/validate-data.mjs`

**Interfaces:**
- Consumes: MCQ schema from Task 1
- Produces: 20 Ch1 questions including adapted midterm Q1–Q10 style items with annotations

- [ ] **Step 1: Expand `ch1-mcq.json` to 20 questions**  
  Must include annotated variants of photographed midterm themes: implementation ways, AI limitation, DeepMind/Go, Turing Test, NLP English↔DS, Total Turing Test, rational focus, job types, AI vs algorithms, prompt engineering.

- [ ] **Step 2: Validate**

```bash
node scripts/validate-data.mjs
```

Expected: OK, no answer-key mismatches.

- [ ] **Step 3: Browser test** — answer one wrong, confirm Wrong Book storage has the id; answer one right; progress updates.

- [ ] **Step 4: Commit**

```bash
git add assets/data/ch1-mcq.json
git commit -m "feat: add Ch1 MCQ bank with midterm-style annotations"
```

---

### Task 5: Ch2 page + 20 MCQs

**Files:**
- Create: `ch2.html`
- Create: `assets/data/ch2-mcq.json`
- Source: `ppt-extract/Ch2-clean.txt`

**Interfaces:**
- Same chapter template as Ch1; mount `assets/data/ch2-mcq.json`

Content must cover: agent definition, vacuum world, rationality 4 items, PEAS, environment properties, five agent program types.

MCQs must include midterm Q11–Q14 themes (sensors, vacuum actions NOT, rationality measure, NOT part of rationality) plus deeper PEAS/environment traps.

- [ ] **Step 1: Write `ch2.html`** (Glance, Keywords, ≥8 PPT对照, examples, MCQ root, self-check)
- [ ] **Step 2: Write `ch2-mcq.json` with 20 questions**
- [ ] **Step 3: `node scripts/validate-data.mjs`** → OK
- [ ] **Step 4: Browser smoke on Ch2 MCQ**
- [ ] **Step 5: Commit**

```bash
git add ch2.html assets/data/ch2-mcq.json
git commit -m "feat: add Ch2 agents notes and MCQ bank"
```

---

### Task 6: Ch3 page + 24 MCQs

**Files:**
- Create: `ch3.html`
- Create: `assets/data/ch3-mcq.json`
- Source: `ppt-extract/Ch3-clean.txt`

Cover: problem formulation 4-tuple, search tree/node/fringe, BFS/UCS/DFS/DLS/IDS comparisons (completeness/optimality intuition), vacuum/8-puzzle/8-queens formulations.

- [ ] **Step 1: Write `ch3.html` with detailed对照**
- [ ] **Step 2: Write 24 MCQs**
- [ ] **Step 3: Validate + browser smoke**
- [ ] **Step 4: Commit**

```bash
git add ch3.html assets/data/ch3-mcq.json
git commit -m "feat: add Ch3 uninformed search notes and MCQs"
```

---

### Task 7: Ch4 page + 24 MCQs

**Files:**
- Create: `ch4.html`
- Create: `assets/data/ch4-mcq.json`
- Source: `ppt-extract/Ch4-clean.txt`

Cover: heuristic/best-first, greedy vs A*, admissibility, h1/h2 8-puzzle, domination, local search / hill-climbing failure modes, RRHC, beam, GA intro.

- [ ] **Step 1: Write `ch4.html`**
- [ ] **Step 2: Write 24 MCQs**
- [ ] **Step 3: Validate + browser smoke**
- [ ] **Step 4: Commit**

```bash
git add ch4.html assets/data/ch4-mcq.json
git commit -m "feat: add Ch4 informed/local search notes and MCQs"
```

---

### Task 8: Ch5 page + 20 MCQs

**Files:**
- Create: `ch5.html`
- Create: `assets/data/ch5-mcq.json`
- Source: `ppt-extract/Ch5-clean.txt`

Cover: CSP definition, map coloring, backtracking, MRV/Degree/LCV, forward checking, arc consistency, min-conflicts, tree structure ideas.

- [ ] **Step 1: Write `ch5.html`**
- [ ] **Step 2: Write 20 MCQs**
- [ ] **Step 3: Validate + browser smoke**
- [ ] **Step 4: Commit**

```bash
git add ch5.html assets/data/ch5-mcq.json
git commit -m "feat: add Ch5 CSP notes and MCQs"
```

---

### Task 9: Ch6 page + 24 MCQs + written module

**Files:**
- Create: `ch6.html`
- Create: `assets/data/ch6-mcq.json`
- Create: `assets/data/written-ch6.json`
- Create: `assets/js/written.js`
- Source: `ppt-extract/Ch6-clean.txt`

**Interfaces:**
- Consumes: written JSON
- Produces: `mountWritten(el, dataUrl)` rendering parts, points, EN/ZH model answers (collapsed by default)

`written-ch6.json` shape:

```json
{
  "title_en": "Logical Agent (Total 40%)",
  "title_zh": "邏輯代理人（共 40%）",
  "time_minutes": 15,
  "timing_tip_en": "Spend ~7 min on (a), ~7 min on (b), 1 min checklist.",
  "timing_tip_zh": "a 約 7 分鐘，b 約 7 分鐘，留 1 分鐘自查。",
  "parts": [
    {
      "id": "a",
      "marks": 20,
      "prompt_en": "Explain the differences between Propositional Logic and First-Order Logic.",
      "prompt_zh": "解釋命題邏輯與一階邏輯的分別。",
      "points": [
        { "en": "PL uses propositions (T/F); FOL uses objects, relations/predicates, functions.", "zh": "…" },
        { "en": "FOL has quantifiers ∀/∃; PL does not.", "zh": "…" },
        { "en": "FOL models include a domain of objects; PL models are truth assignments.", "zh": "…" },
        { "en": "Expressiveness: FOL states general rules compactly; PL needs many similar sentences.", "zh": "…" }
      ],
      "model_en": "…full paragraph…",
      "model_zh": "…完整範答…"
    },
    {
      "id": "b",
      "marks": 20,
      "prompt_en": "Why is First-Order Logic more suitable for building intelligent logical agents?",
      "prompt_zh": "為什麼一階邏輯更適合建構智能邏輯代理人？",
      "points": [
        { "en": "Agents face large/partially observable worlds; PL rule count explodes (Wumpus).", "zh": "…" },
        { "en": "FOL captures general knowledge once (e.g., ∀x …) usable across situations.", "zh": "…" },
        { "en": "Closer mapping to programmable/Prolog-like knowledge for TELL/ASK agents.", "zh": "…" }
      ],
      "model_en": "…",
      "model_zh": "…"
    }
  ],
  "common_misses_en": ["Only saying FOL is 'more advanced' without examples", "Forgetting quantifiers"],
  "common_misses_zh": ["只講『更高階』無例子", "漏寫量詞"]
}
```

- [ ] **Step 1: Implement `assets/js/written.js` → `mountWritten(el, url)`**
- [ ] **Step 2: Write complete `written-ch6.json`** (points + full bilingual model answers)
- [ ] **Step 3: Write `ch6.html`** with PPT对照 (KB agent, Wumpus PEAS, PL, FOL, PL vs FOL) + MCQ root + `#written-root`
- [ ] **Step 4: Write 24 Ch6 MCQs**
- [ ] **Step 5: Validate all JSON**

```bash
node scripts/validate-data.mjs
```

- [ ] **Step 6: Browser check** — written points visible; model answers expand; MCQs work
- [ ] **Step 7: Commit**

```bash
git add ch6.html assets/data/ch6-mcq.json assets/data/written-ch6.json assets/js/written.js
git commit -m "feat: add Ch6 logic notes, MCQs, and written model answers"
```

---

### Task 10: Wrong-Question Book page

**Files:**
- Create: `practice.html`
- Modify: `assets/js/mcq.js` if needed to support re-attempt from stored wrong list

**Interfaces:**
- Consumes: `CISC.getWrong()`, `CISC.clearWrong()`
- Produces: re-drill UI for saved wrong items

- [ ] **Step 1: Build `practice.html`** listing wrong items; each reuses MCQ check UI; button “Clear all wrong”
- [ ] **Step 2: If wrong list empty, show empty state with link back to chapters
- [ ] **Step 3: Manual test** — fail a Ch1 question → open practice → see it → clear
- [ ] **Step 4: Commit**

```bash
git add practice.html assets/js/mcq.js
git commit -m "feat: add wrong-question book with re-drill"
```

---

### Task 11: Content QA pass + README polish

**Files:**
- Modify: any chapter HTML / JSON with factual fixes
- Modify: `README.md`

- [ ] **Step 1: Run validator**

```bash
node scripts/validate-data.mjs
```

- [ ] **Step 2: Count questions**

```bash
node -e 'const fs=require("fs");for(const i of[1,2,3,4,5,6]){const d=JSON.parse(fs.readFileSync("assets/data/ch"+i+"-mcq.json","utf8"));console.log("ch"+i,d.questions.length);}'
```

Expected minima: Ch1 20, Ch2 20, Ch3 24, Ch4 24, Ch5 20, Ch6 24.

- [ ] **Step 3: Spot-check 3 midterm-style items + Ch6 written points against PPT meaning**
- [ ] **Step 4: Mobile width check (~390px) — nav/MCQ usable**
- [ ] **Step 5: Commit fixes if any**

```bash
git add -A
git commit -m "fix: content QA and README polish for exam review site"
```

---

### Task 12: Publish GitHub + Cloudflare Pages

**Files:**
- Create: none required (maybe `.gitignore` if missing)

- [ ] **Step 1: Ensure `.gitignore`**

```
.DS_Store
.idea/
*.log
```

- [ ] **Step 2: Create GitHub repo `CISC3012-exam-review` and push**

```bash
gh repo create CISC3012-exam-review --private --source=. --remote=origin --push
```

(Use `--public` only if user confirms course materials may be public.)

- [ ] **Step 3: Cloudflare Pages** — connect repo, framework preset None, build command empty, output directory `/`
- [ ] **Step 4: Open production URL; smoke Home → Ch1 MCQ → Ch6 written → Wrong Book
- [ ] **Step 5: Put live URL in `README.md` and commit

```bash
git add README.md
git commit -m "docs: add Cloudflare Pages URL"
git push
```

---

## Spec Coverage Self-Review

| Spec requirement | Task(s) |
|---|---|
| Multi-page static site | 2–10 |
| EN primary / ZH support | 3–9 content rules + CSS `.zh` |
| Detailed chapter glance + keywords | 3,5,6,7,8,9 |
| In-page PPT对照 (no download) | 3,5–9 |
| Many annotated MCQs / chapter | 4–9 |
| Midterm-style Ch1–2 items | 4–5 |
| Only Ch6 written with points + bilingual model | 9 |
| Progress + wrong book localStorage | 1,2,10 |
| Validator / QA | 1,11 |
| GitHub + Cloudflare deploy | 12 |

## Placeholder Scan

No TBD/TODO steps remain. JSON schemas, storage keys, file paths, and commit messages are explicit.

## Type/Name Consistency

- `mountMcq(el, dataUrl)` used on all chapter pages
- `mountWritten(el, dataUrl)` only Ch6
- Storage keys `cisc3012.progress` / `cisc3012.wrong` consistent across `site.js` and practice page
- Data files named `chN-mcq.json` and `written-ch6.json`
