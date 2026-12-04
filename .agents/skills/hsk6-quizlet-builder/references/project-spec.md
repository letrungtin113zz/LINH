# HSK 6 Quizlet Web App — Technical & Extraction Specification

## 1. Repository / File Layout

Workspace root (`c:\Users\hackn\OneDrive\Desktop\LINH`):
- `index.html` — Single-page Quizlet-style UI (`libraryView`, `studySetView` with `Thẻ ghi nhớ`, `Học (Trắc nghiệm)`, `Kiểm tra tổng hợp`, and `Thuật ngữ trong học phần này`).
- `styles.css` — Light/Dark theme (`[data-theme="dark"]`), 3D card flip (`rotateX(180deg)`), `.pinyin-hidden` toggle rules, responsive mobile layout.
- `app.js` — State management (`localStorage`), 3D flashcard controls + Auto-Pronounce (`V`) & Auto-Flip (`G`, 2s/3.5s/5s) + Web Speech API (`zh-CN`), Smart Plausible Distractor Engine, Learn & Test grading.
- `data/vocab.js` — Defines `window.HSK6_UNITS` (5 units) and `window.HSK6_LESSONS` (20 lessons, 922 words).
- `README.md` — Local usage & GitHub Pages deployment guide.

## 2. Data Schema (`data/vocab.js`)

```js
window.HSK6_UNITS = [
  { id: 1, titleZh: "第一单元：生活点滴", titleVi: "Chủ đề 1: Những việc nhỏ nhặt trong cuộc sống", lessons: [1, 2, 3, 4] },
  // ... units 1..5
];

window.HSK6_LESSONS = [
  {
    id: 1,
    unit: 1,
    titleZh: "孩子给我们的启示",
    titleVi: "Điều con trẻ dạy chúng ta",
    ready: true,
    words: [
      { id: "L01-01", order: 1, hanzi: "启示", pinyin: "qǐshì", pos: "dt.", meaning: "sự khai sáng, sự gợi ý" },
      { id: "L01-02", order: 2, hanzi: "老公", pinyin: "lǎogōng", pos: "dt.", meaning: "chồng", extra: true }
    ]
  }
];
```

- `id`: `"L<lesson 2 digits>-<order 2 digits>"` (must be globally unique).
- `order`: Continuous integer `1..N` inside each lesson (used for default book sorting, **never** rendered on Flashcard faces).
- `pos`: Vietnamese abbreviation printed in the book (`dt.`, `đgt.`, `tt.`, `phó.`, `liên.`, `lượng.`, `giới.`, `trợ.`, `đt.`, `ct.`, `đgt./dt.`, `dt./đgt.`, `đgt./liên.`, `liên./giới.`), or `""` when omitted (typically 4-char idioms/phrases).
- `extra`: `true` only when marked with `*` in the `生词` column.

## 3. Smart Distractor Engine (`app.js`)

`scoreDistractorSimilarity(target, cand)` ranks wrong candidates using:
1. **Same `pos`** (+50 pts; or +65 pts if both `pos === ""` for idioms/fixed phrases).
2. **Same Hanzi length** (+26 pts, or +38 pts when `hanzi.length >= 3`; +8 pts if length diff is 1).
3. **Shared Hanzi characters** (+36 pts per shared character, e.g., `和蔼 / 和气 / 和睦`).
4. **`CONFUSABLE_CLUSTERS` membership** (+42 pts for curated HSK 6 confusable semantic/orthographic groups).
5. **Pinyin phonetic similarity** (+40 pts exact toneless match, +18 pts same 3-char prefix, +14 pts same 3-char suffix).
6. **Vietnamese meaning keyword overlap** (+20 pts for shared meaningful tokens >= 3 chars).
7. **Same/adjacent lesson** (+14 pts same lesson, +7 pts adjacent).
8. **Random jitter** (`0..11` pts) so repeated quizzes vary within top confusing candidates, while deduplicating identical back-side meanings.

## 4. Lesson Word Counts (HSK 6 Tập 1 — Verified)

| Lesson | Words | Lesson | Words |
| :--- | :---: | :--- | :---: |
| Bài 1 | 40 | Bài 11 | 46 |
| Bài 2 | 44 | Bài 12 | 44 |
| Bài 3 | 44 | Bài 13 | 51 |
| Bài 4 | 48 | Bài 14 | 50 |
| Bài 5 | 44 | Bài 15 | 47 |
| Bài 6 | 46 | Bài 16 | 45 |
| Bài 7 | 45 | Bài 17 | 44 |
| Bài 8 | 41 | Bài 18 | 48 |
| Bài 9 | 47 | Bài 19 | 46 |
| Bài 10 | 51 | Bài 20 | 51 |
| **Total** | **922** | | |

## 5. Extending to HSK 6 Tập 2 (or Other Scanned PDFs)

`HSK6.pdf` is a scanned image PDF (no embedded text layer except watermarks) and pages are stored rotated 90 degrees (`page.rotation == 90`).
If extracting a similar PDF (`pymupdf` is installed in Python 3.13):
1. Render upright page images using `prerotate(90)`:
   ```python
   import pymupdf as fz
   doc = fz.open(r"path\to\book.pdf")
   doc[page_idx].get_pixmap(matrix=fz.Matrix(1.6, 1.6).prerotate(90)).save("page.png")
   ```
2. Read the rendered PNGs visually (`read_file`) to transcribe the shaded `生词` column verbatim (and cross-check against the back-of-book `词语总表` index if needed).
3. Never rely on PDF text extraction (`get_text()`) for scanned PDFs like this series.
4. Append new units/lessons to `data/vocab.js`, expand `CONFUSABLE_CLUSTERS` in `app.js`, and run `validate_vocab.js`.

## 6. Known UX Detail to Check During Browser Testing

- When switching lessons via `#quickLessonSelect` while a card is flipped, `rebuildFlashcardDeck()` sets `state.fcFlipped = false` and calls `renderFlashcard()`, which toggles `.is-flipped` off. Verify transitions feel smooth and check mobile responsiveness (`<= 768px`) and `unit-*` / `all-ready` views.

## 7. GitHub Pages Deployment Steps

1. Create a GitHub repository (e.g. `hsk6-quizlet`).
2. Push `index.html`, `styles.css`, `app.js`, `README.md`, and `data/vocab.js` to `main`.
3. In GitHub: **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
