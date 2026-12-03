# CISC3012 Exam Review Site — Design Spec

**Date:** 2026-12-03  
**Course:** UM CISC3012 Artificial Intelligence (2026-1)  
**Repo:** independent `CISC3012-exam-review` (GitHub → Cloudflare Pages)  
**Status:** Awaiting user review before implementation plan

---

## 1. Goal & Success Criteria

Build a **multi-page static study site** so a student who “knows nothing” can:

1. Understand each chapter in detail (English primary, Chinese support).
2. Study PPT content **inside the page** as **EN ↔ ZH对照 cards** (no download required).
3. Drill many **MCQs** (midterm style: a–e, including All Above / None Above) with **answer + annotation**.
4. Practice **one written question** (Ch6 Logical Agent) with **scoring points + bilingual model answer**.
5. Deploy to **GitHub + Cloudflare Pages** after QA.

### Out of scope
- Next.js / React SPA build pipeline.
- Extra long-answer questions beyond the one Ch6 question the user provided.
- Hosting original `.ppt` download buttons as the primary study path (PPT is converted into in-page对照).
- Login / cloud sync of progress (localStorage only).

---

## 2. Product Decisions (Locked)

| Decision | Choice |
|---|---|
| Site type | Multi-page static HTML + shared CSS/JS |
| Language | **English primary**, Chinese as support under each block |
| PPT | In-page EN↔ZH对照 (slide-group cards). No download CTA required |
| MCQ | Many per chapter; instant check; answer + why-right / why-wrong notes |
| Written Q | **Only** Ch6 Logical Agent (40% style: a + b) |
| Deploy | New GitHub repo → Cloudflare Pages |
| Interactivity | Light vanilla JS: MCQ scoring, progress, wrong-question list |

---

## 3. Information Architecture

```
/
├── index.html                 Home: how to use, mid vs final map, chapter cards
├── ch1.html … ch6.html        One page per chapter
├── practice.html              Optional: wrong-question book + quick filters
├── assets/
│   ├── css/site.css
│   ├── js/site.js             Nav, MCQ engine, localStorage progress
│   └── data/
│       ├── ch1.json … ch6.json   Chapter content + MCQs (preferred for maintainability)
│       └── written-ch6.json      Written question points + model answers
└── docs/superpowers/specs/…   This design
```

**Rendering approach:** HTML shells with chapter structure; content can be embedded in HTML first for speed of delivery, or loaded from JSON. Implementation plan will pick one; default preference is **content in HTML sections + MCQ arrays in per-chapter JS/JSON** so editing questions is easy.

---

## 4. Page Templates

### 4.1 Home (`index.html`)
- Course title + short “how to revise” (EN + ZH support).
- Scope map:
  - Midterm (Ch1–3): MCQ-heavy, style like user’s photo (AI defs, agents, search basics).
  - Final (Ch1–6): MCQ + written; Ch6 written emphasized.
- Chapter grid with: title, 1-line summary, estimated MCQ count, progress %.
- Link to Wrong-Question Book.

### 4.2 Chapter page (`chN.html`) — fixed section order

1. **Chapter at a Glance（本章有咩｜詳細）**
2. **Must-know Keywords**
3. **PPT对照 Walkthrough** (EN ↔ ZH cards, grouped by topic / slide clusters)
4. **Worked Mini-Examples** (beginner-friendly)
5. **MCQ Drill**
6. **Written Question** (Ch6 only; other chapters skip or show “No written Q in this site — focus MCQ”)
7. **Quick Self-Check** (3 bullets: “If you can explain X/Y/Z, you’re ready”)

### 4.3 Wrong-Question Book (`practice.html`)
- Reads localStorage of failed MCQs.
- Re-attempt UI.
- Clear / reset.

---

## 5. Detailed Chapter Content Map

Content source: lecturer PPT exported text (Ch1–Ch6). Site must teach **from zero**, not only list keywords.

