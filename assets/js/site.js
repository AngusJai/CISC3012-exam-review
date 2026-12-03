const PROGRESS_KEY = "cisc3012.progress";
const WRONG_KEY = "cisc3012.wrong";
const LANG_KEY = "cisc3012.lang";
const THEME_KEY = "cisc3012.theme";
const STUDY_KEY = "cisc3012.studyKeywords";

const CHAPTERS = [
  { file: "ch1.html", label: "Ch1" },
  { file: "ch2.html", label: "Ch2" },
  { file: "ch3.html", label: "Ch3" },
  { file: "ch4.html", label: "Ch4" },
  { file: "ch5.html", label: "Ch5" },
  { file: "ch6.html", label: "Ch6" },
];

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function currentPage() {
  return location.pathname.split("/").pop() || "index.html";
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
  clearProgress(chapter) {
    const all = readJson(PROGRESS_KEY, {});
    delete all["ch" + chapter];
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
  removeWrong(id) {
    const list = readJson(WRONG_KEY, []).filter((x) => x.id !== id);
    localStorage.setItem(WRONG_KEY, JSON.stringify(list));
  },
  clearWrong() {
    localStorage.setItem(WRONG_KEY, "[]");
  },
  markNav() {
    const path = currentPage();
    document.querySelectorAll("[data-nav]").forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === path);
    });
  },
};

function applyLang(mode) {
  const next = mode === "en" || mode === "zh" || mode === "both" ? mode : "both";
  document.documentElement.dataset.lang = next;
  localStorage.setItem(LANG_KEY, next);
  document.querySelectorAll("[data-lang-mode]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-lang-mode") === next);
  });
}

function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.textContent = next === "dark" ? "Light／日間" : "Dark／夜間";
    btn.setAttribute("aria-pressed", String(next === "dark"));
  });
}

function applyKeywordStudy(on) {
  document.documentElement.classList.toggle("study-keywords", !!on);
  localStorage.setItem(STUDY_KEY, on ? "1" : "0");
  document.querySelectorAll("[data-keyword-study]").forEach((btn) => {
    btn.classList.toggle("is-active", !!on);
    btn.setAttribute("aria-pressed", String(!!on));
  });
}

function buildStudyBar() {
  const header = document.querySelector(".site-header");
  if (!header || header.querySelector(".study-bar")) return;

  const bar = document.createElement("div");
  bar.className = "study-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Study controls");

  const langGroup = document.createElement("div");
  langGroup.className = "study-group";
  langGroup.innerHTML =
    '<span class="study-label">Lang</span>' +
    '<button type="button" class="chip" data-lang-mode="both">EN+ZH</button>' +
    '<button type="button" class="chip" data-lang-mode="en">EN exam</button>' +
    '<button type="button" class="chip" data-lang-mode="zh">ZH</button>';

  const extras = document.createElement("div");
  extras.className = "study-group";
  const themeBtn = document.createElement("button");
  themeBtn.type = "button";
  themeBtn.className = "chip";
  themeBtn.setAttribute("data-theme-toggle", "");
  themeBtn.textContent = "Dark／夜間";
  extras.appendChild(themeBtn);

  if (document.querySelector("#keywords .keyword-list, #keywords ul")) {
    const studyBtn = document.createElement("button");
    studyBtn.type = "button";
    studyBtn.className = "chip";
    studyBtn.setAttribute("data-keyword-study", "");
    studyBtn.textContent = "Hide defs／遮解釋";
    extras.appendChild(studyBtn);
  }

  bar.appendChild(langGroup);
  bar.appendChild(extras);
  header.appendChild(bar);

  bar.querySelectorAll("[data-lang-mode]").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.getAttribute("data-lang-mode")));
  });
  themeBtn.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  const studyBtn = bar.querySelector("[data-keyword-study]");
  if (studyBtn) {
    studyBtn.addEventListener("click", () => {
      applyKeywordStudy(!document.documentElement.classList.contains("study-keywords"));
    });
  }
}

