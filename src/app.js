// Main Stage 1 controller: connects pure state(T), WebGL2 terrain shader,
// ground ink layer, WebGL2 instanced figure layer, and overlay ink + zero-chrome interface.
// Supports mouse/touch pan & zoom, Hold-to-look-closer ink ring, pigment-draining "How do we know?",
// accessible keyboard controls, reduced-motion, and deterministic verification hooks.

(function () {
  const S = window.PinkieState;
  const GLTerrain = window.PinkieGLTerrain;
  const GLFigures = window.PinkieGLFigures;
  const Ink = window.PinkieInkLayer;

  const stage = document.getElementById("stage");
  const terrainCanvas = document.getElementById("terrainCanvas");
  const groundCanvas = document.getElementById("groundCanvas");
  const figuresCanvas = document.getElementById("figuresCanvas");
  const overlayCanvas = document.getElementById("overlayCanvas");

  const inkNav = document.getElementById("inkNav");
  const btnPlay = document.getElementById("btnPlay");
  const btnSound = document.getElementById("btnSound");
  const btnKnow = document.getElementById("btnKnow");
  const btnContours = document.getElementById("btnContours");
  const btnResetView = document.getElementById("btnResetView");
  const daylineRange = document.getElementById("daylineRange");
  const whisperHint = document.getElementById("whisperHint");

  // Initialize two clean WebGL2 contexts (terrain + transparent instanced figures)
  const glTerrain = terrainCanvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
  const glFigures = figuresCanvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
  const groundCtx = groundCanvas.getContext("2d");
  const overlayCtx = overlayCanvas.getContext("2d");

  const terrainRenderer = glTerrain ? GLTerrain.createTerrainRenderer(glTerrain) : null;
  const figuresRenderer = glFigures ? GLFigures.createFiguresRenderer(glFigures) : null;

  // Lazy-created offscreen loupe canvases for crisp "Hold to look closer" ink ring (zero startup cost!)
  const loupeSize = 240;
  let loupeCanvas = null, loupeCtx = null;
  let loupeGlTCanvas = null, loupeGlT = null, loupeTerrainR = null;
  let loupeGlFCanvas = null, loupeGlF = null, loupeFiguresR = null;

  function ensureLoupeInit() {
    if (loupeCanvas) return;
    loupeCanvas = document.createElement("canvas");
    loupeCanvas.width = loupeSize * 2;
    loupeCanvas.height = loupeSize * 2;
    loupeCtx = loupeCanvas.getContext("2d");

    loupeGlTCanvas = document.createElement("canvas");
    loupeGlTCanvas.width = loupeSize * 2;
    loupeGlTCanvas.height = loupeSize * 2;
    loupeGlT = loupeGlTCanvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
    loupeTerrainR = loupeGlT ? GLTerrain.createTerrainRenderer(loupeGlT) : null;

    loupeGlFCanvas = document.createElement("canvas");
    loupeGlFCanvas.width = loupeSize * 2;
    loupeGlFCanvas.height = loupeSize * 2;
    loupeGlF = loupeGlFCanvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
    loupeFiguresR = loupeGlF ? GLFigures.createFiguresRenderer(loupeGlF) : null;
    loupe.canvas = loupeCanvas;
  }

  // State
  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  let T = 62.0; // Step 3 (7 am) on the continuous clock
  let reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let knowTarget = 0; // 0 = painted dawn, 1 = "How do we know?" bare paper
  let knowMix = 0;
  let showContours = false;
  let isMuted = false;

  // Dirty-key cache so terrain shader + ground ink only redraw when camera/knowMix/contours/size change
  let lastStaticKey = "";

  // Camera override (null = default Step 3 composition)
  let customCam = null;

  // Hold-to-look-closer loupe state
  let loupe = { active: false, x: 0, y: 0, e: 0, n: 0, alpha: 0, radius: 112, group: null, canvas: null };
  let holdTimer = null;

  // Drag / pinch interaction state
  let isDragging = false;
  let dragStart = null;
  let activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartCam = null;

  // Step 3 audio preview (plays supplied voice/n04.mp3 + voice/n06.mp3 + music/m1.mp3; NEVER plays n05!)
  let activeAudio = [];
  let isPlaying = false;

  function clampCam(c) {
    const minSpanE = 240;
    const maxSpanE = 9600;
    const spanE = Math.max(minSpanE, Math.min(maxSpanE, c.spanE));
    const aspect = W / Math.max(1, H);
    const spanN = spanE / aspect;
    const e = Math.max(331000, Math.min(340500, c.e));
    const n = Math.max(669500, Math.min(675600, c.n));
    return { e, n, spanE, spanN };
  }

  function currentCam(st) {
    return customCam ? clampCam(customCam) : st.camera;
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
    lastStaticKey = "";
    render(performance.now());
  }

  function findNearestGroup(e, n) {
    let best = null, bestD = 360;
    for (const g of S.STEP3_GROUP_CENTERS) {
      const d = Math.hypot(e - g.e, n - g.n);
      if (d < bestD) { bestD = d; best = g; }
    }
    return best;
  }

  // Render crisp magnified close-up (~260 m wide) inside the Hold-to-look-closer ink ring
  function renderLoupe(st, wallTime) {
    if (!loupe.active && loupe.alpha < 0.02) return;
    ensureLoupeInit();
    const L = loupeSize * 2;
    const lpCam = { e: loupe.e, n: loupe.n, spanE: 260, spanN: 260 };
    const lpProj = S.makeProjector(lpCam, loupeSize, loupeSize);

    if (loupeTerrainR) {
      loupeGlT.viewport(0, 0, L, L);
      loupeTerrainR.draw(lpProj, L, L, { knowMix, showContours, isPortrait: false });
    }
    if (loupeFiguresR) {
      loupeGlF.viewport(0, 0, L, L);
      loupeGlF.clearColor(0, 0, 0, 0);
      loupeGlF.clear(loupeGlF.COLOR_BUFFER_BIT);
      loupeFiguresR.draw(lpProj, L, L, { knowMix, wallTime, reducedMotion });
    }

    loupeCtx.setTransform(1, 0, 0, 1, 0, 0);
    loupeCtx.clearRect(0, 0, L, L);
    if (loupeTerrainR) loupeCtx.drawImage(loupeGlTCanvas, 0, 0, L, L);
    loupeCtx.save();
    loupeCtx.setTransform(2, 0, 0, 2, 0, 0);
    Ink.drawGroundInk(loupeCtx, lpProj, loupeSize, loupeSize, st, { knowMix, isPortrait: false });
    loupeCtx.restore();
    if (loupeFiguresR) loupeCtx.drawImage(loupeGlFCanvas, 0, 0, L, L);
  }

  function syncContextualCopy(isPortrait, isClose) {
    btnResetView.hidden = !customCam;
    if (knowTarget > 0.5 && isPortrait) {
      whisperHint.classList.add("is-hidden");
    } else if (knowTarget > 0.5) {
      whisperHint.textContent = "Scroll to inspect the evidence closer";
      whisperHint.classList.remove("is-hidden");
    } else if (isPortrait) {
      whisperHint.textContent = "Hold anywhere to look closer, or pinch to zoom";
      whisperHint.classList.remove("is-hidden");
    } else if (isClose) {
      whisperHint.textContent = "Scroll out to return to the valley";
      whisperHint.classList.remove("is-hidden");
    } else {
      whisperHint.textContent = "Hold anywhere to look closer, or scroll to zoom";
      whisperHint.classList.remove("is-hidden");
    }
  }

  function render(nowMs) {
    const wallTime = nowMs * 0.001;
    const isPortrait = H > W * 1.05;
    const st = S.stateAt(T, W, H);
    const cam = currentCam(st);
    const proj = S.makeProjector(cam, W, H);
    const isClose = proj.spanE < 1200;
    const fbW = terrainCanvas.width;
    const fbH = terrainCanvas.height;

    syncContextualCopy(isPortrait, isClose);

    const staticKey = `${fbW}|${fbH}|${cam.e.toFixed(1)}|${cam.n.toFixed(1)}|${cam.spanE.toFixed(1)}|${knowMix.toFixed(3)}|${showContours ? 1 : 0}`;
    if (staticKey !== lastStaticKey) {
      lastStaticKey = staticKey;
      // 1. WebGL2 screen-resolution rag paper, watercolour washes, east-dawn relief & shadows, Esk mist
      if (terrainRenderer) {
        terrainRenderer.draw(proj, fbW, fbH, { knowMix, showContours, isPortrait, dpr });
      } else {
        groundCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        groundCtx.fillStyle = "#EDE4D0";
        groundCtx.fillRect(0, 0, W, H);
      }

      // 2. Ground ink + bespoke full-retina close-up art (dissolved cleanly above lower folio caption & Day Line!)
      groundCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      Ink.drawGroundInk(groundCtx, proj, W, H, st, { knowMix, isPortrait });
    }

    // 3. WebGL2 instanced Callot pen-and-wash overview figures & sheared directional dawn shadows
    if (figuresRenderer) {
      glFigures.clearColor(0, 0, 0, 0);
      glFigures.clear(glFigures.COLOR_BUFFER_BIT);
      figuresRenderer.draw(proj, fbW, fbH, { knowMix, wallTime, reducedMotion, isPortrait, dpr });
    }

    // Optional live Hold-to-look-closer ring render
    if (loupe.alpha > 0.02) {
      renderLoupe(st, wallTime);
    }

    // 4. Overlay ink (banners, <= 3 ground labels, caption, Day Line, bare-paper "How do we know?" notes, loupe ring)
    overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Ink.drawOverlayInk(overlayCtx, proj, W, H, st, {
      knowMix,
      isPortrait,
      loupe: loupe.alpha > 0.02 ? loupe : null,
    });
  }

  // Animation loop for smooth transitions (knowMix drain, loupe ring) without wasting phone battery when still
  let lastTs = performance.now();
  function tick(ts) {
    const dt = Math.min(0.05, (ts - lastTs) * 0.001);
    lastTs = ts;

    let dirty = false;
    const knowStep = reducedMotion ? 1.0 : Math.min(1, dt * 4.2);
    if (Math.abs(knowTarget - knowMix) > 0.002) {
      knowMix += (knowTarget - knowMix) * knowStep;
      if (Math.abs(knowTarget - knowMix) <= 0.003) knowMix = knowTarget;
      dirty = true;
    }

    const lpTarget = loupe.active ? 1 : 0;
    if (Math.abs(lpTarget - loupe.alpha) > 0.005) {
      loupe.alpha += (lpTarget - loupe.alpha) * Math.min(1, dt * 10.0);
      if (Math.abs(lpTarget - loupe.alpha) <= 0.005) loupe.alpha = lpTarget;
      dirty = true;
    }

    if (dirty) render(ts);
    requestAnimationFrame(tick);
  }

  // Controls
  function setKnowMode(on, instant = false) {
    knowTarget = on ? 1 : 0;
    if (instant || reducedMotion) knowMix = knowTarget;
    btnKnow.setAttribute("aria-pressed", String(!!on));
    render(performance.now());
  }

  function stopStage1Audio() {
    isPlaying = false;
    activeAudio.forEach((a) => { a.pause(); a.onended = null; });
    activeAudio = [];
    btnPlay.textContent = "▸ Play";
    btnPlay.setAttribute("aria-pressed", "false");
  }

  function togglePlay() {
    if (isPlaying) { stopStage1Audio(); return; }
    // Stage 1 preview: plays Step 3's supplied voice lines (n04 -> n06, intentionally omitting n05 per ART_DIRECTION.md)
    // quietly over music/m1.mp3 (~20 dB below voice)
    isPlaying = true;
    btnPlay.textContent = "Pause";
    btnPlay.setAttribute("aria-pressed", "true");
    const m1 = new Audio("music/m1.mp3");
    m1.volume = 0.10;
    m1.muted = isMuted;
    m1.loop = true;
    m1.play().catch(() => {});
    activeAudio.push(m1);

    const queue = ["voice/n04.mp3", "voice/n06.mp3"];
    let idx = 0;
    function playNext() {
      if (!isPlaying || idx >= queue.length) { stopStage1Audio(); return; }
      const v = new Audio(queue[idx++]);
      v.volume = 1.0;
      v.muted = isMuted;
      v.onended = playNext;
      v.onerror = playNext;
      v.play().catch(() => stopStage1Audio());
      activeAudio.push(v);
    }
    playNext();
  }

  btnPlay.addEventListener("click", togglePlay);
  btnSound.addEventListener("click", () => {
    isMuted = !isMuted;
    activeAudio.forEach((a) => { a.muted = isMuted; });
    btnSound.textContent = isMuted ? "Sound off" : "Sound on";
    btnSound.setAttribute("aria-pressed", String(isMuted));
  });
  btnKnow.addEventListener("click", () => setKnowMode(knowTarget < 0.5));
  btnContours.addEventListener("click", () => {
    showContours = !showContours;
    btnContours.setAttribute("aria-pressed", String(showContours));
    render(performance.now());
  });
  btnResetView.addEventListener("click", () => {
    customCam = null;
    render(performance.now());
  });

  // Pointer pan, zoom, double-click zoom, and Hold-to-look-closer ink ring
  function cancelHold() {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    loupe.active = false;
  }

  stage.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest(".ink-nav") || ev.target === daylineRange) return;
    whisperHint.classList.add("is-hidden");
    stage.setPointerCapture(ev.pointerId);
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    const st = S.stateAt(T, W, H);
    const cam = currentCam(st);
    const proj = S.makeProjector(cam, W, H);

    if (activePointers.size === 1) {
      isDragging = true;
      dragStart = { x: ev.clientX, y: ev.clientY, cam: { ...cam }, moved: false };
      stage.classList.add("is-dragging");

      // Hold-to-look-closer after 340 ms stationary press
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
          loupe.group = findNearestGroup(we, wn);
        }
      }, 340);
    } else if (activePointers.size === 2) {
      cancelHold();
      isDragging = false;
      const pts = [...activePointers.values()];
      pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartCam = { ...cam };
    }
  });

  stage.addEventListener("pointermove", (ev) => {
    if (!activePointers.has(ev.pointerId)) return;
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (loupe.active) {
      const st = S.stateAt(T, W, H);
      const proj = S.makeProjector(currentCam(st), W, H);
      const [we, wn] = proj.toEN(ev.clientX, ev.clientY);
      loupe.x = ev.clientX;
      loupe.y = ev.clientY;
      loupe.e = we;
      loupe.n = wn;
      loupe.group = findNearestGroup(we, wn);
      return;
    }

    if (activePointers.size === 2 && pinchStartCam && pinchStartDist > 10) {
      const pts = [...activePointers.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const factor = pinchStartDist / Math.max(10, dist);
      customCam = clampCam({ ...pinchStartCam, spanE: pinchStartCam.spanE * factor });
      render(performance.now());
      return;
    }

    if (isDragging && dragStart) {
      const dx = ev.clientX - dragStart.x;
      const dy = ev.clientY - dragStart.y;
      if (Math.hypot(dx, dy) > 6) {
        dragStart.moved = true;
        cancelHold();
      }
      if (dragStart.moved) {
        const pxPerM = W / dragStart.cam.spanE;
        customCam = clampCam({
          ...dragStart.cam,
          e: dragStart.cam.e - dx / pxPerM,
          n: dragStart.cam.n + dy / pxPerM,
        });
        render(performance.now());
      }
    }
  });

  function onPointerUp(ev) {
    activePointers.delete(ev.pointerId);
    cancelHold();
    if (activePointers.size === 0) {
      isDragging = false;
      dragStart = null;
      stage.classList.remove("is-dragging");
    }
  }
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointercancel", onPointerUp);

  // Cursor-anchored mouse-wheel zoom
  stage.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    whisperHint.classList.add("is-hidden");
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
    render(performance.now());
  }, { passive: false });

  // Double-click zoom in smoothly (or reset if already very tight)
  stage.addEventListener("dblclick", (ev) => {
    if (ev.target.closest(".ink-nav") || ev.target === daylineRange) return;
    const st = S.stateAt(T, W, H);
    const cam = currentCam(st);
    const proj = S.makeProjector(cam, W, H);
    const [e, n] = proj.toEN(ev.clientX, ev.clientY);
    if (cam.spanE < 420) {
      customCam = null;
    } else {
      customCam = clampCam({ e, n, spanE: Math.max(280, cam.spanE * 0.42), spanN: 200 });
    }
    render(performance.now());
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (ev) => {
    if (ev.key === "h" || ev.key === "H") {
      ev.preventDefault();
      setKnowMode(knowTarget < 0.5);
    } else if (ev.key === "Escape") {
      if (knowTarget > 0.5) setKnowMode(false);
      else if (customCam) { customCam = null; render(performance.now()); }
    } else if (ev.key === "0") {
      customCam = null;
      render(performance.now());
    } else if (ev.key === "+" || ev.key === "=") {
      const st = S.stateAt(T, W, H);
      const cam = currentCam(st);
      customCam = clampCam({ ...cam, spanE: cam.spanE * 0.72 });
      render(performance.now());
    } else if (ev.key === "-" || ev.key === "_") {
      const st = S.stateAt(T, W, H);
      const cam = currentCam(st);
      customCam = clampCam({ ...cam, spanE: cam.spanE * 1.35 });
      render(performance.now());
    } else if (ev.key === "m" || ev.key === "M") {
      btnSound.click();
    } else if (ev.key === " " && document.activeElement.tagName !== "BUTTON") {
      ev.preventDefault();
      togglePlay();
    }
  });

  // Deterministic inspection API for Stage 1 screenshots & automated checks
  window.__pinkie = {
    setCamera(e, n, spanE) {
      customCam = clampCam({ e, n, spanE, spanN: spanE / (W / Math.max(1, H)) });
      render(performance.now());
    },
    resetCamera() {
      customCam = null;
      render(performance.now());
    },
    setKnowMode(on, instant = true) {
      setKnowMode(on, instant);
    },
    setContours(on) {
      showContours = !!on;
      btnContours.setAttribute("aria-pressed", String(showContours));
      render(performance.now());
    },
    setLoupe(x, y, on) {
      if (!on) { loupe.active = false; loupe.alpha = 0; render(performance.now()); return; }
      const st = S.stateAt(T, W, H);
      const proj = S.makeProjector(currentCam(st), W, H);
      const [we, wn] = proj.toEN(x, y);
      loupe.active = true; loupe.alpha = 1;
      loupe.x = x; loupe.y = y; loupe.e = we; loupe.n = wn;
      loupe.group = findNearestGroup(we, wn);
      render(performance.now());
    },
    getStats() {
      return {
        webgl2: !!(glTerrain && glFigures),
        figureCount: figuresRenderer ? figuresRenderer.count : 0,
        shipCount: S.FLEET_65.length,
        warshipCount: S.FLEET_65.filter((s) => s.warship).length,
        knowMix,
      };
    },
  };

  window.addEventListener("resize", resize);
  document.fonts.ready.then(() => {
    resize();
    window.__pinkieReady = true;
    requestAnimationFrame(tick);
  });
})();