### Ch1 — What is Artificial Intelligence?
**Learning outcomes**
- Explain ways to implement AI; capability vs application limits.
- Distinguish humanly vs rational AI; Turing Test / Total Turing Test.
- Name cognitive tasks; AI vs traditional algorithms; prompt engineering; job/risk themes.

**Detailed outline (PPT对照 groups)**
1. What is AI / what AI can do / implementation ways (model-based, data-based / Big Data).  
2. State of the art examples: monitoring, Go (DeepMind), autonomous driving, logistics, vision, language, generative AI, prompt engineering.  
3. Definitions grid: think/act × human/ideal (rational).  
4. Humanly systems: Turing Test; NLP / KR / reasoning / learning; Total Turing Test (+ vision & robotics).  
5. Rational agents: correct results / goals.  
6. Risks, fake news, reliability; labor vs knowledge-intensive jobs.  
7. AI programs learn from data vs hand-designed algorithms.

**Keywords:** Model-based, Data-based, Turing Test, Total Turing Test, Rational Agent, Cognitive tasks, Prompt engineering, Humanly vs Rational.

**MCQ focus:** Match midterm Q1–Q10 style (NOT a way to implement AI; limitation; DeepMind; Turing Test; English↔data structure; Total Turing Test adds…; rational systems; job replacement; AI vs algorithms; prompt engineering).

**Target MCQ count:** 18–25

---

### Ch2 — Intelligent Agents
**Learning outcomes**
- Define agent (sensors → actuate).
- Vacuum-cleaner world percepts/actions.
- Four rationality ingredients; PEAS; environment properties; agent program types.

**Detailed outline**
1. Agent diagram; vacuum world (A/B, Clean/Dirty; Left/Right/Suck/NoOp).  
2. Why lookup table fails.  
3. Rationality + performance measure examples.  
4. Four items of rationality.  
5. PEAS (taxi / vacuum examples).  
6. Environment properties: fully/partially observable, deterministic/stochastic, episodic/sequential, static/dynamic, discrete/continuous, single/multiagent.  
7. Agent types: simple reflex, model-based reflex, goal-based, utility-based, learning.

**Keywords:** Sensor, Actuator, Percept sequence, Performance measure, PEAS, Rationality, Simple reflex, Model-based, Utility.

**MCQ focus:** Midterm Q11–Q14 style + deeper PEAS / environment / agent-type traps.

**Target MCQ count:** 18–25

---

### Ch3 — Solving Problems by Searching (Uninformed)
**Learning outcomes**
- Formulate search problems (4 components).
- Compare BFS, Uniform-cost, DFS, DLS, IDS (completeness/optimality/complexity intuition).
- Examples: vacuum, 8-puzzle, 8-queens formulations.

**Detailed outline**
1. Goal-based agent via search; search tree idea.  
2. Well-defined problem: initial state, successor, goal test, path cost.  
3. Node structure + fringe/queue.  
4. Uninformed strategies & evaluation criteria.  
5. BFS / UCS / DFS / DLS / IDS (+ ILS mention).  
6. Suitable environments (static, fully observable, etc.).

**Keywords:** Initial state, Successor, Goal test, Path cost, Fringe, BFS, DFS, IDS, Completeness, Optimality.

**Target MCQ count:** 20–28

---

### Ch4 — Informed Search & Local Search
**Learning outcomes**
- Heuristic / best-first / greedy / A*.
- Admissible heuristics; h1/h2 on 8-puzzle; domination; relaxed problems.
- Local search: hill-climbing pitfalls; RRHC; beam; GA intro.

**Detailed outline**
1. Why informed search; f(n), g(n), h(n); Romania/SLD example.  
2. Greedy vs A*; completeness/optimality conditions (course-level).  
3. IDA*; heuristics inventing; effective branching factor.  
4. Local search landscape; hill-climbing (local maxima, ridges, plateaux); RRHC; local beam; GA.

