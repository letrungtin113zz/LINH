---
name: hsk6-quizlet-builder
description: >-
  Continue building, verifying, extending, or deploying the Quizlet-style HSK 6
  flashcard and confusing-distractor quiz web app (QuizHSK). Use this skill
  whenever the user wants to resume work on the HSK 6 vocabulary app, test the
  20-lesson UI, fix bugs, deploy to GitHub Pages, or extract new lessons (e.g.
  HSK 6 Tập 2 / Lessons 21–40) following the user's exact card and quiz rules.
---

# HSK 6 Quizlet Builder & Project Handoff

Use this skill to resume the **QuizHSK** project seamlessly in a new account or session without losing any context, user preferences, or technical details.

## Current Project State (Handoff Snapshot)

- **Workspace**: `c:\Users\hackn\OneDrive\Desktop\LINH` (static web app ready for GitHub Pages; no build step required).
- **Source Textbook**: *Giáo trình chuẩn HSK 6 - Tập 1* (20 lessons across 5 units, originally from `C:\Users\hackn\OneDrive\Desktop\HSK6.pdf`, a 244-page scanned image PDF).
- **Completed**:
  - **All 20 lessons (922 words, including 18 `*` extra words)** extracted and verified against page scans in `data/vocab.js` (`window.HSK6_UNITS` and `window.HSK6_LESSONS`).
  - Lesson 1–4 UI was browser-verified earlier (3D flip, Pinyin toggle, distractor explanation banner, 0 console errors).
  - Updated `index.html` and `app.js` to unlock all 20 lessons, add per-Unit combined sets (`Chủ đề 1–5`), expand `CONFUSABLE_CLUSTERS`, and add the `Trong cùng Chủ đề (4 bài)` distractor pool.
  - Added **Auto-Pronounce (`🔊 Tự phát âm`, shortcut `V`)** and **Auto-Flip (`▶️ Tự động lật`, shortcut `G`)** in Flashcards mode:
    - Two independent toggle buttons (can use Auto-pronounce manually or together with Auto-flip).
    - Reads **Chinese (`zh-CN`) only** whenever the Chinese side is visible (respects `Đảo mặt thẻ`).
    - Speed selector (`#fcAutoSpeedSelect`): `Nhanh (2s)`, `Vừa (3.5s, default)`, `Chậm (5s)`, with automatic speech-finish grace wait so audio is not clipped.
    - Automatically stops at the back of the last card and shows `#fcAutoCompleteBanner` with a `🔁 Phát lại vòng mới` button.
  - Syntax & data integrity verified via `node --check` and `validate_vocab.js` (20 lessons, 922 words, 0 duplicate IDs).
- **Pending / Next Steps to Offer the User**:
  1. **Browser UI verification for the 20-lesson update**: The 20-lesson UI changes (`unit-*` sets, `all-ready` 922-word view, `unit` distractor pool) have **not** yet been visually verified in a live browser (the headless webview was unavailable during the last check).
  2. **GitHub Pages deployment**: Help the user push `index.html`, `styles.css`, `app.js`, `data/vocab.js`, `README.md` to GitHub and enable GitHub Pages.
  3. **Extend to Tập 2 (Bài 21–40)**: If the user provides *HSK 6 Tập 2* PDF, follow the scan-and-verify workflow in [project-spec.md](./references/project-spec.md).

## Non-Negotiable User Rules

Always preserve these requirements when modifying or extending the app:
1. **Vocabulary Scope**: Extract ONLY from the shaded **New Words (`生词`)** sidebar column of each lesson. **Exclude** *Expansion (`扩展`)* sections. **Include** words marked with `*` (`extra: true`).
2. **Flashcard Front & Back**:
   - **Front**: `Hanzi` + `Pinyin` — **NO** leading order numbers (`1.`, `2.`...) displayed on the card face.
   - **Back**: `Part of Speech` + `Vietnamese Meaning` (if `pos` is `""`, such as 4-character idioms, display `meaning` cleanly without a leading space).
   - **Pinyin Toggle**: Keep the global `Pinyin: BẬT / TẮT` button (and `P` shortcut) working across Flashcards, Quiz prompts/options, and the Terms list.
3. **Confusing Distractors ("Đáp án sai phải gây nhiễu")**: Never use purely random distractors. Wrong options must be scored by same `pos`, same Hanzi character length, shared characters, similar Pinyin, semantic overlap, and `CONFUSABLE_CLUSTERS`.
4. **Static GitHub Pages Compatibility**: Keep using `<script src="data/vocab.js"></script>` with `window.HSK6_*` globals and relative paths so `index.html` works both via `file://` double-click and on GitHub Pages.
5. **Language**: Communicate with the user in **Vietnamese**.

## Workflows

### 1. Validate Data & Syntax
Run the bundled validator before any preview or commit:
```powershell
node ./scripts/validate_vocab.js "c:\Users\hackn\OneDrive\Desktop\LINH"
```
(From workspace root: `node .agents/skills/hsk6-quizlet-builder/scripts/validate_vocab.js .`)

### 2. Restore App From Skill (If Moving to a New Machine)
If the user switched to a new PC where the `LINH` workspace doesn't exist yet, a full snapshot of the app (`index.html`, `styles.css`, `app.js`, `data/vocab.js`, `README.md`) is stored in [resources/app-bundle](./resources/app-bundle) (in the global skill directory). Copy those files into the user's target project folder and run `validate_vocab.js`.

### 3. Verify UI in Browser
Start a local static server and test with the `browser` subagent (remember to stop the server afterward):
```powershell
python -m http.server 8125 --bind 127.0.0.1
```
Check: 0 console errors, `20/20` lessons & `922` words in Library, `借助` (`jièzhù` / `đgt. nhờ vào, nhờ sự giúp đỡ của`) at Lesson 5 #3, Pinyin toggle hiding/showing Pinyin, and Learn/Test distractor explanation banners.

### 4. Deep Reference & Adding More Books/Lessons
Read [project-spec.md](./references/project-spec.md) for the exact `vocab.js` schema, distractor scoring weights, `pymupdf` PDF rendering recipe (handling rotated scanned pages with `prerotate(90)`), and GitHub Pages instructions.
