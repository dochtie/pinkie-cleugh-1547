// Main interactive controller for Battle of Pinkie Cleugh (1547) 2D Painted Map Simulation
// Full browser cartographic controls: drag-pan, wheel/pinch zoom, hover/click dossiers,
// 1547 ⇄ Today comparison slider, map layers, full-map theatre mode, Step 7 charge scrubber,
// URL hash deep-linking, and strictly supplied offline audio (voice/, music/, sfx/).

(function () {
  const battleData = window.PINKIE_BATTLE_DATA;
  const audioManifest = window.PINKIE_AUDIO_MANIFEST;
  const stepsMeta = window.PINKIE_STEPS_META;
  const landmarksMeta = window.PINKIE_LANDMARKS || [];

  // DOM refs
  const appRoot = document.getElementById("appRoot");
  const canvas = document.getElementById("mapCanvas");
  const ctx = canvas.getContext("2d");
  const mapStage = document.getElementById("mapStage");

  const theatreBanner = document.getElementById("theatreBanner");
  const theatreTitle = document.getElementById("theatreTitle");
  const btnExitTheatre = document.getElementById("btnExitTheatre");

  const clockLabel = document.getElementById("clockLabel");
  const clockHourHand = document.getElementById("clockHourHand");
  const clockMinHand = document.getElementById("clockMinHand");
  const samplePill = document.getElementById("samplePill");

  const btnZoomIn = document.getElementById("btnZoomIn");
  const btnZoomOut = document.getElementById("btnZoomOut");
  const btnRecenter = document.getElementById("btnRecenter");
  const btnThenNow = document.getElementById("btnThenNow");
  const btnLayers = document.getElementById("btnLayers");
  const btnTheatre = document.getElementById("btnTheatre");

  const thenNowPopover = document.getElementById("thenNowPopover");
  const closeThenNow = document.getElementById("closeThenNow");
  const thenNowSlider = document.getElementById("thenNowSlider");
  const thenNowPct = document.getElementById("thenNowPct");

  const layersPopover = document.getElementById("layersPopover");
  const closeLayers = document.getElementById("closeLayers");
  const chkContours = document.getElementById("chkContours");
  const chkLabels = document.getElementById("chkLabels");
  const chkArrows = document.getElementById("chkArrows");

  const mapHoverTip = document.getElementById("mapHoverTip");
  const groupPopover = document.getElementById("groupPopover");
  const groupPopoverKicker = document.getElementById("groupPopoverKicker");
  const groupPopoverTitle = document.getElementById("groupPopoverTitle");
  const groupPopoverBody = document.getElementById("groupPopoverBody");
  const groupPopoverClose = document.getElementById("groupPopoverClose");
  const groupPopoverZoom = document.getElementById("groupPopoverZoom");

  const chargeStudio = document.getElementById("chargeStudio");
  const phoneChargeMount = document.getElementById("phoneChargeMount");
  const btnChargePlay = document.getElementById("btnChargePlay");
  const btnChargeSlow = document.getElementById("btnChargeSlow");
  const chargeSlider = document.getElementById("chargeSlider");
  const chargePhaseName = document.getElementById("chargePhaseName");
  const chargeBeats = document.getElementById("chargeBeats");

  const stepKicker = document.getElementById("stepKicker");
  const stepBadge = document.getElementById("stepBadge");
  const stepTitle = document.getElementById("stepTitle");
  const stepBody = document.getElementById("stepBody");
  const pattenQuoteEl = document.getElementById("pattenQuote");
  const pattenQuoteText = document.getElementById("pattenQuoteText");
  const pattenQuoteAttr = document.getElementById("pattenQuoteAttr");
  const captionStrip = document.getElementById("captionStrip");
  const captionSpeaker = document.getElementById("captionSpeaker");
  const captionText = document.getElementById("captionText");
  const exploreChips = document.getElementById("exploreChips");
  const reviewNote = document.getElementById("reviewNote");

  const timelineEl = document.getElementById("timeline");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnPlay = document.getElementById("btnPlay");
  const btnPlayLabel = document.getElementById("btnPlayLabel");
  const btnPlayIcon = document.getElementById("btnPlayIcon");
  const btnMute = document.getElementById("btnMute");
  const btnMuteIcon = document.getElementById("btnMuteIcon");
  const btnMotion = document.getElementById("btnMotion");
  const btnKnow = document.getElementById("btnKnow");

  const knowModal = document.getElementById("knowModal");
  const knowClose = document.getElementById("knowClose");
  const knowModalTitle = document.getElementById("knowModalTitle");
  const knowKnownList = document.getElementById("knowKnownList");
  const knowGuessText = document.getElementById("knowGuessText");
  const knowQuestionText = document.getElementById("knowQuestionText");

  // Pre-render museum-grade painted base map once for silky 60fps desktop & mobile pan/zoom
  const baseMap = window.PinkieMapPainter.buildBaseMap(battleData);
  const WORLD = baseMap.world;

  // ── Core App State ──
  let currentStepIdx = 0; // 0..10 (Steps 1..11)
  let reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isMuted = false;
  let isPlayingAudio = false;
  let theatreMode = false;

  // Map Layers & Interactive Comparison State
  let showContours = false;
  let showLabels = true;
  let showArrows = true;
  let userTodayAlpha = 0; // 0..1 manual "1547 ⇄ Today" slider value

  // Interactive Camera State (world metres)
  let cam = { ...stepsMeta[0].camera };
  let camStart = { ...stepsMeta[0].camera };
  let camTarget = { ...stepsMeta[0].camera };
  let camTransitionT = 1;
  let userHasCustomView = false;
  let lastFrameTs = performance.now();

  // Step 7 Hedgehog Charge Studio State
  let hedgehogElapsed = 0;
  let hedgehogPaused = false;
  let hedgehogSlow = false;
  let forcedHedgehogPhase = null; // non-null when user scrubs or deterministic test hooks set phase
  const HEDGEHOG_CYCLE_SEC = 16.0;

  // Hover & Selection State
  let hoveredTarget = null;
  let selectedTarget = null;
  let lastPointerClient = { x: 0, y: 0 };

  // Audio playback manager (sound starts ONLY after pressing Play)
  let activeVoiceEl = null;
  let activeMusicEl = null;
  let activeSfxEls = [];
  let voiceQueue = [];
  let voiceQueueIdx = 0;
  let sfxTimers = [];

  // Index voice lines per step (numeric filename order fixes p18 appearing before n17 in manifest)
  const voiceByStep = {};
  for (const item of audioManifest.files) {
    if (item.step !== undefined) {
      if (!voiceByStep[item.step]) voiceByStep[item.step] = [];
      voiceByStep[item.step].push(item);
    }
  }
  for (const k of Object.keys(voiceByStep)) {
    voiceByStep[k].sort((a, b) => {
      const na = parseInt((a.file.match(/(\d+)/) || [0, 0])[1], 10);
      const nb = parseInt((b.file.match(/(\d+)/) || [0, 0])[1], 10);
      return na - nb;
    });
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Keep camera comfortably inside the painted East Lothian map bounds
  function clampCamera(c) {
    const minSpanE = 340, maxSpanE = 9400;
    const minSpanN = 260, maxSpanN = 6800;
    const spanE = clamp(c.spanE, minSpanE, maxSpanE);
    const spanN = clamp(c.spanN, minSpanN, maxSpanN);
    const padE = Math.min(spanE * 0.25, 1600);
    const padN = Math.min(spanN * 0.25, 1400);
    const e = clamp(c.e, WORLD.west + padE, WORLD.east - padE);
    const n = clamp(c.n, WORLD.south + padN, WORLD.north - padN);
    return { e, n, spanE, spanN };
  }

  function setCustomViewFlag(flag) {
    userHasCustomView = flag;
    btnRecenter.classList.toggle("needs-recenter", flag);
  }

  function animateCameraTo(targetCam, instant = false) {
    camStart = { ...cam };
    camTarget = clampCamera(targetCam);
    camTransitionT = (instant || reducedMotion) ? 1 : 0;
    if (camTransitionT >= 1) cam = { ...camTarget };
  }

  // ── Audio Playback (Strictly Supplied Files Only) ──
  function stopAudio() {
    isPlayingAudio = false;
    sfxTimers.forEach(clearTimeout);
    sfxTimers = [];
    if (activeVoiceEl) {
      activeVoiceEl.onended = null;
      activeVoiceEl.onerror = null;
      activeVoiceEl.pause();
      activeVoiceEl = null;
    }
    if (activeMusicEl) {
      activeMusicEl.pause();
      activeMusicEl = null;
    }
    for (const s of activeSfxEls) s.pause();
    activeSfxEls = [];
    voiceQueue = [];
    voiceQueueIdx = 0;
    captionStrip.hidden = true;
    updatePlayButtonUI();
  }

  function applyMuteState() {
    if (activeVoiceEl) activeVoiceEl.muted = isMuted;
    if (activeMusicEl) activeMusicEl.muted = isMuted;
    for (const s of activeSfxEls) s.muted = isMuted;
    btnMute.setAttribute("aria-pressed", String(isMuted));
    btnMute.title = isMuted ? "Unmute sound (M)" : "Mute sound (M)";
    btnMuteIcon.innerHTML = isMuted
      ? '<path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'
      : '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
  }

  function updatePlayButtonUI() {
    btnPlayLabel.textContent = isPlayingAudio ? "Pause" : "Play";
    btnPlay.setAttribute("aria-pressed", String(isPlayingAudio));
    btnPlayIcon.innerHTML = isPlayingAudio
      ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
      : '<polygon points="6 4 20 12 6 20 6 4"/>';
  }

  function playCurrentStepAudio() {
    stopAudio();
    const stepNum = stepsMeta[currentStepIdx].step;
    const lines = voiceByStep[stepNum] || [];
    if (!lines.length) return;

    isPlayingAudio = true;
    voiceQueue = lines;
    voiceQueueIdx = 0;
    updatePlayButtonUI();

    if (stepNum === 7) {
      forcedHedgehogPhase = null;
      hedgehogPaused = false;
      hedgehogElapsed = 0;
      syncChargeStudioUI(0);

      const music = new Audio("music/m3.mp3");
      music.volume = 0.10; // ~20 dB quieter than voice
      music.muted = isMuted;
      music.loop = true;
      music.play().catch(() => {});
      activeMusicEl = music;

      const cav = new Audio("sfx/cavalry.mp3");
      cav.volume = 0.22;
      cav.muted = isMuted;
      cav.play().catch(() => {});
      activeSfxEls.push(cav);

      sfxTimers.push(setTimeout(() => {
        if (!isPlayingAudio || stepsMeta[currentStepIdx].step !== 7) return;
        const clash = new Audio("sfx/clash.mp3");
        clash.volume = 0.20;
        clash.muted = isMuted;
        clash.play().catch(() => {});
        activeSfxEls.push(clash);
      }, 5500));
    }

    playNextVoiceLine();
  }

  function playNextVoiceLine() {
    if (!isPlayingAudio || voiceQueueIdx >= voiceQueue.length) {
      stopAudio();
      return;
    }
    const line = voiceQueue[voiceQueueIdx];
    captionStrip.hidden = false;
    captionSpeaker.textContent = line.speaker === "William Patten (quoted)" ? "William Patten (1548)" : "Narrator";
    captionText.textContent = line.text;

    const audio = new Audio(line.file);
    audio.volume = 1.0;
    audio.muted = isMuted;
    activeVoiceEl = audio;

    audio.onended = () => {
      voiceQueueIdx++;
      playNextVoiceLine();
    };
    audio.onerror = () => {
      captionText.textContent = `[Could not play ${line.file}] ${line.text}`;
      voiceQueueIdx++;
      sfxTimers.push(setTimeout(playNextVoiceLine, 2200));
    };
    audio.play().catch(() => stopAudio());
  }

  // ── Responsive Placement of Step 7 Charge Scrubber (Map on Desktop, Panel Top on Phone) ──
  function placeChargeStudio() {
    const isDesktop = window.innerWidth >= 900;
    if (isDesktop) {
      if (chargeStudio.parentElement !== mapStage) {
        mapStage.appendChild(chargeStudio);
      }
      chargeStudio.classList.add("charge-studio-host-map");
    } else {
      if (chargeStudio.parentElement !== phoneChargeMount) {
        phoneChargeMount.appendChild(chargeStudio);
      }
      chargeStudio.classList.remove("charge-studio-host-map");
    }
  }

  function phaseBeatLabel(t) {
    if (t < 0.17) return "Bracing pikes";
    if (t < 0.36) return "Cavalry charge";
    if (t < 0.58) return "Ditch & impact";
    return "Charge breaks";
  }

  function syncChargeStudioUI(t) {
    const clampedT = clamp(t, 0, 1);
    chargeSlider.value = String(Math.round(clampedT * 1000));
    chargePhaseName.textContent = phaseBeatLabel(clampedT);
    const paused = hedgehogPaused || reducedMotion || forcedHedgehogPhase !== null;
    btnChargePlay.textContent = paused ? "Play" : "Pause";
    btnChargeSlow.classList.toggle("is-active", hedgehogSlow);
    btnChargeSlow.setAttribute("aria-pressed", String(hedgehogSlow));

    const beatIdx = clampedT < 0.17 ? 0 : (clampedT < 0.36 ? 1 : (clampedT < 0.58 ? 2 : 3));
    const beatBtns = chargeBeats.querySelectorAll(".charge-beat-btn");
    beatBtns.forEach((b, i) => b.classList.toggle("active", i === beatIdx));
  }

  // ── Interactive Hit-Testing Targets (Troop Divisions + Verified Landmarks) ──
  function getActiveStepTargets() {
    const meta = stepsMeta[currentStepIdx];
    const stepData = battleData.steps[currentStepIdx];
    const targets = [];

    // 1. Active military divisions (with dynamic positions during Step 7 charge!)
    if (meta.showArmies) {
      const s6 = battleData.steps[5].groups;
      const t7 = getCurrentHedgehogPhase();
      const chargeFwd = 1 - Math.pow(1 - clamp((t7 - 0.04) / 0.38, 0, 1), 3);
      const recoilT = clamp((t7 - 0.56) / 0.30, 0, 1);
      const recoil = recoilT < 0.5 ? 2 * recoilT * recoilT : 1 - Math.pow(-2 * recoilT + 2, 2) / 2;

      for (const [gid, g] of Object.entries(stepData.groups)) {
        if (!g.blocks || !g.blocks.length) continue;
        const gm = battleData.groups[gid];
        let minE = Infinity, maxE = -Infinity, minN = Infinity, maxN = -Infinity;
        for (let i = 0; i < g.blocks.length; i++) {
          let be = g.blocks[i][0], bn = g.blocks[i][1];
          if (meta.step === 7 && gid === "grey" && i < 10 && s6.grey && s6.grey.blocks[i]) {
            const b0 = s6.grey.blocks[i];
            be = lerp(b0[0], be, chargeFwd) + recoil * 190;
            bn = lerp(b0[1], bn, chargeFwd) + recoil * (i >= 6 ? 78 : -40);
          }
          if (be < minE) minE = be;
          if (be > maxE) maxE = be;
          if (bn < minN) minN = bn;
          if (bn > maxN) maxN = bn;
        }
        const ce = (minE + maxE) * 0.5;
        const cn = (minN + maxN) * 0.5;
        const rx = Math.max(95, (maxE - minE) * 0.58 + 55);
        const ry = Math.max(95, (maxN - minN) * 0.58 + 55);
        targets.push({
          id: "grp_" + gid,
          gid,
          kind: "group",
          e: ce, n: cn, rx, ry,
          title: gm.name,
          kicker: `${gm.side} · about ${gm.people.toLocaleString()} soldiers`,
          side: gm.side === "Scots" ? "scots" : "english",
          about: gm.about,
          zoomSpan: Math.max(760, Math.max(rx, ry) * 4.4)
        });
      }
    }

    // 2. Verified historical landmarks
    for (const lm of landmarksMeta) {
      if (lm.minStep && meta.step < lm.minStep) continue;
      if (lm.maxStep && meta.step > lm.maxStep) continue;
      targets.push({
        id: "lm_" + lm.id,
        kind: "landmark",
        e: lm.e, n: lm.n, rx: lm.rx, ry: lm.ry,
        title: lm.title,
        kicker: lm.kicker,
        side: "landmark",
        about: lm.about,
        zoomSpan: lm.zoomSpan || 1400
      });
    }

    return targets;
  }

  function findInteractiveTarget(worldE, worldN, pxPerMetre) {
    const targets = getActiveStepTargets();
    const minHitM = 28 / Math.max(0.08, pxPerMetre);
    let best = null;
    let bestScore = Infinity;

    for (const t of targets) {
      const rx = Math.max(t.rx, minHitM);
      const ry = Math.max(t.ry, minHitM);
      const normDist = Math.hypot((worldE - t.e) / rx, (worldN - t.n) / ry);
      if (normDist <= 1.05 && normDist < bestScore) {
        bestScore = normDist;
        best = t;
      }
    }
    return best;
  }

  function showDossier(target) {
    selectedTarget = target;
    if (!target) {
      groupPopover.hidden = true;
      return;
    }
    groupPopoverKicker.textContent = target.kicker || "";
    groupPopoverTitle.textContent = target.title;
    groupPopoverTitle.className = "group-popover-title " + (target.side || "landmark");
    groupPopoverBody.textContent = target.about;
    groupPopover.hidden = false;
  }

  // Populate clickable "Inspect on the field" chips in the Story Folio Panel
  function populateExploreChips() {
    const meta = stepsMeta[currentStepIdx];
    const allTargets = getActiveStepTargets();
    const byId = new Map(allTargets.map((t) => [t.id, t]));

    let wantedIds = [];
    if (meta.step === 1 || meta.step === 2) {
      wantedIds = ["lm_faside", "lm_inveresk", "lm_eskBridge", "lm_prestonpans"];
    } else if (meta.step === 3 || meta.step === 4) {
      wantedIds = ["grp_angus", "grp_arran", "grp_argyll", "grp_somerset", "grp_grey", "lm_eskBridge", "lm_faside"];
    } else if (meta.step === 5) {
      wantedIds = ["grp_argyll", "grp_angus", "grp_somerset", "grp_grey", "lm_faside"];
    } else if (meta.step === 6) {
      wantedIds = ["grp_angus", "grp_grey", "grp_warwick", "lm_crossDitch", "lm_faside"];
    } else if (meta.step === 7) {
      wantedIds = ["grp_angus", "grp_grey", "lm_crossDitch", "grp_warwick", "grp_somerset", "grp_arran", "lm_faside"];
    } else if (meta.step === 8) {
      wantedIds = ["grp_hack", "grp_gamboa", "grp_angus", "grp_warwick", "lm_faside"];
    } else if (meta.step === 9) {
      wantedIds = ["grp_grey", "grp_bulmer", "grp_somerset", "lm_eskBridge", "lm_inveresk"];
    } else {
      wantedIds = ["lm_inveresk", "lm_faside", "lm_eskBridge", "lm_prestonpans"];
    }

    exploreChips.innerHTML = "";
    for (const id of wantedIds) {
      const t = byId.get(id);
      if (!t) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "explore-chip " + t.side;
      const shortName = t.title
        .replace(/^The Earl of /, "")
        .replace(/^The Duke of /, "")
        .replace(/’s men$/, "")
        .replace(/’s heavy cavalry$/, "’s cavalry")
        .replace(/ & Fallow Field$/, "");
      btn.innerHTML = `<span class="chip-dot" aria-hidden="true"></span><span>${shortName}</span>`;
      btn.addEventListener("click", () => {
        showDossier(t);
        setCustomViewFlag(true);
        const spanE = Math.min(cam.spanE, t.zoomSpan || 1400);
        animateCameraTo({ e: t.e, n: t.n, spanE, spanN: spanE * 0.72 }, false);
      });
      exploreChips.appendChild(btn);
    }
  }

  // ── Timeline & Chapter Navigation ──
  function buildTimeline() {
    timelineEl.innerHTML = "";
    stepsMeta.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "timeline-btn" + (m.isStyleSample ? " is-sample" : "");
      btn.title = `Step ${m.step} (${m.timeLabel}): ${m.title}`;
      btn.setAttribute("aria-label", `Jump to step ${m.step}: ${m.title}`);
      btn.addEventListener("click", () => goToStep(idx));
      timelineEl.appendChild(btn);
    });
  }

  function updateClockDial(hourVal, labelText) {
    clockLabel.textContent = labelText;
    const hAngle = ((hourVal % 12) / 12) * 360;
    const mAngle = ((hourVal % 1) * 360);
    clockHourHand.setAttribute("transform", `rotate(${hAngle} 12 12)`);
    clockMinHand.setAttribute("transform", `rotate(${mAngle} 12 12)`);
  }

  function updateThenNowUI(val0to100) {
    const v = clamp(Math.round(val0to100), 0, 100);
    userTodayAlpha = v / 100;
    thenNowSlider.value = String(v);
    thenNowPct.textContent = `${v}%`;
    btnThenNow.classList.toggle("is-active", v > 0 || !thenNowPopover.hidden);
    btnThenNow.setAttribute("aria-pressed", String(v > 0));
  }

  function goToStep(idx, instantCam = false) {
    const clamped = Math.max(0, Math.min(stepsMeta.length - 1, idx));
    stopAudio();
    showDossier(null);
    hoveredTarget = null;
    mapHoverTip.hidden = true;

    currentStepIdx = clamped;
    const meta = stepsMeta[currentStepIdx];
    appRoot.classList.toggle("is-step7", meta.step === 7);

    if (meta.isStyleSample) {
      hedgehogElapsed = 0;
      forcedHedgehogPhase = null;
      hedgehogPaused = false;
      chargeStudio.hidden = false;
      syncChargeStudioUI(reducedMotion ? 0.46 : 0);
    } else {
      chargeStudio.hidden = true;
    }

    // Sync Today overlay default on Step 11 (user can still adjust via Then & Now slider on any step!)
    if (meta.showModernOverlay) {
      updateThenNowUI(100);
    } else if (userTodayAlpha === 1 && stepsMeta[currentStepIdx].step !== 11) {
      updateThenNowUI(0);
    }

    // Camera glides cleanly to curated chapter view
    setCustomViewFlag(false);
    animateCameraTo(meta.camera, instantCam);

    // Update URL hash cleanly for classroom bookmarking & native browser navigation
    const desiredHash = `#step=${meta.step}`;
    if (window.location.hash !== desiredHash) {
      try { history.replaceState(null, "", desiredHash); } catch (_) {}
    }

    // Update story folio text
    stepKicker.textContent = `Step ${meta.step} of ${stepsMeta.length} · ${meta.timeLabel}`;
    stepTitle.textContent = meta.title;
    stepBody.textContent = meta.body;
    theatreTitle.textContent = `Step ${meta.step} · ${meta.title} (${meta.timeLabel})`;

    if (meta.isStyleSample) {
      stepBadge.hidden = false;
      stepBadge.textContent = "Animated Style Sample";
      samplePill.textContent = "Style Sample: The Hedgehog";
      samplePill.classList.remove("jump-pill");
      reviewNote.innerHTML = "<strong>Style sample (Step 7):</strong> Drag to pan, scroll/pinch to zoom right into Angus’s pikes, scrub the charge bar, or press <strong>Play</strong> for voice, music and SFX.";
    } else {
      stepBadge.hidden = true;
      samplePill.textContent = "Jump to Style Sample (Step 7) →";
      samplePill.classList.add("jump-pill");
      reviewNote.innerHTML = "<strong>Interactive map preview:</strong> Drag, zoom, toggle <strong>1547 &harr; Today</strong>, or jump to <strong>Step 7 (The hedgehog)</strong> for the finished animated clash.";
    }

    if (meta.quote) {
      pattenQuoteEl.hidden = false;
      pattenQuoteText.textContent = meta.quote.text;
      pattenQuoteAttr.textContent = `— ${meta.quote.attribution}`;
    } else {
      pattenQuoteEl.hidden = true;
    }

    updateClockDial(meta.clockHour, meta.timeLabel);
    populateExploreChips();

    const btns = timelineEl.querySelectorAll(".timeline-btn");
    btns.forEach((b, i) => {
      b.classList.toggle("active", i === currentStepIdx);
      b.classList.toggle("visited", i < currentStepIdx);
      b.setAttribute("aria-current", i === currentStepIdx ? "step" : "false");
    });

    btnPrev.disabled = currentStepIdx === 0;
    btnNext.disabled = currentStepIdx === stepsMeta.length - 1;

    const ps = document.getElementById("panelScroll");
    if (ps) ps.scrollTop = 0;

    populateKnowModal();
    drawFrame(performance.now());
  }

  function populateKnowModal() {
    const meta = stepsMeta[currentStepIdx];
    const bdStep = battleData.steps[currentStepIdx];
    knowModalTitle.textContent = `How do we know? — ${meta.title}`;

    const knownItems = meta.knownOverride || bdStep.known || [];
    knowKnownList.innerHTML = "";
    for (const line of knownItems) {
      const li = document.createElement("li");
      li.textContent = line;
      knowKnownList.appendChild(li);
    }

    knowGuessText.textContent = meta.guessOverride || bdStep.guess || "";
    knowQuestionText.textContent = bdStep.question || "";
  }

  function openKnowModal() {
    populateKnowModal();
    knowModal.hidden = false;
    knowClose.focus();
  }

  function closeKnowModal() {
    knowModal.hidden = true;
    btnKnow.focus();
  }

  function toggleTheatreMode(force) {
    if (window.innerWidth < 900) return;
    theatreMode = force !== undefined ? !!force : !theatreMode;
    appRoot.classList.toggle("theatre-mode", theatreMode);
    theatreBanner.hidden = !theatreMode;
    btnTheatre.classList.toggle("is-active", theatreMode);
    btnTheatre.setAttribute("aria-pressed", String(theatreMode));
    setTimeout(resizeCanvas, 270);
    resizeCanvas();
  }

  // ── Canvas Sizing & Coordinate Projection ──
  let cssW = 800, cssH = 500, dpr = 1;

  function resizeCanvas() {
    placeChargeStudio();
    const rect = mapStage.getBoundingClientRect();
    cssW = Math.max(240, Math.round(rect.width));
    cssH = Math.max(200, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    drawFrame(performance.now());
  }

  function computeTransform(camera) {
    const padX = cssW < 500 ? 18 : 34;
    const padY = cssH < 420 ? 22 : 34;
    const pxPerMetre = Math.min((cssW - padX * 2) / camera.spanE, (cssH - padY * 2) / camera.spanN);

    const worldToScreen = (e, n) => ({
      x: cssW * 0.5 + (e - camera.e) * pxPerMetre,
      y: cssH * 0.5 + (camera.n - n) * pxPerMetre
    });

    const screenToWorld = (x, y) => ({
      e: camera.e + (x - cssW * 0.5) / pxPerMetre,
      n: camera.n - (y - cssH * 0.5) / pxPerMetre
    });

    return { pxPerMetre, worldToScreen, screenToWorld };
  }

  function zoomByFactor(factor, anchorCssX, anchorCssY) {
    const { screenToWorld } = computeTransform(cam);
    const ax = anchorCssX !== undefined ? anchorCssX : cssW * 0.5;
    const ay = anchorCssY !== undefined ? anchorCssY : cssH * 0.5;
    const before = screenToWorld(ax, ay);

    const nextSpanE = clamp(cam.spanE * factor, 340, 9400);
    const ratio = nextSpanE / cam.spanE;
    const nextSpanN = clamp(cam.spanN * ratio, 260, 6800);

    const nextCam = { e: cam.e, n: cam.n, spanE: nextSpanE, spanN: nextSpanN };
    const afterTransform = computeTransform(nextCam);
    const after = afterTransform.screenToWorld(ax, ay);

    nextCam.e += (before.e - after.e);
    nextCam.n += (before.n - after.n);

    cam = clampCamera(nextCam);
    camTarget = { ...cam };
    camTransitionT = 1;
    setCustomViewFlag(true);
    drawFrame(performance.now());
  }

  // ── Engraved 16th-Century Cartographic Banner Ribbons & Direct Calligraphy Labels ──
  function drawStepLabels(ctx, worldToScreen, labels, isDark, hasCartouche, hasBottomStudio) {
    if (!showLabels || !labels || !labels.length) return;
    const isSmall = cssW < 480;
    const placedBoxes = [
      // Reserve neatline chrome: Compass (TL), Title Cartouche, Clock+Tools (TR/R), Recon note (BL), Scale bar (BR), Charge Studio (BC)
      { x1: 0, y1: 0, x2: hasCartouche ? 356 : 84, y2: 88 },
      { x1: cssW - 240, y1: 0, x2: cssW, y2: 52 },
      { x1: cssW - 56, y1: 48, x2: cssW, y2: 280 },
      { x1: 0, y1: cssH - 40, x2: 330, y2: cssH },
      { x1: cssW - 180, y1: cssH - 54, x2: cssW, y2: cssH }
    ];
    if (hasBottomStudio) {
      placedBoxes.push({ x1: cssW * 0.5 - 255, y1: cssH - 90, x2: cssW * 0.5 + 255, y2: cssH });
    }

    const intersects = (a, b) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

    ctx.save();
    const isStep7Active = stepsMeta[currentStepIdx].step === 7;
    const t7 = isStep7Active ? getCurrentHedgehogPhase() : 0;
    const cavFwd = 1 - Math.pow(1 - clamp((t7 - 0.04) / 0.38, 0, 1), 3);
    const recT = clamp((t7 - 0.56) / 0.30, 0, 1);
    const cavRec = recT < 0.5 ? 2 * recT * recT : 1 - Math.pow(-2 * recT + 2, 2) / 2;

    for (const lb of labels) {
      const sp = worldToScreen(lb.e, lb.n);
      let cx = sp.x + (lb.dx || 0);
      let cy = sp.y + (lb.dy || 0);

      // When the user zooms tightly into one part of the battlefield, cleanly hide labels
      // whose anchor is far outside the viewport instead of piling them on top of the Compass Rose!
      if (lb.style !== "sea" && (sp.x < -28 || sp.x > cssW + 28 || sp.y < -28 || sp.y > cssH + 28)) {
        continue;
      }

      if (lb.style === "sea") {
        ctx.font = `italic 600 ${isSmall ? 11.5 : 14.5}px Georgia, "Palatino Linotype", serif`;
        ctx.fillStyle = isDark ? "rgba(222, 232, 242, 0.56)" : "rgba(30, 52, 66, 0.65)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const spaced = lb.text.split("").join(" ");
        const tw = ctx.measureText(spaced).width;
        cx = clamp(cx, tw / 2 + 16, cssW - tw / 2 - 16);
        cy = clamp(cy, 30, cssH - 40);
        ctx.fillText(spaced, cx, cy);
        continue;
      }

      if (lb.style === "water") {
        ctx.font = `italic 600 ${isSmall ? 10.5 : 13}px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.strokeStyle = isDark ? "rgba(18, 26, 44, 0.86)" : "rgba(244, 236, 218, 0.90)";
        ctx.lineWidth = 3.2;
        ctx.strokeText(lb.text, cx, cy);
        ctx.fillStyle = isDark ? "rgba(210, 228, 238, 0.82)" : "rgba(32, 62, 76, 0.90)";
        ctx.fillText(lb.text, cx, cy);
        continue;
      }

      const isPlace = lb.style === "place";
      const mainSize = lb.style === "callout"
        ? (isSmall ? 12 : 13.5)
        : (isPlace ? (isSmall ? 11.5 : 13) : (isSmall ? 10.5 : 12));
      const subSize = isSmall ? 9 : 10;
      const fontMain = `700 ${mainSize}px Georgia, "Palatino Linotype", serif`;
      const fontSub = `italic 500 ${subSize}px Georgia, serif`;

      ctx.font = fontMain;
      const wMain = ctx.measureText(lb.text).width;
      let wSub = 0;
      if (lb.sub) {
        ctx.font = fontSub;
        wSub = ctx.measureText(lb.sub).width;
      }
      const padX = isPlace ? 5 : (lb.style === "callout" ? 13 : 9);
      const padY = isPlace ? 3 : (lb.style === "callout" ? 6 : 4.5);
      const boxW = Math.max(wMain, wSub) + padX * 2;
      const boxH = mainSize + (lb.sub ? subSize + 3 : 0) + padY * 2;

      cx = clamp(cx, boxW / 2 + 12, cssW - boxW / 2 - 58);
      cy = clamp(cy, boxH / 2 + 12, cssH - boxH / 2 - 14);

      let box = { x1: cx - boxW / 2, y1: cy - boxH / 2, x2: cx + boxW / 2, y2: cy + boxH / 2 };
      const nudges = [[0, 0], [0, -boxH - 4], [0, boxH + 4], [boxW * 0.55, 0], [-boxW * 0.55, 0], [0, -(boxH + 4) * 2], [0, (boxH + 4) * 2]];
      let placedOk = false;
      for (const [nx, ny] of nudges) {
        const tryCx = clamp(cx + nx, boxW / 2 + 12, cssW - boxW / 2 - 58);
        const tryCy = clamp(cy + ny, boxH / 2 + 12, cssH - boxH / 2 - 14);
        const cand = { x1: tryCx - boxW / 2, y1: tryCy - boxH / 2, x2: tryCx + boxW / 2, y2: tryCy + boxH / 2 };
        if (!placedBoxes.some((b) => intersects(cand, b))) {
          cx = tryCx; cy = tryCy; box = cand;
          placedOk = true;
          break;
        }
      }
      // If still colliding with corner UI (like the Compass Rose when tightly zoomed), skip cleanly
      if (!placedOk && placedBoxes.some((b) => intersects(box, b))) continue;
      placedBoxes.push(box);

      // Delicate hand-inked curved leader line from label to exact battlefield feature!
      if (lb.leaderTo) {
        let tgtE = lb.leaderTo[0], tgtN = lb.leaderTo[1];
        if (isStep7Active && lb.style === "callout") {
          tgtE = lerp(336640, 336035, cavFwd) + cavRec * 185;
          tgtN = lerp(671440, 671455, cavFwd) + cavRec * 55;
        }
        const tp = worldToScreen(tgtE, tgtN);
        const dist = Math.hypot(tp.x - cx, tp.y - cy);
        if (dist > 22 && dist < 340) {
          ctx.save();
          ctx.strokeStyle = lb.style === "callout"
            ? "rgba(138, 34, 24, 0.72)"
            : (lb.style === "scots" ? "rgba(31, 70, 107, 0.64)" : "rgba(58, 44, 28, 0.62)");
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.quadraticCurveTo((cx + tp.x) * 0.5, cy * 0.4 + tp.y * 0.6, tp.x, tp.y);
          ctx.stroke();
          ctx.fillStyle = ctx.strokeStyle;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (isPlace) {
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.lineJoin = "round";
        ctx.font = fontMain;
        const textY = box.y1 + padY;
        ctx.strokeStyle = isDark ? "rgba(16, 22, 38, 0.88)" : "rgba(248, 240, 224, 0.94)";
        ctx.lineWidth = 3.8;
        ctx.strokeText(lb.text, cx, textY);
        ctx.fillStyle = isDark ? "#f7ecd4" : "#221910";
        ctx.fillText(lb.text, cx, textY);

        if (lb.sub) {
          ctx.font = fontSub;
          ctx.lineWidth = 3.0;
          ctx.strokeText(lb.sub, cx, textY + mainSize + 2);
          ctx.fillStyle = isDark ? "#d8ccb4" : "#564532";
          ctx.fillText(lb.sub, cx, textY + mainSize + 2);
        }
        continue;
      }

      // Engraved 16th-century parchment cartouche plate (sharp corners, double hairline, heraldic side stripe!)
      let bg = "rgba(251, 245, 232, 0.94)";
      let border = "rgba(72, 54, 34, 0.68)";
      let accentBar = "#5a4632";
      let fg = "#221a13";
      let subFg = "#5a4a3a";

      if (lb.style === "scots") {
        bg = "rgba(246, 249, 252, 0.94)";
        border = "rgba(31, 70, 107, 0.66)";
        accentBar = "#1f466b";
        fg = "#163656";
      } else if (lb.style === "english") {
        bg = "rgba(253, 246, 242, 0.94)";
        border = "rgba(143, 38, 30, 0.66)";
        accentBar = "#8f261e";
        fg = "#741d16";
      } else if (lb.style === "callout") {
        bg = "rgba(136, 32, 24, 0.95)";
        border = "rgba(242, 206, 134, 0.90)";
        accentBar = "#f2ce86";
        fg = "#fdf6e8";
        subFg = "#f5dfba";
      } else if (lb.style === "light") {
        bg = "rgba(18, 26, 46, 0.88)";
        border = "rgba(245, 206, 132, 0.62)";
        accentBar = "#f5ce84";
        fg = "#fbf2de";
        subFg = "#d9cba8";
      }

      // Drop shadow
      ctx.fillStyle = "rgba(24, 16, 10, 0.18)";
      ctx.fillRect(box.x1 + 1.5, box.y1 + 2, boxW, boxH);

      // Crisp engraved parchment rectangle (2px antique corners, NOT plastic web pills!)
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = lb.style === "callout" ? 1.4 : 1.05;
      ctx.beginPath();
      ctx.roundRect(box.x1, box.y1, boxW, boxH, 2);
      ctx.fill();
      ctx.stroke();

      // Left heraldic colour bar inside cartouche
      ctx.fillStyle = accentBar;
      ctx.fillRect(box.x1 + 1, box.y1 + 1, 3, boxH - 2);

      // Inner gold hairline on primary battle callouts
      if (lb.style === "callout") {
        ctx.strokeStyle = "rgba(245, 212, 146, 0.44)";
        ctx.lineWidth = 0.75;
        ctx.strokeRect(box.x1 + 3.5, box.y1 + 3, boxW - 7, boxH - 6);
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = fontMain;
      ctx.fillStyle = fg;
      const textY = box.y1 + padY;
      ctx.fillText(lb.text, cx + 1, textY);

      if (lb.sub) {
        ctx.font = fontSub;
        ctx.fillStyle = subFg;
        ctx.fillText(lb.sub, cx + 1, textY + mainSize + 2);
      }
    }
    ctx.restore();
  }

  function getCurrentHedgehogPhase() {
    if (forcedHedgehogPhase !== null) return forcedHedgehogPhase;
    if (reducedMotion) return 0.46;
    return (hedgehogElapsed / HEDGEHOG_CYCLE_SEC) % 1;
  }

  // ── Main 60fps Render Loop ──
  function drawFrame(nowTs) {
    const dt = Math.min(0.08, Math.max(0, (nowTs - lastFrameTs) / 1000));
    lastFrameTs = nowTs;

    // Smooth camera pan/zoom glide
    if (camTransitionT < 1) {
      camTransitionT = Math.min(1, camTransitionT + dt / 0.85);
      const ease = 1 - Math.pow(1 - camTransitionT, 3);
      cam.e = lerp(camStart.e, camTarget.e, ease);
      cam.n = lerp(camStart.n, camTarget.n, ease);
      cam.spanE = lerp(camStart.spanE, camTarget.spanE, ease);
      cam.spanN = lerp(camStart.spanN, camTarget.spanN, ease);
    }

    const meta = stepsMeta[currentStepIdx];
    const isStep7 = meta.step === 7;
    if (isStep7 && !reducedMotion && !hedgehogPaused && forcedHedgehogPhase === null) {
      hedgehogElapsed = (hedgehogElapsed + dt * (hedgehogSlow ? 0.5 : 1.0)) % HEDGEHOG_CYCLE_SEC;
      syncChargeStudioUI(hedgehogElapsed / HEDGEHOG_CYCLE_SEC);
    }

    const { pxPerMetre, worldToScreen } = computeTransform(cam);

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Pre-rendered museum-grade 16th-century painted map
    const tl = worldToScreen(WORLD.west, WORLD.north);
    const br = worldToScreen(WORLD.east, WORLD.south);
    ctx.fillStyle = "#cfc2a4";
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(baseMap.canvas, tl.x, tl.y, br.x - tl.x, br.y - tl.y);

    // 2. Optional live Topographic Elevation Contours layer
    const isDark = meta.step === 10;
    if (showContours) {
      window.PinkieMapPainter.drawElevationContours(ctx, worldToScreen, pxPerMetre, isDark);
    }

    // 3. Vector-sharp close-up terrain micro-detail (fallow furrows, organic bog pools, ditch, rising slope)
    window.PinkieMapPainter.drawCloseUpTerrainDetail(ctx, worldToScreen, pxPerMetre);

    // 4. Armies, camps, Tudor fleet, field cannon & Step 7 Pike Hedgehog Charge
    if (isStep7) {
      const animT = getCurrentHedgehogPhase();
      window.PinkieCrowdRenderer.renderStep7HedgehogSample(
        ctx, worldToScreen, pxPerMetre, battleData, animT, reducedMotion, animT, showArrows
      );
    } else {
      window.PinkieCrowdRenderer.renderStepStill(
        ctx, worldToScreen, pxPerMetre, battleData, currentStepIdx, meta, showArrows
      );
    }

    // 5. Atmospheric Time-of-Day Light & Drifting Overcast Cloud Shadows
    window.PinkieCrowdRenderer.drawAtmosphericLighting(ctx, cssW, cssH, meta.light, meta.step);
    if (meta.step >= 5 && meta.step <= 9) {
      const cloudT = reducedMotion ? 2.4 : nowTs * 0.001;
      window.PinkieCrowdRenderer.drawCloudShadows(ctx, cssW, cssH, cloudT, meta.step === 7 ? 0.88 : 0.55);
    }

    // 6. Black Saturday 8,200 golden memorial lights (Steps 10 & 11)
    if (meta.showMemorialLights) {
      window.PinkieCrowdRenderer.drawMemorialLights(ctx, worldToScreen, meta.step === 10 ? 1.0 : 0.72);
    }

    // 7. "1547 ⇄ Wallyford Today" Comparison Overlay (on Step 11 OR any step via user slider!)
    const effectiveTodayAlpha = meta.showModernOverlay ? Math.max(0.15, userTodayAlpha) : userTodayAlpha;
    if (effectiveTodayAlpha > 0.01) {
      window.PinkieMapPainter.drawTodayComparisonLayer(ctx, worldToScreen, pxPerMetre, effectiveTodayAlpha, isDark);
    }

    // 8. Interactive Hover & Selection Brass Focus Halo
    if (hoveredTarget && (!selectedTarget || hoveredTarget.id !== selectedTarget.id)) {
      window.PinkieCrowdRenderer.drawFocusHalo(ctx, worldToScreen, pxPerMetre, hoveredTarget, false);
    }
    if (selectedTarget) {
      window.PinkieCrowdRenderer.drawFocusHalo(ctx, worldToScreen, pxPerMetre, selectedTarget, true);
    }

    // 9. Antique Cartographic Neatline Frame, Title Cartouche (Steps 1–3), 16-pt Compass Rose & Scale Bar
    const showCartouche = meta.step <= 3 && !theatreMode;
    window.PinkieMapPainter.drawMapFurniture(ctx, cssW, cssH, pxPerMetre, isDark, showCartouche);

    // 10. Hand-engraved parchment banner ribbons & direct calligraphy labels
    const hasBottomStudio = isStep7 && window.innerWidth >= 900;
    drawStepLabels(ctx, worldToScreen, meta.labels, isDark, showCartouche && cssW >= 540, hasBottomStudio);

    ctx.restore();
  }

  function loop(ts) {
    drawFrame(ts);
    requestAnimationFrame(loop);
  }

  // ── Pointer Pan, Pinch-Zoom, Wheel-Zoom, Hover & Click-to-Inspect ──
  const activePointers = new Map();
  let dragStart = null;
  let didDragMove = false;
  let lastPinchDist = null;
  let lastPinchMid = null;

  canvas.addEventListener("pointerdown", (ev) => {
    canvas.setPointerCapture(ev.pointerId);
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (activePointers.size === 1) {
      dragStart = { x: ev.clientX, y: ev.clientY, camE: cam.e, camN: cam.n };
      didDragMove = false;
      camTransitionT = 1; // interrupt glide immediately on user grab
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      lastPinchMid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      dragStart = null;
      didDragMove = true;
    }
  });

  canvas.addEventListener("pointermove", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const localX = ev.clientX - rect.left;
    const localY = ev.clientY - rect.top;
    lastPointerClient = { x: localX, y: localY };

    if (activePointers.has(ev.pointerId)) {
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }

    if (activePointers.size === 2) {
      // Smooth 2-finger pinch-zoom
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      if (lastPinchDist && dist > 10) {
        const factor = lastPinchDist / dist;
        zoomByFactor(factor, mid.x - rect.left, mid.y - rect.top);
      }
      lastPinchDist = dist;
      lastPinchMid = mid;
      return;
    }

    if (activePointers.size === 1 && dragStart) {
      const dx = ev.clientX - dragStart.x;
      const dy = ev.clientY - dragStart.y;
      if (Math.hypot(dx, dy) > 5) {
        didDragMove = true;
        canvas.classList.add("is-dragging");
        mapHoverTip.hidden = true;
      }
      if (didDragMove) {
        const { pxPerMetre } = computeTransform(cam);
        cam = clampCamera({
          e: dragStart.camE - dx / pxPerMetre,
          n: dragStart.camN + dy / pxPerMetre,
          spanE: cam.spanE,
          spanN: cam.spanN
        });
        camTarget = { ...cam };
        setCustomViewFlag(true);
      }
      return;
    }

    // Desktop hover detection for divisions & landmarks
    if (ev.pointerType === "mouse") {
      const { pxPerMetre, screenToWorld } = computeTransform(cam);
      const w = screenToWorld(localX, localY);
      const hit = findInteractiveTarget(w.e, w.n, pxPerMetre);
      hoveredTarget = hit;
      canvas.classList.toggle("is-hovering", !!hit);
      if (hit) {
        mapHoverTip.textContent = `${hit.title} — click to inspect`;
        mapHoverTip.style.left = `${clamp(localX, 16, cssW - 220)}px`;
        mapHoverTip.style.top = `${clamp(localY, 44, cssH - 20)}px`;
        mapHoverTip.hidden = false;
      } else {
        mapHoverTip.hidden = true;
      }
    }
  });

  function releasePointer(ev) {
    const wasTap = activePointers.size === 1 && !didDragMove;
    activePointers.delete(ev.pointerId);
    if (activePointers.size < 2) {
      lastPinchDist = null;
      lastPinchMid = null;
    }
    if (activePointers.size === 0) {
      dragStart = null;
      canvas.classList.remove("is-dragging");
    }

    if (wasTap) {
      const rect = canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const { pxPerMetre, screenToWorld } = computeTransform(cam);
      const w = screenToWorld(x, y);
      const hit = findInteractiveTarget(w.e, w.n, pxPerMetre);
      showDossier(hit);
    }
  }

  canvas.addEventListener("pointerup", releasePointer);
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener("pointerleave", () => {
    if (activePointers.size === 0) {
      hoveredTarget = null;
      canvas.classList.remove("is-hovering");
      mapHoverTip.hidden = true;
    }
  });

  // Smooth cursor-anchored mouse wheel zoom
  canvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const factor = ev.deltaY > 0 ? 1.16 : 0.86;
    zoomByFactor(factor, ev.clientX - rect.left, ev.clientY - rect.top);
  }, { passive: false });

  // Double-click smoothly zooms right into clicked spot
  canvas.addEventListener("dblclick", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const { screenToWorld } = computeTransform(cam);
    const w = screenToWorld(ev.clientX - rect.left, ev.clientY - rect.top);
    setCustomViewFlag(true);
    animateCameraTo({
      e: w.e,
      n: w.n,
      spanE: clamp(cam.spanE * 0.56, 340, 9400),
      spanN: clamp(cam.spanN * 0.56, 260, 6800)
    }, false);
  });

  // ── UI & Toolbar Bindings ──
  btnPrev.addEventListener("click", () => goToStep(currentStepIdx - 1));
  btnNext.addEventListener("click", () => goToStep(currentStepIdx + 1));
  btnPlay.addEventListener("click", () => {
    if (isPlayingAudio) stopAudio(); else playCurrentStepAudio();
  });
  samplePill.addEventListener("click", () => goToStep(6)); // Step 7

  btnMute.addEventListener("click", () => {
    isMuted = !isMuted;
    applyMuteState();
  });

  function updateMotionBtnUI() {
    btnMotion.setAttribute("aria-pressed", String(reducedMotion));
    btnMotion.textContent = reducedMotion ? "Still" : "Motion";
  }
  btnMotion.addEventListener("click", () => {
    reducedMotion = !reducedMotion;
    updateMotionBtnUI();
    if (stepsMeta[currentStepIdx].step === 7) syncChargeStudioUI(getCurrentHedgehogPhase());
    drawFrame(performance.now());
  });

  // Brass Map Controls
  btnZoomIn.addEventListener("click", () => zoomByFactor(0.74));
  btnZoomOut.addEventListener("click", () => zoomByFactor(1.34));
  btnRecenter.addEventListener("click", () => {
    setCustomViewFlag(false);
    animateCameraTo(stepsMeta[currentStepIdx].camera, false);
  });

  btnThenNow.addEventListener("click", () => {
    layersPopover.hidden = true;
    btnLayers.classList.remove("is-active");
    btnLayers.setAttribute("aria-pressed", "false");
    const opening = thenNowPopover.hidden;
    thenNowPopover.hidden = !opening;
    if (opening && userTodayAlpha === 0) updateThenNowUI(75);
    btnThenNow.classList.toggle("is-active", !thenNowPopover.hidden || userTodayAlpha > 0);
  });
  closeThenNow.addEventListener("click", () => {
    thenNowPopover.hidden = true;
    btnThenNow.classList.toggle("is-active", userTodayAlpha > 0);
  });
  thenNowSlider.addEventListener("input", () => {
    updateThenNowUI(Number(thenNowSlider.value));
    drawFrame(performance.now());
  });

  btnLayers.addEventListener("click", () => {
    thenNowPopover.hidden = true;
    btnThenNow.classList.toggle("is-active", userTodayAlpha > 0);
    const opening = layersPopover.hidden;
    layersPopover.hidden = !opening;
    btnLayers.classList.toggle("is-active", opening);
    btnLayers.setAttribute("aria-pressed", String(opening));
  });
  closeLayers.addEventListener("click", () => {
    layersPopover.hidden = true;
    btnLayers.classList.remove("is-active");
    btnLayers.setAttribute("aria-pressed", "false");
  });

  chkContours.addEventListener("change", () => { showContours = chkContours.checked; drawFrame(performance.now()); });
  chkLabels.addEventListener("change", () => { showLabels = chkLabels.checked; drawFrame(performance.now()); });
  chkArrows.addEventListener("change", () => { showArrows = chkArrows.checked; drawFrame(performance.now()); });

  btnTheatre.addEventListener("click", () => toggleTheatreMode());
  btnExitTheatre.addEventListener("click", () => toggleTheatreMode(false));

  // Dossier actions
  groupPopoverClose.addEventListener("click", () => showDossier(null));
  groupPopoverZoom.addEventListener("click", () => {
    if (!selectedTarget) return;
    setCustomViewFlag(true);
    const spanE = clamp(selectedTarget.zoomSpan * 0.65, 480, 1400);
    animateCameraTo({ e: selectedTarget.e, n: selectedTarget.n, spanE, spanN: spanE * 0.72 }, false);
  });

  // Step 7 Charge Scrubber Studio bindings
  btnChargePlay.addEventListener("click", () => {
    if (reducedMotion) {
      reducedMotion = false;
      updateMotionBtnUI();
    }
    if (forcedHedgehogPhase !== null) {
      hedgehogElapsed = forcedHedgehogPhase * HEDGEHOG_CYCLE_SEC;
      forcedHedgehogPhase = null;
      hedgehogPaused = false;
    } else {
      hedgehogPaused = !hedgehogPaused;
    }
    syncChargeStudioUI(getCurrentHedgehogPhase());
  });

  btnChargeSlow.addEventListener("click", () => {
    hedgehogSlow = !hedgehogSlow;
    syncChargeStudioUI(getCurrentHedgehogPhase());
  });

  chargeSlider.addEventListener("input", () => {
    const ph = Number(chargeSlider.value) / 1000;
    forcedHedgehogPhase = ph;
    hedgehogElapsed = ph * HEDGEHOG_CYCLE_SEC;
    hedgehogPaused = true;
    syncChargeStudioUI(ph);
    drawFrame(performance.now());
  });

  chargeBeats.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".charge-beat-btn");
    if (!btn) return;
    const ph = parseFloat(btn.dataset.phase);
    if (!isNaN(ph)) {
      forcedHedgehogPhase = ph;
      hedgehogElapsed = ph * HEDGEHOG_CYCLE_SEC;
      hedgehogPaused = true;
      syncChargeStudioUI(ph);
      drawFrame(performance.now());
    }
  });

  // "How do we know?" Modal
  btnKnow.addEventListener("click", openKnowModal);
  knowClose.addEventListener("click", closeKnowModal);
  knowModal.addEventListener("click", (ev) => { if (ev.target === knowModal) closeKnowModal(); });

  // Comprehensive Keyboard Controls
  window.addEventListener("keydown", (ev) => {
    if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA")) return;

    if (!knowModal.hidden) {
      if (ev.key === "Escape") { ev.preventDefault(); closeKnowModal(); }
      return;
    }
    if (ev.key === "Escape") {
      showDossier(null);
      thenNowPopover.hidden = true;
      layersPopover.hidden = true;
      btnLayers.classList.remove("is-active");
      btnThenNow.classList.toggle("is-active", userTodayAlpha > 0);
      if (theatreMode) toggleTheatreMode(false);
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault(); goToStep(currentStepIdx + 1);
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault(); goToStep(currentStepIdx - 1);
    } else if (ev.key === "Home") {
      ev.preventDefault(); goToStep(0);
    } else if (ev.key === "End") {
      ev.preventDefault(); goToStep(stepsMeta.length - 1);
    } else if (ev.key === " " || ev.key === "Enter") {
      if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
      ev.preventDefault();
      if (isPlayingAudio) stopAudio(); else playCurrentStepAudio();
    } else if (ev.key === "+" || ev.key === "=") {
      ev.preventDefault(); zoomByFactor(0.76);
    } else if (ev.key === "-" || ev.key === "_") {
      ev.preventDefault(); zoomByFactor(1.30);
    } else if (ev.key === "0") {
      ev.preventDefault(); setCustomViewFlag(false); animateCameraTo(stepsMeta[currentStepIdx].camera, false);
    } else if (ev.key === "t" || ev.key === "T") {
      ev.preventDefault();
      updateThenNowUI(userTodayAlpha > 0 ? 0 : 80);
      drawFrame(performance.now());
    } else if (ev.key === "l" || ev.key === "L") {
      ev.preventDefault();
      showLabels = !showLabels;
      chkLabels.checked = showLabels;
      drawFrame(performance.now());
    } else if (ev.key === "f" || ev.key === "F") {
      ev.preventDefault(); toggleTheatreMode();
    } else if (ev.key === "m" || ev.key === "M") {
      ev.preventDefault(); isMuted = !isMuted; applyMuteState();
    } else if (ev.key === "h" || ev.key === "H" || ev.key === "k" || ev.key === "K" || ev.key === "i" || ev.key === "I") {
      ev.preventDefault(); openKnowModal();
    }
  });

  // URL hash deep-linking support (#step=7)
  function stepFromHash() {
    const m = (window.location.hash || "").match(/step=(\d+)/i);
    if (!m) return 0;
    const n = parseInt(m[1], 10);
    return (n >= 1 && n <= stepsMeta.length) ? n - 1 : 0;
  }
  window.addEventListener("hashchange", () => {
    const idx = stepFromHash();
    if (idx !== currentStepIdx) goToStep(idx, false);
  });

  window.addEventListener("resize", resizeCanvas);

  // Deterministic verification & interactive control API
  window.__pinkieApp = {
    goToStep: (n, opts) => goToStep(n - 1, !!(opts && opts.instant)),
    getStep: () => currentStepIdx + 1,
    getCamera: () => ({ ...cam }),
    zoomTo: (e, n, spanE) => {
      setCustomViewFlag(true);
      animateCameraTo({ e, n, spanE, spanN: spanE * 0.72 }, true);
      drawFrame(performance.now());
    },
    recenter: () => {
      setCustomViewFlag(false);
      animateCameraTo(stepsMeta[currentStepIdx].camera, true);
      drawFrame(performance.now());
    },
    setHedgehogPhase: (t) => {
      forcedHedgehogPhase = t;
      hedgehogElapsed = t * HEDGEHOG_CYCLE_SEC;
      hedgehogPaused = true;
      syncChargeStudioUI(t);
      drawFrame(performance.now());
    },
    setReducedMotion: (v) => { reducedMotion = !!v; updateMotionBtnUI(); drawFrame(performance.now()); },
    setTodayOverlay: (pct) => { updateThenNowUI(pct); drawFrame(performance.now()); },
    setContours: (v) => { showContours = !!v; chkContours.checked = showContours; drawFrame(performance.now()); },
    setTheatreMode: (v) => toggleTheatreMode(v),
    inspectById: (id) => {
      const t = getActiveStepTargets().find((x) => x.id === id);
      showDossier(t || null);
      drawFrame(performance.now());
    }
  };

  // Init
  buildTimeline();
  applyMuteState();
  updateMotionBtnUI();
  resizeCanvas();
  goToStep(stepFromHash(), true);
  requestAnimationFrame(loop);
})();
