(function () {
  "use strict";

  const DATA = window.FORTUNE_DATA;
  if (!DATA || !Array.isArray(DATA.fortunes) || DATA.fortunes.length === 0) {
    console.error("Fortune data failed to load.");
    return;
  }

  const TOTAL = DATA.fortunes.length;
  const STORAGE_KEY = "ny_pixel_fortune_state_v1";
  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Pixel Palette & Sprites ---------------- */

  /* ---------------- 6 Collectible Pixel Fortune Cookie Variants ---------------- */

  const COOKIE_VARIANTS = [
    {
      id: "gold",
      name: "Classic Gold",
      shortName: "Classic Gold",
      rarity: "GOLD",
      receiptLabel: "1x CLASSIC GOLD COOKIE",
      receiptTag: "FREE",
      badgeBg: "#F5C75E",
      badgeFg: "#2B170B",
      cardBg: "rgba(245, 199, 94, 0.08)",
      cardBorder: "rgba(245, 199, 94, 0.45)",
      weight: 22,
      crumbs: ["#FFF6CC", "#FBD974", "#F0B342", "#C77722", "#FDE078"],
      palette: {
        o: "#4D260C",
        b: "#8E4514",
        d: "#C77722",
        g: "#F0B342",
        y: "#FBD974",
        h: "#FFF6CC",
        c: "#692E0E",
        w: "#FBF4E4",
        r: "#C93339"
      }
    },
    {
      id: "jade",
      name: "Lucky Jade",
      shortName: "Lucky Jade",
      rarity: "LUCKY",
      receiptLabel: "1x LUCKY JADE COOKIE",
      receiptTag: "LUCKY!",
      badgeBg: "#52C997",
      badgeFg: "#0A281C",
      cardBg: "rgba(82, 201, 151, 0.1)",
      cardBorder: "rgba(82, 201, 151, 0.55)",
      weight: 20,
      crumbs: ["#E4FFF2", "#7AE8BA", "#3CC28A", "#1C7A56", "#FDE078"],
      palette: {
        o: "#0D3526",
        b: "#1B6B4D",
        d: "#2A9D6F",
        g: "#4FD19B",
        y: "#8FF0C6",
        h: "#E6FFF3",
        c: "#15513A",
        w: "#FFF8E4",
        r: "#E2A83B"
      }
    },
    {
      id: "crimson",
      name: "Crimson Lantern",
      shortName: "Lantern Red",
      rarity: "FESTIVE",
      receiptLabel: "1x LANTERN RED COOKIE",
      receiptTag: "FREE",
      badgeBg: "#E84D56",
      badgeFg: "#FFF7EC",
      cardBg: "rgba(232, 77, 86, 0.11)",
      cardBorder: "rgba(232, 77, 86, 0.55)",
      weight: 18,
      crumbs: ["#FFE6E8", "#FA8088", "#DC3843", "#8E1F2A", "#FDE078"],
      palette: {
        o: "#451017",
        b: "#86202C",
        d: "#BD3240",
        g: "#E8545C",
        y: "#F9908A",
        h: "#FFE6DF",
        c: "#611722",
        w: "#FFF6DE",
        r: "#E2A83B"
      }
    },
    {
      id: "sakura",
      name: "Sakura Rose",
      shortName: "Sakura Rose",
      rarity: "LOVE",
      receiptLabel: "1x SAKURA ROSE COOKIE",
      receiptTag: "FREE",
      badgeBg: "#F79AC2",
      badgeFg: "#381224",
      cardBg: "rgba(247, 154, 194, 0.1)",
      cardBorder: "rgba(247, 154, 194, 0.55)",
      weight: 16,
      crumbs: ["#FFF0F7", "#FBB6D6", "#EA76AA", "#B5467A", "#FFF6CC"],
      palette: {
        o: "#4E1D34",
        b: "#923661",
        d: "#C9598D",
        g: "#EE8AB8",
        y: "#FBBAD9",
        h: "#FFF0F7",
        c: "#702849",
        w: "#FFF9E8",
        r: "#D6456B"
      }
    },
    {
      id: "matcha",
      name: "Matcha Bloom",
      shortName: "Matcha",
      rarity: "PEACE",
      receiptLabel: "1x MATCHA BLOOM COOKIE",
      receiptTag: "FREE",
      badgeBg: "#A3CF7B",
      badgeFg: "#1B2B10",
      cardBg: "rgba(163, 207, 123, 0.09)",
      cardBorder: "rgba(163, 207, 123, 0.5)",
      weight: 14,
      crumbs: ["#F4FFE6", "#C6E89F", "#8FC45C", "#527831", "#FBB6D6"],
      palette: {
        o: "#243616",
        b: "#4A6B2A",
        d: "#73A143",
        g: "#9DCD68",
        y: "#C9E89C",
        h: "#F3FFE4",
        c: "#36511F",
        w: "#FFF8EC",
        r: "#EA76AA"
      }
    },
    {
      id: "starlight",
      name: "Cosmic Starlight",
      shortName: "Starlight",
      rarity: "RARE",
      receiptLabel: "1x STARLIGHT COOKIE",
      receiptTag: "RARE★",
      badgeBg: "#B48CFF",
      badgeFg: "#190E33",
      cardBg: "rgba(155, 114, 242, 0.14)",
      cardBorder: "rgba(216, 184, 255, 0.7)",
      weight: 10,
      crumbs: ["#FFFFFF", "#FDE078", "#C8A6FF", "#7B52D4", "#6ED0FF"],
      palette: {
        o: "#160D33",
        b: "#352175",
        d: "#5E3CB5",
        g: "#8C65E8",
        y: "#FDE078",
        h: "#FFFCE2",
        c: "#251754",
        w: "#FFF7E4",
        r: "#FDE078"
      }
    }
  ];

  const COOKIE_PALETTE = COOKIE_VARIANTS[0].palette;

  function getVariant(id) {
    return COOKIE_VARIANTS.find((v) => v.id === id) || COOKIE_VARIANTS[0];
  }

  function pickWeightedVariant() {
    const totalW = COOKIE_VARIANTS.reduce((sum, v) => sum + v.weight, 0);
    let roll = cryptoRandomInt(totalW);
    for (const v of COOKIE_VARIANTS) {
      if (roll < v.weight) return v;
      roll -= v.weight;
    }
    return COOKIE_VARIANTS[0];
  }

  // 32x20 classic crescent-folded pixel fortune cookie silhouette
  const COOKIE_WHOLE = [
    "................................",
    "................................",
    "...........oooooooooo...........",
    "........oooyyyyygggggooo........",
    "......ooyyhhhyyyyyygggggoo......",
    ".....oyyhhhhyyyyyggggggddgo.....",
    "....oyyhhhyyyyyggdcggdddggdo....",
    "...oyyhhhyyyyyggdccbggdddggbo...",
    "...oyyyhyyyyyggddccbdddddggbo...",
    "..oyyyyyyyyyggdddcbbddddgggbo...",
    "..oyyyyyyyyggdddcboobdddgggbo...",
    "..oyyyyyygdddbbcbo..obddggbbo...",
    "..oggggdddbbcoowwo..oobddbbo....",
    "...ogddbbbo..owrrwo..obbddbo....",
    "...obbbbo....owwwwo...obbbbo....",
    "....oooo.....oooooo....oooo.....",
    "................................",
    "................................",
    "................................",
    "................................"
  ];

  // Left fractured pixel half (32x20)
  const COOKIE_LEFT = [
    "................................",
    "................................",
    "...........ooooo................",
    "........oooyyyyyo...............",
    "......ooyyhhhyyyyo..............",
    ".....oyyhhhhyyyyygo.............",
    "....oyyhhhyyyyyggdo.............",
    "...oyyhhhyyyyyggdco.............",
    "...oyyyhyyyyyggddco.............",
    "..oyyyyyyyyyggdddco.............",
    "..oyyyyyyyyggdddco..............",
    "..oyyyyyygdddbbco...............",
    "..oggggdddbbco..................",
    "...ogddbbbo.....................",
    "...obbbbo.......................",
    "....oooo........................",
    "................................",
    "................................",
    "................................",
    "................................"
  ];

  // Right fractured pixel half (32x20)
  const COOKIE_RIGHT = [
    "................................",
    "................................",
    "................ooooo...........",
    "...............oggggooo.........",
    "...............oygggggoo........",
    "...............ggggggddgo.......",
    "...............ocggdddggdo......",
    "...............ocbggdddggbo.....",
    "...............ocbdddddggbo.....",
    "...............cbbddddgggbo.....",
    "...............cboobdddgggbo....",
    "...............cbo..obddggbbo...",
    "...............oo...oobddbbo....",
    "....................obbddbo.....",
    ".....................obbbbo.....",
    "......................oooo......",
    "................................",
    "................................",
    "................................",
    "................................"
  ];

  // 12x12 pixel icons matched to each blessing word
  const ICON_PALETTE = {
    y: "#FDE28A", // sunny yellow
    g: "#E8B044", // warm gold shade
    w: "#FFF9E6", // crisp ivory white
    r: "#F25C61", // coral red (pops on both indigo and crimson)
    d: "#B53339", // crimson shade
    p: "#F990BA", // rosy cheek pink
    b: "#62B8FA", // bright ocean / sky blue
    c: "#3E90E3", // medium ocean blue (clear bottom edge)
    o: "#FA9B46", // warm orange
    m: "#53D47D", // bright clover emerald green
    l: "#A8F5BE", // mint leaf highlight
    t: "#39AB64", // rich leaf / stem green (crisp on dark bg)
    k: "#B57C49", // warm soil brown
    n: "#2C1810"  // dark eyes & smile
  };

  const CATEGORY_META = {
    "Joy & Wonder": {
      short: "Joy",
      icon: [
        "............",
        "....yyyy....",
        "..ywwyyyyy..",
        ".ywyyyyyyyy.",
        ".yynyyyynyy.",
        ".yynyyyynyy.",
        ".ypyyyyyypy.",
        ".yynyyyynyg.",
        ".yyynnnnyyg.",
        "..ggyyyygg..",
        "....gggg....",
        "............"
      ]
    },
    "Growth & Courage": {
      short: "Growth",
      icon: [
        "............",
        ".......lll..",
        "......lmmml.",
        ".ll...mmttt.",
        ".lmmm.mt....",
        "..tmmmt.....",
        ".....mt.....",
        ".....mt.....",
        ".....mt.....",
        "...kkkkkk...",
        "..kkkkkkkk..",
        "............"
      ]
    },
    "Love & Connection": {
      short: "Love",
      icon: [
        "............",
        "..rrr..rrr..",
        ".rwrrrdrrrd.",
        ".rwrrrrrrrr.",
        ".rrrrrrrrrr.",
        "..rrrrrrrr..",
        "...rrrrrr...",
        "....rrrr....",
        ".....rr.....",
        "............",
        "............",
        "............"
      ]
    },
    "Luck & Abundance": {
      short: "Luck",
      icon: [
        "............",
        "..ll...ll...",
        ".lmmm.lmmm..",
        ".lmmmtmmmt..",
        "...mmtmm....",
        ".lmmmtmmmt..",
        ".mmmmtmmmm..",
        "..tt.t.tt...",
        ".....t......",
        "......t.....",
        "......tt....",
        "............"
      ]
    },
    "Peace & Energy": {
      short: "Peace",
      icon: [
        "...wwwww....",
        "..w..w..w...",
        ".w...w...w..",
        "w....w....w.",
        "w....w....w.",
        "w....w....w.",
        "w...www...w.",
        "w..w.w.w..w.",
        ".ww..w..ww..",
        "..w..w..w...",
        "...wwwww....",
        "............"
      ]
    },
    "New Adventures": {
      short: "Travel",
      icon: [
        "............",
        "....bbbb....",
        "..bllbbllb..",
        ".blmmbbmmmb.",
        ".bmmbbbmmmb.",
        ".bbmbbbmmcc.",
        ".bbmmbbbmcc.",
        ".cbbbmbcccc.",
        ".ccbbbbcccc.",
        "..cccbbccc..",
        "....cccc....",
        "............"
      ]
    }
  };

  function matrixToSvg(rows, palette) {
    const h = rows.length;
    const w = rows[0].length;
    let rects = "";
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      let x = 0;
      while (x < w) {
        const ch = row[x];
        if (ch === "." || !palette[ch]) {
          x++;
          continue;
        }
        let run = 1;
        while (x + run < w && row[x + run] === ch) run++;
        rects += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${palette[ch]}"/>`;
        x += run;
      }
    }
    return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }

  /* ---------------- Utilities ---------------- */

  function cryptoRandomInt(max) {
    if (max <= 1) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      const limit = Math.floor(0x100000000 / max) * max;
      const buf = new Uint32Array(1);
      let val;
      do {
        window.crypto.getRandomValues(buf);
        val = buf[0];
      } while (val >= limit);
      return val % max;
    }
    return Math.floor(Math.random() * max);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = cryptoRandomInt(i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function generateLuckyNumbers() {
    const picked = new Set();
    while (picked.size < 6) {
      picked.add(1 + cryptoRandomInt(88));
    }
    return Array.from(picked)
      .sort((a, b) => a - b)
      .map((n) => String(n).padStart(2, "0"));
  }

  function getActiveYear() {
    const now = new Date();
    return now.getFullYear() === 2026 ? 2027 : now.getFullYear();
  }

  function sanitizeName(raw) {
    return (raw || "").replace(/\s+/g, " ").trim().slice(0, 24);
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : null;
  }

  /* ---------------- Persistent State ---------------- */

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const history = Array.isArray(parsed.history) ? parsed.history : [];
          const seen = new Set(history.map((item) => item && item.index));
          const savedDeck = Array.isArray(parsed.deck)
            ? parsed.deck.filter((i) => Number.isInteger(i) && i >= 0 && i < TOTAL && !seen.has(i))
            : [];
          const deckSet = new Set(savedDeck);
          // Automatically add any newly added fortunes (e.g. Filipino blessings) into returning visitors' draw deck
          const missing = [];
          for (let i = 0; i < TOTAL; i++) {
            if (!seen.has(i) && !deckSet.has(i)) missing.push(i);
          }
          const mergedDeck = missing.length > 0 ? shuffle(savedDeck.concat(missing)) : savedDeck;
          return {
            deck: mergedDeck,
            history,
            soundOn: true,
            musicEnabled: true,
            fireworkTheme: typeof parsed.fireworkTheme === "string" && ["mix", "normal", "heart", "clover", "star", "sakura", "grand"].includes(parsed.fireworkTheme)
              ? parsed.fireworkTheme
              : "mix",
            floatWishes: parsed.floatWishes !== false,
            name: typeof parsed.name === "string" ? sanitizeName(parsed.name) : ""
          };
        }
      }
    } catch (_) {
      // Ignore storage access errors
    }
    return {
      deck: shuffle(Array.from({ length: TOTAL }, (_, i) => i)),
      history: [],
      soundOn: true,
      musicEnabled: true,
      fireworkTheme: "mix",
      floatWishes: true,
      name: ""
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage errors
    }
  }

  const state = loadState();
  let currentEntry = null;
  let stageState = "tray";
  let isSpinning = false;
  let slotVariants = [COOKIE_VARIANTS[0], COOKIE_VARIANTS[1], COOKIE_VARIANTS[5]];
  let toastTimer = null;
  let confirmResetTimer = null;
  let lastFortuneIndex = null;
  const targetYear = getActiveYear();

  /* ---------------- DOM References ---------------- */

  const mainStage = document.getElementById("mainStage");
  const enterBoothBtn = document.getElementById("enterBoothBtn");
  const enterSkyViewBtn = document.getElementById("enterSkyViewBtn");
  const headerHomeBtn = document.getElementById("headerHomeBtn");
  const backHomeBtn = document.getElementById("backHomeBtn");
  const fwHomeBtn = document.getElementById("fwHomeBtn");
  const fwDrawBtn = document.getElementById("fwDrawBtn");
  const fwWishesToggle = document.getElementById("fwWishesToggle");
  const fwWishesLabel = document.getElementById("fwWishesLabel");
  const fwStatusText = document.getElementById("fwStatusText");
  const fwThemeGroup = document.getElementById("fwThemeGroup");
  const skyShowcase = document.getElementById("skyShowcase");
  const landingYearSpan = document.getElementById("landingYearSpan");
  const landingBadgeYear = document.getElementById("landingBadgeYear");

  const sceneCanvas = document.getElementById("sceneCanvas");
  const fxCanvas = document.getElementById("fxCanvas");
  const newYearBadgeText = document.getElementById("newYearBadgeText");
  const heroYearSpan = document.getElementById("heroYearSpan");
  const footerText = document.getElementById("footerText");
  const menuWrap = document.getElementById("menuWrap");
  const menuToggle = document.getElementById("menuToggle");
  const optionsMenu = document.getElementById("optionsMenu");
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  const lofiBar = document.getElementById("lofiBar");
  const lofiPlayBtn = document.getElementById("lofiPlayBtn");
  const lofiPlayIcon = document.getElementById("lofiPlayIcon");
  const lofiStatusText = document.getElementById("lofiStatusText");
  const soundToggle = document.getElementById("soundToggle");
  const soundLabel = document.getElementById("soundLabel");
  const collectionToggle = document.getElementById("collectionToggle");
  const collectionCount = document.getElementById("collectionCount");
  const nameInput = document.getElementById("nameInput");
  const nameInputReveal = document.getElementById("nameInputReveal");

  const cookieArena = document.getElementById("cookieArena");
  const cookieShelf = document.getElementById("cookieShelf");
  const nameStep = document.getElementById("nameStep");
  const nameStatusText = document.getElementById("nameStatusText");
  const spinBanner = document.getElementById("spinBanner");
  const spinBtnText = document.getElementById("spinBtnText");
  const spinnerViewport = document.getElementById("spinnerViewport");
  const spinnerTrack = document.getElementById("spinnerTrack");
  const crackLeftSprite = document.getElementById("crackLeftSprite");
  const crackRightSprite = document.getElementById("crackRightSprite");
  const crackCaption = document.getElementById("crackCaption");
  const randomPickBtn = document.getElementById("randomPickBtn");

  const crackStage = document.getElementById("crackStage");
  const themeGrid = document.getElementById("themeGrid");
  const controlNote = document.getElementById("controlNote");

  const slipFor = document.getElementById("slipFor");
  const slipWish = document.getElementById("slipWish");
  const slipStampSprite = document.getElementById("slipStampSprite");
  const slipText = document.getElementById("slipText");
  const slipNumbers = document.getElementById("slipNumbers");
  const slipWordLabel = document.getElementById("slipWordLabel");
  const slipWord = document.getElementById("slipWord");
  const slipColorSwatch = document.getElementById("slipColorSwatch");
  const slipColorName = document.getElementById("slipColorName");
  const slipSign = document.getElementById("slipSign");
  const slipCatBadge = document.getElementById("slipCatBadge");

  const drawAgainBtn = document.getElementById("drawAgainBtn");
  const receiptBtn = document.getElementById("receiptBtn");
  const shareBtn = document.getElementById("shareBtn");
  const deckStatus = document.getElementById("deckStatus");
  const srAnnounce = document.getElementById("srAnnounce");

  const receiptBackdrop = document.getElementById("receiptBackdrop");
  const receiptModal = document.getElementById("receiptModal");
  const closeReceiptBtn = document.getElementById("closeReceiptBtn");
  const rcptCookieMini = document.getElementById("rcptCookieMini");
  const rcptCookieLine = document.getElementById("rcptCookieLine");
  const rcptCookiePrice = document.getElementById("rcptCookiePrice");
  const rcptBrand = document.getElementById("rcptBrand");
  const rcptDate = document.getElementById("rcptDate");
  const rcptTime = document.getElementById("rcptTime");
  const rcptOrder = document.getElementById("rcptOrder");
  const rcptGuest = document.getElementById("rcptGuest");
  const rcptCategory = document.getElementById("rcptCategory");
  const rcptWish = document.getElementById("rcptWish");
  const rcptText = document.getElementById("rcptText");
  const rcptWordKey = document.getElementById("rcptWordKey");
  const rcptWord = document.getElementById("rcptWord");
  const rcptColorSwatch = document.getElementById("rcptColorSwatch");
  const rcptColor = document.getElementById("rcptColor");
  const rcptNums = document.getElementById("rcptNums");
  const rcptBarcode = document.getElementById("rcptBarcode");
  const rcptSerial = document.getElementById("rcptSerial");
  const rcptFoot = document.getElementById("rcptFoot");
  const downloadReceiptBtn = document.getElementById("downloadReceiptBtn");
  const shareReceiptBtn = document.getElementById("shareReceiptBtn");
  const copyReceiptBtn = document.getElementById("copyReceiptBtn");

  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const collectionDrawer = document.getElementById("collectionDrawer");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const collectionProgress = document.getElementById("collectionProgress");
  const progressFill = document.getElementById("progressFill");
  const collectionList = document.getElementById("collectionList");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");
  const toastEl = document.getElementById("toast");

  let receiptEntry = null;

  /* ---------------- Cozy Chiptune & Firework Audio Engine (Max Volume Bus) ---------------- */

  let audioCtx = null;
  let audioBus = null;

  function ensureAudio() {
    if (!state.soundOn) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
        // Gentle limiter so max-volume SFX stay punchy and clean without clipping
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -6;
        comp.knee.value = 12;
        comp.ratio.value = 8;
        comp.attack.value = 0.003;
        comp.release.value = 0.12;
        comp.connect(audioCtx.destination);
        audioBus = comp;
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playSpinTick(step = 0) {
    const ctx = ensureAudio();
    if (!ctx || !audioBus) return;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(scale[step % scale.length], now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(gain);
    gain.connect(audioBus);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  function playWinChime() {
    const ctx = ensureAudio();
    if (!ctx || !audioBus) return;
    const now = ctx.currentTime;
    [783.99, 1046.5, 1318.51].forEach((freq, idx) => {
      const t = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.24, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(gain);
      gain.connect(audioBus);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  function playPickSound() {
    const ctx = ensureAudio();
    if (!ctx || !audioBus) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.28, now + idx * 0.055 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.18);
      osc.connect(gain);
      gain.connect(audioBus);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.2);
    });
  }

  function playFireworkPop(volume = 0.28) {
    const ctx = ensureAudio();
    if (!ctx || !audioBus) return;
    const now = ctx.currentTime;

    const dur = 0.34;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const env = Math.pow(1 - i / ch.length, 2.1);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100 + Math.random() * 480, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + dur);
    filter.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioBus);
    noise.start(now);
    noise.stop(now + dur);

    [1174.66, 1567.98].forEach((freq, idx) => {
      const ping = ctx.createOscillator();
      const pGain = ctx.createGain();
      ping.type = "sine";
      ping.frequency.setValueAtTime(freq + Math.random() * 140, now + 0.04 + idx * 0.055);
      pGain.gain.setValueAtTime(0.0001, now + 0.04 + idx * 0.055);
      pGain.gain.exponentialRampToValueAtTime(volume * 0.42, now + 0.055 + idx * 0.055);
      pGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28 + idx * 0.055);
      ping.connect(pGain);
      pGain.connect(audioBus);
      ping.start(now + 0.04 + idx * 0.055);
      ping.stop(now + 0.31 + idx * 0.055);
    });
  }

  function playCrackSound() {
    const ctx = ensureAudio();
    if (!ctx || !audioBus) return;
    const now = ctx.currentTime;

    const duration = 0.14;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 2.2);
      data[i] = (Math.random() * 2 - 1) * env * (i < 900 ? 1.5 : 0.7);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);
    filter.Q.value = 1.0;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.48, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioBus);
    noise.start(now);
    noise.stop(now + duration);

    window.setTimeout(() => playFireworkPop(0.32), 90);
    window.setTimeout(() => playFireworkPop(0.24), 320);
  }

  function playRevealSound() {
    const ctx = ensureAudio();
    if (!ctx || !audioBus) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.068;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(gain);
      gain.connect(audioBus);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  function updateSoundUI() {
    soundToggle.setAttribute("aria-pressed", String(state.soundOn));
    soundLabel.textContent = state.soundOn ? "SFX" : "MUTE";
  }

  /* ---------------- YouTube Lo-Fi Background Music (Always 100% Max Volume) ---------------- */
  // Track: "🎧 Relax & Chill: LOFI Beats with Pixel Art 🎨 for a Calm Mind" (QAZZ LOFI)
  const YT_LOFI_VIDEO_ID = "-NNZq45rZq8";
  const MAX_LOFI_VOLUME = 100;
  let ytPlayer = null;
  let ytReady = false;
  let ytPlaying = false;
  let ytMuted = false;
  let ytPendingPlay = true;
  let ytError = false;
  let ytUserPaused = false;
  let ytAutoStarted = false;
  let ytFallbackTimer = null;

  function enforceMaxVolume(player) {
    if (!player) return;
    try {
      if (typeof player.unMute === "function") player.unMute();
      if (typeof player.setVolume === "function") player.setVolume(MAX_LOFI_VOLUME);
      ytMuted = false;
    } catch (_) {}
  }

  function updateMusicUI() {
    const active = ytPlaying && !ytMuted;
    musicToggle.setAttribute("aria-pressed", String(active));
    musicLabel.textContent = active ? "LOFI ON" : "LOFI";
    lofiBar.dataset.playing = String(ytPlaying || ytPendingPlay);
    lofiPlayIcon.textContent = active ? "❚❚" : "▶";
    if (ytError) {
      lofiStatusText.textContent = "LOFI · Open on YouTube ↗";
    } else if (active) {
      lofiStatusText.textContent = "PLAYING · Relax & Chill Lo-Fi (QAZZ LOFI)";
    } else if (ytPlaying && ytMuted) {
      lofiStatusText.textContent = "TAP ANYWHERE · Unmute Lo-Fi Beats ♪";
    } else if (ytPendingPlay && !ytUserPaused) {
      lofiStatusText.textContent = "STARTING · Relax & Chill Lo-Fi...";
    } else {
      lofiStatusText.textContent = "TAP ▶ · Relax & Chill Lo-Fi (QAZZ LOFI)";
    }
  }

  function startLofiPlayback(silentToast = false) {
    state.musicEnabled = true;
    ytUserPaused = false;
    ytAutoStarted = true;
    window.clearTimeout(ytFallbackTimer);

    if (ytError) {
      if (!silentToast) showToast("OPEN YOUTUBE LINK FOR LOFI");
      return;
    }

    if (ytReady && ytPlayer && typeof ytPlayer.playVideo === "function") {
      try {
        enforceMaxVolume(ytPlayer);
        ytPlayer.playVideo();
        ytPendingPlay = false;
      } catch (_) {
        ytPendingPlay = true;
      }
    } else {
      ytPendingPlay = true;
      loadYouTubeIframeApi();
    }
    updateMusicUI();
  }

  function pauseLofiPlayback() {
    state.musicEnabled = false;
    ytUserPaused = true;
    ytPendingPlay = false;
    ytAutoStarted = true;
    window.clearTimeout(ytFallbackTimer);
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") {
      try {
        ytPlayer.pauseVideo();
      } catch (_) {}
    }
    ytPlaying = false;
    updateMusicUI();
  }

  function toggleLofiMusic() {
    if (ytPlaying && !ytMuted) {
      pauseLofiPlayback();
      showToast("LOFI PAUSED");
    } else {
      startLofiPlayback(false);
      showToast("LOFI BEATS ON · MAX VOL ♪");
    }
  }

  function initYouTubePlayer() {
    if (ytPlayer || !window.YT || !window.YT.Player) return;
    const mount = document.getElementById("ytPlayerMount");
    if (!mount) return;

    const playerVars = {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      loop: 1,
      playlist: YT_LOFI_VIDEO_ID,
      playsinline: 1,
      rel: 0,
      modestbranding: 1
    };
    if (window.location.protocol.startsWith("http")) {
      playerVars.origin = window.location.origin;
    }

    try {
      ytPlayer = new window.YT.Player("ytPlayerMount", {
        height: "2",
        width: "2",
        videoId: YT_LOFI_VIDEO_ID,
        playerVars,
        events: {
          onReady: (ev) => {
            ytReady = true;
            if (ytUserPaused) {
              updateMusicUI();
              return;
            }
            // Attempt unmuted max-volume autoplay right on open
            enforceMaxVolume(ev.target);
            try {
              ev.target.playVideo();
            } catch (_) {}

            // Only fall back to muted pre-roll if the browser truly blocked autoplay
            // (do NOT mute while BUFFERING on a slow connection!)
            window.clearTimeout(ytFallbackTimer);
            ytFallbackTimer = window.setTimeout(() => {
              if (!ytPlaying && !ytUserPaused && ytReady && ytPlayer) {
                try {
                  const st = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
                  if (st === -1 || st === 5) {
                    if (typeof ytPlayer.mute === "function") ytPlayer.mute();
                    ytMuted = true;
                    ytPlayer.playVideo();
                  }
                } catch (_) {}
                updateMusicUI();
              }
            }, 1400);
            updateMusicUI();
          },
          onAutoplayBlocked: (ev) => {
            if (ytUserPaused) return;
            try {
              if (typeof ev.target.mute === "function") ev.target.mute();
              ytMuted = true;
              ev.target.playVideo();
            } catch (_) {}
            updateMusicUI();
          },
          onStateChange: (ev) => {
            const YTState = window.YT && window.YT.PlayerState;
            if (!YTState) return;
            if (ev.data === YTState.PLAYING) {
              ytPlaying = true;
              ytPendingPlay = false;
              ytError = false;
              try {
                ytMuted = typeof ev.target.isMuted === "function" ? ev.target.isMuted() : ytMuted;
                if (!ytMuted) ev.target.setVolume(MAX_LOFI_VOLUME);
              } catch (_) {}
            } else if (ev.data === YTState.PAUSED) {
              ytPlaying = false;
            } else if (ev.data === YTState.ENDED) {
              try {
                if (!ytUserPaused) {
                  if (!ytMuted) enforceMaxVolume(ev.target);
                  ev.target.seekTo(0);
                  ev.target.playVideo();
                }
              } catch (_) {
                ytPlaying = false;
              }
            }
            updateMusicUI();
          },
          onError: () => {
            ytError = true;
            ytPlaying = false;
            ytPendingPlay = false;
            updateMusicUI();
          }
        }
      });
    } catch (_) {
      ytError = true;
      updateMusicUI();
    }
  }

  let ytApiRequested = false;
  function loadYouTubeIframeApi() {
    if (window.YT && window.YT.Player) {
      initYouTubePlayer();
      return;
    }
    if (ytApiRequested) return;
    ytApiRequested = true;

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === "function") prevReady();
      initYouTubePlayer();
    };

    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    tag.onerror = () => {
      ytError = true;
      ytPendingPlay = false;
      updateMusicUI();
    };
    document.head.appendChild(tag);
  }

  /* ---------------- Toast ---------------- */

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  /* ---------------- Live New Year Countdown ---------------- */

  function updateNewYearBanner() {
    const now = new Date();
    const midnight2027 = new Date(2027, 0, 1, 0, 0, 0);
    const localTime = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

    if (now < midnight2027) {
      const diffSec = Math.max(0, Math.floor((midnight2027 - now) / 1000));
      const days = Math.floor(diffSec / 86400);
      const hrs = Math.floor((diffSec % 86400) / 3600);
      const mins = Math.floor((diffSec % 3600) / 60);
      const secs = diffSec % 60;
      const clock = days > 0
        ? `${days}D ${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}`
        : `${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}`;
      newYearBadgeText.textContent = `2027 IN ${clock}`;
    } else if (now.getFullYear() === 2027) {
      newYearBadgeText.textContent = `HAPPY 2027 · ${localTime}`;
    } else {
      newYearBadgeText.textContent = `${now.getFullYear()} · ${localTime}`;
    }
  }

  /* ---------------- Inject Pixel Sprites, Variant Shelf & Theme Grid ---------------- */

  /* ---------------- Horizontal Gacha Cookie Spinner (Blox-Fruits Style) ---------------- */

  const AURA_THEMES = {
    "Joy & Wonder": {
      title: "Radiant",
      tier: "JOY & WONDER",
      bright: "rgba(253, 224, 102, 0.85)",
      mid: "rgba(245, 178, 66, 0.34)",
      label: "#FDE078",
      ray: "rgba(253, 224, 102, 0.48)",
      ring: "#FFF4B8"
    },
    "Luck & Abundance": {
      title: "Golden",
      tier: "LUCK & WEALTH",
      bright: "rgba(255, 206, 74, 0.9)",
      mid: "rgba(240, 148, 42, 0.38)",
      label: "#FFD166",
      ray: "rgba(255, 208, 76, 0.52)",
      ring: "#FFE89A"
    },
    "Growth & Courage": {
      title: "Lucky",
      tier: "GROWTH",
      bright: "rgba(82, 226, 154, 0.85)",
      mid: "rgba(42, 168, 108, 0.35)",
      label: "#7CF0B8",
      ray: "rgba(86, 230, 158, 0.46)",
      ring: "#B8FFE0"
    },
    "Love & Connection": {
      title: "Beloved",
      tier: "LOVE",
      bright: "rgba(251, 113, 133, 0.88)",
      mid: "rgba(218, 64, 96, 0.36)",
      label: "#FDA4AF",
      ray: "rgba(251, 113, 133, 0.48)",
      ring: "#FFD0D8"
    },
    "Peace & Energy": {
      title: "Serene",
      tier: "PEACE",
      bright: "rgba(86, 204, 250, 0.86)",
      mid: "rgba(52, 142, 220, 0.35)",
      label: "#93DCFF",
      ray: "rgba(96, 208, 255, 0.48)",
      ring: "#D6F3FF"
    },
    "New Adventures": {
      title: "Mythical",
      tier: "ADVENTURE",
      bright: "rgba(196, 132, 252, 0.9)",
      mid: "rgba(138, 76, 224, 0.38)",
      label: "#E2BEFF",
      ray: "rgba(196, 132, 252, 0.5)",
      ring: "#F2DEFF"
    }
  };

  const AURA_KEYS = Object.keys(AURA_THEMES);
  const REEL_TOTAL = 46;
  const REEL_WIN_INDEX = 36;
  let goldCookieSvgCache = "";
  let spinRafId = null;

  function buildReelCardHtml(categoryKey) {
    const aura = AURA_THEMES[categoryKey] || AURA_THEMES["Joy & Wonder"];
    return `
      <div class="reel-card" style="--aura-bright:${aura.bright};--aura-mid:${aura.mid}">
        <span class="reel-card__aura" aria-hidden="true"></span>
        <div class="reel-card__cookie">${goldCookieSvgCache}</div>
      </div>
    `;
  }

  function applyReelZoom(cards, currentX) {
    if (!cards || cards.length === 0) return;
    const { vw, cw, step } = getReelMetrics();
    const centerTrackPos = vw / 2;
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const cardCenterX = currentX + i * step + cw / 2;
      const dist = Math.abs(cardCenterX - centerTrackPos) / step;
      // Smooth zoom-in curve: peaks dead-center under ▼ / ▲ arrows, zooms back out on both sides!
      const raw = Math.max(0, 1 - dist / 1.35);
      const ease = raw * raw * (3 - 2 * raw);
      const scale = 0.82 + ease * 0.56; // 0.82x away -> 1.38x right under arrow
      const auraOpacity = 0.1 + ease * 0.88;
      const auraScale = 0.72 + ease * 0.52;
      const cookieEl = card.querySelector(".reel-card__cookie");
      const auraEl = card.querySelector(".reel-card__aura");
      if (cookieEl) cookieEl.style.transform = `scale(${scale.toFixed(3)})`;
      if (auraEl) {
        auraEl.style.opacity = auraOpacity.toFixed(3);
        auraEl.style.transform = `scale(${auraScale.toFixed(3)})`;
      }
      card.style.zIndex = ease > 0.35 ? String(Math.round(ease * 10)) : "1";
    }
  }

  function buildSpinnerStrip(winnerCategory) {
    if (!spinnerTrack) return [];
    const items = [];
    for (let i = 0; i < REEL_TOTAL; i++) {
      let cat;
      if (winnerCategory && i === REEL_WIN_INDEX) {
        cat = winnerCategory;
      } else {
        // Avoid repeating the exact same aura back-to-back so the reel feels lively
        do {
          cat = AURA_KEYS[cryptoRandomInt(AURA_KEYS.length)];
        } while (i > 0 && cat === items[i - 1]);
      }
      items.push(cat);
    }
    spinnerTrack.innerHTML = items.map(buildReelCardHtml).join("");
    return Array.from(spinnerTrack.children);
  }

  function getReelMetrics() {
    const first = spinnerTrack && spinnerTrack.firstElementChild;
    const vw = spinnerViewport ? spinnerViewport.clientWidth : 640;
    const cw = first ? first.getBoundingClientRect().width : 146;
    const gap = 12;
    return { vw, cw, gap, step: cw + gap };
  }

  function centerReelOnIndex(index) {
    if (!spinnerTrack) return;
    const { vw, cw, step } = getReelMetrics();
    const x = vw / 2 - (index * step + cw / 2);
    spinnerTrack.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    applyReelZoom(Array.from(spinnerTrack.children), x);
  }

  function hydrateSprites() {
    goldCookieSvgCache = matrixToSvg(COOKIE_WHOLE, COOKIE_PALETTE);
    const leftSvg = matrixToSvg(COOKIE_LEFT, COOKIE_PALETTE);
    const rightSvg = matrixToSvg(COOKIE_RIGHT, COOKIE_PALETTE);

    document.querySelectorAll('[data-cookie-sprite="whole"]').forEach((el) => {
      el.innerHTML = goldCookieSvgCache;
    });
    document.querySelectorAll('[data-cookie-sprite="left"]').forEach((el) => {
      el.innerHTML = leftSvg;
    });
    document.querySelectorAll('[data-cookie-sprite="right"]').forEach((el) => {
      el.innerHTML = rightSvg;
    });

    buildSpinnerStrip(null);
    window.requestAnimationFrame(() => centerReelOnIndex(3));

    themeGrid.innerHTML = "";
    Object.keys(CATEGORY_META).forEach((catName) => {
      const meta = CATEGORY_META[catName];
      const tile = document.createElement("div");
      tile.className = "theme-tile";
      tile.dataset.category = catName;
      tile.setAttribute("role", "listitem");
      tile.innerHTML = `
        <div class="theme-tile__icon">${matrixToSvg(meta.icon, ICON_PALETTE)}</div>
        <div class="theme-tile__name">${meta.short}</div>
      `;
      themeGrid.appendChild(tile);
    });
  }

  /* ---------------- Non-Repeating Random Fortune Draw ---------------- */

  function drawFortune() {
    if (!state.deck || state.deck.length === 0) {
      let fresh = shuffle(Array.from({ length: TOTAL }, (_, i) => i));
      if (fresh.length > 1 && fresh[0] === lastFortuneIndex) {
        const swap = 1 + cryptoRandomInt(fresh.length - 1);
        [fresh[0], fresh[swap]] = [fresh[swap], fresh[0]];
      }
      state.deck = fresh;
    }

    const index = state.deck.shift();
    lastFortuneIndex = index;
    const base = DATA.fortunes[index];
    const color = base.color
      ? { name: base.color.name, hex: base.color.hex }
      : DATA.luckyColors[cryptoRandomInt(DATA.luckyColors.length)];
    const numbers = generateLuckyNumbers();

    const entry = {
      id: `${index}-${Date.now()}`,
      index,
      variantId: "gold",
      wish: base.wish,
      category: base.category,
      word: base.word,
      text: base.text,
      numbers,
      color,
      drawnAt: Date.now()
    };

    const existingIdx = state.history.findIndex((item) => item.index === index);
    if (existingIdx !== -1) state.history.splice(existingIdx, 1);
    state.history.unshift(entry);
    saveState();

    return entry;
  }

  /* ---------------- Name-First Gate ---------------- */

  function updateNameGateUI() {
    const clean = sanitizeName(state.name);
    const hasName = clean.length > 0;
    if (cookieShelf) cookieShelf.dataset.ready = String(hasName);
    if (nameStep) {
      nameStep.classList.toggle("is-ready", hasName);
      if (hasName) nameStep.classList.remove("is-alert");
    }
    if (nameStatusText) {
      nameStatusText.textContent = hasName
        ? `Ready, ${clean}! Hit spin for your random cookie!`
        : "Enter your name first to unlock the lucky spin!";
    }
  }

  function requireNameOrPrompt() {
    const clean = sanitizeName(state.name);
    if (clean.length > 0) return true;
    if (nameStep) {
      nameStep.classList.remove("is-alert");
      void nameStep.offsetWidth;
      nameStep.classList.add("is-alert");
    }
    if (nameStatusText) {
      nameStatusText.textContent = "Please type your name first before spinning!";
    }
    if (nameInput) nameInput.focus({ preventScroll: false });
    showToast("ENTER YOUR NAME FIRST!");
    return false;
  }

  /* ---------------- Render Fortune Postcard ---------------- */

  function syncNameInputs(value) {
    if (nameInput && nameInput.value !== value) nameInput.value = value;
    if (nameInputReveal && nameInputReveal.value !== value) nameInputReveal.value = value;
  }

  function updateSlipName() {
    const cleanName = sanitizeName(state.name);
    slipFor.textContent = cleanName
      ? `FOR ${cleanName.toUpperCase()} · A ${targetYear} BLESSING`
      : `A ${targetYear} GOOD LUCK BLESSING`;
    slipSign.textContent = cleanName
      ? `Cheering for you, ${cleanName},`
      : "Wishing you bright days,";
  }

  function renderFortune(entry) {
    currentEntry = entry;
    const meta = CATEGORY_META[entry.category] || CATEGORY_META["Joy & Wonder"];

    slipWish.textContent = entry.wish;
    slipText.textContent = entry.text;
    slipNumbers.textContent = entry.numbers.join(" · ");
    slipWordLabel.textContent = `Word of ${targetYear}`;
    slipWord.textContent = entry.word;
    slipColorSwatch.style.backgroundColor = entry.color.hex;
    slipColorName.textContent = entry.color.name;
    slipCatBadge.textContent = entry.category.toUpperCase();
    slipStampSprite.innerHTML = matrixToSvg(meta.icon, ICON_PALETTE);
    updateSlipName();

    themeGrid.querySelectorAll(".theme-tile").forEach((tile) => {
      tile.classList.toggle("is-active", tile.dataset.category === entry.category);
    });
    controlNote.textContent = `Your cookie brought a blessing of ${entry.category.toLowerCase()}.`;

    updateCollectionUI();
    srAnnounce.textContent = `${entry.wish}. ${entry.text} Lucky numbers: ${entry.numbers.join(", ")}. Word of ${targetYear}: ${entry.word}. Lucky color: ${entry.color.name}.`;
    prepareReceiptFile(entry);
  }

  /* ---------------- Random Spin Roulette -> Spotlight Glow -> Crack Flow ---------------- */

  function setStage(next) {
    stageState = next;
    cookieArena.dataset.state = next;
  }

  function clearShelfSpinClasses() {
    if (spinRafId) {
      window.cancelAnimationFrame(spinRafId);
      spinRafId = null;
    }
    if (cookieShelf) cookieShelf.dataset.spinning = "false";
    randomPickBtn.classList.remove("is-spinning");
    randomPickBtn.disabled = false;
    if (spinBtnText) spinBtnText.textContent = "Spin Cookie Spinner!";
  }

  function crackDrawnEntry(entry) {
    const aura = AURA_THEMES[entry.category] || AURA_THEMES["Joy & Wonder"];
    if (crackLeftSprite) crackLeftSprite.innerHTML = matrixToSvg(COOKIE_LEFT, COOKIE_PALETTE);
    if (crackRightSprite) crackRightSprite.innerHTML = matrixToSvg(COOKIE_RIGHT, COOKIE_PALETTE);
    if (crackCaption) crackCaption.textContent = `OPENING ${aura.title.toUpperCase()} FORTUNE...`;
    crackStage.style.setProperty("--crack-ray", aura.ray);
    crackStage.style.setProperty("--crack-ring", aura.ring);

    crackStage.classList.remove("is-shaking", "is-split");
    setStage("cracking");

    launchFirework(0.18 + Math.random() * 0.1, 0.16 + Math.random() * 0.12, false);
    launchFirework(0.72 + Math.random() * 0.1, 0.16 + Math.random() * 0.12, false);

    if (REDUCED_MOTION) {
      clearShelfSpinClasses();
      isSpinning = false;
      renderFortune(entry);
      setStage("revealed");
      playRevealSound();
      return;
    }

    void crackStage.offsetWidth;
    crackStage.classList.add("is-shaking");

    window.setTimeout(() => {
      crackStage.classList.remove("is-shaking");
      crackStage.classList.add("is-split");
      playCrackSound();

      const rect = crackStage.getBoundingClientRect();
      spawnPixelCrumbs(rect.left + rect.width / 2, rect.top + rect.height / 2);
      launchGrandSalvo(6);
    }, 520);

    window.setTimeout(() => {
      clearShelfSpinClasses();
      isSpinning = false;
      renderFortune(entry);
      setStage("revealed");
      playRevealSound();
    }, 1260);
  }

  function startSpinDraw() {
    if (isSpinning || stageState === "cracking") return;
    if (!requireNameOrPrompt()) return;

    const entry = drawFortune();
    const aura = AURA_THEMES[entry.category] || AURA_THEMES["Joy & Wonder"];

    if (REDUCED_MOTION) {
      crackDrawnEntry(entry);
      return;
    }

    isSpinning = true;
    cookieShelf.dataset.spinning = "true";
    randomPickBtn.classList.add("is-spinning");
    randomPickBtn.disabled = true;
    if (spinBtnText) spinBtnText.textContent = "Spinning...";
    if (spinBanner) spinBanner.textContent = "COOKIE SPINNER · ROLLING YOUR 2027 LUCK...";

    // Build fresh 46-card conveyor strip with the drawn fortune's category at REEL_WIN_INDEX!
    const cards = buildSpinnerStrip(entry.category);
    const { vw, cw, step } = getReelMetrics();
    const startIndex = 2;
    const startX = vw / 2 - (startIndex * step + cw / 2);
    // Subtle random sub-card landing offset (+/- 22% of card width) for authentic gacha suspense
    const jitter = ((Math.random() - 0.5) * 0.44) * cw;
    const exactWinX = vw / 2 - (REEL_WIN_INDEX * step + cw / 2);
    const endX = exactWinX + jitter;

    spinnerTrack.style.transform = `translate3d(${startX.toFixed(2)}px, 0, 0)`;

    const durationMs = 4200;
    const startTime = performance.now();
    let lastPassedIdx = startIndex;

    const animateReel = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth quartic ease-out (fast launch -> dramatic slow crawl to stop!)
      const eased = 1 - Math.pow(1 - t, 4.1);
      const currentX = startX + (endX - startX) * eased;

      spinnerTrack.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
      // Dynamic real-time zoom-in as each cookie enters the ▼/▲ arrow & zoom-out as it leaves!
      applyReelZoom(cards, currentX);

      // Calculate which cookie is currently centered under the ▼ / ▲ pointers
      const centerTrackPos = vw / 2 - currentX;
      const centerIdx = Math.max(0, Math.min(cards.length - 1, Math.floor(centerTrackPos / step)));

      if (centerIdx !== lastPassedIdx) {
        playSpinTick(centerIdx);
        lastPassedIdx = centerIdx;
      }

      if (t < 1) {
        spinRafId = window.requestAnimationFrame(animateReel);
        return;
      }

      // Landed! Gently snap dead-center under ▼ / ▲ and keep winning cookie zoomed in with bright background glow!
      spinRafId = null;
      spinnerTrack.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)";
      spinnerTrack.style.transform = `translate3d(${exactWinX.toFixed(2)}px, 0, 0)`;
      applyReelZoom(cards, exactWinX);

      const winCard = cards[REEL_WIN_INDEX];
      if (winCard) winCard.classList.add("is-picked");
      cookieShelf.dataset.spinning = "false";
      if (spinBanner) spinBanner.textContent = "★ FORTUNE COOKIE SELECTED! ★";
      playWinChime();
      launchFirework(0.14, 0.16, false);
      launchFirework(0.86, 0.16, false);

      window.setTimeout(() => {
        spinnerTrack.style.transition = "";
        crackDrawnEntry(entry);
      }, 920);
    };

    spinRafId = window.requestAnimationFrame(animateReel);
  }

  function backToTray() {
    if (stageState === "cracking" || isSpinning) return;
    clearShelfSpinClasses();
    updateNameGateUI();
    buildSpinnerStrip(null);
    if (spinBanner) spinBanner.textContent = "COOKIE SPINNER · HIT SPIN TO ROLL";
    setStage("tray");
    window.requestAnimationFrame(() => centerReelOnIndex(3));
    window.setTimeout(() => {
      if (sanitizeName(state.name).length === 0 && nameInput) {
        nameInput.focus({ preventScroll: true });
      } else {
        randomPickBtn.focus({ preventScroll: true });
      }
    }, 60);
  }

  /* ---------------- Thermal Receipt Helpers, Preview & Share ---------------- */

  function getReceiptMeta(entry) {
    const dt = new Date(entry.drawnAt || Date.now());
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const dateStr = `${months[dt.getMonth()]} ${pad2(dt.getDate())}, ${dt.getFullYear()}`;
    const timeStr = `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
    const orderNum = `NY${targetYear}-${String((entry.index + 1) * 13 % 999 || 1).padStart(3, "0")}`;
    const serial = `NY${targetYear}-${entry.numbers.join("")}`;
    const guest = sanitizeName(state.name).toUpperCase() || "LUCKY VISITOR";
    return { dateStr, timeStr, orderNum, serial, guest };
  }

  function buildBarcodePattern(seedStr) {
    // Deterministic crisp receipt barcode modules (1 = black bar, 0 = space)
    const bars = [1, 0, 1, 1, 0];
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    for (let i = 0; i < 64; i++) {
      hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
      const bit = (hash >>> 29) & 1;
      // Avoid overly wide solid gaps or runs
      const prev = bars[bars.length - 1];
      const prev2 = bars[bars.length - 2];
      bars.push(prev === prev2 && prev === bit ? (bit ^ 1) : bit);
    }
    bars.push(0, 1, 1, 0, 1);
    return bars;
  }

  function barcodeToSvg(bars) {
    let rects = "";
    bars.forEach((b, i) => {
      if (b) rects += `<rect x="${i}" y="0" width="1" height="24" fill="#231916"/>`;
    });
    return `<svg viewBox="0 0 ${bars.length} 24" preserveAspectRatio="none" shape-rendering="crispEdges">${rects}</svg>`;
  }

  function buildReceiptShareText(entry) {
    const meta = getReceiptMeta(entry);
    const liveUrl = window.location.protocol.startsWith("http")
      ? `\nDraw yours: ${window.location.origin}${window.location.pathname}`
      : "";
    return [
      `★ ${targetYear} FORTUNE RECEIPT ★`,
      `----------------------------`,
      `GUEST: ${meta.guest}`,
      `ORDER: ${meta.orderNum} · ${meta.dateStr}`,
      `----------------------------`,
      `[${entry.category.toUpperCase()}]`,
      `★ ${entry.wish}`,
      `"${entry.text}"`,
      `----------------------------`,
      `WORD OF ${targetYear}: ${entry.word}`,
      `LUCKY COLOR: ${entry.color.name}`,
      `LUCKY NOS: ${entry.numbers.join("·")}`,
      `TOTAL GOOD LUCK: PRICELESS`,
      `BAD VIBES: $0.00`,
      `----------------------------`,
      `Happy New Year ${targetYear}!${liveUrl}`
    ].join("\n");
  }

  function copyReceiptText(entry) {
    if (!entry) return;
    const text = buildReceiptShareText(entry);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("RECEIPT COPIED!"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
      showToast("RECEIPT COPIED!");
    } catch (_) {
      showToast("COPY UNAVAILABLE");
    }
    document.body.removeChild(ta);
  }

  function populateReceiptModal(entry) {
    receiptEntry = entry;
    const meta = getReceiptMeta(entry);
    if (rcptCookieMini) rcptCookieMini.innerHTML = matrixToSvg(COOKIE_WHOLE, COOKIE_PALETTE);
    if (rcptCookieLine) rcptCookieLine.textContent = "1x GOLDEN FORTUNE COOKIE";
    if (rcptCookiePrice) rcptCookiePrice.textContent = "FREE";
    rcptBrand.textContent = `★ ${targetYear} FORTUNE BOOTH ★`;
    rcptDate.textContent = meta.dateStr;
    rcptTime.textContent = meta.timeStr;
    rcptOrder.textContent = meta.orderNum;
    rcptGuest.textContent = meta.guest;
    rcptCategory.textContent = `[ ${entry.category.toUpperCase()} ]`;
    rcptWish.textContent = entry.wish.toUpperCase();
    rcptText.textContent = `"${entry.text}"`;
    rcptWordKey.textContent = `WORD OF ${targetYear}`;
    rcptWord.textContent = entry.word.toUpperCase();
    rcptColorSwatch.style.backgroundColor = entry.color.hex;
    rcptColor.textContent = entry.color.name.toUpperCase();
    rcptNums.textContent = entry.numbers.join("·");
    rcptBarcode.innerHTML = barcodeToSvg(buildBarcodePattern(meta.serial));
    rcptSerial.textContent = meta.serial;
    rcptFoot.textContent = `* KEEP THIS ${targetYear} RECEIPT FOR GOOD LUCK *`;
  }

  function openReceiptModal(entry) {
    if (!entry) return;
    populateReceiptModal(entry);
    prepareReceiptFile(entry);
    receiptBackdrop.hidden = false;
    receiptModal.hidden = false;
    closeReceiptBtn.focus({ preventScroll: true });
  }

  function closeReceiptModal() {
    receiptBackdrop.hidden = true;
    receiptModal.hidden = true;
  }

  /* ---------------- High-Res Story-Ready Serrated Receipt PNG (900x1560) ---------------- */

  function drawMatrixOnCanvas(ctx, rows, palette, x, y, cellSize) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch !== "." && palette[ch]) {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(Math.round(x + c * cellSize), Math.round(y + r * cellSize), cellSize, cellSize);
        }
      }
    }
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function renderReceiptCanvas(entry) {
    const W = 900;
    const H = 1560;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const meta = getReceiptMeta(entry);

    // 1. Midnight New Year Fireworks Sky Backdrop
    const skyBands = ["#08081A", "#0F0E2B", "#18153E", "#231B4F", "#332058", "#161332"];
    skyBands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * Math.ceil(H / skyBands.length), W, Math.ceil(H / skyBands.length) + 4);
    });

    // Crisp pixel stars
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 193 + 37) % (W - 36)) + 18;
      const sy = ((i * 131 + 29) % (H - 280)) + 20;
      ctx.fillStyle = i % 3 === 0 ? "#FFF4C4" : "#CFC7FF";
      ctx.fillRect(sx, sy, i % 5 === 0 ? 8 : 5, i % 5 === 0 ? 8 : 5);
    }

    // Glowing New Year pixel fireworks framing the receipt edges!
    const bursts = [
      { x: 115, y: 120, color: "#FDE068", core: "#FFFBE0", r: 22 },
      { x: 790, y: 155, color: "#FB6A78", core: "#FFF0F2", r: 24 },
      { x: 78, y: 690, color: "#6ED0FF", core: "#ECFAFF", r: 19 },
      { x: 825, y: 860, color: "#FA93D1", core: "#FFF0FA", r: 20 },
      { x: 100, y: 1320, color: "#FBA450", core: "#FFF4E6", r: 20 },
      { x: 795, y: 1360, color: "#FDE068", core: "#FFFBE0", r: 22 }
    ];
    bursts.forEach((b) => {
      for (let a = 0; a < 12; a++) {
        const ang = (Math.PI * 2 * a) / 12;
        for (let step = 1; step <= 3; step++) {
          const d = step * b.r;
          const px = Math.round((b.x + Math.cos(ang) * d) / 6) * 6;
          const py = Math.round((b.y + Math.sin(ang) * d) / 6) * 6;
          ctx.fillStyle = step === 1 ? b.core : b.color;
          ctx.fillRect(px, py, step === 3 ? 6 : 8, step === 3 ? 6 : 8);
        }
      }
      ctx.fillStyle = b.core;
      ctx.fillRect(b.x - 6, b.y - 6, 12, 12);
    });

    // Subtle waterfront skyline strip along bottom
    const baseLineY = H - 90;
    const bldgs = [
      { x: 0, w: 92, h: 115 }, { x: 88, w: 108, h: 80 }, { x: 192, w: 84, h: 135 },
      { x: 630, w: 96, h: 125 }, { x: 722, w: 90, h: 90 }, { x: 808, w: 96, h: 120 }
    ];
    bldgs.forEach((b) => {
      ctx.fillStyle = "#14112E";
      ctx.fillRect(b.x, baseLineY - b.h, b.w, b.h);
      ctx.fillStyle = "#E5B04B";
      ctx.fillRect(b.x, baseLineY - b.h, b.w, 4);
      ctx.fillStyle = "#FDE078";
      for (let wx = b.x + 16; wx < b.x + b.w - 18; wx += 26) {
        ctx.fillRect(wx, baseLineY - b.h + 22, 10, 14);
        if (b.h > 95) ctx.fillRect(wx, baseLineY - b.h + 50, 10, 14);
      }
    });
    ctx.fillStyle = "#09081A";
    ctx.fillRect(0, baseLineY, W, 90);
    ctx.fillStyle = "#E5B04B";
    ctx.fillRect(0, baseLineY, W, 4);

    // 2. Centered Serrated Thermal Paper Receipt
    const rW = 688;
    const rX = Math.round((W - rW) / 2);
    const rY = 104;
    const rH = 1352;
    const toothW = 24;
    const toothH = 18;
    const teeth = Math.floor(rW / toothW);
    const actualW = teeth * toothW;
    const actualX = Math.round((W - actualW) / 2);

    const buildPaperPath = (ox, oy) => {
      ctx.beginPath();
      ctx.moveTo(actualX + ox, rY + oy + toothH);
      // Top zigzag edge
      for (let i = 0; i < teeth; i++) {
        const tx = actualX + ox + i * toothW;
        ctx.lineTo(tx + toothW / 2, rY + oy);
        ctx.lineTo(tx + toothW, rY + oy + toothH);
      }
      // Right edge
      ctx.lineTo(actualX + ox + actualW, rY + oy + rH - toothH);
      // Bottom zigzag edge
      for (let i = teeth - 1; i >= 0; i--) {
        const tx = actualX + ox + i * toothW;
        ctx.lineTo(tx + toothW / 2, rY + oy + rH);
        ctx.lineTo(tx, rY + oy + rH - toothH);
      }
      ctx.closePath();
    };

    // Hard retro drop shadow
    buildPaperPath(14, 16);
    ctx.fillStyle = "rgba(4, 3, 14, 0.78)";
    ctx.fill();

    // Warm thermal paper body
    buildPaperPath(0, 0);
    ctx.fillStyle = "#FAF4E6";
    ctx.fill();

    // Subtle paper horizontal thermal lines
    ctx.save();
    buildPaperPath(0, 0);
    ctx.clip();
    ctx.fillStyle = "rgba(130, 100, 80, 0.04)";
    for (let y = rY + 24; y < rY + rH - 24; y += 34) {
      ctx.fillRect(actualX, y, actualW, 2);
    }
    ctx.restore();

    const padX = 52;
    const leftX = actualX + padX;
    const rightX = actualX + actualW - padX;
    const midX = actualX + actualW / 2;

    const drawDashedRule = (y) => {
      ctx.fillStyle = "rgba(41, 24, 21, 0.48)";
      for (let dx = leftX; dx < rightX - 8; dx += 18) {
        ctx.fillRect(dx, y, 10, 4);
      }
    };

    const drawDoubleRule = (y) => {
      ctx.fillStyle = "rgba(41, 24, 21, 0.72)";
      ctx.fillRect(leftX, y, rightX - leftX, 4);
      ctx.fillRect(leftX, y + 8, rightX - leftX, 2);
    };

    const drawRow = (label, val, y, bold = false, valColor = "#231916") => {
      let size = bold ? 26 : 22;
      const maxRowW = rightX - leftX;
      ctx.font = bold
        ? `700 ${size}px "IBM Plex Mono", "Courier New", monospace`
        : `600 ${size}px "IBM Plex Mono", "Courier New", monospace`;
      while (size > 16 && ctx.measureText(label).width + ctx.measureText(val).width + 24 > maxRowW) {
        size -= 1;
        ctx.font = bold
          ? `700 ${size}px "IBM Plex Mono", "Courier New", monospace`
          : `600 ${size}px "IBM Plex Mono", "Courier New", monospace`;
      }
      ctx.textAlign = "left";
      ctx.fillStyle = bold ? "#231916" : "#6C5549";
      ctx.fillText(label, leftX, y);
      ctx.textAlign = "right";
      ctx.fillStyle = valColor;
      ctx.fillText(val, rightX, y);
    };

    // Original Golden Pixel Cookie Icon centered at top of receipt
    drawMatrixOnCanvas(ctx, COOKIE_WHOLE, COOKIE_PALETTE, midX - 80, rY + 46, 5);

    // Store Header
    ctx.textAlign = "center";
    ctx.fillStyle = "#9A252C";
    ctx.font = '700 38px "Pixelify Sans", "Courier New", monospace';
    ctx.fillText(`★ ${targetYear} FORTUNE BOOTH ★`, midX, rY + 188);

    ctx.fillStyle = "#6C5549";
    ctx.font = '700 20px "IBM Plex Mono", "Courier New", monospace';
    ctx.fillText("NEW YEAR'S EVE FIREWORKS FEST", midX, rY + 224);

    drawDashedRule(rY + 248);

    // Receipt Metadata
    let y = rY + 292;
    drawRow("DATE", meta.dateStr, y); y += 36;
    drawRow("TIME", meta.timeStr, y); y += 36;
    drawRow("ORDER #", meta.orderNum, y); y += 36;
    drawRow("GUEST", meta.guest, y); y += 26;

    drawDoubleRule(y);
    y += 46;

    // Wholesome Itemized Blessings
    drawRow("1x GOLDEN FORTUNE COOKIE", "FREE", y); y += 36;
    drawRow(`1x GOOD LUCK FOR ${targetYear}`, "100%", y); y += 36;
    drawRow("1x POSITIVE VIBES ONLY", "100%", y); y += 28;

    drawDashedRule(y);
    y += 50;

    // Fortune Block
    ctx.textAlign = "center";
    ctx.fillStyle = "#2B2D5C";
    ctx.font = '700 20px "Silkscreen", "Courier New", monospace';
    ctx.fillText(`[ ${entry.category.toUpperCase()} ]`, midX, y);
    y += 52;

    ctx.fillStyle = "#9A252C";
    const wishFontSize = entry.wish.length > 26 ? 36 : 48;
    ctx.font = `700 ${wishFontSize}px "Pixelify Sans", "Courier New", monospace`;
    const wishLines = wrapLines(ctx, entry.wish.toUpperCase(), rightX - leftX);
    wishLines.slice(0, 2).forEach((ln) => {
      ctx.fillText(ln, midX, y);
      y += wishFontSize + 4;
    });

    y += 10;
    ctx.fillStyle = "#2D1D18";
    const quoteText = `"${entry.text}"`;
    let quoteSize = 28;
    ctx.font = `500 ${quoteSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    let quoteLines = wrapLines(ctx, quoteText, rightX - leftX - 10);
    if (quoteLines.length > 4) {
      quoteSize = 24;
      ctx.font = `500 ${quoteSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      quoteLines = wrapLines(ctx, quoteText, rightX - leftX - 10);
    }
    quoteLines.slice(0, 5).forEach((ln) => {
      ctx.fillText(ln, midX, y);
      y += quoteSize + 10;
    });

    y += 14;
    drawDashedRule(y);
    y += 44;

    // Lucky Metadata
    drawRow(`WORD OF ${targetYear}`, entry.word.toUpperCase(), y); y += 38;
    // Lucky Color with crisp color square swatch
    ctx.font = '600 22px "IBM Plex Mono", "Courier New", monospace';
    ctx.textAlign = "left";
    ctx.fillStyle = "#6C5549";
    ctx.fillText("LUCKY COLOR", leftX, y);
    const colLabel = entry.color.name.toUpperCase();
    ctx.textAlign = "right";
    ctx.fillStyle = "#231916";
    ctx.fillText(colLabel, rightX, y);
    const colW = ctx.measureText(colLabel).width;
    ctx.fillStyle = entry.color.hex;
    ctx.fillRect(Math.round(rightX - colW - 30), y - 18, 20, 20);
    ctx.strokeStyle = "#231916";
    ctx.lineWidth = 3;
    ctx.strokeRect(Math.round(rightX - colW - 30), y - 18, 20, 20);
    y += 38;

    drawRow("LUCKY NOS", entry.numbers.join("·"), y, false, "#9A252C");
    y += 28;

    drawDoubleRule(y);
    y += 46;

    // Totals
    drawRow("TOTAL GOOD LUCK", "PRICELESS", y, true, "#9A252C"); y += 38;
    drawRow("BAD VIBES", "$0.00", y, false, "#231916");

    // Crisp Pixel Barcode
    const bars = buildBarcodePattern(meta.serial);
    const bcY = rY + rH - 186;
    const bcW = 460;
    const barUnit = bcW / bars.length;
    const bcStartX = midX - bcW / 2;
    ctx.fillStyle = "#231916";
    bars.forEach((b, idx) => {
      if (b) {
        ctx.fillRect(Math.round(bcStartX + idx * barUnit), bcY, Math.ceil(barUnit), 72);
      }
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "#6C5549";
    ctx.font = '600 19px "IBM Plex Mono", "Courier New", monospace';
    ctx.fillText(meta.serial, midX, bcY + 98);

    ctx.fillStyle = "#231916";
    ctx.font = '700 20px "IBM Plex Mono", "Courier New", monospace';
    ctx.fillText(`* KEEP THIS ${targetYear} RECEIPT FOR GOOD LUCK *`, midX, bcY + 132);

    return canvas;
  }

  let receiptFileCache = null;

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(",");
    const mimeMatch = /:([^;]+);/.exec(parts[0] || "");
    const mime = mimeMatch ? mimeMatch[1] : "image/png";
    const binary = atob(parts[1] || "");
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  function getReceiptCacheKey(entry) {
    return `${entry.id}|${sanitizeName(state.name)}`;
  }

  function buildReceiptFileSync(entry) {
    if (!entry) return null;
    const key = getReceiptCacheKey(entry);
    if (receiptFileCache && receiptFileCache.key === key) {
      return receiptFileCache;
    }
    const canvas = renderReceiptCanvas(entry);
    const dataUrl = canvas.toDataURL("image/png");
    const blob = dataUrlToBlob(dataUrl);
    const filename = getReceiptFilename(entry);
    const file = typeof File !== "undefined" ? new File([blob], filename, { type: "image/png" }) : null;
    receiptFileCache = { key, blob, file, dataUrl, filename };
    return receiptFileCache;
  }

  function prepareReceiptFile(entry) {
    if (!entry) return;
    const key = getReceiptCacheKey(entry);
    if (receiptFileCache && receiptFileCache.key === key) return;
    window.setTimeout(() => {
      try {
        buildReceiptFileSync(entry);
      } catch (_) {
        // Ignore pre-render errors; share/download will retry directly
      }
    }, 80);
  }

  function getReceiptFilename(entry) {
    const slug = entry.wish.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `fortune-receipt-${targetYear}-${slug || "luck"}.png`;
  }

  function downloadReceiptPng(entry) {
    if (!entry) return;
    const cached = buildReceiptFileSync(entry);
    if (!cached) return;
    const link = document.createElement("a");
    link.download = cached.filename;
    link.href = cached.dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("RECEIPT PNG SAVED!");
  }

  async function shareReceipt(entry, openModalOnFallback = false) {
    if (!entry) return;

    // Build or reuse the PNG File SYNCHRONOUSLY so iOS Safari / Android Chrome keep the user gesture token!
    let cached = null;
    try {
      cached = buildReceiptFileSync(entry);
    } catch (_) {
      cached = null;
    }

    if (cached && cached.file && navigator.share && navigator.canShare) {
      try {
        if (navigator.canShare({ files: [cached.file] })) {
          // Send files-only first so Messenger / Instagram / WhatsApp don't drop the image for plain text!
          await navigator.share({ files: [cached.file] });
          showToast("RECEIPT IMAGE SHARED!");
          return;
        }
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    // Fallback when browser/WebView (e.g. Messenger in-app browser or desktop) does not allow file sharing:
    // Save the actual PNG image instead of silently copying only text!
    if (cached) {
      if (openModalOnFallback && receiptModal.hidden) {
        openReceiptModal(entry);
      }
      downloadReceiptPng(entry);
      showToast("PNG SAVED! SHARE IMAGE FROM GALLERY");
      return;
    }

    if (openModalOnFallback && receiptModal.hidden) {
      openReceiptModal(entry);
    }
    copyReceiptText(entry);
  }

  /* ---------------- Collection Drawer ---------------- */

  function updateCollectionUI() {
    const count = state.history.length;
    collectionCount.textContent = String(count);
    collectionProgress.textContent = `${count} of ${TOTAL} unlocked`;
    progressFill.style.width = `${Math.min(100, (count / TOTAL) * 100)}%`;
    deckStatus.textContent = count === TOTAL
      ? `ALL ${TOTAL} WISHES UNLOCKED!`
      : `${count} / ${TOTAL} UNIQUE WISHES DISCOVERED`;

    clearHistoryBtn.hidden = count === 0;
    collectionList.innerHTML = "";

    if (count === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `
        <div class="empty-state__icon" aria-hidden="true">★</div>
        <p>Crack open your first golden pixel cookie to start collecting ${targetYear} wishes!</p>
      `;
      collectionList.appendChild(empty);
      return;
    }

    state.history.forEach((item) => {
      const card = document.createElement("div");
      card.className = "saved-card";

      const top = document.createElement("div");
      top.className = "saved-card__top";
      const cat = document.createElement("span");
      cat.className = "saved-card__cat";
      cat.textContent = item.category.toUpperCase();
      const word = document.createElement("span");
      word.className = "saved-card__word";
      word.textContent = item.word.toUpperCase();
      top.append(cat, word);

      const wish = document.createElement("h3");
      wish.className = "saved-card__wish";
      wish.textContent = item.wish;

      const text = document.createElement("p");
      text.className = "saved-card__text";
      text.textContent = item.text;

      const actions = document.createElement("div");
      actions.className = "saved-card__actions";
      const nums = document.createElement("span");
      nums.className = "saved-card__nums";
      nums.textContent = item.numbers.join("·");

      const btns = document.createElement("div");
      btns.className = "saved-card__btns";

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "mini-btn";
      viewBtn.textContent = "VIEW";
      viewBtn.addEventListener("click", () => {
        setView("booth");
        renderFortune(item);
        setStage("revealed");
        closeDrawer();
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "mini-btn";
      saveBtn.textContent = "RECEIPT";
      saveBtn.addEventListener("click", () => {
        closeDrawer();
        openReceiptModal(item);
      });

      btns.append(viewBtn, saveBtn);
      actions.append(nums, btns);
      card.append(top, wish, text, actions);
      collectionList.appendChild(card);
    });
  }

  function openDrawer() {
    updateCollectionUI();
    drawerBackdrop.hidden = false;
    collectionDrawer.hidden = false;
    collectionToggle.setAttribute("aria-expanded", "true");
    closeDrawerBtn.focus({ preventScroll: true });
  }

  function closeDrawer() {
    drawerBackdrop.hidden = true;
    collectionDrawer.hidden = true;
    collectionToggle.setAttribute("aria-expanded", "false");
    resetClearConfirm();
  }

  function resetClearConfirm() {
    window.clearTimeout(confirmResetTimer);
    clearHistoryBtn.classList.remove("is-confirming");
    clearHistoryBtn.textContent = "Reset collection";
  }

  function handleClearHistory() {
    if (!clearHistoryBtn.classList.contains("is-confirming")) {
      clearHistoryBtn.classList.add("is-confirming");
      clearHistoryBtn.textContent = "Click again to confirm";
      confirmResetTimer = window.setTimeout(resetClearConfirm, 3800);
      return;
    }
    state.history = [];
    state.deck = shuffle(Array.from({ length: TOTAL }, (_, i) => i));
    lastFortuneIndex = null;
    saveState();
    resetClearConfirm();
    updateCollectionUI();
    if (mainStage.dataset.view === "fireworks") {
      restartSkyShowcase();
    }
    showToast("COLLECTION RESET");
  }

  /* =====================================================================
     PIXEL NEW YEAR'S EVE HARBOR SKYLINE + REFLECTIONS + GRAND FIREWORKS
     (ZERO SNOW — ALL NEW YEAR CELEBRATION!)
     ===================================================================== */

  const sCtx = sceneCanvas.getContext("2d", { alpha: false });
  const fCtx = fxCanvas.getContext("2d");
  const bgCanvas = document.createElement("canvas");
  const bgCtx = bgCanvas.getContext("2d", { alpha: false });

  let P = 4;
  let gw = 320;
  let gh = 180;
  let waterY = 142;
  let towerClock = { cx: 160, cy: 56, r: 7 };
  let harborLights = [];
  let stars = [];
  let skyLanterns = [];
  let rockets = [];
  let sparks = [];
  let waterGlows = []; // active firework reflections dancing on harbor water
  let skyFlash = { r: 255, g: 210, b: 120, alpha: 0 };
  let nextAutoRocket = 0.35;
  let lastFrame = 0;

  // Vibrant celebratory New Year firework palettes
  const FIREWORK_PALETTES = [
    ["#FFFBD6", "#FDE068", "#EA9B2E"], // Champagne Gold
    ["#FFF0F0", "#FB6A78", "#D62D42"], // Festive Crimson
    ["#FFF4E6", "#FBA450", "#DF5D2A"], // Tangerine Ember
    ["#ECFAFF", "#6ED0FF", "#3484E6"], // Electric Sapphire
    ["#FFF0FA", "#FA93D1", "#CF499D"], // Blossom Rose
    ["#F6EEFF", "#C694FF", "#8752DF"], // Royal Violet
    ["#EEFFF6", "#7AF0B6", "#2EB57B"], // Jade Spark
    ["#FFFFFF", "#FFE8A8", "#F7B752"]  // Classic Silver-Gold Sparkler
  ];

  // Crisp 3x5 pixel digits for illuminated clocktower "2027" marquee!
  const MINI_DIGITS = {
    "0": ["111", "101", "101", "101", "111"],
    "1": ["010", "110", "010", "010", "111"],
    "2": ["111", "001", "111", "100", "111"],
    "3": ["111", "001", "111", "001", "111"],
    "4": ["101", "101", "111", "001", "001"],
    "5": ["111", "100", "111", "001", "111"],
    "6": ["111", "100", "111", "101", "111"],
    "7": ["111", "001", "010", "010", "010"],
    "8": ["111", "101", "111", "101", "111"],
    "9": ["111", "101", "111", "001", "111"]
  };

  function drawMiniYear(ctx, yearStr, cx, y, color) {
    const totalW = yearStr.length * 4 - 1;
    let x = Math.round(cx - totalW / 2);
    ctx.fillStyle = color;
    for (const ch of yearStr) {
      const glyph = MINI_DIGITS[ch];
      if (glyph) {
        for (let r = 0; r < glyph.length; r++) {
          for (let c = 0; c < 3; c++) {
            if (glyph[r][c] === "1") ctx.fillRect(x + c, y + r, 1, 1);
          }
        }
      }
      x += 4;
    }
  }

  function buildStaticSkyline() {
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    P = viewW < 640 ? 3 : 4;
    gw = Math.ceil(viewW / P);
    gh = Math.ceil(viewH / P);
    sceneCanvas.width = gw;
    sceneCanvas.height = gh;
    fxCanvas.width = gw;
    fxCanvas.height = gh;
    bgCanvas.width = gw;
    bgCanvas.height = gh;
    sCtx.imageSmoothingEnabled = false;
    fCtx.imageSmoothingEnabled = false;
    bgCtx.imageSmoothingEnabled = false;

    waterY = Math.floor(gh * 0.8);
    harborLights = [];

    // 1. Celebratory Midnight Violet-Indigo Dithered Sky
    const skyColors = ["#08081A", "#0D0D28", "#141238", "#1D1749", "#281D56", "#37215B"];
    const bandH = waterY / skyColors.length;
    for (let y = 0; y < waterY; y++) {
      const f = y / bandH;
      const idx = Math.min(skyColors.length - 1, Math.floor(f));
      const frac = f - idx;
      for (let x = 0; x < gw; x++) {
        let col = skyColors[idx];
        if (idx < skyColors.length - 1 && frac > 0.78 && (x + y) % 2 === 0) {
          col = skyColors[idx + 1];
        } else if (idx < skyColors.length - 1 && frac > 0.9 && (x % 2 === 0 || y % 2 === 0)) {
          col = skyColors[idx + 1];
        }
        bgCtx.fillStyle = col;
        bgCtx.fillRect(x, y, 1, 1);
      }
    }

    // 2. Warm New Year Moon (upper-left sky)
    const mx = Math.floor(gw * 0.11);
    const my = Math.floor(gh * 0.18);
    const moonR = Math.max(6, Math.min(11, Math.floor(Math.min(gw, gh) * 0.048)));
    const drawPixelCircle = (ctx, cx, cy, r, color) => {
      ctx.fillStyle = color;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + r * 0.35) {
            ctx.fillRect(cx + dx, cy + dy, 1, 1);
          }
        }
      }
    };
    drawPixelCircle(bgCtx, mx, my, moonR + 9, "rgba(255, 224, 148, 0.05)");
    drawPixelCircle(bgCtx, mx, my, moonR + 4, "rgba(255, 228, 158, 0.12)");
    drawPixelCircle(bgCtx, mx, my, moonR + 1, "rgba(255, 236, 180, 0.28)");
    drawPixelCircle(bgCtx, mx, my, moonR, "#FFF2C2");
    drawPixelCircle(bgCtx, mx - Math.floor(moonR * 0.22), my + Math.floor(moonR * 0.12), Math.max(1, Math.floor(moonR * 0.22)), "#EBD392");

    // 3. Distant twilight city hills & horizon silhouette
    for (let x = 0; x < gw; x++) {
      const ridgeH = Math.floor(10 + Math.sin(x * 0.025 + 0.5) * 6 + Math.cos(x * 0.07) * 3);
      bgCtx.fillStyle = "#161333";
      bgCtx.fillRect(x, waterY - ridgeH, 1, ridgeH);
    }

    // 4. Grand New Year Countdown Clocktower (center-right backdrop with glowing 2027 sign!)
    const tx = Math.floor(gw * 0.54);
    const tw = Math.max(26, Math.min(38, Math.floor(gw * 0.115)));
    const towerTop = Math.max(16, Math.floor(waterY * 0.2));
    const towerX = tx - Math.floor(tw / 2);

    // Golden festive spire & beacon
    bgCtx.fillStyle = "#FDE078";
    bgCtx.fillRect(tx, towerTop - 6, 1, 6);
    bgCtx.fillStyle = "#FB6A78";
    bgCtx.fillRect(tx, towerTop - 7, 1, 2);

    const spireBaseY = towerTop + 12;
    for (let sy = towerTop; sy < spireBaseY; sy++) {
      const ratio = (sy - towerTop) / 12;
      const half = Math.max(1, Math.floor(ratio * (tw * 0.56)));
      bgCtx.fillStyle = sy % 3 === 0 ? "#42274C" : "#271B42";
      bgCtx.fillRect(tx - half, sy, half * 2 + 1, 1);
      if (half > 2) {
        bgCtx.fillStyle = "#F5C75E";
        bgCtx.fillRect(tx - half, sy, 1, 1);
        bgCtx.fillRect(tx + half, sy, 1, 1);
      }
    }

    // Gilded cornice trim
    bgCtx.fillStyle = "#F5C75E";
    bgCtx.fillRect(towerX - 2, spireBaseY, tw + 4, 2);

    // Tower shaft
    bgCtx.fillStyle = "#1F1A3B";
    bgCtx.fillRect(towerX, spireBaseY + 2, tw, waterY - spireBaseY);
    bgCtx.fillStyle = "#15112C";
    bgCtx.fillRect(towerX + tw - 5, spireBaseY + 2, 5, waterY - spireBaseY);

    // Glowing Clock Dial
    const cR = Math.max(6, Math.floor(tw * 0.32));
    const cX = tx;
    const cY = spireBaseY + 14;
    towerClock = { cx: cX, cy: cY, r: cR };
    drawPixelCircle(bgCtx, cX, cY, cR + 2, "#6E2334");
    drawPixelCircle(bgCtx, cX, cY, cR + 1, "#F5C75E");
    drawPixelCircle(bgCtx, cX, cY, cR, "#FFF4CE");
    bgCtx.fillStyle = "#4A2218";
    bgCtx.fillRect(cX, cY - cR + 1, 1, 2);
    bgCtx.fillRect(cX, cY + cR - 2, 1, 2);
    bgCtx.fillRect(cX - cR + 1, cY, 2, 1);
    bgCtx.fillRect(cX + cR - 2, cY, 2, 1);

    // Glowing Crimson & Gold "2027" Marquee Band on tower!
    const marqY = cY + cR + 4;
    bgCtx.fillStyle = "#7C1C2D";
    bgCtx.fillRect(towerX + 2, marqY, tw - 4, 9);
    bgCtx.fillStyle = "#F5C75E";
    bgCtx.fillRect(towerX + 2, marqY, tw - 4, 1);
    bgCtx.fillRect(towerX + 2, marqY + 8, tw - 4, 1);
    drawMiniYear(bgCtx, String(targetYear), cX, marqY + 2, "#FFF5C8");
    harborLights.push({ x: cX, color: "#FDE078", width: 8 });

    // 5. New Year Festival City Skyline & Hanging Red-Gold Lantern Pavilions (ZERO snow!)
    const drawBuilding = (bx, bw, bh, style, seed) => {
      const by = waterY - bh;
      const bodyCol = style === 0 ? "#191534" : style === 1 ? "#211A3F" : "#261A3A";
      bgCtx.fillStyle = bodyCol;
      bgCtx.fillRect(bx, by, bw, bh);
      // Right shadow edge
      bgCtx.fillStyle = "rgba(6, 5, 16, 0.42)";
      bgCtx.fillRect(bx + bw - 3, by, 3, bh);

      // Festive gold or crimson roof accent (pagoda eaves or skyline penthouse)
      if (style === 2) {
        // Tiered festival pavilion roof with upturned golden eaves!
        bgCtx.fillStyle = "#7D1E2E";
        bgCtx.fillRect(bx - 2, by - 3, bw + 4, 3);
        bgCtx.fillStyle = "#F5C75E";
        bgCtx.fillRect(bx - 3, by - 4, bw + 6, 1);
        bgCtx.fillRect(bx - 3, by - 5, 2, 1);
        bgCtx.fillRect(bx + bw + 1, by - 5, 2, 1);
        // Hanging red-gold festival lanterns under eaves!
        bgCtx.fillStyle = "#FB5A5E";
        bgCtx.fillRect(bx - 1, by + 1, 2, 3);
        bgCtx.fillRect(bx + bw - 1, by + 1, 2, 3);
        bgCtx.fillStyle = "#FDE078";
        bgCtx.fillRect(bx - 1, by + 2, 1, 1);
        bgCtx.fillRect(bx + bw - 1, by + 2, 1, 1);
        harborLights.push({ x: bx, color: "#FB5A5E", width: 3 });
        harborLights.push({ x: bx + bw, color: "#FB5A5E", width: 3 });
      } else {
        // Illuminated city roofline & rooftop celebration antenna
        bgCtx.fillStyle = style === 0 ? "#E4AE48" : "#C94A5A";
        bgCtx.fillRect(bx, by, bw, 1);
        if (seed % 2 === 0) {
          bgCtx.fillStyle = "#483C6E";
          bgCtx.fillRect(bx + Math.floor(bw / 2), by - 5, 1, 5);
          bgCtx.fillStyle = "#FB6A78";
          bgCtx.fillRect(bx + Math.floor(bw / 2), by - 6, 1, 1);
        }
      }

      // Warm lit New Year party windows
      const cols = Math.max(1, Math.floor((bw - 5) / 5));
      const rows = Math.max(2, Math.floor((bh - 7) / 6));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hash = (seed * 13 + r * 7 + c * 11) % 7;
          if (hash === 0 || hash === 3) continue;
          const wx = bx + 3 + c * 5;
          const wy = by + 4 + r * 6;
          if (wy + 3 >= waterY - 2) continue;
          bgCtx.fillStyle = hash === 5 ? "#FB9B46" : hash === 6 ? "#FCEAA6" : "#F5C75E";
          bgCtx.fillRect(wx, wy, 2, 3);
        }
      }
      harborLights.push({ x: bx + Math.floor(bw / 2), color: "#F5C75E", width: Math.max(3, Math.floor(bw / 4)) });
    };

    const skyline = [
      { x: -2, w: 24, h: 36, s: 0 },
      { x: 20, w: 26, h: 24, s: 2 },
      { x: 45, w: 22, h: 46, s: 1 },
      { x: 66, w: 28, h: 30, s: 0 },
      { x: 92, w: 24, h: 22, s: 2 },
      { x: 115, w: 24, h: 38, s: 1 },
      { x: 196, w: 26, h: 42, s: 0 },
      { x: 221, w: 26, h: 24, s: 2 },
      { x: 246, w: 24, h: 48, s: 1 },
      { x: 269, w: 28, h: 32, s: 0 },
      { x: 295, w: 28, h: 24, s: 2 }
    ];

    const scaleX = gw / 320;
    skyline.forEach((b, idx) => {
      const bx = Math.floor(b.x * scaleX);
      const bw = Math.max(16, Math.floor(b.w * Math.min(scaleX, 1.32)));
      if (Math.abs(bx + bw / 2 - tx) < tw * 0.55) return;
      drawBuilding(bx, bw, b.h, b.s, idx + 2);
    });

    // 6. Waterfront Festival Embankment + Glowing Red-Gold Promenade Lanterns
    bgCtx.fillStyle = "#2E2044";
    bgCtx.fillRect(0, waterY - 2, gw, 3);
    bgCtx.fillStyle = "#E8B44D";
    bgCtx.fillRect(0, waterY - 2, gw, 1);

    const lanternStep = Math.max(18, Math.floor(gw * 0.085));
    for (let lx = 10; lx < gw - 8; lx += lanternStep) {
      // Dark lantern post
      bgCtx.fillStyle = "#120D22";
      bgCtx.fillRect(lx, waterY - 8, 1, 7);
      // Glowing crimson & gold festival lantern globe
      bgCtx.fillStyle = "#E5464E";
      bgCtx.fillRect(lx - 1, waterY - 10, 3, 3);
      bgCtx.fillStyle = "#FFE694";
      bgCtx.fillRect(lx, waterY - 9, 1, 1);
      harborLights.push({ x: lx, color: "#FB7B6B", width: 3 });

      // Festive draped gold string lights connecting promenade posts
      if (lx + lanternStep < gw - 8) {
        for (let i = 2; i < lanternStep - 2; i += 3) {
          const sag = Math.round(Math.sin((i / lanternStep) * Math.PI) * 3);
          bgCtx.fillStyle = i % 6 === 0 ? "#FDE078" : "#FB6A78";
          bgCtx.fillRect(lx + i, waterY - 8 + sag, 1, 1);
        }
      }
    }

    // 7. Midnight Harbor Water Base (Reflections animate on top!)
    const waterBands = ["#121030", "#0E0D28", "#0A0A20", "#070718"];
    const wBandH = Math.max(1, (gh - waterY) / waterBands.length);
    for (let y = waterY + 1; y < gh; y++) {
      const idx = Math.min(waterBands.length - 1, Math.floor((y - waterY) / wBandH));
      bgCtx.fillStyle = waterBands[idx];
      bgCtx.fillRect(0, y, gw, 1);
    }

    // Populate twinkling stars
    stars = [];
    const starCount = Math.max(40, Math.floor(gw * 0.24));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.floor(Math.random() * gw),
        y: Math.floor(Math.random() * (waterY - 26)),
        phase: Math.random() * Math.PI * 2,
        speed: 1.6 + Math.random() * 2.8,
        big: i % 8 === 0
      });
    }

    // Populate floating warm golden New Year sky lanterns (zero snow!)
    skyLanterns = [];
    const lanternCount = REDUCED_MOTION ? 6 : Math.max(10, Math.floor(gw * 0.048));
    for (let i = 0; i < lanternCount; i++) {
      skyLanterns.push({
        x: Math.random() * gw,
        y: Math.random() * (waterY - 12),
        vy: -(2.2 + Math.random() * 3.4),
        vx: -1.1 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        big: i % 3 === 0
      });
    }
  }

  /* ---------------- Grand Dual-Layer Pixel Fireworks Engine ---------------- */

  const FIREWORK_THEMES = {
    mix: {
      label: "Mix",
      types: ["chrysanthemum", "willow", "diamond", "crossette", "ring", "heart", "clover", "star", "sakura"],
      palettes: null,
      tint: null,
      cadence: [0.6, 0.85]
    },
    normal: {
      label: "Normal",
      types: ["chrysanthemum", "willow", "diamond", "crossette", "ring"],
      palettes: null,
      tint: null,
      cadence: [0.6, 0.85]
    },
    heart: {
      label: "Heart",
      types: ["heart"],
      palettes: [
        ["#FFF0F5", "#FB6A78", "#D62D42"],
        ["#FFF4FB", "#F990BA", "#C94B8B"],
        ["#FFF8E6", "#FDA4AF", "#E11D48"]
      ],
      tint: "rgba(182, 36, 78, 0.14)",
      cadence: [0.58, 0.72]
    },
    clover: {
      label: "Lucky",
      types: ["clover"],
      palettes: [
        ["#EEFFF3", "#53D47D", "#258C4D"],
        ["#FFFCE0", "#86EFAC", "#22C55E"],
        ["#FFF8C6", "#4ADE80", "#16A34A"]
      ],
      tint: "rgba(22, 118, 68, 0.14)",
      cadence: [0.62, 0.76]
    },
    star: {
      label: "Star",
      types: ["star"],
      palettes: [
        ["#FFFFFF", "#FDE047", "#EAB308"],
        ["#FFFBEB", "#FCD34D", "#F59E0B"],
        ["#FFF9E6", "#FDE68A", "#D97706"]
      ],
      tint: "rgba(168, 118, 22, 0.11)",
      cadence: [0.58, 0.72]
    },
    sakura: {
      label: "Sakura",
      types: ["sakura"],
      palettes: [
        ["#FFFFFF", "#FBCFE8", "#F472B6"],
        ["#FFF1F2", "#F9A8D4", "#EC4899"],
        ["#FDF4FF", "#F0ABFC", "#C084FC"]
      ],
      tint: "rgba(164, 58, 134, 0.14)",
      cadence: [0.58, 0.72]
    },
    grand: {
      label: "Grand",
      types: ["chrysanthemum", "willow", "diamond", "crossette", "heart", "clover", "star", "sakura", "ring"],
      palettes: null,
      tint: "rgba(92, 42, 118, 0.13)",
      cadence: [0.34, 0.42]
    }
  };

  function getActiveFireworkTheme() {
    return FIREWORK_THEMES[state.fireworkTheme] || FIREWORK_THEMES.mix;
  }

  function launchFirework(normX, normTargetY, foreground = false, forcedType = null) {
    let chosenX = normX;
    if (chosenX === undefined) {
      // Frame both left/right open sky flanks AND dramatic high center bursts!
      const roll = Math.random();
      chosenX = roll < 0.37
        ? 0.06 + Math.random() * 0.22
        : roll < 0.74
          ? 0.72 + Math.random() * 0.22
          : 0.28 + Math.random() * 0.44;
    }
    const startX = Math.max(10, Math.min(gw - 10, Math.floor(chosenX * gw)));
    const targetY = Math.max(
      10,
      Math.min(
        Math.floor(waterY * 0.62),
        Math.floor((normTargetY !== undefined ? normTargetY : 0.08 + Math.random() * 0.28) * gh)
      )
    );
    const theme = getActiveFireworkTheme();
    const palettePool = theme.palettes || FIREWORK_PALETTES;
    const palette = palettePool[cryptoRandomInt(palettePool.length)];
    const type = forcedType || theme.types[cryptoRandomInt(theme.types.length)];

    rockets.push({
      x: startX,
      y: waterY - 4,
      targetY,
      vy: -(88 + Math.random() * 36),
      vx: (Math.random() - 0.5) * 14,
      palette,
      type,
      fg: foreground,
      trail: []
    });
  }

  function explodeFirework(r) {
    const [core, mid, outer] = r.palette;
    const rgb = hexToRgb(mid);

    // Illuminate sky + harbor water reflections (subtle cap keeps midnight sky crisp!)
    if (rgb) {
      skyFlash = { r: rgb.r, g: rgb.g, b: rgb.b, alpha: Math.min(0.16, skyFlash.alpha + 0.11) };
      waterGlows.push({
        x: r.x,
        r: rgb.r,
        g: rgb.g,
        b: rgb.b,
        life: 1.5,
        maxLife: 1.5,
        spread: 14 + Math.random() * 10
      });
    }

    if (r.type === "heart") {
      // Adorable pixel Heart firework silhouette!
      const count = 30;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        sparks.push({
          x: r.x,
          y: r.y,
          vx: hx * 2.1,
          vy: hy * 2.1,
          gravity: 14,
          drag: 0.955,
          life: 1.38 + Math.random() * 0.28,
          maxLife: 1.66,
          size: i % 2 === 0 ? 2 : 1,
          colors: r.palette,
          fg: r.fg,
          isCrumb: false,
          split: false,
          trail: []
        });
      }
      return;
    }

    if (r.type === "clover") {
      // Lucky 4-leaf clover silhouette: 4 lush diagonal lobes + curved downward stem
      const lobeCenters = [
        [-13, -13],
        [13, -13],
        [-13, 13],
        [13, 13]
      ];
      lobeCenters.forEach(([cx, cy]) => {
        for (let i = 0; i < 9; i++) {
          const a = (Math.PI * 2 * i) / 9;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: cx + Math.cos(a) * 11,
            vy: cy + Math.sin(a) * 11,
            gravity: 12,
            drag: 0.954,
            life: 1.42 + Math.random() * 0.25,
            maxLife: 1.67,
            size: i % 2 === 0 ? 2 : 1,
            colors: ["#EEFFF3", "#53D47D", "#258C4D"],
            fg: r.fg,
            isCrumb: false,
            split: false,
            trail: []
          });
        }
      });
      for (let i = 0; i < 6; i++) {
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.pow(i, 1.35) * 1.15,
          vy: 14 + i * 3.8,
          gravity: 12,
          drag: 0.956,
          life: 1.45,
          maxLife: 1.45,
          size: 2,
          colors: ["#FFFCE0", "#86EFAC", "#299B56"],
          fg: r.fg,
          isCrumb: false,
          split: false,
          trail: []
        });
      }
      return;
    }

    if (r.type === "star") {
      // Radiant 5-pointed golden pixel star
      const verts = [];
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * i) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? 38 : 16;
        verts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
      }
      for (let i = 0; i < 10; i++) {
        const [x1, y1] = verts[i];
        const [x2, y2] = verts[(i + 1) % 10];
        for (let s = 0; s < 4; s++) {
          const frac = s / 4;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: x1 + (x2 - x1) * frac,
            vy: y1 + (y2 - y1) * frac,
            gravity: 13,
            drag: 0.955,
            life: 1.4 + Math.random() * 0.25,
            maxLife: 1.65,
            size: s === 0 ? 2 : 1,
            colors: ["#FFFFFF", "#FDE047", "#EAB308"],
            fg: r.fg,
            isCrumb: false,
            split: false,
            trail: []
          });
        }
      }
      return;
    }

    if (r.type === "sakura") {
      // Soft 5-petal blossom silhouette + warm gold pistil ring
      const count = 40;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count - Math.PI / 2;
        const rad = 16 + 21 * Math.pow(Math.abs(Math.cos(2.5 * a)), 1.25);
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(a) * rad,
          vy: Math.sin(a) * rad,
          gravity: 14,
          drag: 0.955,
          life: 1.42 + Math.random() * 0.24,
          maxLife: 1.66,
          size: i % 2 === 0 ? 2 : 1,
          colors: r.palette,
          fg: r.fg,
          isCrumb: false,
          split: false,
          trail: []
        });
      }
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * 2 * i) / 10;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(a) * 8,
          vy: Math.sin(a) * 8,
          gravity: 10,
          drag: 0.955,
          life: 1.05,
          maxLife: 1.05,
          size: 1,
          colors: ["#FFFFFF", "#FDE28A", "#F59E0B"],
          fg: r.fg,
          isCrumb: false,
          split: false,
          trail: []
        });
      }
      return;
    }

    const count = r.type === "willow" ? 42 : r.type === "diamond" ? 36 : r.type === "crossette" ? 12 : 40;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      let speed = 38 + Math.random() * 18;
      let gravity = 24;
      let life = 1.25 + Math.random() * 0.45;
      let drag = 0.962;
      let split = false;

      if (r.type === "diamond") {
        const spike = i % 2 === 0 ? 1.48 : 0.7;
        speed = 38 * spike + (Math.random() - 0.5) * 5;
        gravity = 15;
      } else if (r.type === "willow") {
        speed = 24 + Math.random() * 28;
        gravity = 36;
        drag = 0.946;
        life = 1.7 + Math.random() * 0.45;
      } else if (r.type === "ring") {
        speed = 42 + (Math.random() - 0.5) * 4;
        gravity = 16;
      } else if (r.type === "crossette") {
        speed = 44 + Math.random() * 8;
        gravity = 18;
        life = 0.62;
        split = true;
      }

      sparks.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity,
        drag,
        life,
        maxLife: life,
        size: i % 3 === 0 || r.type === "crossette" ? 2 : 1,
        colors: r.type === "willow" ? ["#FFFAD6", "#FDE072", "#DF962D"] : [core, mid, outer],
        fg: r.fg,
        isCrumb: false,
        split,
        trail: []
      });
    }

    // Luminous inner starburst core ring
    const innerN = 16;
    for (let i = 0; i < innerN; i++) {
      const a = (Math.PI * 2 * i) / innerN;
      sparks.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(a) * 19,
        vy: Math.sin(a) * 19,
        gravity: 12,
        drag: 0.952,
        life: 0.72,
        maxLife: 0.72,
        size: 2,
        colors: ["#FFFFFF", core, mid],
        fg: r.fg,
        isCrumb: false,
        split: false,
        trail: []
      });
    }
  }

  function spawnSubBurst(parent) {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + 0.25;
      sparks.push({
        x: parent.x,
        y: parent.y,
        vx: Math.cos(a) * 20,
        vy: Math.sin(a) * 20,
        gravity: 22,
        drag: 0.94,
        life: 0.68,
        maxLife: 0.68,
        size: 1,
        colors: ["#FFFFFF", parent.colors[0], parent.colors[1]],
        fg: parent.fg,
        isCrumb: false,
        split: false,
        trail: []
      });
    }
  }

  function launchGrandSalvo(count) {
    // Frame bursts in the open sky margins and upper sky behind the cards so every bloom shines without occluding text
    const spots = [0.09, 0.21, 0.79, 0.91, 0.14, 0.86];
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        const baseX = spots[i % spots.length] + (Math.random() - 0.5) * 0.06;
        const clampedX = Math.max(0.06, Math.min(0.94, baseX));
        const yTarget = 0.12 + Math.random() * 0.28;
        launchFirework(clampedX, yTarget, false);
      }, i * 135);
    }
  }

  function spawnPixelCrumbs(clientX, clientY, customColors) {
    const gx = clientX / P;
    const gy = clientY / P;
    const crumbColors = customColors && customColors.length
      ? customColors
      : ["#FFF6CC", "#FBD974", "#F0B342", "#FB6A78", "#6ED0FF", "#FDE078"];

    for (let i = 0; i < 48; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 18 + Math.random() * 52;
      const col = crumbColors[cryptoRandomInt(crumbColors.length)];
      sparks.push({
        x: gx,
        y: gy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        gravity: 56,
        drag: 0.985,
        life: 0.9 + Math.random() * 0.55,
        maxLife: 1.45,
        size: Math.random() < 0.5 ? 2 : 1,
        colors: [col, col, col],
        fg: true,
        isCrumb: true,
        split: false,
        trail: []
      });
    }
  }

  function renderFrame(ts) {
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastFrame) / 1000));
    lastFrame = ts;
    const t = ts / 1000;

    // 1. Draw static midnight skyline & harbor base
    sCtx.drawImage(bgCanvas, 0, 0);
    fCtx.clearRect(0, 0, gw, gh);

    // 1b. Subtle ambient sky atmosphere wash matching selected firework theme
    const activeFwTheme = getActiveFireworkTheme();
    if (activeFwTheme.tint) {
      sCtx.fillStyle = activeFwTheme.tint;
      sCtx.fillRect(0, 0, gw, waterY);
    }

    // 2. Subtle sweeping New Year rooftop searchlight beams
    if (!REDUCED_MOTION) {
      const drawBeam = (originX, angle, col) => {
        sCtx.fillStyle = col;
        for (let step = 0; step < waterY - 12; step += 2) {
          const y = waterY - 10 - step;
          const x = Math.round(originX + Math.sin(angle) * step);
          const w = Math.max(1, Math.floor(1 + step * 0.09));
          sCtx.fillRect(x - Math.floor(w / 2), y, w, 2);
        }
      };
      drawBeam(Math.floor(gw * 0.24), Math.sin(t * 0.55) * 0.45, "rgba(253, 224, 120, 0.045)");
      drawBeam(Math.floor(gw * 0.78), Math.cos(t * 0.48) * 0.45, "rgba(249, 144, 186, 0.045)");
    }

    // 3. Soft colored sky flash behind skyline during big firework bursts
    if (skyFlash.alpha > 0.005) {
      sCtx.fillStyle = `rgba(${skyFlash.r}, ${skyFlash.g}, ${skyFlash.b}, ${skyFlash.alpha.toFixed(3)})`;
      sCtx.fillRect(0, 0, gw, waterY);
      skyFlash.alpha *= Math.pow(0.05, dt);
    }

    // 4. Twinkling pixel stars
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const v = Math.sin(t * st.speed + st.phase);
      if (v > -0.2) {
        sCtx.fillStyle = v > 0.52 ? "#FFF8DA" : "rgba(218, 212, 255, 0.7)";
        sCtx.fillRect(st.x, st.y, 1, 1);
        if (st.big && v > 0.7) {
          sCtx.fillStyle = "rgba(255, 240, 180, 0.55)";
          sCtx.fillRect(st.x - 1, st.y, 1, 1);
          sCtx.fillRect(st.x + 1, st.y, 1, 1);
          sCtx.fillRect(st.x, st.y - 1, 1, 1);
          sCtx.fillRect(st.x, st.y + 1, 1, 1);
        }
      }
    }

    // 5. Floating Golden New Year Sky Lanterns rising gently (zero snow!)
    for (let i = 0; i < skyLanterns.length; i++) {
      const ln = skyLanterns[i];
      if (!REDUCED_MOTION) {
        ln.y += ln.vy * dt;
        ln.x += (ln.vx + Math.sin(t * 0.8 + ln.phase) * 1.4) * dt;
        if (ln.y < -4) {
          ln.y = waterY - 12;
          ln.x = Math.random() * gw;
        }
        if (ln.x < -3) ln.x = gw + 2;
        if (ln.x > gw + 3) ln.x = -2;
      }
      const lx = Math.round(ln.x);
      const ly = Math.round(ln.y);
      sCtx.fillStyle = "rgba(251, 155, 70, 0.25)";
      sCtx.fillRect(lx - 1, ly - 1, ln.big ? 4 : 3, ln.big ? 4 : 3);
      sCtx.fillStyle = "#FA9642";
      sCtx.fillRect(lx, ly, ln.big ? 2 : 1, ln.big ? 2 : 2);
      sCtx.fillStyle = "#FFF4BE";
      sCtx.fillRect(lx, ly + (ln.big ? 1 : 0), 1, 1);
    }

    // 6. Live Clocktower Hands
    const now = new Date();
    const minAngle = ((now.getMinutes() + now.getSeconds() / 60) / 60) * Math.PI * 2 - Math.PI / 2;
    const hrAngle = (((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const drawHand = (ang, len, col) => {
      sCtx.fillStyle = col;
      for (let step = 0; step <= len; step++) {
        sCtx.fillRect(Math.round(towerClock.cx + Math.cos(ang) * step), Math.round(towerClock.cy + Math.sin(ang) * step), 1, 1);
      }
    };
    const rFace = towerClock.r || 6;
    drawHand(hrAngle, Math.max(2, rFace - 3), "#381B14");
    drawHand(minAngle, Math.max(3, rFace - 1), "#B82934");

    // 7. Shimmering Harbor Water Reflections (City Lights + Live Firework Color Glows!)
    for (let i = 0; i < harborLights.length; i++) {
      const hl = harborLights[i];
      sCtx.fillStyle = hl.color;
      for (let row = 0; row < 5; row++) {
        const y = waterY + 3 + row * 4;
        if (y >= gh) break;
        const drift = Math.round(Math.sin(t * 2.8 + i * 1.3 + row) * 1.6);
        const w = Math.max(1, hl.width - row);
        sCtx.globalAlpha = 0.24 - row * 0.036;
        sCtx.fillRect(hl.x - Math.floor(w / 2) + drift, y, w, 1);
      }
    }
    sCtx.globalAlpha = 1;

    // Live firework reflections dancing across the harbor water!
    for (let i = waterGlows.length - 1; i >= 0; i--) {
      const wg = waterGlows[i];
      wg.life -= dt;
      if (wg.life <= 0) {
        waterGlows.splice(i, 1);
        continue;
      }
      const ratio = wg.life / wg.maxLife;
      for (let row = 0; row < 7; row++) {
        const y = waterY + 2 + row * 3;
        if (y >= gh) break;
        const shimmer = Math.round(Math.sin(t * 7 + row * 1.7 + i) * 3);
        const barW = Math.max(3, Math.round((wg.spread - row * 1.4) * (0.55 + ratio * 0.6)));
        const a = Math.max(0.04, ratio * (0.42 - row * 0.045));
        sCtx.fillStyle = `rgba(${wg.r}, ${wg.g}, ${wg.b}, ${a.toFixed(2)})`;
        sCtx.fillRect(Math.round(wg.x - barW / 2 + shimmer), y, barW, 2);
      }
    }

    // 8. Lively New Year's Eve Auto-Firework Rhythm!
    if (!REDUCED_MOTION) {
      nextAutoRocket -= dt;
      if (nextAutoRocket <= 0) {
        const roll = Math.random();
        const theme = getActiveFireworkTheme();
        const isGrand = state.fireworkTheme === "grand";
        const isShowcase = mainStage.dataset.view === "fireworks";
        if (roll < (isGrand ? 0.55 : 0.34)) {
          // Paired left + right festive framing rockets!
          launchFirework(0.08 + Math.random() * 0.16, 0.12 + Math.random() * 0.24, false);
          window.setTimeout(() => {
            launchFirework(0.76 + Math.random() * 0.16, 0.12 + Math.random() * 0.24, false);
          }, isGrand ? 130 : 180);
          if (isShowcase && isGrand) {
            window.setTimeout(() => {
              launchFirework(0.36 + Math.random() * 0.28, 0.12 + Math.random() * 0.2, false);
            }, 260);
          }
        } else if (roll < 0.52) {
          // Crisp margin burst on left or right flank
          const sideX = Math.random() < 0.5 ? 0.07 + Math.random() * 0.16 : 0.77 + Math.random() * 0.16;
          launchFirework(sideX, 0.12 + Math.random() * 0.24, false);
        } else {
          launchFirework();
        }
        nextAutoRocket = theme.cadence[0] + Math.random() * theme.cadence[1];
      }
    }

    // 9. Update & Draw Rising Firework Rockets (on scene or foreground fx canvas)
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      const ctx = r.fg ? fCtx : sCtx;
      r.trail.push({ x: Math.round(r.x), y: Math.round(r.y) });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy *= Math.pow(0.84, dt);

      r.trail.forEach((pt, idx) => {
        const a = (idx + 1) / (r.trail.length + 1);
        ctx.fillStyle = `rgba(255, 232, 148, ${(a * 0.75).toFixed(2)})`;
        ctx.fillRect(pt.x, pt.y, 1, 1);
      });
      ctx.fillStyle = "#FFFCE2";
      ctx.fillRect(Math.round(r.x), Math.round(r.y), 2, 2);

      if (r.y <= r.targetY || r.vy > -12) {
        explodeFirework(r);
        rockets.splice(i, 1);
      }
    }

    // 10. Update & Draw Firework Sparks & Foreground Cookie Crumbs
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      const ctx = sp.fg ? fCtx : sCtx;
      if (!sp.isCrumb) {
        sp.trail.push({ x: Math.round(sp.x), y: Math.round(sp.y) });
        if (sp.trail.length > 5) sp.trail.shift();
      }
      sp.vx *= Math.pow(sp.drag, dt * 60);
      sp.vy *= Math.pow(sp.drag, dt * 60);
      sp.vy += sp.gravity * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;

      if (sp.life <= 0 || sp.y > gh + 4) {
        if (sp.split) spawnSubBurst(sp);
        sparks.splice(i, 1);
        continue;
      }

      const ratio = sp.life / sp.maxLife;
      const col = ratio > 0.68 ? sp.colors[0] : ratio > 0.34 ? sp.colors[1] : sp.colors[2];

      if (!sp.isCrumb) {
        sp.trail.forEach((pt, idx) => {
          const ta = ((idx + 1) / sp.trail.length) * ratio * 0.52;
          ctx.globalAlpha = ta;
          ctx.fillStyle = col;
          ctx.fillRect(pt.x, pt.y, 1, 1);
        });
      }

      // Crisp retro twinkle blink on fading outer embers
      const blink = (!sp.isCrumb && ratio < 0.3 && Math.floor(t * 20 + i) % 2 === 0) ? 0.35 : 1;
      ctx.globalAlpha = Math.max(0.12, Math.min(1, ratio * 1.2 * blink));
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
      ctx.globalAlpha = 1;
    }

    window.requestAnimationFrame(renderFrame);
  }

  /* ---------------- Landing <-> Booth <-> Fireworks Showcase ---------------- */

  let skyTimers = [];
  let skyQueue = [];
  let skyActiveSlots = new Set();
  const DESKTOP_SKY_SLOTS = [
    { x: 14, y: 24 }, { x: 31, y: 19 }, { x: 69, y: 19 }, { x: 86, y: 24 },
    { x: 15, y: 46 }, { x: 32, y: 44 }, { x: 68, y: 44 }, { x: 85, y: 46 }
  ];
  const MOBILE_SKY_SLOTS = [
    { x: 27, y: 21 }, { x: 74, y: 21 },
    { x: 26, y: 43 }, { x: 74, y: 43 },
    { x: 50, y: 56 }
  ];

  function scheduleSkyTimer(fn, ms) {
    const id = window.setTimeout(() => {
      skyTimers = skyTimers.filter((t) => t !== id);
      fn();
    }, ms);
    skyTimers.push(id);
    return id;
  }

  function clearSkyTimers() {
    skyTimers.forEach((id) => window.clearTimeout(id));
    skyTimers = [];
  }

  function updateFireworkThemeUI() {
    const active = FIREWORK_THEMES[state.fireworkTheme] ? state.fireworkTheme : "mix";
    if (fwThemeGroup) {
      fwThemeGroup.querySelectorAll(".fw-chip").forEach((btn) => {
        const match = btn.dataset.fwTheme === active;
        btn.classList.toggle("is-active", match);
        btn.setAttribute("aria-pressed", String(match));
      });
    }
    if (fwWishesToggle && fwWishesLabel) {
      const on = state.floatWishes !== false;
      fwWishesToggle.classList.toggle("is-active", on);
      fwWishesToggle.setAttribute("aria-pressed", String(on));
      fwWishesLabel.textContent = on ? "COOKIES: ON" : "COOKIES: OFF";
    }
    if (fwStatusText) {
      const themeName = (FIREWORK_THEMES[active] || FIREWORK_THEMES.mix).label;
      if (state.floatWishes === false) {
        fwStatusText.textContent = `${themeName} sky · Tap anywhere for fireworks`;
      } else if (state.history.length === 0) {
        fwStatusText.textContent = `${themeName} sky · Draw cookies to float your wishes!`;
      } else {
        fwStatusText.textContent = `${themeName} sky · Showing ${state.history.length} saved wish${state.history.length === 1 ? "" : "es"}`;
      }
    }
  }

  function setFireworkTheme(themeId) {
    if (!FIREWORK_THEMES[themeId]) return;
    state.fireworkTheme = themeId;
    saveState();
    updateFireworkThemeUI();
    playPickSound();
    // Immediately bloom a showcase salvo so the user sees their chosen theme!
    const count = themeId === "grand" ? 7 : 5;
    launchGrandSalvo(count);
    window.setTimeout(() => playFireworkPop(0.28), 220);
  }

  function nextSkyEntry() {
    if (!state.history || state.history.length === 0) return null;
    if (skyQueue.length === 0) {
      skyQueue = shuffle(state.history.slice());
    }
    return skyQueue.shift();
  }

  function spawnSkyCookie() {
    if (mainStage.dataset.view !== "fireworks" || state.floatWishes === false || !skyShowcase) return;
    const isMobile = window.innerWidth < 720;
    const slots = isMobile ? MOBILE_SKY_SLOTS : DESKTOP_SKY_SLOTS;
    const freeIndices = [];
    for (let i = 0; i < slots.length; i++) {
      if (!skyActiveSlots.has(i)) freeIndices.push(i);
    }
    if (freeIndices.length === 0) return;

    const slotIdx = freeIndices[cryptoRandomInt(freeIndices.length)];
    skyActiveSlots.add(slotIdx);
    const slot = slots[slotIdx];
    const jitterX = (Math.random() - 0.5) * (isMobile ? 2 : 5);
    const jitterY = (Math.random() - 0.5) * 6;
    const entry = nextSkyEntry();
    const isPlaceholder = !entry;
    const catMeta = entry
      ? (CATEGORY_META[entry.category] || CATEGORY_META["Joy & Wonder"])
      : CATEGORY_META["Luck & Abundance"];

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sky-cookie";
    btn.style.setProperty("--x", `${slot.x + jitterX}%`);
    btn.style.setProperty("--y", `${slot.y + jitterY}%`);
    btn.style.setProperty("--drift-x", `${(Math.random() - 0.5) * 18}px`);
    btn.style.setProperty("--drift-y", `${-(10 + Math.random() * 14)}px`);
    btn.style.setProperty("--float-dur", `${4.4 + Math.random() * 2.2}s`);
    btn.style.setProperty("--float-delay", `${-Math.random() * 2}s`);
    btn.setAttribute(
      "aria-label",
      entry ? `Open saved fortune: ${entry.wish}` : "Draw your first fortune cookie"
    );

    const shortLabel = entry ? entry.wish.replace(/\s*\(.*?\)\s*$/, "") : "Draw a cookie!";
    btn.innerHTML = `
      <span class="sky-cookie__bob">
        <span class="sky-cookie__aura" aria-hidden="true">
          <span class="sky-cookie__sprite">${matrixToSvg(COOKIE_WHOLE, COOKIE_PALETTE)}</span>
        </span>
        <span class="sky-cookie__badge">
          <span class="sky-cookie__icon" aria-hidden="true">${matrixToSvg(catMeta.icon, ICON_PALETTE)}</span>
          <span class="sky-cookie__title"></span>
        </span>
      </span>
    `;
    btn.querySelector(".sky-cookie__title").textContent = shortLabel;
    skyShowcase.appendChild(btn);

    let removed = false;
    const popAndReplace = (openAfter = false) => {
      if (removed) return;
      removed = true;
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && !REDUCED_MOTION) {
        spawnPixelCrumbs(rect.left + rect.width / 2, rect.top + rect.height / 2,
          openAfter ? undefined : ["#FFF6CC", "#FBD974", "#FDE078"]);
      }
      btn.classList.add("is-popping");
      scheduleSkyTimer(() => {
        btn.remove();
        skyActiveSlots.delete(slotIdx);
        if (openAfter) {
          if (isPlaceholder) {
            enterFortuneBooth();
          } else {
            openReceiptModal(entry);
          }
        }
        if (mainStage.dataset.view === "fireworks" && state.floatWishes !== false) {
          scheduleSkyTimer(spawnSkyCookie, 260 + Math.random() * 520);
        }
      }, 260);
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      playPickSound();
      popAndReplace(true);
    });

    if (!REDUCED_MOTION) {
      const lifeMs = 6400 + Math.random() * 3200;
      scheduleSkyTimer(() => popAndReplace(false), lifeMs);
    }
  }

  function stopSkyShowcase() {
    clearSkyTimers();
    skyActiveSlots.clear();
    if (skyShowcase) skyShowcase.innerHTML = "";
  }

  function restartSkyShowcase() {
    stopSkyShowcase();
    skyQueue = [];
    updateFireworkThemeUI();
    if (mainStage.dataset.view !== "fireworks" || state.floatWishes === false) return;
    const isMobile = window.innerWidth < 720;
    const targetCount = state.history.length === 0
      ? (isMobile ? 2 : 3)
      : Math.min(isMobile ? 3 : 6, state.history.length);
    for (let i = 0; i < targetCount; i++) {
      scheduleSkyTimer(spawnSkyCookie, i * 420);
    }
  }

  function setView(viewName) {
    mainStage.dataset.view = viewName;
    if (headerHomeBtn) headerHomeBtn.hidden = viewName === "landing";
    if (viewName !== "fireworks") {
      stopSkyShowcase();
    }
  }

  function enterFortuneBooth() {
    playPickSound();
    startLofiPlayback(true);
    setView("booth");
    setStage("tray");
    window.requestAnimationFrame(() => centerReelOnIndex(3));
    if (!REDUCED_MOTION) {
      launchGrandSalvo(5);
      window.setTimeout(() => playFireworkPop(0.26), 180);
    }
    window.setTimeout(() => {
      if (sanitizeName(state.name).length === 0 && nameInput) {
        nameInput.focus({ preventScroll: true });
      } else if (randomPickBtn) {
        randomPickBtn.focus({ preventScroll: true });
      }
    }, 80);
  }

  function enterFireworksView() {
    playPickSound();
    startLofiPlayback(true);
    setView("fireworks");
    updateFireworkThemeUI();
    restartSkyShowcase();
    if (!REDUCED_MOTION) {
      launchGrandSalvo(6);
      window.setTimeout(() => playFireworkPop(0.28), 200);
    }
  }

  function returnToLanding() {
    if (stageState === "cracking" || isSpinning) return;
    playPickSound();
    setView("landing");
    window.setTimeout(() => {
      if (enterBoothBtn) enterBoothBtn.focus({ preventScroll: true });
    }, 60);
  }

  /* ---------------- Top-Left Hamburger Options Menu ---------------- */

  function setMenuOpen(open) {
    optionsMenu.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close options menu" : "Open options menu");
  }

  function toggleOptionsMenu() {
    setMenuOpen(optionsMenu.hidden);
  }

  /* ---------------- Wire Events ---------------- */

  function bindEvents() {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleOptionsMenu();
    });
    enterBoothBtn.addEventListener("click", enterFortuneBooth);
    if (enterSkyViewBtn) enterSkyViewBtn.addEventListener("click", enterFireworksView);
    if (headerHomeBtn) headerHomeBtn.addEventListener("click", returnToLanding);
    backHomeBtn.addEventListener("click", returnToLanding);
    if (fwHomeBtn) fwHomeBtn.addEventListener("click", returnToLanding);
    if (fwDrawBtn) fwDrawBtn.addEventListener("click", enterFortuneBooth);
    if (fwWishesToggle) {
      fwWishesToggle.addEventListener("click", () => {
        state.floatWishes = state.floatWishes === false;
        saveState();
        playPickSound();
        restartSkyShowcase();
      });
    }
    if (fwThemeGroup) {
      fwThemeGroup.querySelectorAll(".fw-chip").forEach((btn) => {
        btn.addEventListener("click", () => setFireworkTheme(btn.dataset.fwTheme));
      });
    }
    randomPickBtn.addEventListener("click", startSpinDraw);
    drawAgainBtn.addEventListener("click", backToTray);

    receiptBtn.addEventListener("click", () => openReceiptModal(currentEntry));
    shareBtn.addEventListener("click", () => shareReceipt(currentEntry, true));

    closeReceiptBtn.addEventListener("click", closeReceiptModal);
    receiptBackdrop.addEventListener("click", closeReceiptModal);
    downloadReceiptBtn.addEventListener("click", () => downloadReceiptPng(receiptEntry || currentEntry));
    shareReceiptBtn.addEventListener("click", () => shareReceipt(receiptEntry || currentEntry, false));
    copyReceiptBtn.addEventListener("click", () => copyReceiptText(receiptEntry || currentEntry));

    // Unlock max-volume audio instantaneously on the very first touch, click, scroll, or key anywhere on the page
    const unlockAutoplay = (e) => {
      if (ytUserPaused) return;
      if (e.target && e.target.closest && e.target.closest("#musicToggle, #lofiPlayBtn, .lofi-bar__link")) return;
      if (!ytPlaying || ytMuted) {
        startLofiPlayback(true);
      }
    };
    ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach((evt) => {
      document.addEventListener(evt, unlockAutoplay, { capture: true, passive: true });
    });

    // Click anywhere on open sky to launch a crisp pixel firework right there!
    document.addEventListener("click", (e) => {
      if (!optionsMenu.hidden && !menuWrap.contains(e.target)) {
        setMenuOpen(false);
      }

      if (!ytUserPaused && (!ytPlaying || ytMuted) && !e.target.closest("#musicToggle, #lofiPlayBtn, .lofi-bar__link")) {
        startLofiPlayback(true);
      }

      if (e.target.closest("button, input, a, aside, .menu-wrap, .options-menu, .festive-panel, .airmail-card, .hero-sign-wrap, .fireworks-dock, .sky-cookie, .receipt-modal, .lofi-bar")) return;
      const nx = e.clientX / window.innerWidth;
      const ny = Math.min(0.58, Math.max(0.08, e.clientY / window.innerHeight));
      launchFirework(nx, ny, false);
      playFireworkPop(0.28);
    });

    musicToggle.addEventListener("click", toggleLofiMusic);
    lofiPlayBtn.addEventListener("click", toggleLofiMusic);

    const handleNameChange = (e) => {
      state.name = sanitizeName(e.target.value);
      syncNameInputs(e.target.value);
      saveState();
      updateNameGateUI();
      if (currentEntry) updateSlipName();
      if (!receiptModal.hidden && receiptEntry) populateReceiptModal(receiptEntry);
    };
    nameInput.addEventListener("input", handleNameChange);
    nameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        startSpinDraw();
      }
    });
    nameInputReveal.addEventListener("input", handleNameChange);

    soundToggle.addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      saveState();
      updateSoundUI();
      if (state.soundOn) playPickSound();
      showToast(state.soundOn ? "SOUND ON" : "SOUND MUTED");
    });

    collectionToggle.addEventListener("click", () => {
      setMenuOpen(false);
      openDrawer();
    });
    closeDrawerBtn.addEventListener("click", closeDrawer);
    drawerBackdrop.addEventListener("click", closeDrawer);
    clearHistoryBtn.addEventListener("click", handleClearHistory);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!optionsMenu.hidden) {
          setMenuOpen(false);
          menuToggle.focus({ preventScroll: true });
        } else if (!receiptModal.hidden) {
          closeReceiptModal();
        } else if (!collectionDrawer.hidden) {
          closeDrawer();
        }
      }
    });

    let resizeTimer = null;
    let lastIsMobile = window.innerWidth < 720;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        buildStaticSkyline();
        if (!isSpinning && stageState === "tray") centerReelOnIndex(3);
        const nowMobile = window.innerWidth < 720;
        if (nowMobile !== lastIsMobile) {
          lastIsMobile = nowMobile;
          if (mainStage.dataset.view === "fireworks") restartSkyShowcase();
        }
      }, 120);
    });
  }

  /* ---------------- Boot ---------------- */

  function init() {
    heroYearSpan.textContent = String(targetYear);
    landingYearSpan.textContent = String(targetYear);
    landingBadgeYear.textContent = String(targetYear);
    footerText.textContent = `HAPPY NEW YEAR ${targetYear} · TAP THE SKY FOR FIREWORKS · 100% POSITIVE WISHES`;
    syncNameInputs(state.name);
    hydrateSprites();
    const luckyDot = document.querySelector(".fw-chip__dot--lucky");
    if (luckyDot && CATEGORY_META["Luck & Abundance"]) {
      luckyDot.innerHTML = matrixToSvg(CATEGORY_META["Luck & Abundance"].icon, ICON_PALETTE);
    }
    updateFireworkThemeUI();
    updateNameGateUI();
    updateSoundUI();
    updateMusicUI();
    updateCollectionUI();
    updateNewYearBanner();
    window.setInterval(updateNewYearBanner, 1000);

    loadYouTubeIframeApi();
    buildStaticSkyline();
    bindEvents();
    window.requestAnimationFrame(renderFrame);

    // Grand opening New Year firework welcome salvo!
    if (!REDUCED_MOTION) {
      window.setTimeout(() => launchGrandSalvo(5), 320);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
