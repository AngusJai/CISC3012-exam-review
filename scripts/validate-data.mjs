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
