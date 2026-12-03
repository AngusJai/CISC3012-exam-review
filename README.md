# CISC3012 Exam Review

Static bilingual study site for UM **CISC3012 Artificial Intelligence** (2026-1). English is primary; Chinese sits under each block as support. There is no build step.

## Local preview

JSON MCQ banks are loaded with `fetch`, so open the site through a local server (not `file://`):

```bash
cd CISC3012-exam-review
python3 -m http.server 8080
```

Then visit [http://127.0.0.1:8080/](http://127.0.0.1:8080/).

Validate MCQ / written JSON:

```bash
node scripts/validate-data.mjs
```

## Chapters

| Page | Topic |
|---|---|
| `index.html` | Home: how to revise, midterm vs final map |
| `ch1.html` | What is Artificial Intelligence? |
| `ch2.html` | Intelligent Agents |
| `ch3.html` | Solving Problems by Searching (uninformed) |
| `ch4.html` | Informed Search & Local Search |
| `ch5.html` | Constraint Satisfaction Problems |
| `ch6.html` | Logical Agents (+ the only written question) |
| `practice.html` | Wrong-question book (localStorage) |

Progress and missed MCQs stay in the browser (`cisc3012.progress`, `cisc3012.wrong`).

### MCQ counts (validated)

Ch1 20 · Ch2 20 · Ch3 24 · Ch4 24 · Ch5 20 · Ch6 24 · **Total 132**

Chinese support uses **Traditional Chinese (繁體)**.

## Deploy

Repo (private): https://github.com/AngusJai/CISC3012-exam-review

Connect it in **Cloudflare Pages** (Workers & Pages → Create → Connect to Git → this repo):

- Framework preset: None
- Build command: *(leave empty)*
- Output directory: `/`
- Production branch: `main`

No Node build is required. Repo is private so Pages stays limited to people you invite (or use Access).
