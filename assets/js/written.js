function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function appendParagraphs(parent, className, text) {
  const chunks = String(text || "")
    .split(/\n\n+/)
    .map((part) => part.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
  if (chunks.length === 0) {
    parent.appendChild(el("p", className, ""));
    return;
  }
  chunks.forEach((chunk) => parent.appendChild(el("p", className, chunk)));
}

window.mountWritten = async function mountWritten(containerEl, dataUrl) {
  if (!containerEl) return;

  containerEl.classList.add("written");
  containerEl.replaceChildren(el("p", "mcq-status", "Loading written question…／載入申論題中…"));

  let data;
  try {
    const res = await fetch(dataUrl);
    if (!res.ok) throw new Error(res.status + " " + res.statusText);
    data = await res.json();
  } catch (err) {
    containerEl.replaceChildren(
      el("p", "mcq-status", "Could not load the written question／無法載入申論題：" + err.message)
    );
    return;
  }

  const parts = Array.isArray(data.parts) ? data.parts : [];
  containerEl.replaceChildren();

  const head = el("div", "card");
  head.appendChild(el("h3", null, data.title_en || "Written question"));
  if (data.title_zh) head.appendChild(el("p", "zh", data.title_zh));
  if (data.time_minutes != null) {
    head.appendChild(el("p", "en", "Suggested time: " + data.time_minutes + " minutes."));
    head.appendChild(el("p", "zh", "建議時間：" + data.time_minutes + " 分鐘。"));
  }
  if (data.timing_tip_en) head.appendChild(el("p", "en", data.timing_tip_en));
  if (data.timing_tip_zh) head.appendChild(el("p", "zh", data.timing_tip_zh));
  if (data.mnemonic_en || data.mnemonic_zh) {
    const tip = el("p", "tip");
    tip.appendChild(el("strong", null, "Memory cue／記憶口訣："));
    tip.appendChild(document.createTextNode(" "));
    if (data.mnemonic_en) tip.appendChild(el("span", "en", data.mnemonic_en));
    if (data.mnemonic_zh) tip.appendChild(el("span", "zh", data.mnemonic_zh));
    head.appendChild(tip);
  }
  containerEl.appendChild(head);

  parts.forEach((part) => {
    const article = el("article", "card");
    if (part.id) article.id = "written-" + part.id;

    const marks = part.marks != null ? " — " + part.marks + "%" : "";
    article.appendChild(el("h3", null, "(" + (part.id || "?") + ")" + marks));
    article.appendChild(el("p", "en", part.prompt_en || ""));
    if (part.prompt_zh) article.appendChild(el("p", "zh", part.prompt_zh));

    article.appendChild(el("h4", null, "Marking points／給分點"));
    const list = el("ol", "written-points");
    (part.points || []).forEach((point) => {
      const item = el("li");
      item.appendChild(el("span", "en", point.en || ""));
      if (point.zh) item.appendChild(el("span", "zh", point.zh));
      list.appendChild(item);
    });
    article.appendChild(list);

    const details = document.createElement("details");
    details.className = "written-model";
    const summary = document.createElement("summary");
    summary.textContent = "Model answer／範答";
    details.appendChild(summary);
    appendParagraphs(details, "en", part.model_en || "");
    appendParagraphs(details, "zh", part.model_zh || "");
    article.appendChild(details);

    containerEl.appendChild(article);
  });

  const missesEn = Array.isArray(data.common_misses_en) ? data.common_misses_en : [];
  const missesZh = Array.isArray(data.common_misses_zh) ? data.common_misses_zh : [];
  if (missesEn.length || missesZh.length) {
    const box = el("aside", "card");
    box.appendChild(el("h3", null, "Common misses／常見失分"));
    const ul = el("ul", "written-misses");
    const count = Math.max(missesEn.length, missesZh.length);
    for (let i = 0; i < count; i++) {
      const item = el("li");
      if (missesEn[i]) item.appendChild(el("span", "en", missesEn[i]));
      if (missesZh[i]) item.appendChild(el("span", "zh", missesZh[i]));
      ul.appendChild(item);
    }
    box.appendChild(ul);
    containerEl.appendChild(box);
  }
};
