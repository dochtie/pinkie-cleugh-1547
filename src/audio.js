// Audio Director for The Battle of Pinkie Cleugh (1547).
// Exposes window.PinkieAudio = { createAudioEngine }.
//
// Strict rules:
// - Uses ONLY the supplied MP3 files in voice/, music/, and sfx/ (never synthesizes audio or speech).
// - NEVER loads or plays voice/n05.mp3.
// - Over http(s), routes audio through Web Audio GainNodes so iPhone/iOS honors exact mix levels
//   (voice 1.0, music ~0.11 [-19 to -20 dB], sfx ~0.22, ambient beds ~0.07-0.09).
// - Over file:// (or if Web Audio is unavailable), automatically falls back to HTMLAudioElement.volume.
// - True pause/resume preserves exact playback position; seek(T) resyncs all stems cleanly without stale overlap.

(function () {
  "use strict";

  const BUS_GAINS = {
    voice: 1.0,
    music: 0.11,       // ~ -19.2 dB below voice
    sfx: 0.22,         // ~ -13.1 dB below voice
    bedWebAudio: 0.10, // bus gain; per-bed relative targets yield ~0.07-0.09 effective
    bedHtml: 0.09,
  };

  const DEFAULT_BED_EFFECTIVE_GAIN = 0.08;
  const DROPOUT_FLOOR_GAIN = 0.005;
  const DEFAULT_CROSSFADE_SEC = 1.4;

  // Hard guard: voice/n05.mp3 must NEVER be played under any circumstance.
  const FORBIDDEN_FILE_RE = /(^|\/)n05\.mp3$/i;

  // Verified 42 permitted supplied MP3 files from audio-manifest.json (all 43 minus voice/n05.mp3).
  const PERMITTED_FILES = new Set([
    "voice/n01.mp3", "voice/n02.mp3", "voice/n03.mp3", "voice/n04.mp3",
    "voice/n06.mp3", "voice/p07.mp3", "voice/n08.mp3", "voice/n09.mp3",
    "voice/n10.mp3", "voice/n11.mp3", "voice/p12.mp3", "voice/n13.mp3",
    "voice/p15.mp3", "voice/p18.mp3", "voice/n16.mp3", "voice/n17.mp3",
    "voice/n19.mp3", "voice/p20.mp3", "voice/p21.mp3", "voice/n22.mp3",
    "voice/n23.mp3", "voice/n25.mp3", "voice/n26.mp3", "voice/n28.mp3",
    "sfx/clash.mp3", "sfx/march.mp3", "sfx/cavalry.mp3",
    "sfx/cannon1.mp3", "sfx/cannon2.mp3", "sfx/cannon3.mp3",
    "sfx/arrows1.mp3", "sfx/arrows2.mp3", "sfx/hackbut.mp3",
    "sfx/shore.mp3", "sfx/dusk.mp3", "sfx/village.mp3", "sfx/rout.mp3",
    "music/m1.mp3", "music/m2.mp3", "music/m3.mp3", "music/m4.mp3", "music/m5.mp3",
  ]);

  const DEFAULT_MUSIC_TRACKS = [
    { id: "m1", file: "music/m1.mp3", startT: 0,   endT: 88,     duration: 88.03 },
    { id: "m2", file: "music/m2.mp3", startT: 88,  endT: 176,    duration: 88.03 },
    { id: "m3", file: "music/m3.mp3", startT: 176, endT: 272,    duration: 96.02 },
    { id: "m4", file: "music/m4.mp3", startT: 272, endT: 354,    duration: 82.03 },
    { id: "m5", file: "music/m5.mp3", startT: 354, endT: 404.04, duration: 50.04 },
  ];

  const DEFAULT_AMBIENT_BEDS = [
    { id: "shore",   file: "sfx/shore.mp3",   startT: 0,   endT: 185, fadeIn: 1.5, fadeOut: 2.5, gain: 0.08 },
    { id: "march",   file: "sfx/march.mp3",   startT: 92,  endT: 208, fadeIn: 2.0, fadeOut: 2.2, gain: 0.08 },
    { id: "dusk",    file: "sfx/dusk.mp3",    startT: 332, endT: 386, fadeIn: 2.4, fadeOut: 2.4, gain: 0.08 },
    { id: "village", file: "sfx/village.mp3", startT: 378, endT: 412, fadeIn: 2.4, fadeOut: 2.0, gain: 0.08 },
  ];

  function buildManifestMap() {
    const map = new Map();
    const manifest = typeof window !== "undefined" ? window.PINKIE_AUDIO_MANIFEST : null;
    if (manifest && Array.isArray(manifest.files)) {
      for (const entry of manifest.files) {
        if (entry && entry.file && !FORBIDDEN_FILE_RE.test(entry.file)) {
          map.set(entry.file, entry);
        }
      }
    }
    return map;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function isForbiddenFile(file) {
    if (typeof file !== "string" || !file.trim()) return true;
    return FORBIDDEN_FILE_RE.test(file.trim());
  }

  function isAllowedFile(file, manifestMap) {
    if (isForbiddenFile(file)) return false;
    const f = file.trim();
    return PERMITTED_FILES.has(f) || manifestMap.has(f);
  }

  function resolveFilePath(item, defaultDir) {
    if (!item) return "";
    const raw = item.file || item.src || item.path || "";
    if (raw) return String(raw).trim();
    if (item.id && defaultDir) {
      const id = String(item.id).trim();
      return id.endsWith(".mp3") ? `${defaultDir}/${id}` : `${defaultDir}/${id}.mp3`;
    }
    return "";
  }

  function detectGainScale(items, threshold) {
    let maxG = 0;
    let hasGain = false;
    for (const item of items) {
      const g = item.gain != null ? item.gain : item.volume;
      if (typeof g === "number" && Number.isFinite(g) && g > 0) {
        hasGain = true;
        if (g > maxG) maxG = g;
      }
    }
    // If authored gains are all <= threshold (e.g. 0.08 for beds or 0.22 for SFX), treat them as absolute gains.
    return hasGain && maxG <= threshold ? "absolute" : "relative";
  }

  function normalizeMusicTracks(S, manifestMap) {
    const raw = S && Array.isArray(S.MUSIC_TRACKS) && S.MUSIC_TRACKS.length
      ? S.MUSIC_TRACKS
      : DEFAULT_MUSIC_TRACKS;
    const scale = detectGainScale(raw, 0.32);
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const t = raw[i];
      const file = resolveFilePath(t, "music");
      if (!isAllowedFile(file, manifestMap)) continue;
      const meta = manifestMap.get(file);
      const startT = Number(t.startT ?? t.start ?? t.t ?? 0);
      const duration = Number(t.duration ?? t.seconds ?? (meta ? meta.seconds : 0) ?? 80);
      const nextRaw = raw[i + 1];
      const fallbackEnd = nextRaw
        ? Number(nextRaw.startT ?? nextRaw.start ?? nextRaw.t ?? (startT + duration))
        : startT + duration;
      const endT = Number(t.endT ?? t.end ?? fallbackEnd);
      const rawGain = t.gain != null ? Number(t.gain) : (t.volume != null ? Number(t.volume) : null);
      let relGain = 1.0;
      if (rawGain != null && Number.isFinite(rawGain)) {
        relGain = scale === "absolute"
          ? clamp(rawGain / BUS_GAINS.music, 0.3, 1.5)
          : clamp(rawGain, 0.1, 1.5);
      }
      out.push({
        id: t.id || file,
        file,
        startT,
        endT: Math.max(startT + 0.1, endT),
        duration: Math.max(0.1, duration || (endT - startT)),
        relGain,
      });
    }
    out.sort((a, b) => a.startT - b.startT);
    return out;
  }

  function normalizeMusicDropouts(S) {
    const raw = S && Array.isArray(S.MUSIC_DROPOUTS) ? S.MUSIC_DROPOUTS : [];
    const out = [];
    for (const d of raw) {
      if (!d) continue;
      const startT = Number(d.startT ?? d.start ?? d.t0);
      const endT = Number(d.endT ?? d.end ?? d.t1);
      if (!Number.isFinite(startT) || !Number.isFinite(endT) || endT <= startT) continue;
      const rawFloor = d.minGain ?? d.floor ?? d.targetGain;
      const floorGain = (typeof rawFloor === "number" && Number.isFinite(rawFloor))
        ? clamp(rawFloor, 0.002, BUS_GAINS.music)
        : DROPOUT_FLOOR_GAIN;
      out.push({
        startT,
        endT,
        fadeOut: Number(d.fadeOut ?? d.fadeOutSec ?? d.rampOut ?? 0.9),
        fadeIn: Number(d.fadeIn ?? d.fadeInSec ?? d.rampIn ?? 1.8),
        floorGain,
      });
    }
    return out;
  }

  function normalizeVoiceCues(S, manifestMap) {
    const raw = S && Array.isArray(S.VOICE_CUES) ? S.VOICE_CUES : [];
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if (!c) continue;
      const file = resolveFilePath(c, "voice");
      // Hard guard: NEVER include voice/n05.mp3.
      if (isForbiddenFile(file) || !isAllowedFile(file, manifestMap)) continue;
      const meta = manifestMap.get(file);
      const startT = Number(c.startT ?? c.start ?? c.t ?? 0);
      const duration = Number(
        c.duration ?? c.seconds ?? (meta ? meta.seconds : 0) ??
        (c.endT != null ? Number(c.endT) - startT : 0)
      );
      const endT = Number(c.endT ?? c.end ?? (startT + duration));
      if (!Number.isFinite(startT) || !Number.isFinite(endT) || endT <= startT) continue;
      out.push({
        id: c.id || file,
        file,
        startT,
        endT,
        duration: Math.max(0.1, duration || (endT - startT)),
        step: c.step ?? (meta ? meta.step : undefined),
        speaker: c.speaker ?? (meta ? meta.speaker : "narrator"),
        text: c.text ?? (meta ? meta.text : ""),
      });
    }
    out.sort((a, b) => a.startT - b.startT);
    return out;
  }

  function normalizeSfxCues(S, manifestMap) {
    const raw = S && Array.isArray(S.SFX_CUES) ? S.SFX_CUES : [];
    const scale = detectGainScale(raw, 0.45);
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if (!c) continue;
      const file = resolveFilePath(c, "sfx");
      if (!isAllowedFile(file, manifestMap)) continue;
      const meta = manifestMap.get(file);
      const startT = Number(c.startT ?? c.start ?? c.t);
      if (!Number.isFinite(startT)) continue;
      const duration = Number(c.duration ?? c.seconds ?? (meta ? meta.seconds : 6));
      const rawGain = c.gain != null ? Number(c.gain) : (c.volume != null ? Number(c.volume) : null);
      let effectiveGain = BUS_GAINS.sfx;
      if (rawGain != null && Number.isFinite(rawGain)) {
        effectiveGain = scale === "absolute"
          ? clamp(rawGain, 0.04, 0.40)
          : clamp(BUS_GAINS.sfx * rawGain, 0.04, 0.40);
      }
      out.push({
        id: c.id || `${file}@${startT.toFixed(2)}#${i}`,
        file,
        startT,
        duration: Math.max(0.1, duration),
        effectiveGain,
        relGain: effectiveGain / BUS_GAINS.sfx,
      });
    }
    out.sort((a, b) => a.startT - b.startT);
    return out;
  }

  function normalizeAmbientBeds(S, manifestMap) {
    const raw = S && Array.isArray(S.AMBIENT_BEDS) && S.AMBIENT_BEDS.length
      ? S.AMBIENT_BEDS
      : DEFAULT_AMBIENT_BEDS;
    const scale = detectGainScale(raw, 0.25);
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const b = raw[i];
      if (!b) continue;
      const file = resolveFilePath(b, "sfx");
      if (!isAllowedFile(file, manifestMap)) continue;
      const windows = [];
      if (Array.isArray(b.windows)) {
        for (const w of b.windows) {
          if (Array.isArray(w) && w.length >= 2) {
            const s = Number(w[0]);
            const e = Number(w[1]);
            if (Number.isFinite(s) && Number.isFinite(e) && e > s) windows.push({ startT: s, endT: e });
          } else if (w && typeof w === "object") {
            const s = Number(w.startT ?? w.start);
            const e = Number(w.endT ?? w.end);
            if (Number.isFinite(s) && Number.isFinite(e) && e > s) windows.push({ startT: s, endT: e });
          }
        }
      } else {
        const s = Number(b.startT ?? b.start ?? 0);
        const e = Number(b.endT ?? b.end ?? 410);
        if (Number.isFinite(s) && Number.isFinite(e) && e > s) windows.push({ startT: s, endT: e });
      }
      if (!windows.length) continue;

      const rawGain = b.gain != null ? Number(b.gain) : (b.volume != null ? Number(b.volume) : null);
      let effectiveGain = DEFAULT_BED_EFFECTIVE_GAIN;
      if (rawGain != null && Number.isFinite(rawGain)) {
        effectiveGain = scale === "absolute"
          ? clamp(rawGain, 0.03, 0.14)
          : clamp(BUS_GAINS.bedHtml * rawGain, 0.03, 0.14);
      }

      out.push({
        id: b.id || `${file}#${i}`,
        file,
        windows,
        fadeIn: Math.max(0.1, Number(b.fadeIn ?? b.fade ?? 2.0)),
        fadeOut: Math.max(0.1, Number(b.fadeOut ?? b.fade ?? 2.2)),
        effectiveGain,
        relGain: effectiveGain / BUS_GAINS.bedWebAudio,
      });
    }
    return out;
  }

  function decodeAudioDataCompat(ctx, arrayBuffer) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn, val) => {
        if (settled) return;
        settled = true;
        fn(val);
      };
      try {
        const maybePromise = ctx.decodeAudioData(
          arrayBuffer,
          (decoded) => done(resolve, decoded),
          (err) => done(reject, err || new Error("decodeAudioData failed"))
        );
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(
            (decoded) => done(resolve, decoded),
            (err) => done(reject, err)
          );
        }
      } catch (err) {
        done(reject, err);
      }
    });
  }

  function createAudioEngine(S, opts) {
    const options = opts || {};
    const onStatus = typeof options.onStatus === "function" ? options.onStatus : null;
    const onCueChange = typeof options.onCueChange === "function" ? options.onCueChange : null;
    const crossfadeSec = Math.max(0.2, Number(options.musicCrossfadeSec ?? DEFAULT_CROSSFADE_SEC));

    const manifestMap = buildManifestMap();
    const musicSpecs = normalizeMusicTracks(S, manifestMap);
    const musicDropouts = normalizeMusicDropouts(S);
    const voiceCues = normalizeVoiceCues(S, manifestMap);
    const sfxCues = normalizeSfxCues(S, manifestMap);
    const bedSpecs = normalizeAmbientBeds(S, manifestMap);

    const AudioCtxCtor = typeof window !== "undefined"
      ? (window.AudioContext || window.webkitAudioContext || null)
      : null;
    const isFileProtocol = typeof location !== "undefined" && location.protocol === "file:";

    let mode = (!isFileProtocol && AudioCtxCtor && !options.forceHtmlAudio) ? "webaudio" : "htmlaudio";

    // Web Audio graph (lazily initialized on unlock() or play())
    let ctx = null;
    let masterGain = null;
    let voiceGain = null;
    let musicGain = null;
    let sfxGain = null;
    let bedGain = null;

    // Transport & status state
    let playing = false;
    let muted = false;
    let lastT = 0;
    let lastUpdateT = null;
    let lastError = null;
    let autoplayBlocked = false;
    let lastReportedCueFile = null;

    // Failure & buffer caches
    const failedFiles = new Set();
    const bufferCache = new Map();
    const bufferPending = new Map();

    // Music tracks runtime state
    const musicTracks = musicSpecs.map((spec, index) => ({
      spec,
      index,
      el: null,
      sourceNode: null,
      gainNode: null,
      routedWebAudio: false,
      preloaded: false,
      loadToken: 0,
      seekCleanup: null,
      active: false,
    }));

    // Ambient beds runtime state
    const ambientBeds = bedSpecs.map((spec) => ({
      spec,
      gainNode: null,
      sourceNode: null,
      htmlEl: null,
      usingHtmlFallback: false,
      active: false,
      loading: false,
      generation: 0,
      lastEnv: 0,
    }));

    // Single reusable voice element (connected once to voiceGain in Web Audio mode)
    const voiceState = {
      el: null,
      sourceNode: null,
      routedWebAudio: false,
      currentCue: null,
      endedCueFile: null,
      loadToken: 0,
      seekCleanup: null,
    };

    // Event SFX runtime state
    const sfxState = {
      firedIndices: new Set(),
      activeWebSources: new Set(),
      activeHtmlEls: new Set(),
      generation: 0,
    };

    function emitStatus(msg, info) {
      if (onStatus) {
        try {
          onStatus(msg, info);
        } catch (_) {
          // Never let a UI callback break audio playback.
        }
      }
    }

    function reportFileError(file, reason) {
      if (failedFiles.has(file)) return;
      failedFiles.add(file);
      const detail = reason ? ` (${reason})` : "";
      const msg = `Could not play ${file}${detail} — continuing without it.`;
      lastError = msg;
      emitStatus(msg, { type: "error", file });
    }

    function reportAutoplayBlocked() {
      const msg = "Sound was blocked by the browser — press Play or Sound on to listen.";
      lastError = msg;
      if (!autoplayBlocked) {
        autoplayBlocked = true;
        emitStatus(msg, { type: "blocked" });
      }
    }

    function clearAutoplayBlocked() {
      if (autoplayBlocked) {
        autoplayBlocked = false;
        lastError = null;
        emitStatus("", { type: "clear" });
      }
    }

    function setParam(param, value, timeConstant) {
      if (!ctx || !param) return;
      const now = ctx.currentTime;
      const safeVal = Number.isFinite(value) ? Math.max(0, value) : 0;
      try {
        param.cancelScheduledValues(now);
        if (ctx.state === "running" && timeConstant && timeConstant > 0) {
          param.setTargetAtTime(safeVal, now, timeConstant);
        } else {
          param.setValueAtTime(safeVal, now);
        }
      } catch (_) {
        param.value = safeVal;
      }
    }

    function ensureWebAudio() {
      if (mode !== "webaudio") return null;
      if (ctx) return ctx;
      try {
        ctx = new AudioCtxCtor();
        masterGain = ctx.createGain();
        voiceGain = ctx.createGain();
        musicGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bedGain = ctx.createGain();

        masterGain.gain.value = muted ? 0 : 1.0;
        voiceGain.gain.value = BUS_GAINS.voice;
        musicGain.gain.value = BUS_GAINS.music;
        sfxGain.gain.value = BUS_GAINS.sfx;
        bedGain.gain.value = BUS_GAINS.bedWebAudio;

        voiceGain.connect(masterGain);
        musicGain.connect(masterGain);
        sfxGain.connect(masterGain);
        bedGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        return ctx;
      } catch (_) {
        mode = "htmlaudio";
        ctx = null;
        return null;
      }
    }

    function resumeContextIfNeeded() {
      if (!ctx) return;
      if (ctx.state === "suspended" || ctx.state === "interrupted") {
        try {
          const p = ctx.resume();
          if (p && typeof p.then === "function") {
            p.then(() => {
              clearAutoplayBlocked();
            }).catch((err) => {
              if (err && err.name === "NotAllowedError") {
                reportAutoplayBlocked();
              }
            });
          }
        } catch (_) {
          // Ignore synchronous resume errors.
        }
      }
    }

    function createMediaElement(src, loop) {
      const el = new Audio();
      el.preload = "none";
      el.loop = Boolean(loop);
      el.muted = muted;
      // Avoid iOS fullscreen video heuristics and keep inline playback smooth.
      el.playsInline = true;
      if (src) el.src = src;
      return el;
    }

    function seekElementSafe(el, offsetSec, getToken, expectedToken, setCleanup) {
      if (!el) return;
      const target = Math.max(0, Number.isFinite(offsetSec) ? offsetSec : 0);

      const applySeek = () => {
        if (getToken() !== expectedToken) return;
        try {
          const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : null;
          const clamped = dur != null ? Math.min(target, Math.max(0, dur - 0.05)) : target;
          if (Math.abs(el.currentTime - clamped) > 0.03) {
            el.currentTime = clamped;
          }
        } catch (_) {
          // Ignore seek errors on unready media.
        }
      };

      if (el.readyState >= 1) {
        applySeek();
        return;
      }

      const onMeta = () => {
        el.removeEventListener("loadedmetadata", onMeta);
        if (setCleanup) setCleanup(null);
        applySeek();
      };
      el.addEventListener("loadedmetadata", onMeta);
      if (setCleanup) {
        setCleanup(() => el.removeEventListener("loadedmetadata", onMeta));
      }
    }

    function safePlayElement(el, file, onSuccess) {
      if (!el || isForbiddenFile(file) || failedFiles.has(file)) return;
      try {
        const p = el.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            clearAutoplayBlocked();
            if (onSuccess) onSuccess();
          }).catch((err) => {
            if (!err) return;
            if (err.name === "AbortError") return; // Expected on pause/seek interrupting play().
            if (err.name === "NotAllowedError") {
              reportAutoplayBlocked();
            } else {
              reportFileError(file, err.message || err.name || "playback error");
            }
          });
        } else if (onSuccess) {
          onSuccess();
        }
      } catch (err) {
        if (err && err.name === "NotAllowedError") {
          reportAutoplayBlocked();
        } else if (err && err.name !== "AbortError") {
          reportFileError(file, err.message || "playback error");
        }
      }
    }

    function loadAudioBuffer(file) {
      if (!isAllowedFile(file, manifestMap) || failedFiles.has(file)) {
        return Promise.resolve(null);
      }
      if (bufferCache.has(file)) {
        return Promise.resolve(bufferCache.get(file));
      }
      if (bufferPending.has(file)) {
        return bufferPending.get(file);
      }
      const c = ensureWebAudio();
      if (!c || typeof fetch !== "function") {
        return Promise.resolve(null);
      }
      const promise = fetch(file)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then((arr) => decodeAudioDataCompat(c, arr))
        .then((decoded) => {
          bufferCache.set(file, decoded);
          bufferPending.delete(file);
          return decoded;
        })
        .catch((err) => {
          bufferPending.delete(file);
          reportFileError(file, err && err.message ? err.message : "load failed");
          return null;
        });

      bufferPending.set(file, promise);
      return promise;
    }

    // -------------------------------------------------------------------------
    // Music crossfades & dramatic dropouts
    // -------------------------------------------------------------------------

    function computeDropoutMultiplier(T) {
      let mult = 1.0;
      for (const d of musicDropouts) {
        const span = Math.max(0.1, d.endT - d.startT);
        const fadeOut = Math.min(Math.max(0.05, d.fadeOut), span * 0.45);
        const fadeIn = Math.max(0.05, d.fadeIn);
        const floorMult = clamp(d.floorGain / BUS_GAINS.music, 0.001, 1.0);

        let local = 1.0;
        if (T < d.startT) {
          local = 1.0;
        } else if (T < d.startT + fadeOut) {
          const s = smoothstep((T - d.startT) / fadeOut);
          local = 1.0 + (floorMult - 1.0) * s;
        } else if (T <= d.endT) {
          local = floorMult;
        } else if (T < d.endT + fadeIn) {
          const s = smoothstep((T - d.endT) / fadeIn);
          local = floorMult + (1.0 - floorMult) * s;
        }
        if (local < mult) mult = local;
      }
      return mult;
    }

    function computeMusicTrackWindow(track) {
      const spec = track.spec;
      const idx = track.index;
      const prev = idx > 0 ? musicTracks[idx - 1].spec : null;
      const next = idx < musicTracks.length - 1 ? musicTracks[idx + 1].spec : null;

      // Fade-in window
      let fadeInStart = spec.startT;
      let fadeInEnd = spec.startT + (idx === 0 ? 0.6 : crossfadeSec * 0.5);
      if (prev && prev.endT > spec.startT + 0.05) {
        // Explicit overlap authored in MUSIC_TRACKS
        const overlap = prev.endT - spec.startT;
        fadeInStart = spec.startT;
        fadeInEnd = spec.startT + Math.min(crossfadeSec, overlap);
      } else if (prev) {
        const prevTail = Math.max(0, (prev.startT + prev.duration) - prev.endT);
        if (prevTail >= 0.7) {
          fadeInStart = spec.startT;
          fadeInEnd = spec.startT + Math.min(crossfadeSec, prevTail);
        }
      }

      // Fade-out window
      const fileEndT = spec.startT + spec.duration;
      let fadeOutStart;
      let fadeOutEnd;
      if (!next) {
        fadeOutEnd = Math.min(spec.endT, fileEndT);
        fadeOutStart = Math.max(spec.startT, fadeOutEnd - 2.0);
      } else if (spec.endT > next.startT + 0.05) {
        // Explicit overlap authored in MUSIC_TRACKS
        const overlap = spec.endT - next.startT;
        fadeOutEnd = Math.min(spec.endT, fileEndT - 0.02);
        fadeOutStart = Math.max(spec.startT, fadeOutEnd - Math.min(crossfadeSec, overlap));
      } else {
        const availTail = Math.max(0, fileEndT - spec.endT);
        if (availTail >= 0.7) {
          fadeOutStart = spec.endT;
          fadeOutEnd = spec.endT + Math.min(crossfadeSec, availTail - 0.05);
        } else {
          fadeOutEnd = Math.min(spec.endT, fileEndT - 0.02);
          fadeOutStart = Math.max(spec.startT, fadeOutEnd - crossfadeSec * 0.5);
        }
      }

      return { fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd };
    }

    function computeMusicTrackWeight(track, T) {
      const w = computeMusicTrackWindow(track);
      if (T < w.fadeInStart || T >= w.fadeOutEnd) return 0;

      let gainIn = 1.0;
      if (w.fadeInEnd > w.fadeInStart && T < w.fadeInEnd) {
        const u = clamp((T - w.fadeInStart) / (w.fadeInEnd - w.fadeInStart), 0, 1);
        gainIn = Math.sin(u * Math.PI * 0.5);
      }

      let gainOut = 1.0;
      if (w.fadeOutEnd > w.fadeOutStart && T > w.fadeOutStart) {
        const u = clamp((T - w.fadeOutStart) / (w.fadeOutEnd - w.fadeOutStart), 0, 1);
        gainOut = Math.cos(u * Math.PI * 0.5);
      }

      return clamp(gainIn * gainOut, 0, 1);
    }

    function ensureMusicTrackElement(track) {
      if (track.el) return track.el;
      const el = createMediaElement(track.spec.file, false);
      el.addEventListener("error", () => {
        reportFileError(track.spec.file, "missing or unreadable");
      });
      track.el = el;

      if (mode === "webaudio") {
        const c = ensureWebAudio();
        if (c && musicGain && !track.sourceNode) {
          try {
            track.sourceNode = c.createMediaElementSource(el);
            track.gainNode = c.createGain();
            track.gainNode.gain.value = 0;
            track.sourceNode.connect(track.gainNode);
            track.gainNode.connect(musicGain);
            track.routedWebAudio = true;
            el.volume = 1.0;
          } catch (_) {
            track.routedWebAudio = false;
            el.volume = 0;
          }
        }
      } else {
        el.volume = 0;
      }
      return el;
    }

    function updateMusic(T, isPlayingNow, forceSeek) {
      const dropoutMult = computeDropoutMultiplier(T);
      const busLevel = BUS_GAINS.music * dropoutMult;

      if (mode === "webaudio" && musicGain) {
        setParam(musicGain.gain, busLevel, forceSeek ? 0 : 0.06);
      }

      for (const track of musicTracks) {
        const file = track.spec.file;
        if (failedFiles.has(file)) continue;

        const weight = computeMusicTrackWeight(track, T);
        const shouldBeActive = isPlayingNow && weight > 0.001;
        const desiredOffset = Math.max(0, T - track.spec.startT);

        // Gently preload the next track ~10 seconds before it enters while playing.
        if (isPlayingNow && !track.preloaded && T >= track.spec.startT - 10 && T < track.spec.startT) {
          const el = ensureMusicTrackElement(track);
          track.preloaded = true;
          el.preload = "auto";
          try { el.load(); } catch (_) {}
        }

        if (!shouldBeActive) {
          if (track.el) {
            if (track.routedWebAudio && track.gainNode) {
              setParam(track.gainNode.gain, 0, forceSeek ? 0 : 0.05);
            } else {
              track.el.volume = 0;
            }
            if (!track.el.paused) {
              track.el.pause();
            }
            if (forceSeek && weight > 0.001) {
              // Seeking while paused: align element if already created.
              if (track.seekCleanup) { track.seekCleanup(); track.seekCleanup = null; }
              const token = ++track.loadToken;
              seekElementSafe(track.el, desiredOffset, () => track.loadToken, token, (fn) => {
                track.seekCleanup = fn;
              });
            }
          }
          track.active = false;
          continue;
        }

        const el = ensureMusicTrackElement(track);
        el.muted = muted;

        const targetTrackGain = clamp(weight * track.spec.relGain, 0, 1.5);
        if (track.routedWebAudio && track.gainNode) {
          setParam(track.gainNode.gain, targetTrackGain, forceSeek ? 0 : 0.06);
        } else {
          el.volume = clamp(busLevel * targetTrackGain, 0, 1);
        }

        const needsSeek = forceSeek || !track.active || (el.readyState >= 1 && Math.abs(el.currentTime - desiredOffset) > 0.85);
        if (needsSeek && desiredOffset < track.spec.duration - 0.15) {
          if (track.seekCleanup) { track.seekCleanup(); track.seekCleanup = null; }
          const token = ++track.loadToken;
          seekElementSafe(el, desiredOffset, () => track.loadToken, token, (fn) => {
            track.seekCleanup = fn;
          });
        }

        if (el.paused && desiredOffset < track.spec.duration - 0.15) {
          safePlayElement(el, file);
        }
        track.active = true;
      }
    }

    function pauseMusic() {
      for (const track of musicTracks) {
        if (track.el && !track.el.paused) {
          track.el.pause();
        }
      }
    }

    // -------------------------------------------------------------------------
    // Ambient beds (looped shore, march, dusk, village)
    // -------------------------------------------------------------------------

    function computeBedEnvelope(bed, T) {
      let best = 0;
      for (const w of bed.spec.windows) {
        if (T < w.startT || T > w.endT) continue;
        const span = Math.max(0.1, w.endT - w.startT);
        const fi = Math.min(bed.spec.fadeIn, span * 0.45);
        const fo = Math.min(bed.spec.fadeOut, span * 0.45);
        const wIn = (fi > 0 && T < w.startT + fi) ? smoothstep((T - w.startT) / fi) : 1;
        const wOut = (fo > 0 && T > w.endT - fo) ? smoothstep((w.endT - T) / fo) : 1;
        const v = Math.min(wIn, wOut);
        if (v > best) best = v;
      }
      return best;
    }

    function bedStartsSoon(bed, T, horizonSec) {
      for (const w of bed.spec.windows) {
        if (T >= w.startT - horizonSec && T <= w.endT) return true;
      }
      return false;
    }

    function stopWebBedSource(bed) {
      bed.generation++;
      if (bed.sourceNode) {
        try { bed.sourceNode.stop(); } catch (_) {}
        try { bed.sourceNode.disconnect(); } catch (_) {}
        bed.sourceNode = null;
      }
      if (bed.gainNode) {
        setParam(bed.gainNode.gain, 0, 0);
      }
      bed.active = false;
      bed.loading = false;
    }

    function startWebBed(bed, T, initialEnv) {
      const c = ensureWebAudio();
      if (!c || !bedGain) return;
      if (bed.active || bed.loading) return;

      if (!bed.gainNode) {
        bed.gainNode = c.createGain();
        bed.gainNode.gain.value = 0;
        bed.gainNode.connect(bedGain);
      }

      const gen = ++bed.generation;
      const launchBuffer = (buf) => {
        if (!buf || !playing || bed.generation !== gen || failedFiles.has(bed.spec.file)) {
          bed.loading = false;
          return;
        }
        const envNow = computeBedEnvelope(bed, lastT);
        if (envNow <= 0.001) {
          bed.loading = false;
          return;
        }
        try {
          const src = c.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          src.connect(bed.gainNode);
          const offset = buf.duration > 0.2 ? (Math.max(0, lastT) % buf.duration) : 0;
          setParam(bed.gainNode.gain, bed.spec.relGain * Math.max(initialEnv, envNow), 0.12);
          src.start(0, offset);
          bed.sourceNode = src;
          bed.active = true;
        } catch (_) {
          bed.usingHtmlFallback = true;
        }
        bed.loading = false;
      };

      const cached = bufferCache.get(bed.spec.file);
      if (cached) {
        launchBuffer(cached);
      } else {
        bed.loading = true;
        loadAudioBuffer(bed.spec.file).then(launchBuffer);
      }
    }

    function updateHtmlBed(bed, env, isPlayingNow, forceSeek) {
      const file = bed.spec.file;
      if (env <= 0.001 || !isPlayingNow) {
        if (bed.htmlEl) {
          bed.htmlEl.volume = 0;
          if (!bed.htmlEl.paused) bed.htmlEl.pause();
        }
        bed.active = false;
        return;
      }

      if (!bed.htmlEl) {
        const el = createMediaElement(file, true);
        el.addEventListener("error", () => reportFileError(file, "missing or unreadable"));
        bed.htmlEl = el;
      }
      bed.htmlEl.muted = muted;
      bed.htmlEl.volume = clamp(bed.spec.effectiveGain * env, 0, 1);

      if (forceSeek && bed.htmlEl.readyState >= 1 && Number.isFinite(bed.htmlEl.duration) && bed.htmlEl.duration > 0.2) {
        try {
          bed.htmlEl.currentTime = Math.max(0, lastT) % bed.htmlEl.duration;
        } catch (_) {}
      }
      if (bed.htmlEl.paused) {
        safePlayElement(bed.htmlEl, file);
      }
      bed.active = true;
    }

    function updateBeds(T, isPlayingNow, forceSeek) {
      for (const bed of ambientBeds) {
        const file = bed.spec.file;
        if (failedFiles.has(file)) continue;

        const env = computeBedEnvelope(bed, T);
        bed.lastEnv = env;

        if (mode === "webaudio" && !bed.usingHtmlFallback) {
          // Preload buffer slightly before entering bed window while playing.
          if (isPlayingNow && !bufferCache.has(file) && !bufferPending.has(file) && bedStartsSoon(bed, T, 14)) {
            loadAudioBuffer(file);
          }

          if (!isPlayingNow || env <= 0.001) {
            if (forceSeek || env <= 0.001) {
              stopWebBedSource(bed);
            }
            continue;
          }

          if (forceSeek && bed.active) {
            stopWebBedSource(bed);
          }

          if (!bed.active && !bed.loading) {
            startWebBed(bed, T, env);
          } else if (bed.active && bed.gainNode) {
            setParam(bed.gainNode.gain, bed.spec.relGain * env, 0.08);
          }
        } else {
          updateHtmlBed(bed, env, isPlayingNow, forceSeek);
        }
      }
    }

    function pauseBeds() {
      // In Web Audio mode, ctx.suspend() freezes active AudioBufferSourceNodes at exact sample.
      // For HTMLAudio beds, explicitly pause without discarding currentTime.
      for (const bed of ambientBeds) {
        if (bed.htmlEl && !bed.htmlEl.paused) {
          bed.htmlEl.pause();
        }
      }
    }

    // -------------------------------------------------------------------------
    // Voice cues (synced to film time T; NEVER plays voice/n05.mp3)
    // -------------------------------------------------------------------------

    function getActiveCue(T) {
      if (!Number.isFinite(T)) return null;
      for (let i = 0; i < voiceCues.length; i++) {
        const c = voiceCues[i];
        if (T >= c.startT && T < c.endT) {
          if (isForbiddenFile(c.file)) return null;
          return c;
        }
      }
      return null;
    }

    function ensureVoiceElement() {
      if (voiceState.el) return voiceState.el;
      const el = createMediaElement("", false);
      el.addEventListener("ended", () => {
        if (voiceState.currentCue) {
          voiceState.endedCueFile = voiceState.currentCue.file;
        }
      });
      el.addEventListener("error", () => {
        if (voiceState.currentCue && voiceState.currentCue.file) {
          reportFileError(voiceState.currentCue.file, "missing or unreadable");
        }
      });
      voiceState.el = el;

      if (mode === "webaudio") {
        const c = ensureWebAudio();
        if (c && voiceGain && !voiceState.sourceNode) {
          try {
            voiceState.sourceNode = c.createMediaElementSource(el);
            voiceState.sourceNode.connect(voiceGain);
            voiceState.routedWebAudio = true;
            el.volume = 1.0;
          } catch (_) {
            voiceState.routedWebAudio = false;
            el.volume = BUS_GAINS.voice;
          }
        }
      } else {
        el.volume = BUS_GAINS.voice;
      }
      return el;
    }

    function stopVoiceElement() {
      voiceState.loadToken++;
      if (voiceState.seekCleanup) {
        voiceState.seekCleanup();
        voiceState.seekCleanup = null;
      }
      if (voiceState.el && !voiceState.el.paused) {
        voiceState.el.pause();
      }
      voiceState.currentCue = null;
      voiceState.endedCueFile = null;
    }

    function startVoiceCue(cue, T, forceSeek) {
      if (!cue || isForbiddenFile(cue.file) || failedFiles.has(cue.file)) return;

      const offset = Math.max(0, T - cue.startT);
      if (offset >= cue.duration - 0.12) return;

      const el = ensureVoiceElement();
      el.muted = muted;
      if (!voiceState.routedWebAudio) {
        el.volume = BUS_GAINS.voice;
      }

      const sameCue = voiceState.currentCue && voiceState.currentCue.file === cue.file;
      if (sameCue) {
        if (voiceState.endedCueFile === cue.file && !forceSeek) return;
        voiceState.endedCueFile = null;

        const drift = el.readyState >= 1 ? Math.abs(el.currentTime - offset) : 0;
        const threshold = forceSeek ? 0.05 : (el.paused ? 0.40 : 0.85);
        if (drift > threshold || forceSeek) {
          if (voiceState.seekCleanup) { voiceState.seekCleanup(); voiceState.seekCleanup = null; }
          const token = ++voiceState.loadToken;
          seekElementSafe(el, offset, () => voiceState.loadToken, token, (fn) => {
            voiceState.seekCleanup = fn;
          });
        }
        if (el.paused) {
          safePlayElement(el, cue.file);
        }
        return;
      }

      // Switching to a new voice file.
      if (voiceState.seekCleanup) {
        voiceState.seekCleanup();
        voiceState.seekCleanup = null;
      }
      const token = ++voiceState.loadToken;
      voiceState.currentCue = cue;
      voiceState.endedCueFile = null;

      if (!el.paused) el.pause();
      el.src = cue.file;
      el.load();

      if (offset > 0.05) {
        seekElementSafe(el, offset, () => voiceState.loadToken, token, (fn) => {
          voiceState.seekCleanup = fn;
        });
      }
      safePlayElement(el, cue.file);
    }

    function notifyCueChangeIfNeeded(cue) {
      const nextFile = cue ? cue.file : null;
      if (nextFile !== lastReportedCueFile) {
        lastReportedCueFile = nextFile;
        if (onCueChange) {
          try { onCueChange(cue); } catch (_) {}
        }
      }
    }

    function updateVoice(T, isPlayingNow) {
      const cue = getActiveCue(T);
      notifyCueChangeIfNeeded(cue);

      if (!isPlayingNow) {
        if (voiceState.el && !voiceState.el.paused) {
          voiceState.el.pause();
        }
        return;
      }

      if (cue) {
        startVoiceCue(cue, T, false);
        return;
      }

      // Between voice cues: allow a tiny natural tail (<= 0.45s) on the just-finished cue
      // so final syllables never clip; otherwise stop cleanly.
      if (voiceState.currentCue && voiceState.el && !voiceState.el.paused) {
        const cur = voiceState.currentCue;
        const outsideTail = T < cur.startT - 0.1 || T > cur.endT + 0.45;
        if (outsideTail) {
          stopVoiceElement();
        }
      }
    }

    function seekVoice(T, isPlayingNow) {
      voiceState.endedCueFile = null;
      const cue = getActiveCue(T);
      notifyCueChangeIfNeeded(cue);

      if (!cue) {
        stopVoiceElement();
        return;
      }

      if (isPlayingNow) {
        startVoiceCue(cue, T, true);
      } else {
        // Paused seek: avoid issuing network fetches while scrubbing across steps;
        // if already holding the same cue, seek it in place, otherwise reset so play(T) loads cleanly.
        if (voiceState.currentCue && voiceState.currentCue.file === cue.file && voiceState.el) {
          if (!voiceState.el.paused) voiceState.el.pause();
          const offset = Math.max(0, T - cue.startT);
          if (voiceState.seekCleanup) { voiceState.seekCleanup(); voiceState.seekCleanup = null; }
          const token = ++voiceState.loadToken;
          seekElementSafe(voiceState.el, offset, () => voiceState.loadToken, token, (fn) => {
            voiceState.seekCleanup = fn;
          });
        } else {
          stopVoiceElement();
        }
      }
    }

    function pauseVoice() {
      if (voiceState.el && !voiceState.el.paused) {
        voiceState.el.pause();
      }
    }

    // -------------------------------------------------------------------------
    // Event SFX (triggered once when T crosses cue.startT during forward play)
    // -------------------------------------------------------------------------

    function stopAllActiveSfx() {
      sfxState.generation++;
      for (const src of sfxState.activeWebSources) {
        try { src.stop(); } catch (_) {}
        try { src.disconnect(); } catch (_) {}
      }
      sfxState.activeWebSources.clear();

      for (const el of sfxState.activeHtmlEls) {
        try { el.pause(); } catch (_) {}
        el.onended = null;
        el.onerror = null;
      }
      sfxState.activeHtmlEls.clear();
    }

    function resetSfxCursor(T) {
      stopAllActiveSfx();
      sfxState.firedIndices.clear();
      for (let i = 0; i < sfxCues.length; i++) {
        if (sfxCues[i].startT < T) {
          sfxState.firedIndices.add(i);
        }
      }
      lastUpdateT = T;
    }

    function triggerHtmlSfx(cue) {
      if (failedFiles.has(cue.file)) return;
      const el = createMediaElement(cue.file, false);
      el.volume = clamp(cue.effectiveGain, 0, 1);
      el.muted = muted;
      const cleanup = () => {
        sfxState.activeHtmlEls.delete(el);
        el.onended = null;
        el.onerror = null;
      };
      el.onended = cleanup;
      el.onerror = () => {
        cleanup();
        reportFileError(cue.file, "missing or unreadable");
      };
      sfxState.activeHtmlEls.add(el);
      safePlayElement(el, cue.file);
    }

    function triggerSfx(cue) {
      if (!cue || isForbiddenFile(cue.file) || failedFiles.has(cue.file)) return;

      if (mode === "webaudio") {
        const c = ensureWebAudio();
        if (!c || !sfxGain) {
          triggerHtmlSfx(cue);
          return;
        }
        const gen = sfxState.generation;
        const playBuf = (buf) => {
          if (!buf || !playing || sfxState.generation !== gen) return;
          try {
            const src = c.createBufferSource();
            src.buffer = buf;
            const g = c.createGain();
            g.gain.value = cue.relGain;
            src.connect(g);
            g.connect(sfxGain);
            sfxState.activeWebSources.add(src);
            src.onended = () => {
              sfxState.activeWebSources.delete(src);
              try { src.disconnect(); } catch (_) {}
              try { g.disconnect(); } catch (_) {}
            };
            src.start(0);
          } catch (_) {
            triggerHtmlSfx(cue);
          }
        };

        const cached = bufferCache.get(cue.file);
        if (cached) {
          playBuf(cached);
        } else {
          loadAudioBuffer(cue.file).then(playBuf);
        }
      } else {
        triggerHtmlSfx(cue);
      }
    }

    function updateSfx(T, isPlayingNow) {
      if (!isPlayingNow) return;

      const prevT = lastUpdateT === null ? T : lastUpdateT;

      // Guard against backward jumps or large forward skips (e.g. backgrounded tab) without explicit seek().
      if (T < prevT - 0.25) {
        resetSfxCursor(T);
        return;
      }
      if (T - prevT > 2.5) {
        for (let i = 0; i < sfxCues.length; i++) {
          if (sfxCues[i].startT < T - 0.5) {
            sfxState.firedIndices.add(i);
          }
        }
      }

      for (let i = 0; i < sfxCues.length; i++) {
        const cue = sfxCues[i];
        // Preload upcoming SFX buffers ~16 seconds ahead in Web Audio mode for zero-latency triggers.
        if (mode === "webaudio" && cue.startT > T && cue.startT <= T + 16) {
          if (!bufferCache.has(cue.file) && !bufferPending.has(cue.file) && !failedFiles.has(cue.file)) {
            loadAudioBuffer(cue.file);
          }
        }

        if (sfxState.firedIndices.has(i)) continue;
        if (cue.startT <= T && cue.startT >= prevT - 0.05) {
          sfxState.firedIndices.add(i);
          triggerSfx(cue);
        }
      }

      lastUpdateT = T;
    }

    function pauseSfx() {
      // In Web Audio mode, ctx.suspend() pauses active AudioBufferSourceNodes in place.
      for (const el of sfxState.activeHtmlEls) {
        if (!el.paused) el.pause();
      }
    }

    function resumeHtmlSfx() {
      for (const el of sfxState.activeHtmlEls) {
        if (el.paused && !el.ended) {
          el.muted = muted;
          safePlayElement(el, el.src);
        }
      }
    }

    // -------------------------------------------------------------------------
    // Public API
    // -------------------------------------------------------------------------

    function unlock() {
      if (mode === "webaudio") {
        ensureWebAudio();
        resumeContextIfNeeded();
      }
    }

    function play(T) {
      const targetT = Number.isFinite(T) ? T : lastT;
      lastT = targetT;
      playing = true;

      if (mode === "webaudio") {
        ensureWebAudio();
        resumeContextIfNeeded();
      }

      if (lastUpdateT === null) {
        resetSfxCursor(targetT);
      } else {
        resumeHtmlSfx();
      }

      updateMusic(targetT, true, false);
      updateBeds(targetT, true, false);
      updateVoice(targetT, true);
      updateSfx(targetT, true);
    }

    function pause() {
      playing = false;
      pauseVoice();
      pauseMusic();
      pauseBeds();
      pauseSfx();

      if (mode === "webaudio" && ctx && ctx.state === "running") {
        try {
          ctx.suspend().catch(() => {});
        } catch (_) {}
      }
    }

    function seek(T, isPlayingArg) {
      const targetT = Number.isFinite(T) ? Math.max(0, T) : lastT;
      const shouldPlay = typeof isPlayingArg === "boolean" ? isPlayingArg : playing;
      lastT = targetT;
      playing = shouldPlay;

      if (shouldPlay && mode === "webaudio") {
        ensureWebAudio();
        resumeContextIfNeeded();
      }

      resetSfxCursor(targetT);
      updateMusic(targetT, shouldPlay, true);
      updateBeds(targetT, shouldPlay, true);
      seekVoice(targetT, shouldPlay);

      if (!shouldPlay && mode === "webaudio" && ctx && ctx.state === "running") {
        try {
          ctx.suspend().catch(() => {});
        } catch (_) {}
      }
    }

    function update(T, isPlayingArg) {
      const targetT = Number.isFinite(T) ? Math.max(0, T) : lastT;
      const isPlayingNow = typeof isPlayingArg === "boolean" ? isPlayingArg : playing;
      lastT = targetT;
      playing = isPlayingNow;

      // Keep UI cue sync fresh even while paused, without spinning up AudioContext prematurely.
      if (!isPlayingNow) {
        notifyCueChangeIfNeeded(getActiveCue(targetT));
        return;
      }

      if (mode === "webaudio" && ctx && (ctx.state === "suspended" || ctx.state === "interrupted")) {
        resumeContextIfNeeded();
      }

      updateMusic(targetT, true, false);
      updateBeds(targetT, true, false);
      updateVoice(targetT, true);
      updateSfx(targetT, true);
    }

    function setMuted(nextMuted) {
      muted = Boolean(nextMuted);

      if (mode === "webaudio" && masterGain) {
        setParam(masterGain.gain, muted ? 0 : 1.0, 0.015);
        if (!muted && playing) {
          resumeContextIfNeeded();
        }
      }

      if (voiceState.el) voiceState.el.muted = muted;
      for (const track of musicTracks) {
        if (track.el) track.el.muted = muted;
      }
      for (const bed of ambientBeds) {
        if (bed.htmlEl) bed.htmlEl.muted = muted;
      }
      for (const el of sfxState.activeHtmlEls) {
        el.muted = muted;
      }
    }

    function isMuted() {
      return muted;
    }

    function getMode() {
      return mode;
    }

    function getLastError() {
      return lastError;
    }

    return {
      unlock,
      play,
      pause,
      seek,
      update,
      setMuted,
      isMuted,
      getMode,
      getLastError,
      getActiveCue,
    };
  }

  window.PinkieAudio = { createAudioEngine };
})();
