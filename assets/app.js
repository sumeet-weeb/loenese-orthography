(() => {
  "use strict";

  // Codepoint mapping: A-Z -> U+100000..U+100019, 1-9 -> U+10001A..U+100022, 0/10 -> U+100023
  const toLoenChar = (ch) => {
    const up = ch.toUpperCase();
    if (up >= "A" && up <= "Z") return String.fromCodePoint(0x100000 + (up.charCodeAt(0) - 65));
    if (ch >= "1" && ch <= "9") return String.fromCodePoint(0x10001A + (ch.charCodeAt(0) - 49));
    if (ch === "0") return String.fromCodePoint(0x100023);
    return ch;
  };

  const toLoenText = (str) => Array.from(str).map(toLoenChar).join("");

  const fromLoenText = (str) =>
    Array.from(str)
      .map((c) => {
        const cp = c.codePointAt(0);
        if (cp >= 0x100000 && cp <= 0x100019) return String.fromCharCode(65 + (cp - 0x100000));
        if (cp >= 0x10001a && cp <= 0x100022) return String.fromCharCode(49 + (cp - 0x10001a));
        if (cp === 0x100023) return "0";
        return c;
      })
      .join("");

  const GLYPHS = [
    // Familiar (9)
    { key: "A", group: "familiar", name: "Delta Triangle", mnemonic: "Greek Delta (Δ) with an internal rising slash from the lower-left corner.", trap: "Do not confuse with V (which has a flat top bar) or Z (inverted V).", example: "ATLAS" },
    { key: "C", group: "familiar", name: "Barred Crescent", mnemonic: "Rounded C with an inner vertical pillar and a short crossbar (resembling € / Є).", trap: "Easier when spotted by its open right side; G has a lower-right triangular foot.", example: "CHURCH" },
    { key: "E", group: "familiar", name: "Liturgical Phi", mnemonic: "Central thick vertical pillar flanked by two curved brackets (Φ-like).", trap: "Watch P, which puts two vertical pillars on the outside and an oval inside.", example: "EVERNIGHT" },
    { key: "F", group: "familiar", name: "Chevron Pillar", mnemonic: "A central vertical stem topped by a T-bar and pierced by an upward chevron (↑).", trap: "Distinct from V (inverted triangle) and W (sideways F-V hybrid).", example: "FOOL" },
    { key: "H", group: "familiar", name: "Slashed Twin Pillars", mnemonic: "Two vertical pillars joined by a diagonal slash with a short vertical tick.", trap: "Compare with N (top bar + inner slash, no center tick) and P (center oval).", example: "HERMES" },
    { key: "M", group: "familiar", name: "Double Pillar R", mnemonic: "A vertical pillar on the left followed immediately by an R-like stem and leg (||R).", trap: "Looks like II+R; never confuse with W, which tapers to a single bottom point.", example: "MYSTERY" },
    { key: "O", group: "familiar", name: "Pedestal Oval", mnemonic: "A tall narrow oval floating above a separate detached horizontal baseline bar.", trap: "Very recognizable by the detached underline beneath the oval.", example: "ORACLE" },
    { key: "S", group: "familiar", name: "Cyrillic Yu", mnemonic: "Left vertical pillar bridged at mid-height to a tall oval on the right (Ю).", trap: "Looks like I+O joined together—totally unrelated to Latin S!", example: "SEER" },
    { key: "Y", group: "familiar", name: "Hourglass X", mnemonic: "Crossed X diagonals whose lower feet are joined across the baseline.", trap: "Watch X (which looks like a plain P) — this hourglass X is actually Y.", example: "YOUTH" },

    // False Friends / Traps (7)
    { key: "B", group: "trap", name: "Double Zigzag", mnemonic: "Stacked Z-shaped zigzags with small top-left and bottom-right serifs.", trap: "TRAP: Strongly resembles Z or lightning; actual Z is an inverted V!", example: "BACKLUND" },
    { key: "D", group: "trap", name: "Footed P-Loop", mnemonic: "P-shaped upper loop with a curved horizontal foot extending right along the baseline.", trap: "TRAP: Looks just like Latin P (and Loenese X). Look for the bottom-right foot to spot D.", example: "DIVINER" },
    { key: "I", group: "trap", name: "Barred Basin", mnemonic: "Wide U-shaped basin with a thick left stem and a high crossbar near the top.", trap: "TRAP: Looks like U or H at a glance; real Loenese U looks like F!", example: "INK" },
    { key: "T", group: "trap", name: "Pierced Question Hook", mnemonic: "A sweeping question-mark curve (?) resting over a sturdy lower vertical stem.", trap: "TRAP: Looks like a stylized 2 or ? — real Loenese J is a crossed Y-slash.", example: "TINGEN" },
    { key: "U", group: "trap", name: "Looped F-Stem", mnemonic: "Left vertical pillar with a top-right hook and a rounded middle loop.", trap: "TRAP: Looks almost like Latin F or B! Remember U has no bottom horizontal foot.", example: "UMBRELLA" },
    { key: "X", group: "trap", name: "Open P-Stem", mnemonic: "Clean P silhouette with a rounded upper bowl and no bottom foot.", trap: "TRAP: Nearly identical to Latin P. Compare D (has a curved bottom-right foot) and P (two pillars).", example: "HEX" },
    { key: "Z", group: "trap", name: "Ticked Inverted V", mnemonic: "A V topped by a horizontal bar, with an inner vertical tick and small bar inside the top-left.", trap: "TRAP: Looks like V with an accent—whereas Loenese B looks like Z!", example: "ZEROTH" },

    // Asymmetric (10)
    { key: "G", group: "asymmetric", name: "Spurred Crescent", mnemonic: "Top C-curve dropping into a thick lower-right pillar with a sharp triangular spur at the base.", trap: "Distinguish from C by the lower-right vertical leg and pointed foot.", example: "GRAY" },
    { key: "J", group: "asymmetric", name: "Crossed Y-Slash", mnemonic: "Central vertical stem crossed by an upper-left arm and a long slash from top-right to lower-left.", trap: "Do not mix with L (which has a top horizontal bar instead of a Y-fork).", example: "JOTUN" },
    { key: "K", group: "asymmetric", name: "Belly Pillar", mnemonic: "Left vertical pillar with a short top-right hook and a heavy lower rounded belly (resembling Б).", trap: "Resembles Cyrillic Б or lowercase b; compare Q (has an upper diagonal hook).", example: "KINGDOM" },
    { key: "L", group: "asymmetric", name: "Pierced Seven", mnemonic: "A sweeping 7-like top bar and diagonal pierced right through the middle by a vertical stem.", trap: "Watch J (no flat top bar) and T (curved top hook).", example: "LOEN" },
    { key: "N", group: "asymmetric", name: "Arch-Slashed Gate", mnemonic: "Two vertical pillars bridged at the top with a sweeping inner diagonal rising left-to-right.", trap: "Has a closed top bridge like Π, unlike H which is open at the top.", example: "NIGHT" },
    { key: "P", group: "asymmetric", name: "Cradled Oval", mnemonic: "Two tall vertical pillars (like H) cradling a small oval tightly in the center.", trap: "Wait—this H-with-an-O is P, while D and X look like Latin P!", example: "POTION" },
    { key: "Q", group: "asymmetric", name: "Hooked Belly", mnemonic: "Left pillar with a curved downward hook from top-right and a lower rounded bowl.", trap: "Very close to K—Q's top-right has a diagonal swoop rather than a square F-hook.", example: "QUEEN" },
    { key: "R", group: "asymmetric", name: "Double-Barbed Pillar", mnemonic: "Heavy vertical pillar on the right with two sharp parallel barbs jutting out on the left.", trap: "Looks like an inverted K or feathered arrow shaft.", example: "ROSELLE" },
    { key: "V", group: "asymmetric", name: "Roofed Lambda", mnemonic: "A peaked Λ (thin left leg, thick right leg) capped with a flat top bar and short left drop.", trap: "Unlike A (bar at the bottom), V's bar sits at the top!", example: "VERMILION" },
    { key: "W", group: "asymmetric", name: "Finned V", mnemonic: "Left vertical stem with two horizontal F-bars joined at the base to an upward-right leg.", trap: "Combines F on the left with half a V on the right.", example: "WATCH" },

    // Numerals (10)
    { key: "1", group: "numeral", name: "Numeral I · Right Flag", mnemonic: "Tall left spine with a short thick flag dropping from the top-right.", trap: "Top flag points RIGHT (mirror of 4, whose top box points LEFT).", example: "1" },
    { key: "2", group: "numeral", name: "Numeral II · Lower Hook", mnemonic: "Tall right spine with a short thick vertical hook rising from the bottom-left.", trap: "No top box—just a bottom-left hook.", example: "2" },
    { key: "3", group: "numeral", name: "Numeral III · Cross", mnemonic: "Central upright pillar crossed near the upper third by a winged horizontal bar.", trap: "Think of a cross (✝) with three extremities above/sides.", example: "3" },
    { key: "4", group: "numeral", name: "Numeral IV · Left Box", mnemonic: "Tall right spine with an enclosed square/flag at the top-left.", trap: "Mirror of 1, but the upper-left flag is closed into a square.", example: "4" },
    { key: "5", group: "numeral", name: "Numeral V · Winged Pillar", mnemonic: "Central spine crowned by a wide top bar with thick symmetrical drops on both sides.", trap: "Looks like a heavy capital T with hanging side-caps (no bottom hooks).", example: "5" },
    { key: "6", group: "numeral", name: "Numeral VI · Box & Hook", mnemonic: "Numeral 4 (right spine + top-left box) plus a bottom-left rising hook (like 2).", trap: "4 + 2 combined on the right spine!", example: "6" },
    { key: "7", group: "numeral", name: "Numeral VII · Winged Hook", mnemonic: "Numeral 5 (central winged T) plus a short rising hook on the bottom-left.", trap: "5 + 2 combined on the central spine.", example: "7" },
    { key: "8", group: "numeral", name: "Numeral VIII · Winged Cross", mnemonic: "Numeral 5 on top combined with the winged lower crossbar of 3.", trap: "5 + 3 stacked on one central spine.", example: "8" },
    { key: "9", group: "numeral", name: "Numeral IX · Three-Bar", mnemonic: "Right spine with top-left box, middle horizontal bar, and bottom-left hook (ヨ).", trap: "Looks like 6 with an extra middle tick sticking left.", example: "9" },
    { key: "0", group: "numeral", name: "Numeral X · Single Pillar", mnemonic: "One clean upright Roman column with top and bottom serifs.", trap: "Encodes the 10th numeral (X / 0 key).", example: "10" },
  ];

  const GLYPH_MAP = Object.fromEntries(GLYPHS.map((g) => [g.key, g]));

  const LESSONS = [
    {
      id: "l1",
      num: "Lesson I",
      title: "The Familiar Forms",
      intro: "Start with nine glyphs that retain recognizable geometric silhouettes from Latin and Greek scripts. Mastering these lets you anchor words while scanning unfamiliar letters around them.",
      keys: ["A", "C", "E", "F", "H", "M", "O", "S", "Y"],
      quizPrompt: "SEER",
      quizOptions: ["SEER", "FATE", "CHURCH", "MYSTERY"],
    },
    {
      id: "l2",
      num: "Lesson II",
      title: "The Seven False Friends",
      intro: "These seven characters are the primary cause of misreading Loenese: each one mimics a completely different Latin letter. Study their distinguishing ticks and feet carefully.",
      keys: ["B", "D", "I", "T", "U", "X", "Z"],
      quizPrompt: "DIVINER",
      quizOptions: ["PRISONER", "DIVINER", "PILLAR", "ZEROTH"],
    },
    {
      id: "l3",
      num: "Lesson III",
      title: "Asymmetric & Slavic Forms",
      intro: "The remaining ten consonants combine upright pillars with loops, barbs, and top bars. Notice how P cradles an oval between two pillars while K and Q hang their bellies on the right.",
      keys: ["G", "J", "K", "L", "N", "P", "Q", "R", "V", "W"],
      quizPrompt: "POTION",
      quizOptions: ["HORIZON", "POTION", "KINGDOM", "WATCH"],
    },
    {
      id: "l4",
      num: "Lesson IV",
      title: "The Pillar Numerals (I–X)",
      intro: "Loenese numerals are built systematically on a vertical spine: 1 points right, 4 points left, 5 spreads both ways, and 6–9 stack lower hooks or crossbars onto 4 and 5. Numeral X (key 0) is a lone upright column.",
      keys: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
      quizPrompt: "1349",
      quizOptions: ["1349", "4319", "1846", "6270"],
    },
    {
      id: "l5",
      num: "Lesson V",
      title: "Reading Backlund & Tingen",
      intro: "Combine everything on genuine Northern Continent vocabulary—streets, organizations, and pathways. Read whole silhouettes rather than letter-by-letter.",
      keys: ["B", "A", "C", "K", "L", "U", "N", "D"],
      quizPrompt: "BACKLUND",
      quizOptions: ["ZACKPFD", "BACKLUND", "BACKFUD", "RACKLUND"],
    },
  ];

  const WORDS = [
    "BACKLUND", "TINGEN", "FOOL", "SEER", "CLOWN", "MAGICIAN", "DIVINER",
    "EVERNIGHT", "TAROT", "GRAY", "FOG", "HERMES", "LOEN", "NIGHTHAWK",
    "POTION", "SEQUENCE", "CHURCH", "ORACLE", "VERMILION", "ROSELLE",
    "KINGDOM", "MYSTERY", "PUPPET", "GATE", "WATCH", "HEX", "ZEROTH",
    "PILLAR", "STREET", "RUEGEN", "KLEIN", "AUDREY", "ALGER", "DERRICK"
  ];

  const PHRASES = [
    "PRAISE THE FOOL",
    "THE LONG GAZE",
    "BACKLUND 1349",
    "CHURCH OF EVERNIGHT",
    "SEQUENCE 9 SEER",
    "SEQUENCE 8 CLOWN",
    "THE TAROT CLUB",
    "GUARDIANS OF TINGEN",
    "BEYOND THE GRAY FOG",
    "NIGHTHAWKS OF LOEN"
  ];

  const TRAP_PAIRS = [
    { key: "D", alt: ["D", "P", "X", "B"] },
    { key: "P", alt: ["P", "H", "O", "D"] },
    { key: "X", alt: ["X", "P", "D", "R"] },
    { key: "B", alt: ["B", "Z", "E", "S"] },
    { key: "Z", alt: ["Z", "V", "A", "N"] },
    { key: "T", alt: ["T", "J", "L", "S"] },
    { key: "U", alt: ["U", "F", "B", "E"] },
    { key: "I", alt: ["I", "U", "H", "V"] },
    { key: "4", alt: ["4", "1", "6", "9"] },
    { key: "6", alt: ["6", "9", "4", "2"] },
    { key: "7", alt: ["7", "5", "8", "3"] },
    { key: "9", alt: ["9", "6", "4", "8"] },
  ];

  // Persistent state
  const STORE_KEY = "loenese_academy_v1";
  const loadState = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return {
        theme: raw.theme || "vellum",
        mastered: Array.isArray(raw.mastered) ? raw.mastered : [],
        lessonsDone: Array.isArray(raw.lessonsDone) ? raw.lessonsDone : [],
        streak: Number(raw.streak) || 0,
        correct: Number(raw.correct) || 0,
        total: Number(raw.total) || 0,
        misses: raw.misses && typeof raw.misses === "object" ? raw.misses : {},
      };
    } catch {
      return { theme: "vellum", mastered: [], lessonsDone: [], streak: 0, correct: 0, total: 0, misses: {} };
    }
  };
  const state = loadState();
  const saveState = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {}
  };

  let currentFilter = "all";
  let selectedKey = "A";
  let activeLesson = "l1";
  let drillMode = "sight"; // sight | dictation | gauntlet
  let drillTier = "letters"; // letters | numerals | words | phrases
  let currentPrompt = "";
  let typedBuffer = "";
  let showKbHints = true;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    $("theme-toggle").textContent = state.theme === "vellum" ? "Obsidian Folio" : "Vellum Paper";
  }

  $("theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "vellum" ? "obsidian" : "vellum";
    applyTheme();
    saveState();
  });

  // Hero broadside tap support on touch screens
  document.querySelectorAll(".broadside-line").forEach((el) => {
    el.addEventListener("click", () => el.classList.toggle("revealed"));
  });

  // --- SECTION I: SPECIMEN & INSPECTOR ---
  function renderGlyphGrid() {
    const grid = $("glyph-grid");
    grid.innerHTML = "";
    const filtered = GLYPHS.filter((g) => currentFilter === "all" || g.group === currentFilter);
    filtered.forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "glyph-cell" + (g.key === selectedKey ? " selected" : "");
      const isMastered = state.mastered.includes(g.key);
      const tagHtml = isMastered
        ? '<span class="gc-tag mastered" title="Mastered"></span>'
        : g.group === "trap"
          ? '<span class="gc-tag trap" title="False Friend"></span>'
          : "";
      const latLabel = g.group === "numeral" ? (g.key === "0" ? "10 (0)" : g.key) : g.key;
      btn.innerHTML = `${tagHtml}<span class="gc-loen">${toLoenChar(g.key)}</span><span class="gc-lat">${latLabel}</span>`;
      btn.addEventListener("click", () => selectGlyph(g.key));
      grid.appendChild(btn);
    });
  }

  function selectGlyph(key) {
    selectedKey = key;
    const g = GLYPH_MAP[key];
    const ch = toLoenChar(key);
    const cp = ch.codePointAt(0).toString(16).toUpperCase();
    $("insp-category").textContent = g.group === "numeral" ? "NUMERAL" : "LETTER";
    $("insp-codepoint").textContent = `U+${cp}`;
    $("insp-glyph").textContent = ch;
    $("insp-latin").textContent = g.group === "numeral" ? (g.key === "0" ? "X · 10 (key 0)" : `${g.key}`) : `${g.key} / ${g.key.toLowerCase()}`;
    $("insp-name").textContent = g.name;
    const badge = $("insp-badge");
    badge.textContent = g.group === "trap" ? "False Friend" : g.group.charAt(0).toUpperCase() + g.group.slice(1);
    badge.className = "badge" + (g.group === "trap" ? " trap" : "");
    $("insp-mnemonic").textContent = g.mnemonic;
    $("insp-trap").textContent = g.trap;
    $("insp-ex-loen").textContent = toLoenText(g.example);
    $("insp-ex-eng").textContent = g.group === "numeral" ? `Numeral ${g.example}` : g.example;

    const isM = state.mastered.includes(key);
    $("insp-master").textContent = isM ? "Mastered ✓" : "Mark Mastered";
    renderGlyphGrid();
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      const first = GLYPHS.find((g) => currentFilter === "all" || g.group === currentFilter);
      if (first && (currentFilter !== "all" && GLYPH_MAP[selectedKey].group !== currentFilter)) {
        selectedKey = first.key;
      }
      selectGlyph(selectedKey);
    });
  });

  $("insp-copy").addEventListener("click", async () => {
    const ch = toLoenChar(selectedKey);
    try {
      await navigator.clipboard.writeText(ch);
      showToast(`Copied Loenese '${selectedKey}' (${ch})`);
    } catch {
      showToast(`Glyph: ${ch}`);
    }
  });

  $("insp-master").addEventListener("click", () => {
    const idx = state.mastered.indexOf(selectedKey);
    if (idx === -1) state.mastered.push(selectedKey);
    else state.mastered.splice(idx, 1);
    saveState();
    updateGlobalMastery();
    selectGlyph(selectedKey);
  });

  function updateGlobalMastery() {
    $("global-mastered").textContent = `${state.mastered.length} / 36`;
  }

  // --- SECTION II: GRADUATED LESSONS ---
  function renderLessons() {
    const tabs = $("lesson-tabs");
    tabs.innerHTML = "";
    LESSONS.forEach((ls) => {
      const done = state.lessonsDone.includes(ls.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lesson-tab" + (ls.id === activeLesson ? " active" : "");
      btn.innerHTML = `
        <span class="lt-num"><span>${ls.num}</span>${done ? '<span class="lt-done">✓ DONE</span>' : ""}</span>
        <span class="lt-title">${ls.title}</span>
      `;
      btn.addEventListener("click", () => {
        activeLesson = ls.id;
        renderLessons();
      });
      tabs.appendChild(btn);
    });

    const cur = LESSONS.find((l) => l.id === activeLesson);
    const pane = $("lesson-pane");
    const cardsHtml = cur.keys
      .map((k) => {
        const g = GLYPH_MAP[k];
        const lat = g.group === "numeral" && k === "0" ? "10 (0)" : k;
        return `
          <div class="lesson-card">
            <div class="lc-top">
              <span class="lc-glyph">${toLoenChar(k)}</span>
              <span class="lc-lat">${lat}</span>
            </div>
            <div class="lc-note">${g.mnemonic}</div>
          </div>`;
      })
      .join("");

    const optsHtml = cur.quizOptions
      .map((opt) => `<button type="button" class="btn-outline btn-sm lesson-opt" data-val="${opt}">${opt}</button>`)
      .join("");

    pane.innerHTML = `
      <p class="mono-label">${cur.num}</p>
      <h3>${cur.title}</h3>
      <p class="lp-intro">${cur.intro}</p>
      <div class="lesson-cards">${cardsHtml}</div>
      <div class="lesson-check">
        <h4>Lesson Check — Read this Loenese word to complete ${cur.num}</h4>
        <div class="lesson-quiz-row">
          <div class="lesson-quiz-prompt">${toLoenText(cur.quizPrompt)}</div>
          <div class="lesson-quiz-opts">${optsHtml}</div>
        </div>
        <p class="drill-feedback" id="lesson-feedback"></p>
      </div>
    `;

    pane.querySelectorAll(".lesson-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fb = $("lesson-feedback");
        if (btn.dataset.val === cur.quizPrompt) {
          fb.textContent = `Correct — ${cur.quizPrompt}. ${cur.num} marked complete.`;
          fb.className = "drill-feedback ok";
          if (!state.lessonsDone.includes(cur.id)) {
            state.lessonsDone.push(cur.id);
            cur.keys.forEach((k) => {
              if (!state.mastered.includes(k)) state.mastered.push(k);
            });
            saveState();
            updateGlobalMastery();
            renderGlyphGrid();
            renderLessons();
          }
        } else {
          fb.textContent = `Not "${btn.dataset.val}" — check the false-friend silhouettes above and try again.`;
          fb.className = "drill-feedback err";
        }
      });
    });
  }

  // --- SECTION III: SCRIPTORIUM DRILLS ---
  function pickWeighted(items) {
    // Prefer glyphs with more recorded misses
    const pool = [];
    items.forEach((item) => {
      const weight = 1 + (state.misses[item] || 0) * 2;
      for (let i = 0; i < weight; i++) pool.push(item);
    });
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function updateStatsUI() {
    $("stat-streak").textContent = String(state.streak);
    $("stat-total").textContent = String(state.total);
    $("stat-acc").textContent = state.total ? `${Math.round((state.correct / state.total) * 100)}%` : "—";

    const sortedWeak = Object.entries(state.misses)
      .filter(([, cnt]) => cnt > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const wl = $("weak-list");
    if (!sortedWeak.length) {
      wl.textContent = "None yet — misses will appear here for focused review.";
    } else {
      wl.innerHTML = sortedWeak
        .map(([k, cnt]) => `<span class="weak-chip"><span class="loen">${toLoenChar(k)}</span> ${k === "0" ? "10" : k} (${cnt})</span>`)
        .join("");
    }
  }

  function nextDrill() {
    $("drill-feedback").textContent = "";
    $("drill-feedback").className = "drill-feedback";
    $("drill-hint-status").textContent = "";
    $("sight-input").value = "";
    typedBuffer = "";
    $("dictation-typed").textContent = "";

    const tierGroup = $("tier-group");
    const sightForm = $("sight-form");
    const dictWrap = $("dictation-wrap");
    const mcBox = $("mc-choices");

    if (drillMode === "gauntlet") {
      tierGroup.classList.add("hidden");
      sightForm.classList.add("hidden");
      dictWrap.classList.add("hidden");
      mcBox.classList.remove("hidden");

      const item = TRAP_PAIRS[Math.floor(Math.random() * TRAP_PAIRS.length)];
      currentPrompt = item.key;
      $("drill-instruction").textContent = "FALSE-FRIEND GAUNTLET · IDENTIFY THIS GLYPH FAST";
      $("drill-display").className = "drill-display is-loen";
      $("drill-display").textContent = toLoenChar(currentPrompt);

      const shuffled = [...item.alt].sort(() => Math.random() - 0.5);
      mcBox.innerHTML = shuffled
        .map((opt) => `<button type="button" class="mc-btn" data-ans="${opt}">${opt === "0" ? "10 (0)" : opt}</button>`)
        .join("");

      mcBox.querySelectorAll(".mc-btn").forEach((b) => {
        b.addEventListener("click", () => handleMcAnswer(b, b.dataset.ans));
      });
      return;
    }

    tierGroup.classList.remove("hidden");
    mcBox.classList.add("hidden");

    if (drillTier === "letters") {
      const letters = GLYPHS.filter((g) => g.group !== "numeral").map((g) => g.key);
      let next = pickWeighted(letters);
      if (next === currentPrompt) next = pickWeighted(letters);
      currentPrompt = next;
    } else if (drillTier === "numerals") {
      const nums = GLYPHS.filter((g) => g.group === "numeral").map((g) => g.key);
      currentPrompt = pickWeighted(nums);
    } else if (drillTier === "words") {
      currentPrompt = WORDS[Math.floor(Math.random() * WORDS.length)];
    } else {
      currentPrompt = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    }

    if (drillMode === "sight") {
      sightForm.classList.remove("hidden");
      dictWrap.classList.add("hidden");
      $("drill-instruction").textContent = "SIGHT READING · DECODE THE LOENESE INTO ENGLISH";
      $("drill-display").className = "drill-display is-loen";
      $("drill-display").textContent = toLoenText(currentPrompt);
      $("sight-input").focus({ preventScroll: true });
    } else {
      sightForm.classList.add("hidden");
      dictWrap.classList.remove("hidden");
      $("drill-instruction").textContent = "TYPEWRITER SPELLING · WRITE THIS IN LOENESE";
      $("drill-display").className = "drill-display is-eng";
      $("drill-display").textContent = currentPrompt === "0" ? "10" : currentPrompt;
    }
  }

  function recordResult(isOk, expected) {
    state.total += 1;
    if (isOk) {
      state.correct += 1;
      state.streak += 1;
      if (expected.length === 1 && !state.mastered.includes(expected)) {
        state.mastered.push(expected);
        updateGlobalMastery();
        renderGlyphGrid();
      }
    } else {
      state.streak = 0;
      Array.from(expected.toUpperCase()).forEach((c) => {
        if (GLYPH_MAP[c]) state.misses[c] = (state.misses[c] || 0) + 1;
      });
    }
    saveState();
    updateStatsUI();
  }

  function normalizeAns(s) {
    const clean = s.trim().toUpperCase().replace(/\s+/g, " ");
    return clean === "10" && currentPrompt === "0" ? "0" : clean;
  }

  function handleMcAnswer(btn, ans) {
    const ok = ans === currentPrompt;
    recordResult(ok, currentPrompt);
    const fb = $("drill-feedback");
    if (ok) {
      btn.classList.add("correct");
      fb.textContent = `Exact — ${currentPrompt === "0" ? "10" : currentPrompt}.`;
      fb.className = "drill-feedback ok";
      setTimeout(nextDrill, 600);
    } else {
      btn.classList.add("wrong");
      const g = GLYPH_MAP[currentPrompt];
      fb.textContent = `Missed — that is ${currentPrompt}. (${g.mnemonic})`;
      fb.className = "drill-feedback err";
    }
  }

  $("sight-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = normalizeAns(fromLoenText($("sight-input").value));
    if (!val) return;
    const expected = currentPrompt.toUpperCase();
    const ok = val === expected;
    recordResult(ok, expected);
    const fb = $("drill-feedback");
    if (ok) {
      fb.textContent = `Correct — ${expected === "0" ? "10" : expected}!`;
      fb.className = "drill-feedback ok";
      setTimeout(nextDrill, 650);
    } else {
      fb.textContent = `Expected "${expected === "0" ? "10" : expected}", got "${val}".`;
      fb.className = "drill-feedback err";
    }
  });

  $("sight-hint-btn").addEventListener("click", () => {
    if (currentPrompt.length === 1) {
      $("drill-hint-status").textContent = GLYPH_MAP[currentPrompt].mnemonic;
    } else {
      const words = currentPrompt.split(" ");
      $("drill-hint-status").textContent = `First letters: ${words.map((w) => w[0]).join(" · ")}`;
    }
  });

  $("sight-skip-btn").addEventListener("click", () => {
    const fb = $("drill-feedback");
    fb.textContent = `Answer: ${currentPrompt === "0" ? "10" : currentPrompt}`;
    fb.className = "drill-feedback";
    setTimeout(nextDrill, 900);
  });

  // Virtual Loenese Typewriter
  function buildKeyboard() {
    const kb = $("loen-keyboard");
    const rows = [
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["Z", "X", "C", "V", "B", "N", "M"],
    ];
    kb.innerHTML = "";
    rows.forEach((row) => {
      const rDiv = document.createElement("div");
      rDiv.className = "kb-row";
      row.forEach((ch) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "kb-key";
        const hint = ch === "0" ? "10" : ch;
        b.innerHTML = `<span class="kb-loen">${toLoenChar(ch)}</span><span class="kb-hint">${hint}</span>`;
        b.addEventListener("click", () => appendDictation(ch));
        rDiv.appendChild(b);
      });
      kb.appendChild(rDiv);
    });
    const spaceRow = document.createElement("div");
    spaceRow.className = "kb-row";
    const sp = document.createElement("button");
    sp.type = "button";
    sp.className = "kb-key wide";
    sp.innerHTML = `<span class="mono-label">Space</span>`;
    sp.addEventListener("click", () => appendDictation(" "));
    spaceRow.appendChild(sp);
    kb.appendChild(spaceRow);
  }

  function appendDictation(asciiChar) {
    typedBuffer += asciiChar;
    $("dictation-typed").textContent = toLoenText(typedBuffer);
  }

  $("dictation-back").addEventListener("click", () => {
    typedBuffer = typedBuffer.slice(0, -1);
    $("dictation-typed").textContent = toLoenText(typedBuffer);
  });

  $("dictation-clear").addEventListener("click", () => {
    typedBuffer = "";
    $("dictation-typed").textContent = "";
  });

  $("dictation-hints-toggle").addEventListener("click", () => {
    showKbHints = !showKbHints;
    $("loen-keyboard").classList.toggle("hide-hints", !showKbHints);
    $("dictation-hints-toggle").textContent = showKbHints ? "Hide Key Hints" : "Show Key Hints";
  });

  function checkDictation() {
    const val = normalizeAns(typedBuffer);
    if (!val) return;
    const expected = currentPrompt.toUpperCase();
    const ok = val === expected;
    recordResult(ok, expected);
    const fb = $("drill-feedback");
    if (ok) {
      fb.textContent = `Exact spelling — ${toLoenText(expected)} (${expected === "0" ? "10" : expected}).`;
      fb.className = "drill-feedback ok";
      setTimeout(nextDrill, 700);
    } else {
      fb.textContent = `You typed ${toLoenText(val)} (${val}); expected ${toLoenText(expected)}.`;
      fb.className = "drill-feedback err";
    }
  }

  $("dictation-submit").addEventListener("click", checkDictation);

  // Physical keyboard support when Dictation mode is active & focused outside inputs
  document.addEventListener("keydown", (e) => {
    if (drillMode !== "dictation") return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      typedBuffer = typedBuffer.slice(0, -1);
      $("dictation-typed").textContent = toLoenText(typedBuffer);
    } else if (e.key === "Enter") {
      e.preventDefault();
      checkDictation();
    } else if (e.key === " ") {
      e.preventDefault();
      appendDictation(" ");
    } else {
      const dec = fromLoenText(e.key).toUpperCase();
      if (/^[A-Z0-9]$/.test(dec)) {
        e.preventDefault();
        appendDictation(dec);
      }
    }
  });

  document.querySelectorAll("#drill-mode .seg-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#drill-mode .seg-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      drillMode = b.dataset.mode;
      nextDrill();
    });
  });

  document.querySelectorAll("#drill-tier .seg-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#drill-tier .seg-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      drillTier = b.dataset.tier;
      nextDrill();
    });
  });

  $("reset-progress").addEventListener("click", () => {
    state.mastered = [];
    state.lessonsDone = [];
    state.streak = 0;
    state.correct = 0;
    state.total = 0;
    state.misses = {};
    saveState();
    updateGlobalMastery();
    updateStatsUI();
    renderGlyphGrid();
    renderLessons();
    showToast("Progress reset");
  });

  // --- SECTION IV: COMPOSITOR ---
  function renderCompositor() {
    const raw = $("comp-input").value;
    const asciiNorm = fromLoenText(raw);
    const loenOut = toLoenText(asciiNorm);
    const sz = $("comp-size").value;
    const tr = ($("comp-track").value / 100).toFixed(2);

    $("comp-size-val").textContent = `${sz}px`;
    $("comp-track-val").textContent = `${tr}em`;

    const renderEl = $("comp-render");
    renderEl.style.fontSize = `${sz}px`;
    renderEl.style.letterSpacing = `${tr}em`;
    renderEl.textContent = loenOut || " ";

    const count = Array.from(loenOut).filter((c) => {
      const cp = c.codePointAt(0);
      return cp >= 0x100000 && cp <= 0x100023;
    }).length;
    $("comp-char-count").textContent = `${count} glyph${count === 1 ? "" : "s"}`;

    const il = $("comp-interlinear");
    if (!$("comp-gloss-toggle").checked) {
      il.classList.add("hidden");
      return;
    }
    il.classList.remove("hidden");
    il.innerHTML = "";
    Array.from(asciiNorm).slice(0, 140).forEach((ch) => {
      if (ch === " " || ch === "\n") {
        const sp = document.createElement("span");
        sp.className = "il-space";
        il.appendChild(sp);
        return;
      }
      const pair = document.createElement("span");
      pair.className = "il-pair";
      const lCh = toLoenChar(ch);
      const disp = ch === "0" ? "0" : ch.toUpperCase();
      pair.innerHTML = `<span class="il-loen">${lCh}</span><span class="il-lat">${disp}</span>`;
      il.appendChild(pair);
    });
  }

  $("comp-input").addEventListener("input", renderCompositor);
  $("comp-size").addEventListener("input", renderCompositor);
  $("comp-track").addEventListener("input", renderCompositor);
  $("comp-gloss-toggle").addEventListener("change", renderCompositor);

  document.querySelectorAll(".preset-btn").forEach((b) => {
    b.addEventListener("click", () => {
      $("comp-input").value = b.dataset.text;
      renderCompositor();
    });
  });

  $("comp-copy-loen").addEventListener("click", async () => {
    const txt = toLoenText(fromLoenText($("comp-input").value));
    try {
      await navigator.clipboard.writeText(txt);
      showToast("Copied Plane 16 Loenese text");
    } catch {
      showToast("Copy failed — select from the specimen box");
    }
  });

  $("comp-export-png").addEventListener("click", async () => {
    await document.fonts.ready;
    const raw = fromLoenText($("comp-input").value.trim() || "PRAISE THE FOOL");
    const loenText = toLoenText(raw);
    const canvas = document.createElement("canvas");
    const width = 1200;
    const pad = 80;
    const ctx = canvas.getContext("2d");

    // Word wrap
    ctx.font = '48px "LoenesePUA", serif';
    const words = loenText.split(/\s+/);
    const lines = [];
    let cur = "";
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > width - pad * 2) {
        if (cur) lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);

    const height = Math.max(420, 210 + lines.length * 76);
    canvas.width = width;
    canvas.height = height;

    const dark = state.theme === "obsidian";
    ctx.fillStyle = dark ? "#11100e" : "#f4efe6";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = dark ? "#c99d53" : "#7f571c";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    ctx.fillStyle = dark ? "#c99d53" : "#7f571c";
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText("LOENESE ORTHOGRAPHY · SPECIMEN PLATE", pad, 76);

    ctx.fillStyle = dark ? "#eae2d3" : "#181512";
    ctx.font = '48px "LoenesePUA", serif';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, pad, 152 + idx * 76);
    });

    ctx.fillStyle = dark ? "#7c7365" : "#857b6e";
    ctx.font = '400 15px "IBM Plex Mono", monospace';
    ctx.fillText(raw.toUpperCase().slice(0, 95), pad, height - 52);

    const a = document.createElement("a");
    a.download = "loenese-specimen.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
    showToast("Exported loenese-specimen.png");
  });

  // --- SECTION V: FOLIO DESK TABLE ---
  function renderFolioTable() {
    const tbl = $("folio-table");
    tbl.innerHTML = "";
    GLYPHS.forEach((g) => {
      const cell = document.createElement("div");
      cell.className = "folio-cell" + (g.group === "trap" ? " is-trap" : "");
      const lbl = g.group === "numeral" && g.key === "0" ? "10" : g.key;
      cell.innerHTML = `<span class="fc-g">${toLoenChar(g.key)}</span><span class="fc-l">${lbl}</span>`;
      tbl.appendChild(cell);
    });
  }

  $("print-folio").addEventListener("click", () => window.print());

  // Boot
  applyTheme();
  updateGlobalMastery();
  updateStatsUI();
  selectGlyph("A");
  renderLessons();
  buildKeyboard();
  nextDrill();
  renderCompositor();
  renderFolioTable();
})();
