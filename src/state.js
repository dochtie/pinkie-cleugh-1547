// Pure continuous clock stateAt(T, viewportW, viewportH) for the full 404-second
// Battle of Pinkie Cleugh (10 September 1547) simulation — all 11 steps,
// verified East Lothian geography, 65-ship Tudor fleet, 15 Fa'side Hill cannon,
// 8,200 Black Saturday lights, modern Wallyford overlay, curved troop choreography,
// synchronized audio/shot cues, and step-by-step historical honesty data.

(function () {
  const BD = window.PINKIE_BATTLE_DATA;
  const AM = window.PINKIE_AUDIO_MANIFEST || { files: [] };

  const DURATION = 404.0;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function lerpAngleDeg(a, b, t) {
    let d = ((b - a + 540) % 360) - 180;
    return a + d * t;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function smoothPolyline(pts, subdivs = 6) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < subdivs; s++) {
        const t = s / subdivs;
        const t2 = t * t;
        const t3 = t2 * t;
        const e = 0.5 * (
          2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
        );
        const n = 0.5 * (
          2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
        );
        out.push([e, n]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function coastNorthAt(e) {
    const pts = BD.map.coast;
    if (e <= pts[0][0]) return pts[0][1];
    if (e >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    const idx = (e - pts[0][0]) / 250;
    const i0 = Math.max(0, Math.min(pts.length - 2, Math.floor(idx)));
    const f = idx - i0;
    const u = f * f * (3 - 2 * f);
    return pts[i0][1] * (1 - u) + pts[i0 + 1][1] * u;
  }

  // River Esk meets the Firth coastline cleanly at 673220 (never poking out past the shoreline!)
  // and meanders organically southwards off the lower edge of the drawing.
  const eskPoints = BD.map.riverEsk.slice(0, -1); // up to [334535, 673000]
  const mouthN = coastNorthAt(334565) - 2;
  const ESK_RAW = [
    [332850, 663200],
    [333080, 664050],
    [333460, 664880],
    [333180, 665720],
    [333480, 666540],
    [333250, 667300],
    [333520, 667780],
    [333890, 668240],
    [333820, 668680],
    [334160, 669100],
    [334420, 669480],
    [334370, 669780],
    ...eskPoints,
    [334565, mouthN],
  ];
  const ESK_SMOOTH = smoothPolyline(ESK_RAW, 6);
  const COAST_SMOOTH = smoothPolyline(BD.map.coast, 6);
  // Split coastline cleanly at a natural asymmetric Esk estuary mouth
  const COAST_WEST = COAST_SMOOTH.filter(([e]) => e <= 334468);
  COAST_WEST.push([334475, coastNorthAt(334475)]);
  const COAST_EAST = [[334668, coastNorthAt(334668)], ...COAST_SMOOTH.filter(([e]) => e >= 334674)];

  // Subtle meandering East Lothian burn trickling organically inside Howe Mire basin
  const MIRE_BURN = smoothPolyline([
    [336580, 671345],
    [336350, 671395],
    [336120, 671380],
    [335900, 671445],
    [335640, 671430],
  ], 5);

  // Historic 1547 Lothian tracks — gently meandering around contours, bridge, kirkyard & coastal hamlets
  const ROADS_SMOOTH = [
    // Great Coast Road from Edinburgh / Leith through Musselburgh Old Bridge to Prestonpans
    smoothPolyline([
      [330800, 673040],
      [331450, 672940],
      [332150, 672890],
      [332820, 672740],
      [333460, 672625],
      [333994, 672471], // stone Esk bridge
      [334420, 672520],
      [334920, 672670],
      [335520, 672830],
      [336120, 673090],
      [336760, 673320],
      [337420, 673640],
      [338050, 674080],
      [338680, 674410],
      [339420, 674740],
    ], 6),
    // Inland lane from Musselburgh Bridge past Inveresk Kirk along the southern side of Howe Mire up to Fa'side Castle
    smoothPolyline([
      [333994, 672471],
      [334230, 672270],
      [334490, 672070],
      [334920, 671860],
      [335480, 671790],
      [336080, 671660],
      [336680, 671460],
      [337240, 671220],
      [337740, 670970],
      [338450, 670790],
      [339400, 670660],
    ], 6),
    // South-western Dalkeith track west of the Esk (follows true SSW route toward Dalkeith cleanly off bottom plate edge)
    smoothPolyline([
      [333460, 672625],
      [333360, 672180],
      [333220, 671720],
      [333080, 671240],
      [332940, 670720],
      [332780, 670180],
      [332600, 669520],
      [332400, 668550],
      [332200, 667400],
      [332020, 666200],
    ], 6),
  ];

  function hash21(x, y) {
    let px = ((x * 123.34) % 1 + 1) % 1;
    let py = ((y * 456.21) % 1 + 1) % 1;
    const d = px * (py + 45.32) + py * (px + 45.32);
    px += d; py += d;
    return (((px * py) % 1) + 1) % 1;
  }
  function vnoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash21(ix, iy), b = hash21(ix + 1, iy);
    const c = hash21(ix, iy + 1), d = hash21(ix + 1, iy + 1);
    return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy;
  }
  function fbm(x, y) {
    let v = 0, a = 0.5;
    for (let i = 0; i < 4; i++) {
      v += a * vnoise(x, y);
      const nx = (0.80 * x - 0.60 * y) * 2.04 + 17.3;
      const ny = (0.60 * x + 0.80 * y) * 2.04 + 9.1;
      x = nx; y = ny;
      a *= 0.5;
    }
    return v;
  }

  // Distance to a ridge line-segment [ax,ay]->[bx,by] for natural elongated East Lothian ridges
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy + 1e-6;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function elevationAt(e, n) {
    const cn = coastNorthAt(e);
    const inland = Math.max(0, cn - n);
    // Gentle East Lothian coastal rise from Forth foreshore inland
    const h = smoothstep(0, 2900, inland) * 22.0;

    // 1. Sculpted Fa'side -> Carberry Escarpment spine with geological spurs & incised cleugh gullies
    const dRidge1 = segDist(e, n, 337720, 670960, 339420, 671480);
    const dRidge2 = segDist(e, n, 335320, 669240, 337760, 670980);
    const dSpurN  = segDist(e, n, 337280, 671180, 338340, 671860);
    const dSpurW  = segDist(e, n, 336380, 670580, 337180, 670820);
    const fasidePeak = 102.0 * Math.exp(-(dRidge1 * dRidge1) / (880 * 880));
    const ridgeSpine = 78.0  * Math.exp(-(dRidge2 * dRidge2) / (760 * 760));
    const spurs = 26.0 * Math.exp(-(dSpurN * dSpurN) / (460 * 460))
                + 22.0 * Math.exp(-(dSpurW * dSpurW) / (440 * 440));
    // Crown summit knob right beneath Fa'side Castle (131 m)
    const dfx = e - 337780, dfy = n - 670960;
    const crown = 28.0 * Math.exp(-(dfx * dfx) / (660 * 660) - (dfy * dfy) / (500 * 500));
    // Subtle natural NW cleugh hollows
    const cleugh1 = -5.5 * Math.exp(-Math.pow(segDist(e, n, 336880, 671280, 337540, 670960) / 220, 2));
    const cleugh2 = -6.0 * Math.exp(-Math.pow(segDist(e, n, 335980, 670520, 336680, 670280) / 230, 2));
    const mainEscarp = Math.max(fasidePeak, ridgeSpine) + crown + spurs + cleugh1 + cleugh2;

    // 2. Inveresk Kirk knoll & steep eastern river bluff overlooking the Esk loop
    const dInv = segDist(e, n, 334260, 671860, 334720, 672200);
    const inveresk = 36.0 * Math.exp(-(dInv * dInv) / (360 * 360));

    // 3. Elevated Western Scottish Camp terrace (Edmonstone / Monktonhall rise west of Esk)
    const dWest = segDist(e, n, 331820, 671380, 332420, 672580);
    const wbank = 28.0 * Math.exp(-(dWest * dWest) / (780 * 780));

    // 4. Howe Mire shallow damp basin (~29 m at 336060, 671440)
    const dmx = e - 336040, dmy = n - 671440;
    const mireDip = -15.0 * Math.exp(-(dmx * dmx) / (640 * 640) - (dmy * dmy) / (390 * 390));

    // 5. Gentle carved Esk river trough
    const dEskEst = Math.abs(e - (334250 + (n - 672000) * 0.14));
    const eskValley = -12.0 * Math.exp(-(dEskEst * dEskEst) / (260 * 260)) * smoothstep(669000, 672900, n);

    const micro = (fbm(e * 0.0016, n * 0.0016) - 0.5) * 8.5 * smoothstep(0, 380, inland);
    return Math.max(0, h + mainEscarp + inveresk + wbank + mireDip + eskValley + micro);
  }

  function elevationGrad(e, n) {
    const eps = 24;
    const hx = (elevationAt(e + eps, n) - elevationAt(e - eps, n)) / (2 * eps);
    const hy = (elevationAt(e, n + eps) - elevationAt(e, n - eps)) / (2 * eps);
    return [hx, hy];
  }

  // Exact 65 English ships (35 fighting ships + 30 supply vessels) arranged in authentic 1547 naval divisions
  function buildFleet65() {
    const rng = mulberry32(15470937);
    const ships = [];

    function placeInCluster(cx, cy, rx, ry, minOffCoast, minDist) {
      for (let attempt = 0; attempt < 180; attempt++) {
        const a = rng() * Math.PI * 2;
        const r = (rng() + rng()) * 0.5;
        const e = Math.max(334780, Math.min(338380, cx + Math.cos(a) * rx * r));
        const cn = coastNorthAt(e);
        const rawN = cy + Math.sin(a) * ry * r;
        const minN = cn + minOffCoast;
        const labelClearCap = (e < 335950) ? 674140 : 674380;
        const maxN = Math.min(labelClearCap, cn + 1200);
        if (maxN <= minN + 18) continue;
        const n = Math.max(minN, Math.min(maxN, rawN));
        let ok = true;
        for (const s of ships) {
          if (Math.hypot(s.e - e, (s.n - n) * 1.28) < minDist) { ok = false; break; }
        }
        if (ok) return [e, n];
      }
      for (let attempt = 0; attempt < 220; attempt++) {
        const e = 335480 + rng() * 2720;
        const cn = coastNorthAt(e);
        const minN = cn + 165;
        const labelClearCap = (e < 335950) ? 674140 : 674380;
        const maxN = Math.min(labelClearCap, cn + 1080);
        if (maxN <= minN + 20) continue;
        const n = minN + rng() * (maxN - minN);
        let ok = true;
        for (const s of ships) {
          if (Math.hypot(s.e - e, (s.n - n) * 1.25) < minDist * 0.72) { ok = false; break; }
        }
        if (ok) return [e, n];
      }
      return [336100 + rng() * 1200, 673950 + rng() * 340];
    }

    // 1. Inshore Tudor war-galley & scout pinnace picket off Musselburgh / Esk mouth (6 close-in warships)
    const inshoreSpecs = [
      [334920, 195, true,  1.06, -1],
      [335340, 215, true,  1.00, -1],
      [335160, 325, false, 0.88, -1],
      [335580, 195, false, 0.90,  1],
      [335780, 325, false, 0.92, -1],
      [335440, 425, false, 0.90,  1],
    ];
    let wid = 0;
    for (const [ie, offN, isGal, sc, flip] of inshoreSpecs) {
      ships.push({
        id: wid, e: ie, n: coastNorthAt(ie) + offN, warship: true, galley: isGal, flagship: false,
        hullStyle: isGal ? 2 : 1, masts: 2, sailState: isGal ? 2 : (wid % 2),
        scale: sc, headingFlip: flip, heel: -0.04 + (rng() - 0.5) * 0.08, yaw: -0.08 + (rng() - 0.5) * 0.14, seed: rng(),
      });
      wid++;
    }

    // 2. Admiral Clinton's main fighting battle squadron (29 warships)
    const warClusters = [
      { cx: 336340, cy: 673990, rx: 540, ry: 245, count: 17, minOff: 210, minD: 118 },
      { cx: 337180, cy: 674260, rx: 430, ry: 205, count: 12, minOff: 205, minD: 116 },
    ];
    for (const cl of warClusters) {
      for (let k = 0; k < cl.count; k++) {
        const [e, n] = placeInCluster(cl.cx, cl.cy, cl.rx, cl.ry, cl.minOff, cl.minD);
        const isFlag = (wid === 14);
        const isCarrack = isFlag || (wid % 3 === 0);
        ships.push({
          id: wid, e, n, warship: true, galley: false, flagship: isFlag,
          hullStyle: isCarrack ? 0 : 1,
          masts: isCarrack ? 3 : 2,
          sailState: isFlag ? 2 : (wid % 4 === 0 ? 2 : (wid % 3 === 0 ? 0 : 1)),
          scale: isFlag ? 1.22 : (isCarrack ? (0.94 + rng() * 0.14) : (0.82 + rng() * 0.12)),
          headingFlip: isFlag ? -1 : (rng() < 0.58 ? -1 : 1),
          heel: -0.04 + (rng() - 0.5) * 0.10,
          yaw: -0.06 + (rng() - 0.5) * 0.16,
          seed: rng(),
        });
        wid++;
      }
    }

    // 3. 30 victualling & supply hoys cleanly spaced across the roadstead off Prestonpans
    const supClusters = [
      { cx: 337620, cy: 674250, rx: 410, ry: 185, count: 14, minOff: 160, minD: 102 },
      { cx: 338180, cy: 674430, rx: 320, ry: 150, count: 10, minOff: 155, minD: 96  },
      { cx: 336120, cy: 674220, rx: 310, ry: 145, count:  6, minOff: 260, minD: 108 },
    ];
    let sid = 35;
    for (const cl of supClusters) {
      for (let k = 0; k < cl.count; k++) {
        const [e, n] = placeInCluster(cl.cx, cl.cy, cl.rx, cl.ry, cl.minOff, cl.minD);
        ships.push({
          id: sid, e, n, warship: false, galley: false, flagship: false,
          hullStyle: 3,
          masts: rng() < 0.42 ? 2 : 1,
          sailState: rng() < 0.38 ? 0 : (rng() < 0.74 ? 1 : 2),
          scale: 0.72 + rng() * 0.14,
          headingFlip: rng() < 0.54 ? -1 : 1,
          heel: -0.03 + (rng() - 0.5) * 0.12,
          yaw: -0.05 + (rng() - 0.5) * 0.18,
          seed: rng(),
        });
        sid++;
      }
    }

    ships.sort((a, b) => b.n - a.n);
    return ships;
  }

  const FLEET_65 = buildFleet65();
  const GALLEY_PRIMARY = FLEET_65.find((s) => s.id === 0) || FLEET_65[0];
  const GALLEY_SECOND  = FLEET_65.find((s) => s.id === 1) || FLEET_65[1];
  const INSHORE_WARSHIPS = FLEET_65.filter((s) => s.id < 6);

  // ---------------------------------------------------------------------------
  // 1. Exact Timeline (DURATION = 404.0s) & Step Bookmarks
  // ---------------------------------------------------------------------------
  const STEP_BOOKMARKS = [
    { step: 1,  t: 0,   endT: 24,  hour: "6 am",     title: "Dawn",              music: "m1" },
    { step: 2,  t: 24,  endT: 48,  hour: "",         title: "The wedding",       music: "m1" },
    { step: 3,  t: 48,  endT: 88,  hour: "7 am",     title: "Two armies",        music: "m1" },
    { step: 4,  t: 88,  endT: 136, hour: "8 am",     title: "Across the Esk",    music: "m2" },
    { step: 5,  t: 136, endT: 154, hour: "9 am",     title: "The galley",        music: "m2" },
    { step: 6,  t: 154, endT: 176, hour: "10 am",    title: "Race for the hill", music: "m2" },
    { step: 7,  t: 176, endT: 224, hour: "11.30 am", title: "The hedgehog",      music: "m3" },
    { step: 8,  t: 224, endT: 272, hour: "12.30 pm", title: "The storm of shot", music: "m3" },
    { step: 9,  t: 272, endT: 310, hour: "1 pm",     title: "They fly!",         music: "m4" },
    { step: 10, t: 310, endT: 354, hour: "dusk",     title: "Black Saturday",    music: "m4" },
    { step: 11, t: 354, endT: 404, hour: "today",    title: "Wallyford",         music: "m5" },
  ];

  function stepAt(T) {
    const tc = clamp(Number.isFinite(T) ? T : 0, 0, DURATION);
    for (let i = STEP_BOOKMARKS.length - 1; i >= 0; i--) {
      if (tc >= STEP_BOOKMARKS[i].t) return STEP_BOOKMARKS[i];
    }
    return STEP_BOOKMARKS[0];
  }

  function buildDayLineProfile() {
    const out = [];
    for (let i = 0; i < BD.steps.length; i++) {
      const st = BD.steps[i];
      const bm = STEP_BOOKMARKS[i] || STEP_BOOKMARKS[STEP_BOOKMARKS.length - 1];
      let scE = 0, scN = 0, scW = 0, enE = 0, enN = 0, enW = 0, scFled = 0;
      for (const [gid, g] of Object.entries(st.groups)) {
        const side = BD.groups[gid].side;
        if (side === "Scots") {
          scFled += g.fled;
          for (const b of g.blocks) { scE += b[0] * b[3]; scN += b[1] * b[3]; scW += b[3]; }
        } else {
          for (const b of g.blocks) { enE += b[0] * b[3]; enN += b[1] * b[3]; enW += b[3]; }
        }
      }
      const dist = (scW > 0 && enW > 0) ? Math.hypot(scE / scW - enE / enW, scN / scW - enN / enW) : 0;
      out.push({ step: st.step, title: st.title, t: bm.t, endT: bm.endT, scW, scFled, enW, dist });
    }
    return out;
  }

  const DAY_LINE_PROFILE = buildDayLineProfile();

  // ---------------------------------------------------------------------------
  // 2. Audio Manifest Index, VOICE_CUES (strictly omitting voice/n05.mp3!),
  //    MUSIC_TRACKS, MUSIC_DROPOUTS, AMBIENT_BEDS, and SFX_CUES
  // ---------------------------------------------------------------------------
  const MANIFEST_BY_FILE = {};
  for (const entry of (AM.files || [])) {
    MANIFEST_BY_FILE[entry.file] = entry;
  }

  // Strictly 24 voice cues — voice/n05.mp3 is intentionally omitted for honesty!
  const VOICE_SCHEDULE = [
    { file: "voice/n01.mp3", startT: 4.5,   step: 1,  fallbackSec: 15.73 },
    { file: "voice/n02.mp3", startT: 26.0,  step: 2,  fallbackSec: 17.16 },
    { file: "voice/n03.mp3", startT: 50.0,  step: 3,  fallbackSec: 12.43 },
    { file: "voice/n04.mp3", startT: 64.0,  step: 3,  fallbackSec: 13.32 },
    // voice/n05.mp3 OMITTED — leaves ~10.7s of quiet push-in/pull-back in Step 3
    { file: "voice/n06.mp3", startT: 89.5,  step: 4,  fallbackSec: 14.29 },
    { file: "voice/p07.mp3", startT: 104.5, step: 4,  fallbackSec: 7.81  },
    { file: "voice/n08.mp3", startT: 113.0, step: 4,  fallbackSec: 6.92  },
    { file: "voice/n09.mp3", startT: 120.8, step: 4,  fallbackSec: 13.32 },
    { file: "voice/n10.mp3", startT: 138.0, step: 5,  fallbackSec: 11.08 },
    { file: "voice/n11.mp3", startT: 155.5, step: 6,  fallbackSec: 7.81  },
    { file: "voice/p12.mp3", startT: 164.5, step: 6,  fallbackSec: 7.71  },
    { file: "voice/n13.mp3", startT: 180.5, step: 7,  fallbackSec: 10.08 },
    { file: "voice/p15.mp3", startT: 192.5, step: 7,  fallbackSec: 7.97  },
    { file: "voice/n16.mp3", startT: 203.0, step: 7,  fallbackSec: 12.36 },
    { file: "voice/n17.mp3", startT: 225.5, step: 8,  fallbackSec: 10.37 },
    { file: "voice/p18.mp3", startT: 237.5, step: 8,  fallbackSec: 10.11 },
    { file: "voice/n19.mp3", startT: 249.5, step: 8,  fallbackSec: 16.67 },
    { file: "voice/p20.mp3", startT: 274.5, step: 9,  fallbackSec: 5.25  },
    { file: "voice/p21.mp3", startT: 282.0, step: 9,  fallbackSec: 11.65 },
    { file: "voice/n22.mp3", startT: 294.8, step: 9,  fallbackSec: 14.84 },
    { file: "voice/n23.mp3", startT: 313.0, step: 10, fallbackSec: 19.33 },
    { file: "voice/n25.mp3", startT: 334.0, step: 10, fallbackSec: 9.40  },
    // 343.4..354.0: >10.5 seconds of complete silent hold with all 8,200 lights lit
    { file: "voice/n26.mp3", startT: 358.0, step: 11, fallbackSec: 18.52 },
    { file: "voice/n28.mp3", startT: 386.0, step: 11, fallbackSec: 5.41  },
  ];

  const VOICE_CUES = VOICE_SCHEDULE.map((spec) => {
    const m = MANIFEST_BY_FILE[spec.file] || {};
    const duration = typeof m.seconds === "number" ? m.seconds : spec.fallbackSec;
    const id = spec.file.replace(/^voice\/|\.mp3$/g, "");
    const speaker = m.speaker || (id.startsWith("p") ? "William Patten (quoted)" : "narrator");
    return {
      id,
      file: spec.file,
      step: spec.step,
      startT: spec.startT,
      endT: +(spec.startT + duration).toFixed(2),
      duration,
      speaker,
      isPatten: speaker.indexOf("Patten") !== -1,
      text: m.text || "",
    };
  });

  const MUSIC_TRACKS = [
    { id: "m1", file: "music/m1.mp3", startT: 0,   endT: 88,  duration: (MANIFEST_BY_FILE["music/m1.mp3"] || {}).seconds || 88.03, steps: [1, 2, 3], use: "Opening: dawn to the two armies" },
    { id: "m2", file: "music/m2.mp3", startT: 88,  endT: 176, duration: (MANIFEST_BY_FILE["music/m2.mp3"] || {}).seconds || 88.03, steps: [4, 5, 6], use: "Across the Esk to the race for the hill" },
    { id: "m3", file: "music/m3.mp3", startT: 176, endT: 272, duration: (MANIFEST_BY_FILE["music/m3.mp3"] || {}).seconds || 96.02, steps: [7, 8],    use: "The charge" },
    { id: "m4", file: "music/m4.mp3", startT: 272, endT: 354, duration: (MANIFEST_BY_FILE["music/m4.mp3"] || {}).seconds || 82.03, steps: [9, 10],   use: "The rout and Black Saturday" },
    { id: "m5", file: "music/m5.mp3", startT: 354, endT: 404, duration: (MANIFEST_BY_FILE["music/m5.mp3"] || {}).seconds || 50.04, steps: [11],      use: "Wallyford today, the ending" },
  ];

  // Dramatic music dropouts: before pikes lower (Step 7) and before the first light (Step 10)
  const MUSIC_DROPOUTS = [
    { startT: 188.0, endT: 192.8, reason: "Before the pikes come down" },
    { startT: 311.0, endT: 316.5, reason: "Before the first light appears" },
  ];

  // Quiet looping ambient beds (uses shore, march, dusk, village)
  const AMBIENT_BEDS = [
    { id: "shore_open",  file: "sfx/shore.mp3",   startT: 0,   endT: 92,  fadeIn: 2.0, fadeOut: 4.0, gain: 0.22 },
    { id: "march_esk",   file: "sfx/march.mp3",   startT: 89,  endT: 137, fadeIn: 3.0, fadeOut: 3.0, gain: 0.24 },
    { id: "shore_gal",   file: "sfx/shore.mp3",   startT: 135, endT: 156, fadeIn: 2.0, fadeOut: 3.0, gain: 0.26 },
    { id: "march_hill",  file: "sfx/march.mp3",   startT: 155, endT: 177, fadeIn: 2.5, fadeOut: 2.5, gain: 0.22 },
    { id: "dusk_field",  file: "sfx/dusk.mp3",    startT: 308, endT: 376, fadeIn: 4.0, fadeOut: 6.0, gain: 0.25 },
    { id: "village_now", file: "sfx/village.mp3", startT: 362, endT: 404, fadeIn: 6.0, fadeOut: 3.0, gain: 0.24 },
  ];

  // ---------------------------------------------------------------------------
  // 3. Exact Historical Feature Arrays:
  //    HILL_GUNS_15, LIGHTS_8200, MODERN_FEATURES
  // ---------------------------------------------------------------------------

  // All 15 English cannon arranged in 3 natural hillside batteries along Fa'side Hill's upper brow,
  // strictly west/northwest of Fa'side Castle ([337759, 670982], e <= 337640, >= 110m clearance),
  // aimed W/NW toward Howe Mire & the Scottish pike divisions with organic field-artillery stagger
  function buildHillGuns15() {
    const raw = [
      // Lower northern spur battery (5 guns): e = 336860..337060, n = 671400..671560
      [336874, 671544, 226.2, 8.2],
      [336922, 671488, 226.9, 8.7],
      [336968, 671522, 227.6, 7.9],
      [337010, 671448, 228.3, 9.1],
      [337050, 671414, 229.0, 8.4],
      // Mid ridge battery (5 guns): e = 337100..337340, n = 671220..671420
      [337116, 671398, 229.7, 8.8],
      [337170, 671340, 230.4, 7.8],
      [337226, 671366, 231.1, 8.6],
      [337278, 671284, 231.8, 9.2],
      [337330, 671236, 232.5, 8.3],
      // Upper brow battery (5 guns): e = 337420..337640, n = 671020..671220
      [337432, 671204, 233.2, 8.5],
      [337486, 671144, 233.9, 9.0],
      [337542, 671172, 234.6, 8.1],
      [337582, 671094, 235.3, 8.9],
      [337626, 671042, 236.0, 8.4],
    ];
    const rng = mulberry32(15470815);
    const targets = [
      [335955, 671380], // Angus front
      [335945, 671295], // Angus south
      [335760, 671310], // Arran centre
      [335795, 671685], // Huntly north
      [335830, 671410], // between Angus and Arran
    ];
    return raw.map(([baseE, baseN, openT, cadence], idx) => {
      const e = Math.min(337638, Math.round(baseE + (rng() - 0.5) * 14));
      const n = Math.round(baseN + (rng() - 0.5) * 14);
      const tgt = targets[idx % targets.length];
      const aimE = tgt[0] + (rng() - 0.5) * 105;
      const aimN = tgt[1] + (rng() - 0.5) * 90;
      const baseAimDeg = (Math.atan2(aimE - e, aimN - n) * 180 / Math.PI + 360) % 360;
      const aimDeg = (baseAimDeg + (rng() - 0.5) * 11 + 360) % 360;
      return {
        id: idx,
        e,
        n,
        elev: Math.round(elevationAt(e, n)),
        aimE,
        aimN,
        aimDeg,
        openT,
        cadence,
        seed: rng(),
      };
    });
  }

  const HILL_GUNS_15 = buildHillGuns15();

  // Deterministic shot/volley schedule shared by stateAt(T).shots and SFX_CUES
  // (SFX startT = flashT + 0.3s so every flash precedes its sound!)
  function buildShotsAndSfx() {
    const shots = [];
    const rng = mulberry32(15470910);
    let sid = 0;

    // Step 5: Galley shots off Musselburgh shore at Argyll's Highland archers
    const galleySalvos = [
      { t0: 136.8, g: GALLEY_PRIMARY, toE: 333460, toN: 672820, sfx: "sfx/cannon1.mp3", gain: 0.58 },
      { t0: 137.35, g: GALLEY_SECOND, toE: 333360, toN: 672760, sfx: null },
      { t0: 141.0, g: GALLEY_PRIMARY, toE: 333310, toN: 672850, sfx: "sfx/cannon2.mp3", gain: 0.54 },
      { t0: 141.6, g: GALLEY_SECOND,  toE: 333220, toN: 672790, sfx: null },
      { t0: 145.6, g: GALLEY_PRIMARY, toE: 333150, toN: 672880, sfx: "sfx/cannon3.mp3", gain: 0.48 },
    ];
    for (const gs of galleySalvos) {
      shots.push({
        id: sid++,
        kind: "galley",
        step: 5,
        t0: gs.t0,
        duration: 0.95,
        fromE: gs.g.e,
        fromN: gs.g.n,
        toE: gs.toE,
        toN: gs.toN,
        gunId: -1,
        spread: 18,
        seed: rng(),
      });
    }

    // Step 8: 15 hill guns opening sequentially from 226.2 and firing salvos through 267.0
    for (const gun of HILL_GUNS_15) {
      for (let t = gun.openT; t <= 266.8; t += gun.cadence) {
        shots.push({
          id: sid++,
          kind: "hillgun",
          step: 8,
          t0: +t.toFixed(2),
          duration: 1.05,
          fromE: gun.e,
          fromN: gun.n,
          toE: gun.aimE + (rng() - 0.5) * 110,
          toN: gun.aimN + (rng() - 0.5) * 95,
          gunId: gun.id,
          spread: 14,
          seed: rng(),
        });
      }
    }

    // Step 8: Inshore English ships firing inland toward Huntly's northern flank
    const shipBroadsideTimes = [238.5, 246.2, 253.5, 261.0];
    for (let bi = 0; bi < shipBroadsideTimes.length; bi++) {
      const bt = shipBroadsideTimes[bi];
      for (let k = 0; k < Math.min(3, INSHORE_WARSHIPS.length); k++) {
        const sh = INSHORE_WARSHIPS[(bi + k) % INSHORE_WARSHIPS.length];
        shots.push({
          id: sid++,
          kind: "ship",
          step: 8,
          t0: +(bt + k * 0.32).toFixed(2),
          duration: 1.35,
          fromE: sh.e,
          fromN: sh.n,
          toE: 335790 + (rng() - 0.5) * 140,
          toN: 671680 + (rng() - 0.5) * 110,
          gunId: -1,
          spread: 20,
          seed: rng(),
        });
      }
    }

    // Step 8: Hackbutters (600 foot) & Gamboa's mounted gunners (200) firing at the ditch edge
    const hackVolleyTimes = [232.0, 235.5, 239.8, 245.5, 251.2, 255.8, 259.8, 264.5];
    const hackOrigins = [
      [336209, 671372, 335960, 671385],
      [336209, 671260, 335960, 671285],
      [336072, 671489, 335945, 671425],
    ];
    for (let vi = 0; vi < hackVolleyTimes.length; vi++) {
      const vt = hackVolleyTimes[vi];
      for (let h = 0; h < hackOrigins.length; h++) {
        const [fe, fn, te, tn] = hackOrigins[h];
        shots.push({
          id: sid++,
          kind: "hackbut",
          step: 8,
          t0: +(vt + h * 0.24).toFixed(2),
          duration: 0.65,
          fromE: fe,
          fromN: fn,
          toE: te + (rng() - 0.5) * 40,
          toN: tn + (rng() - 0.5) * 45,
          gunId: -1,
          spread: 65,
          seed: rng(),
        });
      }
    }

    // Step 8: English arrow sheets rising in arcs with racing ground shadows
    const arrowSheetTimes = [234.8, 238.2, 242.5, 247.4, 252.0, 256.8, 261.4, 266.0];
    const archerArcs = [
      [336252, 671115, 335830, 671260],
      [336252, 671297, 335880, 671345],
      [336252, 671546, 335840, 671645],
    ];
    for (let ai = 0; ai < arrowSheetTimes.length; ai++) {
      const at = arrowSheetTimes[ai];
      for (let r = 0; r < archerArcs.length; r++) {
        const [fe, fn, te, tn] = archerArcs[r];
        shots.push({
          id: sid++,
          kind: "arrow",
          step: 8,
          t0: +(at + r * 0.18).toFixed(2),
          duration: 2.35,
          fromE: fe,
          fromN: fn,
          toE: te + (rng() - 0.5) * 90,
          toN: tn + (rng() - 0.5) * 90,
          gunId: -1,
          spread: 140,
          seed: rng(),
        });
      }
    }

    shots.sort((a, b) => a.t0 - b.t0);

    // Synchronized event SFX cues (every remaining sfx file from the 13 supplied;
    // flash-based cues start at flashT + 0.3s!)
    const rawSfx = [
      // Step 5: Galley cannon fire (flash + 0.3s)
      { id: "galley_1",  file: "sfx/cannon1.mp3", flashT: 136.8, startT: 137.1, gain: 0.58, kind: "galley",  step: 5 },
      { id: "galley_2",  file: "sfx/cannon2.mp3", flashT: 141.0, startT: 141.3, gain: 0.54, kind: "galley",  step: 5 },
      { id: "galley_3",  file: "sfx/cannon3.mp3", flashT: 145.6, startT: 145.9, gain: 0.48, kind: "galley",  step: 5 },
      // Step 7: Cavalry charge & pike clash
      { id: "charge_7",  file: "sfx/cavalry.mp3", flashT: 184.2, startT: 184.5, gain: 0.46, kind: "cavalry", step: 7 },
      { id: "clash_7",   file: "sfx/clash.mp3",   flashT: 197.9, startT: 198.2, gain: 0.50, kind: "clash",   step: 7 },
      // Step 8: The storm of shot (hill guns, ship guns, hackbuts, arrows — all flashT + 0.3s)
      { id: "hill_1",    file: "sfx/cannon1.mp3", flashT: 226.2, startT: 226.5, gain: 0.52, kind: "hillgun", step: 8 },
      { id: "hill_2",    file: "sfx/cannon2.mp3", flashT: 229.0, startT: 229.3, gain: 0.48, kind: "hillgun", step: 8 },
      { id: "hack_1",    file: "sfx/hackbut.mp3", flashT: 232.0, startT: 232.3, gain: 0.46, kind: "hackbut", step: 8 },
      { id: "arr_1",     file: "sfx/arrows1.mp3", flashT: 234.8, startT: 235.1, gain: 0.42, kind: "arrow",   step: 8 },
      { id: "ship_3",    file: "sfx/cannon3.mp3", flashT: 238.5, startT: 238.8, gain: 0.50, kind: "ship",    step: 8 },
      { id: "arr_2",     file: "sfx/arrows2.mp3", flashT: 242.5, startT: 242.8, gain: 0.42, kind: "arrow",   step: 8 },
      { id: "hack_2",    file: "sfx/hackbut.mp3", flashT: 245.5, startT: 245.8, gain: 0.46, kind: "hackbut", step: 8 },
      { id: "hill_4",    file: "sfx/cannon1.mp3", flashT: 249.8, startT: 250.1, gain: 0.50, kind: "hillgun", step: 8 },
      { id: "ship_5",    file: "sfx/cannon2.mp3", flashT: 253.5, startT: 253.8, gain: 0.46, kind: "ship",    step: 8 },
      { id: "arr_3",     file: "sfx/arrows1.mp3", flashT: 256.8, startT: 257.1, gain: 0.40, kind: "arrow",   step: 8 },
      { id: "hack_3",    file: "sfx/hackbut.mp3", flashT: 259.8, startT: 260.1, gain: 0.44, kind: "hackbut", step: 8 },
      { id: "hill_6",    file: "sfx/cannon3.mp3", flashT: 263.2, startT: 263.5, gain: 0.46, kind: "hillgun", step: 8 },
      { id: "arr_4",     file: "sfx/arrows2.mp3", flashT: 266.0, startT: 266.3, gain: 0.36, kind: "arrow",   step: 8 },
      // Step 9: Rout & five-hour cavalry pursuit
      { id: "rout_9",    file: "sfx/rout.mp3",    flashT: 273.9, startT: 274.2, gain: 0.48, kind: "rout",    step: 9 },
      { id: "pursuit_9", file: "sfx/cavalry.mp3", flashT: 288.7, startT: 289.0, gain: 0.34, kind: "cavalry", step: 9 },
    ];

    const sfxCues = rawSfx.map((c) => {
      const m = MANIFEST_BY_FILE[c.file] || {};
      return {
        ...c,
        duration: typeof m.seconds === "number" ? m.seconds : 6.0,
      };
    });

    return { shots, sfxCues };
  }

  const { shots: ALL_SHOTS, sfxCues: SFX_CUES } = buildShotsAndSfx();

  // 8,200 Black Saturday lights — Float32Array(8200 * 5): [e, n, litT, branch, seed]
  // Branch 0: Howe Mire & clash (18% = 1476)
  // Branch 1: Dalkeith curved Esk valley corridor SSW (46% = 3772)
  // Branch 2: Edinburgh corridor W via Musselburgh Old Bridge (18% = 1476)
  // Branch 3: Leith sands NW via Musselburgh Old Bridge (10% = 820)
  // Branch 4: Inveresk ridge & riverbank hillside scatter (8% = 656)
  function buildLights8200() {
    const COUNT = 8200;
    const arr = new Float32Array(COUNT * 5);
    const rng = mulberry32(15471010);

    function gauss() {
      return ((rng() + rng() + rng()) / 3 - 0.5) * 2.45;
    }

    function quadBezierPt(a, b, c, t) {
      const it = 1 - t;
      const e = it * it * a[0] + 2 * it * t * b[0] + t * t * c[0];
      const n = it * it * a[1] + 2 * it * t * b[1] + t * t * c[1];
      const de = 2 * it * (b[0] - a[0]) + 2 * t * (c[0] - b[0]);
      const dn = 2 * it * (b[1] - a[1]) + 2 * t * (c[1] - b[1]);
      const len = Math.hypot(de, dn) || 1;
      return [e, n, de / len, dn / len];
    }

    function sampleAnisoPocket(cx, cy, rx, ry, angRad) {
      const ca = Math.cos(angRad), sa = Math.sin(angRad);
      const lx = gauss() * rx;
      const ly = gauss() * ry;
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    function sampleBridgeCrossing() {
      // ~64% squeeze through Musselburgh Old Bridge [333994, 672471]; ~36% splash across adjacent shallow Esk banks
      if (rng() < 0.64) {
        return [333994 + (rng() - 0.5) * 56, 672471 + (rng() - 0.5) * 42];
      }
      return [lerp(333955, 334175, rng()), lerp(672255, 672515, rng())];
    }

    function clampToLand(e, n) {
      const ce = clamp(e, 331100, 338600);
      const maxN = coastNorthAt(ce) - 18;
      return [ce, Math.min(n, maxN)];
    }

    // Build exact branch distribution pools
    const rawPts = new Array(COUNT);
    const counts = [1476, 3772, 1476, 820, 656]; // sum = 8200
    let idx = 0;

    // Branch 0: Howe Mire & clash — organic pike-line battle scatter with irregular clash pockets
    const mirePockets = [
      [335990, 671360, 145, 92, 0.32],  // Angus front along the ditch
      [335770, 671310, 155, 105, -0.18], // Arran centre
      [335815, 671645, 140, 88, 0.45],  // Huntly northern division
      [336110, 671445, 115, 78, 0.22],  // Fallow-field ditch edge
    ];
    for (let k = 0; k < counts[0]; k++) {
      let e, n;
      if (rng() < 0.36) {
        const pk = mirePockets[Math.floor(rng() * mirePockets.length)];
        [e, n] = sampleAnisoPocket(pk[0], pk[1], pk[2], pk[3], pk[4]);
      } else {
        // Gently skewed NE-SW across Howe Mire basin so there is no geometric circular disc
        [e, n] = sampleAnisoPocket(335910, 671415, 335, 225, 0.24);
      }
      const [ce, cn] = clampToLand(e, n);
      rawPts[idx++] = [ce, cn, 0, rng()];
    }

    // Branch 1: Dalkeith corridor SSW — matches gl-figures.js branch 2 curved Esk valley Bezier spine
    // (meandering gently down the eastern Esk valley floor with varying width & natural clustered pockets)
    const dalkeithMidU = 0.48;
    const dalkeithCtrl2 = [333820, 668860];
    const dalkeithEnd   = [332640, 667520];
    const dalkeithPockets = [
      { u: 0.13, latOff: -28, lonR: 125, latR: 72 },
      { u: 0.26, latOff:  42, lonR: 145, latR: 84 },
      { u: 0.39, latOff: -35, lonR: 140, latR: 92 },
      { u: 0.51, latOff:  24, lonR: 155, latR: 105 },
      { u: 0.65, latOff: -55, lonR: 165, latR: 118 },
      { u: 0.79, latOff:  48, lonR: 175, latR: 125 },
      { u: 0.90, latOff: -30, lonR: 160, latR: 132 },
    ];
    function evalDalkeithSpine(u, jitterScale) {
      const startPt = [335850 + gauss() * 115 * jitterScale, 671360 + gauss() * 95 * jitterScale];
      const ctrl1 = [335170 + (rng() - 0.5) * 140 * jitterScale, 670580 + (rng() - 0.5) * 110 * jitterScale];
      const valleyBend = [334440 + gauss() * 95 * jitterScale, 669740 + (rng() - 0.5) * 85 * jitterScale];
      if (u <= dalkeithMidU) {
        return quadBezierPt(startPt, ctrl1, valleyBend, u / dalkeithMidU);
      }
      return quadBezierPt(valleyBend, dalkeithCtrl2, dalkeithEnd, (u - dalkeithMidU) / (1 - dalkeithMidU));
    }
    for (let k = 0; k < counts[1]; k++) {
      let e, n;
      if (rng() < 0.28) {
        // Natural clustered pockets along the curved Esk valley floor
        const pk = dalkeithPockets[Math.floor(rng() * dalkeithPockets.length)];
        const uP = clamp(pk.u + gauss() * 0.045, 0.02, 0.98);
        const [se, sn, tx, ty] = evalDalkeithSpine(uP, 0.55);
        const px = -ty, py = tx;
        const sway = Math.sin(uP * Math.PI * 2.30) * 68 * smoothstep(0.05, 0.35, uP);
        const lon = gauss() * pk.lonR;
        const lat = pk.latOff + sway + gauss() * pk.latR;
        e = se + tx * lon + px * lat;
        n = sn + ty * lon + py * lat;
      } else {
        // Curved organic valley stream with varying width, natural meander & soft feathered stragglers
        const u = Math.pow(rng(), 0.88);
        const [se, sn, tx, ty] = evalDalkeithSpine(u, 1.0);
        const px = -ty, py = tx;
        const valleySway =
          Math.sin(u * Math.PI * 2.30) * 68 * smoothstep(0.05, 0.35, u) +
          Math.cos(u * Math.PI * 4.10 + 0.7) * 28 * smoothstep(0.10, 0.45, u);
        const widthWave = 0.80 + 0.24 * Math.sin(u * 12.6 + 0.8) + 0.14 * Math.cos(u * 6.8 - 0.5);
        const outerFeather = rng() < 0.18 ? 1.68 : 1.0;
        const spreadW = (76 + Math.pow(u, 0.96) * 350) * widthWave * outerFeather;
        const lat = gauss() * spreadW + valleySway;
        const lon = gauss() * (42 + u * 64);
        e = se + tx * lon + px * lat;
        n = sn + ty * lon + py * lat;
      }
      const [ce, cn] = clampToLand(e, n);
      rawPts[idx++] = [ce, cn, 1, rng()];
    }

    // Branch 2: Edinburgh corridor W — funneled gently through Musselburgh Old Bridge & Esk banks
    const bridgeU = 0.44;
    const edinCtrlOut = [332760, 672745];
    const edinEnd     = [331140, 673045];
    for (let k = 0; k < counts[2]; k++) {
      const startPt = [335800 + gauss() * 135, 671520 + gauss() * 110];
      const crossPt = sampleBridgeCrossing();
      const ctrlIn = [334790 + (rng() - 0.5) * 150, 672110 + (rng() - 0.5) * 120];
      // Slight organic gathering near the bridge crossing + smooth full-corridor spread
      const u = (rng() < 0.12)
        ? clamp(bridgeU + gauss() * 0.085, 0.02, 0.96)
        : Math.pow(rng(), 0.92);
      let se, sn, tx, ty, spread, sway = 0;
      if (u <= bridgeU) {
        const t1 = u / bridgeU;
        [se, sn, tx, ty] = quadBezierPt(startPt, ctrlIn, crossPt, t1);
        const pinch = lerp(1.0, 0.28, smoothstep(0.28, 0.96, t1));
        spread = (118 * pinch) * (0.85 + 0.22 * Math.sin(t1 * 7.5));
        sway = Math.sin(t1 * 5.2 + 0.4) * 24 * pinch;
      } else {
        const t2 = (u - bridgeU) / (1 - bridgeU);
        [se, sn, tx, ty] = quadBezierPt(crossPt, edinCtrlOut, edinEnd, t2);
        const outerFeather = rng() < 0.16 ? 1.55 : 1.0;
        spread = lerp(34, 242, Math.pow(t2, 0.80)) * (0.84 + 0.22 * Math.sin(t2 * 9.0 + 0.5)) * outerFeather;
        sway = Math.sin(t2 * 5.4) * 34 * t2;
      }
      const px = -ty, py = tx;
      const e = se + px * (gauss() * spread + sway) + tx * gauss() * 36;
      const n = sn + py * (gauss() * spread + sway) + ty * gauss() * 36;
      const [ce, cn] = clampToLand(e, n);
      rawPts[idx++] = [ce, cn, 2, rng()];
    }

    // Branch 3: Leith sands NW — funneled through Musselburgh Old Bridge & lower Esk banks, fanning NW along sands
    const leithCtrlOut = [333140, 673080];
    const leithEnd     = [331380, 673760];
    for (let k = 0; k < counts[3]; k++) {
      const startPt = [335720 + gauss() * 125, 671720 + gauss() * 105];
      const crossPt = sampleBridgeCrossing();
      const ctrlIn = [334880 + (rng() - 0.5) * 140, 672420 + (rng() - 0.5) * 110];
      const u = (rng() < 0.12)
        ? clamp(bridgeU + gauss() * 0.085, 0.02, 0.96)
        : Math.pow(rng(), 0.92);
      let se, sn, tx, ty, spread, sway = 0;
      if (u <= bridgeU) {
        const t1 = u / bridgeU;
        [se, sn, tx, ty] = quadBezierPt(startPt, ctrlIn, crossPt, t1);
        const pinch = lerp(1.0, 0.26, smoothstep(0.28, 0.96, t1));
        spread = (102 * pinch) * (0.86 + 0.20 * Math.cos(t1 * 6.8));
        sway = Math.cos(t1 * 4.8) * 20 * pinch;
      } else {
        const t2 = (u - bridgeU) / (1 - bridgeU);
        [se, sn, tx, ty] = quadBezierPt(crossPt, leithCtrlOut, leithEnd, t2);
        const outerFeather = rng() < 0.16 ? 1.48 : 1.0;
        spread = lerp(30, 174, Math.pow(t2, 0.82)) * (0.86 + 0.20 * Math.cos(t2 * 8.2)) * outerFeather;
        sway = Math.sin(t2 * 4.6 + 0.6) * 26 * t2;
      }
      const px = -ty, py = tx;
      const e = se + px * (gauss() * spread + sway) + tx * gauss() * 32;
      const n = sn + py * (gauss() * spread + sway) + ty * gauss() * 32;
      const [ce, cn] = clampToLand(e, n);
      rawPts[idx++] = [ce, cn, 3, rng()];
    }

    // Branch 4: Inveresk ridge & riverbank hillside scatter (334180..334680, 671860..672220)
    // Elongated NE-SW along the Esk bluff with irregular sub-pockets & soft tapered tails along the lane
    const invRidgeA = [334195, 671878];
    const invRidgeC = [334425, 672018];
    const invRidgeB = [334665, 672195];
    const invPockets = [
      [334430, 672045, 84, 34,  0.59], // Kirkyard ridge crest (NE-SW)
      [334255, 671915, 72, 36,  0.86], // SW river-bluff curve above Esk
      [334575, 672135, 78, 30,  0.46], // NE ridge shoulder
      [334315, 672118, 64, 28, -0.58], // NW bluff terrace descending to lane
    ];
    for (let k = 0; k < counts[4]; k++) {
      const roll = rng();
      let e, n;
      if (roll < 0.48) {
        // Elongated NE-SW hillside spine following the Inveresk ridge & riverbank curve
        const t = clamp(0.5 + gauss() * 0.34, 0.0, 1.0);
        const [se, sn, tx, ty] = quadBezierPt(invRidgeA, invRidgeC, invRidgeB, t);
        const px = -ty, py = tx;
        const bluffW = (40 + 26 * Math.sin(t * Math.PI)) * (rng() < 0.18 ? 1.55 : 1.0);
        const bend = Math.sin(t * Math.PI * 2.1) * 18;
        e = se + px * (gauss() * bluffW + bend) + tx * gauss() * 28;
        n = sn + py * (gauss() * bluffW + bend) + ty * gauss() * 28;
      } else if (roll < 0.80) {
        // Irregular anisotropic hillside sub-pockets (pure soft tails, no geometric circle!)
        const pk = invPockets[Math.floor(rng() * invPockets.length)];
        [e, n] = sampleAnisoPocket(pk[0], pk[1], pk[2], pk[3], pk[4]);
      } else {
        // Soft tapered tails spilling along the Inveresk lane toward Musselburgh Bridge & east ridge
        const tTail = Math.pow(rng(), 1.65);
        const [se, sn, tx, ty] = (rng() < 0.58)
          ? quadBezierPt([334460, 672068], [334230, 672268], [334040, 672420], tTail)
          : quadBezierPt([334490, 672060], [334730, 671940], [334955, 671845], tTail);
        const px = -ty, py = tx;
        const laneW = 24 + tTail * 36;
        e = se + px * gauss() * laneW + tx * gauss() * 18;
        n = sn + py * gauss() * laneW + ty * gauss() * 18;
      }
      const [ce, cn] = clampToLand(e, n);
      rawPts[idx++] = [ce, cn, 4, rng()];
    }

    // Deterministic Fisher-Yates shuffle so all branches blossom together naturally
    for (let i = COUNT - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = rawPts[i];
      rawPts[i] = rawPts[j];
      rawPts[j] = tmp;
    }

    // Anchor the first 15 lights in poignant, clearly visible central spots across the battlefield & routes
    // Slow emotional opening: 1st at 317.2, 2nd at 320.8, 3rd at 323.0, 4th-15th over 324.0..327.0
    const opening15 = [
      [335980, 671410, 0, 317.2],  // 1st light — Howe Mire
      [335140, 670680, 1, 320.8],  // 2nd light — 3.6s later, curved Dalkeith valley road
      [334420, 672040, 4, 323.0],  // 3rd light — Inveresk ridge & kirkyard
      [335720, 671520, 0, 324.0],
      [334640, 672130, 2, 324.35],
      [335480, 671040, 1, 324.68],
      [334540, 672450, 3, 325.0],
      [336080, 671320, 0, 325.3],
      [334460, 669920, 1, 325.58],
      [333990, 672470, 2, 325.84], // Musselburgh Old Bridge
      [335840, 671660, 0, 326.08],
      [334840, 670380, 1, 326.32],
      [334280, 671940, 4, 326.55],
      [333360, 672940, 3, 326.78],
      [335280, 670840, 1, 327.0],
    ];

    for (let i = 0; i < COUNT; i++) {
      let e, n, branch, litT, seed;
      if (i < 15) {
        [e, n, branch, litT] = opening15[i];
        seed = rawPts[i][3];
      } else {
        [e, n, branch, seed] = rawPts[i];
        const u = (i - 14) / (COUNT - 15);
        // Smooth accelerating bloom from 327.0 to 342.5: ~1,480 glowing by T=332 ("But still, thousands"),
        // reaching all 8,200 smoothly by 342.5 before the exact 10+ second silent hold (343.5..354.0)!
        litT = 327.0 + 15.5 * Math.pow(u, 0.66);
      }
      const o = i * 5;
      arr[o]     = e;
      arr[o + 1] = n;
      arr[o + 2] = litT;
      arr[o + 3] = branch;
      arr[o + 4] = seed;
    }

    return arr;
  }

  const LIGHTS_8200 = buildLights8200();

  // Modern Wallyford & East Lothian features (British National Grid metres)
  const MODERN_FEATURES = {
    railway: smoothPolyline([
      [331200, 672680],
      [332750, 672530],
      [334300, 672380],
      [335440, 672130],
      [336580, 671880],
      [338040, 672290],
      [339500, 672720],
    ], 6),
    a1Road: smoothPolyline([
      [331200, 670950],
      [332800, 670890],
      [334400, 670850],
      [335460, 671035],
      [336500, 671260],
      [338000, 671645],
      [339500, 672050],
    ], 6),
    saltersRoad: smoothPolyline([
      [335850, 672520],
      [336140, 672150],
      [336420, 671780],
      [336605, 671490],
      [336780, 671200],
    ], 5),
    wallyfordStreets: [
      // Main Street / A6094 spine through Wallyford
      smoothPolyline([[335650, 672020], [336180, 671985], [336601, 671945], [337120, 671965], [337580, 672090]], 4),
      // Northern residential loop (Wallyford village & school area)
      smoothPolyline([[336220, 672010], [336310, 672220], [336620, 672245], [336880, 672160], [336960, 671965]], 4),
      // Mason's Way / central avenue
      smoothPolyline([[336360, 671975], [336480, 672145], [336760, 672125]], 4),
      // Eastern village crescent
      smoothPolyline([[336740, 671950], [336980, 672095], [337280, 672050]], 4),
      // Southern estate street north of the railway
      smoothPolyline([[336390, 671855], [336680, 671835], [336950, 671890]], 4),
      // Futures Way / south-east village link toward the A1
      smoothPolyline([[336640, 671845], [336790, 671645], [336960, 671475]], 4),
      // Western lane linking Salter's Road to village
      smoothPolyline([[336060, 672255], [336310, 672220]], 3),
      // Station access road
      smoothPolyline([[336580, 671880], [336601, 671945], [336615, 672085]], 3),
      // South-west Salter's Park cul-de-sac
      smoothPolyline([[336420, 671780], [336220, 671720], [336140, 671840]], 3),
    ],
    memorialPos: [336420, 671780],
    wallyfordPos: [336601, 671945],
    englishLineToday: [
      [336842, 672060],
      [336852, 671670],
      [336852, 671446],
      [336872, 671200],
      [336872, 670964],
    ],
  };

  // ---------------------------------------------------------------------------
  // 4. Ground Cues (titles, Patten quotes, & Step 7 cavalry charge ground cue)
  // ---------------------------------------------------------------------------
  const GROUND_CUES = [
    {
      id: "title_dawn",
      step: 1,
      startT: 7.5,
      endT: 21.5,
      text: "PINKIE CLEUGH",
      subtext: "Saturday, 10 September 1547",
      e: 335200,
      n: 672100,
      style: "title",
      speaker: "",
    },
    {
      id: "patten_pace",
      step: 4,
      startT: 104.5,
      endT: 113.0,
      text: "“rather horsemen than footmen”",
      subtext: "William Patten, 1548",
      e: 334950,
      n: 671820,
      style: "patten",
      speaker: "William Patten",
    },
    {
      id: "patten_buzz",
      step: 6,
      startT: 164.5,
      endT: 173.0,
      text: "“not unlike the noise of the sea”",
      subtext: "William Patten, 1548",
      e: 336620,
      n: 671650,
      style: "patten",
      speaker: "William Patten",
    },
    {
      id: "cue_horsemen",
      step: 7,
      startT: 177.5,
      endT: 182.5,
      text: "English horsemen charge",
      subtext: "",
      e: 336380,
      n: 671480,
      style: "cue",
      speaker: "",
    },
    {
      id: "patten_hedgehog",
      step: 7,
      startT: 192.5,
      endT: 201.5,
      text: "“the skin of an angry hedgehog”",
      subtext: "William Patten, 1548",
      e: 336120,
      n: 671640,
      style: "patten",
      speaker: "William Patten",
    },
    {
      id: "patten_smoke",
      step: 8,
      startT: 237.5,
      endT: 249.5,
      text: "“The day darkened above head with smoke of shot”",
      subtext: "William Patten, 1548",
      e: 336220,
      n: 671440,
      style: "patten_smoke",
      speaker: "William Patten",
    },
    {
      id: "patten_fly",
      step: 9,
      startT: 274.5,
      endT: 282.5,
      text: "“They fly! They fly!”",
      subtext: "William Patten, 1548",
      e: 335550,
      n: 671480,
      style: "patten_break",
      speaker: "William Patten",
    },
    {
      id: "title_black_sat",
      step: 10,
      startT: 313.5,
      endT: 334.0,
      text: "Black Saturday",
      subtext: "",
      e: 335000,
      n: 671620,
      style: "quiet_title",
      speaker: "",
    },
    // Strictly NO ground cues during the 343.5..354.0 silent hold!
    {
      id: "title_wallyford",
      step: 11,
      startT: 371.5,
      endT: 384.5,
      text: "Wallyford",
      subtext: "Nearly five hundred years later",
      e: 336420,
      n: 671980,
      style: "modern_title",
      speaker: "",
    },
  ];

  // ---------------------------------------------------------------------------
  // 5. Historical Honesty Data (STEP_HONESTY 1..11, preserving STEP3_HONESTY)
  // ---------------------------------------------------------------------------
  const SOURCES_LINE = "Sources: William Patten, The Expedition into Scotland (1548); Historic Environment Scotland (BTL15); Wikipedia, “Battle of Pinkie”.";

  const STEP3_HONESTY = {
    step: 3,
    title: "Two armies",
    known: [
      "Patten counted 65 English ships offshore — 35 ready to fight, the rest carrying food and supplies.",
      "From a hill he saw the Scottish tents in four long rows, like “four great ridges of ripe barley”.",
      "Historic Environment Scotland estimates 22,000 to 23,000 Scots and 15,000 to 19,000 English. The coast, Esk, bridge, Inveresk, Howe Mire, Fa’side Castle and hills are real.",
    ],
    guess: [
      "Exact soldier, tent and ship positions are uncertain (shown in dashed pencil).",
      "Each drawn figure stands for several real people, scaled in proportion to each division.",
      "Clear dawn light, tracks and field details are added for clarity; Patten noted “cloudy and lowering” only later.",
      "Patten marched with the English army; no Scottish soldier’s account is used here.",
    ],
    question: "Patten was on the English side. Why might he want the Scottish army to sound bigger?",
    sources: SOURCES_LINE,
  };

  const STEP_HONESTY = {
    1: {
      step: 1,
      title: "Dawn",
      known: [
        "The battle was fought on Saturday 10 September 1547.",
        "The coastline, River Esk, Howe Mire basin, Inveresk ridge and Fa’side Hill are real East Lothian geography.",
        "Part of the ground was a ploughed field with nothing growing in it; Patten calls it “a fallow field”.",
      ],
      guess: [
        "The strip fields, tracks and river banks are decorative guesses — nobody mapped these fields in 1547.",
        "The bright dawn light is a guess; Patten only says that later in the day the weather was “cloudy and lowering”.",
        "Patten marched with the English army; no Scottish soldier’s account is used here.",
      ],
      question: BD.steps[0].question,
      sources: SOURCES_LINE,
    },
    2: {
      step: 2,
      title: "The wedding",
      known: BD.steps[1].known.slice(),
      guess: [
        "We can read what the leaders said they wanted, but we cannot know what Mary (4) or Edward (9) felt about it.",
        "The drawn crowns and broken line on the map are an illustration of the rejected marriage treaty.",
        "Patten marched with the English army; no Scottish soldier’s account is used here.",
      ],
      question: BD.steps[1].question,
      sources: SOURCES_LINE,
    },
    3: STEP3_HONESTY,
    4: {
      step: 4,
      title: "Across the Esk",
      known: BD.steps[3].known.slice(),
      guess: [
        "Nobody knows for certain why the Scots gave up such a strong camp; historians still disagree.",
        "Routing the crossing over Musselburgh Old Bridge and nearby banks — and every marching path — is our guess.",
        "Each drawn figure stands for several real people. Patten’s words about their fast pace belong slightly later in the morning; we use them here while they march.",
        "Patten marched with the English army; no Scottish soldier’s account is used here.",
      ],
      question: BD.steps[3].question,
      sources: SOURCES_LINE,
    },
    5: {
      step: 5,
      title: "The galley",
      known: BD.steps[4].known.slice(),
      guess: [
        "We do not know the exact position of the English galley offshore or where Argyll’s Highland archers stood.",
        "Each drawn figure stands for several real people, and the scatter path is our guess.",
        "We only have William Patten’s English account of this moment; no Highlander’s account is used here.",
      ],
      question: BD.steps[4].question,
      sources: SOURCES_LINE,
    },
    6: {
      step: 6,
      title: "Race for the hill",
      known: BD.steps[5].known.slice(),
      guess: [
        "Where every division stood is a guess. Patten printed three woodcut plans, not exact measured maps.",
        "Historic Environment Scotland notes that the exact location of the main fighting is uncertain.",
        "Each drawn figure stands for several real people, and Patten marched with the English army (no Scottish soldier’s account is used here).",
      ],
      question: BD.steps[5].question,
      sources: SOURCES_LINE,
    },
    7: {
      step: 7,
      title: "The hedgehog",
      known: [
        ...BD.steps[6].known,
        "English cavalry charged to stop the Scots so the English foot soldiers could reach Fa’side Hill first — not because cannon needed time to get up the hill (a few English guns were already near the hilltop).",
      ],
      guess: [
        "The edges of the fallow field, the exact line of the boggy ditch, and where horses and riders fell are our guess.",
        "Each drawn figure stands for several real people.",
        "Patten was on the English side; the Scottish soldiers who stood behind these pikes left no account in the sources used here.",
      ],
      question: BD.steps[6].question,
      sources: SOURCES_LINE,
    },
    8: {
      step: 8,
      title: "The storm of shot",
      known: BD.steps[7].known.slice(),
      guess: [
        "We guessed the exact placement of the 15 cannon on Fa’side Hill, the timing of each shot, the arrow arcs and the smoke drift.",
        "Patten wrote “the day darkened above head with smoke of shot” about the cavalry charge slightly earlier; we use his words here when the guns and bows fired together.",
        "Each drawn figure stands for several real people, and Patten was on the English side (no Scottish soldier’s account is used here).",
      ],
      question: BD.steps[7].question,
      sources: SOURCES_LINE,
    },
    9: {
      step: 9,
      title: "They fly!",
      known: BD.steps[8].known.slice(),
      guess: [
        "We guessed which corner broke first and the exact path each person ran along the three routes.",
        "Nobody knows for certain what triggered the panic — some Scots may have been trying to pull back in order while others thought it was flight.",
        "Each drawn figure stands for several real people, and Patten was on the English side (no Scottish soldier’s account is used here).",
      ],
      question: BD.steps[8].question,
      sources: SOURCES_LINE,
    },
    10: {
      step: 10,
      title: "Black Saturday",
      known: BD.steps[9].known.slice(),
      guess: [
        "Nobody knows how many people died; estimates run from about 6,000 to 15,000 killed or hurt. Showing 8,200 lights is our choice, and every light’s position is a guess.",
        "No blood or wounds are shown: figures slow, stop and become points of light.",
        "We left out a heavy evening rain shower that Patten says fell after the battle. Patten was on the English side; no Scottish soldier’s account is used here.",
      ],
      question: BD.steps[9].question,
      sources: SOURCES_LINE,
    },
    11: {
      step: 11,
      title: "Wallyford",
      known: BD.steps[10].known.slice(),
      guess: [
        "Today’s railway, A1, Salter’s Road and Wallyford streets are drawn cleanly on the same map to show how the modern village sits over 1547.",
        "Our marker for where the English line stood is a best guess and could be wrong by hundreds of metres.",
        "We squeezed about ten hours of 10 September 1547 into under seven minutes, and relied on William Patten’s English account (no Scottish soldier’s account is used here).",
      ],
      question: BD.steps[10].question,
      sources: SOURCES_LINE,
    },
  };

  // ---------------------------------------------------------------------------
  // 6. Monotone Cubic Hermite (PCHIP) Interpolator — C1 smooth, ZERO overshoot!
  //    Guarantees exact motionless camera during Step 10's 343..354 silent hold.
  // ---------------------------------------------------------------------------
  function buildPchipTable(keyframes, prop) {
    const n = keyframes.length;
    const t = new Float64Array(n);
    const y = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      t[i] = keyframes[i].t;
      y[i] = keyframes[i][prop];
    }
    const h = new Float64Array(n - 1);
    const d = new Float64Array(n - 1);
    for (let i = 0; i < n - 1; i++) {
      h[i] = Math.max(1e-6, t[i + 1] - t[i]);
      d[i] = (y[i + 1] - y[i]) / h[i];
    }
    const m = new Float64Array(n);
    // Zero-velocity endpoints so starts & ends rest calmly
    m[0] = 0;
    m[n - 1] = 0;
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) {
        m[i] = 0;
      } else {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }
    return { n, t, y, h, m };
  }

  function evalPchip(tbl, x) {
    const { n, t, y, h, m } = tbl;
    if (x <= t[0]) return y[0];
    if (x >= t[n - 1]) return y[n - 1];
    let lo = 0, hi = n - 2;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (x >= t[mid + 1]) lo = mid + 1;
      else hi = mid;
    }
    const i = lo;
    const s = (x - t[i]) / h[i];
    const s2 = s * s;
    const s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1;
    const h10 = s3 - 2 * s2 + s;
    const h01 = -2 * s3 + 3 * s2;
    const h11 = s3 - s2;
    return h00 * y[i] + h10 * h[i] * m[i] + h01 * y[i + 1] + h11 * h[i] * m[i + 1];
  }

  // ---------------------------------------------------------------------------
  // 7. Choreographed Camera Keyframes (Desktop Landscape & Phone Portrait)
  // ---------------------------------------------------------------------------
  const CAM_DESKTOP_KEYS = [
    // Step 1: Dawn (0..24) — full valley, gentle slow drift east
    { t: 0,   e: 334950, n: 672380, spanE: 7600 },
    { t: 24,  e: 335550, n: 672480, spanE: 7850 },
    // Step 2: The wedding (24..48) — wider Firth & coast where ships emerge
    { t: 32,  e: 335750, n: 672680, spanE: 8200 },
    { t: 46,  e: 335420, n: 672600, spanE: 7750 },
    // Step 3: Two armies (48..88) — full valley overview (both camps + 65 ships) -> close Scots push-in -> pull back
    { t: 49,  e: 335320, n: 672550, spanE: 7600 },
    { t: 65,  e: 335290, n: 672520, spanE: 7600 },
    { t: 72.5,e: 332560, n: 672055, spanE: 1860 },
    { t: 77.5,e: 332540, n: 672045, spanE: 1840 },
    { t: 83,  e: 334550, n: 672380, spanE: 5600 },
    { t: 87,  e: 335300, n: 672500, spanE: 6900 },
    // Step 4: Across the Esk (88..136) — track crossing over Musselburgh Old Bridge & River Esk
    { t: 94,  e: 334450, n: 672150, spanE: 4600 },
    { t: 112, e: 334950, n: 671950, spanE: 4400 },
    { t: 134, e: 335500, n: 671700, spanE: 4200 },
    // Step 5: The galley (136..154) — low over Firth & Musselburgh shore
    { t: 138, e: 334550, n: 672920, spanE: 3800 },
    { t: 152, e: 334850, n: 672680, spanE: 3800 },
    // Step 6: Race for the hill (154..176) — both armies + empty Fa'side summit in one frame
    { t: 157, e: 336420, n: 671500, spanE: 3500 },
    { t: 174, e: 336500, n: 671490, spanE: 3400 },
    // Step 7: The hedgehog (176..224) — push in tight on Howe Mire & fallow field
    { t: 181, e: 336140, n: 671480, spanE: 1450 },
    { t: 192, e: 336100, n: 671460, spanE: 1320 },
    { t: 202, e: 336050, n: 671430, spanE: 1150 },
    { t: 218, e: 336220, n: 671480, spanE: 1420 },
    // Step 8: The storm of shot (224..272) — all 15 hill guns, hackbuts, archers & Scots
    { t: 228, e: 336550, n: 671450, spanE: 2850 },
    { t: 268, e: 336450, n: 671440, spanE: 2920 },
    // Step 9: They fly! (272..310) — rise high and hold as land empties along 3 corridors
    { t: 277, e: 335800, n: 671440, spanE: 4300 },
    { t: 290, e: 334950, n: 671400, spanE: 5800 },
    { t: 308, e: 334850, n: 671390, spanE: 6800 },
    // Step 10: Black Saturday (310..354) — steady broad dusk frame, ZERO motion during 343..354 hold!
    { t: 318, e: 335000, n: 671400, spanE: 6400 },
    { t: 342, e: 335000, n: 671400, spanE: 6400 },
    { t: 354, e: 335000, n: 671400, spanE: 6400 },
    // Step 11: Wallyford (354..404) — centre gently on Wallyford / battlefield
    { t: 374, e: 336150, n: 671850, spanE: 4400 },
    { t: 404, e: 336150, n: 671850, spanE: 4400 },
  ];

  // Purpose-built tighter phone portrait framing so armies never clip left/right
  const CAM_PORTRAIT_KEYS = [
    { t: 0,   e: 335050, n: 672320, spanE: 7200 },
    { t: 24,  e: 335500, n: 672420, spanE: 7400 },
    { t: 32,  e: 335680, n: 672620, spanE: 7600 },
    { t: 46,  e: 335420, n: 672560, spanE: 7560 },
    { t: 49,  e: 335360, n: 672520, spanE: 7520 },
    { t: 65.5,e: 335340, n: 672500, spanE: 7520 },
    { t: 72.5,e: 332560, n: 672060, spanE: 1850 },
    { t: 77.5,e: 332540, n: 672040, spanE: 1800 },
    { t: 83,  e: 334550, n: 672360, spanE: 5400 },
    { t: 87,  e: 335340, n: 672420, spanE: 6800 },
    { t: 94,  e: 334380, n: 672120, spanE: 4200 },
    { t: 112, e: 334920, n: 671900, spanE: 4000 },
    { t: 134, e: 335480, n: 671700, spanE: 3850 },
    { t: 138, e: 334380, n: 672880, spanE: 3650 },
    { t: 152, e: 334780, n: 672620, spanE: 3650 },
    { t: 157, e: 336580, n: 671500, spanE: 3250 },
    { t: 174, e: 336600, n: 671480, spanE: 3150 },
    { t: 181, e: 336110, n: 671430, spanE: 1180 },
    { t: 186, e: 336050, n: 671355, spanE: 950 },
    { t: 202, e: 336050, n: 671355, spanE: 950 },
    { t: 218, e: 336050, n: 671355, spanE: 950 },
    { t: 228, e: 336640, n: 671450, spanE: 2720 },
    { t: 268, e: 336540, n: 671440, spanE: 2780 },
    { t: 277, e: 335750, n: 671440, spanE: 4000 },
    { t: 290, e: 334900, n: 671400, spanE: 5400 },
    { t: 308, e: 334820, n: 671390, spanE: 6200 },
    { t: 318, e: 334950, n: 671400, spanE: 5900 },
    { t: 342, e: 334950, n: 671400, spanE: 5900 },
    { t: 354, e: 334950, n: 671400, spanE: 5900 },
    { t: 374, e: 336150, n: 671850, spanE: 4050 },
    { t: 404, e: 336150, n: 671850, spanE: 4050 },
  ];

  const CAM_DESKTOP_SPL = {
    e: buildPchipTable(CAM_DESKTOP_KEYS, "e"),
    n: buildPchipTable(CAM_DESKTOP_KEYS, "n"),
    spanE: buildPchipTable(CAM_DESKTOP_KEYS, "spanE"),
  };
  const CAM_PORTRAIT_SPL = {
    e: buildPchipTable(CAM_PORTRAIT_KEYS, "e"),
    n: buildPchipTable(CAM_PORTRAIT_KEYS, "n"),
    spanE: buildPchipTable(CAM_PORTRAIT_KEYS, "spanE"),
  };

  // Continuous solar arc & shadow vector keyframes
  const SUN_KEYS = [
    { t: 0,   sx:  0.955, sy:  0.275, sz: 0.195, vx: -1.04, vy: -0.30 },
    { t: 68,  sx:  0.955, sy:  0.275, sz: 0.195, vx: -1.00, vy: -0.28 },
    { t: 112, sx:  0.820, sy:  0.120, sz: 0.440, vx: -0.70, vy: -0.12 },
    { t: 145, sx:  0.660, sy: -0.060, sz: 0.580, vx: -0.54, vy:  0.05 },
    { t: 165, sx:  0.460, sy: -0.240, sz: 0.700, vx: -0.38, vy:  0.18 },
    { t: 200, sx:  0.160, sy: -0.380, sz: 0.800, vx: -0.16, vy:  0.26 },
    { t: 248, sx: -0.080, sy: -0.420, sz: 0.800, vx:  0.06, vy:  0.28 },
    { t: 291, sx: -0.320, sy: -0.340, sz: 0.720, vx:  0.24, vy:  0.26 },
    { t: 332, sx: -0.840, sy:  0.180, sz: 0.180, vx:  0.82, vy: -0.18 },
    { t: 366, sx: -0.780, sy:  0.060, sz: 0.240, vx:  0.74, vy: -0.06 },
    { t: 374, sx: -0.520, sy: -0.400, sz: 0.680, vx:  0.46, vy:  0.34 },
    { t: 404, sx: -0.520, sy: -0.400, sz: 0.680, vx:  0.46, vy:  0.34 },
  ];

  const SUN_SPL = {
    sx: buildPchipTable(SUN_KEYS, "sx"),
    sy: buildPchipTable(SUN_KEYS, "sy"),
    sz: buildPchipTable(SUN_KEYS, "sz"),
    vx: buildPchipTable(SUN_KEYS, "vx"),
    vy: buildPchipTable(SUN_KEYS, "vy"),
  };

  // Shared engraved copperplate plate rectangle (CSS pixels)
  function getPlateRect(W, H) {
    const isPortrait = H > W * 1.05;
    if (isPortrait) {
      return { left: 10, top: 96, right: W - 10, bottom: Math.min(H - 270, 560) };
    }
    return { left: 26, top: 48, right: W - 26, bottom: H - 156 };
  }

  // ---------------------------------------------------------------------------
  // 8. Pure Continuous Lighting & Phase Computation
  // ---------------------------------------------------------------------------
  function computeLight(T) {
    const coastDraw = smoothstep(0.0, 7.0, T);
    const pigmentBleed = smoothstep(3.0, 11.0, T);
    const weddingMix = smoothstep(24.0, 27.5, T) * (1 - smoothstep(44.5, 48.0, T));
    const weddingLineDraw = smoothstep(26.5, 34.0, T);
    const weddingBreak = smoothstep(35.0, 38.5, T);
    const fleetReveal = smoothstep(34.0, 46.0, T) * (1 - smoothstep(310.0, 330.0, T));
    const dawnMix = 1 - smoothstep(88.0, 140.0, T);

    // Cloud cover: 0 in Steps 1-3, rises to 0.45 in Step 6, 0.85 in Steps 7-8, clears slightly in Step 9
    let cloudCover = 0;
    if (T > 88) {
      const rise6 = smoothstep(92.0, 160.0, T) * 0.45;
      const rise7 = smoothstep(168.0, 184.0, T) * 0.40;
      const clear9 = smoothstep(272.0, 304.0, T) * 0.45;
      const clear11 = smoothstep(366.0, 374.0, T) * 0.40;
      cloudCover = clamp(rise6 + rise7 - clear9 - clear11, 0, 0.85);
    }

    // Overcast ("cloudy and lowering" in Steps 7-8)
    const overcastMix = 0.90 * smoothstep(156.0, 182.0, T) * (1 - smoothstep(274.0, 316.0, T));

    // Gunsmoke in Step 8 (nearly hides Scots by 255..268), drifting/thinning across Step 9
    const smokeRise = smoothstep(226.0, 268.0, T);
    const smokeThin = 1 - smoothstep(272.0, 295.0, T);
    const smokeLevel = smokeRise * smokeThin;

    // Blue dusk rises 310..324, holds deep dusk (1.0) through Step 10 & early Step 11 (354..366)
    // while the railway & A1 draw over the 8,200 lights, then lifts cleanly into warm daylight over 366..374
    const duskMix = smoothstep(310.0, 324.0, T) * (1 - smoothstep(366.0, 374.0, T));

    // Clear today daylight rises decisively over 366..374 (fully bright modern daylight by T = 376)
    const todayMix = smoothstep(366.0, 374.0, T);

    // Modern features draw cleanly OVER the still-lit lights: railway 356..364, A1 362..370, streets 368..378
    const modernRailway = smoothstep(356.0, 364.0, T);
    const modernA1 = smoothstep(362.0, 370.0, T);
    const modernStreets = smoothstep(368.0, 378.0, T);
    const modernMemorial = smoothstep(374.0, 382.0, T);
    const modernDraw = smoothstep(356.0, 378.0, T);

    // 8,200 gold lights: 0 before 317, 1 during Step 10-11, then lightsFade fades lights out LAST over 382..395
    const lightsMix = T < 317.0 ? 0 : smoothstep(317.0, 317.25, T);
    const lightsFade = smoothstep(382.0, 395.0, T);
    const lightsOpacity = lightsMix * (1 - lightsFade);

    // Narrative physical action phases
    const tentFold = smoothstep(88.0, 97.0, T);
    const pikesLower = smoothstep(188.0, 193.0, T) * (1 - smoothstep(273.0, 282.0, T));
    const chargeU = clamp((T - 184.0) / 38.0, 0, 1);
    const routWave = clamp((T - 273.0) / 36.0, 0, 1);
    const argyllScatter = smoothstep(137.5, 149.0, T);

    // Supporting atmospheric & visual cues
    const armiesAlpha = smoothstep(46.5, 48.0, T) * (1 - smoothstep(312.0, 324.0, T));
    const pikesDropped = smoothstep(274.5, 285.0, T) * (1 - smoothstep(314.0, 326.0, T));
    const eskMist = smoothstep(4.0, 14.0, T) * (1 - smoothstep(92.0, 132.0, T));
    const hillGunsReveal = smoothstep(220.0, 226.0, T) * (1 - smoothstep(308.0, 322.0, T));
    const bannerClash = smoothstep(200.0, 203.0, T) * (1 - smoothstep(210.0, 214.0, T));
    const englishLineGhost = smoothstep(371.0, 376.0, T) * (1 - smoothstep(388.0, 395.0, T));
    const silentHold = T >= 343.4 && T < 354.0;

    // Subtle deterministic tremor during cavalry hooves & clash (Step 7)
    const shakeAmp =
      0.85 * smoothstep(192.0, 200.0, T) * (1 - smoothstep(205.0, 212.0, T)) +
      0.28 * smoothstep(226.0, 232.0, T) * (1 - smoothstep(266.0, 272.0, T));

    return {
      coastDraw,
      pigmentBleed,
      weddingMix,
      weddingLineDraw,
      weddingBreak,
      fleetReveal,
      dawnMix,
      cloudCover,
      overcastMix,
      smokeLevel,
      duskMix,
      todayMix,
      modernDraw,
      modernRailway,
      modernA1,
      modernStreets,
      modernMemorial,
      lightsMix,
      lightsFade,
      lightsOpacity,
      tentFold,
      pikesLower,
      chargeU,
      routWave,
      argyllScatter,
      armiesAlpha,
      pikesDropped,
      eskMist,
      hillGunsReveal,
      bannerClash,
      englishLineGhost,
      silentHold,
      shakeAmp,
    };
  }

  // ---------------------------------------------------------------------------
  // 9. Curved Group & Block Interpolation (exact Bezier paths & choreography)
  // ---------------------------------------------------------------------------
  const GROUP_IDS = Object.keys(BD.groups);

  // Cubic Bezier passing EXACTLY through waypoint M at u = 0.5 with clean tangent
  function evalBezierThrough(p0, m, p3, tangentUnit, handleLen, u) {
    const midCE = (8 * m[0] - p0[0] - p3[0]) / 6;
    const midCN = (8 * m[1] - p0[1] - p3[1]) / 6;
    const c1E = midCE - tangentUnit[0] * handleLen;
    const c1N = midCN - tangentUnit[1] * handleLen;
    const c2E = midCE + tangentUnit[0] * handleLen;
    const c2N = midCN + tangentUnit[1] * handleLen;

    const omt = 1 - u;
    const omt2 = omt * omt;
    const u2 = u * u;

    const e = omt2 * omt * p0[0] + 3 * omt2 * u * c1E + 3 * omt * u2 * c2E + u2 * u * p3[0];
    const n = omt2 * omt * p0[1] + 3 * omt2 * u * c1N + 3 * omt * u2 * c2N + u2 * u * p3[1];

    const de = 3 * omt2 * (c1E - p0[0]) + 6 * omt * u * (c2E - c1E) + 3 * u2 * (p3[0] - c2E);
    const dn = 3 * omt2 * (c1N - p0[1]) + 6 * omt * u * (c2N - c1N) + 3 * u2 * (p3[1] - c2N);

    return [e, n, de, dn];
  }

  // Quadratic Bezier with lateral bow offset (curved paths, never straight lines!)
  function evalQuadArc(p0, p2, bowFactor, u) {
    const dx = p2[0] - p0[0];
    const dy = p2[1] - p0[1];
    const cE = (p0[0] + p2[0]) * 0.5 - dy * bowFactor;
    const cN = (p0[1] + p2[1]) * 0.5 + dx * bowFactor;
    const omt = 1 - u;
    const e = omt * omt * p0[0] + 2 * omt * u * cE + u * u * p2[0];
    const n = omt * omt * p0[1] + 2 * omt * u * cN + u * u * p2[1];
    const de = 2 * omt * (cE - p0[0]) + 2 * u * (p2[0] - cE);
    const dn = 2 * omt * (cN - p0[1]) + 2 * u * (p2[1] - cN);
    return [e, n, de, dn];
  }

  // Deterministic per-block seeds & stagger parameters so columns ripple authentically
  const BLOCK_META = {};
  (function initBlockMeta() {
    const rng = mulberry32(15470944);
    for (const gid of GROUP_IDS) {
      const baseBlocks = BD.steps[2].groups[gid].blocks;
      BLOCK_META[gid] = baseBlocks.map((_, bi) => ({
        seed: rng(),
        delay: (bi / Math.max(1, baseBlocks.length)) * 0.14 + (rng() - 0.5) * 0.04,
        bridgeJitterE: (rng() - 0.5) * 85,
        bridgeJitterN: (rng() - 0.5) * 70,
        scatterAngle: Math.PI * (0.72 + rng() * 0.62), // NW to SW scatter along shore
        scatterDist: 280 + rng() * 440,
        chargeDelay: (bi % 4) * 0.032 + rng() * 0.045,
        chargeSwirlE: (rng() - 0.5) * 48,
        chargeSwirlN: (rng() - 0.5) * 56,
        recoilDelay: (bi < 6 ? 0.0 : 0.06) + rng() * 0.06,
      }));
    }
  })();

  // Bridge & ford waypoints for Step 3 -> Step 4 Esk crossing (strictly near Musselburgh Old Bridge [333994, 672471]!)
  const ESK_CROSSING_WAYPOINTS = {
    angus:  { m: [334025, 672465], tan: [0.89, -0.45], hLen: 340, baseDelay: 0.00 },
    shorse: { m: [334070, 672420], tan: [0.88, -0.47], hLen: 310, baseDelay: 0.02 },
    huntly: { m: [334045, 672495], tan: [0.92, -0.38], hLen: 330, baseDelay: 0.05 },
    arran:  { m: [333985, 672345], tan: [0.88, -0.47], hLen: 340, baseDelay: 0.08 },
  };

  function headingFromVel(de, dn, fallback) {
    if (de * de + dn * dn < 1.0) return fallback;
    return (Math.atan2(de, dn) * 180 / Math.PI + 360) % 360;
  }

  function interpBlocksCurved(gid, blocksA, blocksB, uGlobal, bowSign) {
    const meta = BLOCK_META[gid];
    const out = new Array(blocksA.length);
    for (let i = 0; i < blocksA.length; i++) {
      const a = blocksA[i];
      const b = blocksB[i] || a;
      const bm = meta[i] || { delay: 0 };
      const u = clamp((uGlobal - bm.delay * 0.55) / (1 - 0.12), 0, 1);
      const ue = u * u * (3 - 2 * u);
      const [e, n, de, dn] = evalQuadArc(a, b, bowSign * 0.09, ue);
      const moveH = headingFromVel(de, dn, lerpAngleDeg(a[2], b[2], ue));
      const motionWeight = Math.sin(ue * Math.PI) * (Math.hypot(b[0] - a[0], b[1] - a[1]) > 80 ? 0.75 : 0.0);
      const h = lerpAngleDeg(lerpAngleDeg(a[2], b[2], ue), moveH, motionWeight);
      out[i] = [e, n, h, lerp(a[3], b[3], ue)];
    }
    return out;
  }

  function computeGreyStep7(chargeU) {
    const b6 = BD.steps[5].groups.grey.blocks; // Step 6 start
    const b7 = BD.steps[6].groups.grey.blocks; // Step 7 clash at ditch
    const b8 = BD.steps[7].groups.grey.blocks; // Step 8 east rally
    const meta = BLOCK_META.grey;
    const out = new Array(b6.length);

    for (let i = 0; i < b6.length; i++) {
      const pStart = b6[i];
      const pClash = b7[i];
      const pRally = b8[i];
      const bm = meta[i];
      const isNorthernWing = i >= 10;

      // Northern reserve wing also surges partway west before wheeling back to rally
      const ditchE = isNorthernWing ? lerp(pStart[0], 336160, 0.52) : (pClash[0] + 24);
      const ditchN = isNorthernWing ? (pStart[1] - 110) : pClash[1];

      const uLocal = clamp((chargeU - bm.chargeDelay) / (1 - 0.09), 0, 1);
      let e, n, h;

      if (uLocal < 0.45) {
        // Phase A: Accelerating SW/W charge downhill into the cross-ditch
        const ua = uLocal / 0.45;
        const accel = Math.pow(ua, 1.75);
        const [ce, cn, de, dn] = evalQuadArc(pStart, [ditchE, ditchN], isNorthernWing ? -0.08 : 0.06, accel);
        e = ce;
        n = cn;
        const vh = headingFromVel(de, dn, pClash[2]);
        h = lerpAngleDeg(pStart[2], vh, smoothstep(0.05, 0.30, ua));
      } else if (uLocal < 0.70) {
        // Phase B: Stall, ditch mire, swerving chaos around the King's Banner
        const ub = (uLocal - 0.45) / 0.25;
        const swirlEnv = Math.sin(ub * Math.PI);
        const push = Math.sin(ub * Math.PI * 0.85);
        e = ditchE - (isNorthernWing ? 15 : 22) * push + bm.chargeSwirlE * swirlEnv;
        n = ditchN + bm.chargeSwirlN * swirlEnv + Math.sin(ub * 5.2 + bm.seed * 6.28) * 14 * swirlEnv;
        h = pClash[2] + Math.sin(ub * 4.5 + bm.seed * 6.28) * 48 * swirlEnv;
      } else {
        // Phase C: Messy uneven recoil back east toward Step 8 rally point
        const ucRaw = (uLocal - 0.70) / 0.30;
        const uc = clamp((ucRaw - bm.recoilDelay * 0.5) / (1 - 0.06), 0, 1);
        const uce = uc * uc * (3 - 2 * uc);
        const [re, rn, de, dn] = evalQuadArc([ditchE, ditchN], pRally, isNorthernWing ? 0.12 : -0.14, uce);
        e = re;
        n = rn;
        const recoilH = headingFromVel(de, dn, 85);
        // Turn away east during flight, then turn west again as they reform at rally
        const reformBlend = smoothstep(0.74, 1.0, uce);
        h = lerpAngleDeg(recoilH, pRally[2], reformBlend);
      }

      out[i] = [e, n, h, pStart[3]];
    }
    return out;
  }

  function computeGroups(T, light) {
    const groups = {};
    const armiesVisible = T >= 46.5 && T < 324.5;

    for (const gid of GROUP_IDS) {
      const meta = BD.groups[gid];
      const isScots = meta.side === "Scots";
      const s3 = BD.steps[2].groups[gid];
      const s4 = BD.steps[3].groups[gid];
      const s5 = BD.steps[4].groups[gid];
      const s6 = BD.steps[5].groups[gid];
      const s7 = BD.steps[6].groups[gid];
      const s8 = BD.steps[7].groups[gid];
      const s9 = BD.steps[8].groups[gid];
      const s10 = BD.steps[9].groups[gid];

      // Steps 1-2: no armies visible
      if (!armiesVisible) {
        groups[gid] = {
          blocks: s3.blocks,
          originBlocks: s8.blocks,
          fled: T >= 310 && isScots ? s3.n : 0,
          n: s3.n,
          visible: false,
          alpha: 0,
          scatterU: 0,
          routU: T >= 309 && isScots ? 1 : 0,
          chargeU: gid === "grey" ? light.chargeU : 0,
          speed: 0,
        };
        continue;
      }

      let blocks = s3.blocks;
      let fled = 0;
      let visible = true;
      let alpha = light.armiesAlpha;
      let scatterU = 0;
      let routU = 0;
      let chargeU = gid === "grey" ? light.chargeU : 0;
      let speed = 0;

      if (T < 88.0) {
        // Step 3: Encamped
        blocks = s3.blocks;
        speed = 0;
      } else if (T < 136.0) {
        // Step 4: Across the Esk (88..136)
        const u34 = smoothstep(92.0, 134.5, T);
        speed = Math.sin(u34 * Math.PI);
        if (gid === "argyll") {
          // Argyll advances slightly east along the shore so they are exposed to the galley in Step 5
          const uArg = smoothstep(104.0, 135.5, T);
          blocks = s3.blocks.map((b, i) => [
            b[0] + uArg * (460 + (i % 5) * 18),
            b[1] + uArg * (110 + (i >= 5 ? 35 : -10)),
            lerpAngleDeg(b[2], 78, uArg),
            b[3],
          ]);
        } else if (ESK_CROSSING_WAYPOINTS[gid]) {
          // CRITICAL HONESTY/REALISM: Cubic Bezier routed over Musselburgh Old Bridge & adjacent fordable banks!
          const cfg = ESK_CROSSING_WAYPOINTS[gid];
          const bMeta = BLOCK_META[gid];
          blocks = s3.blocks.map((a, i) => {
            const b = s4.blocks[i] || a;
            const bm = bMeta[i];
            const d = cfg.baseDelay + bm.delay * 0.65;
            const u = clamp((u34 - d) / (1 - d), 0, 1);
            const ue = u * u * (3 - 2 * u);
            const wp = [cfg.m[0] + bm.bridgeJitterE * 0.55, cfg.m[1] + bm.bridgeJitterN * 0.45];
            const [e, n, de, dn] = evalBezierThrough(a, wp, b, cfg.tan, cfg.hLen, ue);
            const vh = headingFromVel(de, dn, lerpAngleDeg(a[2], b[2], ue));
            const h = lerpAngleDeg(lerpAngleDeg(a[2], b[2], ue), vh, Math.sin(ue * Math.PI) * 0.85);
            return [e, n, h, a[3]];
          });
        } else {
          // English columns marching SW from Prestonpans along curved inland tracks
          blocks = interpBlocksCurved(gid, s3.blocks, s4.blocks, u34, -1);
        }
      } else if (T < 154.0) {
        // Step 5: The galley (136..154)
        const u45 = smoothstep(136.0, 153.2, T);
        if (gid === "argyll") {
          scatterU = light.argyllScatter;
          const bMeta = BLOCK_META.argyll;
          blocks = s3.blocks.map((b, i) => {
            const startE = b[0] + 460 + (i % 5) * 18;
            const startN = b[1] + 110 + (i >= 5 ? 35 : -10);
            const bm = bMeta[i];
            const su = clamp((scatterU - bm.delay * 0.45) / (1 - 0.08), 0, 1);
            const sue = su * su * (3 - 2 * su);
            const e = startE + Math.cos(bm.scatterAngle) * bm.scatterDist * sue;
            const rawN = startN + Math.sin(bm.scatterAngle) * bm.scatterDist * sue;
            const n = Math.min(rawN, coastNorthAt(e) - 25);
            const scatterH = (Math.atan2(Math.cos(bm.scatterAngle), Math.sin(bm.scatterAngle)) * 180 / Math.PI + 360) % 360;
            const h = lerpAngleDeg(78, scatterH, smoothstep(0.05, 0.35, sue));
            return [e, n, h, b[3]];
          });
          fled = Math.round(s3.n * scatterU);
          alpha *= (1 - smoothstep(0.58, 1.0, scatterU));
          visible = alpha > 0.01;
          speed = Math.sin(scatterU * Math.PI);
        } else {
          blocks = interpBlocksCurved(gid, s4.blocks, s5.blocks, u45, isScots ? 1 : -1);
          speed = Math.sin(u45 * Math.PI) * 0.75;
        }
      } else if (T < 176.0) {
        // Step 6: Race for the hill (154..176)
        if (gid === "argyll") {
          blocks = [];
          fled = s3.n;
          visible = false;
          alpha = 0;
          scatterU = 1;
        } else {
          const u56 = smoothstep(154.0, 174.5, T);
          blocks = interpBlocksCurved(gid, s5.blocks, s6.blocks, u56, isScots ? 0.5 : -0.5);
          speed = Math.sin(u56 * Math.PI) * 0.55;
        }
      } else if (T < 224.0) {
        // Step 7: The hedgehog (176..224)
        if (gid === "argyll") {
          blocks = [];
          fled = s3.n;
          visible = false;
          alpha = 0;
          scatterU = 1;
        } else if (gid === "grey") {
          blocks = computeGreyStep7(light.chargeU);
          speed = light.chargeU > 0 && light.chargeU < 1 ? 1.0 : 0.0;
        } else {
          const u67 = smoothstep(176.0, 188.0, T);
          blocks = interpBlocksCurved(gid, s6.blocks, s7.blocks, u67, 0.25);
          speed = Math.sin(u67 * Math.PI) * 0.25;
        }
      } else if (T < 272.0) {
        // Step 8: The storm of shot (224..272)
        if (gid === "argyll") {
          blocks = [];
          fled = s3.n;
          visible = false;
          alpha = 0;
          scatterU = 1;
        } else if (gid === "grey") {
          // Grey already arrived at s8 positions at chargeU = 1.0 (T = 222)
          blocks = s8.blocks;
          speed = 0;
        } else {
          const u78 = smoothstep(224.0, 234.0, T);
          const base = interpBlocksCurved(gid, s7.blocks, s8.blocks, u78, isScots ? 0.2 : -0.4);
          if (isScots && T > 258.0) {
            // Subtle nervous westward pull-back in late smoke before the break
            const backU = smoothstep(258.0, 272.0, T);
            blocks = base.map((b, i) => [b[0] - backU * (16 + (i % 3) * 7), b[1], b[2], b[3]]);
            speed = backU * 0.25;
          } else {
            blocks = base;
            speed = Math.sin(u78 * Math.PI) * 0.45;
          }
        }
      } else if (T < 310.0) {
        // Step 9: "They fly!" (272..310)
        if (gid === "argyll") {
          blocks = [];
          fled = s3.n;
          visible = false;
          alpha = 0;
          scatterU = 1;
          routU = 1;
        } else if (isScots) {
          // Keep Step 8 blocks as exact origin anchors while routU sweeps 0..1
          // so gl-figures.js drops pikes in place and streams figures along all 3 rout corridors!
          blocks = s8.blocks;
          routU = light.routWave;
          fled = Math.round(s3.n * smoothstep(0.05, 0.92, routU));
          speed = routU > 0 ? 1.0 : 0.0;
        } else {
          // English infantry advances onto the cleared ground; Grey & Bulmer pursue along the 3 corridors
          const u89 = smoothstep(275.0, 308.0, T);
          blocks = interpBlocksCurved(gid, s8.blocks, s9.blocks, u89, gid === "grey" || gid === "bulmer" ? 0.65 : -0.35);
          speed = Math.sin(u89 * Math.PI) * (gid === "grey" || gid === "bulmer" ? 0.95 : 0.55);
        }
      } else {
        // Step 10 (310..354): Black Saturday & fade into dusk
        if (isScots) {
          blocks = s8.blocks;
          fled = s3.n;
          routU = 1;
          alpha *= (1 - smoothstep(310.0, 316.0, T));
          visible = alpha > 0.01;
          speed = 0;
        } else {
          const u910 = smoothstep(310.0, 316.5, T);
          blocks = interpBlocksCurved(gid, s9.blocks, s10.blocks, u910, 0.25);
          visible = alpha > 0.01;
          speed = Math.sin(u910 * Math.PI) * 0.25;
        }
      }

      groups[gid] = {
        blocks,
        originBlocks: s8.blocks,
        fled,
        n: s3.n,
        visible,
        alpha,
        scatterU,
        routU,
        chargeU,
        speed,
      };
    }

    return groups;
  }

  function groupCentersAt(groups) {
    const out = [];
    for (const gid of GROUP_IDS) {
      const g = groups[gid];
      if (!g || !g.visible || !g.blocks || !g.blocks.length) continue;
      let se = 0, sn = 0;
      for (const b of g.blocks) { se += b[0]; sn += b[1]; }
      out.push({
        id: gid,
        e: se / g.blocks.length,
        n: sn / g.blocks.length,
        meta: BD.groups[gid],
        people: g.n,
        fled: g.fled,
        alpha: g.alpha,
      });
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // 10. Active Shots, Active Voice, Active Ground Cues, and Music Dropout
  // ---------------------------------------------------------------------------
  function activeShotsAt(T) {
    if (T < 136.5 || (T > 150.0 && T < 225.8) || T > 270.0) return [];
    const out = [];
    for (let i = 0; i < ALL_SHOTS.length; i++) {
      const s = ALL_SHOTS[i];
      if (s.t0 > T + 0.05) break;
      const age = T - s.t0;
      if (age < 0 || age > s.duration + 0.45) continue;
      const u = clamp(age / s.duration, 0, 1);
      const flash = age < 0.28 ? (1 - age / 0.28) : 0;
      const impactAge = age - s.duration;
      const impact = impactAge >= -0.05 && impactAge <= 0.45
        ? Math.sin(clamp((impactAge + 0.05) / 0.50, 0, 1) * Math.PI)
        : 0;
      out.push({
        id: s.id,
        kind: s.kind,
        step: s.step,
        t0: s.t0,
        duration: s.duration,
        u,
        flash,
        impact,
        fromE: s.fromE,
        fromN: s.fromN,
        toE: s.toE,
        toN: s.toN,
        gunId: s.gunId,
        spread: s.spread,
        seed: s.seed,
      });
    }
    return out;
  }

  function activeVoiceAt(T) {
    for (let i = 0; i < VOICE_CUES.length; i++) {
      const vc = VOICE_CUES[i];
      if (T >= vc.startT && T <= vc.endT) return vc;
    }
    return null;
  }

  function activeGroundCuesAt(T) {
    const out = [];
    for (let i = 0; i < GROUND_CUES.length; i++) {
      const gc = GROUND_CUES[i];
      if (T < gc.startT || T > gc.endT) continue;
      const fadeIn = smoothstep(gc.startT, Math.min(gc.startT + 1.1, gc.endT), T);
      const fadeOut = 1 - smoothstep(Math.max(gc.startT, gc.endT - 1.2), gc.endT, T);
      out.push({
        ...gc,
        alpha: fadeIn * fadeOut,
        progress: clamp((T - gc.startT) / Math.max(0.1, gc.endT - gc.startT), 0, 1),
      });
    }
    return out;
  }

  function musicDuckAt(T) {
    let duck = 1.0;
    for (let i = 0; i < MUSIC_DROPOUTS.length; i++) {
      const d = MUSIC_DROPOUTS[i];
      if (T >= d.startT - 1.2 && T <= d.endT + 1.5) {
        const dropDown = smoothstep(d.startT - 1.2, d.startT, T);
        const riseBack = smoothstep(d.endT, d.endT + 1.5, T);
        const dip = dropDown * (1 - riseBack);
        duck = Math.min(duck, 1.0 - dip * 0.96);
      }
    }
    return duck;
  }

  // ---------------------------------------------------------------------------
  // 11. Master Pure Clock Function: stateAt(T, viewportW, viewportH)
  // ---------------------------------------------------------------------------
  function stateAt(T, viewportW, viewportH) {
    const tc = clamp(Number.isFinite(T) ? T : 0, 0, DURATION);
    const W = Math.max(1, viewportW || 1440);
    const H = Math.max(1, viewportH || 900);
    const isPortrait = H > W * 1.05;

    const bm = stepAt(tc);
    const step = bm.step;
    const stepProgress = clamp((tc - bm.t) / Math.max(1, bm.endT - bm.t), 0, 1);

    // Sun direction & shadow vector
    const rawSx = evalPchip(SUN_SPL.sx, tc);
    const rawSy = evalPchip(SUN_SPL.sy, tc);
    const rawSz = evalPchip(SUN_SPL.sz, tc);
    const sLen = Math.hypot(rawSx, rawSy, rawSz) || 1;
    const sunDir = [rawSx / sLen, rawSy / sLen, rawSz / sLen];
    const shadowVecWorld = [evalPchip(SUN_SPL.vx, tc), evalPchip(SUN_SPL.vy, tc)];

    // Lighting & narrative phases
    const light = computeLight(tc);

    // Choreographed plate-centered camera
    const spl = isPortrait ? CAM_PORTRAIT_SPL : CAM_DESKTOP_SPL;
    const targetE = evalPchip(spl.e, tc);
    const targetN = evalPchip(spl.n, tc);
    const spanE = evalPchip(spl.spanE, tc);
    const pl = getPlateRect(W, H);
    const pxPerM = W / spanE;
    const plateMidY = (pl.top + pl.bottom) * 0.5;
    const camN = targetN - (H * 0.5 - plateMidY) / pxPerM;
    const camera = {
      e: targetE,
      n: camN,
      targetE,
      targetN,
      spanE,
      spanN: spanE * (H / W),
      isPortrait,
    };

    const groups = computeGroups(tc, light);
    const groupCenters = groupCentersAt(groups);

    return {
      T: tc,
      duration: DURATION,
      step,
      stepProgress,
      bookmark: bm,
      timeLabel: bm.hour,
      title: bm.title,
      musicTrack: bm.music,
      musicDuck: musicDuckAt(tc),
      sunDir,
      shadowVecWorld,
      light,
      camera,
      groups,
      groupCenters,
      fleet: FLEET_65,
      hillGuns: HILL_GUNS_15,
      shots: activeShotsAt(tc),
      activeVoice: activeVoiceAt(tc),
      activeGroundCues: activeGroundCuesAt(tc),
      honesty: STEP_HONESTY[step] || STEP3_HONESTY,
    };
  }

  function makeProjector(cam, W, H) {
    const aspect = W / Math.max(1, H);
    let spanE = cam.spanE;
    let spanN = cam.spanN;
    if (spanE / spanN > aspect) spanN = spanE / aspect;
    else spanE = spanN * aspect;
    const west = cam.e - spanE * 0.5;
    const north = cam.n + spanN * 0.5;
    const pxPerM = W / spanE;
    return {
      west,
      east: cam.e + spanE * 0.5,
      north,
      south: cam.n - spanN * 0.5,
      spanE,
      spanN,
      pxPerM,
      toXY: (e, n) => [(e - west) * pxPerM, (north - n) * pxPerM],
      toEN: (x, y) => [west + x / pxPerM, north - y / pxPerM],
    };
  }

  const STEP3_GROUP_CENTERS = [];
  for (const [gid, g] of Object.entries(BD.steps[2].groups)) {
    if (!g.blocks.length) continue;
    let se = 0, sn = 0;
    for (const b of g.blocks) { se += b[0]; sn += b[1]; }
    STEP3_GROUP_CENTERS.push({
      id: gid,
      e: se / g.blocks.length,
      n: sn / g.blocks.length,
      meta: BD.groups[gid],
      people: g.n,
    });
  }

  window.PinkieState = {
    // Preserved Stage 1 exports
    BD,
    mulberry32,
    smoothPolyline,
    ESK_SMOOTH,
    COAST_SMOOTH,
    COAST_WEST,
    COAST_EAST,
    MIRE_BURN,
    ROADS_SMOOTH,
    coastNorthAt,
    elevationAt,
    elevationGrad,
    FLEET_65,
    DAY_LINE_PROFILE,
    STEP_BOOKMARKS,
    STEP3_HONESTY,
    STEP3_GROUP_CENTERS,
    getPlateRect,
    stateAt,
    makeProjector,
    // Full Stage 2+ API exports
    DURATION,
    VOICE_CUES,
    MUSIC_TRACKS,
    MUSIC_DROPOUTS,
    AMBIENT_BEDS,
    SFX_CUES,
    GROUND_CUES,
    HILL_GUNS_15,
    LIGHTS_8200,
    MODERN_FEATURES,
    STEP_HONESTY,
    stepAt,
    groupCentersAt,
    smoothstep,
    lerp,
    clamp,
  };
})();
