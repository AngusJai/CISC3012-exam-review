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