**Keywords:** Heuristic, Admissible, A*, Greedy, Manhattan distance, Hill-climbing, Local maxima, Genetic algorithm.

**Target MCQ count:** 20–28

---

### Ch5 — Constraint Satisfaction Problems (CSP)
**Learning outcomes**
- Define CSP ⟨X,C⟩; map coloring; constraint graph.
- Incremental vs complete-state; backtracking; MRV / Degree / LCV.
- Forward checking, arc consistency; min-conflicts; structure (tree / decomposition).

**Detailed outline**
1. CSP motivation vs generic search state.  
2. Variables, domains, constraints; consistent/complete assignment.  
3. Map coloring PEAS-like formulation; graph representation.  
4. Backtracking search; variable/value ordering heuristics.  
5. Constraint propagation: FC, arc consistency; Alldiff.  
6. Local search / min-conflicts; problem structure.

**Keywords:** CSP, Domain, Constraint graph, Backtracking, MRV, Degree heuristic, Forward checking, Arc consistency, Min-conflicts.

**Target MCQ count:** 18–25

---

### Ch6 — Logical Agents
**Learning outcomes**
- KB agent (TELL/ASK); Wumpus + PEAS.
- Propositional logic syntax/semantics/inference; PL scalability limits.
- FOL: objects/relations/quantifiers; why FOL beats PL for agents.
- Answer the course written question with clear points.

**Detailed outline**
1. From search agents to knowledge-based agents; unobserved info.  
2. Wumpus world PEAS & percept vector.  
3. Propositional syntax, connectives, semantics, inference, truth tables; explosion of propositions.  
4. FOL: predicates, functions, models/domain, ∀/∃, nested quantifiers.  
5. PL vs FOL differences (expressiveness for agents).  
6. Wumpus formalization examples as对照.

**Keywords:** Knowledge base, TELL/ASK, Propositional logic, First-order logic, Quantifier, Wumpus, Inference, Expressiveness.

**Target MCQ count:** 20–28  
**Written Q:** included (see §7)

---

## 6. PPT对照 Format (In-page, No Download)

Each对照 card:

```
[Group title / approx. slide range]
EN (primary): bullet points paraphrased from PPT (accurate, exam-usable)
ZH (support): plain-language explanation + “exam tip / 陷阱”
Optional: tiny example box
```

Rules:
- Do **not** dump OCR garbage; rewrite cleanly from PPT meaning.
- Keep technical terms in English in ZH notes when they are exam keywords.
- Group slides by topic (not necessarily 1 card = 1 slide) to avoid wall-of-text.
- Rough target: **8–16对照 groups per chapter**.

---

## 7. Written Question (Ch6 Only)

**Prompt (as given):**

> Logical Agent: (Total 40%) Time to use: 15 minutes.  
> a. Explain the differences between Propositional Logic and First-Order Logic. (20%)  
> b. Why is First-Order Logic more suitable for building intelligent logical agents? (20%)

**Site presentation**
1. Question text (EN) + ZH gloss.  
2. **Marking points / checklist** (what markers look for).  
3. **Model answer EN**.  
4. **Model answer ZH**.  
5. **15-minute timing tip** (how to allocate minutes).  
6. “Common missing points” list.

**Point skeleton (to flesh out in implementation)**
- (a) Syntax units (propositions vs objects/relations/functions); quantifiers; model contents; expressiveness/scalability; example contrast (Wumpus rules count).  
- (b) Compact general rules; handle large/partially observable worlds; map to programmed knowledge / Prolog-like expression; less brittle than thousands of PL sentences.

---

## 8. MCQ System Spec

### Style
- Midterm-like stems.
- Options a–e; frequent use of **All Above / None Above** (teach how to eliminate).
- Mix recall + “which is NOT” + scenario.

### Per question fields
- `id`, `chapter`, `stem_en`, `stem_zh` (short support)
- `choices`: `{key, text_en, text_zh?}`
- `answer`: key
- `explain_en`, `explain_zh`
- `tags`: e.g. `turing`, `peas`, `a-star`

