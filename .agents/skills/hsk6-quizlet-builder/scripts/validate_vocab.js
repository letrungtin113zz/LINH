#!/usr/bin/env node
/**
 * Validates syntax and data integrity of the HSK 6 Quizlet web app.
 * Usage: node validate_vocab.js [project_dir]
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const rootDir = path.resolve(process.argv[2] || process.cwd());
const vocabPath = path.join(rootDir, "data", "vocab.js");
const appPath = path.join(rootDir, "app.js");

for (const file of [vocabPath, appPath, path.join(rootDir, "index.html"), path.join(rootDir, "styles.css")]) {
  if (!fs.existsSync(file)) {
    console.error(`Missing required file: ${file}`);
    process.exit(1);
  }
}

execFileSync(process.execPath, ["-c", vocabPath], { stdio: "inherit" });
execFileSync(process.execPath, ["-c", appPath], { stdio: "inherit" });

global.window = {};
require(vocabPath);

const units = global.window.HSK6_UNITS || [];
const lessons = global.window.HSK6_LESSONS || [];
const seenIds = new Set();
let totalWords = 0;
let readyLessons = 0;
let extraWords = 0;
let errors = 0;

for (const lesson of lessons) {
  if (!lesson.ready) continue;
  readyLessons++;
  lesson.words.forEach((w, idx) => {
    totalWords++;
    if (w.extra) extraWords++;
    if (seenIds.has(w.id)) {
      console.error(`Duplicate word id: ${w.id}`);
      errors++;
    }
    seenIds.add(w.id);

    if (w.order !== idx + 1) {
      console.error(`Order mismatch in Lesson ${lesson.id}: expected ${idx + 1}, got ${w.order} (${w.hanzi})`);
      errors++;
    }
    if (!w.hanzi || !w.pinyin || !w.meaning) {
      console.error(`Incomplete entry in Lesson ${lesson.id} #${idx + 1}:`, w);
      errors++;
    }
    if (/^\d+\./.test(w.hanzi) || w.hanzi.includes("*")) {
      console.error(`Dirty hanzi (contains number or *) in Lesson ${lesson.id} #${idx + 1}: ${w.hanzi}`);
      errors++;
    }
  });
}

console.log(`Units: ${units.length} | Lessons: ${readyLessons}/${lessons.length} ready | Total words: ${totalWords} | Extra (*): ${extraWords}`);
if (errors > 0) {
  console.error(`Validation failed with ${errors} error(s).`);
  process.exit(1);
}
console.log("VALIDATION_PASSED");
