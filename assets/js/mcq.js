function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function renderMcqBank(containerEl, data, options) {
  const opts = options || {};
  const persistProgress = opts.persistProgress !== false;
  const allowRemove = !!opts.allowRemove;
  const onRemove = typeof opts.onRemove === "function" ? opts.onRemove : null;
  let questions = Array.isArray(data.questions) ? data.questions.slice() : [];
  let filter = "all";
  let attempted = 0;
  let correctCount = 0;
  const counted = new Set();
  const state = new Map();

  containerEl.classList.add("mcq");

  const header = el("div", "mcq-header");
  const tally = el("p", "mcq-tally");
  const tools = el("div", "mcq-tools");
  const nav = el("div", "mcq-nav");
  nav.setAttribute("aria-label", "Question index");
  header.appendChild(tally);
  header.appendChild(tools);
  header.appendChild(nav);
  containerEl.replaceChildren(header);

  const listHost = el("div", "mcq-list");
  containerEl.appendChild(listHost);

  function updateTally(persist) {
    tally.textContent =
      "Correct " +
      correctCount +
      " / Attempted " +
      attempted +
      "　｜　答對 " +
      correctCount +
      "／已做 " +
      attempted;
    if (
      persist &&
      persistProgress &&
      data.chapter != null &&
      window.CISC &&
      typeof window.CISC.setProgress === "function"
    ) {
      window.CISC.setProgress(data.chapter, attempted, correctCount);
    }
  }

  function visibleQuestions() {
    if (filter === "unseen") return questions.filter((q) => !state.has(q.id));
    if (filter === "wrong") {
      return questions.filter((q) => state.get(q.id) === "wrong");
    }
    return questions;
  }

  function paintNav() {
    nav.replaceChildren();
    questions.forEach((q, index) => {
      const btn = el("button", "mcq-nav-cell");
      btn.type = "button";
      btn.textContent = String(index + 1);
      const st = state.get(q.id);
      if (st === "correct") btn.classList.add("is-correct");
      else if (st === "wrong") btn.classList.add("is-wrong");
      else btn.classList.add("is-unseen");
      btn.addEventListener("click", () => {
        const target = listHost.querySelector('[data-qid="' + CSS.escape(q.id) + '"]');
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      nav.appendChild(btn);
    });
  }

  function buildItem(q, index) {
    const item = el("article", "mcq-item");
    item.dataset.qid = q.id;
    const name = "mcq-" + (q.id || index);
    const chapterLabel = q.chapter != null ? "Ch" + q.chapter + " · " : "";

    const stem = el("fieldset", "mcq-stem");
    const legend = el("legend");
    legend.appendChild(
      el("span", "en", index + 1 + ". " + chapterLabel + (q.stem_en || ""))
    );
    legend.appendChild(el("span", "zh", q.stem_zh || ""));
    stem.appendChild(legend);

    const choiceWrap = el("div", "mcq-choices");
    (q.choices || []).forEach((choice) => {
      const label = el("label", "mcq-choice");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = name;
      input.value = choice.key;
      const body = el("span", "mcq-choice-text");
      body.appendChild(el("span", "en", choice.key + ". " + (choice.text_en || "")));
      if (choice.text_zh) body.appendChild(el("span", "zh", choice.text_zh));
      label.appendChild(input);
      label.appendChild(body);
      choiceWrap.appendChild(label);
    });
    stem.appendChild(choiceWrap);
    item.appendChild(stem);

    const hint = el("p", "mcq-hint");
    hint.hidden = true;
    hint.textContent = "Please pick an answer first.／請先選擇一個答案。";
    item.appendChild(hint);

    const actions = el("div", "mcq-actions");
    const checkBtn = el("button", "btn");
    checkBtn.type = "button";
    checkBtn.textContent = "Check／核對";
    const showBtn = el("button", "btn btn-ghost");
    showBtn.type = "button";
    showBtn.textContent = "Show answer／睇答案";
    actions.appendChild(checkBtn);
    actions.appendChild(showBtn);

    let removeBtn = null;
    if (allowRemove) {
      removeBtn = el("button", "btn btn-sunny");
      removeBtn.type = "button";
      removeBtn.textContent = "Remove／移出錯題本";
      removeBtn.hidden = true;
      actions.appendChild(removeBtn);
    }
    item.appendChild(actions);

    const explain = el("div", "mcq-explain");
    explain.hidden = true;
    const result = el("p", "mcq-result");
    result.hidden = true;
    explain.appendChild(result);
    explain.appendChild(el("p", "mcq-answer-key", "Answer／答案：" + q.answer));
    explain.appendChild(el("p", "en", q.explain_en || ""));
    explain.appendChild(el("p", "zh", q.explain_zh || ""));
    item.appendChild(explain);

    function selectedKey() {
      const picked = item.querySelector('input[type="radio"]:checked');
      return picked ? picked.value : null;
    }

    function markChoices(selected) {
      item.querySelectorAll(".mcq-choice").forEach((label) => {
        const input = label.querySelector("input");
        label.classList.remove("is-correct", "is-wrong");
        if (!input) return;
        if (input.value === q.answer) label.classList.add("is-correct");
        else if (selected && input.value === selected && selected !== q.answer) {
          label.classList.add("is-wrong");
        }
      });
    }

    function revealExplain() {
      explain.hidden = false;
    }

    function recordAttempt(isCorrect) {
      if (counted.has(q.id)) return;
      counted.add(q.id);
      attempted += 1;
      if (isCorrect) correctCount += 1;
      state.set(q.id, isCorrect ? "correct" : "wrong");
      updateTally(true);
      paintNav();
    }

    function lockChoices() {
      item.querySelectorAll('input[type="radio"]').forEach((input) => {
        input.disabled = true;
      });
      checkBtn.disabled = true;
    }

    checkBtn.addEventListener("click", () => {
      const selected = selectedKey();
      if (!selected) {
        item.classList.add("needs-choice");
        hint.hidden = false;
        return;
      }
      item.classList.remove("needs-choice");
      hint.hidden = true;
      const isCorrect = selected === q.answer;
      item.classList.toggle("is-correct", isCorrect);
      item.classList.toggle("is-wrong", !isCorrect);
      result.hidden = false;
      result.className = "mcq-result " + (isCorrect ? "is-correct" : "is-wrong");
      result.textContent = isCorrect ? "Correct／正確" : "Incorrect／唔啱";
      markChoices(selected);
      revealExplain();
      if (!isCorrect && window.CISC && typeof window.CISC.addWrong === "function") {
        window.CISC.addWrong({
          ...q,
          chapter: q.chapter != null ? q.chapter : data.chapter,
        });
      }
      if (isCorrect && allowRemove && removeBtn) removeBtn.hidden = false;
      if (
        isCorrect &&
        allowRemove &&
        window.CISC &&
        typeof window.CISC.removeWrong === "function"
      ) {
        // offer manual remove; do not auto-remove until user confirms via button
      }
      recordAttempt(isCorrect);
      lockChoices();
    });

    showBtn.addEventListener("click", () => {
      item.classList.remove("needs-choice");
      hint.hidden = true;
      markChoices(selectedKey());
      revealExplain();
    });

    if (removeBtn) {
      removeBtn.addEventListener("click", () => {
        if (window.CISC && typeof window.CISC.removeWrong === "function") {
          window.CISC.removeWrong(q.id);
        }
        item.remove();
        if (onRemove) onRemove(q.id);
      });
    }

    item.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.addEventListener("change", () => {
        item.classList.remove("needs-choice");
        hint.hidden = true;
      });
    });

    return item;
  }

  function renderList() {
    listHost.replaceChildren();
    const visible = visibleQuestions();
    if (!visible.length) {
      listHost.appendChild(
        el("p", "mcq-status", "No questions in this filter.／此篩選下沒有題目。")
      );
      return;
    }
    visible.forEach((q) => {
      const index = questions.indexOf(q);
      listHost.appendChild(buildItem(q, index));
    });
  }

  function rebuildTools() {
    tools.replaceChildren();
    const mk = (label, fn) => {
      const b = el("button", "btn btn-ghost");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", fn);
      return b;
    };
    tools.appendChild(
      mk("Shuffle／打亂", () => {
        shuffleInPlace(questions);
        renderList();
        paintNav();
      })
    );
    tools.appendChild(
      mk("All／全部", () => {
        filter = "all";
        renderList();
      })
    );
    tools.appendChild(
      mk("Unseen／未做", () => {
        filter = "unseen";
        renderList();
      })
    );
    tools.appendChild(
      mk("Wrong／錯題", () => {
        filter = "wrong";
        renderList();
      })
    );
    if (persistProgress && data.chapter != null) {
      tools.appendChild(
        mk("Reset chapter／重設本章", () => {
          if (!confirm("Reset this chapter's progress?／重設本章進度？")) return;
          attempted = 0;
          correctCount = 0;
          counted.clear();
          state.clear();
          if (window.CISC && typeof window.CISC.clearProgress === "function") {
            window.CISC.clearProgress(data.chapter);
          }
          updateTally(true);
          renderList();
          paintNav();
        })
      );
    }
  }

  rebuildTools();
  updateTally(false);
  paintNav();
  renderList();
}

window.mountMcqList = function mountMcqList(containerEl, questions, options) {
  if (!containerEl) return;
  renderMcqBank(
    containerEl,
    { chapter: null, questions: Array.isArray(questions) ? questions : [] },
    Object.assign({ persistProgress: false }, options || {})
  );
};

window.mountMcq = async function mountMcq(containerEl, dataUrl) {
  if (!containerEl) return;

  containerEl.classList.add("mcq");
  containerEl.replaceChildren(el("p", "mcq-status", "Loading questions…／載入題目中…"));

  let data;
  try {
    const res = await fetch(dataUrl);
    if (!res.ok) throw new Error(res.status + " " + res.statusText);
    data = await res.json();
  } catch (err) {
    containerEl.replaceChildren(
      el("p", "mcq-status", "Could not load questions／無法載入題目：" + err.message)
    );
    return;
  }

  renderMcqBank(containerEl, data, { persistProgress: true });
};