### UX
- Select option → Check → show correct/incorrect + annotation.
- “Show answer” without selecting.
- Progress: attempted / correct % per chapter (localStorage).
- Wrong answers auto-added to Wrong-Question Book.
- Shuffle optional (default: fixed order for revision stability; toggle later if easy).

### Counts (implementation targets)
| Chapter | MCQs |
|---|---|
| Ch1 | 20 |
| Ch2 | 20 |
| Ch3 | 24 |
| Ch4 | 24 |
| Ch5 | 20 |
| Ch6 | 24 |
| **Total** | **~132** |

Include adapted versions of the user’s photographed midterm Q1–Q14 in Ch1–Ch2 with annotations.

---

## 9. Visual / UX Design

- Study-first, not marketing landing: dense but readable typography; clear hierarchy.
- Sticky chapter subnav: Glance · PPT对照 · Examples · MCQ · Written.
- Mobile-friendly; large tap targets for MCQ.
- Color system: academic calm (avoid purple-glow AI cliché); high contrast for answers (green/red reserved for MCQ feedback only).
- Motion: light (section reveal / answer expand) — 2–3 intentional interactions max.
- Fonts: distinctive readable pair (e.g. source-serif/display for EN headings + clean sans for UI); Chinese system stack fallback (`"PingFang TC", "Noto Sans TC", sans-serif`).

---

## 10. Technical Design

- Pure static files; no build step required for Cloudflare Pages.
- Shared `site.js`:
  - MCQ render/check
  - localStorage keys: `cisc3012.progress`, `cisc3012.wrong`
  - Nav active state
- Accessibility: labels on options, keyboard operable, don’t rely on color alone.
- Content accuracy: grounded in course PPT; if PPT is ambiguous, prefer Russell & Norvig standard meaning consistent with slides.
- Repo hygiene: do **not** commit huge binary PPT/PDF unless needed; prefer text对照. (Optional later: attach PDF preview embeds — not required for v1.)

### Deploy
1. Create GitHub repo `CISC3012-exam-review` (public or private).  
2. Push static site.  
3. Cloudflare Pages: connect repo, output directory `/`, production branch `main`.  
4. Custom domain optional later.

---

## 11. Implementation Phases

1. Scaffold repo + shared CSS/JS + home.  
2. Ch1–Ch2 pages (notes + PPT对照 + MCQ including midterm-style).  
3. Ch3–Ch4 pages.  
4. Ch5–Ch6 pages + written Q module.  
5. Wrong-question book + progress polish.  
6. Content QA pass (answers/annotations).  
7. Deploy GitHub + Cloudflare; smoke test on phone.

---

## 12. Acceptance Checklist

- [ ] Each chapter has detailed “本章有咩” + keyword list.  
- [ ] PPT对照 readable in-page (EN primary, ZH support); no dependency on download.  
- [ ] ≥18 MCQs/chapter with answer + annotation.  
- [ ] Ch6 written Q has points + EN/ZH model answers.  
- [ ] Progress + wrong book work after refresh.  
- [ ] Site usable on mobile.  
- [ ] Live on Cloudflare Pages URL.

---

## 13. Open Risks / Mitigations

| Risk | Mitigation |
|---|---|
| PPT OCR/export noise | Human rewrite into clean对照; don’t paste raw extract |
| Content volume large | Ship chapter-by-chapter; home shows progress |
| All/None Above MCQs ambiguous | Annotations must justify each distractor |
| Private course materials | Keep repo private if required by course policy; user decides visibility |

---

## 14. Spec Self-Review

- No TBD placeholders left for product decisions.  
- Written Q scope explicitly limited to one Ch6 question.  
- PPT = in-page对照, not download-first.  
- Architecture matches multi-page + light JS hybrid.  
- Scope fits one implementation plan with phased delivery.
