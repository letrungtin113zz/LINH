/**
 * HSK 6 Quizlet Web Application
 * - Flashcard 3D chuẩn Quizlet (không hiện số thứ tự, có nút Bật/Tắt Pinyin toàn cục, phát âm zh-CN, gắn sao, lọc từ chưa thuộc)
 * - Trắc nghiệm gây nhiễu thông minh (Smart Plausible Distractor Engine):
 *   chấm điểm độ tương đồng dựa trên từ loại (pos), số lượng chữ Hán, chữ Hán chung, âm Pinyin gần giống,
 *   nhóm từ đồng nghĩa/dễ nhầm HSK6 và từ khóa nghĩa tiếng Việt.
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    THEME: "hsk6_quizlet_theme",
    SHOW_PINYIN: "hsk6_quizlet_show_pinyin",
    STARRED: "hsk6_quizlet_starred_ids",
    MASTERY: "hsk6_quizlet_mastery_map",
    LAST_SET: "hsk6_quizlet_last_set",
    AUTO_AUDIO: "hsk6_quizlet_auto_audio",
    AUTO_SPEED: "hsk6_quizlet_auto_speed"
  };

  // Các cụm từ vựng HSK 6 đặc biệt dễ gây nhầm lẫn (Confusable Semantic / Orthographic Clusters)
  const CONFUSABLE_CLUSTERS = [
    ["L01-16", "L01-28", "L02-01", "L02-02", "L02-04", "L03-22", "L01-17", "L10-10", "L17-24"], // 融洽, 和睦, 和蔼, 和气, 慈祥, 斯文, 亲密, 和谐, 文雅
    ["L02-03", "L04-19", "L06-11", "L10-01", "L17-11", "L17-22"], // 目光, 眼光, 眼色, 视野, 视线, 视力
    ["L04-20", "L11-27", "L16-04", "L16-05", "L15-24", "L03-05"], // 盯, 凝视, 瞪, 注视, 目睹, 打量
    ["L01-31", "L01-36", "L01-26", "L14-02"], // 反问, 反驳, 附和, 评论
    ["L01-01", "L01-34", "L01-37", "L12-31", "L12-32"], // 启示, 启蒙, 意识, 暗示, 提示
    ["L01-04", "L02-18", "L02-11", "L03-44", "L05-01", "L16-15", "L16-21"], // 巴不得, 恨不得, 向往, 期望, 迫不及待, 指望, 渴望
    ["L04-01", "L04-02", "L04-18", "L04-24", "L05-13"], // 厌倦, 厌恶, 蔑视, 可恶, 反感
    ["L02-35", "L02-36", "L08-08", "L18-20", "L20-25", "L03-25"], // 掩饰, 隐瞒, 掩盖, 覆盖, 隐蔽, 欺骗
    ["L01-38", "L04-14", "L05-36", "L05-17", "L02-28"], // 实行, 实施, 执行, 策划, 规划
    ["L01-13", "L01-40", "L04-13", "L18-33", "L16-02"], // 督促, 约束, 强迫, 节制, 压抑
    ["L01-32", "L02-14", "L02-23", "L02-42", "L11-39", "L18-03"], // 瞬间, 片刻, 刹那, 顿时, 即时, 随即
    ["L05-02", "L05-03", "L10-38", "L05-11"], // 依靠, 借助, 得力, 涉及
    ["L06-02", "L14-11", "L06-01", "L06-09", "L07-40"], // 职位, 职务, 上任, 就职, 就业
    ["L07-38", "L10-08", "L07-09", "L19-19"], // 以致, 以至, 致使, 进而
    ["L13-18", "L16-24", "L14-43"], // 便于, 以便, 免得
    ["L13-02", "L13-22", "L19-02", "L14-47", "L15-19"], // 一向, 一度, 历来, 时常, 时而
    ["L02-43", "L15-31", "L18-13", "L20-44"], // 不由得, 不禁, 宁愿, 宁肯
    ["L08-14", "L08-15", "L12-06", "L17-31", "L17-27", "L08-18"], // 阐述, 陈述, 描绘, 论证, 推论, 推测
    ["L06-23", "L08-12", "L19-39", "L03-11", "L12-14"], // 展示, 呈现, 展现, 流露, 暴露
    ["L10-32", "L16-10", "L16-12", "L16-43"], // 分辨, 辨认, 识别, 鉴别
    ["L11-40", "L11-46", "L14-49", "L11-38"], // 操纵, 操作, 支配, 遥控
    ["L14-08", "L18-14", "L17-15", "L17-16"], // 疲惫, 疲倦, 迟钝, 迟缓
    ["L14-23", "L18-10", "L19-14", "L09-42"], // 惊奇, 惊讶, 诧异, 震惊
    ["L06-30", "L14-48", "L06-28", "L05-04"], // 凑合, 将就, 敷衍, 勉强
    ["L14-10", "L15-37", "L06-04", "L10-41"], // 开拓, 开辟, 创立, 创新
    ["L05-15", "L19-30", "L02-29", "L09-03"], // 忍耐, 忍受, 熬, 憋
    ["L03-04", "L08-28", "L10-27", "L19-42", "L20-04"], // 模样, 面貌, 形态, 造型, 外表
    ["L01-35", "L03-06", "L05-06", "L18-04", "L18-05", "L18-16", "L19-40"] // Lượng từ: 任, 番, 栋, 株, 粒, 幢, 丛
  ];

  const UNITS = window.HSK6_UNITS || [];
  const LESSONS = window.HSK6_LESSONS || [];

  // Đánh dấu bài học vào từng từ để phục vụ bộ lọc và thuật toán gây nhiễu
  const ALL_READY_WORDS = [];
  const WORD_BY_ID = new Map();

  LESSONS.forEach((lesson) => {
    if (lesson.ready && Array.isArray(lesson.words)) {
      lesson.words.forEach((w) => {
        const enriched = Object.assign({}, w, {
          lessonId: lesson.id,
          unitId: lesson.unit,
          lessonTitleZh: lesson.titleZh,
          lessonTitleVi: lesson.titleVi
        });
        ALL_READY_WORDS.push(enriched);
        WORD_BY_ID.set(enriched.id, enriched);
      });
    }
  });

  // =========================================================================
  // STATE QUẢN LÝ TOÀN ỨNG DỤNG
  // =========================================================================
  const state = {
    view: "set", // 'library' | 'set'
    currentSetKey: loadString(STORAGE_KEYS.LAST_SET, "lesson-1"), // 'lesson-1'..'lesson-4' | 'all-ready' | 'starred'
    studyMode: "flashcards", // 'flashcards' | 'learn' | 'test'
    showPinyin: loadBool(STORAGE_KEYS.SHOW_PINYIN, true),
    theme: loadString(STORAGE_KEYS.THEME, "light"),
    starredIds: new Set(loadJson(STORAGE_KEYS.STARRED, [])),
    mastery: loadJson(STORAGE_KEYS.MASTERY, {}), // { [wordId]: 'known' | 'learning' }

    // Flashcards state
    fcDeck: [],
    fcIndex: 0,
    fcFlipped: false,
    fcSwapped: false,
    fcShuffled: false,
    fcOnlyUnlearned: false,
    fcAutoAudio: loadBool(STORAGE_KEYS.AUTO_AUDIO, false),
    fcAutoPlay: false,
    fcAutoSpeed: Number(loadString(STORAGE_KEYS.AUTO_SPEED, "3500")) || 3500,

    // Learn (Quiz tức thì) state
    learnQueue: [],
    learnIndex: 0,
    learnCorrectCount: 0,
    learnWrongIds: [],
    learnCurrentQuestion: null,
    learnAnswered: false,

    // Test (Đề kiểm tra tổng hợp) state
    testQuestions: [],
    testAnswers: {}, // { [qIndex]: optionIndex }
    testSubmitted: false,

    // Terms list state
    termQuery: "",
    onlyStarredTerms: false
  };

  // Kiểm tra nếu currentSetKey không hợp lệ (ví dụ 'starred' mà chưa có sao)
  if (state.currentSetKey === "starred" && state.starredIds.size === 0) {
    state.currentSetKey = "lesson-1";
  }

  // =========================================================================
  // HÀM TIỆN ÍCH LƯU TRỮ & ĐỊNH DẠNG
  // =========================================================================
  function loadString(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? v : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function loadBool(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? v === "true" : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  let autoPlayTimer = null;
  let lastAutoSpokenToken = "";

  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
      localStorage.setItem(STORAGE_KEYS.SHOW_PINYIN, String(state.showPinyin));
      localStorage.setItem(STORAGE_KEYS.STARRED, JSON.stringify(Array.from(state.starredIds)));
      localStorage.setItem(STORAGE_KEYS.MASTERY, JSON.stringify(state.mastery));
      localStorage.setItem(STORAGE_KEYS.LAST_SET, state.currentSetKey);
      localStorage.setItem(STORAGE_KEYS.AUTO_AUDIO, String(state.fcAutoAudio));
      localStorage.setItem(STORAGE_KEYS.AUTO_SPEED, String(state.fcAutoSpeed));
    } catch (_) {
      // Ignore private browsing storage quota issues
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatFullBackText(word) {
    return word.pos ? `${word.pos} ${word.meaning}` : word.meaning;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Strip tone marks from Pinyin for phonetic similarity scoring
  function normalizePinyin(py) {
    return String(py || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z]/g, "");
  }

  // Phát âm tiếng Trung bằng Web Speech API
  function speakChinese(text, event) {
    if (event) {
      event.stopPropagation();
    }
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      utter.rate = 0.88;
      const voices = window.speechSynthesis.getVoices();
      const zhVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("zh"));
      if (zhVoice) utter.voice = zhVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  // =========================================================================
  // LẤY DỮ LIỆU HỌC PHẦN ĐANG CHỌN
  // =========================================================================
  function getActiveSetInfo() {
    if (state.currentSetKey === "all-ready") {
      return {
        key: "all-ready",
        title: "Tổng hợp toàn bộ 20 bài HSK 6 (Tập 1)",
        subtitle: `Giáo trình chuẩn HSK 6 • Toàn bộ ${ALL_READY_WORDS.length} từ mới`,
        words: ALL_READY_WORDS.slice()
      };
    }

    const unitMatch = /^unit-(\d+)$/.exec(state.currentSetKey);
    if (unitMatch) {
      const unitId = Number(unitMatch[1]);
      const unit = UNITS.find((u) => u.id === unitId);
      if (unit) {
        const unitWords = ALL_READY_WORDS.filter((w) => w.unitId === unit.id);
        return {
          key: `unit-${unit.id}`,
          unitId: unit.id,
          title: `${unit.titleZh}`,
          subtitle: `${unit.titleVi} (Bài ${unit.lessons[0]}–${unit.lessons[unit.lessons.length - 1]}) • ${unitWords.length} thuật ngữ`,
          words: unitWords
        };
      }
    }

    if (state.currentSetKey === "starred") {
      const starredWords = ALL_READY_WORDS.filter((w) => state.starredIds.has(w.id));
      if (starredWords.length > 0) {
        return {
          key: "starred",
          title: "★ Học phần Từ gắn sao của bạn",
          subtitle: `Các từ khó cần ôn kỹ • ${starredWords.length} thuật ngữ`,
          words: starredWords
        };
      }
      state.currentSetKey = "lesson-1";
    }

    const match = /^lesson-(\d+)$/.exec(state.currentSetKey);
    const lessonId = match ? Number(match[1]) : 1;
    const lesson = LESSONS.find((l) => l.id === lessonId && l.ready) || LESSONS[0];
    const words = ALL_READY_WORDS.filter((w) => w.lessonId === lesson.id);

    return {
      key: `lesson-${lesson.id}`,
      lessonId: lesson.id,
      unitId: lesson.unit,
      title: `Bài ${lesson.id}: ${lesson.titleZh}`,
      subtitle: `${lesson.titleVi} • ${words.length} thuật ngữ`,
      words
    };
  }

  // =========================================================================
  // THUẬT TOÁN TẠO ĐÁP ÁN SAI GÂY NHIỄU (PLAUSIBLE DISTRACTOR ENGINE)
  // =========================================================================
  function extractVietnameseTokens(meaning) {
    return String(meaning || "")
      .toLowerCase()
      .replace(/[(),.;/]/g, " ")
      .split(/\s+/)
      .filter((tok) => tok.length >= 3 && !["của", "các", "một", "những", "trong", "không", "được", "người"].includes(tok));
  }

  /**
   * Tính điểm "độ gây nhiễu" của ứng viên `cand` so với từ đúng `target`.
   * Điểm càng cao => đáp án sai càng hợp lý, khiến người học không thể đoán mò qua mẹo hình thức.
   */
  function scoreDistractorSimilarity(target, cand) {
    let score = 0;
    const reasons = [];

    // 1. Cùng từ loại (Part of Speech) — yếu tố quan trọng nhất để không đoán mò theo "đgt.", "tt.", "dt."
    if (target.pos === cand.pos) {
      if (target.pos === "") {
        score += 65; // Thành ngữ / cụm cố định đi cùng thành ngữ
        reasons.push("cùng nhóm thành ngữ/cụm cố định");
      } else {
        score += 50;
        reasons.push(`cùng từ loại (${target.pos})`);
      }
    }

    // 2. Cùng độ dài chữ Hán (1 chữ vs 1 chữ, 2 chữ vs 2 chữ, 4 chữ vs 4 chữ)
    const lenDiff = Math.abs(target.hanzi.length - cand.hanzi.length);
    if (lenDiff === 0) {
      score += target.hanzi.length >= 3 ? 38 : 26;
      if (target.hanzi.length >= 3) {
        reasons.push(`cùng cấu trúc ${target.hanzi.length} chữ Hán`);
      }
    } else if (lenDiff === 1) {
      score += 8;
    }

    // 3. Có chung chữ Hán (ví dụ: 和蔼 - 和气 - 和睦, 目光 - 眼光, 反问 - 反驳, 启示 - 启蒙)
    const targetChars = Array.from(target.hanzi);
    const sharedChars = targetChars.filter((ch) => cand.hanzi.includes(ch));
    if (sharedChars.length > 0) {
      score += 36 * sharedChars.length;
      reasons.push(`chung chữ Hán "${sharedChars.join("")}"`);
    }

    // 4. Nằm trong nhóm từ dễ nhầm lẫn HSK 6 đã biên soạn
    for (const cluster of CONFUSABLE_CLUSTERS) {
      if (cluster.includes(target.id) && cluster.includes(cand.id)) {
        score += 42;
        if (!reasons.includes("nét nghĩa/ngữ cảnh dễ nhầm")) {
          reasons.push("nét nghĩa/ngữ cảnh rất dễ nhầm");
        }
      }
    }

    // 5. Pinyin gần giống (đồng âm hoặc cùng âm đầu/vần)
    const pyTarget = normalizePinyin(target.pinyin);
    const pyCand = normalizePinyin(cand.pinyin);
    if (pyTarget && pyCand) {
      if (pyTarget === pyCand) {
        score += 40;
        reasons.push("đồng âm Pinyin");
      } else if (pyTarget.slice(0, 3) === pyCand.slice(0, 3) && pyTarget.length >= 3) {
        score += 18;
        reasons.push("âm đọc Pinyin gần giống");
      } else if (pyTarget.slice(-3) === pyCand.slice(-3) && pyTarget.length >= 4) {
        score += 14;
      }
    }

    // 6. Có từ khóa tiếng Việt giao nhau (ví dụ cùng có từ "hòa", "mắt", "lòng", "khỏi", "thúc"...)
    const viTarget = extractVietnameseTokens(target.meaning);
    const viCand = extractVietnameseTokens(cand.meaning);
    const overlapVi = viTarget.filter((t) => viCand.includes(t));
    if (overlapVi.length > 0) {
      score += 20;
      reasons.push("nét nghĩa tiếng Việt gần nhau");
    }

    // 7. Cùng bài học hoặc bài liền kề (cùng chủ đề ngữ cảnh)
    if (target.lessonId === cand.lessonId) {
      score += 14;
    } else if (Math.abs(target.lessonId - cand.lessonId) === 1) {
      score += 7;
    }

    // Cộng nhiễu ngẫu nhiên nhỏ (0 -> 11 điểm) để mỗi lần làm lại bộ đáp án vẫn linh hoạt trong top ứng viên tốt nhất
    const jitter = Math.random() * 11;

    return {
      word: cand,
      rawScore: score,
      totalScore: score + jitter,
      reasonText: reasons.slice(0, 2).join(", ") || "từ vựng cùng cấp độ HSK 6"
    };
  }

  /**
   * Chọn ra 3 đáp án sai gây nhiễu cao nhất cho từ `targetWord`
   */
  function pickConfusingDistractors(targetWord, poolMode) {
    let candidatePool = ALL_READY_WORDS;
    if (poolMode === "current") {
      candidatePool = getActiveSetInfo().words;
    } else if (poolMode === "unit") {
      candidatePool = ALL_READY_WORDS.filter((w) => w.unitId === targetWord.unitId);
    }

    if (candidatePool.length < 4) {
      candidatePool = ALL_READY_WORDS;
    }

    const targetBack = formatFullBackText(targetWord).trim().toLowerCase();

    const scored = candidatePool
      .filter((w) => {
        if (w.id === targetWord.id) return false;
        if (w.hanzi === targetWord.hanzi) return false;
        // Tránh 2 đáp án có nghĩa tiếng Việt giống hệt nhau 100% gây tranh cãi
        if (formatFullBackText(w).trim().toLowerCase() === targetBack) return false;
        return true;
      })
      .map((cand) => scoreDistractorSimilarity(targetWord, cand))
      .sort((a, b) => b.totalScore - a.totalScore);

    // Lấy top ứng viên điểm cao nhất, đảm bảo 3 đáp án sai không trùng nghĩa nhau
    const chosen = [];
    const usedMeanings = new Set([targetBack]);

    for (const item of scored) {
      const mKey = formatFullBackText(item.word).trim().toLowerCase();
      if (usedMeanings.has(mKey)) continue;
      usedMeanings.add(mKey);
      chosen.push(item);
      if (chosen.length === 3) break;
    }

    return chosen;
  }

  /**
   * Dựng đối tượng 1 câu hỏi trắc nghiệm 4 lựa chọn
   */
  function buildQuizQuestion(targetWord, directionSetting, poolMode) {
    const actualDirection =
      directionSetting === "mixed"
        ? Math.random() < 0.5
          ? "zh-to-vi"
          : "vi-to-zh"
        : directionSetting;

    const distractors = pickConfusingDistractors(targetWord, poolMode);

    const rawOptions = [
      {
        word: targetWord,
        isCorrect: true,
        distractorReason: ""
      },
      ...distractors.map((d) => ({
        word: d.word,
        isCorrect: false,
        distractorReason: d.reasonText
      }))
    ];

    const options = shuffleArray(rawOptions);
    const correctIndex = options.findIndex((o) => o.isCorrect);

    return {
      target: targetWord,
      direction: actualDirection,
      options,
      correctIndex
    };
  }

  // =========================================================================
  // THAO TÁC GIAO DIỆN CHUNG (THEME, PINYIN, NAVIGATION)
  // =========================================================================
  function applyThemeAndPinyinUI() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) {
      themeBtn.textContent = state.theme === "dark" ? "☀️" : "🌙";
    }

    document.body.classList.toggle("pinyin-hidden", !state.showPinyin);
    const pyBtn = document.getElementById("pinyinToggleBtn");
    const pyLbl = document.getElementById("pinyinToggleLabel");
    if (pyBtn && pyLbl) {
      pyBtn.classList.toggle("is-on", state.showPinyin);
      pyLbl.textContent = state.showPinyin ? "Pinyin: BẬT" : "Pinyin: TẮT";
    }
  }

  function switchMainView(viewName) {
    state.view = viewName;
    const libEl = document.getElementById("libraryView");
    const setEl = document.getElementById("studySetView");
    const navLibBtn = document.getElementById("navLibraryBtn");
    const navSetBtn = document.getElementById("navCurrentSetBtn");

    if (viewName === "library") {
      stopAutoPlay();
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      libEl.classList.remove("hidden");
      setEl.classList.add("hidden");
      navLibBtn.classList.add("active");
      navSetBtn.classList.remove("active");
      renderLibraryView();
    } else {
      libEl.classList.add("hidden");
      setEl.classList.remove("hidden");
      navLibBtn.classList.remove("active");
      navSetBtn.classList.add("active");
      renderStudySetHeader();
      renderTermsSection();
      if (state.studyMode === "flashcards") {
        maybeAutoSpeakCurrentCard();
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectStudySet(setKey) {
    if (setKey === "starred" && state.starredIds.size === 0) {
      alert("Bạn chưa gắn sao (☆) từ vựng nào! Hãy nhấn biểu tượng ngôi sao trên thẻ hoặc danh sách từ để gom từ khó.");
      return;
    }
    state.currentSetKey = setKey;
    state.fcOnlyUnlearned = false;
    state.fcShuffled = false;
    saveStorage();

    rebuildFlashcardDeck();
    initLearnSession();
    initTestSession();
    switchMainView("set");
  }

  function switchStudyMode(mode) {
    state.studyMode = mode;
    document.querySelectorAll(".mode-tile").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });

    document.getElementById("flashcardsPanel").classList.toggle("hidden", mode !== "flashcards");
    document.getElementById("learnPanel").classList.toggle("hidden", mode !== "learn");
    document.getElementById("testPanel").classList.toggle("hidden", mode !== "test");
    document.getElementById("termsSection").classList.toggle("hidden", mode === "test");

    if (mode !== "flashcards") {
      stopAutoPlay();
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    }

    if (mode === "flashcards") {
      renderFlashcard();
      maybeAutoSpeakCurrentCard();
    } else if (mode === "learn") {
      if (!state.learnCurrentQuestion && state.learnIndex === 0) {
        initLearnSession();
      } else {
        renderLearnStage();
      }
    } else if (mode === "test") {
      if (state.testQuestions.length === 0) {
        initTestSession();
      } else {
        renderTestStage();
      }
    }
  }

  // =========================================================================
  // RENDER VIEW 1: THƯ VIỆN 20 BÀI HỌC
  // =========================================================================
  function renderLibraryView() {
    const readyCount = LESSONS.filter((l) => l.ready).length;
    const knownTotal = ALL_READY_WORDS.filter((w) => state.mastery[w.id] === "known").length;

    document.getElementById("statReadyLessons").textContent = `${readyCount}/${LESSONS.length}`;
    document.getElementById("statTotalWords").textContent = String(ALL_READY_WORDS.length);
    document.getElementById("statKnownWords").textContent = String(knownTotal);

    // Render Special Combined Sets
    const specialGrid = document.getElementById("specialSetsGrid");
    const allKnownPct = ALL_READY_WORDS.length
      ? Math.round((knownTotal / ALL_READY_WORDS.length) * 100)
      : 0;

    const starredCount = state.starredIds.size;

    specialGrid.innerHTML = `
      <div class="set-card ${state.currentSetKey === "all-ready" ? "active-set" : ""}" data-open-set="all-ready">
        <div>
          <div class="set-card-top">
            <span class="lesson-tag">🔥 Tổng hợp toàn sách</span>
            <span class="word-count-badge">${ALL_READY_WORDS.length} thuật ngữ</span>
          </div>
          <h3>Gộp toàn bộ Bài 1 – Bài 20</h3>
          <p>Ôn luyện tổng lực ${ALL_READY_WORDS.length} từ vựng &amp; thành ngữ HSK 6 Tập 1 với độ nhiễu trắc nghiệm cao nhất.</p>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-secondary);">
            <span>Tiến độ thuộc bài</span>
            <span>${knownTotal}/${ALL_READY_WORDS.length} (${allKnownPct}%)</span>
          </div>
          <div class="set-progress-mini"><span style="width:${allKnownPct}%"></span></div>
        </div>
      </div>

      <div class="set-card ${starredCount === 0 ? "locked" : ""} ${state.currentSetKey === "starred" ? "active-set" : ""}" data-open-set="starred">
        <div>
          <div class="set-card-top">
            <span class="lesson-tag gold">★ Từ khó gắn sao</span>
            <span class="word-count-badge">${starredCount} thuật ngữ</span>
          </div>
          <h3>Bộ từ vựng gắn sao của tôi</h3>
          <p>${starredCount > 0 ? "Tập trung lật thẻ và làm trắc nghiệm riêng các từ bạn đánh dấu sao." : "Nhấn biểu tượng ☆ trên thẻ hoặc danh sách từ để tạo bộ ôn riêng."}</p>
        </div>
      </div>
    `;

    // Render 5 Units (20 Lessons)
    const unitsContainer = document.getElementById("unitsContainer");
    unitsContainer.innerHTML = UNITS.map((unit) => {
      const unitLessons = LESSONS.filter((l) => l.unit === unit.id);
      const unitWordsCount = ALL_READY_WORDS.filter((w) => w.unitId === unit.id).length;
      const cardsHtml = unitLessons
        .map((lesson) => {
          if (lesson.ready) {
            const lWords = ALL_READY_WORDS.filter((w) => w.lessonId === lesson.id);
            const lKnown = lWords.filter((w) => state.mastery[w.id] === "known").length;
            const pct = lWords.length ? Math.round((lKnown / lWords.length) * 100) : 0;
            const setKey = `lesson-${lesson.id}`;
            return `
              <div class="set-card ${state.currentSetKey === setKey ? "active-set" : ""}" data-open-set="${setKey}">
                <div>
                  <div class="set-card-top">
                    <span class="lesson-tag">Bài ${lesson.id}</span>
                    <span class="word-count-badge">${lWords.length} từ</span>
                  </div>
                  <h3 class="zh-text">${escapeHtml(lesson.titleZh)}</h3>
                  <p>${escapeHtml(lesson.titleVi)}</p>
                </div>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--text-secondary);">
                    <span>Đã thuộc ${lKnown}/${lWords.length}</span>
                    <span>${pct}%</span>
                  </div>
                  <div class="set-progress-mini"><span style="width:${pct}%"></span></div>
                </div>
              </div>
            `;
          }

          return `
            <div class="set-card locked">
              <div>
                <div class="set-card-top">
                  <span class="lesson-tag muted">Bài ${lesson.id}</span>
                  <span class="word-count-badge">Chưa có dữ liệu</span>
                </div>
                <h3 class="zh-text">${escapeHtml(lesson.titleZh)}</h3>
                <p>${escapeHtml(lesson.titleVi)}</p>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <div class="unit-section">
          <div class="unit-header">
            <div>
              <h2 class="zh-text" style="display:inline-block;margin-right:10px;">${escapeHtml(unit.titleZh)}</h2>
              <span>${escapeHtml(unit.titleVi)}</span>
            </div>
            <button type="button" class="tool-chip-btn ${state.currentSetKey === `unit-${unit.id}` ? "active" : ""}" data-open-set="unit-${unit.id}">
              📚 Học gộp Chủ đề ${unit.id} (${unitWordsCount} từ)
            </button>
          </div>
          <div class="lessons-grid">${cardsHtml}</div>
        </div>
      `;
    }).join("");

    // Bind click events on set cards
    document.querySelectorAll("[data-open-set]").forEach((card) => {
      card.addEventListener("click", () => {
        const targetSet = card.getAttribute("data-open-set");
        if (targetSet === "starred" && state.starredIds.size === 0) return;
        selectStudySet(targetSet);
      });
    });
  }

  // =========================================================================
  // RENDER HEADER HỌC PHẦN & DROPDOWN CHỌN NHANH
  // =========================================================================
  function renderStudySetHeader() {
    const info = getActiveSetInfo();
    document.getElementById("setMainTitle").textContent = info.title;
    document.getElementById("setSubTitle").textContent = info.subtitle;

    const selectEl = document.getElementById("quickLessonSelect");
    const options = [];

    options.push(
      `<option value="all-ready" ${info.key === "all-ready" ? "selected" : ""}>🔥 Toàn bộ Bài 1–20 (${ALL_READY_WORDS.length} từ)</option>`
    );

    if (state.starredIds.size > 0) {
      options.push(
        `<option value="starred" ${info.key === "starred" ? "selected" : ""}>★ Từ gắn sao (${state.starredIds.size} từ)</option>`
      );
    }

    UNITS.forEach((u) => {
      const uKey = `unit-${u.id}`;
      const uCount = ALL_READY_WORDS.filter((w) => w.unitId === u.id).length;
      options.push(`<optgroup label="${escapeHtml(u.titleVi)}">`);
      options.push(
        `<option value="${uKey}" ${info.key === uKey ? "selected" : ""}>📚 Gộp Chủ đề ${u.id}: Bài ${u.lessons[0]}–${u.lessons[u.lessons.length - 1]} (${uCount} từ)</option>`
      );
      LESSONS.filter((l) => l.unit === u.id && l.ready).forEach((l) => {
        const key = `lesson-${l.id}`;
        options.push(
          `<option value="${key}" ${info.key === key ? "selected" : ""}>Bài ${l.id}: ${escapeHtml(l.titleZh)} (${l.words.length} từ)</option>`
        );
      });
      options.push(`</optgroup>`);
    });

    selectEl.innerHTML = options.join("");
  }

  // =========================================================================
  // CHẾ ĐỘ 1: FLASHCARD 3D CHUẨN QUIZLET + TỰ ĐỘNG LẬT & TỰ ĐỘNG PHÁT ÂM
  // =========================================================================
  function isChineseFaceShowing() {
    return (!state.fcSwapped && !state.fcFlipped) || (state.fcSwapped && state.fcFlipped);
  }

  function maybeAutoSpeakCurrentCard(force = false) {
    if (!state.fcAutoAudio || state.view !== "set" || state.studyMode !== "flashcards" || !state.fcDeck.length) {
      return;
    }
    if (!isChineseFaceShowing()) {
      lastAutoSpokenToken = "";
      return;
    }
    const word = state.fcDeck[state.fcIndex];
    if (!word) return;
    const token = `${word.id}:${state.fcIndex}:${state.fcFlipped}:${state.fcSwapped}`;
    if (!force && lastAutoSpokenToken === token) return;
    lastAutoSpokenToken = token;
    speakChinese(word.hanzi);
  }

  function clearAutoPlayTimer() {
    if (autoPlayTimer) {
      clearTimeout(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function hideAutoCompleteBanner() {
    const banner = document.getElementById("fcAutoCompleteBanner");
    if (banner) banner.classList.add("hidden");
  }

  function showAutoCompleteBanner() {
    const banner = document.getElementById("fcAutoCompleteBanner");
    if (banner) banner.classList.remove("hidden");
  }

  function syncAutoControlsUI() {
    const audioBtn = document.getElementById("fcAutoAudioBtn");
    if (audioBtn) {
      audioBtn.classList.toggle("active", state.fcAutoAudio);
      audioBtn.textContent = state.fcAutoAudio ? "🔊 Tự phát âm: BẬT" : "🔊 Tự phát âm";
    }

    const playBtn = document.getElementById("fcAutoPlayBtn");
    if (playBtn) {
      playBtn.classList.toggle("playing", state.fcAutoPlay);
      playBtn.textContent = state.fcAutoPlay ? "⏸️ Đang tự lật" : "▶️ Tự động lật";
    }

    const speedSel = document.getElementById("fcAutoSpeedSelect");
    if (speedSel) {
      speedSel.value = String(state.fcAutoSpeed);
    }
  }

  function stopAutoPlay(keepBanner = false) {
    state.fcAutoPlay = false;
    clearAutoPlayTimer();
    if (!keepBanner) {
      hideAutoCompleteBanner();
    }
    syncAutoControlsUI();
  }

  function scheduleNextAutoStep(extraWaitCount = 0) {
    clearAutoPlayTimer();
    if (!state.fcAutoPlay || state.view !== "set" || state.studyMode !== "flashcards" || !state.fcDeck.length) {
      return;
    }

    const delay = extraWaitCount > 0 ? 500 : state.fcAutoSpeed;
    autoPlayTimer = setTimeout(() => {
      autoPlayTimer = null;
      if (!state.fcAutoPlay || state.view !== "set" || state.studyMode !== "flashcards" || !state.fcDeck.length) {
        return;
      }

      // Nếu đang bật tự phát âm và giọng đọc chưa dứt, chờ thêm tối đa ~1.5s để không cắt ngang chữ Hán
      if (
        state.fcAutoAudio &&
        extraWaitCount < 3 &&
        "speechSynthesis" in window &&
        window.speechSynthesis.speaking
      ) {
        scheduleNextAutoStep(extraWaitCount + 1);
        return;
      }

      if (!state.fcFlipped) {
        state.fcFlipped = true;
        renderFlashcard();
        maybeAutoSpeakCurrentCard();
        scheduleNextAutoStep(0);
      } else if (state.fcIndex < state.fcDeck.length - 1) {
        state.fcFlipped = false;
        state.fcIndex += 1;
        renderFlashcard();
        maybeAutoSpeakCurrentCard();
        scheduleNextAutoStep(0);
      } else {
        stopAutoPlay(true);
        showAutoCompleteBanner();
      }
    }, delay);
  }

  function toggleAutoPlay() {
    if (state.fcAutoPlay) {
      stopAutoPlay(false);
      return;
    }
    hideAutoCompleteBanner();
    if (state.fcDeck.length > 0 && state.fcIndex === state.fcDeck.length - 1 && state.fcFlipped) {
      state.fcIndex = 0;
      state.fcFlipped = false;
    }
    state.fcAutoPlay = true;
    renderFlashcard();
    maybeAutoSpeakCurrentCard(true);
    scheduleNextAutoStep(0);
  }

  function toggleAutoAudio() {
    state.fcAutoAudio = !state.fcAutoAudio;
    saveStorage();
    syncAutoControlsUI();
    if (state.fcAutoAudio) {
      maybeAutoSpeakCurrentCard(true);
    } else {
      lastAutoSpokenToken = "";
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    }
  }

  function rebuildFlashcardDeck(skipAutoSpeak = false) {
    hideAutoCompleteBanner();
    const baseWords = getActiveSetInfo().words;
    let filtered = state.fcOnlyUnlearned
      ? baseWords.filter((w) => state.mastery[w.id] !== "known")
      : baseWords.slice();

    if (filtered.length === 0) {
      state.fcOnlyUnlearned = false;
      filtered = baseWords.slice();
    }

    if (state.fcShuffled) {
      filtered = shuffleArray(filtered);
    }

    state.fcDeck = filtered;
    state.fcIndex = 0;
    state.fcFlipped = false;
    lastAutoSpokenToken = "";
    renderFlashcard();
    if (!skipAutoSpeak) {
      maybeAutoSpeakCurrentCard();
    }
    if (state.fcAutoPlay) {
      scheduleNextAutoStep(0);
    }
  }

  function renderChineseSideHtml(word) {
    // Lưu ý yêu cầu 3: KHÔNG đưa số thứ tự vào mặt thẻ, có Pinyin bật/tắt mượt mà
    return `
      <div class="card-hanzi">${escapeHtml(word.hanzi)}</div>
      <div class="card-pinyin">${escapeHtml(word.pinyin)}</div>
    `;
  }

  function renderMeaningSideHtml(word) {
    return `
      <div class="card-meaning-wrap">
        ${word.pos ? `<span class="pos-badge">${escapeHtml(word.pos)}</span>` : ""}
        <div class="card-meaning-text">${escapeHtml(word.meaning)}</div>
      </div>
    `;
  }

  function renderFlashcard() {
    const allSetWords = getActiveSetInfo().words;
    const knownCount = allSetWords.filter((w) => state.mastery[w.id] === "known").length;
    const learningCount = allSetWords.filter((w) => state.mastery[w.id] === "learning").length;

    document.getElementById("fcKnownCount").textContent = String(knownCount);
    document.getElementById("fcLearningCount").textContent = String(learningCount);

    document.getElementById("fcFilterUnlearnedBtn").classList.toggle("active", state.fcOnlyUnlearned);
    document.getElementById("fcSwapFacesBtn").classList.toggle("active", state.fcSwapped);
    document.getElementById("fcShuffleBtn").classList.toggle("active", state.fcShuffled);
    syncAutoControlsUI();

    if (state.fcDeck.length === 0) {
      rebuildFlashcardDeck();
      return;
    }

    if (state.fcIndex >= state.fcDeck.length) state.fcIndex = state.fcDeck.length - 1;
    if (state.fcIndex < 0) state.fcIndex = 0;

    const word = state.fcDeck[state.fcIndex];
    const card3D = document.getElementById("flashcard3D");
    card3D.classList.toggle("is-flipped", state.fcFlipped);

    // Header labels & Extra (*) indicator
    document.getElementById("frontFaceLabelText").textContent = state.fcSwapped
      ? "Mặt trước • Từ loại & Nghĩa"
      : "Mặt trước • Tiếng Trung";
    document.getElementById("backFaceLabelText").textContent = state.fcSwapped
      ? "Mặt sau • Tiếng Trung"
      : "Mặt sau • Từ loại & Nghĩa";

    const extraBadge = document.getElementById("frontExtraBadge");
    extraBadge.classList.toggle("hidden", !word.extra);

    // Star buttons
    const isStarred = state.starredIds.has(word.id);
    ["frontStarBtn", "backStarBtn"].forEach((btnId) => {
      const btn = document.getElementById(btnId);
      btn.classList.toggle("starred", isStarred);
      btn.textContent = isStarred ? "★" : "☆";
    });

    // Front & Back body content
    const frontBody = document.getElementById("frontFaceBody");
    const backBody = document.getElementById("backFaceBody");

    if (!state.fcSwapped) {
      frontBody.innerHTML = renderChineseSideHtml(word);
      backBody.innerHTML = renderMeaningSideHtml(word);
    } else {
      frontBody.innerHTML = renderMeaningSideHtml(word);
      backBody.innerHTML = renderChineseSideHtml(word);
    }

    // Progress & Navigation buttons
    const total = state.fcDeck.length;
    const currentNum = state.fcIndex + 1;
    document.getElementById("fcCounterText").textContent = `${currentNum} / ${total}`;
    document.getElementById("fcProgressBar").style.width = `${(currentNum / total) * 100}%`;

    document.getElementById("fcPrevBtn").disabled = state.fcIndex === 0;
    document.getElementById("fcNextBtn").disabled = state.fcIndex === total - 1;
  }

  function toggleStarWord(wordId, event) {
    if (event) event.stopPropagation();
    if (state.starredIds.has(wordId)) {
      state.starredIds.delete(wordId);
    } else {
      state.starredIds.add(wordId);
    }
    saveStorage();
    renderStudySetHeader();
    if (state.studyMode === "flashcards") renderFlashcard();
    renderTermsSection();
  }

  function markCurrentCardMastery(status) {
    if (!state.fcDeck.length) return;
    hideAutoCompleteBanner();
    const word = state.fcDeck[state.fcIndex];
    state.mastery[word.id] = status;
    saveStorage();

    if (state.fcIndex < state.fcDeck.length - 1) {
      state.fcFlipped = false;
      state.fcIndex += 1;
    }
    renderFlashcard();
    maybeAutoSpeakCurrentCard();
    if (state.fcAutoPlay) {
      scheduleNextAutoStep(0);
    }
    renderTermsSection();
  }

  // =========================================================================
  // CHẾ ĐỘ 2: LEARN MODE (TRẮC NGHIỆM TỨC THÌ - PHÂN TÍCH ĐÁP ÁN NHIỄU)
  // =========================================================================
  function initLearnSession(customWordList) {
    const sourceWords = customWordList || getActiveSetInfo().words;
    state.learnQueue = shuffleArray(sourceWords);
    state.learnIndex = 0;
    state.learnCorrectCount = 0;
    state.learnWrongIds = [];
    state.learnAnswered = false;
    prepareCurrentLearnQuestion();
    if (state.studyMode === "learn") {
      renderLearnStage();
    }
  }

  function prepareCurrentLearnQuestion() {
    if (state.learnIndex >= state.learnQueue.length) {
      state.learnCurrentQuestion = null;
      return;
    }
    const direction = document.getElementById("learnDirectionSelect")?.value || "zh-to-vi";
    const poolMode = document.getElementById("learnPoolSelect")?.value || "all";
    const word = state.learnQueue[state.learnIndex];
    state.learnCurrentQuestion = buildQuizQuestion(word, direction, poolMode);
    state.learnAnswered = false;
  }

  function renderLearnPromptHtml(q) {
    if (q.direction === "zh-to-vi") {
      return `
        <div class="quiz-prompt-hanzi">
          <span>${escapeHtml(q.target.hanzi)}</span>
          <button type="button" class="card-action-btn" data-speak="${escapeHtml(q.target.hanzi)}" title="Nghe phát âm">🔊</button>
        </div>
        <div class="quiz-prompt-pinyin">${escapeHtml(q.target.pinyin)}</div>
      `;
    }
    return `
      <div>
        ${q.target.pos ? `<span class="pos-badge" style="margin-bottom:8px;">${escapeHtml(q.target.pos)}</span>` : ""}
        <div class="quiz-prompt-meaning">${escapeHtml(q.target.meaning)}</div>
      </div>
    `;
  }

  function renderOptionInnerHtml(optWord, direction) {
    if (direction === "zh-to-vi") {
      return `
        <div class="option-main">
          ${optWord.pos ? `<strong style="color:var(--brand);">${escapeHtml(optWord.pos)}</strong> ` : ""}${escapeHtml(optWord.meaning)}
        </div>
      `;
    }
    return `
      <div class="option-main zh-opt">${escapeHtml(optWord.hanzi)}</div>
      <div class="option-pinyin">${escapeHtml(optWord.pinyin)}</div>
    `;
  }

  function renderLearnStage() {
    const container = document.getElementById("learnStageContainer");
    const total = state.learnQueue.length;

    // Nếu đã hoàn thành vòng trắc nghiệm
    if (!state.learnCurrentQuestion || state.learnIndex >= total) {
      const pct = total ? Math.round((state.learnCorrectCount / total) * 100) : 0;
      const wrongWords = state.learnWrongIds
        .map((id) => WORD_BY_ID.get(id))
        .filter(Boolean);

      container.innerHTML = `
        <div class="score-summary-card">
          <div class="score-circle">
            <span class="pct">${pct}%</span>
          </div>
          <h2>Hoàn thành lượt Học trắc nghiệm!</h2>
          <p style="color:var(--text-secondary);margin-bottom:22px;">
            Bạn trả lời đúng <strong>${state.learnCorrectCount} / ${total}</strong> câu trước các phương án gây nhiễu.
          </p>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
            ${
              wrongWords.length > 0
                ? `<button type="button" class="btn btn-primary" id="retryWrongLearnBtn">🎯 Ôn lại ${wrongWords.length} câu làm sai</button>`
                : ""
            }
            <button type="button" class="btn btn-secondary" id="fullRestartLearnBtn">🔄 Luyện lại toàn bộ (${getActiveSetInfo().words.length} từ)</button>
          </div>
        </div>
      `;

      document.getElementById("retryWrongLearnBtn")?.addEventListener("click", () => {
        initLearnSession(wrongWords);
      });
      document.getElementById("fullRestartLearnBtn")?.addEventListener("click", () => {
        initLearnSession();
      });
      return;
    }

    const q = state.learnCurrentQuestion;
    const progressPct = Math.round(((state.learnIndex + 1) / total) * 100);

    const optionsHtml = q.options
      .map((opt, idx) => {
        let stateClass = "";
        if (state.learnAnswered) {
          if (opt.isCorrect) stateClass = "is-correct";
          else if (idx === state.learnPickedIndex) stateClass = "is-wrong";
        }
        return `
          <button
            type="button"
            class="quiz-option-btn ${stateClass}"
            data-learn-opt="${idx}"
            ${state.learnAnswered ? "disabled" : ""}
          >
            <span class="option-num">${idx + 1}</span>
            <div class="option-content">
              ${renderOptionInnerHtml(opt.word, q.direction)}
            </div>
          </button>
        `;
      })
      .join("");

    let feedbackHtml = "";
    if (state.learnAnswered) {
      const pickedOpt = q.options[state.learnPickedIndex];
      if (pickedOpt.isCorrect) {
        feedbackHtml = `
          <div class="quiz-feedback-panel">
            <div class="feedback-detail">
              <div class="feedback-title" style="color:var(--success);">✅ Chính xác!</div>
              <div class="feedback-sub">
                <strong class="zh-text">${escapeHtml(q.target.hanzi)}</strong> (${escapeHtml(q.target.pinyin)}) =
                <strong>${escapeHtml(formatFullBackText(q.target))}</strong>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="nextLearnQuestionBtn">
              Câu tiếp theo →
            </button>
          </div>
        `;
      } else {
        const wWrong = pickedOpt.word;
        feedbackHtml = `
          <div class="quiz-feedback-panel wrong">
            <div class="feedback-detail">
              <div class="feedback-title" style="color:var(--danger);">❌ Bạn đã mắc bẫy đáp án gây nhiễu!</div>
              <div class="feedback-sub">
                • Đáp án bạn chọn là của từ <strong class="zh-text">${escapeHtml(wWrong.hanzi)}</strong> (${escapeHtml(wWrong.pinyin)}):
                <em>${escapeHtml(formatFullBackText(wWrong))}</em> — đưa vào để gây nhiễu vì <strong>${escapeHtml(pickedOpt.distractorReason)}</strong>.<br/>
                • Đáp án đúng của <strong class="zh-text">${escapeHtml(q.target.hanzi)}</strong> (${escapeHtml(q.target.pinyin)}) là:
                <strong>${escapeHtml(formatFullBackText(q.target))}</strong>.
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="nextLearnQuestionBtn">
              Đã rõ, tiếp tục →
            </button>
          </div>
        `;
      }
    }

    container.innerHTML = `
      <div class="flashcard-progress-line" style="margin-bottom:14px;">
        <div class="flashcard-progress-fill" style="width:${progressPct}%"></div>
      </div>

      <div class="quiz-card">
        <div class="quiz-card-top">
          <div class="quiz-meta-left">
            <span class="face-label">Câu ${state.learnIndex + 1} / ${total}</span>
            <span class="distractor-badge">⚡ Đáp án gây nhiễu thông minh</span>
          </div>
          <span style="font-size:0.86rem;font-weight:700;color:var(--success);">
            Đúng: ${state.learnCorrectCount}
          </span>
        </div>

        <div class="quiz-prompt-box">
          ${renderLearnPromptHtml(q)}
        </div>

        <div class="quiz-section-instruction">
          ${q.direction === "zh-to-vi" ? "Chọn từ loại và nghĩa đúng nhất (Phím 1–4):" : "Chọn từ tiếng Trung đúng (Phím 1–4):"}
        </div>

        <div class="quiz-options-grid">
          ${optionsHtml}
        </div>

        ${feedbackHtml}
      </div>
    `;

    container.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", (e) => speakChinese(btn.getAttribute("data-speak"), e));
    });

    container.querySelectorAll("[data-learn-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleLearnAnswer(Number(btn.getAttribute("data-learn-opt")));
      });
    });

    document.getElementById("nextLearnQuestionBtn")?.addEventListener("click", advanceLearnQuestion);
  }

  function handleLearnAnswer(optIndex) {
    if (state.learnAnswered || !state.learnCurrentQuestion) return;
    state.learnAnswered = true;
    state.learnPickedIndex = optIndex;

    const q = state.learnCurrentQuestion;
    const picked = q.options[optIndex];

    if (picked.isCorrect) {
      state.learnCorrectCount += 1;
      state.mastery[q.target.id] = "known";
    } else {
      if (!state.learnWrongIds.includes(q.target.id)) {
        state.learnWrongIds.push(q.target.id);
      }
      state.mastery[q.target.id] = "learning";
    }
    saveStorage();
    renderLearnStage();
  }

  function advanceLearnQuestion() {
    if (!state.learnAnswered) return;
    state.learnIndex += 1;
    prepareCurrentLearnQuestion();
    renderLearnStage();
  }

  // =========================================================================
  // CHẾ ĐỘ 3: TEST MODE (BÀI KIỂM TRA TỔNG HỢP CHUẨN QUIZLET)
  // =========================================================================
  function initTestSession() {
    const words = shuffleArray(getActiveSetInfo().words);
    const countVal = document.getElementById("testCountSelect")?.value || "20";
    const direction = document.getElementById("testDirectionSelect")?.value || "mixed";

    const limit = countVal === "all" ? words.length : Math.min(Number(countVal), words.length);
    const selectedWords = words.slice(0, limit);

    state.testQuestions = selectedWords.map((w) => buildQuizQuestion(w, direction, "all"));
    state.testAnswers = {};
    state.testSubmitted = false;

    if (state.studyMode === "test") {
      renderTestStage();
    }
  }

  function renderTestStage() {
    const summaryEl = document.getElementById("testResultSummary");
    const listEl = document.getElementById("testQuestionsContainer");
    const submitBar = document.getElementById("testSubmitBar");
    const total = state.testQuestions.length;

    if (state.testSubmitted) {
      let correct = 0;
      state.testQuestions.forEach((q, idx) => {
        if (state.testAnswers[idx] === q.correctIndex) correct += 1;
      });
      const pct = total ? Math.round((correct / total) * 100) : 0;

      summaryEl.classList.remove("hidden");
      summaryEl.innerHTML = `
        <div class="score-summary-card">
          <div class="score-circle">
            <span class="pct">${pct}%</span>
          </div>
          <h2>Kết quả bài kiểm tra: ${correct} / ${total} câu đúng</h2>
          <p style="color:var(--text-secondary);margin-bottom:18px;">
            Xem chi tiết từng câu bên dưới để phân biệt các từ vựng gây nhiễu bạn đã chọn nhầm.
          </p>
          <button type="button" class="btn btn-primary" id="retakeNewTestBtn">⚡ Làm đề kiểm tra mới</button>
        </div>
      `;
      document.getElementById("retakeNewTestBtn")?.addEventListener("click", () => {
        initTestSession();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      submitBar.classList.add("hidden");
    } else {
      summaryEl.classList.add("hidden");
      submitBar.classList.remove("hidden");
      const answeredCount = Object.keys(state.testAnswers).length;
      document.getElementById("testAnsweredProgress").textContent = `Đã chọn ${answeredCount} / ${total} câu`;
    }

    listEl.innerHTML = state.testQuestions
      .map((q, qIdx) => {
        const pickedIdx = state.testAnswers[qIdx];

        const optsHtml = q.options
          .map((opt, oIdx) => {
            let cls = "";
            if (!state.testSubmitted) {
              if (pickedIdx === oIdx) cls = "selected-test";
            } else {
              if (opt.isCorrect) cls = "is-correct";
              else if (pickedIdx === oIdx) cls = "is-wrong";
            }

            return `
              <button
                type="button"
                class="quiz-option-btn ${cls}"
                data-test-q="${qIdx}"
                data-test-opt="${oIdx}"
                ${state.testSubmitted ? "disabled" : ""}
              >
                <span class="option-num">${String.fromCharCode(65 + oIdx)}</span>
                <div class="option-content">
                  ${renderOptionInnerHtml(opt.word, q.direction)}
                </div>
              </button>
            `;
          })
          .join("");

        let explainHtml = "";
        if (state.testSubmitted) {
          if (pickedIdx === q.correctIndex) {
            explainHtml = `
              <div class="quiz-feedback-panel" style="margin-top:14px;padding:12px 16px;">
                <div class="feedback-sub">
                  ✅ <strong>Chính xác:</strong> <span class="zh-text">${escapeHtml(q.target.hanzi)}</span> (${escapeHtml(q.target.pinyin)}) — ${escapeHtml(formatFullBackText(q.target))}
                </div>
              </div>
            `;
          } else {
            const pickedWord = pickedIdx !== undefined ? q.options[pickedIdx].word : null;
            explainHtml = `
              <div class="quiz-feedback-panel wrong" style="margin-top:14px;padding:12px 16px;">
                <div class="feedback-sub">
                  ${
                    pickedWord
                      ? `❌ Bạn chọn nhầm <strong class="zh-text">${escapeHtml(pickedWord.hanzi)}</strong> (${escapeHtml(pickedWord.pinyin)}: <em>${escapeHtml(formatFullBackText(pickedWord))}</em>).<br/>`
                      : `⚠️ Bạn chưa chọn đáp án cho câu này.<br/>`
                  }
                  👉 Đáp án đúng: <strong class="zh-text">${escapeHtml(q.target.hanzi)}</strong> (${escapeHtml(q.target.pinyin)}) — <strong>${escapeHtml(formatFullBackText(q.target))}</strong>
                </div>
              </div>
            `;
          }
        }

        return `
          <div class="quiz-card">
            <div class="quiz-card-top">
              <span class="face-label">Câu ${qIdx + 1} / ${total}</span>
              <span style="font-size:0.8rem;color:var(--text-muted);">Bài ${q.target.lessonId}</span>
            </div>
            <div class="quiz-prompt-box" style="min-height:84px;margin-bottom:18px;">
              ${renderLearnPromptHtml(q)}
            </div>
            <div class="quiz-options-grid">
              ${optsHtml}
            </div>
            ${explainHtml}
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", (e) => speakChinese(btn.getAttribute("data-speak"), e));
    });

    listEl.querySelectorAll("[data-test-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.testSubmitted) return;
        const qIdx = Number(btn.getAttribute("data-test-q"));
        const oIdx = Number(btn.getAttribute("data-test-opt"));
        state.testAnswers[qIdx] = oIdx;
        renderTestStage();
      });
    });
  }

  // =========================================================================
  // DANH SÁCH THUẬT NGỮ TRONG HỌC PHẦN (TERMS IN THIS SET)
  // =========================================================================
  function renderTermsSection() {
    const allWords = getActiveSetInfo().words;
    const query = state.termQuery.trim().toLowerCase();

    const filtered = allWords.filter((w) => {
      if (state.onlyStarredTerms && !state.starredIds.has(w.id)) return false;
      if (!query) return true;
      return (
        w.hanzi.toLowerCase().includes(query) ||
        w.pinyin.toLowerCase().includes(query) ||
        normalizePinyin(w.pinyin).includes(query) ||
        w.meaning.toLowerCase().includes(query) ||
        w.pos.toLowerCase().includes(query)
      );
    });

    document.getElementById("termsSectionTitle").textContent =
      `Thuật ngữ trong học phần này (${filtered.length}/${allWords.length})`;
    document.getElementById("filterStarredTermsBtn").classList.toggle("active", state.onlyStarredTerms);

    const listEl = document.getElementById("termsListContainer");
    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="text-align:center;padding:28px;color:var(--text-secondary);background:var(--bg-surface);border-radius:var(--radius-md);border:1px solid var(--border-color);">
          Không tìm thấy từ vựng nào khớp bộ lọc hiện tại.
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((w) => {
        const starred = state.starredIds.has(w.id);
        return `
          <div class="term-row">
            <div class="term-front-col">
              <div class="term-hanzi">
                ${escapeHtml(w.hanzi)}
                ${w.extra ? `<span class="extra-word-chip" title="Từ mở rộng đánh dấu *">*</span>` : ""}
              </div>
              <div class="term-pinyin">${escapeHtml(w.pinyin)}</div>
            </div>
            <div class="term-back-col">
              ${w.pos ? `<span class="term-pos">${escapeHtml(w.pos)}</span>` : ""}
              <span>${escapeHtml(w.meaning)}</span>
            </div>
            <div class="term-actions-col">
              <button type="button" class="card-action-btn" data-term-speak="${escapeHtml(w.hanzi)}" title="Phát âm">
                🔊
              </button>
              <button type="button" class="card-action-btn ${starred ? "starred" : ""}" data-term-star="${w.id}" title="Gắn sao từ khó">
                ${starred ? "★" : "☆"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-term-speak]").forEach((btn) => {
      btn.addEventListener("click", (e) => speakChinese(btn.getAttribute("data-term-speak"), e));
    });

    listEl.querySelectorAll("[data-term-star]").forEach((btn) => {
      btn.addEventListener("click", (e) => toggleStarWord(btn.getAttribute("data-term-star"), e));
    });
  }

  // =========================================================================
  // SỰ KIỆN & PHÍM TẮT BÀN PHÍM
  // =========================================================================
  function bindEvents() {
    // Top bar
    document.getElementById("brandHomeBtn").addEventListener("click", (e) => {
      e.preventDefault();
      switchMainView("library");
    });
    document.getElementById("navLibraryBtn").addEventListener("click", () => switchMainView("library"));
    document.getElementById("navCurrentSetBtn").addEventListener("click", () => switchMainView("set"));
    document.getElementById("backToLibraryBtn").addEventListener("click", () => switchMainView("library"));

    // Pinyin toggle
    document.getElementById("pinyinToggleBtn").addEventListener("click", () => {
      state.showPinyin = !state.showPinyin;
      saveStorage();
      applyThemeAndPinyinUI();
    });

    // Theme toggle
    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveStorage();
      applyThemeAndPinyinUI();
    });

    // Quick lesson select
    document.getElementById("quickLessonSelect").addEventListener("change", (e) => {
      selectStudySet(e.target.value);
    });

    // Study mode tiles
    document.querySelectorAll(".mode-tile").forEach((btn) => {
      btn.addEventListener("click", () => switchStudyMode(btn.dataset.mode));
    });

    // Flashcard interactions
    document.getElementById("flashcard3D").addEventListener("click", () => {
      hideAutoCompleteBanner();
      state.fcFlipped = !state.fcFlipped;
      renderFlashcard();
      maybeAutoSpeakCurrentCard();
      if (state.fcAutoPlay) {
        scheduleNextAutoStep(0);
      }
    });

    document.getElementById("fcAutoAudioBtn").addEventListener("click", () => {
      toggleAutoAudio();
    });

    document.getElementById("fcAutoPlayBtn").addEventListener("click", () => {
      toggleAutoPlay();
    });

    document.getElementById("fcAutoSpeedSelect").addEventListener("change", (e) => {
      state.fcAutoSpeed = Number(e.target.value) || 3500;
      saveStorage();
      if (state.fcAutoPlay) {
        scheduleNextAutoStep(0);
      }
    });

    document.getElementById("fcReplayAutoBtn").addEventListener("click", () => {
      hideAutoCompleteBanner();
      state.fcIndex = 0;
      state.fcFlipped = false;
      state.fcAutoPlay = true;
      renderFlashcard();
      maybeAutoSpeakCurrentCard(true);
      scheduleNextAutoStep(0);
    });

    document.getElementById("fcDismissAutoBannerBtn").addEventListener("click", () => {
      hideAutoCompleteBanner();
    });

    ["frontAudioBtn", "backAudioBtn"].forEach((id) => {
      document.getElementById(id).addEventListener("click", (e) => {
        const w = state.fcDeck[state.fcIndex];
        if (w) speakChinese(w.hanzi, e);
      });
    });

    ["frontStarBtn", "backStarBtn"].forEach((id) => {
      document.getElementById(id).addEventListener("click", (e) => {
        const w = state.fcDeck[state.fcIndex];
        if (w) toggleStarWord(w.id, e);
      });
    });

    document.getElementById("fcPrevBtn").addEventListener("click", () => {
      if (state.fcIndex > 0) {
        hideAutoCompleteBanner();
        state.fcFlipped = false;
        state.fcIndex -= 1;
        renderFlashcard();
        maybeAutoSpeakCurrentCard();
        if (state.fcAutoPlay) {
          scheduleNextAutoStep(0);
        }
      }
    });

    document.getElementById("fcNextBtn").addEventListener("click", () => {
      if (state.fcIndex < state.fcDeck.length - 1) {
        hideAutoCompleteBanner();
        state.fcFlipped = false;
        state.fcIndex += 1;
        renderFlashcard();
        maybeAutoSpeakCurrentCard();
        if (state.fcAutoPlay) {
          scheduleNextAutoStep(0);
        }
      }
    });

    document.getElementById("fcShuffleBtn").addEventListener("click", () => {
      state.fcShuffled = !state.fcShuffled;
      rebuildFlashcardDeck();
    });

    document.getElementById("fcResetOrderBtn").addEventListener("click", () => {
      state.fcShuffled = false;
      state.fcOnlyUnlearned = false;
      rebuildFlashcardDeck();
    });

    document.getElementById("fcSwapFacesBtn").addEventListener("click", () => {
      hideAutoCompleteBanner();
      state.fcSwapped = !state.fcSwapped;
      state.fcFlipped = false;
      lastAutoSpokenToken = "";
      renderFlashcard();
      maybeAutoSpeakCurrentCard();
      if (state.fcAutoPlay) {
        scheduleNextAutoStep(0);
      }
    });

    document.getElementById("fcFilterUnlearnedBtn").addEventListener("click", () => {
      const unlearnedCount = getActiveSetInfo().words.filter((w) => state.mastery[w.id] !== "known").length;
      if (!state.fcOnlyUnlearned && unlearnedCount === 0) {
        alert("Tuyệt vời! Bạn đã đánh dấu Đã thuộc toàn bộ từ trong học phần này.");
        return;
      }
      state.fcOnlyUnlearned = !state.fcOnlyUnlearned;
      rebuildFlashcardDeck();
    });

    document.getElementById("fcMarkLearningBtn").addEventListener("click", () => markCurrentCardMastery("learning"));
    document.getElementById("fcMarkKnownBtn").addEventListener("click", () => markCurrentCardMastery("known"));

    // Learn config
    document.getElementById("learnDirectionSelect").addEventListener("change", () => initLearnSession());
    document.getElementById("learnPoolSelect").addEventListener("change", () => initLearnSession());
    document.getElementById("restartLearnBtn").addEventListener("click", () => initLearnSession());

    // Test config
    document.getElementById("generateNewTestBtn").addEventListener("click", () => initTestSession());
    document.getElementById("testCountSelect").addEventListener("change", () => initTestSession());
    document.getElementById("testDirectionSelect").addEventListener("change", () => initTestSession());
    document.getElementById("submitTestBtn").addEventListener("click", () => {
      state.testSubmitted = true;
      renderTestStage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Terms search & star filter
    document.getElementById("termSearchInput").addEventListener("input", (e) => {
      state.termQuery = e.target.value;
      renderTermsSection();
    });

    document.getElementById("filterStarredTermsBtn").addEventListener("click", () => {
      state.onlyStarredTerms = !state.onlyStarredTerms;
      renderTermsSection();
    });

    // Shortcuts modal
    const modal = document.getElementById("shortcutsModal");
    document.getElementById("shortcutsBtn").addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("closeShortcutsBtn").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });

    // Global Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        state.showPinyin = !state.showPinyin;
        saveStorage();
        applyThemeAndPinyinUI();
        return;
      }

      if (state.view !== "set") return;

      if (state.studyMode === "flashcards") {
        if (e.code === "Space") {
          e.preventDefault();
          hideAutoCompleteBanner();
          state.fcFlipped = !state.fcFlipped;
          renderFlashcard();
          maybeAutoSpeakCurrentCard();
          if (state.fcAutoPlay) {
            scheduleNextAutoStep(0);
          }
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          if (state.fcIndex < state.fcDeck.length - 1) {
            hideAutoCompleteBanner();
            state.fcFlipped = false;
            state.fcIndex += 1;
            renderFlashcard();
            maybeAutoSpeakCurrentCard();
            if (state.fcAutoPlay) {
              scheduleNextAutoStep(0);
            }
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (state.fcIndex > 0) {
            hideAutoCompleteBanner();
            state.fcFlipped = false;
            state.fcIndex -= 1;
            renderFlashcard();
            maybeAutoSpeakCurrentCard();
            if (state.fcAutoPlay) {
              scheduleNextAutoStep(0);
            }
          }
        } else if (e.key.toLowerCase() === "a") {
          const w = state.fcDeck[state.fcIndex];
          if (w) speakChinese(w.hanzi);
        } else if (e.key.toLowerCase() === "v") {
          e.preventDefault();
          toggleAutoAudio();
        } else if (e.key.toLowerCase() === "g") {
          e.preventDefault();
          toggleAutoPlay();
        } else if (e.key.toLowerCase() === "s") {
          const w = state.fcDeck[state.fcIndex];
          if (w) toggleStarWord(w.id);
        } else if (e.key === "1") {
          markCurrentCardMastery("learning");
        } else if (e.key === "2") {
          markCurrentCardMastery("known");
        }
      } else if (state.studyMode === "learn") {
        if (!state.learnAnswered && ["1", "2", "3", "4"].includes(e.key)) {
          handleLearnAnswer(Number(e.key) - 1);
        } else if (state.learnAnswered && (e.key === "Enter" || e.code === "Space" || e.key === "ArrowRight")) {
          e.preventDefault();
          advanceLearnQuestion();
        }
      }
    });
  }

  // =========================================================================
  // KHỞI ĐỘNG ỨNG DỤNG
  // =========================================================================
  function init() {
    applyThemeAndPinyinUI();
    bindEvents();
    rebuildFlashcardDeck(true);
    initLearnSession();
    initTestSession();
    renderStudySetHeader();
    renderTermsSection();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
