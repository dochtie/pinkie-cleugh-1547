// Master controller for The Battle of Pinkie Cleugh (1547) — full 404-second continuous clock.
// Connects pure stateAt(T), Web Audio / HTML5 Audio engine, WebGL2 terrain shader,
// ground ink layer, WebGL2 instanced figures + effects layers, overlay ink,
// interactive Day Line scrubbing & knot jumps, smooth 2.4s Next/Prev transitions,
// Hold-to-look-closer ink ring, pigment-draining "How do we know?", Step 10 "One light",
// Step 11 draggable 1547/Today divider, deep links, accessibility, and window.__pinkie hooks.

(function () {
  "use strict";

  const S = window.PinkieState;
  const AudioMod = window.PinkieAudio || null;
  const GLTerrain = window.PinkieGLTerrain || null;
  const GLFigures = window.PinkieGLFigures || null;
  const GLEffects = window.PinkieGLEffects || null;
  const Ink = window.PinkieInkLayer || null;

  const stage = document.getElementById("stage");
  const terrainCanvas = document.getElementById("terrainCanvas");
  const groundCanvas = document.getElementById("groundCanvas");
  const figuresCanvas = document.getElementById("figuresCanvas");
  const overlayCanvas = document.getElementById("overlayCanvas");

  const beginVeil = document.getElementById("beginVeil");
  const btnBegin = document.getElementById("btnBegin");

  const inkNav = document.getElementById("inkNav");
  const btnPlay = document.getElementById("btnPlay");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnSound = document.getElementById("btnSound");
  const btnKnow = document.getElementById("btnKnow");
  const btnMap = document.getElementById("btnMap");
  const mapSubRow = document.getElementById("mapSubRow");
  const btnContours = document.getElementById("btnContours");
  const btnSplit = document.getElementById("btnSplit");
  const btnResetView = document.getElementById("btnResetView");

  const daylineRange = document.getElementById("daylineRange");
  const whisperHint = document.getElementById("whisperHint");
  const reconNote = document.getElementById("reconNote");
  const srCaption = document.getElementById("srCaption");

  // Two WebGL2 contexts: opaque terrain + transparent instanced figures & effects
  const glTerrain = terrainCanvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
  const glFigures = figuresCanvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
  const groundCtx = groundCanvas.getContext("2d");
  const overlayCtx = overlayCanvas.getContext("2d");

  const terrainRenderer = (glTerrain && GLTerrain && GLTerrain.createTerrainRenderer)
    ? GLTerrain.createTerrainRenderer(glTerrain)
    : null;
  const figuresRenderer = (glFigures && GLFigures && GLFigures.createFiguresRenderer)
    ? GLFigures.createFiguresRenderer(glFigures)
    : null;
  const effectsRenderer = (glFigures && GLEffects && GLEffects.createEffectsRenderer)
    ? GLEffects.createEffectsRenderer(glFigures)
    : null;

  // Lazy-created offscreen loupe canvases for crisp "Hold to look closer" ink ring
  // Rendered at 640x640 (dpr=1) and cropped from the inner plate-safe 432x432 square
  // so copperplate margins never clip inside the circular ink ring.
  const LOUPE_OUT = 480;
  const LOUPE_FB = 640;
  const LOUPE_CROP_X = 104;
  const LOUPE_CROP_Y = 50;
  const LOUPE_CROP_SZ = 432;
  let loupeCanvas = null, loupeCtx = null;
  let loupeGroundCanvas = null, loupeGroundCtx = null;
  let loupeGlTCanvas = null, loupeGlT = null, loupeTerrainR = null;
  let loupeGlFCanvas = null, loupeGlF = null, loupeFiguresR = null;

  function ensureLoupeInit() {
    if (loupeCanvas) return;
    loupeCanvas = document.createElement("canvas");
    loupeCanvas.width = LOUPE_OUT;
    loupeCanvas.height = LOUPE_OUT;
    loupeCtx = loupeCanvas.getContext("2d");

    loupeGroundCanvas = document.createElement("canvas");
    loupeGroundCanvas.width = LOUPE_FB;
    loupeGroundCanvas.height = LOUPE_FB;
    loupeGroundCtx = loupeGroundCanvas.getContext("2d");

    loupeGlTCanvas = document.createElement("canvas");
    loupeGlTCanvas.width = LOUPE_FB;
    loupeGlTCanvas.height = LOUPE_FB;
    loupeGlT = loupeGlTCanvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
    loupeTerrainR = (loupeGlT && GLTerrain && GLTerrain.createTerrainRenderer)
      ? GLTerrain.createTerrainRenderer(loupeGlT)
      : null;

    loupeGlFCanvas = document.createElement("canvas");
    loupeGlFCanvas.width = LOUPE_FB;
    loupeGlFCanvas.height = LOUPE_FB;
    loupeGlF = loupeGlFCanvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
    loupeFiguresR = (loupeGlF && GLFigures && GLFigures.createFiguresRenderer)
      ? GLFigures.createFiguresRenderer(loupeGlF)
      : null;

    loupe.canvas = loupeCanvas;
  }

  // Composed still showcase times per step (Steps 1..11) for prefers-reduced-motion playback
  const RM_STILL_TIMES = [14.0, 36.0, 62.0, 112.0, 143.0, 165.0, 200.0, 248.0, 288.0, 345.0, 384.0];

  // Master state
  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  let T = 0.0;
  let rmClockT = 0.0;
  let isPlaying = false;
  let hasBegun = false;
  let reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  if (window.matchMedia) {
    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onRmChange = (e) => { reducedMotion = !!e.matches; forceRedraw = true; };
    if (rmQuery.addEventListener) rmQuery.addEventListener("change", onRmChange);
    else if (rmQuery.addListener) rmQuery.addListener(onRmChange);
  }

  let knowTarget = 0;
  let knowMix = 0;
  let showContours = false;
  let mapMenuOpen = false;
  let splitX = -1;
  let isMuted = false;
  let audioStatus = "";

  // Smooth Next/Prev 2.4s animated transition state
  let transition = null;

  // Step 10 "One light" selected-light inspection state
  let selectedLight = null;

  // Camera override (null = choreographed pure clock camera)
  let customCam = null;

  // Hold-to-look-closer ink ring state
  let loupe = { active: false, x: 0, y: 0, e: 0, n: 0, alpha: 0, radius: 112, group: null, canvas: null };
  let holdTimer = null;

  // Pointer interaction state
  let isDragging = false;
  let isDraggingSplit = false;
  let dragStart = null;
  let activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartCam = null;
  let scrubState = null;

  // Nav auto-fade + whisper hint tracking
  let lastInteractionMs = performance.now();
  let dismissedHintKeys = new Set();
  let currentHintKey = "";

  // Dirty render caches
  let lastTerrainKey = "";
  let lastGroundKey = "";
  let lastIdleBucket = -1;
  let forceRedraw = true;
  let lastSrText = "";
  let lastRangeVal = "";
  let lastRangeStep = -1;

  // Audio engine
  const audio = (AudioMod && AudioMod.createAudioEngine)
    ? AudioMod.createAudioEngine(S, {
        onStatus: (msg) => {
          audioStatus = msg || "";
          forceRedraw = true;
        },
      })
    : null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function smoothstep(e0, e1, x) {
    const u = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
    return u * u * (3 - 2 * u);
  }

  function easeInOutCubic(u) {
    const c = clamp(u, 0, 1);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }

  function easeOutCubic(u) {
    const c = clamp(u, 0, 1);
    return 1 - Math.pow(1 - c, 3);
  }

  function clampCam(c) {
    const minSpanE = 240;
    const maxSpanE = 9600;
    const spanE = Math.max(minSpanE, Math.min(maxSpanE, c.spanE));
    const aspect = W / Math.max(1, H);
    const spanN = spanE / aspect;
    const e = Math.max(331000, Math.min(340500, c.e));
    const n = Math.max(668000, Math.min(675600, c.n));
    return { e, n, spanE, spanN };
  }

  function plateCenteredCam(targetE, targetN, spanE) {
    const pl = S.getPlateRect(W, H);
    const pxPerM = W / Math.max(1, spanE);
    const plateMidY = (pl.top + pl.bottom) * 0.5;
    const camN = targetN - (H * 0.5 - plateMidY) / pxPerM;
    return clampCam({ e: targetE, n: camN, spanE, spanN: spanE * (H / Math.max(1, W)) });
  }

  function lerpCam(a, b, u) {
    const c = clamp(u, 0, 1);
    const spanE = a.spanE + (b.spanE - a.spanE) * c;
    return clampCam({
      e: a.e + (b.e - a.e) * c,
      n: a.n + (b.n - a.n) * c,
      spanE,
      spanN: spanE * (H / Math.max(1, W)),
    });
  }

  function currentCam(st) {
    if (selectedLight) {
      if (selectedLight.manualHold) return selectedLight.camTo;
      const nowS = performance.now() * 0.001;
      const elapsed = nowS - selectedLight.startWall;
      const zIn = selectedLight.zoomInDur;
      const holdEnd = zIn + selectedLight.holdDur;
      const total = holdEnd + selectedLight.zoomOutDur;
      if (elapsed < zIn) {
        return lerpCam(selectedLight.camFrom, selectedLight.camTo, easeOutCubic(elapsed / zIn));
      } else if (elapsed < holdEnd) {
        return selectedLight.camTo;
      } else if (elapsed < total) {
        return lerpCam(selectedLight.camTo, st.camera, easeInOutCubic((elapsed - holdEnd) / selectedLight.zoomOutDur));
      }
    }
    return customCam ? clampCam(customCam) : st.camera;
  }

  function wakeNav() {
    lastInteractionMs = performance.now();
    if (inkNav) inkNav.classList.remove("is-faded");
  }

  function dismissBeginVeil(instant) {
    if (hasBegun && (!beginVeil || beginVeil.classList.contains("is-gone"))) return;
    hasBegun = true;
    if (!beginVeil) return;
    if (instant || reducedMotion) {
      beginVeil.classList.remove("is-dissolving");
      beginVeil.classList.add("is-gone");
      beginVeil.hidden = true;
    } else {
      beginVeil.classList.add("is-dissolving");
      setTimeout(() => {
        if (hasBegun && beginVeil) {
          beginVeil.classList.add("is-gone");
          beginVeil.hidden = true;
        }
      }, 880);
    }
  }

  function updateHashForStep(stepNum) {
    try {
      const target = `#step=${stepNum}`;
      if (window.location.hash !== target) {
        history.replaceState(null, "", target);
      }
    } catch (_) {
      // Ignore on restricted file:// or sandboxed origins.
    }
  }

  function syncPlayButton() {
    if (!btnPlay) return;
    if (isPlaying) {
      btnPlay.textContent = "Pause";
      btnPlay.setAttribute("aria-pressed", "true");
    } else if (T >= S.DURATION - 0.15) {
      btnPlay.textContent = "▸ Replay";
      btnPlay.setAttribute("aria-pressed", "false");
    } else {
      btnPlay.textContent = "▸ Play";
      btnPlay.setAttribute("aria-pressed", "false");
    }
  }

  // Day Line geometry helpers (delegates to Ink.getDayLineRect / Ink.getStepKnotPositions when exported)
  function getDayLineRectNormalized(isPortrait) {
    if (Ink && typeof Ink.getDayLineRect === "function") {
      const r = Ink.getDayLineRect(W, H, isPortrait);
      if (r) {
        const left = Number.isFinite(r.left) ? r.left : (Number.isFinite(r.x) ? r.x : 10);
        const top = Number.isFinite(r.top) ? r.top : (Number.isFinite(r.y) ? r.y : H - 72);
        const width = Number.isFinite(r.width) ? r.width : (Number.isFinite(r.w) ? r.w : (Number.isFinite(r.right) ? r.right - left : W - 20));
        const height = Number.isFinite(r.height) ? r.height : (Number.isFinite(r.h) ? r.h : (Number.isFinite(r.bottom) ? r.bottom - top : 64));
        return { left, top, right: left + width, bottom: top + height, width: Math.max(1, width), height: Math.max(1, height) };
      }
    }
    const pl = S.getPlateRect(W, H);
    const baseY = isPortrait ? H - 70 : H - 44;
    const top = baseY - 26;
    const height = 64;
    return { left: pl.left, top, right: pl.right, bottom: top + height, width: Math.max(1, pl.right - pl.left), height };
  }

  function getStepKnotsNormalized(isPortrait) {
    const dl = getDayLineRectNormalized(isPortrait);
    if (Ink && typeof Ink.getStepKnotPositions === "function") {
      const raw = Ink.getStepKnotPositions(W, H, isPortrait);
      if (Array.isArray(raw) && raw.length) {
        return raw.map((k, idx) => {
          const bm = S.STEP_BOOKMARKS[Math.min(S.STEP_BOOKMARKS.length - 1, (k.step ? k.step - 1 : idx))];
          return {
            step: k.step || bm.step,
            t: Number.isFinite(k.t) ? k.t : bm.t,
            x: Number.isFinite(k.x) ? k.x : (dl.left + (bm.t / S.DURATION) * dl.width),
            y: Number.isFinite(k.y) ? k.y : (dl.top + dl.height * 0.45),
          };
        });
      }
    }
    return S.STEP_BOOKMARKS.map((bm) => ({
      step: bm.step,
      t: bm.t,
      x: dl.left + (bm.t / S.DURATION) * dl.width,
      y: dl.top + dl.height * 0.45,
    }));
  }

  function xToTime(clientX, isPortrait) {
    const dl = getDayLineRectNormalized(isPortrait);
    const x = clamp(clientX, dl.left, dl.right);
    const knots = getStepKnotsNormalized(isPortrait);
    if (knots.length >= 2) {
      const anchors = knots.map((k) => ({ x: k.x, t: k.t }));
      const last = anchors[anchors.length - 1];
      if (last.t < S.DURATION && dl.right > last.x + 1) {
        anchors.push({ x: dl.right, t: S.DURATION });
      }
      if (x <= anchors[0].x) return anchors[0].t;
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        if (x <= b.x || i === anchors.length - 2) {
          const span = Math.max(1e-4, b.x - a.x);
          const u = clamp((x - a.x) / span, 0, 1);
          return clamp(a.t + (b.t - a.t) * u, 0, S.DURATION);
        }
      }
    }
    return clamp(((x - dl.left) / dl.width) * S.DURATION, 0, S.DURATION);
  }

  function isInsideDayLine(x, y, isPortrait) {
    const dl = getDayLineRectNormalized(isPortrait);
    return x >= dl.left - 8 && x <= dl.right + 8 && y >= dl.top - 6 && y <= dl.bottom + 8;
  }

  function syncLayout() {
    const isPortrait = H > W * 1.05;
    const pl = S.getPlateRect(W, H);
    const dl = getDayLineRectNormalized(isPortrait);

    if (daylineRange) {
      daylineRange.style.left = `${Math.round(dl.left)}px`;
      daylineRange.style.top = `${Math.round(dl.top)}px`;
      daylineRange.style.width = `${Math.round(dl.width)}px`;
      daylineRange.style.height = `${Math.round(dl.height)}px`;
      daylineRange.style.right = "auto";
      daylineRange.style.bottom = "auto";
    }

    if (reconNote) {
      if (W <= 640 || isPortrait) {
        reconNote.style.top = `${Math.round(pl.bottom + 7)}px`;
        reconNote.style.bottom = "auto";
      } else {
        reconNote.style.top = "";
        reconNote.style.bottom = "";
      }
    }

    if (whisperHint) {
      if (W <= 640 || isPortrait) {
        const hintTop = Math.max(pl.bottom + 136, Math.min(dl.top - 22, H - 108));
        whisperHint.style.top = `${Math.round(hintTop)}px`;
        whisperHint.style.bottom = "auto";
      } else {
        whisperHint.style.top = "";
        whisperHint.style.bottom = "";
      }
    }
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const fbW = Math.round(W * dpr);
    const fbH = Math.round(H * dpr);
    for (const cv of [terrainCanvas, groundCanvas, figuresCanvas, overlayCanvas]) {
      cv.width = fbW;
      cv.height = fbH;
    }
    if (glTerrain) glTerrain.viewport(0, 0, fbW, fbH);
    if (glFigures) glFigures.viewport(0, 0, fbW, fbH);
    if (splitX >= 0) {
      const pl = S.getPlateRect(W, H);
      splitX = clamp(splitX, pl.left + 20, pl.right - 20);
    }
    syncLayout();
    lastTerrainKey = "";
    lastGroundKey = "";
    render(performance.now());
  }

  function findNearestGroup(st, e, n) {
    const list = (st && Array.isArray(st.groupCenters) && st.groupCenters.length)
      ? st.groupCenters
      : (st && st.step === 3 ? S.STEP3_GROUP_CENTERS : []);
    let best = null;
    let bestD = 420;
    for (const g of list) {
      const d = Math.hypot(e - g.e, n - g.n);
      if (d < bestD) { bestD = d; best = g; }
    }
    return best;
  }

  // Deterministic 5-point guessed last-few-seconds retreat trail ending at the selected Step 10 light
  function buildGuessedLightTrail(e, n, branch, seed) {
    const dirs = [
      [0.86, 0.24],  // 0: Howe Mire clash
      [0.62, 0.78],  // 1: Dalkeith corridor (fled SSW from NE)
      [0.94, -0.24], // 2: Edinburgh corridor (fled W from E)
      [0.74, -0.67], // 3: Leith sands (fled NW from SE)
      [0.82, -0.56], // 4: Inveresk churchyard (fled NW from SE)
    ];
    const dir = dirs[Math.round(branch) % dirs.length] || dirs[0];
    const perpE = -dir[1];
    const perpN = dir[0];
    const totalLen = 115 + (seed || 0.5) * 95;
    const bendSign = ((seed || 0.5) < 0.5 ? -1 : 1) * (12 + ((seed * 17.3) % 1) * 24);
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const backU = 1 - i / 4; // 1.0 -> 0.0 (ends cleanly on [e, n])
      const wobble = Math.sin(backU * Math.PI) * bendSign + Math.sin(backU * Math.PI * 2 + seed * 9.0) * 6.5 * backU;
      pts.push([
        e + dir[0] * totalLen * backU + perpE * wobble,
        n + dir[1] * totalLen * backU + perpN * wobble,
      ]);
    }
    pts[4] = [e, n];
    return pts;
  }

  function activateOneLight(idx, instant = false) {
    const arr = S.LIGHTS_8200;
    const count = arr ? Math.floor(arr.length / 5) : 0;
    if (idx == null || idx < 0 || idx >= count) {
      selectedLight = null;
      forceRedraw = true;
      render(performance.now());
      return;
    }
    const o = idx * 5;
    const e = arr[o];
    const n = arr[o + 1];
    const branch = arr[o + 3];
    const seed = arr[o + 4];
    const st = S.stateAt(T, W, H);
    const trail = buildGuessedLightTrail(e, n, branch, seed);

    selectedLight = {
      idx,
      e,
      n,
      branch,
      seed,
      trail,
      points: trail,
      pathPts: trail,
      text: "We do not know their name.",
      label: "We do not know their name.",
      subtext: "Guessed path",
      alpha: instant ? 1.0 : 0.02,
      progress: instant ? 1.0 : 0.0,
      startWall: performance.now() * 0.001,
      zoomInDur: 1.1,
      holdDur: 5.5,
      zoomOutDur: 1.2,
      manualHold: !!instant,
      camFrom: { ...currentCam(st) },
      camTo: plateCenteredCam(e, n, 850),
    };
    dismissedHintKeys.add("step10-light");
    forceRedraw = true;
    render(performance.now());
  }

  function findNearestLitLight(st, proj, clientX, clientY) {
    const arr = S.LIGHTS_8200;
    if (!arr || !arr.length) return -1;
    const count = Math.floor(arr.length / 5);
    let bestIdx = -1;
    let bestDistSq = 24 * 24;
    for (let i = 0; i < count; i++) {
      const o = i * 5;
      if (arr[o + 2] > st.T) continue;
      const [lx, ly] = proj.toXY(arr[o], arr[o + 1]);
      const dx = lx - clientX;
      const dy = ly - clientY;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  // Render crisp magnified close-up (~260 m wide) inside the Hold-to-look-closer ink ring
  function renderLoupe(st, animTime) {
    if (!loupe.active && loupe.alpha < 0.02) return;
    ensureLoupeInit();
    const spanE = 260 * (LOUPE_FB / LOUPE_CROP_SZ);
    const pxPerM = LOUPE_FB / spanE;
    const centerY = LOUPE_CROP_Y + LOUPE_CROP_SZ * 0.5;
    const lpCam = {
      e: loupe.e,
      n: loupe.n - (LOUPE_FB * 0.5 - centerY) / pxPerM,
      spanE,
      spanN: spanE,
    };
    const lpProj = S.makeProjector(lpCam, LOUPE_FB, LOUPE_FB);
    const animT = reducedMotion ? 0 : animTime;

    if (loupeTerrainR) {
      loupeGlT.viewport(0, 0, LOUPE_FB, LOUPE_FB);
      loupeTerrainR.draw(lpProj, LOUPE_FB, LOUPE_FB, {
        knowMix,
        showContours,
        isPortrait: false,
        dpr: 1,
        light: st.light,
        sunDir: st.sunDir,
        filmT: st.T,
        wallTime: animT,
        splitX: -1,
      });
    }

    loupeGroundCtx.setTransform(1, 0, 0, 1, 0, 0);
    loupeGroundCtx.clearRect(0, 0, LOUPE_FB, LOUPE_FB);
    if (Ink && Ink.drawGroundInk) {
      Ink.drawGroundInk(loupeGroundCtx, lpProj, LOUPE_FB, LOUPE_FB, st, {
        knowMix,
        isPortrait: false,
        wallTime: animT,
        splitX: -1,
        reducedMotion,
      });
    }

    if (loupeFiguresR) {
      loupeGlF.viewport(0, 0, LOUPE_FB, LOUPE_FB);
      loupeGlF.clearColor(0, 0, 0, 0);
      loupeGlF.clear(loupeGlF.COLOR_BUFFER_BIT);
      loupeFiguresR.draw(lpProj, LOUPE_FB, LOUPE_FB, st, {
        knowMix,
        wallTime: animT,
        reducedMotion,
        isPortrait: false,
        dpr: 1,
        splitX: -1,
      });
    }

    loupeCtx.setTransform(1, 0, 0, 1, 0, 0);
    loupeCtx.clearRect(0, 0, LOUPE_OUT, LOUPE_OUT);
    if (loupeTerrainR) {
      loupeCtx.drawImage(loupeGlTCanvas, LOUPE_CROP_X, LOUPE_CROP_Y, LOUPE_CROP_SZ, LOUPE_CROP_SZ, 0, 0, LOUPE_OUT, LOUPE_OUT);
    }
    loupeCtx.drawImage(loupeGroundCanvas, LOUPE_CROP_X, LOUPE_CROP_Y, LOUPE_CROP_SZ, LOUPE_CROP_SZ, 0, 0, LOUPE_OUT, LOUPE_OUT);
    if (loupeFiguresR) {
      loupeCtx.drawImage(loupeGlFCanvas, LOUPE_CROP_X, LOUPE_CROP_Y, LOUPE_CROP_SZ, LOUPE_CROP_SZ, 0, 0, LOUPE_OUT, LOUPE_OUT);
    }
  }

  function syncContextualUI(st, isPortrait, isClose) {
    if (btnResetView) btnResetView.hidden = !customCam;

    // Step 11 1547/Today split toggle availability
    const inStep11 = st.step === 11;
    if (btnSplit) btnSplit.hidden = !inStep11;
    if (!inStep11 && splitX >= 0) {
      splitX = -1;
      if (btnSplit) btnSplit.setAttribute("aria-pressed", "false");
      stage.classList.remove("is-split-hover", "is-split-dragging");
    }

    // Step 10 deep twilight text colour adaptation (matches exact 0.48 threshold in ink-layer.js)
    const isDuskUI = !!((st.light && (st.light.duskMix || 0) >= 0.48) && knowMix < 0.48);
    document.body.classList.toggle("is-dusk", isDuskUI);

    // Accessible Day Line range sync
    if (daylineRange) {
      const rounded = (Math.round(T * 2) / 2).toFixed(1);
      if (rounded !== lastRangeVal) {
        lastRangeVal = rounded;
        daylineRange.value = rounded;
      }
      if (st.step !== lastRangeStep) {
        lastRangeStep = st.step;
        const vt = `Step ${st.step} of 11: ${st.title}${st.timeLabel ? ", " + st.timeLabel : ""}`;
        daylineRange.setAttribute("aria-valuetext", vt);
      }
    }

    // Screen-reader caption mirror
    if (srCaption) {
      const srText = (st.activeVoice && st.activeVoice.text)
        ? st.activeVoice.text
        : `Step ${st.step} of 11: ${st.title}${st.timeLabel ? ", " + st.timeLabel : ""}.`;
      if (srText !== lastSrText) {
        lastSrText = srText;
        srCaption.textContent = srText;
      }
    }

    // Contextual one-time whisper hints
    if (!whisperHint) return;
    const inSilentHold = !!(st.light && (st.light.silentHold === true || st.light.silentHold > 0.5));
    let key = "";
    let text = "";
    if ((st.step === 10 && inSilentHold) || !hasBegun) {
      key = "silent";
    } else if (knowTarget > 0.5 && isPortrait) {
      key = "silent";
    } else if (knowTarget > 0.5) {
      key = "know";
      text = "Scroll to inspect the evidence closer";
    } else if (st.step === 10 && st.T >= 325 && !selectedLight) {
      key = "step10-light";
      text = isPortrait
        ? "Tap a light to see one person’s guessed path"
        : "Click a light to see one person’s guessed path";
    } else if (st.step === 11 && splitX >= 0) {
      key = "step11-drag";
      text = "Drag the line to compare 1547 and today";
    } else if (st.step === 11) {
      key = "step11-map";
      text = "Open Map for 1547 / Today, or drag the Day Line";
    } else if (isClose) {
      key = "close";
      text = isPortrait ? "Pinch out to return to the valley" : "Scroll out to return to the valley";
    } else if (isPortrait) {
      key = "default-m";
      text = "Hold anywhere to look closer, or drag the Day Line";
    } else {
      key = "default-d";
      text = "Hold to look closer · drag the Day Line";
    }

    currentHintKey = key;
    whisperHint.style.color = isDuskUI ? "rgba(237, 228, 208, 0.84)" : "rgba(28, 25, 22, 0.62)";
    whisperHint.style.transition = "none";
    if (key === "silent" || dismissedHintKeys.has(key) || (isPlaying && (key === "default-d" || key === "default-m"))) {
      whisperHint.classList.add("is-hidden");
      whisperHint.style.opacity = "0";
      whisperHint.style.visibility = "hidden";
    } else {
      whisperHint.textContent = text;
      whisperHint.classList.remove("is-hidden");
      whisperHint.style.visibility = "visible";
      whisperHint.style.opacity = "1";
    }
  }

  function render(nowMs, renderOpts) {
    const wallTime = nowMs * 0.001;
    const isPortrait = H > W * 1.05;
    const st = S.stateAt(T, W, H);
    const deterministic = !!(renderOpts && renderOpts.deterministic) || !isPlaying;
    const animT = reducedMotion ? 0 : (deterministic ? st.T : wallTime);
    let cam = currentCam(st);

    // Subtle deterministic tremor during Step 7/8 clash while playing (never while paused or reducedMotion)
    if (isPlaying && !deterministic && !reducedMotion && !customCam && !selectedLight && st.light && st.light.shakeAmp > 0.01) {
      const amp = st.light.shakeAmp * 1.4;
      cam = {
        ...cam,
        e: cam.e + Math.sin(wallTime * 37.0) * amp,
        n: cam.n + Math.cos(wallTime * 29.0) * amp * 0.85,
      };
    }

    const proj = S.makeProjector(cam, W, H);
    const isClose = proj.spanE < 1200;
    const fbW = terrainCanvas.width;
    const fbH = terrainCanvas.height;

    syncContextualUI(st, isPortrait, isClose);

    const seaBucket = reducedMotion ? 0 : (deterministic ? Math.floor(st.T * 100) : Math.floor(wallTime * 15));
    const baseKey = `${fbW}|${fbH}|${cam.e.toFixed(1)}|${cam.n.toFixed(1)}|${cam.spanE.toFixed(1)}|${T.toFixed(3)}|${knowMix.toFixed(3)}|${splitX.toFixed(1)}`;
    const terrainKey = `${baseKey}|${showContours ? 1 : 0}|${seaBucket}`;

    // 1. WebGL2 terrain shader (rag paper, watercolour washes, dynamic sun hillshade, living sea waves, clouds, splitX)
    if (terrainKey !== lastTerrainKey || forceRedraw) {
      lastTerrainKey = terrainKey;
      if (terrainRenderer) {
        terrainRenderer.draw(proj, fbW, fbH, {
          knowMix,
          showContours,
          isPortrait,
          dpr,
          light: st.light,
          sunDir: st.sunDir,
          filmT: st.T,
          wallTime: animT,
          splitX,
        });
      } else {
        groundCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        groundCtx.fillStyle = "#EDE4D0";
        groundCtx.fillRect(0, 0, W, H);
      }
    }

    // 2. Ground ink (hachures, roads, burghs, coastline draw, wedding line, folding tents, modern Wallyford lines)
    if (baseKey !== lastGroundKey || forceRedraw) {
      lastGroundKey = baseKey;
      groundCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (Ink && Ink.drawGroundInk) {
        Ink.drawGroundInk(groundCtx, proj, W, H, st, {
          knowMix,
          isPortrait,
          wallTime: animT,
          splitX,
          reducedMotion,
        });
      }
    }

    // 3. WebGL2 instanced Callot figures + WebGL2 effects (smoke, cannon flashes, arrows, 8,200 Black Saturday lights)
    if (glFigures) {
      glFigures.clearColor(0, 0, 0, 0);
      glFigures.clear(glFigures.COLOR_BUFFER_BIT);
      if (figuresRenderer) {
        figuresRenderer.draw(proj, fbW, fbH, st, {
          knowMix,
          wallTime: animT,
          reducedMotion,
          isPortrait,
          dpr,
          splitX,
        });
      }
      if (effectsRenderer) {
        effectsRenderer.draw(proj, fbW, fbH, st, {
          knowMix,
          wallTime: animT,
          reducedMotion,
          isPortrait,
          dpr,
          splitX,
          selectedLightIdx: selectedLight ? selectedLight.idx : -1,
        });
      }
    }

    // Optional live Hold-to-look-closer ring render
    if (loupe.alpha > 0.02) {
      renderLoupe(st, animT);
    }

    // 4. Overlay ink (banners, ground cues, captions, Day Line, "How do we know?" notes, loupe, Step 10 one-light, Step 11 divider)
    overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (Ink && Ink.drawOverlayInk) {
      Ink.drawOverlayInk(overlayCtx, proj, W, H, st, {
        knowMix,
        isPortrait,
        wallTime: animT,
        loupe: loupe.alpha > 0.02 ? loupe : null,
        splitX,
        selectedLight: (selectedLight && selectedLight.alpha > 0.01) ? selectedLight : null,
        audioStatus,
        reducedMotion,
        hasBegun,
      });
    }

    forceRedraw = false;
  }

  // Master rAF loop — continuous clock, smooth transitions, "One light", auto-fade nav, battery-smart idle
  let lastTs = performance.now();
  function tick(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) * 0.001));
    lastTs = ts;
    const wallTime = ts * 0.001;

    let dirty = forceRedraw;

    // Smooth 2.4s animated Next/Prev transition
    if (transition) {
      const u = clamp((wallTime - transition.startWall) / Math.max(0.05, transition.dur), 0, 1);
      const eu = easeInOutCubic(u);
      T = transition.fromT + (transition.toT - transition.fromT) * eu;
      rmClockT = T;
      dirty = true;
      if (u >= 1) {
        T = transition.toT;
        rmClockT = T;
        const resumePlay = transition.resumePlay;
        const targetStep = transition.targetStep;
        transition = null;
        isPlaying = resumePlay;
        if (audio) audio.seek(T, resumePlay);
        syncPlayButton();
        updateHashForStep(targetStep);
      }
    } else if (isPlaying) {
      if (reducedMotion) {
        rmClockT = Math.min(S.DURATION, rmClockT + dt);
        if (audio) audio.update(rmClockT, true);
        const curStep = S.stepAt(T).step;
        const clockStep = S.stepAt(rmClockT).step;
        if (clockStep !== curStep) {
          T = RM_STILL_TIMES[clockStep - 1] ?? S.STEP_BOOKMARKS[clockStep - 1].t;
          dirty = true;
        }
        if (rmClockT >= S.DURATION) {
          isPlaying = false;
          if (audio) audio.pause();
          syncPlayButton();
          wakeNav();
          dirty = true;
        }
      } else {
        T = Math.min(S.DURATION, T + dt);
        rmClockT = T;
        if (audio) audio.update(T, true);
        dirty = true;
        if (T >= S.DURATION) {
          isPlaying = false;
          if (audio) audio.pause();
          syncPlayButton();
          wakeNav();
        }
      }
    }

    // "How do we know?" pigment drain / return
    const knowStep = reducedMotion ? 1.0 : Math.min(1, dt * 4.2);
    if (Math.abs(knowTarget - knowMix) > 0.002) {
      knowMix += (knowTarget - knowMix) * knowStep;
      if (Math.abs(knowTarget - knowMix) <= 0.003) knowMix = knowTarget;
      dirty = true;
    }

    // Hold-to-look-closer ring fade
    const lpTarget = loupe.active ? 1 : 0;
    if (Math.abs(lpTarget - loupe.alpha) > 0.005) {
      loupe.alpha += (lpTarget - loupe.alpha) * Math.min(1, dt * 10.0);
      if (Math.abs(lpTarget - loupe.alpha) <= 0.005) loupe.alpha = lpTarget;
      dirty = true;
    }

    // Step 10 "One light" zoom-in -> 5.5s hold -> gentle rise back up
    if (selectedLight && !selectedLight.manualHold) {
      const elapsed = wallTime - selectedLight.startWall;
      const zIn = selectedLight.zoomInDur;
      const holdEnd = zIn + selectedLight.holdDur;
      const total = holdEnd + selectedLight.zoomOutDur;
      if (elapsed < zIn) {
        const u = elapsed / zIn;
        selectedLight.alpha = smoothstep(0.0, 0.45, u);
        selectedLight.progress = smoothstep(0.2, 1.0, u);
      } else if (elapsed < holdEnd) {
        selectedLight.alpha = 1.0;
        selectedLight.progress = 1.0;
      } else if (elapsed < total) {
        const u = (elapsed - holdEnd) / selectedLight.zoomOutDur;
        selectedLight.alpha = 1.0 - smoothstep(0.0, 0.85, u);
        selectedLight.progress = 1.0;
      } else {
        selectedLight = null;
      }
      dirty = true;
    }

    // Auto-fade #inkNav softly after 3.5s of inactivity during playback
    if (inkNav) {
      const focusInNav = inkNav.contains(document.activeElement);
      const shouldFade = isPlaying && !mapMenuOpen && !scrubState && !focusInNav && (ts - lastInteractionMs > 3500);
      inkNav.classList.toggle("is-faded", shouldFade);
    }

    // Gentle living sea waves / breathing figures / flickering lights only during playback (paused stays 100% scrub-deterministic)
    if (!dirty && isPlaying && !reducedMotion && hasBegun) {
      const idleBucket = Math.floor(wallTime * 15);
      if (idleBucket !== lastIdleBucket) {
        lastIdleBucket = idleBucket;
        dirty = true;
      }
    }

    if (dirty) render(ts);
    requestAnimationFrame(tick);
  }

  // Transport & Control Helpers
  function setKnowMode(on, instant = false) {
    knowTarget = on ? 1 : 0;
    if (instant || reducedMotion) knowMix = knowTarget;
    if (btnKnow) btnKnow.setAttribute("aria-pressed", String(!!on));
    forceRedraw = true;
    render(performance.now());
  }

  function startPlayback() {
    dismissBeginVeil(false);
    transition = null;
    if (T >= S.DURATION - 0.15) {
      T = 0;
      rmClockT = 0;
      if (audio) audio.seek(0, false);
    }
    if (reducedMotion) {
      rmClockT = T;
      const curStep = S.stepAt(T).step;
      if (T < 1.0) T = RM_STILL_TIMES[curStep - 1];
    }
    isPlaying = true;
    if (audio) {
      audio.unlock();
      audio.play(reducedMotion ? rmClockT : T);
    }
    syncPlayButton();
    wakeNav();
    forceRedraw = true;
    render(performance.now());
  }

  function pausePlayback() {
    isPlaying = false;
    transition = null;
    if (audio) audio.pause();
    syncPlayButton();
    wakeNav();
    forceRedraw = true;
    render(performance.now());
  }

  function togglePlay() {
    if (isPlaying) pausePlayback();
    else startPlayback();
  }

  function beginFilmFromOpening() {
    dismissBeginVeil(false);
    T = 0;
    rmClockT = 0;
    customCam = null;
    selectedLight = null;
    splitX = -1;
    transition = null;
    if (audio) {
      audio.unlock();
      audio.seek(0, true);
    }
    isPlaying = true;
    if (reducedMotion) {
      T = RM_STILL_TIMES[0];
    }
    syncPlayButton();
    wakeNav();
    forceRedraw = true;
    render(performance.now());
  }

  function jumpToTime(targetT, { clearCam = false, updateHash = false, deterministic = false } = {}) {
    dismissBeginVeil(true);
    transition = null;
    selectedLight = null;
    if (clearCam) customCam = null;
    T = clamp(Number.isFinite(targetT) ? targetT : 0, 0, S.DURATION);
    rmClockT = T;
    const bm = S.stepAt(T);
    if (bm.step !== 11 && splitX >= 0) {
      splitX = -1;
      if (btnSplit) btnSplit.setAttribute("aria-pressed", "false");
    }
    if (audio) audio.seek(T, isPlaying);
    if (updateHash) updateHashForStep(bm.step);
    syncPlayButton();
    forceRedraw = true;
    render(performance.now(), { deterministic });
  }

  function stepDelta(dir) {
    dismissBeginVeil(true);
    wakeNav();
    selectedLight = null;
    customCam = null;
    const refT = transition ? transition.toT : T;
    const curIdx = S.stepAt(refT).step - 1;
    const targetIdx = clamp(curIdx + dir, 0, S.STEP_BOOKMARKS.length - 1);
    const targetBm = S.STEP_BOOKMARKS[targetIdx];
    const targetT = targetBm.t;

    if (targetBm.step !== 11 && splitX >= 0) {
      splitX = -1;
      if (btnSplit) btnSplit.setAttribute("aria-pressed", "false");
    }

    if (reducedMotion || Math.abs(targetT - T) < 0.05) {
      jumpToTime(targetT, { clearCam: true, updateHash: true });
      return;
    }

    const wasPlaying = transition ? transition.resumePlay : isPlaying;
    if (audio && wasPlaying) audio.pause();
    transition = {
      fromT: T,
      toT: targetT,
      startWall: performance.now() * 0.001,
      dur: 2.4,
      resumePlay: wasPlaying,
      targetStep: targetBm.step,
    };
    forceRedraw = true;
  }

  function setMapMenuOpen(open) {
    mapMenuOpen = !!open;
    if (mapSubRow) mapSubRow.hidden = !mapMenuOpen;
    if (btnMap) {
      btnMap.setAttribute("aria-expanded", String(mapMenuOpen));
      btnMap.setAttribute("aria-pressed", String(mapMenuOpen));
    }
    wakeNav();
  }

  function setSplitMode(xOrBool) {
    if (typeof xOrBool === "boolean") {
      splitX = xOrBool ? Math.round(W * 0.5) : -1;
    } else if (Number.isFinite(xOrBool) && xOrBool >= 0) {
      const pl = S.getPlateRect(W, H);
      splitX = clamp(xOrBool, pl.left + 20, pl.right - 20);
    } else {
      splitX = -1;
    }
    if (btnSplit) btnSplit.setAttribute("aria-pressed", String(splitX >= 0));
    forceRedraw = true;
    render(performance.now());
  }

  // Opening veil listeners
  if (btnBegin) {
    btnBegin.addEventListener("click", (ev) => {
      ev.stopPropagation();
      beginFilmFromOpening();
    });
  }
  if (beginVeil) {
    beginVeil.addEventListener("click", () => {
      beginFilmFromOpening();
    });
  }

  // Nav button listeners
  if (btnPlay) btnPlay.addEventListener("click", togglePlay);
  if (btnPrev) btnPrev.addEventListener("click", () => stepDelta(-1));
  if (btnNext) btnNext.addEventListener("click", () => stepDelta(+1));

  if (btnSound) {
    btnSound.addEventListener("click", () => {
      isMuted = !isMuted;
      if (audio) {
        audio.unlock();
        audio.setMuted(isMuted);
      }
      btnSound.textContent = isMuted ? "Sound off" : "Sound on";
      btnSound.setAttribute("aria-pressed", String(isMuted));
      wakeNav();
    });
  }

  if (btnKnow) {
    btnKnow.addEventListener("click", () => {
      wakeNav();
      setKnowMode(knowTarget < 0.5);
    });
  }

  if (btnMap) {
    btnMap.addEventListener("click", () => setMapMenuOpen(!mapMenuOpen));
  }

  if (btnContours) {
    btnContours.addEventListener("click", () => {
      showContours = !showContours;
      btnContours.setAttribute("aria-pressed", String(showContours));
      wakeNav();
      forceRedraw = true;
      render(performance.now());
    });
  }

  if (btnSplit) {
    btnSplit.addEventListener("click", () => {
      wakeNav();
      setSplitMode(splitX < 0);
    });
  }

  if (btnResetView) {
    btnResetView.addEventListener("click", () => {
      customCam = null;
      selectedLight = null;
      wakeNav();
      forceRedraw = true;
      render(performance.now());
    });
  }

  // Day Line scrubbing (pointer drag + knot tap + accessible range keyboard input)
  function startDayLineScrub(ev, captureEl) {
    dismissBeginVeil(true);
    wakeNav();
    transition = null;
    selectedLight = null;
    if (currentHintKey) dismissedHintKeys.add(currentHintKey);

    const isPortrait = H > W * 1.05;
    scrubState = {
      pointerId: ev.pointerId,
      startX: ev.clientX,
      startY: ev.clientY,
      moved: false,
      wasPlaying: isPlaying,
      captureEl,
    };
    if (captureEl && captureEl.setPointerCapture) {
      try { captureEl.setPointerCapture(ev.pointerId); } catch (_) {}
    }
    if (audio && isPlaying) audio.pause();
    T = xToTime(ev.clientX, isPortrait);
    rmClockT = T;
    forceRedraw = true;
    render(performance.now());
  }

  function moveDayLineScrub(ev) {
    if (!scrubState || ev.pointerId !== scrubState.pointerId) return;
    if (Math.hypot(ev.clientX - scrubState.startX, ev.clientY - scrubState.startY) >= 5) {
      scrubState.moved = true;
    }
    const isPortrait = H > W * 1.05;
    T = xToTime(ev.clientX, isPortrait);
    rmClockT = T;
    forceRedraw = true;
    render(performance.now());
  }

  function endDayLineScrub(ev) {
    if (!scrubState || ev.pointerId !== scrubState.pointerId) return;
    const isPortrait = H > W * 1.05;
    const wasPlaying = scrubState.wasPlaying;
    const moved = scrubState.moved;
    const startX = scrubState.startX;
    scrubState = null;

    // Tapping directly on a step knot cuts straight to that step's exact bookmark
    if (!moved) {
      const knots = getStepKnotsNormalized(isPortrait);
      let hitKnot = null;
      let bestDx = 20;
      for (const k of knots) {
        const dx = Math.abs(k.x - startX);
        if (dx < bestDx) { bestDx = dx; hitKnot = k; }
      }
      if (hitKnot) {
        T = hitKnot.t;
        rmClockT = T;
        customCam = null;
        updateHashForStep(hitKnot.step);
      }
    }

    if (audio) audio.seek(T, wasPlaying);
    isPlaying = wasPlaying;
    syncPlayButton();
    forceRedraw = true;
    render(performance.now());
  }

  if (daylineRange) {
    daylineRange.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      startDayLineScrub(ev, daylineRange);
    });
    daylineRange.addEventListener("pointermove", (ev) => {
      ev.stopPropagation();
      moveDayLineScrub(ev);
    });
    daylineRange.addEventListener("pointerup", (ev) => {
      ev.stopPropagation();
      endDayLineScrub(ev);
    });
    daylineRange.addEventListener("pointercancel", (ev) => {
      ev.stopPropagation();
      endDayLineScrub(ev);
    });
    daylineRange.addEventListener("input", () => {
      if (scrubState) return; // pointer drag already handles live scrubbing
      const val = parseFloat(daylineRange.value);
      if (Number.isFinite(val)) {
        jumpToTime(val, { clearCam: false, updateHash: false });
      }
    });
  }

  // Stage pointer interactions: pan, pinch-zoom, Hold-to-look-closer, Step 10 "One light", Step 11 split divider
  function cancelHold() {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    loupe.active = false;
  }

  function isNearSplitLine(x, y, st) {
    if (st.step !== 11 || splitX < 0 || knowTarget >= 0.5) return false;
    const pl = S.getPlateRect(W, H);
    return y >= pl.top && y <= pl.bottom && Math.abs(x - splitX) <= 22;
  }

  stage.addEventListener("pointerdown", (ev) => {
    wakeNav();
    if (!hasBegun) return;
    if (ev.target.closest(".ink-nav") || ev.target === daylineRange || ev.target.closest(".begin-veil")) return;

    const isPortrait = H > W * 1.05;
    if (isInsideDayLine(ev.clientX, ev.clientY, isPortrait)) {
      startDayLineScrub(ev, stage);
      return;
    }

    if (currentHintKey) dismissedHintKeys.add(currentHintKey);
    if (whisperHint) {
      whisperHint.classList.add("is-hidden");
      whisperHint.style.opacity = "0";
      whisperHint.style.visibility = "hidden";
    }

    stage.setPointerCapture(ev.pointerId);
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    const st = S.stateAt(T, W, H);

    // Step 11 draggable 1547/Today divider
    if (activePointers.size === 1 && isNearSplitLine(ev.clientX, ev.clientY, st)) {
      isDraggingSplit = true;
      stage.classList.add("is-split-dragging");
      dismissedHintKeys.add("step11-drag");
      setSplitMode(ev.clientX);
      return;
    }

    const cam = currentCam(st);
    const proj = S.makeProjector(cam, W, H);

    if (activePointers.size === 1) {
      isDragging = true;
      dragStart = { x: ev.clientX, y: ev.clientY, cam: { ...cam }, moved: false, downMs: performance.now() };
      stage.classList.add("is-dragging");

      // Hold-to-look-closer after 340 ms stationary press (works on any step!)
      const [we, wn] = proj.toEN(ev.clientX, ev.clientY);
      holdTimer = setTimeout(() => {
        if (dragStart && !dragStart.moved) {
          isDragging = false;
          stage.classList.remove("is-dragging");
          loupe.active = true;
          loupe.x = ev.clientX;
          loupe.y = ev.clientY;
          loupe.e = we;
          loupe.n = wn;
          loupe.group = findNearestGroup(S.stateAt(T, W, H), we, wn);
          forceRedraw = true;
        }
      }, 340);
    } else if (activePointers.size === 2) {
      cancelHold();
      isDragging = false;
      selectedLight = null;
      const pts = [...activePointers.values()];
      pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartCam = { ...cam };
    }
  });

  stage.addEventListener("pointermove", (ev) => {
    wakeNav();
    if (scrubState) {
      moveDayLineScrub(ev);
      return;
    }

    if (isDraggingSplit) {
      setSplitMode(ev.clientX);
      return;
    }

    if (!activePointers.has(ev.pointerId)) {
      // Hover cursor feedback for Step 11 1547/Today line
      if (splitX >= 0) {
        const stHover = S.stateAt(T, W, H);
        stage.classList.toggle("is-split-hover", isNearSplitLine(ev.clientX, ev.clientY, stHover));
      } else {
        stage.classList.remove("is-split-hover");
      }
      return;
    }

    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (loupe.active) {
      const st = S.stateAt(T, W, H);
      const proj = S.makeProjector(currentCam(st), W, H);
      const [we, wn] = proj.toEN(ev.clientX, ev.clientY);
      loupe.x = ev.clientX;
      loupe.y = ev.clientY;
      loupe.e = we;
      loupe.n = wn;
      loupe.group = findNearestGroup(st, we, wn);
      forceRedraw = true;
      render(performance.now());
      return;
    }

    if (activePointers.size === 2 && pinchStartCam && pinchStartDist > 10) {
      const pts = [...activePointers.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const factor = pinchStartDist / Math.max(10, dist);
      customCam = clampCam({ ...pinchStartCam, spanE: pinchStartCam.spanE * factor });
      forceRedraw = true;
      render(performance.now());
      return;
    }

    if (isDragging && dragStart) {
      const dx = ev.clientX - dragStart.x;
      const dy = ev.clientY - dragStart.y;
      if (Math.hypot(dx, dy) > 6) {
        dragStart.moved = true;
        selectedLight = null;
        cancelHold();
      }
      if (dragStart.moved) {
        const pxPerM = W / dragStart.cam.spanE;
        customCam = clampCam({
          ...dragStart.cam,
          e: dragStart.cam.e - dx / pxPerM,
          n: dragStart.cam.n + dy / pxPerM,
        });
        forceRedraw = true;
        render(performance.now());
      }
    }
  });

  function onPointerUp(ev) {
    if (scrubState) {
      endDayLineScrub(ev);
      return;
    }

    if (isDraggingSplit) {
      isDraggingSplit = false;
      stage.classList.remove("is-split-dragging");
      activePointers.delete(ev.pointerId);
      return;
    }

    const wasLoupe = loupe.active;
    const wasCleanTap = !wasLoupe && dragStart && !dragStart.moved && (performance.now() - dragStart.downMs < 330);
    const tapX = ev.clientX;
    const tapY = ev.clientY;

    activePointers.delete(ev.pointerId);
    cancelHold();

    if (activePointers.size === 0) {
      isDragging = false;
      dragStart = null;
      stage.classList.remove("is-dragging");
    }

    // Step 10 "One light" tap
    if (wasCleanTap && knowTarget < 0.5) {
      const st = S.stateAt(T, W, H);
      if (st.step === 10 && st.T >= 325) {
        const proj = S.makeProjector(currentCam(st), W, H);
        const hitIdx = findNearestLitLight(st, proj, tapX, tapY);
        if (hitIdx >= 0) {
          activateOneLight(hitIdx, false);
        } else if (selectedLight) {
          // Tapping empty space gently exits "One light"
          selectedLight = null;
          forceRedraw = true;
          render(performance.now());
        }
      }
    }
  }
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointercancel", onPointerUp);

  // Cursor-anchored mouse-wheel zoom
  stage.addEventListener("wheel", (ev) => {
    if (!hasBegun) return;
    ev.preventDefault();
    wakeNav();
    if (currentHintKey) dismissedHintKeys.add(currentHintKey);
    if (whisperHint) {
      whisperHint.classList.add("is-hidden");
      whisperHint.style.opacity = "0";
      whisperHint.style.visibility = "hidden";
    }
    selectedLight = null;
    const st = S.stateAt(T, W, H);
    const cam = currentCam(st);
    const proj = S.makeProjector(cam, W, H);
    const [anchorE, anchorN] = proj.toEN(ev.clientX, ev.clientY);
    const factor = ev.deltaY > 0 ? 1.18 : 0.84;
    const nextSpanE = Math.max(240, Math.min(9600, cam.spanE * factor));
    const ratio = nextSpanE / cam.spanE;
    customCam = clampCam({
      e: anchorE + (cam.e - anchorE) * ratio,
      n: anchorN + (cam.n - anchorN) * ratio,
      spanE: nextSpanE,
      spanN: nextSpanE / (W / Math.max(1, H)),
    });
    forceRedraw = true;
    render(performance.now());
  }, { passive: false });

  // Double-click zoom in smoothly (or reset if already very tight)
  stage.addEventListener("dblclick", (ev) => {
    if (!hasBegun) return;
    if (ev.target.closest(".ink-nav") || ev.target === daylineRange || ev.target.closest(".begin-veil")) return;
    const isPortrait = H > W * 1.05;
    if (isInsideDayLine(ev.clientX, ev.clientY, isPortrait)) return;
    selectedLight = null;
    const st = S.stateAt(T, W, H);
    const cam = currentCam(st);
    const proj = S.makeProjector(cam, W, H);
    const [e, n] = proj.toEN(ev.clientX, ev.clientY);
    if (cam.spanE < 420) {
      customCam = null;
    } else {
      customCam = clampCam({ e, n, spanE: Math.max(280, cam.spanE * 0.42), spanN: 200 });
    }
    forceRedraw = true;
    render(performance.now());
  });

  // Wake nav on global keyboard / touch / focus
  window.addEventListener("touchstart", wakeNav, { passive: true });
  if (inkNav) inkNav.addEventListener("focusin", wakeNav);

  // Keyboard shortcuts
  window.addEventListener("keydown", (ev) => {
    wakeNav();
    const activeEl = document.activeElement;
    const inRange = activeEl === daylineRange;

    if (!hasBegun) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        beginFilmFromOpening();
      }
      return;
    }

    if (ev.key === "h" || ev.key === "H") {
      ev.preventDefault();
      setKnowMode(knowTarget < 0.5);
    } else if (ev.key === "Escape") {
      if (knowTarget > 0.5) setKnowMode(false);
      else if (selectedLight) { selectedLight = null; forceRedraw = true; render(performance.now()); }
      else if (mapMenuOpen) setMapMenuOpen(false);
      else if (customCam) { customCam = null; forceRedraw = true; render(performance.now()); }
    } else if (ev.key === "0") {
      customCam = null;
      selectedLight = null;
      forceRedraw = true;
      render(performance.now());
    } else if (ev.key === "+" || ev.key === "=") {
      selectedLight = null;
      const st = S.stateAt(T, W, H);
      const cam = currentCam(st);
      customCam = clampCam({ ...cam, spanE: cam.spanE * 0.72 });
      forceRedraw = true;
      render(performance.now());
    } else if (ev.key === "-" || ev.key === "_") {
      selectedLight = null;
      const st = S.stateAt(T, W, H);
      const cam = currentCam(st);
      customCam = clampCam({ ...cam, spanE: cam.spanE * 1.35 });
      forceRedraw = true;
      render(performance.now());
    } else if (ev.key === "m" || ev.key === "M") {
      if (btnSound) btnSound.click();
    } else if (ev.key === "c" || ev.key === "C") {
      if (btnContours) btnContours.click();
    } else if (ev.key === "ArrowRight" && !inRange) {
      ev.preventDefault();
      stepDelta(+1);
    } else if (ev.key === "ArrowLeft" && !inRange) {
      ev.preventDefault();
      stepDelta(-1);
    } else if (ev.key === " " && activeEl && activeEl.tagName !== "BUTTON" && !inRange) {
      ev.preventDefault();
      togglePlay();
    }
  });

  // Deep link parsing (#step=1..11 or #t=...)
  function applyHash() {
    const raw = (window.location.hash || "").trim();
    if (!raw) return false;
    const stepMatch = raw.match(/^#step=(\d+)$/i);
    if (stepMatch) {
      const stepNum = clamp(parseInt(stepMatch[1], 10) || 1, 1, S.STEP_BOOKMARKS.length);
      jumpToTime(S.STEP_BOOKMARKS[stepNum - 1].t, { clearCam: true, updateHash: false });
      return true;
    }
    const timeMatch = raw.match(/^#t=([0-9]+(?:\.[0-9]+)?)$/i);
    if (timeMatch) {
      const tVal = parseFloat(timeMatch[1]);
      if (Number.isFinite(tVal)) {
        jumpToTime(tVal, { clearCam: true, updateHash: false });
        return true;
      }
    }
    return false;
  }

  window.addEventListener("hashchange", () => {
    applyHash();
  });

  // Deterministic Testing & Inspection API
  window.__pinkie = {
    setCamera(e, n, spanE) {
      selectedLight = null;
      customCam = clampCam({ e, n, spanE, spanN: spanE / (W / Math.max(1, H)) });
      forceRedraw = true;
      render(performance.now());
    },
    resetCamera() {
      customCam = null;
      selectedLight = null;
      forceRedraw = true;
      render(performance.now());
    },
    setKnowMode(on, instant = true) {
      setKnowMode(on, instant);
    },
    setContours(on) {
      showContours = !!on;
      if (btnContours) btnContours.setAttribute("aria-pressed", String(showContours));
      forceRedraw = true;
      render(performance.now());
    },
    setLoupe(x, y, on) {
      if (!on) {
        loupe.active = false;
        loupe.alpha = 0;
        forceRedraw = true;
        render(performance.now());
        return;
      }
      const st = S.stateAt(T, W, H);
      const proj = S.makeProjector(currentCam(st), W, H);
      const [we, wn] = proj.toEN(x, y);
      loupe.active = true;
      loupe.alpha = 1;
      loupe.x = x;
      loupe.y = y;
      loupe.e = we;
      loupe.n = wn;
      loupe.group = findNearestGroup(st, we, wn);
      forceRedraw = true;
      render(performance.now());
    },
    setTime(t) {
      jumpToTime(t, { clearCam: false, updateHash: false, deterministic: true });
    },
    goToStep(stepNum) {
      const idx = clamp((parseInt(stepNum, 10) || 1) - 1, 0, S.STEP_BOOKMARKS.length - 1);
      jumpToTime(S.STEP_BOOKMARKS[idx].t, { clearCam: true, updateHash: true, deterministic: true });
    },
    play() {
      startPlayback();
    },
    pause() {
      pausePlayback();
    },
    setSplitX(x) {
      dismissBeginVeil(true);
      setSplitMode(x);
    },
    selectLight(idx) {
      dismissBeginVeil(true);
      activateOneLight(idx, true);
    },
    getState() {
      const st = S.stateAt(T, W, H);
      return {
        T,
        step: st.step,
        isPlaying,
        knowMix,
        splitX,
        activeVoice: st.activeVoice ? st.activeVoice.id : null,
        figureCount: figuresRenderer ? (figuresRenderer.count || 0) : 0,
        lightCount: S.LIGHTS_8200 ? Math.floor(S.LIGHTS_8200.length / 5) : 0,
        shipCount: S.FLEET_65 ? S.FLEET_65.length : 0,
        warshipCount: S.FLEET_65 ? S.FLEET_65.filter((s) => s.warship).length : 0,
        hillGunCount: S.HILL_GUNS_15 ? S.HILL_GUNS_15.length : 0,
        webgl2: !!(glTerrain && glFigures),
        audioMode: audio ? audio.getMode() : "none",
      };
    },
    getStats() {
      const st = S.stateAt(T, W, H);
      return {
        webgl2: !!(glTerrain && glFigures),
        figureCount: figuresRenderer ? (figuresRenderer.count || 0) : 0,
        lightCount: S.LIGHTS_8200 ? Math.floor(S.LIGHTS_8200.length / 5) : 0,
        shipCount: S.FLEET_65 ? S.FLEET_65.length : 0,
        warshipCount: S.FLEET_65 ? S.FLEET_65.filter((s) => s.warship).length : 0,
        hillGunCount: S.HILL_GUNS_15 ? S.HILL_GUNS_15.length : 0,
        knowMix,
        T,
        step: st.step,
        audioMode: audio ? audio.getMode() : "none",
      };
    },
  };

  window.addEventListener("resize", resize);
  document.fonts.ready.then(() => {
    const hadHash = applyHash();
    if (!hadHash) {
      T = 0.0;
      rmClockT = 0.0;
    }
    resize();
    window.__pinkieReady = true;
    requestAnimationFrame(tick);
  });
})();
