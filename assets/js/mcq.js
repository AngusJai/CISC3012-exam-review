function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function renderMcqBank(containerEl, data, options) {
  const persistProgress = !options || options.persistProgress !== false;
  const questions = Array.isArray(data.questions) ? data.questions : [];
  let attempted = 0;
  let correctCount = 0;
  const counted = new Set();

  containerEl.classList.add("mcq");

  const header = el("div", "mcq-header");
  const tally = el("p", "mcq-tally");
  header.appendChild(tally);
  containerEl.replaceChildren(header);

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

  updateTally(false);

  questions.forEach((q, index) => {
    const item = el("article", "mcq-item");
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

    const actions = el("div", "mcq-actions");
    const checkBtn = el("button", "btn");
    checkBtn.type = "button";
    checkBtn.textContent = "Check／核對";
    const showBtn = el("button", "btn btn-ghost");
    showBtn.type = "button";
    showBtn.textContent = "Show answer／睇答案";
    actions.appendChild(checkBtn);
    actions.appendChild(showBtn);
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
      updateTally(true);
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
        return;
      }
      item.classList.remove("needs-choice");
      const isCorrect = selected === q.answer;
      item.classList.toggle("is-correct", isCorrect);
      item.classList.toggle("is-wrong", !isCorrect);
      result.hidden = false;
      result.className = "mcq-result " + (isCorrect ? "is-correct" : "is-wrong");
      result.textContent = isCorrect ? "Correct／正確" : "Incorrect／唔啱";
      markChoices(selected);
      revealExplain();
      if (!isCorrect && window.CISC && typeof window.CISC.addWrong === "function") {
        window.CISC.addWrong({ ...q, chapter: q.chapter != null ? q.chapter : data.chapter });
      }
      recordAttempt(isCorrect);
      lockChoices();
    });

    showBtn.addEventListener("click", () => {
      item.classList.remove("needs-choice");
      markChoices(selectedKey());
      revealExplain();
    });

    containerEl.appendChild(item);
  });
}

window.mountMcqList = function mountMcqList(containerEl, questions) {
  if (!containerEl) return;
  renderMcqBank(
    containerEl,
    { chapter: null, questions: Array.isArray(questions) ? questions : [] },
    { persistProgress: false }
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