function enhancePptCards() {
  const section = document.getElementById("ppt");
  if (!section) return;
  const cards = [...section.querySelectorAll("article.ppt-card")];
  if (!cards.length) return;

  const tools = document.createElement("div");
  tools.className = "section-tools";
  const expandBtn = document.createElement("button");
  expandBtn.type = "button";
  expandBtn.className = "btn btn-ghost";
  expandBtn.textContent = "Expand all／全部展開";
  const collapseBtn = document.createElement("button");
  collapseBtn.type = "button";
  collapseBtn.className = "btn btn-ghost";
  collapseBtn.textContent = "Collapse all／全部收合";
  tools.appendChild(expandBtn);
  tools.appendChild(collapseBtn);

  const heading = section.querySelector("h2");
  if (heading && heading.nextElementSibling) {
    heading.insertAdjacentElement("afterend", tools);
  } else {
    section.prepend(tools);
  }

  const detailsList = [];
  cards.forEach((card, index) => {
    const details = document.createElement("details");
    details.className = "ppt-card";
    details.open = index === 0;
    const summary = document.createElement("summary");
    const title = card.querySelector("h3");
    if (title) {
      summary.appendChild(title);
    } else {
      summary.textContent = "Slide " + (index + 1);
    }
    details.appendChild(summary);
    [...card.childNodes].forEach((node) => {
      if (node !== title) details.appendChild(node);
    });
    card.replaceWith(details);
    detailsList.push(details);
  });

  expandBtn.addEventListener("click", () => detailsList.forEach((d) => (d.open = true)));
  collapseBtn.addEventListener("click", () => detailsList.forEach((d) => (d.open = false)));
}

function enhanceKeywords() {
  const list = document.querySelector("#keywords ul, #keywords .keyword-list");
  if (!list) return;
  list.classList.add("keyword-list");
  list.querySelectorAll(":scope > li").forEach((li) => {
    li.classList.add("keyword-item");
    li.addEventListener("click", () => {
      if (!document.documentElement.classList.contains("study-keywords")) return;
      li.classList.toggle("is-revealed");
    });
  });
}

function addChapterPager() {
  const main = document.querySelector("main");
  if (!main) return;
  const path = currentPage();
  const idx = CHAPTERS.findIndex((c) => c.file === path);
  if (idx < 0) return;

  const pager = document.createElement("nav");
  pager.className = "chapter-pager";
  pager.setAttribute("aria-label", "Chapter navigation");

  if (idx > 0) {
    const prev = document.createElement("a");
    prev.className = "btn btn-ghost";
    prev.href = CHAPTERS[idx - 1].file;
    prev.textContent = "← " + CHAPTERS[idx - 1].label;
    pager.appendChild(prev);
  } else {
    pager.appendChild(document.createElement("span"));
  }

  const home = document.createElement("a");
  home.href = "index.html";
  home.textContent = "Home／首頁";
  pager.appendChild(home);

  if (idx < CHAPTERS.length - 1) {
    const next = document.createElement("a");
    next.className = "btn";
    next.href = CHAPTERS[idx + 1].file;
    next.textContent = CHAPTERS[idx + 1].label + " →";
    pager.appendChild(next);
  } else {
    const wrong = document.createElement("a");
    wrong.className = "btn btn-sunny";
    wrong.href = "practice.html";
    wrong.textContent = "Wrong Book →";
    pager.appendChild(wrong);
  }

  main.appendChild(pager);
}

function addBackToTop() {
  if (document.querySelector(".back-top")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.textContent = "↑ Top";
  btn.hidden = true;
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(btn);
  window.addEventListener(
    "scroll",
    () => {
      btn.hidden = window.scrollY < 500;
    },
    { passive: true }
  );
}

document.addEventListener("DOMContentLoaded", () => {
  window.CISC.markNav();
  buildStudyBar();
  applyLang(localStorage.getItem(LANG_KEY) || "both");
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  applyKeywordStudy(localStorage.getItem(STUDY_KEY) === "1");
  enhancePptCards();
  enhanceKeywords();
  addChapterPager();
  addBackToTop();
});
