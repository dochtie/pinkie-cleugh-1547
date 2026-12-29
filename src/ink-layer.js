// Master 16th-century pen-and-wash cartographic & editorial ink layers (Round 7):
// - Staggered gradient-following copperplate ridge hachures across Fa'side–Carberry, Inveresk bluff & western ridge (ZERO concentric donuts!)
// - Continuous slope-following East Lothian runrig strip fields & organic meandering double-verge 1547 lanes
// - Grounded 16th-century Scottish burgh clusters (Musselburgh, Inveresk, Prestonpans) & crow-stepped Fa'side Castle
// - Organic curved 4-ridge Scottish barley camp & unified (-1.38, +0.34) 7 am raking dawn shadows on tents, stone dyke & shrubs
// - Zero-ellipse tactile close-up ground (crumbling dry-stone boulder dyke, continuous camp track, cavalry turf bank & hoof hatching)
// - Non-overlapping archival dashed-pencil formation zones & clean graphite-pencil 65-ship fleet in "How do we know?" mode
// - Consistent engraved cartographic toponymy (desktop & mobile), zero compass rose, & 100% consistent dashed Day Line in Know mode

(function () {
  const S = window.PinkieState;

  // 1. AUTHENTIC SLOPE-WEIGHTED LEHMANN / WILLIAM ROY COPPERPLATE ESCARPMENT HACHURES
  //    Terraced contour-tiered burin wedges giving Fa'side Hill, Carberry & Inveresk bluff crisp sculptural bone structure
  //    (Extends continuously across the full valley down to eMin=331200 so mobile portrait has ZERO vertical clipping seam!)
  function precomputeHillHachures() {
    const rng = S.mulberry32(1547999);
    const strokes = [];

    const zones = [
      // Fa'side–Carberry primary escarpment & southern valley ridge (full E span kills mobile vertical seam forever!)
      { eMin: 331200, eMax: 339740, nMin: 668650, nMax: 672460, minH: 36, stepE: 20, stepN: 20, minSlope: 0.021, lenBase: 33, wMul: 1.08, aMul: 0.78, castleClear: 78, allowEast: true },
      // Inveresk Kirk knoll (crisp tight bluff wedges overlooking the Esk bend)
      { eMin: 333780, eMax: 334980, nMin: 670900, nMax: 672460, minH: 30, stepE: 24, stepN: 24, minSlope: 0.022, lenBase: 25, wMul: 0.78, aMul: 0.58, castleClear: 60, allowEast: false },
      // Western Monktonhall terrace (delicate sparse terrace edge ticks)
      { eMin: 331250, eMax: 333120, nMin: 669700, nMax: 672650, minH: 30, stepE: 30, stepN: 30, minSlope: 0.019, lenBase: 23, wMul: 0.56, aMul: 0.38, castleClear: 52, allowEast: false },
    ];

    for (let zi = 0; zi < zones.length; zi++) {
      const z = zones[zi];
      const placed = [];
      for (let ge = z.eMin; ge <= z.eMax; ge += z.stepE) {
        for (let gn = z.nMin; gn <= z.nMax; gn += z.stepN) {
          const ce = ge + (rng() - 0.5) * z.stepE * 0.90;
          const cn = gn + (rng() - 0.5) * z.stepN * 0.90;
          if (cn > S.coastNorthAt(ce) - 240) continue;

          // Keep Zone 0 cleanly off the western Esk floodplain & River Esk channel (smooth natural valley feather!)
          if (zi === 0) {
            const eskE = 334250 + (cn - 672000) * 0.14;
            if (Math.abs(ce - eskE) < 145) continue;
            if (ce < eskE && cn > 670650) continue; // Western terrace handled softly by Zone 2
          }

          const h = S.elevationAt(ce, cn);
          if (h < z.minH) continue;
          // Open sunlit plateau crown at the 131 m summit (William Roy survey leaves hilltops bright & clear!)
          if (zi === 0 && h > 118) continue;

          // Generous sanctuaries around Fa'side Castle, Fa'side Castle label, Inveresk Kirk & Fa'side Hill labels!
          if (Math.hypot(ce - 337759, cn - 670982) < z.castleClear) continue;
          if (Math.hypot(ce - 337280, cn - 671130) < 135) continue; // "Fa'side Castle" label sanctuary
          if (Math.hypot(ce - 338520, cn - 670960) < 145) continue; // Desktop "Fa'side Hill" label sanctuary
          if (Math.hypot(ce - 338040, cn - 670160) < 115) continue; // Mobile "Fa'side Hill" label sanctuary
          if (Math.hypot(ce - 334405, cn - 672038) < 96) continue;  // Inveresk Kirk sanctuary

          const [gx, gy] = S.elevationGrad(ce, cn);
          const slope = Math.hypot(gx, gy);
          if (slope < z.minSlope) continue;

          const downE = -gx / slope, downN = -gy / slope;
          const nwAspect = downE * -0.84 + downN * 0.54;
          const isSunlitEast = (z.allowEast && h > 68 && nwAspect < -0.15 && slope > 0.034);
          if (nwAspect < 0.08 && !isSunlitEast) continue;

          // Authentic William Roy stepped brow-bands: crisp engraved escarpment tiers separated by airy paper ledges!
          const tierWave = Math.sin(h * 0.25);
          if (zi === 0 && !isSunlitEast && tierWave < -0.22 && slope < 0.056) continue;
          const tierMod = 0.42 + 0.58 * Math.pow(0.5 + 0.5 * tierWave, 0.75);
          const slopeW  = Math.min(1.0, Math.pow((slope - z.minSlope) / 0.044, 1.10));
          const aspectW = isSunlitEast
            ? 0.30
            : Math.pow(Math.min(1.0, (nwAspect - 0.08) / 0.80), 1.02);
          const intensity = aspectW * (0.28 + 0.72 * slopeW) * tierMod;
          if (rng() > (isSunlitEast ? 0.34 : (0.30 + 0.70 * intensity))) continue;

          const minGap = isSunlitEast ? 36 : (38 - intensity * 19.5);
          let clash = false;
          for (let p = 0; p < placed.length; p++) {
            const de = placed[p][0] - ce, dn = placed[p][1] - cn;
            if (de * de + dn * dn < minGap * minGap) { clash = true; break; }
          }
          if (clash) continue;
          placed.push([ce, cn]);

          const totalLen = z.lenBase * (isSunlitEast ? 0.54 : (0.58 + 0.68 * intensity)) * (0.84 + rng() * 0.32);
          const segs = 4;
          const stepL = totalLen / segs;
          const pts = [[ce, cn]];
          let pe = ce, pn = cn, valid = true;
          for (let s = 0; s < segs; s++) {
            const [sgx, sgy] = S.elevationGrad(pe, pn);
            const sl = Math.hypot(sgx, sgy);
            if (sl < 0.010) break;
            pe += (-sgx / sl) * stepL;
            pn += (-sgy / sl) * stepL;
            if (pn > S.coastNorthAt(pe) - 200 || Math.hypot(pe - 337759, pn - 670982) < z.castleClear * 0.90) {
              valid = false; break;
            }
            pts.push([pe, pn]);
          }
          if (!valid || pts.length < 3) continue;

          strokes.push({
            pts,
            weight: (0.30 + 1.02 * Math.pow(intensity, 1.18)) * z.wMul * (isSunlitEast ? 0.54 : 1.0) * (0.88 + rng() * 0.24),
            alpha: Math.min(0.68, (0.20 + 0.52 * intensity) * z.aMul * (isSunlitEast ? 0.52 : 1.0) * (0.88 + rng() * 0.24)),
          });
        }
      }
    }
    return strokes;
  }
  const HILL_HACHURES = precomputeHillHachures();

  // 2. COHESIVE EAST LOTHIAN RUNRIG STRIP-FIELD TAPESTRY (delicate contour-following drypoint rigs)
  function precomputeFieldStrips() {
    const rng = S.mulberry32(1547213);
    const parcels = [
      { e0: 334860, n0: 672360, w: 680, h: 420, ang: -0.18, lines: 9, curve: 32, wash: "sage" },
      { e0: 335640, n0: 672240, w: 720, h: 460, ang:  0.12, lines: 9, curve: 30, wash: "ochre" },
      { e0: 335220, n0: 671720, w: 640, h: 360, ang: -0.26, lines: 8, curve: 26, wash: "sage" },
      { e0: 336380, n0: 672620, w: 760, h: 440, ang:  0.24, lines: 9, curve: 34, wash: "ochre" },
      { e0: 336960, n0: 672180, w: 700, h: 420, ang: -0.14, lines: 9, curve: 28, wash: "sage" },
      { e0: 335280, n0: 672940, w: 680, h: 340, ang:  0.26, lines: 8, curve: 24, wash: "ochre" },
      { e0: 336420, n0: 673240, w: 680, h: 360, ang:  0.34, lines: 8, curve: 26, wash: "sage" },
      { e0: 338450, n0: 672620, w: 740, h: 460, ang:  0.14, lines: 9, curve: 28, wash: "ochre" },
      { e0: 338980, n0: 673320, w: 620, h: 420, ang: -0.22, lines: 8, curve: 24, wash: "sage" },
      { e0: 337720, n0: 672280, w: 640, h: 380, ang:  0.08, lines: 8, curve: 26, wash: "ochre" },
      { e0: 333360, n0: 671880, w: 560, h: 420, ang: -0.16, lines: 8, curve: 24, wash: "sage" },
      { e0: 332880, n0: 670980, w: 740, h: 460, ang:  0.22, lines: 9, curve: 32, wash: "ochre" },
      { e0: 331820, n0: 670680, w: 720, h: 440, ang: -0.12, lines: 9, curve: 28, wash: "sage" },
      { e0: 333720, n0: 670420, w: 660, h: 420, ang:  0.18, lines: 8, curve: 28, wash: "ochre" },
      { e0: 334920, n0: 670740, w: 680, h: 420, ang: -0.20, lines: 8, curve: 26, wash: "sage" },
    ];
    const strips = [];
    const parcelWashes = [];
    for (const p of parcels) {
      const cosA = Math.cos(p.ang), sinA = Math.sin(p.ang);
      for (let i = 0; i < p.lines; i++) {
        const v = (i / (p.lines - 1) - 0.5) * p.h;
        const pts = [];
        const segs = 7;
        for (let s = 0; s <= segs; s++) {
          const u = (s / segs - 0.5) * p.w;
          const bend = Math.sin((s / segs) * Math.PI) * p.curve;
          const le = u;
          const ln = v + bend + (rng() - 0.5) * 11;
          const e = p.e0 + le * cosA - ln * sinA;
          const n = p.n0 + le * sinA + ln * cosA;
          if (n > S.coastNorthAt(e) - 95) continue;
          pts.push([e, n]);
        }
        if (pts.length >= 4) {
          strips.push({ pts, seed: rng(), weight: 0.36 + rng() * 0.20, isEdge: (i === 0 || i === p.lines - 1) });
        }
      }
      parcelWashes.push({
        e: p.e0, n: p.n0, rx: p.w * 0.62, ry: p.h * 0.68, ang: p.ang, wash: p.wash, alpha: 0.085 + rng() * 0.045,
      });
    }
    return { strips, parcelWashes };
  }
  const FIELD_DATA = precomputeFieldStrips();
  const FIELD_STRIPS = FIELD_DATA.strips;
  const FIELD_PARCELS = FIELD_DATA.parcelWashes;

  // 3. HOWE MIRE: crisp etched water shimmer lines & tussocky bog sedge clumps
  function precomputeMireMarks() {
    const rng = S.mulberry32(99123);
    const shimmers = [];
    const pools = [
      { ce: 335840, cn: 671455, rx: 245, ry: 105, count: 14 },
      { ce: 336220, cn: 671420, rx: 230, ry: 95,  count: 14 },
      { ce: 336010, cn: 671510, rx: 185, ry: 78,  count: 10 },
    ];
    for (const pl of pools) {
      for (let i = 0; i < pl.count; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 0.78;
        shimmers.push({
          e: pl.ce + Math.cos(a) * r * pl.rx,
          n: pl.cn + Math.sin(a) * r * pl.ry,
          lenM: 24 + rng() * 54,
        });
      }
    }
    const reeds = [];
    const clumpCenters = [
      [335640, 671440], [335780, 671510], [335890, 671375], [336020, 671535],
      [336140, 671445], [336280, 671390], [336390, 671475], [336170, 671340],
      [335720, 671395], [335980, 671430],
    ];
    for (const [ce, cn] of clumpCenters) {
      for (let k = 0; k < 4; k++) {
        const blades = [];
        const nB = 5 + Math.floor(rng() * 3);
        for (let b = 0; b < nB; b++) {
          blades.push({
            dx: (rng() - 0.5) * 11,
            h: 3.4 + rng() * 5.2,
            lean: (rng() - 0.5) * 4.8,
          });
        }
        reeds.push({
          e: ce + (rng() - 0.5) * 95,
          n: cn + (rng() - 0.5) * 58,
          blades,
        });
      }
    }
    return { shimmers, reeds };
  }
  const MIRE = precomputeMireMarks();

  // 4. LOTHIAN WOODLAND GROVES (tucked naturally along Esk banks, Inveresk kirkyard & Fa'side Castle lee — zero floating clumps!)
  function precomputeGroves() {
    const rng = S.mulberry32(44247);
    const sites = [
      { e: 334220, n: 671950, count: 6, spread: 95  }, // Inveresk kirkyard & Esk bend shelter
      { e: 334460, n: 671420, count: 5, spread: 105 }, // Esk river-gorge scrub
      { e: 337580, n: 670910, count: 6, spread: 110 }, // Fa'side Castle barmkin shelter trees
    ];
    const groves = [];
    for (const s of sites) {
      const trees = [];
      for (let i = 0; i < s.count; i++) {
        trees.push({
          e: s.e + (rng() - 0.5) * s.spread,
          n: s.n + (rng() - 0.5) * s.spread * 0.68,
          hM: 20 + rng() * 14,
          wM: 18 + rng() * 12,
          seed: rng(),
        });
      }
      trees.sort((a, b) => b.n - a.n);
      groves.push(trees);
    }
    return groves;
  }
  const GROVES = precomputeGroves();

  // 5. GROUNDED 1547 LOTHIAN BURGH CLUSTERS (clustered Scottish high-street tenements, tolbooth gables & Prestonpans saltpans)
  function precomputeVillages() {
    const rng = S.mulberry32(154763);
    const houses = [];
    // Richer Hollar/Speed architectural clusters along Musselburgh High Street, Fisherrow, Inveresk kirktoun & Prestonpans shore
    const clusters = [
      { e: 334250, n: 672555, count: 8, spanE: 175, spanN: 58 }, // Musselburgh High St east of Old Bridge
      { e: 334560, n: 672645, count: 7, spanE: 155, spanN: 52 }, // Musselburgh Tolbooth & eastern burgh
      { e: 333640, n: 672630, count: 9, spanE: 195, spanN: 64 }, // Fisherrow west of Old Bridge
      { e: 334600, n: 672035, count: 7, spanE: 160, spanN: 56 }, // Inveresk kirktoun east of kirk
      { e: 338340, n: 674435, count: 7, spanE: 170, spanN: 54 }, // Prestonpans west salt-pans
      { e: 338620, n: 674565, count: 8, spanE: 185, spanN: 54 }, // Prestonpans shore burgh (keeps east/south land open for label!)
    ];
    for (const cl of clusters) {
      for (let i = 0; i < cl.count; i++) {
        const u = (i / Math.max(1, cl.count - 1) - 0.5);
        const e = cl.e + u * cl.spanE + (rng() - 0.5) * 26;
        const rawN = cl.n + (rng() - 0.5) * cl.spanN;
        const n = Math.min(S.coastNorthAt(e) - 68, rawN);
        houses.push({
          e, n,
          wM: 28 + rng() * 26,
          hM: 18 + rng() * 15,
          longBarn: rng() < 0.44,
          gablePitch: 0.62 + rng() * 0.30,
          smoke: rng() < 0.28,
          seed: rng(),
        });
      }
    }
    houses.sort((a, b) => b.n - a.n);
    return houses;
  }
  const VILLAGES = precomputeVillages();

  // 6. ORGANIC CURVED 4-RIDGE SCOTTISH BARLEY TENTS & ENGLISH PRESTONPANS PAVILIONS
  // Dense sun-raked golden ridges of pitched tents (like "four great ridges of ripe barley") + lush 19-tent Callot close-up ridge!
  function precomputeCamps() {
    const rng = S.mulberry32(1547069);
    const scTents = [];
    const ridgeEasts = [331835, 332005, 332175, 332345];
    for (let r = 0; r < ridgeEasts.length; r++) {
      const baseE = ridgeEasts[r];
      let n = 671545 + rng() * 38;
      let idx = 0;
      while (n < 672645) {
        const isLaneGap = (Math.abs(n - 672075) < 18 && r === 3) || rng() < 0.11;
        if (!isLaneGap) {
          const contourBow = Math.sin((n - 671560) * 0.0040 + r * 0.55) * 44 + (n - 672100) * 0.068;
          const jitterE = (rng() - 0.5) * 26;
          const isPav = (idx + r * 3) % 14 === 0;
          scTents.push({
            ridge: r,
            style: (idx + r) % 4,
            pavilion: isPav,
            e: baseE + contourBow + jitterE,
            n: n + (rng() - 0.5) * 16,
            lenM: 25 + rng() * 20,
            hM: 14 + rng() * 11,
            smoke: rng() < 0.22,
            pennon: isPav,
            seed: rng(),
          });
          idx++;
        }
        n += 17 + rng() * 19;
      }
    }

    // Lush, overlapping 19-tent Callot barley-ridge encampment visible on the left third of the 300 m Scots close-up!
    // Keeps upper-left margin (n > 672145, e < 332425) clean for "River Esk lies 1.4 km east ->"
    const closeHeroTents = [
      // Back 3rd-ridge fringe peeking organically along the far western edge
      { ridge: 2, style: 0, e: 332316, n: 672122, lenM: 26, hM: 16, smoke: false, pennon: false, seed: 0.11 },
      { ridge: 2, style: 3, e: 332322, n: 672078, lenM: 28, hM: 17, smoke: false, pennon: false, seed: 0.23 },
      { ridge: 2, style: 2, e: 332314, n: 672034, lenM: 25, hM: 15, smoke: false, pennon: false, seed: 0.31 },
      { ridge: 2, style: 0, e: 332326, n: 671992, lenM: 27, hM: 16, smoke: false, pennon: false, seed: 0.43 },
      // Primary 4th barley ridge — densely clustered pitched linen tents, two lordly scalloped pavilions & 2 crackling cook-fires
      { ridge: 3, style: 0, e: 332394, n: 672144, lenM: 26, hM: 15, smoke: false, pennon: false, seed: 0.48 },
      { ridge: 3, style: 3, e: 332424, n: 672132, lenM: 27, hM: 16, smoke: false, pennon: false, seed: 0.55 },
      { ridge: 3, style: 2, e: 332362, n: 672122, lenM: 24, hM: 15, smoke: false, pennon: false, seed: 0.18 },
      { ridge: 3, style: 1, pavilion: true, e: 332392, n: 672104, lenM: 32, hM: 21, smoke: false, pennon: true,  seed: 0.14 },
      { ridge: 3, style: 0, e: 332426, n: 672094, lenM: 26, hM: 16, smoke: false, pennon: false, seed: 0.67 },
      { ridge: 3, style: 3, e: 332356, n: 672082, lenM: 27, hM: 16, smoke: false, pennon: false, seed: 0.84 },
      { ridge: 3, style: 0, e: 332388, n: 672068, lenM: 26, hM: 15, smoke: false, pennon: false, seed: 0.91 },
      { ridge: 3, style: 3, e: 332422, n: 672056, lenM: 28, hM: 16, smoke: true,  pennon: false, seed: 0.29 },
      { ridge: 3, style: 2, e: 332364, n: 672042, lenM: 26, hM: 16, smoke: false, pennon: false, seed: 0.37 },
      { ridge: 3, style: 0, e: 332398, n: 672030, lenM: 28, hM: 17, smoke: false, pennon: false, seed: 0.74 },
      { ridge: 3, style: 1, pavilion: true, e: 332372, n: 672004, lenM: 29, hM: 19, smoke: false, pennon: true,  seed: 0.52 },
      { ridge: 3, style: 3, e: 332418, n: 672006, lenM: 28, hM: 17, smoke: true,  pennon: false, seed: 0.62 },
      { ridge: 3, style: 0, e: 332346, n: 671984, lenM: 26, hM: 15, smoke: false, pennon: false, seed: 0.71 },
      { ridge: 3, style: 2, e: 332398, n: 671976, lenM: 25, hM: 15, smoke: false, pennon: false, seed: 0.88 },
      { ridge: 3, style: 3, e: 332430, n: 671972, lenM: 26, hM: 15, smoke: false, pennon: false, seed: 0.33 },
    ];
    const filteredSc = scTents.filter((t) =>
      !(t.e > 332290 && t.n > 671955 && t.n < 672170)
    );
    filteredSc.push(...closeHeroTents);
    filteredSc.sort((a, b) => b.n - a.n);

    // Organically clustered Prestonpans coastal company encampments (shifted slightly SW of cottages so Prestonpans label breathes cleanly!)
    const enTents = [];
    const enNodes = [
      { cx: 338380, cy: 673960, rx: 165, ry: 115, n: 14 },
      { cx: 338680, cy: 674080, rx: 165, ry: 115, n: 15 },
      { cx: 338520, cy: 673800, rx: 150, ry: 92,  n: 10 },
    ];
    let eid = 0;
    for (const nd of enNodes) {
      for (let k = 0; k < nd.n; k++) {
        let placed = false;
        for (let at = 0; at < 60 && !placed; at++) {
          const a = rng() * Math.PI * 2;
          const r = Math.sqrt(rng());
          const e = nd.cx + Math.cos(a) * nd.rx * r;
          const n = nd.cy + Math.sin(a) * nd.ry * r;
          if (n > S.coastNorthAt(e) - 180 || e > 338960) continue;
          let clash = false;
          for (const ot of enTents) if (Math.hypot(ot.e - e, ot.n - n) < 42) { clash = true; break; }
          if (clash) continue;
          enTents.push({
            e, n,
            pavilion: eid % 5 === 0,
            style: eid % 4,
            lenM: 25 + rng() * 17,
            hM: 16 + rng() * 11,
            smoke: rng() < 0.16,
            seed: rng(),
          });
          eid++;
          placed = true;
        }
      }
    }
    enTents.sort((a, b) => b.n - a.n);
    return { scTents: filteredSc, enTents };
  }
  const CAMPS = precomputeCamps();

  // 7. REMBRANDT / CALLOT DRYPOINT CLOSE-UP GROUND ACCENTS
  // ZERO ruled parallel notebook furrows! ZERO stamped v/w grass! ZERO phantom tracks!
  // Leaves 82%+ luminous laid cotton rag paper punctuated ONLY by sparse curved drypoint ground-hummock contours,
  // trampled camp verge scuffs, and crescent horse hoof-divots strictly under Lord Grey's cavalry!
  function precomputeCloseUpGround() {
    const rng = S.mulberry32(1547829);

    // 1. Sparse curved Rembrandt/Callot drypoint terrain-hummock contour accents (small organic earth-shelf folds)
    const hummocks = [];
    const hZones = [
      { e0: 332300, e1: 332720, n0: 671940, n1: 672185, count: 24, slopeAng: 0.16 },
      { e0: 337380, e1: 337840, n0: 673040, n1: 673340, count: 26, slopeAng: -0.20 },
    ];
    for (const hz of hZones) {
      for (let i = 0; i < hz.count; i++) {
        const ce = hz.e0 + rng() * (hz.e1 - hz.e0);
        const cn = hz.n0 + rng() * (hz.n1 - hz.n0);
        const len = 7.5 + rng() * 14.0;
        const ang = hz.slopeAng + (rng() - 0.5) * 0.42;
        const bow = (rng() - 0.5) * 3.8;
        const nStrokes = 3 + Math.floor(rng() * 3);
        const strokes = [];
        for (let s = 0; s < nStrokes; s++) {
          const frac = s / Math.max(1, nStrokes - 1);
          const sLen = len * (0.55 + (1 - Math.abs(frac - 0.4)) * 0.52);
          const offPerp = (s - (nStrokes - 1) * 0.5) * (0.85 + rng() * 0.45);
          strokes.push({
            sLen,
            offPerp,
            bow: bow * (0.7 + rng() * 0.5),
            a: (0.14 + (1 - frac * 0.35) * 0.14) * (0.8 + rng() * 0.35),
          });
        }
        hummocks.push({ ce, cn, ang, strokes });
      }
    }

    // 2. Subtle trampled drypoint earth scuffs along the muster edge between Scottish 4th ridge tents & rallying pikemen
    const campScuffs = [];
    for (let i = 0; i < 65; i++) {
      const e = 332375 + rng() * 145;
      const n = 671965 + rng() * 190;
      campScuffs.push({
        e, n,
        len: 1.8 + rng() * 3.2,
        ang: 0.10 + (rng() - 0.5) * 0.65,
        alpha: 0.13 + rng() * 0.14,
      });
    }

    // 3. Crescent horse hoof-divots & churned damp earth scratches strictly UNDER Lord Grey's 3 tight cavalry squadrons!
    const hoofScratches = [];
    const cavZones = [
      { cx: 337544, cy: 673156, rx: 56, ry: 34, n: 120 },
      { cx: 337648, cy: 673226, rx: 58, ry: 36, n: 120 },
      { cx: 337672, cy: 673132, rx: 50, ry: 30, n: 90 },
    ];
    for (const cz of cavZones) {
      for (let i = 0; i < cz.n; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng());
        hoofScratches.push({
          e: cz.cx + Math.cos(a) * r * cz.rx,
          n: cz.cy + Math.sin(a) * r * cz.ry,
          len: 1.6 + rng() * 3.2,
          ang: -0.24 + (rng() - 0.5) * 0.68,
          isDivot: rng() < 0.52,
          alpha: 0.16 + rng() * 0.18,
        });
      }
    }

    return { hummocks, campScuffs, hoofScratches };
  }
  const CLOSEUP_GROUND = precomputeCloseUpGround();

  // 8. CRISP NON-OVERLAPPING HAND-DRAFTED CARTOGRAPHIC ARMY FORMATIONS
  // Used for far-LOD wet-edge army shadows & crisp architectural 2B graphite Know-mode battle blocks!
  function precomputeArmyFootprints() {
    const rng = S.mulberry32(1547629);
    const s3 = S.BD.steps[2].groups;
    const shapes = [];

    function makeDraftedBlock(cx, cy, halfE, halfN, rotRad, seed) {
      const r = S.mulberry32(seed);
      const corners = [
        [-halfE, -halfN], [halfE, -halfN], [halfE, halfN], [-halfE, halfN],
      ];
      const pts = [];
      const cosR = Math.cos(rotRad), sinR = Math.sin(rotRad);
      for (let e = 0; e < 4; e++) {
        const a = corners[e], b = corners[(e + 1) % 4];
        for (let s = 0; s < 4; s++) {
          const t = s / 4;
          const wob = (s === 0) ? 0 : (r() - 0.5) * 9;
          const lx = a[0] + (b[0] - a[0]) * t + (e % 2 === 1 ? wob : 0);
          const ly = a[1] + (b[1] - a[1]) * t + (e % 2 === 0 ? wob : 0);
          pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
        }
      }
      return pts;
    }

    // Cleanly separated, ZERO-overlap English infantry & cavalry divisions (matching gl-figures.js 100%!)
    const customEnglish = [
      { gid: "warwick",  isCav: false, cx: 337940, cy: 673975, hE: 155, hN: 52, rot: 0.22 },
      { gid: "somerset", isCav: false, cx: 337945, cy: 673815, hE: 175, hN: 58, rot: 0.22 },
      { gid: "dacre",    isCav: false, cx: 337895, cy: 673655, hE: 148, hN: 48, rot: 0.22 },
      { gid: "gamboa",   isCav: true,  cx: 337636, cy: 673655, hE: 34,  hN: 24, rot: 0.14 },
      { gid: "hack",     isCav: false, cx: 337742, cy: 673516, hE: 42,  hN: 30, rot: 0.14 },
      { gid: "grey",     isCav: true,  cx: 337544, cy: 673156, hE: 56,  hN: 34, rot: -0.22 },
      { gid: "grey",     isCav: true,  cx: 337648, cy: 673226, hE: 58,  hN: 36, rot: -0.22 },
      { gid: "grey",     isCav: true,  cx: 337672, cy: 673132, hE: 50,  hN: 30, rot: -0.22 },
      { gid: "bulmer",   isCav: true,  cx: 337985, cy: 673148, hE: 96,  hN: 46, rot: 0.02 },
    ];
    for (const ef of customEnglish) {
      shapes.push({
        gid: ef.gid, isScots: false, isCav: ef.isCav, cx: ef.cx, cy: ef.cy, rot: ef.rot,
        pts: makeDraftedBlock(ef.cx, ef.cy, ef.hE, ef.hN, ef.rot, Math.floor(rng() * 99999)),
      });
    }

    const skip = new Set(["warwick", "somerset", "dacre", "gamboa", "hack", "grey", "bulmer"]);
    for (const [gid, g] of Object.entries(s3)) {
      if (skip.has(gid)) continue;
      const meta = S.BD.groups[gid];
      const isScots = meta.side === "Scots";
      const isCav = ["prick", "lancer", "border", "spanish"].includes(meta.kind);

      let minE = 1e9, maxE = -1e9, minN = 1e9, maxN = -1e9;
      for (const b of g.blocks) {
        if (b[0] < minE) minE = b[0]; if (b[0] > maxE) maxE = b[0];
        if (b[1] < minN) minN = b[1]; if (b[1] > maxN) maxN = b[1];
      }

      const padE = isScots ? 36 : 30;
      const padN = isScots ? 32 : 28;
      const cx = (minE + maxE) * 0.5;
      const cy = (minN + maxN) * 0.5;
      const rot = isScots ? 0.12 : -0.04;
      shapes.push({
        gid, isScots, isCav, cx, cy, rot,
        pts: makeDraftedBlock(cx, cy, (maxE - minE) * 0.5 + padE, (maxN - minN) * 0.5 + padN, rot, Math.floor(rng() * 99999)),
      });
    }
    return shapes;
  }
  const ARMY_FOOTPRINTS = precomputeArmyFootprints();

  // Variable-pressure iron-gall calligraphic dip-pen stroke (real nib modulation & crisp paper breaks — ZERO uniform digital tubes!)
  function strokeHandLine(ctx, screenPts, opts) {
    const {
      width = 1.4,
      color = "#1C1916",
      alpha = 0.85,
      breaks = 0.05,
      seed = 1,
      taperEnds = false,
      dashed = false,
      nib = false,
    } = opts;
    if (screenPts.length < 2) return;
    const rng = S.mulberry32(Math.floor(seed * 65537));
    ctx.save();

    if (nib && !dashed) {
      // Filled calligraphic chisel-nib ribbon: thick on steep strokes, crisp thin on shallow horizontal runs, organic pressure swells!
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      const len = screenPts.length;
      let runStart = 0;
      const flushRun = (i0, i1) => {
        if (i1 - i0 < 1) return;
        const left = [], right = [];
        for (let i = i0; i <= i1; i++) {
          const p = screenPts[i];
          const pa = screenPts[Math.max(i0, i - 1)];
          const pb = screenPts[Math.min(i1, i + 1)];
          const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
          const l = Math.hypot(dx, dy) || 1;
          const nx = -dy / l, ny = dx / l;
          // Chisel pen held at ~38°: modulates width organically with tangent direction!
          const chisel = 0.56 + 0.64 * Math.abs((dx * 0.62 - dy * 0.78) / l);
          const swell = 0.84 + 0.34 * Math.sin(i * 0.55 + seed) + (rng() - 0.5) * 0.22;
          const w = Math.max(0.32, width * chisel * swell);
          left.push([p[0] + nx * w * 0.5, p[1] + ny * w * 0.5]);
          right.push([p[0] - nx * w * 0.5, p[1] - ny * w * 0.5]);
        }
        ctx.beginPath();
        ctx.moveTo(left[0][0], left[0][1]);
        for (let k = 1; k < left.length; k++) ctx.lineTo(left[k][0], left[k][1]);
        for (let k = right.length - 1; k >= 0; k--) ctx.lineTo(right[k][0], right[k][1]);
        ctx.closePath();
        ctx.fill();
      };
      for (let i = 0; i < len - 1; i++) {
        if (rng() < breaks) {
          flushRun(runStart, i);
          runStart = i + 1;
        }
      }
      flushRun(runStart, len - 1);
      ctx.restore();
      return;
    }

    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dashed) ctx.setLineDash([4, 3.5]);
    const len = screenPts.length;
    for (let i = 0; i < len - 1; i++) {
      if (!dashed && rng() < breaks) continue;
      const a = screenPts[i], b = screenPts[i + 1];
      let w = width * (0.76 + rng() * 0.44);
      if (taperEnds) {
        const u = i / Math.max(1, len - 2);
        w *= Math.max(0.22, 1.0 - u * 0.78);
      }
      ctx.lineWidth = Math.max(0.35, w);
      ctx.globalAlpha = alpha * (0.80 + rng() * 0.20);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Authentic hand-sketched 2B graphite pencil stroke (organic uneven lift-offs, hand tremor & whisper double-pass — ZERO CAD setLineDash!)
  function drawGraphitePath(ctx, screenPts, opts) {
    if (screenPts.length < 2) return;
    const { width = 1.1, alpha = 0.75, seed = 101 } = opts || {};
    const rng = S.mulberry32(Math.floor(seed * 41117));

    // Resample polyline into fine ~3.0px steps for true fluid sketchbook 2B graphite pencil strokes (ZERO mechanical CAD dashes!)
    const resampled = [screenPts[0]];
    for (let i = 0; i < screenPts.length - 1; i++) {
      const a = screenPts[i], b = screenPts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.round(d / 3.0));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        resampled.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    let idx = 0;
    while (idx < resampled.length - 1) {
      // Expressive overlapping artist's sketchbook stroke (18..58 px long with subtle hand drift & pressure fade)
      const strokeSteps = 6 + Math.floor(rng() * 14);
      const end = Math.min(resampled.length - 1, idx + strokeSteps);
      const jx0 = (rng() - 0.5) * 1.15, jy0 = (rng() - 0.5) * 1.15;
      const jx1 = (rng() - 0.5) * 1.15, jy1 = (rng() - 0.5) * 1.15;

      // Primary warm 2B graphite lead pass (gentle paper-tooth pressure modulation)
      ctx.strokeStyle = "#423C34";
      ctx.globalAlpha = alpha * (0.58 + rng() * 0.34);
      ctx.lineWidth = Math.max(0.45, width * (0.72 + rng() * 0.46));
      ctx.beginPath();
      for (let k = idx; k <= end; k++) {
        const u = (k - idx) / Math.max(1, end - idx);
        const px = resampled[k][0] + jx0 * (1 - u) + jx1 * u + (rng() - 0.5) * 0.55;
        const py = resampled[k][1] + jy0 * (1 - u) + jy1 * u + (rng() - 0.5) * 0.55;
        if (k === idx) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Secondary sketchy overlapping pencil restroke (authentic human hand-drawn double-pass!)
      if (rng() < 0.72) {
        const ovStart = Math.max(0, idx - 2);
        const ovEnd = Math.min(resampled.length - 1, end + 1);
        ctx.strokeStyle = "#5C5449";
        ctx.globalAlpha = alpha * (0.28 + rng() * 0.20);
        ctx.lineWidth = Math.max(0.35, width * 0.54);
        ctx.beginPath();
        for (let k = ovStart; k <= ovEnd; k++) {
          const px = resampled[k][0] + (rng() - 0.5) * 1.35;
          const py = resampled[k][1] + (rng() - 0.5) * 1.35;
          if (k === ovStart) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Organic hand lift-off (occasional tiny 1-2 step skip OR direct slight overlap, NEVER uniform dashes!)
      idx = end + (rng() < 0.48 ? (1 + Math.floor(rng() * 1.8)) : 0);
      if (idx === end && end < resampled.length - 1) idx = end + 1;
    }
    ctx.restore();
  }

  function figScale(pxPerM) {
    return Math.max(0.28, Math.min(3.2, pxPerM / 0.177));
  }

  function drawUprightTree(ctx, proj, tr, knowMix) {
    const [x, y] = proj.toXY(tr.e, tr.n);
    const sc = figScale(proj.pxPerM);
    const h = Math.max(2.6, tr.hM * proj.pxPerM * 0.92);
    const w = Math.max(2.4, tr.wM * proj.pxPerM * 0.96);
    const paintKeep = 1 - knowMix;
    const rng = S.mulberry32(Math.floor(tr.seed * 88891));

    ctx.save();
    if (paintKeep > 0.04) {
      const shX = -h * 1.95, shY = h * 0.42;
      const g = ctx.createLinearGradient(x, y, x + shX, y + shY);
      g.addColorStop(0.0, `rgba(26, 48, 76, ${(0.22 * paintKeep).toFixed(3)})`);
      g.addColorStop(1.0, "rgba(26, 48, 76, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.25, y);
      ctx.quadraticCurveTo(x + shX * 0.5, y + shY * 0.4 - w * 0.22, x + shX, y + shY);
      ctx.quadraticCurveTo(x + shX * 0.55, y + shY * 0.7 + w * 0.30, x + w * 0.25, y + h * 0.08);
      ctx.closePath();
      ctx.fill();
    }

    const leanX = (rng() - 0.5) * w * 0.32;
    const isKnow = knowMix > 0.5;
    if (isKnow) ctx.setLineDash([2.0, 1.8]);
    ctx.strokeStyle = isKnow ? "rgba(92, 84, 72, 0.34)" : "#32271D";
    ctx.lineWidth = Math.max(0.45, (isKnow ? 0.56 : 0.85) * sc);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.06, y + 0.5);
    ctx.quadraticCurveTo(x + leanX * 0.4, y - h * 0.22, x + leanX, y - h * 0.50);
    ctx.moveTo(x + leanX * 0.7, y - h * 0.32);
    ctx.lineTo(x + leanX + w * 0.20, y - h * 0.52);
    ctx.stroke();

    const puffs = [
      { ox: -w * 0.28 + leanX, oy: -h * 0.58, rx: w * 0.42, ry: h * 0.30 },
      { ox:  w * 0.22 + leanX, oy: -h * 0.54, rx: w * 0.36, ry: h * 0.26 },
      { ox:  leanX * 1.1,      oy: -h * 0.78, rx: w * 0.42, ry: h * 0.30 },
    ];
    const isRusset = tr.seed > 0.66;
    if (knowMix < 0.65) {
      for (let p = 0; p < puffs.length; p++) {
        const pf = puffs[p];
        const col = isRusset
          ? (p === 0 ? `rgba(116, 98, 56, ${0.44 * paintKeep})` : `rgba(148, 122, 66, ${0.40 * paintKeep})`)
          : (p === 0 ? `rgba(74, 92, 56, ${0.46 * paintKeep})` : `rgba(104, 122, 74, ${0.40 * paintKeep})`);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(x + pf.ox, y + pf.oy, pf.rx, pf.ry, (rng() - 0.5) * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(226, 206, 146, ${0.28 * paintKeep})`;
      ctx.beginPath();
      ctx.ellipse(x + leanX + w * 0.20, y - h * 0.74, w * 0.22, h * 0.16, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = isKnow ? "rgba(92, 84, 72, 0.34)" : "rgba(38, 32, 24, 0.58)";
    ctx.lineWidth = Math.max(0.42, (isKnow ? 0.50 : 0.62) * sc);
    ctx.beginPath();
    for (const pf of puffs) {
      ctx.moveTo(x + pf.ox - pf.rx * 0.85, y + pf.oy + pf.ry * 0.35);
      ctx.quadraticCurveTo(x + pf.ox - pf.rx * 0.95, y + pf.oy - pf.ry * 0.75, x + pf.ox + pf.rx * 0.25, y + pf.oy - pf.ry * 0.85);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCottage(ctx, proj, c, knowMix) {
    const [x, y] = proj.toXY(c.e, c.n);
    const sc = figScale(proj.pxPerM);
    const rng = S.mulberry32(Math.floor(c.seed * 99991 + c.e));
    const isStepped = (!c.longBarn && c.seed < 0.38);
    const hasWing = (!c.longBarn && c.seed > 0.56);
    const w = Math.max(2.3, c.wM * proj.pxPerM * (c.longBarn ? 0.54 : (isStepped ? 0.32 : 0.39)) * (0.86 + rng() * 0.30));
    const h = Math.max(2.1, c.hM * proj.pxPerM * (c.longBarn ? 0.32 : (isStepped ? 0.54 : 0.39)) * (0.86 + rng() * 0.28));
    const paintKeep = 1 - knowMix;
    const roofH = h * (c.longBarn ? 0.52 : (isStepped ? 0.88 : (c.gablePitch || 0.72)));
    const tilt = (rng() - 0.5) * 0.06;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // Unified 7 am (-2.45 E, +0.54 S) crisp Prussian-indigo dawn shadow
    if (paintKeep > 0.05) {
      const shX = -(h + roofH) * 2.45;
      const shY =  (h + roofH) * 0.54;
      ctx.fillStyle = `rgba(24, 48, 80, ${0.30 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-w, 0); ctx.lineTo(-w + shX, shY);
      ctx.lineTo(w * 0.28 + shX * 0.84, shY + h * 0.36); ctx.lineTo(w, 0.3);
      ctx.closePath();
      ctx.fill();
    }

    const jL = (rng() - 0.5) * 0.32 * sc, jR = (rng() - 0.5) * 0.32 * sc;
    if (knowMix < 0.65) {
      // Aged warm East Lothian stone & harled plaster
      const wallCol = isStepped
        ? `rgba(212, 196, 164, ${0.96 * paintKeep})`
        : (c.longBarn ? `rgba(198, 180, 148, ${0.95 * paintKeep})` : `rgba(220, 206, 176, ${0.96 * paintKeep})`);
      ctx.fillStyle = wallCol;
      ctx.beginPath();
      ctx.moveTo(-w + jL, 0); ctx.lineTo(-w, -h); ctx.lineTo(w, -h + jR); ctx.lineTo(w - jL, 0.2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(64, 54, 42, ${0.32 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-w + jL, 0); ctx.lineTo(-w, -h); ctx.lineTo(-w * 0.08, -h); ctx.lineTo(-w * 0.08, 0.1);
      ctx.closePath(); ctx.fill();

      // Varied slate, weathered red-ochre pantile & heather-thatch roofs
      ctx.fillStyle = c.longBarn
        ? `rgba(148, 118, 74, ${0.92 * paintKeep})`
        : (isStepped ? `rgba(82, 78, 72, ${0.92 * paintKeep})` : `rgba(126, 92, 66, ${0.90 * paintKeep})`);
      ctx.beginPath();
      if (c.longBarn) {
        ctx.moveTo(-w * 1.14, -h); ctx.lineTo(-w * 0.62, -h - roofH);
        ctx.lineTo(w * 0.68, -h - roofH * 0.94); ctx.lineTo(w * 1.14, -h + jR);
      } else {
        ctx.moveTo(-w * 1.16, -h); ctx.lineTo(jL, -h - roofH); ctx.lineTo(w * 1.16, -h + jR);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(34, 28, 22, ${0.30 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-w * 1.16, -h); ctx.lineTo(c.longBarn ? -w * 0.62 : jL, -h - roofH); ctx.lineTo(0, -h);
      ctx.closePath(); ctx.fill();

      if (hasWing) {
        ctx.fillStyle = `rgba(216, 202, 174, ${0.93 * paintKeep})`;
        ctx.fillRect(w * 0.84, -h * 0.68, w * 0.86, h * 0.68);
        ctx.fillStyle = `rgba(112, 92, 68, ${0.88 * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(w * 0.78, -h * 0.68); ctx.lineTo(w * 1.80, -h * 0.42); ctx.lineTo(w * 1.80, -h * 0.68);
        ctx.closePath(); ctx.fill();
      }
    }

    // Crisp etched Hollar architectural burgh ink (solid ink in BOTH painted & Know modes!)
    const inkC = knowMix > 0.5 ? "rgba(28, 25, 22, 0.88)" : "rgba(32, 26, 20, 0.84)";
    ctx.strokeStyle = inkC;
    ctx.lineWidth = Math.max(0.50, (knowMix > 0.5 ? 0.74 : 0.78) * sc);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-w + jL, 0.2); ctx.lineTo(-w, -h);
    ctx.moveTo(w - jL, 0.2); ctx.lineTo(w, -h + jR);
    ctx.moveTo(-w * 1.08, 0.2); ctx.lineTo(w * (hasWing ? 1.82 : 1.08), 0.2);
    if (c.longBarn) {
      ctx.moveTo(-w * 1.14, -h); ctx.lineTo(-w * 0.62, -h - roofH);
      ctx.lineTo(w * 0.68, -h - roofH * 0.94); ctx.lineTo(w * 1.14, -h + jR);
      ctx.moveTo(-w * 1.02, -h); ctx.lineTo(w * 1.02, -h + jR);
    } else if (isStepped) {
      ctx.moveTo(-w * 1.08, -h); ctx.lineTo(-w * 0.62, -h - roofH * 0.38);
      ctx.lineTo(-w * 0.34, -h - roofH * 0.72); ctx.lineTo(jL, -h - roofH);
      ctx.lineTo(w * 0.34, -h - roofH * 0.72); ctx.lineTo(w * 0.62, -h - roofH * 0.38); ctx.lineTo(w * 1.08, -h + jR);
      // Scottish gable chimney stack
      ctx.moveTo(w * 0.44, -h - roofH * 0.55); ctx.lineTo(w * 0.44, -h - roofH * 1.24);
      ctx.moveTo(w * 0.22, -h - roofH * 1.24); ctx.lineTo(w * 0.66, -h - roofH * 1.24);
    } else {
      ctx.moveTo(-w * 1.16, -h); ctx.lineTo(jL, -h - roofH); ctx.lineTo(w * 1.16, -h + jR);
      ctx.moveTo(-w * 1.04, -h); ctx.lineTo(w * 1.04, -h + jR);
    }
    if (hasWing && knowMix < 0.5) {
      ctx.moveTo(w * 1.72, 0.2); ctx.lineTo(w * 1.72, -h * 0.54); ctx.lineTo(w * 0.84, -h * 0.68);
    }
    ctx.moveTo(-w * 0.66, -h * 0.82); ctx.lineTo(-w * 0.66, -h * 0.14);
    ctx.moveTo(-w * 0.34, -h * 0.78); ctx.lineTo(-w * 0.34, -h * 0.14);
    ctx.moveTo(w * 0.24, 0.1); ctx.lineTo(w * 0.24, -h * 0.48);
    if (rng() < 0.52) {
      ctx.moveTo(-w * 1.12, 0.2); ctx.lineTo(-w * (1.85 + rng() * 0.95), 0.45);
    }
    ctx.stroke();

    if (c.smoke && paintKeep > 0.25) {
      ctx.strokeStyle = `rgba(98, 92, 82, ${0.22 * paintKeep})`;
      ctx.lineWidth = 0.82 * sc;
      ctx.beginPath();
      ctx.moveTo(w * 0.38, -h - roofH * 0.92);
      ctx.bezierCurveTo(-w * 0.9, -h * 2.5, -w * 2.3, -h * 1.8, -w * 3.8, -h * 3.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // HAND-INKED WATERCOLOUR 16TH-CENTURY SCOTTISH & ENGLISH TENTS
  // Overview: unified golden-barley pitched gables with sunlit eastern faces & long linked WSW dawn shadows (ZERO |> golf-flags!)
  // Close-up: Jacques Callot hand-etched weathered linen tents, guy-ropes, hand-hatched folds & etched ink-curl wood-smoke!
  function drawUprightTent(ctx, proj, t, isScots, knowMix, isPortrait) {
    const [tx, ty] = proj.toXY(t.e, t.n);
    const isClose = proj.spanE < 1100;
    const sc = figScale(proj.pxPerM);
    const paintKeep = 1 - knowMix;
    const style = t.style || 0;

    if (knowMix > 0.6) return; // Handled in unified 2B graphite by drawKnowArmyFootprints

    ctx.save();
    ctx.translate(tx, ty);

    // ── OVERVIEW / MOBILE BARLEY-RIDGE & PRESTONPANS PAVILION CARTOGRAPHIC RENDERING ──
    if (!isClose) {
      const enBoost = isScots ? 1.0 : 1.12;
      const w = isPortrait
        ? Math.max(2.1, t.lenM * proj.pxPerM * 0.28 * enBoost)
        : Math.max(3.3, t.lenM * proj.pxPerM * 0.38 * enBoost);
      const h = isPortrait
        ? Math.max(1.9, t.hM * proj.pxPerM * 0.34 * enBoost)
        : Math.max(3.0, t.hM * proj.pxPerM * 0.44 * enBoost);
      const isPav = !!t.pavilion;

      // Long cohesive 7 am WSW Prussian-indigo cast shadow streaming west from every tent!
      if (paintKeep > 0.05) {
        const shK = 2.65;
        const shX = -shK * h * (isPav ? 1.32 : 1.0);
        const shY =  shK * 0.25 * h * (isPav ? 1.32 : 1.0);
        ctx.fillStyle = `rgba(22, 44, 76, ${(isScots ? 0.30 : 0.28) * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(-w * 0.95, 0.4);
        ctx.lineTo(-w * 0.45 + shX, shY);
        ctx.lineTo( w * 0.55 + shX * 0.86, shY + h * 0.24);
        ctx.lineTo( w * 0.95, 0.4);
        ctx.closePath();
        ctx.fill();
      }

      if (isPav) {
        // Broad scalloped lord's pavilion with warm cream-gold sunlit roof, shaded western facet & tiny muted silk pennon
        const pw = w * 1.15, ph = h * 1.24;
        ctx.fillStyle = isScots ? `rgba(232, 206, 146, ${0.96 * paintKeep})` : `rgba(246, 238, 214, ${0.96 * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(-pw, 0.3); ctx.lineTo(-pw * 0.92, -ph * 0.45);
        ctx.quadraticCurveTo(-pw * 0.32, -ph * 0.82, 0, -ph * 1.28);
        ctx.quadraticCurveTo( pw * 0.32, -ph * 0.82, pw * 0.92, -ph * 0.45);
        ctx.lineTo(pw, 0.3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = isScots ? `rgba(42, 54, 72, ${0.30 * paintKeep})` : `rgba(116, 48, 36, ${0.26 * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(-pw, 0.3); ctx.lineTo(-pw * 0.92, -ph * 0.45); ctx.quadraticCurveTo(-pw * 0.32, -ph * 0.82, 0, -ph * 1.28);
        ctx.lineTo(-pw * 0.08, 0.3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = `rgba(46, 36, 26, ${0.72 * paintKeep})`;
        ctx.lineWidth = Math.max(0.42, 0.56 * sc);
        ctx.beginPath();
        ctx.moveTo(-pw, 0.3); ctx.lineTo(-pw * 0.92, -ph * 0.45); ctx.lineTo(0, -ph * 1.28);
        ctx.lineTo(pw * 0.92, -ph * 0.45); ctx.lineTo(pw, 0.3);
        ctx.moveTo(0, -ph * 1.28); ctx.lineTo(0, -ph * 1.72);
        ctx.stroke();
        ctx.strokeStyle = isScots ? `rgba(31, 63, 99, ${0.86 * paintKeep})` : `rgba(163, 48, 31, ${0.86 * paintKeep})`;
        ctx.lineWidth = Math.max(0.55, 0.72 * sc);
        ctx.beginPath(); ctx.moveTo(0, -ph * 1.70); ctx.lineTo(-pw * 0.72, -ph * 1.54); ctx.stroke();
      } else {
        // Warm golden-barley pitched A-frame ridge tent: bright sunlit eastern slope + shaded taupe western face (ZERO golf-flag!)
        const rOff = (style % 2 === 0 ? 0.34 : -0.26) * w;
        const rLift = -0.22 * h;
        // Sunlit eastern roof slope (golden-ochre ripe barley for Scots, warm ivory canvas for Somerset!)
        ctx.fillStyle = isScots
          ? (style === 3 ? `rgba(226, 198, 134, ${0.96 * paintKeep})` : `rgba(238, 214, 152, ${0.97 * paintKeep})`)
          : `rgba(246, 238, 216, ${0.97 * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(-w * 0.92, 0.3);
        ctx.lineTo(-w * 0.14, -h);
        ctx.lineTo(-w * 0.14 + rOff, -h + rLift);
        ctx.lineTo( w * 0.96 + rOff * 0.5, rLift * 0.5 + 0.3);
        ctx.lineTo( w * 0.88, 0.3);
        ctx.closePath();
        ctx.fill();
        // Shaded western gable face (gives sculptural 3D volume at 7 am!)
        ctx.fillStyle = `rgba(74, 62, 46, ${0.34 * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(-w * 0.92, 0.3);
        ctx.lineTo(-w * 0.14, -h);
        ctx.lineTo( w * 0.12, 0.3);
        ctx.closePath();
        ctx.fill();
        // Crisp restrained warm-sepia hairline (never heavy black blobs!)
        ctx.strokeStyle = `rgba(48, 38, 28, ${0.66 * paintKeep})`;
        ctx.lineWidth = Math.max(0.38, 0.52 * sc);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-w * 0.94, 0.3); ctx.lineTo(-w * 0.14, -h); ctx.lineTo(w * 0.88, 0.3);
        ctx.moveTo(-w * 0.14, -h); ctx.lineTo(-w * 0.14 + rOff, -h + rLift);
        ctx.lineTo(w * 0.96 + rOff * 0.5, rLift * 0.5 + 0.3);
        ctx.moveTo(-w * 0.88, 0.3); ctx.lineTo(w * 0.88, 0.3);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // ── 300 m CLOSE-UP: JACQUES CALLOT HAND-ETCHED WEATHRED LINEN TENTS & ETCHED SMOKE CURLS ──
    const enBoost = isScots ? 1.0 : 1.14;
    const h = Math.max(3.2, t.hM * proj.pxPerM * 0.48 * enBoost);
    const w = Math.max(3.0, t.lenM * proj.pxPerM * 0.34 * enBoost);
    const isPav  = !!(t.pavilion || style === 1);
    const isBell = !!(style === 2 && !t.pavilion);

    // Unified 7 am WSW raking Prussian-blue cast shadow matching EVERY soldier (-2.05, +0.49)!
    if (paintKeep > 0.05) {
      const shK = 2.05;
      const shYRatio = shK * 0.24;
      ctx.fillStyle = `rgba(22, 44, 76, ${0.26 * paintKeep})`;
      ctx.beginPath();
      if (isPav) {
        const pw = w * 1.15, ph = h * 1.16, apexH = ph * 1.42;
        const shX = -shK * apexH, shY = shYRatio * apexH;
        const wallShX = -shK * ph * 0.52, wallShY = shYRatio * ph * 0.52;
        ctx.moveTo(-pw * 0.85, 0.5);
        ctx.lineTo(-pw * 0.85 + wallShX, wallShY);
        ctx.lineTo(shX, shY);
        ctx.lineTo(pw * 0.85 + wallShX * 0.8, wallShY + pw * 0.25);
        ctx.lineTo(pw * 0.85, 0.5);
      } else if (isBell) {
        const bw = w * 1.04, bh = h * 1.22;
        ctx.moveTo(-bw * 0.92, 0.6); ctx.lineTo(-shK * bh, shYRatio * bh); ctx.lineTo(bw * 0.92, 0.6);
      } else {
        const flip = (style === 3) ? -1 : 1;
        const dX = 0.52 * w * flip;
        const dY = -0.34 * h;
        ctx.moveTo(-w, 0.5);
        ctx.lineTo(-shK * h, shYRatio * h);
        ctx.lineTo(dX - shK * h, dY + shYRatio * h);
        ctx.lineTo(w * flip + dX, dY);
        ctx.lineTo(w * flip, 0.5);
      }
      ctx.closePath();
      ctx.fill();
    }

    const lineCol = "rgba(42, 33, 24, 0.82)";
    const hatchCol = `rgba(68, 54, 38, ${0.42 * paintKeep})`;
    const pm = proj.pxPerM;

    if (isPav) {
      const pw = w * 1.15, ph = h * 1.18;
      ctx.strokeStyle = `rgba(68, 56, 42, ${0.48 * paintKeep})`;
      ctx.lineWidth = Math.max(0.65, 0.18 * pm);
      ctx.beginPath();
      ctx.moveTo(-pw * 0.96, -ph * 0.48); ctx.lineTo(-pw * 1.48, ph * 0.08);
      ctx.moveTo( pw * 0.96, -ph * 0.48); ctx.lineTo( pw * 1.45, ph * 0.06);
      ctx.stroke();

      ctx.fillStyle = `rgba(242, 232, 206, ${0.96 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-pw * 0.86, 0.4); ctx.lineTo(-pw * 0.86, -ph * 0.50);
      ctx.lineTo( pw * 0.86, -ph * 0.50); ctx.lineTo( pw * 0.86, 0.4);
      ctx.quadraticCurveTo(0, ph * 0.10, -pw * 0.86, 0.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(48, 42, 34, ${0.28 * paintKeep})`;
      ctx.fillRect(-pw * 0.86, -ph * 0.50, pw * 0.80, ph * 0.54);
      ctx.fillStyle = `rgba(116, 94, 62, ${0.20 * paintKeep})`;
      ctx.fillRect(-pw * 0.86, -ph * 0.12, pw * 1.72, ph * 0.16);

      ctx.beginPath();
      ctx.moveTo(-pw * 1.04, -ph * 0.48);
      ctx.quadraticCurveTo(-pw * 0.34, -ph * 0.86, 0, -ph * 1.42);
      ctx.quadraticCurveTo( pw * 0.34, -ph * 0.86, pw * 1.04, -ph * 0.48);
      ctx.quadraticCurveTo(0, -ph * 0.36, -pw * 1.04, -ph * 0.48);
      ctx.closePath();
      ctx.fillStyle = isScots ? `rgba(234, 210, 154, ${0.96 * paintKeep})` : `rgba(248, 240, 218, ${0.96 * paintKeep})`;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-pw * 1.04, -ph * 0.48); ctx.quadraticCurveTo(-pw * 0.34, -ph * 0.86, 0, -ph * 1.42); ctx.lineTo(0, -ph * 0.41);
      ctx.closePath();
      ctx.fillStyle = isScots ? `rgba(34, 56, 84, ${0.28 * paintKeep})` : `rgba(163, 48, 31, ${0.26 * paintKeep})`;
      ctx.fill();

      ctx.fillStyle = isScots ? `rgba(31, 63, 99, ${0.74 * paintKeep})` : `rgba(163, 48, 31, ${0.74 * paintKeep})`;
      ctx.fillRect(-pw * 0.94, -ph * 0.50, pw * 1.88, ph * 0.08);
      ctx.fillStyle = `rgba(30, 23, 18, ${0.80 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-pw * 0.22, 0.4); ctx.quadraticCurveTo(-pw * 0.08, -ph * 0.24, 0, -ph * 0.44);
      ctx.quadraticCurveTo( pw * 0.08, -ph * 0.24, pw * 0.22, 0.4); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = hatchCol;
      ctx.lineWidth = Math.max(0.6, 0.17 * pm);
      ctx.beginPath();
      ctx.moveTo(0, -ph * 1.40); ctx.quadraticCurveTo(-pw * 0.18, -ph * 0.86, -pw * 0.46, -ph * 0.44);
      ctx.moveTo(0, -ph * 1.40); ctx.quadraticCurveTo( pw * 0.18, -ph * 0.86,  pw * 0.46, -ph * 0.44);
      ctx.moveTo(-pw * 0.46, -ph * 0.44); ctx.lineTo(-pw * 0.46, 0.3);
      ctx.moveTo( pw * 0.46, -ph * 0.44); ctx.lineTo( pw * 0.46, 0.3);
      for (let hIdx = 1; hIdx <= 6; hIdx++) {
        const u = hIdx / 7;
        ctx.moveTo(-pw * (0.16 + u * 0.68), -ph * (0.48 + (1 - u) * 0.62));
        ctx.lineTo(-pw * (0.06 + u * 0.72), -ph * (0.43 + (1 - u) * 0.36));
        ctx.moveTo(-pw * (0.20 + u * 0.56), -ph * 0.40);
        ctx.lineTo(-pw * (0.20 + u * 0.56), -ph * 0.06);
      }
      ctx.stroke();

      ctx.strokeStyle = lineCol;
      ctx.lineWidth = Math.max(0.65, 0.26 * pm);
      ctx.beginPath();
      ctx.moveTo(-pw * 0.86, 0.4); ctx.lineTo(-pw * 0.86, -ph * 0.48);
      ctx.lineTo(-pw * 1.04, -ph * 0.48);
      ctx.quadraticCurveTo(-pw * 0.34, -ph * 0.86, 0, -ph * 1.42);
      ctx.quadraticCurveTo( pw * 0.34, -ph * 0.86, pw * 1.04, -ph * 0.48);
      ctx.lineTo(pw * 0.86, -ph * 0.48); ctx.lineTo(pw * 0.86, 0.4);
      ctx.stroke();

      const mTop = -ph * 2.02;
      ctx.strokeStyle = `rgba(54, 40, 26, ${0.90 * paintKeep})`;
      ctx.lineWidth = Math.max(0.85, 0.40 * pm);
      ctx.beginPath(); ctx.moveTo(0, -ph * 1.40); ctx.lineTo(0, mTop); ctx.stroke();
      ctx.fillStyle = `rgba(196, 154, 68, ${0.95 * paintKeep})`;
      ctx.beginPath(); ctx.arc(0, mTop - 0.4 * pm, 0.55 * pm, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, mTop + 0.3 * pm);
      ctx.bezierCurveTo(-pw * 0.28, mTop - ph * 0.10, -pw * 0.54, mTop + ph * 0.14, -pw * 0.88, mTop + ph * 0.04);
      ctx.lineTo(-pw * 0.72, mTop + ph * 0.16);
      ctx.lineTo(-pw * 0.90, mTop + ph * 0.30);
      ctx.bezierCurveTo(-pw * 0.54, mTop + ph * 0.36, -pw * 0.26, mTop + ph * 0.18, 0, mTop + ph * 0.28);
      ctx.closePath();
      ctx.fillStyle = isScots ? `rgba(31, 63, 99, ${0.92 * paintKeep})` : `rgba(163, 48, 31, ${0.92 * paintKeep})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(28, 22, 18, ${0.58 * paintKeep})`;
      ctx.lineWidth = Math.max(0.55, 0.18 * pm);
      ctx.stroke();
    } else if (isBell) {
      const bw = w * 1.06, bh = h * 1.24;
      ctx.strokeStyle = `rgba(68, 56, 42, ${0.44 * paintKeep})`;
      ctx.lineWidth = Math.max(0.65, 0.17 * pm);
      ctx.beginPath();
      ctx.moveTo(-bw * 0.82, -bh * 0.14); ctx.lineTo(-bw * 1.32, bh * 0.08);
      ctx.moveTo( bw * 0.82, -bh * 0.14); ctx.lineTo( bw * 1.28, bh * 0.06);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-bw * 0.92, 0);
      ctx.quadraticCurveTo(-bw * 0.44, -bh * 0.58, 0, -bh);
      ctx.quadraticCurveTo( bw * 0.44, -bh * 0.58, bw * 0.92, 0);
      ctx.quadraticCurveTo(0, bh * 0.10, -bw * 0.92, 0);
      ctx.closePath();
      ctx.fillStyle = `rgba(232, 210, 160, ${0.96 * paintKeep})`;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-bw * 0.92, 0); ctx.quadraticCurveTo(-bw * 0.44, -bh * 0.58, 0, -bh); ctx.lineTo(-bw * 0.06, bh * 0.05);
      ctx.closePath();
      ctx.fillStyle = `rgba(46, 38, 30, ${0.30 * paintKeep})`;
      ctx.fill();
      ctx.fillStyle = `rgba(30, 23, 18, ${0.78 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.20, bh * 0.03); ctx.quadraticCurveTo(0, -bh * 0.44, bw * 0.22, bh * 0.03);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = hatchCol;
      ctx.lineWidth = Math.max(0.6, 0.17 * pm);
      ctx.beginPath();
      ctx.moveTo(0, -bh); ctx.quadraticCurveTo(-bw * 0.22, -bh * 0.46, -bw * 0.48, bh * 0.02);
      ctx.moveTo(0, -bh); ctx.quadraticCurveTo( bw * 0.24, -bh * 0.46,  bw * 0.48, bh * 0.02);
      for (let hIdx = 1; hIdx <= 5; hIdx++) {
        const u = hIdx / 6;
        ctx.moveTo(-bw * (0.16 + u * 0.58), -bh * (0.10 + (1 - u) * 0.58));
        ctx.lineTo(-bw * (0.06 + u * 0.48), -bh * (0.03 + (1 - u) * 0.40));
      }
      ctx.stroke();

      ctx.strokeStyle = lineCol;
      ctx.lineWidth = Math.max(0.65, 0.26 * pm);
      ctx.beginPath();
      ctx.moveTo(-bw * 0.92, 0);
      ctx.quadraticCurveTo(-bw * 0.44, -bh * 0.58, 0, -bh);
      ctx.quadraticCurveTo( bw * 0.44, -bh * 0.58, bw * 0.92, 0);
      ctx.quadraticCurveTo(0, bh * 0.10, -bw * 0.92, 0);
      ctx.moveTo(0, -bh); ctx.lineTo(0, -bh * 1.14);
      ctx.stroke();
    } else {
      const flip = (style === 3) ? -1 : 1;
      const dX = 0.52 * w * flip;
      const dY = -0.34 * h;

      ctx.strokeStyle = `rgba(68, 56, 42, ${0.46 * paintKeep})`;
      ctx.lineWidth = Math.max(0.65, 0.17 * pm);
      ctx.beginPath();
      ctx.moveTo(-w * 0.88, -h * 0.14); ctx.lineTo(-w * 1.38, h * 0.10);
      ctx.moveTo( w * 0.88, -h * 0.14); ctx.lineTo( w * 1.38, h * 0.08);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.quadraticCurveTo(dX * 0.5, -h + dY * 0.5 + h * 0.08, dX, -h + dY);
      ctx.quadraticCurveTo(w * 0.55 * flip + dX, -h * 0.46 + dY, w * flip + dX, dY);
      ctx.lineTo(w * flip, 0);
      ctx.closePath();
      ctx.fillStyle = style === 3 ? `rgba(224, 200, 148, ${0.96 * paintKeep})` : `rgba(238, 214, 156, ${0.97 * paintKeep})`;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(-w * 0.48, -h * 0.48, 0, -h);
      ctx.quadraticCurveTo( w * 0.48, -h * 0.48, w, 0);
      ctx.closePath();
      ctx.fillStyle = `rgba(222, 204, 166, ${0.95 * paintKeep})`;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 0.48, -h * 0.48, 0, -h); ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = `rgba(42, 35, 28, ${0.34 * paintKeep})`;
      ctx.fill();

      ctx.fillStyle = `rgba(30, 23, 18, ${0.78 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-w * 0.24, 0); ctx.quadraticCurveTo(-w * 0.08, -h * 0.34, 0, -h * 0.60);
      ctx.quadraticCurveTo(w * 0.08, -h * 0.34, w * 0.24, 0); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = hatchCol;
      ctx.lineWidth = Math.max(0.6, 0.18 * pm);
      ctx.beginPath();
      ctx.moveTo(dX * 0.38, -h + dY * 0.38 + h * 0.07); ctx.lineTo(w * 0.72 * flip + dX * 0.38, dY * 0.38);
      ctx.moveTo(dX * 0.70, -h + dY * 0.70 + h * 0.05); ctx.lineTo(w * 0.84 * flip + dX * 0.70, dY * 0.70);
      for (let hIdx = 1; hIdx <= 5; hIdx++) {
        const u = hIdx / 6;
        ctx.moveTo(-w * (0.18 + u * 0.62), -h * (0.08 + (1 - u) * 0.56));
        ctx.lineTo(-w * (0.06 + u * 0.48), -h * (0.03 + (1 - u) * 0.36));
      }
      // Subtle grounding earth ticks along tent base skirt
      ctx.moveTo(-w * 1.12, 0.6); ctx.lineTo(-w * 0.68, 0.6);
      ctx.moveTo( w * 0.55, 0.6); ctx.lineTo( w * 1.14, 0.6);
      ctx.stroke();

      ctx.strokeStyle = lineCol;
      ctx.lineWidth = Math.max(0.65, 0.26 * pm);
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(-w * 0.48, -h * 0.48, 0, -h);
      ctx.quadraticCurveTo( w * 0.48, -h * 0.48, w, 0);
      ctx.moveTo(0, -h);
      ctx.quadraticCurveTo(dX * 0.5, -h + dY * 0.5 + h * 0.08, dX, -h + dY);
      ctx.lineTo(w * flip + dX, dY);
      ctx.lineTo(w * flip, 0);
      ctx.stroke();
    }

    // Callot hand-etched hearth fire & delicate curling quill-pen wood-smoke wisps (ZERO soft Gaussian airbrush!)
    if (t.smoke && paintKeep > 0.25) {
      const fx = w * 1.16, fy = h * 0.14;
      for (let st = 0; st < 7; st++) {
        const ang = (st / 7) * Math.PI * 2 + t.seed * 3.1;
        const sx = fx + Math.cos(ang) * 1.9 * pm;
        const sy = fy + Math.sin(ang) * 1.05 * pm;
        const r = (0.40 + ((st * 19) % 5) * 0.07) * pm;
        ctx.fillStyle = `rgba(${132 + (st % 3) * 16}, ${126 + (st % 3) * 14}, ${112 + (st % 3) * 12}, ${0.92 * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(sx - r, sy); ctx.lineTo(sx - r * 0.3, sy - r * 0.85);
        ctx.lineTo(sx + r * 0.85, sy - r * 0.45); ctx.lineTo(sx + r * 0.7, sy + r * 0.65);
        ctx.lineTo(sx - r * 0.5, sy + r * 0.72); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = `rgba(44, 36, 28, ${0.64 * paintKeep})`;
        ctx.lineWidth = Math.max(0.45, 0.14 * pm);
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(46, 32, 22, ${0.78 * paintKeep})`;
      ctx.lineWidth = Math.max(0.65, 0.22 * pm);
      ctx.beginPath();
      ctx.moveTo(fx - 1.1 * pm, fy + 0.3 * pm); ctx.lineTo(fx + 1.0 * pm, fy - 0.4 * pm);
      ctx.moveTo(fx - 0.9 * pm, fy - 0.3 * pm); ctx.lineTo(fx + 1.1 * pm, fy + 0.35 * pm);
      ctx.stroke();
      ctx.fillStyle = `rgba(216, 110, 38, ${0.84 * paintKeep})`;
      ctx.beginPath(); ctx.arc(fx - 0.22 * pm, fy - 0.10 * pm, 0.42 * pm, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(246, 178, 72, ${0.80 * paintKeep})`;
      ctx.beginPath(); ctx.arc(fx + 0.24 * pm, fy + 0.05 * pm, 0.28 * pm, 0, Math.PI * 2); ctx.fill();

      // Authentic Jacques Callot hand-etched curling quill smoke lines (crisp broken sepia-slate curls drifting WSW!)
      ctx.lineCap = "round";
      for (let s = 0; s < 4; s++) {
        const yOff = (s - 1.5) * 0.9 * pm;
        ctx.strokeStyle = `rgba(74, 70, 62, ${((0.34 - s * 0.055) * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.55, (0.28 - s * 0.03) * pm);
        ctx.beginPath();
        ctx.moveTo(fx - s * 0.3 * pm, fy - (0.6 + s * 0.3) * pm);
        ctx.bezierCurveTo(
          fx - w * (0.45 + s * 0.18), fy - h * (0.85 + s * 0.18) + yOff,
          fx - w * (1.25 + s * 0.28), fy - h * (0.55 + s * 0.22) - yOff * 0.7,
          fx - w * (2.35 + s * 0.42), fy - h * (1.35 + s * 0.20) + yOff * 0.4
        );
        ctx.stroke();
      }
      // Whisper-light coiled drypoint curl-back accents inside the rising plume
      ctx.strokeStyle = `rgba(88, 82, 72, ${(0.24 * paintKeep).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.45, 0.18 * pm);
      ctx.beginPath();
      ctx.moveTo(fx - w * 0.65, fy - h * 0.72);
      ctx.quadraticCurveTo(fx - w * 0.95, fy - h * 1.10, fx - w * 1.38, fy - h * 0.92);
      ctx.moveTo(fx - w * 1.45, fy - h * 0.96);
      ctx.quadraticCurveTo(fx - w * 1.85, fy - h * 1.38, fx - w * 2.28, fy - h * 1.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. ENGRAVED HOLLAR / ANTHONY ROLL 65-SHIP 16TH-CENTURY TUDOR FLEET
  // Distinct warm-sepia silhouettes (high-castle carracks, sleek pinnaces, oared lateen galleys, squat bluff hoys) + mobile scale boost!
  function drawHandShip(ctx, proj, sh, knowMix, isPortrait) {
    const [sx, sy] = proj.toXY(sh.e, sh.n);
    const sc = sh.scale * figScale(proj.pxPerM) * (isPortrait ? 1.38 : 1.0);
    const paintKeep = 1 - knowMix;
    const isKnow = knowMix > 0.5;

    ctx.save();
    ctx.translate(sx, sy);

    const isCarrack = sh.hullStyle === 0;
    const isPinnace = sh.hullStyle === 1;
    const isGalley  = sh.galley;
    const isHoy     = !isCarrack && !isPinnace && !isGalley;
    const hLen = (isGalley ? 11.4 : (isCarrack ? 10.2 : (isPinnace ? 8.3 : 6.9))) * sc;
    const hH   = (isGalley ? 1.65 : (isCarrack ? 4.05 : (isPinnace ? 2.75 : 2.95))) * sc;

    // Fine broken horizontal copperplate waterline reflection strokes (never a solid dark bar!)
    if (paintKeep > 0.05) {
      ctx.strokeStyle = `rgba(34, 58, 76, ${(0.24 * paintKeep).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.36, 0.46 * sc);
      ctx.beginPath();
      ctx.moveTo(-hLen * 0.94, hH * 0.86); ctx.lineTo(-hLen * 0.14, hH * 0.84);
      ctx.moveTo( hLen * 0.06, hH * 0.86); ctx.lineTo( hLen * 0.90, hH * 0.84);
      ctx.moveTo(-hLen * 0.62, hH * 1.24); ctx.lineTo( hLen * 0.44, hH * 1.22);
      ctx.moveTo(-hLen * 0.30, hH * 1.58); ctx.lineTo( hLen * 0.22, hH * 1.58);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "rgba(84, 76, 66, 0.26)";
      ctx.lineWidth = Math.max(0.32, 0.42 * sc);
      ctx.beginPath();
      ctx.moveTo(-hLen * 0.90, hH * 0.86); ctx.lineTo(hLen * 0.86, hH * 0.84);
      ctx.stroke();
    }

    // Genuine tide-swing diversity: varied headings & slight keel roll so 65 ships read like an anchored fleet, not a rubber stamp
    const swingFlip = ((Math.round(sh.e * 7 + sh.n * 3) % 3) === 0 && !isGalley) ? -sh.headingFlip : sh.headingFlip;
    ctx.scale(swingFlip, 1);
    ctx.rotate(sh.heel * 0.92 + (sh.yaw || 0) * 0.24);

    // Loose double-pass 2B graphite marine sketch in Know mode (harmonizes with pencilled armies & camps!)
    if (isKnow) {
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(80, 72, 62, 0.54)";
      ctx.lineWidth = Math.max(0.45, 0.58 * sc);
      ctx.beginPath();
      ctx.moveTo(-hLen * 1.02, -hH * (isCarrack ? 0.85 : 0.45));
      ctx.lineTo(-hLen * 0.66, hH * 0.78);
      ctx.lineTo(hLen * 0.80, hH * 0.74);
      ctx.lineTo(hLen * 1.04, -hH * (isCarrack ? 1.15 : 0.72));
      ctx.moveTo(-hLen * 0.88, -hH * 0.24); ctx.lineTo(hLen * 0.88, -hH * 0.30);
      ctx.stroke();
      const mastH = (isGalley ? 10.6 : (isCarrack ? 15.2 : (isPinnace ? 11.6 : 9.2))) * sc;
      ctx.strokeStyle = "rgba(80, 72, 62, 0.34)";
      ctx.lineWidth = Math.max(0.36, 0.48 * sc);
      ctx.beginPath();
      ctx.moveTo(-hLen * 0.92, hH * 0.92); ctx.quadraticCurveTo(0, hH * 1.14, hLen * 0.94, hH * 0.84);
      ctx.moveTo(-0.2 * sc, 0.4 * sc); ctx.lineTo(0.8 * sc, -mastH * 1.02);
      ctx.moveTo(0.5 * sc, 0.2 * sc); ctx.lineTo(-0.1 * sc, -mastH * 0.92);
      if (sh.masts >= 2) { ctx.moveTo(-3.9 * sc, 0); ctx.lineTo(-3.2 * sc, -mastH * 0.74); }
      if (sh.masts >= 3) { ctx.moveTo(4.0 * sc, -0.5 * sc); ctx.lineTo(4.5 * sc, -mastH * 0.62); }
      if (sh.sailState > 0) {
        const sw = (isCarrack ? 4.2 : 3.0) * sc;
        ctx.moveTo(-sw, -mastH * 0.80); ctx.lineTo(sw, -mastH * 0.76);
        ctx.quadraticCurveTo(sw * 1.25, -mastH * 0.42, sw * 0.65, -mastH * 0.24);
        ctx.lineTo(-sw * 0.95, -mastH * 0.28);
      } else {
        ctx.moveTo(-3.8 * sc, -mastH * 0.64); ctx.lineTo(4.2 * sc, -mastH * 0.72);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Distinct Engraved Tudor Hull Silhouettes
    ctx.beginPath();
    if (isGalley) {
      // Long low Mediterranean-style Tudor war galley with jutting beakhead ram & low stern awning
      ctx.moveTo(-hLen * 1.32, -hH * 0.14);
      ctx.lineTo(-hLen * 0.82, -hH * 0.34);
      ctx.lineTo(hLen * 0.62, -hH * 0.28);
      ctx.lineTo(hLen * 1.04, -hH * 0.95);
      ctx.lineTo(hLen * 0.84, hH * 0.78);
      ctx.lineTo(-hLen * 0.82, hH * 0.78);
      ctx.closePath();
    } else if (isCarrack) {
      // High-sided Tudor Great Carrack with overhanging projecting forecastle & towering tiered sterncastle
      ctx.moveTo(-hLen * 1.16, -hH * 0.96);
      ctx.lineTo(-hLen * 0.50, -hH * 0.92);
      ctx.lineTo(-hLen * 0.44, -hH * 0.24);
      ctx.lineTo(hLen * 0.32, -hH * 0.30);
      ctx.lineTo(hLen * 0.44, -hH * 1.28);
      ctx.lineTo(hLen * 1.06, -hH * 1.40);
      ctx.lineTo(hLen * 0.80, hH * 0.76);
      ctx.lineTo(-hLen * 0.78, hH * 0.76);
      ctx.closePath();
    } else if (isPinnace) {
      // Trim sleek 2-masted warship pinnace
      ctx.moveTo(-hLen * 1.06, -hH * 0.48);
      ctx.lineTo(-hLen * 0.34, -hH * 0.14);
      ctx.lineTo(hLen * 0.48, -hH * 0.22);
      ctx.lineTo(hLen * 0.98, -hH * 0.86);
      ctx.lineTo(hLen * 0.76, hH * 0.76);
      ctx.lineTo(-hLen * 0.76, hH * 0.76);
      ctx.closePath();
    } else {
      // Squat bluff-bowed rounded supply hoy riding deep in the water
      ctx.moveTo(-hLen * 0.96, -hH * 0.54);
      ctx.quadraticCurveTo(0, hH * 0.04, hLen * 0.56, -hH * 0.42);
      ctx.lineTo(hLen * 0.96, -hH * 0.76);
      ctx.quadraticCurveTo(hLen * 0.92, hH * 0.76, hLen * 0.62, hH * 0.78);
      ctx.lineTo(-hLen * 0.66, hH * 0.78);
      ctx.quadraticCurveTo(-hLen * 0.94, hH * 0.52, -hLen * 0.96, -hH * 0.54);
      ctx.closePath();
    }

    // Warm copperplate walnut/umber hull wash (lighter oak on supply hoys, deeper tarred timber on warships — NEVER flat black stamps!)
    const hullCol = isGalley
      ? `rgba(82, 56, 38, ${0.92 * paintKeep})`
      : (isCarrack
          ? `rgba(74, 52, 34, ${0.94 * paintKeep})`
          : (isPinnace ? `rgba(92, 68, 46, ${0.92 * paintKeep})` : `rgba(116, 90, 62, ${0.90 * paintKeep})`));
    ctx.fillStyle = hullCol;
    ctx.fill();

    // Sunlit pale-ochre gunwale wale & hull rib hatching
    ctx.strokeStyle = `rgba(228, 202, 148, ${0.56 * paintKeep})`;
    ctx.lineWidth = Math.max(0.45, 0.72 * sc);
    ctx.beginPath();
    ctx.moveTo(-hLen * 0.72, -hH * 0.06);
    ctx.quadraticCurveTo(0, hH * 0.14, hLen * 0.76, -hH * 0.24);
    ctx.stroke();

    // Crisp warm sepia-brown engraved hull outline (not heavy pitch black!)
    ctx.strokeStyle = "rgba(38, 29, 22, 0.88)";
    ctx.lineWidth = Math.max(0.44, 0.76 * sc);
    ctx.stroke();

    // Oared galley sweeps dipping neatly into the water
    if (isGalley) {
      ctx.strokeStyle = "rgba(44, 34, 24, 0.64)";
      ctx.lineWidth = Math.max(0.36, 0.46 * sc);
      for (let o = -4; o <= 3; o++) {
        ctx.beginPath();
        ctx.moveTo(o * 2.0 * sc, 0.7 * sc);
        ctx.lineTo(o * 2.0 * sc - 2.8 * sc, 3.0 * sc);
        ctx.stroke();
      }
    }

    const mastH = (isGalley ? 10.6 : (isCarrack ? 15.6 : (isPinnace ? 11.8 : 9.4))) * sc;
    ctx.strokeStyle = "rgba(36, 28, 21, 0.86)";
    ctx.lineWidth = Math.max(0.42, (sh.warship ? 0.82 : 0.66) * sc);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0.4 * sc, -mastH);
    if (sh.masts >= 2) {
      ctx.moveTo(-4.1 * sc, -0.3 * sc); ctx.lineTo(-3.6 * sc, -mastH * 0.74);
    }
    if (sh.masts >= 3) {
      ctx.moveTo(4.2 * sc, -0.9 * sc); ctx.lineTo(4.6 * sc, -mastH * 0.66);
      ctx.moveTo(-hLen * 1.02, -hH * 0.56); ctx.lineTo(-hLen * 1.02 - 4.0 * sc, -hH * 1.38);
    }
    ctx.stroke();

    // Crow's-nest fighting top on Great Carracks
    if (isCarrack) {
      ctx.fillStyle = "rgba(62, 46, 32, 0.90)";
      ctx.fillRect(-1.4 * sc, -mastH * 0.74, 3.4 * sc, 1.15 * sc);
    }

    // Hair-fine sepia standing rigging shrouds & backstays
    ctx.strokeStyle = "rgba(44, 36, 28, 0.34)";
    ctx.lineWidth = Math.max(0.30, 0.38 * sc);
    ctx.beginPath();
    ctx.moveTo(0.4 * sc, -mastH * 0.90); ctx.lineTo(-hLen * 0.82, -hH * 0.30);
    ctx.moveTo(0.4 * sc, -mastH * 0.90); ctx.lineTo( hLen * 0.78, -hH * 0.34);
    if (sh.masts >= 2) {
      ctx.moveTo(-3.6 * sc, -mastH * 0.70); ctx.lineTo(-hLen * 0.95, -hH * 0.45);
    }
    ctx.stroke();

    // Diverse sail states: furled on yard (0), brailed/half-set (1), billowing set square/lateen/gaff sail (2)
    if (sh.sailState === 0) {
      const yY = -mastH * 0.66;
      ctx.beginPath();
      ctx.moveTo(-4.4 * sc, yY + 1.1 * sc);
      ctx.quadraticCurveTo(0, yY + 2.5 * sc, 4.6 * sc, yY - 1.1 * sc);
      ctx.quadraticCurveTo(0.2 * sc, yY - 1.2 * sc, -4.4 * sc, yY + 1.1 * sc);
      ctx.closePath();
      ctx.fillStyle = `rgba(244, 235, 214, ${0.95 * paintKeep})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(38, 30, 22, 0.84)";
      ctx.lineWidth = Math.max(0.40, 0.64 * sc);
      ctx.stroke();
    } else if (isGalley) {
      // Sweeping diagonal triangular lateen sail
      ctx.beginPath();
      ctx.moveTo(-5.4 * sc, -mastH * 0.32);
      ctx.lineTo(5.6 * sc, -mastH * 1.02);
      ctx.quadraticCurveTo(2.6 * sc, -mastH * 0.24, -5.4 * sc, -mastH * 0.32);
      ctx.closePath();
      ctx.fillStyle = `rgba(248, 240, 218, ${0.96 * paintKeep})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(38, 30, 22, 0.82)";
      ctx.lineWidth = Math.max(0.40, 0.64 * sc);
      ctx.stroke();
    } else if (isHoy && sh.sailState === 1) {
      // Fore-and-aft gaff/staysail distinctive to supply hoys!
      ctx.beginPath();
      ctx.moveTo(0.3 * sc, -mastH * 0.84);
      ctx.lineTo(4.6 * sc, -mastH * 0.68);
      ctx.quadraticCurveTo(4.4 * sc, -mastH * 0.32, 3.8 * sc, -mastH * 0.16);
      ctx.lineTo(0.1 * sc, -mastH * 0.22);
      ctx.closePath();
      ctx.fillStyle = `rgba(244, 234, 210, ${0.94 * paintKeep})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(38, 30, 22, 0.80)";
      ctx.lineWidth = Math.max(0.38, 0.60 * sc);
      ctx.stroke();
    } else {
      // Billowing main course + optional Carrack topsail
      const sw = (isCarrack ? 4.3 : (isPinnace ? 3.5 : 3.0)) * sc;
      const drop = (sh.sailState === 2 ? 0.58 : 0.40) * mastH;
      const topY = -mastH * 0.72;
      ctx.beginPath();
      ctx.moveTo(-sw, topY);
      ctx.quadraticCurveTo(sw * 0.35, topY + drop * 0.14, sw, topY + 0.3 * sc);
      ctx.quadraticCurveTo(sw * 1.38, topY + drop * 0.52, sw * 0.76, topY + drop);
      ctx.quadraticCurveTo(-sw * 0.12, topY + drop * 1.04, -sw * 1.08, topY + drop * 0.92);
      ctx.quadraticCurveTo(-sw * 0.52, topY + drop * 0.48, -sw, topY);
      ctx.closePath();
      ctx.fillStyle = `rgba(250, 242, 222, ${0.96 * paintKeep})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(38, 30, 22, 0.82)";
      ctx.lineWidth = Math.max(0.40, 0.64 * sc);
      ctx.stroke();
      // Subtle wind-curve sail belly shadow hatch on left edge
      ctx.strokeStyle = `rgba(116, 102, 82, ${0.32 * paintKeep})`;
      ctx.lineWidth = Math.max(0.32, 0.42 * sc);
      ctx.beginPath();
      ctx.moveTo(-sw * 0.55, topY + drop * 0.16);
      ctx.quadraticCurveTo(-sw * 0.36, topY + drop * 0.52, -sw * 0.68, topY + drop * 0.84);
      ctx.stroke();

      // Secondary upper topsail on Great Carracks (instantly differentiates flagships from hoys!)
      if (isCarrack && sh.sailState === 2) {
        const tsw = 2.4 * sc, tTop = -mastH * 0.96, tDrop = 0.24 * mastH;
        ctx.beginPath();
        ctx.moveTo(-tsw, tTop); ctx.lineTo(tsw, tTop + 0.2 * sc);
        ctx.quadraticCurveTo(tsw * 1.25, tTop + tDrop * 0.55, tsw * 0.75, tTop + tDrop);
        ctx.lineTo(-tsw * 0.95, tTop + tDrop * 0.94); ctx.closePath();
        ctx.fillStyle = `rgba(250, 243, 224, ${0.94 * paintKeep})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(38, 30, 22, 0.78)";
        ctx.lineWidth = Math.max(0.35, 0.56 * sc);
        ctx.stroke();
      }
    }

    // Crimson St George masthead streamer on the 35 warships — ALWAYS streaming WEST (-X world) in the sea breeze!
    if (sh.warship && paintKeep > 0.15) {
      const pLen = (isCarrack ? 7.4 : 5.6) * sc;
      ctx.strokeStyle = `rgba(163, 48, 31, ${0.90 * paintKeep})`;
      ctx.lineWidth = Math.max(0.58, (isCarrack ? 0.96 : 0.80) * sc);
      ctx.beginPath();
      ctx.moveTo(0.4 * sc, -mastH);
      ctx.quadraticCurveTo(-pLen * 0.44 * swingFlip, -mastH - 1.0 * sc, -pLen * swingFlip, -mastH + 0.6 * sc);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 10. REMBRANDT / CALLOT DRYPOINT CLOSE-UP GROUND (leaves 82%+ luminous laid rag paper!)
  // ZERO ruled parallel notebook furrows! ZERO stamped v/w grass! ZERO phantom tracks!
  function drawCloseUpGround(ctx, proj, W, H, knowMix) {
    if (proj.spanE > 1550) return;
    const zoomAlpha = Math.max(0, Math.min(1, (1550 - proj.spanE) / 680));
    const paintKeep = 1 - knowMix;
    const pxM = proj.pxPerM;

    ctx.save();
    ctx.globalAlpha = zoomAlpha;
    ctx.lineCap = "round";

    // 1. Sparse organic curved drypoint earth-hummock contours (authentic 16th-century etching ground accents!)
    for (const hm of CLOSEUP_GROUND.hummocks) {
      const [cx, cy] = proj.toXY(hm.ce, hm.cn);
      if (cx < -120 || cx > W + 120 || cy < -120 || cy > H + 120) continue;
      const cosA = Math.cos(hm.ang), sinA = Math.sin(hm.ang);
      const nx = -sinA, ny = cosA;
      for (const st of hm.strokes) {
        const halfL = st.sLen * 0.5 * pxM;
        const ox = cx + nx * st.offPerp * pxM;
        const oy = cy + ny * st.offPerp * pxM;
        const x0 = ox - cosA * halfL, y0 = oy - sinA * halfL;
        const x1 = ox + cosA * halfL, y1 = oy + sinA * halfL;
        const mx = ox + nx * st.bow * pxM, my = oy + ny * st.bow * pxM;
        ctx.strokeStyle = knowMix > 0.5
          ? `rgba(74, 66, 56, ${(st.a * 0.85).toFixed(3)})`
          : `rgba(104, 86, 58, ${(st.a * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.48, 0.16 * pxM);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(mx, my, x1, y1);
        ctx.stroke();
      }
    }

    // 2. Subtle trampled drypoint earth scuffs strictly along the Scottish muster edge between tents & ranks
    if (paintKeep > 0.12) {
      for (const scf of CLOSEUP_GROUND.campScuffs) {
        const [x, y] = proj.toXY(scf.e, scf.n);
        if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
        const dx = Math.cos(scf.ang) * scf.len * pxM;
        const dy = Math.sin(scf.ang) * scf.len * pxM;
        ctx.strokeStyle = `rgba(98, 80, 52, ${(scf.alpha * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.45, 0.17 * pxM);
        ctx.beginPath();
        ctx.moveTo(x - dx * 0.5, y - dy * 0.5);
        ctx.lineTo(x + dx * 0.5, y + dy * 0.5);
        ctx.stroke();
      }
    }

    // 3. Crescent horse hoof-divots & churned damp earth scratches strictly UNDER Lord Grey's 3 tight cavalry squadrons
    if (paintKeep > 0.12) {
      for (const hs of CLOSEUP_GROUND.hoofScratches) {
        const [x, y] = proj.toXY(hs.e, hs.n);
        if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
        if (hs.isDivot) {
          const r = Math.max(1.1, 0.46 * pxM);
          ctx.strokeStyle = `rgba(68, 52, 34, ${(hs.alpha * 1.12 * paintKeep).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.60, 0.24 * pxM);
          ctx.beginPath();
          ctx.arc(x, y, r, hs.ang - 1.1, hs.ang + 1.1);
          ctx.stroke();
        } else {
          const dx = Math.cos(hs.ang) * hs.len * pxM;
          const dy = Math.sin(hs.ang) * hs.len * pxM;
          ctx.strokeStyle = `rgba(92, 72, 46, ${(hs.alpha * paintKeep).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.52, 0.22 * pxM);
          ctx.beginPath();
          ctx.moveTo(x - dx * 0.5, y - dy * 0.5);
          ctx.quadraticCurveTo(x, y - 0.26 * pxM, x + dx * 0.5, y + dy * 0.5);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  // 11. FAR-LOD SOFT FEATHERED WET-EDGE ARMY UNDER-WASHES & DRAMATIC 7 AM WSW DAWN SHADOWS
  function drawFarArmyMasses(ctx, proj, W, H, knowMix, isClose) {
    if (isClose || knowMix > 0.85) return;
    const paintKeep = 1 - knowMix;
    const pxM = proj.pxPerM;

    ctx.save();
    for (const sh of ARMY_FOOTPRINTS) {
      const [cx, cy] = proj.toXY(sh.cx, sh.cy);
      let rx = 0, ry = 0;
      for (const [e, n] of sh.pts) {
        const [px, py] = proj.toXY(e, n);
        rx = Math.max(rx, Math.abs(px - cx));
        ry = Math.max(ry, Math.abs(py - cy));
      }
      rx = Math.max(3, rx * 0.78);
      ry = Math.max(3, ry * 0.74);
      const rMax = Math.max(rx, ry);

      // Long unmistakable 7 am Prussian-indigo WSW dawn shadow sweep matching every close-up soldier & tent!
      const shOffX = -2.85 * 30 * pxM;
      const shOffY =  0.64 * 30 * pxM;
      const shBoost = sh.isScots ? 1.08 : 1.22;
      ctx.save();
      ctx.translate(cx + shOffX, cy + shOffY);
      ctx.scale(rx / rMax, ry / rMax);
      const sGrad = ctx.createRadialGradient(0, 0, rMax * 0.12, 0, 0, rMax * 1.32);
      sGrad.addColorStop(0.0, `rgba(20, 40, 72, ${(Math.min(0.42, 0.34 * shBoost) * paintKeep).toFixed(4)})`);
      sGrad.addColorStop(0.60, `rgba(24, 46, 80, ${(Math.min(0.26, 0.20 * shBoost) * paintKeep).toFixed(4)})`);
      sGrad.addColorStop(1.0, "rgba(24, 46, 80, 0)");
      ctx.fillStyle = sGrad;
      ctx.beginPath(); ctx.arc(0, 0, rMax * 1.32, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Grounding watercolour wash tucked under each division (gives both armies rich martial gravity)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(rx / rMax, ry / rMax);
      const rgb = sh.isScots ? "20, 44, 76" : "124, 30, 18";
      const massPeak = sh.isScots ? 0.28 : 0.36;
      const wGrad = ctx.createRadialGradient(0, 0, rMax * 0.10, 0, 0, rMax * 0.98);
      wGrad.addColorStop(0.0, `rgba(${rgb}, ${(massPeak * paintKeep).toFixed(4)})`);
      wGrad.addColorStop(0.68, `rgba(${rgb}, ${(massPeak * 0.58 * paintKeep).toFixed(4)})`);
      wGrad.addColorStop(1.0, `rgba(${rgb}, 0)`);
      ctx.fillStyle = wGrad;
      ctx.beginPath(); ctx.arc(0, 0, rMax * 0.98, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 12. ARCHITECTURAL 2B GRAPHITE SKETCHBOOK OVERLAY IN "HOW DO WE KNOW?" MODE
  //     Polygonal military battle-blocks matching overview footprints 100% (ZERO lint-balls!)
  //     + organic multi-tent 2B graphite barley ridges matching CAMPS.scTents (ZERO 4x8 igloo grid!)
  function drawKnowArmyFootprints(ctx, proj, W, H, knowMix, sc) {
    if (knowMix < 0.14) return;
    const ka = Math.max(0, Math.min(1, (knowMix - 0.14) / 0.70));

    // Helper: freehand 2B graphite diagonal rank hatching clipped cleanly to a polygonal formation footprint
    function drawBlockRankHatch(spts, rotRad, rng, stepPx, alphaBase) {
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const p of spts) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
      const diag = Math.hypot(maxX - minX, maxY - minY) * 0.65;
      const ang = -0.68 + (rotRad || 0) * 0.4;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const nx = -sinA, ny = cosA;

      ctx.save();
      ctx.beginPath();
      spts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.closePath();
      ctx.clip();

      // Subtle translucent warm graphite tone inside the drafted block
      ctx.fillStyle = `rgba(92, 82, 70, ${(0.075 * ka).toFixed(3)})`;
      ctx.fill();

      ctx.lineCap = "round";
      for (let d = -diag; d <= diag; d += stepPx) {
        const wob = (rng() - 0.5) * 1.4 * sc;
        const bx = cx + nx * (d + wob), by = cy + ny * (d + wob);
        const hL = diag * (0.76 + rng() * 0.34);
        ctx.strokeStyle = `rgba(74, 66, 56, ${((alphaBase + rng() * 0.14) * ka).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.36, (0.44 + rng() * 0.24) * sc);
        ctx.beginPath();
        ctx.moveTo(bx - cosA * hL, by - sinA * hL);
        ctx.quadraticCurveTo(bx + nx * (rng() - 0.5) * 1.2 * sc, by + ny * (rng() - 0.5) * 1.2 * sc, bx + cosA * hL, by + sinA * hL);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    for (let si = 0; si < ARMY_FOOTPRINTS.length; si++) {
      const sh = ARMY_FOOTPRINTS[si];
      const spts = sh.pts.map(([e, n]) => proj.toXY(e, n));
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const p of spts) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      if (maxX < -20 || minX > W + 20 || maxY < -20 || minY > H + 20) continue;

      const rng = S.mulberry32(9900 + si * 37);
      const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
      const rx = Math.max(6, (maxX - minX) * 0.48);
      const ry = Math.max(6, (maxY - minY) * 0.48);
      const col = "76, 68, 58";

      // 1. Crisp architectural 2B graphite rank hatching matching EXACT division polygon (ZERO round lint-balls!)
      drawBlockRankHatch(spts, sh.rot || 0, rng, Math.max(2.6, 3.4 * sc), 0.16);

      // 2. Open-cornered double-pass 2B graphite perimeter along the real drafted military rectangle (4 separate hand sides!)
      //    pts has 16 vertices (4 per edge); drawing each side independently creates subtle organic hand-drafted overshoots & lifts!
      for (let edge = 0; edge < 4; edge++) {
        const i0 = edge * 4;
        const sidePts = [];
        for (let k = 0; k <= 4; k++) sidePts.push(spts[(i0 + k) % spts.length]);
        drawGraphitePath(ctx, sidePts, { width: Math.max(0.56, 0.72 * sc), alpha: 0.52 * ka, seed: 4200 + si * 31 + edge * 7 });
      }

      // 3. Delicate architectural pike/lance & heraldic banner shorthand inside each drafted block
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(${col}, ${(0.48 * ka).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.38, 0.48 * sc);
      const nTicks = Math.max(4, Math.min(18, Math.round((rx * ry) / (46 * sc * sc))));
      ctx.beginPath();
      for (let t = 0; t < nTicks; t++) {
        const tx = cx + (rng() - 0.5) * rx * 1.25;
        const ty = cy + (rng() - 0.5) * ry * 1.15;
        if (sh.isCav) {
          ctx.moveTo(tx - 1.5 * sc, ty + 0.4 * sc);
          ctx.quadraticCurveTo(tx, ty - 1.1 * sc, tx + 1.6 * sc, ty + 0.4 * sc);
          ctx.moveTo(tx + 0.2 * sc, ty - 0.4 * sc);
          ctx.lineTo(tx - 2.0 * sc, ty - 5.0 * sc);
        } else {
          const lean = (sh.isScots ? 1.0 : -1.0) * sc + (rng() - 0.5) * 0.6 * sc;
          ctx.moveTo(tx, ty + 0.8 * sc);
          ctx.lineTo(tx + lean, ty - (4.4 + rng() * 2.2) * sc);
        }
      }
      ctx.stroke();

      if (rx > 7 * sc || ry > 7 * sc) {
        const bx = cx, by = cy - ry * 0.14;
        ctx.strokeStyle = `rgba(${col}, ${(0.68 * ka).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.54, 0.68 * sc);
        ctx.beginPath();
        ctx.moveTo(bx, by + 2.6 * sc); ctx.lineTo(bx + 0.2 * sc, by - 11.0 * sc);
        ctx.quadraticCurveTo(bx - 4.4 * sc, by - 11.8 * sc, bx - 8.2 * sc, by - 9.2 * sc);
        ctx.lineTo(bx - 5.6 * sc, by - 7.1 * sc);
        ctx.lineTo(bx - 8.4 * sc, by - 5.0 * sc);
        ctx.quadraticCurveTo(bx - 4.0 * sc, by - 6.0 * sc, bx + 0.1 * sc, by - 5.4 * sc);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Organic freehand 2B graphite Scottish four-ridge tent clusters directly from CAMPS.scTents (ZERO rigid 4x8 igloo grid!)
    {
      ctx.save();
      ctx.lineCap = "round";
      const rngS = S.mulberry32(71547);
      // Soft broken graphite ridge-crest guidelines underlying each of the 4 curved barley rows
      const ridgeEasts = [331835, 332005, 332175, 332345];
      ridgeEasts.forEach((baseE, rIdx) => {
        const rPts = [];
        for (let n = 671560; n <= 672620; n += 120) {
          const bow = Math.sin((n - 671560) * 0.0040 + rIdx * 0.55) * 44 + (n - 672100) * 0.068;
          rPts.push(proj.toXY(baseE + bow, n));
        }
        drawGraphitePath(ctx, rPts, { width: Math.max(0.40, 0.52 * sc), alpha: 0.20 * ka, seed: 7300 + rIdx * 19 });
      });

      // Draw organic clustered pitched ridge tents matching the real curved barley camp
      for (let ti = 0; ti < CAMPS.scTents.length; ti++) {
        if (ti % 2 === 1) continue; // Every 2nd tent keeps Know mode airy yet densely organic (~75 varied tents!)
        const t = CAMPS.scTents[ti];
        const [tx, ty] = proj.toXY(t.e, t.n);
        if (tx < -20 || tx > W + 20 || ty < -20 || ty > H + 20) continue;
        const tw = (2.6 + (t.seed * 1.8)) * sc;
        const th = (2.2 + (t.seed * 1.5)) * sc;
        const rOff = ((t.style || 0) % 2 === 0 ? 0.42 : -0.32) * tw;
        ctx.strokeStyle = `rgba(76, 68, 58, ${((0.42 + rngS() * 0.24) * ka).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.38, 0.50 * sc);
        ctx.beginPath();
        ctx.moveTo(tx - tw, ty + 0.6 * sc);
        ctx.lineTo(tx - tw * 0.2, ty - th);
        ctx.lineTo(tx + tw * 0.85, ty + 0.5 * sc);
        ctx.moveTo(tx - tw * 0.2, ty - th);
        ctx.lineTo(tx - tw * 0.2 + rOff, ty - th * 1.18);
        ctx.lineTo(tx + tw * 0.92 + rOff * 0.5, ty + 0.3 * sc);
        // Quick graphite shade tick on western face
        ctx.moveTo(tx - tw * 0.56, ty - th * 0.22);
        ctx.lineTo(tx - tw * 0.14, ty + 0.45 * sc);
        ctx.stroke();
      }

      // Somerset's Prestonpans coastal camp sketched directly from CAMPS.enTents in matching organic 2B graphite!
      for (let ti = 0; ti < CAMPS.enTents.length; ti++) {
        if (ti % 2 === 1) continue;
        const t = CAMPS.enTents[ti];
        const [tx, ty] = proj.toXY(t.e, t.n);
        if (tx < -20 || tx > W + 20 || ty < -20 || ty > H + 20) continue;
        const tw = (3.0 + t.seed * 1.7) * sc;
        const th = (2.5 + t.seed * 1.5) * sc;
        ctx.strokeStyle = `rgba(76, 68, 58, ${((0.46 + rngS() * 0.22) * ka).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.40, 0.52 * sc);
        ctx.beginPath();
        if (t.pavilion) {
          ctx.moveTo(tx - tw, ty + 0.5 * sc); ctx.lineTo(tx, ty - th * 1.25); ctx.lineTo(tx + tw, ty + 0.5 * sc);
          ctx.moveTo(tx, ty - th * 1.25); ctx.lineTo(tx, ty - th * 1.65); ctx.lineTo(tx - tw * 0.65, ty - th * 1.50);
        } else {
          ctx.moveTo(tx - tw, ty + 0.6 * sc); ctx.lineTo(tx - tw * 0.2, ty - th); ctx.lineTo(tx + tw * 0.85, ty + 0.5 * sc);
          ctx.moveTo(tx - tw * 0.2, ty - th); ctx.lineTo(tx + tw * 0.28, ty - th * 1.18); ctx.lineTo(tx + tw * 1.05, ty + 0.3 * sc);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Open hand-sketched graphite anchorage brackets curving loosely past the seaward & western flanks of the 65-ship fleet
    const seaArcWorld = [
      [334920, 673880],
      [335340, 674320],
      [336180, 674560],
      [337280, 674600],
      [338420, 674540],
    ];
    const seaArcPts = S.smoothPolyline(seaArcWorld, 5).map(([e, n]) => proj.toXY(e, n));
    drawGraphitePath(ctx, seaArcPts, { width: Math.max(0.72, 0.88 * sc), alpha: 0.42 * ka, seed: 7771 });

    ctx.restore();
  }

  // ════════════════════════════════════════════════════════════════════
  // LAYER 2: GROUND INK CANVAS (ABOVE WebGL2 terrain, BELOW WebGL2 figures!)
  // ════════════════════════════════════════════════════════════════════
  function drawGroundInk(ctx, proj, W, H, state, opts) {
    ctx.clearRect(0, 0, W, H);
    const knowMix = opts.knowMix || 0;
    const paintKeep = 1 - knowMix;
    const isPortrait = opts.isPortrait;
    const isClose = proj.spanE < 1200;
    const sc = figScale(proj.pxPerM);
    const pl = S.getPlateRect(W, H);

    ctx.save();
    // CRISP COPPERPLATE PLATE CLIP — ZERO milky bottom gradient fog, ZERO bleed into rag-paper folio margins!
    ctx.beginPath();
    ctx.rect(pl.left, pl.top, pl.right - pl.left, pl.bottom - pl.top);
    ctx.clip();

    // 1. OPEN-ESTUARY VARIABLE-NIB IRON-GALL COASTLINE + BROKEN HORIZONTAL HOLLAR SEA TIDE-TICKS (ZERO concentric offset ribbons!)
    {
      const cWidth = Math.max(1.05, (knowMix > 0.5 ? 1.48 : 1.66) * sc);
      const cAlpha = knowMix > 0.5 ? 0.94 : 0.88;
      for (const seg of [S.COAST_WEST, S.COAST_EAST]) {
        const cPts = seg.map(([e, n]) => proj.toXY(e, n));
        strokeHandLine(ctx, cPts, { width: cWidth, color: "#1C1916", alpha: cAlpha, breaks: 0, seed: 11, nib: true });
      }
      // Subtle short broken horizontal copperplate coastal hatching gathered just seaward of the shore (authentic 16th-c Hollar/Speed sea shading!)
      if (!isClose) {
        const sRng = S.mulberry32(1547303);
        ctx.save();
        ctx.strokeStyle = knowMix > 0.5 ? "rgba(44, 38, 32, 0.30)" : "rgba(32, 56, 72, 0.24)";
        ctx.lineCap = "round";
        for (let row = 0; row < 5; row++) {
          const offN = 26 + row * 40 + row * row * 8;
          ctx.lineWidth = Math.max(0.32, (0.52 - row * 0.06) * sc);
          let e = 330900;
          while (e < 339900) {
            const segW = (110 + sRng() * 210) * (1.0 - row * 0.07);
            const gapW = 80 + sRng() * (140 + row * 85);
            if (e + segW > 334430 && e < 334720) { e += segW + gapW; continue; }
            if (sRng() < (0.82 - row * 0.11)) {
              const eMid = e + segW * 0.5;
              const nShore = S.coastNorthAt(eMid) + offN + (sRng() - 0.5) * 14;
              const [x0, y0] = proj.toXY(e, nShore);
              const [x1, y1] = proj.toXY(e + segW, nShore);
              if (y0 > pl.top + 8 && y0 < pl.bottom - 8) {
                ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
              }
            }
            e += segW + gapW;
          }
        }
        ctx.restore();
      }
    }

    // 2. DELICATE ENGRAVED EAST LOTHIAN RUNRIG STRIP-FIELD FURROWS (spotless around Know-mode guessing sanctuary!)
    if (!isClose) {
      ctx.save();
      if (!isPortrait && knowMix > 0.35) {
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.rect(632, 336, 480, 256);
        ctx.clip("evenodd");
      }
      for (let i = 0; i < FIELD_STRIPS.length; i++) {
        const fs = FIELD_STRIPS[i];
        const spts = fs.pts.map(([e, n]) => proj.toXY(e, n));
        if (knowMix > 0.5) {
          drawGraphitePath(ctx, spts, { width: Math.max(0.34, 0.40 * sc), alpha: 0.11, seed: 500 + i });
        } else {
          strokeHandLine(ctx, spts, {
            width: Math.max(0.36, (fs.isEdge ? fs.weight * 1.24 : fs.weight * 1.02) * sc),
            color: fs.isEdge ? "#5E4A2E" : "#786240",
            alpha: fs.isEdge ? 0.30 : 0.21,
            breaks: 0.24,
            seed: 500 + i,
          });
        }
      }
      ctx.restore();
    }

    // 3. ORGANIC MEANDERING 1547 LOTHIAN BROKEN-VERGE CART TRACKS (hand-drawn broken ruts — ZERO uniform Illustrator tubes!)
    if (!isClose) {
      ctx.save();
      if (!isPortrait && knowMix > 0.35) {
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.rect(632, 336, 480, 256);
        ctx.clip("evenodd");
      }
      for (let ri = 0; ri < S.ROADS_SMOOTH.length; ri++) {
        const pts = S.ROADS_SMOOTH[ri];
        const spts = pts.map(([e, n]) => proj.toXY(e, n));
        if (knowMix < 0.5) {
          strokeHandLine(ctx, spts, { width: Math.max(1.5, 2.4 * sc), color: "#BA9C68", alpha: 0.24 * paintKeep, breaks: 0.12, seed: 790 + ri * 11 });
          const vergeL = [], vergeR = [];
          const halfOff = Math.max(0.95, 1.45 * sc);
          for (let i = 0; i < spts.length; i++) {
            const prev = spts[Math.max(0, i - 1)], next = spts[Math.min(spts.length - 1, i + 1)];
            const dx = next[0] - prev[0], dy = next[1] - prev[1];
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len;
            const wob = Math.sin(i * 1.7 + ri) * 0.22 * sc;
            vergeL.push([spts[i][0] + nx * (halfOff + wob), spts[i][1] + ny * (halfOff + wob)]);
            vergeR.push([spts[i][0] - nx * (halfOff - wob), spts[i][1] - ny * (halfOff - wob)]);
          }
          strokeHandLine(ctx, vergeL, { width: Math.max(0.38, 0.52 * sc), color: "#68543A", alpha: 0.40 * paintKeep, breaks: 0.34, seed: 801 + ri * 7 });
          strokeHandLine(ctx, vergeR, { width: Math.max(0.38, 0.52 * sc), color: "#68543A", alpha: 0.34 * paintKeep, breaks: 0.38, seed: 819 + ri * 7 });
        } else {
          drawGraphitePath(ctx, spts, { width: Math.max(0.46, 0.58 * sc), alpha: 0.30, seed: 860 + ri * 17 });
        }
      }
      ctx.restore();
    }

    // 4. CALLIGRAPHIC RIVER ESK BANKS + ENGRAVED CURRENT HATCHES (natural asymmetric estuary — ZERO wide symmetrical trumpet!)
    {
      const rng = S.mulberry32(31415);
      const pts = S.ESK_SMOOTH;
      const leftBank = [], rightBank = [], midFlow = [], midFlow2 = [];
      const cutIdx = Math.max(4, pts.length - 4);
      for (let i = 0; i <= cutIdx; i++) {
        const p = pts[i];
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const dx = next[0] - prev[0], dy = next[1] - prev[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const t = i / (pts.length - 1);
        const wobble = (rng() - 0.5) * 7.5;
        const dBridge = Math.hypot(p[0] - 333994, p[1] - 672471);
        const bridgePinch = Math.exp(-(dBridge * dBridge) / (140 * 140));
        const dShoal = Math.hypot(p[0] - 334250, p[1] - 672100);
        const shoalWiden = Math.exp(-(dShoal * dShoal) / (260 * 260));
        let halfW = 10 + Math.pow(t, 1.1) * 20 + wobble - bridgePinch * 9.0 + shoalWiden * 9.5;
        if (t > 0.72) {
          const ft = (t - 0.72) / 0.28;
          halfW += Math.pow(ft, 1.8) * 18;
        }
        leftBank.push(proj.toXY(p[0] + nx * halfW, p[1] + ny * halfW));
        rightBank.push(proj.toXY(p[0] - nx * halfW, p[1] - ny * halfW));
        midFlow.push(proj.toXY(p[0] + nx * halfW * 0.34 + (rng() - 0.5) * 5, p[1]));
        midFlow2.push(proj.toXY(p[0] - nx * halfW * 0.30 + (rng() - 0.5) * 5, p[1]));
      }
      const pEnd = pts[cutIdx];
      const pPrev = pts[cutIdx - 1];
      const tdx = pEnd[0] - pPrev[0], tdy = pEnd[1] - pPrev[1];
      const tlen = Math.hypot(tdx, tdy) || 1;
      const tx = tdx / tlen, ty = tdy / tlen;
      const wStartEN = proj.toEN(leftBank[leftBank.length - 1][0], leftBank[leftBank.length - 1][1]);
      const eStartEN = proj.toEN(rightBank[rightBank.length - 1][0], rightBank[rightBank.length - 1][1]);
      const wEndEN = [334475, S.coastNorthAt(334475)];
      const eEndEN = [334668, S.coastNorthAt(334668)];
      // Asymmetric natural tidal sand-spit on west bank & sharper headland cut on east bank
      const wC1 = [wStartEN[0] + tx * 88, wStartEN[1] + ty * 88];
      const wC2 = [wEndEN[0] + 44, wEndEN[1] - 24];
      const eC1 = [eStartEN[0] + tx * 92, eStartEN[1] + ty * 92];
      const eC2 = [eEndEN[0] - 28, eEndEN[1] - 18];
      for (let s = 1; s <= 7; s++) {
        const u = s / 7, om = 1 - u;
        const wE = om*om*om*wStartEN[0] + 3*om*om*u*wC1[0] + 3*om*u*u*wC2[0] + u*u*u*wEndEN[0];
        const wN = om*om*om*wStartEN[1] + 3*om*om*u*wC1[1] + 3*om*u*u*wC2[1] + u*u*u*wEndEN[1];
        const eE = om*om*om*eStartEN[0] + 3*om*om*u*eC1[0] + 3*om*u*u*eC2[0] + u*u*u*eEndEN[0];
        const eN = om*om*om*eStartEN[1] + 3*om*om*u*eC1[1] + 3*om*u*u*eC2[1] + u*u*u*eEndEN[1];
        leftBank.push(proj.toXY(wE, wN));
        rightBank.push(proj.toXY(eE, eN));
      }

      strokeHandLine(ctx, leftBank,  { width: Math.max(0.88, (knowMix > 0.5 ? 1.38 : 1.24) * sc), color: "#1C1916", alpha: knowMix > 0.5 ? 0.94 : 0.80, breaks: 0, seed: 31, nib: true });
      strokeHandLine(ctx, rightBank, { width: Math.max(0.72, (knowMix > 0.5 ? 1.12 : 0.92) * sc), color: "#1C1916", alpha: knowMix > 0.5 ? 0.88 : 0.66, breaks: 0, seed: 37, nib: true });
      strokeHandLine(ctx, midFlow,   { width: Math.max(0.38, 0.54 * sc), color: knowMix > 0.5 ? "#2B2520" : "#264652", alpha: knowMix > 0.5 ? 0.30 : 0.32, breaks: 0.38, seed: 41 });
      strokeHandLine(ctx, midFlow2,  { width: Math.max(0.34, 0.44 * sc), color: knowMix > 0.5 ? "#2B2520" : "#264652", alpha: knowMix > 0.5 ? 0.22 : 0.24, breaks: 0.48, seed: 47 });

      if (!isClose && paintKeep > 0.15) {
        ctx.save();
        ctx.strokeStyle = `rgba(38, 46, 30, ${(0.44 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.40, 0.54 * sc);
        for (let i = 10; i < cutIdx - 6; i += 4) {
          const bk = (i % 8 === 2) ? leftBank[i] : rightBank[i];
          if (!bk || bk[0] < -20 || bk[0] > W + 20 || bk[1] < -20 || bk[1] > H + 20) continue;
          const side = (i % 8 === 2) ? -1 : 1;
          for (let k = 0; k < 3; k++) {
            const ox = bk[0] + side * (1.2 + k * 0.9) * sc;
            const oy = bk[1] + (k - 1) * 1.4 * sc;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox + side * 1.2 * sc, oy - (2.4 + (k % 2) * 1.2) * sc);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Subtle estuarine horizontal tide ripples where Esk meets the Firth (replaces splayed fan whiskers!)
      if (!isClose) {
        const [mx, my] = proj.toXY(334572, 673238);
        ctx.save();
        ctx.strokeStyle = knowMix > 0.5
          ? "rgba(28, 25, 22, 0.26)"
          : `rgba(28, 48, 70, ${0.24 * paintKeep})`;
        ctx.lineWidth = Math.max(0.40, 0.52 * sc);
        ctx.lineCap = "round";
        for (let f = 0; f < 4; f++) {
          const wR = (9 + f * 4.5) * sc;
          const ry = my - f * 4.4 * sc;
          const rx = mx + (f - 1.2) * 2.2 * sc;
          ctx.beginPath();
          ctx.moveTo(rx - wR * 0.5, ry);
          ctx.lineTo(rx + wR * 0.5, ry);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 5. CRISP WILLIAM ROY COPPERPLATE ESCARPMENT HACHURES (BOLD SOLID IRON-GALL INK IN KNOW MODE -> "hills are real"!)
    {
      ctx.save();
      const doSoftKnowClear = (!isPortrait && knowMix > 0.35);
      const hRGB = knowMix > 0.5 ? "28, 25, 22" : "52, 40, 28";
      for (let i = 0; i < HILL_HACHURES.length; i++) {
        const st = HILL_HACHURES[i];
        const spts = st.pts.map(([e, n]) => proj.toXY(e, n));
        const p0 = spts[0];
        if (p0[0] < -40 || p0[0] > W + 40 || p0[1] < -40 || p0[1] > H + 40) continue;
        let knowFade = 1.0;
        if (doSoftKnowClear) {
          const dx = Math.max(652 - p0[0], 0, p0[0] - 1102);
          const dy = Math.max(354 - p0[1], 0, p0[1] - 588);
          const dist = Math.hypot(dx, dy);
          knowFade = Math.min(1.0, Math.max(0.0, (dist - 6) / 38));
          if (knowFade < 0.04) continue;
        }
        const wMax = Math.max(0.36, st.weight * (knowMix > 0.5 ? 1.18 : 1.02) * sc);
        const leftSide = [], rightSide = [];
        for (let k = 0; k < spts.length; k++) {
          const prev = spts[Math.max(0, k - 1)];
          const next = spts[Math.min(spts.length - 1, k + 1)];
          const dx = next[0] - prev[0], dy = next[1] - prev[1];
          const l = Math.hypot(dx, dy) || 1;
          const nx = -dy / l, ny = dx / l;
          const t = k / (spts.length - 1);
          const env = Math.sin(t * Math.PI) * (1.14 - t * 0.58);
          const hw = wMax * 0.5 * Math.max(0.06, env);
          leftSide.push([spts[k][0] + nx * hw, spts[k][1] + ny * hw]);
          rightSide.push([spts[k][0] - nx * hw, spts[k][1] - ny * hw]);
        }
        const hAlpha = knowMix > 0.5 ? Math.min(0.86, st.alpha * 1.72) : Math.min(0.62, st.alpha * 1.18);
        ctx.fillStyle = `rgba(${hRGB}, ${(hAlpha * knowFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(leftSide[0][0], leftSide[0][1]);
        for (let k = 1; k < leftSide.length; k++) ctx.lineTo(leftSide[k][0], leftSide[k][1]);
        for (let k = rightSide.length - 1; k >= 0; k--) ctx.lineTo(rightSide[k][0], rightSide[k][1]);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. HOWE MIRE: REAL HISTORIC BOG (fine engraved Hollar marsh hatching — never a heavy ink blot!)
    {
      const burnPts = S.MIRE_BURN.map(([e, n]) => proj.toXY(e, n));
      strokeHandLine(ctx, burnPts, {
        width: Math.max(0.48, (knowMix > 0.5 ? 0.78 : 0.56) * sc),
        color: knowMix > 0.5 ? "#1C1916" : "#3E5D5C",
        alpha: knowMix > 0.5 ? 0.74 : 0.38,
        breaks: knowMix > 0.5 ? 0.14 : 0.30,
        seed: 77,
      });

      ctx.save();
      if (knowMix > 0.35) {
        const km = Math.min(1, (knowMix - 0.35) / 0.55);
        const mRng = S.mulberry32(771547);
        ctx.strokeStyle = `rgba(38, 34, 28, ${(0.52 * km).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.40, 0.52 * sc);
        for (let r = 0; r < 9; r++) {
          const rn = 671290 + r * 36 + (mRng() - 0.5) * 10;
          const u = (rn - 671435) / 170;
          const halfW = Math.sqrt(Math.max(0.08, 1 - u * u)) * 560;
          let e = 336030 - halfW;
          const eEnd = 336030 + halfW;
          while (e < eEnd) {
            const seg = 48 + mRng() * 96;
            const gap = 42 + mRng() * 95;
            if (mRng() < 0.70) {
              const [x0, y0] = proj.toXY(e, rn);
              const [x1, y1] = proj.toXY(Math.min(eEnd, e + seg), rn);
              ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            }
            e += seg + gap;
          }
        }
      }

      ctx.strokeStyle = knowMix > 0.5
        ? "rgba(38, 34, 28, 0.62)"
        : `rgba(42, 78, 76, ${0.44 * paintKeep + 0.08})`;
      ctx.lineWidth = Math.max(0.42, (knowMix > 0.5 ? 0.62 : 0.54) * sc);
      for (const sh of MIRE.shimmers) {
        const [x, y] = proj.toXY(sh.e, sh.n);
        if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
        const wl = sh.lenM * proj.pxPerM;
        ctx.beginPath();
        ctx.moveTo(x - wl * 0.5, y);
        ctx.lineTo(x + wl * 0.5, y);
        ctx.stroke();
      }
      ctx.strokeStyle = knowMix > 0.5 ? "rgba(34, 30, 25, 0.68)" : "rgba(42, 48, 30, 0.44)";
      ctx.lineWidth = Math.max(0.38, (knowMix > 0.5 ? 0.54 : 0.46) * sc);
      for (const rd of MIRE.reeds) {
        const [x, y] = proj.toXY(rd.e, rd.n);
        if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
        ctx.beginPath();
        ctx.moveTo(x - 2.4 * sc, y + 0.4 * sc);
        ctx.lineTo(x + 2.4 * sc, y + 0.4 * sc);
        for (const bl of rd.blades) {
          const bx = x + bl.dx * sc * 0.34;
          const bh = bl.h * sc * 0.64;
          const tipX = bx + (bl.lean * 0.72 + (bl.dx > 0 ? 1.0 : -1.0)) * sc;
          ctx.moveTo(bx, y);
          ctx.quadraticCurveTo(bx + bl.lean * 0.20 * sc, y - bh * 0.65, tipX, y - bh);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6b. SCALE-CONSISTENT CLOSE-UP ENGRAVED GROUND (continuous with overview at every zoom!)
    drawCloseUpGround(ctx, proj, W, H, knowMix);

    // 6c. FAR-LOD WET-EDGE ARMY UNDER-WASHES & SWEEPING 7 AM SHARED SHADOWS
    drawFarArmyMasses(ctx, proj, W, H, knowMix, isClose);

    // 7. ILLUSTRATED 16TH-CENTURY LANDMARKS & BURGH SETTLEMENTS (Known landmarks stay 100% BOLD SOLID INK!)
    {
      for (const c of VILLAGES) drawCottage(ctx, proj, c, knowMix);
      const solidBoost = knowMix > 0.5 ? 1.22 : 1.0;

      // Historic Medieval Three-Arched Humpback Stone Bridge (333994, 672471 — Musselburgh Old Bridge!)
      {
        const [bx, by] = proj.toXY(333994, 672471);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(-0.18);
        if (paintKeep > 0.05) {
          ctx.fillStyle = `rgba(22, 44, 76, ${0.34 * paintKeep})`;
          ctx.beginPath();
          ctx.moveTo(-13.5 * sc, -2.5 * sc); ctx.lineTo(-27.0 * sc, 2.8 * sc);
          ctx.lineTo(-11.0 * sc, 5.8 * sc); ctx.lineTo(13.0 * sc, 3.6 * sc);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = knowMix > 0.5 ? "#EFE6D3" : "#CBB894";
        ctx.beginPath();
        ctx.moveTo(-14.2 * sc, -1.6 * sc);
        ctx.quadraticCurveTo(0, -6.2 * sc, 14.2 * sc, -1.6 * sc);
        ctx.lineTo(14.2 * sc, 3.8 * sc);
        ctx.lineTo(10.8 * sc, 3.8 * sc);
        ctx.arc(7.4 * sc, 3.8 * sc, 3.0 * sc, 0, Math.PI, true);
        ctx.lineTo(3.4 * sc, 3.8 * sc);
        ctx.arc(0, 3.8 * sc, 3.4 * sc, 0, Math.PI, true);
        ctx.lineTo(-4.4 * sc, 3.8 * sc);
        ctx.arc(-7.4 * sc, 3.8 * sc, 3.0 * sc, 0, Math.PI, true);
        ctx.lineTo(-14.2 * sc, 3.8 * sc);
        ctx.closePath();
        ctx.fill();
        if (paintKeep > 0.10) {
          ctx.fillStyle = `rgba(34, 44, 52, ${0.74 * paintKeep})`;
          for (const [ax, ar] of [[-7.4, 2.9], [0, 3.3], [7.4, 2.9]]) {
            ctx.beginPath(); ctx.arc(ax * sc, 3.8 * sc, ar * sc, Math.PI, 0); ctx.closePath(); ctx.fill();
          }
        }
        ctx.strokeStyle = "#1C1916";
        ctx.lineWidth = Math.max(0.75, 1.12 * solidBoost * sc);
        ctx.beginPath();
        ctx.moveTo(-14.4 * sc, -1.6 * sc); ctx.quadraticCurveTo(0, -6.2 * sc, 14.4 * sc, -1.6 * sc);
        ctx.moveTo(-13.8 * sc, -3.2 * sc); ctx.quadraticCurveTo(0, -7.8 * sc, 13.8 * sc, -3.2 * sc);
        for (const [ax, ar] of [[-7.4, 2.9], [0, 3.3], [7.4, 2.9]]) {
          ctx.moveTo((ax - ar) * sc, 3.8 * sc);
          ctx.arc(ax * sc, 3.8 * sc, ar * sc, Math.PI, 0);
        }
        for (const px of [-3.9, 3.9]) {
          ctx.moveTo((px - 0.9) * sc, 0.2 * sc); ctx.lineTo(px * sc, 5.2 * sc); ctx.lineTo((px + 0.9) * sc, 0.2 * sc);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Inveresk Kirk (334405, 672038) — weathered sandstone Scottish kirk (SOLID #1C1916 INK IN KNOW MODE!)
      {
        const [ix, iy] = proj.toXY(334405, 672038);
        const inkK = knowMix > 0.5 ? "#1C1916" : "rgba(32, 27, 22, 0.80)";
        ctx.save();
        if (paintKeep > 0.05) {
          ctx.fillStyle = `rgba(22, 44, 76, ${(0.32 * paintKeep).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(ix - 5.5 * sc, iy + 2.6 * sc);
          ctx.lineTo(ix - 44 * sc, iy + 8.6 * sc);
          ctx.lineTo(ix - 50 * sc, iy + 6.4 * sc);
          ctx.lineTo(ix - 28 * sc, iy + 1.4 * sc);
          ctx.lineTo(ix - 5.5 * sc, iy - 3.2 * sc);
          ctx.closePath();
          ctx.fill();
        }
        strokeHandLine(ctx, [
          [ix - 11.2 * sc, iy - 2.2 * sc], [ix + 11.4 * sc, iy - 3.2 * sc],
          [ix + 12.6 * sc, iy + 5.4 * sc], [ix - 10.2 * sc, iy + 6.2 * sc], [ix - 11.2 * sc, iy - 2.2 * sc],
        ], { width: Math.max(0.55, 0.78 * solidBoost * sc), color: inkK, alpha: knowMix > 0.5 ? 0.86 : 0.62, breaks: 0.08, seed: 910 });

        if (paintKeep > 0.12) {
          ctx.fillStyle = `rgba(218, 206, 178, ${0.92 * paintKeep})`;
          ctx.beginPath();
          ctx.moveTo(ix - 5.4 * sc, iy + 2.8 * sc); ctx.lineTo(ix - 5.2 * sc, iy - 3.4 * sc);
          ctx.lineTo(ix + 7.8 * sc, iy - 3.6 * sc); ctx.lineTo(ix + 7.6 * sc, iy + 2.9 * sc);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = `rgba(112, 98, 78, ${0.86 * paintKeep})`;
          ctx.beginPath();
          ctx.moveTo(ix - 6.2 * sc, iy - 3.4 * sc); ctx.lineTo(ix + 1.2 * sc, iy - 7.6 * sc); ctx.lineTo(ix + 8.8 * sc, iy - 3.4 * sc);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = `rgba(224, 212, 184, ${0.94 * paintKeep})`;
          ctx.fillRect(ix - 5.8 * sc, iy - 12.0 * sc, 4.2 * sc, 14.6 * sc);
          ctx.fillStyle = `rgba(54, 46, 38, ${0.28 * paintKeep})`;
          ctx.fillRect(ix - 5.8 * sc, iy - 12.0 * sc, 1.8 * sc, 14.6 * sc);
        }
        const lwK = Math.max(0.66, 0.96 * solidBoost * sc);
        strokeHandLine(ctx, [[ix - 5.6 * sc, iy + 2.8 * sc], [ix + 8.0 * sc, iy + 2.8 * sc], [ix + 7.8 * sc, iy - 3.4 * sc]], { width: lwK, color: inkK, alpha: knowMix > 0.5 ? 0.96 : 0.86, breaks: 0.03, seed: 911 });
        strokeHandLine(ctx, [[ix - 6.2 * sc, iy - 3.4 * sc], [ix + 1.2 * sc, iy - 7.6 * sc], [ix + 8.8 * sc, iy - 3.4 * sc]], { width: lwK, color: inkK, alpha: knowMix > 0.5 ? 0.96 : 0.84, breaks: 0.03, seed: 912 });
        strokeHandLine(ctx, [[ix - 5.8 * sc, iy + 2.6 * sc], [ix - 5.8 * sc, iy - 12.0 * sc], [ix - 3.8 * sc, iy - 18.4 * sc], [ix - 1.6 * sc, iy - 12.0 * sc], [ix - 1.6 * sc, iy + 2.6 * sc]], { width: lwK, color: inkK, alpha: knowMix > 0.5 ? 0.98 : 0.90, breaks: 0.02, seed: 913 });
        ctx.restore();
      }

      // Fa'side Castle (337759, 670982) — harmonized-scale crow-stepped Scottish L-plan tower house
      {
        const [fx, fy] = proj.toXY(337759, 670982);
        const scF = sc * 0.82;
        const inkF = knowMix > 0.5 ? "#1C1916" : "rgba(30, 24, 18, 0.86)";
        ctx.save();
        if (paintKeep > 0.05) {
          ctx.fillStyle = `rgba(22, 44, 76, ${(0.34 * paintKeep).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(fx - 7.5 * scF, fy + 5.2 * scF);
          ctx.lineTo(fx - 58 * scF, fy + 14.2 * scF);
          ctx.lineTo(fx - 64 * scF, fy + 7.2 * scF);
          ctx.lineTo(fx - 42 * scF, fy + 1.8 * scF);
          ctx.lineTo(fx - 13 * scF, fy - 2.4 * scF);
          ctx.closePath();
          ctx.fill();
        }
        if (paintKeep > 0.12) {
          ctx.fillStyle = `rgba(196, 180, 148, ${0.84 * paintKeep})`;
          ctx.beginPath();
          ctx.moveTo(fx - 15.5 * scF, fy + 5.8 * scF); ctx.lineTo(fx - 13.5 * scF, fy - 1.8 * scF);
          ctx.lineTo(fx + 16.2 * scF, fy - 0.8 * scF); ctx.lineTo(fx + 14.8 * scF, fy + 6.8 * scF);
          ctx.closePath(); ctx.fill();

          ctx.fillStyle = `rgba(216, 200, 168, ${0.95 * paintKeep})`;
          ctx.fillRect(fx - 8.2 * scF, fy - 17.0 * scF, 11.4 * scF, 21.6 * scF);
          ctx.fillStyle = `rgba(60, 50, 40, ${0.34 * paintKeep})`;
          ctx.fillRect(fx - 8.2 * scF, fy - 17.0 * scF, 5.0 * scF, 21.6 * scF);

          ctx.fillStyle = `rgba(204, 188, 156, ${0.94 * paintKeep})`;
          ctx.fillRect(fx + 3.2 * scF, fy - 10.6 * scF, 8.2 * scF, 15.2 * scF);
          ctx.fillStyle = `rgba(88, 82, 74, ${0.88 * paintKeep})`;
          ctx.beginPath();
          ctx.moveTo(fx - 8.8 * scF, fy - 17.0 * scF); ctx.lineTo(fx - 2.5 * scF, fy - 23.6 * scF); ctx.lineTo(fx + 3.8 * scF, fy - 17.0 * scF);
          ctx.closePath(); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(fx + 2.6 * scF, fy - 10.6 * scF); ctx.lineTo(fx + 7.4 * scF, fy - 15.2 * scF); ctx.lineTo(fx + 12.2 * scF, fy - 10.6 * scF);
          ctx.closePath(); ctx.fill();

          ctx.fillStyle = `rgba(212, 196, 164, ${0.96 * paintKeep})`;
          ctx.fillRect(fx - 10.4 * scF, fy - 19.2 * scF, 3.4 * scF, 5.4 * scF);
          ctx.fillStyle = `rgba(74, 70, 66, ${0.92 * paintKeep})`;
          ctx.beginPath();
          ctx.moveTo(fx - 10.9 * scF, fy - 19.2 * scF); ctx.lineTo(fx - 8.7 * scF, fy - 23.8 * scF); ctx.lineTo(fx - 6.5 * scF, fy - 19.2 * scF);
          ctx.closePath(); ctx.fill();
        }
        const lwF = Math.max(0.58, 0.86 * solidBoost * scF);
        strokeHandLine(ctx, [
          [fx - 15.5 * scF, fy + 5.8 * scF], [fx - 13.5 * scF, fy - 1.8 * scF],
          [fx + 16.2 * scF, fy - 0.8 * scF], [fx + 14.8 * scF, fy + 6.8 * scF], [fx - 15.5 * scF, fy + 5.8 * scF],
        ], { width: Math.max(0.50, 0.72 * solidBoost * scF), color: inkF, alpha: 0.72, breaks: 0.08, seed: 920 });
        strokeHandLine(ctx, [
          [fx - 8.2 * scF, fy + 4.6 * scF], [fx - 8.2 * scF, fy - 17.0 * scF],
          [fx - 6.2 * scF, fy - 19.2 * scF], [fx - 4.4 * scF, fy - 21.4 * scF], [fx - 2.5 * scF, fy - 23.8 * scF],
          [fx - 0.4 * scF, fy - 21.4 * scF], [fx + 1.6 * scF, fy - 19.2 * scF], [fx + 3.4 * scF, fy - 17.0 * scF],
          [fx + 3.2 * scF, fy + 4.6 * scF],
        ], { width: lwF, color: inkF, alpha: 0.90, breaks: 0.02, seed: 921 });
        strokeHandLine(ctx, [
          [fx - 10.4 * scF, fy - 13.8 * scF], [fx - 10.4 * scF, fy - 19.2 * scF],
          [fx - 8.7 * scF, fy - 23.8 * scF], [fx - 7.0 * scF, fy - 19.2 * scF], [fx - 7.0 * scF, fy - 13.8 * scF],
        ], { width: lwF * 0.85, color: inkF, alpha: 0.88, breaks: 0.02, seed: 923 });
        strokeHandLine(ctx, [
          [fx + 3.2 * scF, fy - 10.6 * scF], [fx + 7.4 * scF, fy - 15.2 * scF],
          [fx + 11.8 * scF, fy - 10.6 * scF], [fx + 11.4 * scF, fy + 4.6 * scF], [fx - 8.2 * scF, fy + 4.6 * scF],
        ], { width: lwF, color: inkF, alpha: 0.84, breaks: 0.03, seed: 922 });
        ctx.strokeStyle = inkF;
        ctx.lineWidth = Math.max(0.38, 0.52 * scF);
        ctx.beginPath();
        for (let wy = -14; wy <= 2; wy += 3.0) {
          ctx.moveTo(fx - 7.6 * scF, fy + wy * scF); ctx.lineTo(fx - 3.8 * scF, fy + (wy + 0.5) * scF);
        }
        ctx.moveTo(fx - 1.2 * scF, fy - 12.8 * scF); ctx.lineTo(fx - 1.2 * scF, fy - 10.2 * scF);
        ctx.moveTo(fx - 1.2 * scF, fy - 6.8 * scF);  ctx.lineTo(fx - 1.2 * scF, fy - 4.4 * scF);
        ctx.moveTo(fx + 6.8 * scF, fy - 6.4 * scF);  ctx.lineTo(fx + 6.8 * scF, fy - 4.2 * scF);
        ctx.stroke();
        ctx.fillStyle = inkF;
        ctx.beginPath();
        ctx.arc(fx + 5.8 * scF, fy + 4.6 * scF, 1.9 * scF, Math.PI, 0);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    // 8. WOODLAND GROVES (clipped cleanly outside desktop Know-mode guessing text sanctuary!)
    {
      ctx.save();
      if (!isPortrait && knowMix > 0.35) {
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.rect(632, 336, 480, 256);
        ctx.clip("evenodd");
      }
      for (const grove of GROVES) {
        for (const tr of grove) drawUprightTree(ctx, proj, tr, knowMix);
      }
      ctx.restore();
    }

    // 9. 4-RIDGE SCOTTISH BARLEY TENTS & PRESTONPANS PAVILIONS (continuous from 8.3 km down to 300 m; graphite in Know mode!)
    if (knowMix < 0.55) {
      for (let ti = 0; ti < CAMPS.scTents.length; ti++) {
        drawUprightTent(ctx, proj, CAMPS.scTents[ti], true, knowMix, isPortrait);
      }
      for (let ti = 0; ti < CAMPS.enTents.length; ti++) {
        if (isPortrait && ti % 4 === 3) continue;
        drawUprightTent(ctx, proj, CAMPS.enTents[ti], false, knowMix, isPortrait);
      }
    }

    // 9b. UNIFIED HAND-SKETCHED 2B GRAPHITE FORMATIONS & ANCHORAGE IN "HOW DO WE KNOW?" MODE
    drawKnowArmyFootprints(ctx, proj, W, H, knowMix, sc);

    // 10. ALL 65 ENGLISH SHIPS ANCHORED IN REALISTIC NAVAL DIVISIONS IN THE FIRTH
    for (const sh of state.fleet) {
      drawHandShip(ctx, proj, sh, knowMix, isPortrait);
    }

    ctx.restore();
  }

  // ════════════════════════════════════════════════════════════════════
  // LAYER 4: OVERLAY INK (Engraved Plate Neatline, Banners, Titles, Toponymy, Labels, Captions, Day Line, Know Notes, Loupe)
  // ════════════════════════════════════════════════════════════════════
  function drawCopperplateNeatline(ctx, W, H, knowMix) {
    const pl = S.getPlateRect(W, H);
    const rng = S.mulberry32(1547111);
    const ink = knowMix > 0.5 ? "rgba(38, 34, 28, 0.88)" : "rgba(28, 25, 22, 0.86)";
    const fine = knowMix > 0.5 ? "rgba(48, 42, 36, 0.42)" : "rgba(28, 25, 22, 0.42)";

    function brokenRule(x0, y0, x1, y1, lw, col) {
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(10, Math.round(dist / 20));
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineCap = "round";
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps, t1 = (i + 1) / steps;
        const ax = x0 + (x1 - x0) * t0;
        const ay = y0 + (y1 - y0) * t0;
        const bx = x0 + (x1 - x0) * t1;
        const by = y0 + (y1 - y0) * t1;
        const wob = (rng() - 0.5) * 0.22;
        ctx.lineWidth = lw * (0.86 + rng() * 0.28);
        ctx.beginPath();
        ctx.moveTo(ax, ay + wob);
        ctx.lineTo(bx, by - wob * 0.4);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Outer firm copperplate border rule
    brokenRule(pl.left,  pl.top,    pl.right, pl.top,    1.28, ink);
    brokenRule(pl.right, pl.top,    pl.right, pl.bottom, 1.28, ink);
    brokenRule(pl.right, pl.bottom, pl.left,  pl.bottom, 1.28, ink);
    brokenRule(pl.left,  pl.bottom, pl.left,  pl.top,    1.28, ink);

    // Fine inner engraved hairline 3.5px inside plate (authentic 16th-century map folio neatline!)
    const ins = 3.5;
    brokenRule(pl.left + ins,  pl.top + ins,    pl.right - ins, pl.top + ins,    0.58, fine);
    brokenRule(pl.right - ins, pl.top + ins,    pl.right - ins, pl.bottom - ins, 0.58, fine);
    brokenRule(pl.right - ins, pl.bottom - ins, pl.left + ins,  pl.bottom - ins, 0.58, fine);
    brokenRule(pl.left + ins,  pl.bottom - ins, pl.left + ins,  pl.top + ins,    0.58, fine);
  }

  function drawDayLine(ctx, proj, W, H, opts) {
    const prof = S.DAY_LINE_PROFILE;
    const isPortrait = opts.isPortrait;
    const knowMix = opts.knowMix || 0;
    const pl = S.getPlateRect(W, H);
    const padL = pl.left;
    const padR = W - pl.right;
    const spanX = W - padL - padR;
    const baseY = isPortrait ? H - 70 : H - 44;
    const rng = S.mulberry32(15473);

    const xStops = [0.00, 0.09, 0.19, 0.30, 0.40, 0.50, 0.60, 0.69, 0.78, 0.895, 1.00];
    const hourLabels = isPortrait
      ? [[0.00, "6 am"], [0.18, "7 am"], [0.365, "9 am"], [0.535, "11.30 am"], [0.695, "1 pm"], [0.855, "dusk"], [1.00, "today"]]
      : [[0.00, "6 am"], [0.19, "7 am"], [0.30, "8 am"], [0.40, "9 am"], [0.50, "10 am"], [0.60, "11.30 am"], [0.69, "12.30 pm"], [0.78, "1 pm"], [0.895, "dusk"], [1.00, "today"]];

    const curU = isPortrait ? 0.18 : xStops[2]; // Step 3 (7 am)
    const curX = padL + curU * spanX;
    const N = 220;
    const scPts = [], enPts = [], scThick = [], enThick = [];

    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = padL + u * spanX;
      let k = 0;
      while (k < xStops.length - 2 && u > xStops[k + 1]) k++;
      const segT = Math.max(0, Math.min(1, (u - xStops[k]) / (xStops[k + 1] - xStops[k] + 1e-6)));
      const sT = segT * segT * (3 - 2 * segT);
      const a = prof[k], b = prof[k + 1];
      const dist = a.dist * (1 - sT) + b.dist * sT;
      const scW = a.scW * (1 - sT) + b.scW * sT;
      const enW = a.enW * (1 - sT) + b.enW * sT;

      const halfGap = (dist / 5310) * (isPortrait ? 14.5 : 17.5);
      const tangle = Math.exp(-Math.pow((u - (isPortrait ? 0.535 : 0.60)) / 0.024, 2));
      const scY = baseY + halfGap * 0.95 + Math.sin(u * 35) * 0.65 - tangle * 6.0;
      const enY = baseY - halfGap * 0.95 + Math.sin(u * 48) * 0.72 + tangle * 7.6;

      scPts.push([x, scY]);
      enPts.push([x, enY]);
      scThick.push(Math.max(1.05, (scW / 21960) * (isPortrait ? 3.8 : 4.0)));
      enThick.push(Math.max(1.05, (enW / 16600) * (isPortrait ? 3.2 : 3.3)));
    }

    function drawThread(pts, thicks, inkCol, stopU) {
      ctx.save();
      const cutIdx = Math.min(pts.length - 1, Math.round(curU * (pts.length - 1)));
      // Keep subtle antique Scots-blue & English-crimson clarity in Know mode so the timeline stays immediately legible!
      ctx.beginPath();
      for (let i = 0; i <= cutIdx; i++) {
        if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
        else ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = inkCol;
      ctx.globalAlpha = knowMix > 0.5 ? 0.74 : 0.95;
      ctx.lineWidth = knowMix > 0.5 ? thicks[0] * 0.84 : thicks[0];
      ctx.stroke();

      // Future (expressive dry graphite thread beyond 7 am)
      ctx.lineCap = "round";
      for (let i = cutIdx; i < pts.length - 1; i++) {
        const u = i / (pts.length - 1);
        if (u > stopU) break;
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        ctx.strokeStyle = "#3E3830";
        ctx.globalAlpha = (i % 5 === 0) ? 0.28 : 0.44;
        ctx.lineWidth = Math.max(1.05, thicks[i] * 0.58);
        ctx.stroke();
      }
      ctx.restore();
    }

    const routU = isPortrait ? 0.655 : 0.725;
    drawThread(scPts, scThick, "#1F3F63", routU);
    drawThread(enPts, enThick, "#A3301F", isPortrait ? 0.758 : 0.835);

    // Restrained engraved 1 pm unravelled linen-thread rout
    ctx.save();
    const routP = scPts[Math.floor(routU * N)];
    const maxFrayLen = spanX * (isPortrait ? 0.092 : 0.105);
    const nStrands = isPortrait ? 14 : 19;
    for (let h = 0; h < nStrands; h++) {
      const uSp = (h / Math.max(1, nStrands - 1) - 0.5) * 2.0 + (rng() - 0.5) * 0.14;
      const bell = Math.exp(-uSp * uSp * 1.1);
      const spread = uSp * (isPortrait ? 11.0 : 17.5) * (0.78 + rng() * 0.40);
      const len = maxFrayLen * (0.34 + bell * 0.46 + rng() * 0.24);
      const ox = routP[0] + rng() * (isPortrait ? 2.5 : 5.0);
      const oy = routP[1] + (rng() - 0.5) * 1.6;
      const g = ctx.createLinearGradient(ox, oy, ox + len, oy + spread);
      const baseCol = (h % 3 === 0) ? "31, 63, 99" : "52, 46, 38";
      const al = (0.28 + rng() * 0.24) * (knowMix > 0.5 ? 0.84 : 1.0);
      g.addColorStop(0.0, `rgba(${baseCol}, ${al.toFixed(3)})`);
      g.addColorStop(0.65, `rgba(${baseCol}, ${(al * 0.62).toFixed(3)})`);
      g.addColorStop(1.0, `rgba(${baseCol}, 0)`);
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.bezierCurveTo(
        ox + len * 0.32, oy + spread * 0.24,
        ox + len * 0.68, oy + spread * 0.88 + (rng() - 0.5) * 3.0,
        ox + len, oy + spread
      );
      ctx.strokeStyle = g;
      ctx.lineWidth = 0.52 + rng() * 0.36;
      ctx.stroke();
    }
    ctx.restore();

    // Solemn Black Saturday dusk tallow-lantern embers
    ctx.save();
    const duskStart = isPortrait ? 0.806 : 0.862;
    const duskSpan  = isPortrait ? 0.092 : 0.068;
    const nLights   = isPortrait ? 11 : 18;
    ctx.strokeStyle = knowMix > 0.5 ? "rgba(42, 37, 31, 0.24)" : "rgba(58, 46, 32, 0.26)";
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(padL + duskStart * spanX, baseY);
    ctx.lineTo(padL + (duskStart + duskSpan) * spanX, baseY);
    ctx.stroke();
    for (let g = 0; g < nLights; g++) {
      const ux = (g + 0.25 + rng() * 0.5) / nLights;
      const uy = (rng() + rng() - 1.0) * 0.45;
      const gx = padL + (duskStart + ux * duskSpan) * spanX;
      const gy = baseY + uy * (isPortrait ? 8.0 : 12);
      const rad = (isPortrait ? 0.68 : 0.92) + rng() * (isPortrait ? 0.56 : 0.82);
      ctx.fillStyle = `rgba(176, 118, 36, ${((0.30 + rng() * 0.18) * (knowMix > 0.5 ? 0.72 : 1.0)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(gx, gy, rad * 1.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = (g % 3 === 0) ? "#E6B458" : "#C98C34";
      ctx.beginPath(); ctx.arc(gx, gy, rad * 0.82, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Single quiet line for today
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(padL + (isPortrait ? 0.935 : 0.946) * spanX, baseY);
    ctx.lineTo(padL + spanX, baseY);
    ctx.strokeStyle = "rgba(28, 25, 22, 0.54)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Refined clockmaker 7 am vertical hairline + crisp hollow diamond thumb handle
    {
      const idx = Math.min(N, Math.round(curU * N));
      ctx.save();
      ctx.strokeStyle = "rgba(28, 25, 22, 0.78)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(curX, baseY - (isPortrait ? 19 : 22));
      ctx.lineTo(curX, baseY + (isPortrait ? 19 : 21));
      ctx.stroke();
      const dr = isPortrait ? 5.2 : 4.2;
      ctx.fillStyle = "#EFE6D3";
      ctx.strokeStyle = "#1C1916";
      ctx.lineWidth = isPortrait ? 1.55 : 1.3;
      ctx.beginPath();
      ctx.moveTo(curX, baseY - dr); ctx.lineTo(curX + dr, baseY);
      ctx.lineTo(curX, baseY + dr); ctx.lineTo(curX - dr, baseY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const py of [scPts[idx][1], enPts[idx][1]]) {
        ctx.fillStyle = "#1C1916";
        ctx.beginPath();
        ctx.arc(curX, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Balanced hour labels: "6 am" left-aligned, "today" right-aligned
    ctx.save();
    ctx.textBaseline = "top";
    for (const [u, label] of hourLabels) {
      const lx = padL + u * spanX;
      const isNow = Math.abs(u - curU) < 0.01;
      ctx.textAlign = u <= 0.01 ? "left" : (u >= 0.99 ? "right" : "center");
      ctx.fillStyle = isNow ? "#1C1916" : (lx < curX ? "rgba(28,25,22,0.80)" : "rgba(28,25,22,0.62)");
      ctx.font = isNow
        ? `${isPortrait ? 12.8 : 14}px "IM Fell English", serif`
        : `italic ${isPortrait ? 11.0 : 12.2}px "IM Fell English", serif`;
      ctx.fillText(label, lx, baseY + (isPortrait ? 21 : 20));
    }
    ctx.restore();

    // Engraved adaptive scale bar aligned cleanly to plate left margin on exact shared baseline with .recon-note
    {
      let barM = 1000, barLabel = "1 km";
      if (proj.spanE < 450)       { barM = 50;  barLabel = "50 m (figures enlarged)"; }
      else if (proj.spanE < 1400) { barM = 200; barLabel = "200 m"; }
      else if (proj.spanE < 3600) { barM = 500; barLabel = "500 m"; }
      const barPx = Math.max(36, Math.min(isPortrait ? 86 : 168, Math.round(barM * proj.pxPerM)));
      const sbX = padL, sbY = isPortrait ? (pl.bottom + 15) : (H - 96);
      ctx.save();
      ctx.strokeStyle = "rgba(28, 25, 22, 0.78)";
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(sbX, sbY); ctx.lineTo(sbX + barPx, sbY);
      ctx.moveTo(sbX, sbY - 4); ctx.lineTo(sbX, sbY + 3);
      ctx.moveTo(sbX + barPx * 0.5, sbY - 2.5); ctx.lineTo(sbX + barPx * 0.5, sbY + 2);
      ctx.moveTo(sbX + barPx, sbY - 4); ctx.lineTo(sbX + barPx, sbY + 3);
      ctx.stroke();
      ctx.font = `italic ${isPortrait ? 11.0 : 11.6}px "IM Fell English", serif`;
      ctx.fillStyle = "rgba(28, 25, 22, 0.78)";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(barLabel, sbX + barPx + 7, sbY + 4);
      ctx.restore();
    }
  }

  // Zero-collision bare-paper "How do we know?" typography — spotless feathered clearings & delicate open cartographic chevrons!
  function drawKnowBarePaperNotes(ctx, proj, W, H, state, knowMix, isPortrait) {
    if (knowMix < 0.06) return;
    const h = state.honesty;
    const alpha = Math.max(0, Math.min(1, (knowMix - 0.15) / 0.85));

    ctx.save();
    ctx.globalAlpha = alpha;

    function softPaperClearing(cx, cy, rx, ry) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.68, 0, 0, rx);
      g.addColorStop(0.0, "rgba(239, 230, 211, 0.99)");
      g.addColorStop(0.80, "rgba(239, 230, 211, 0.88)");
      g.addColorStop(1.0, "rgba(239, 230, 211, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Open cartographic quill-chevron arrow tip (ZERO stray solid-black PowerPoint pin dots!)
    function drawOpenChevron(tipX, tipY, fromX, fromY, col, len) {
      const ang = Math.atan2(tipY - fromY, tipX - fromX);
      const tx = tipX - Math.cos(ang) * 4.5;
      const ty = tipY - Math.sin(ang) * 4.5;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.85;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx - Math.cos(ang - 0.48) * len, ty - Math.sin(ang - 0.48) * len);
      ctx.lineTo(tx, ty);
      ctx.lineTo(tx - Math.cos(ang + 0.48) * len, ty - Math.sin(ang + 0.48) * len);
      ctx.stroke();
      ctx.restore();
    }

    function drawBulletWrapped(text, x, y, maxW, lineH, font, color) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      const indent = 14;
      ctx.fillText("—", x, y);
      const words = text.split(" ");
      let line = "", cy = y;
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > (maxW - indent) && line) {
          ctx.fillText(line, x + indent, cy);
          line = w;
          cy += lineH;
        } else {
          line = test;
        }
      }
      if (line) { ctx.fillText(line, x + indent, cy); cy += lineH; }
      return cy;
    }

    function drawWrapped(text, x, y, maxW, lineH, font, color) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      const words = text.split(" ");
      let line = "", cy = y;
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, x, cy);
          line = w;
          cy += lineH;
        } else {
          line = test;
        }
      }
      if (line) { ctx.fillText(line, x, cy); cy += lineH; }
      return cy;
    }

    if (!isPortrait) {
      // Generous feathered bare-paper clearings guarantee ZERO faint lines leak behind ANY letter!
      softPaperClearing(452, 134, 224, 96);
      softPaperClearing(876, 470, 272, 146);

      // 0. Dignified engraved folio header with clean breathing margin inside upper-left bay
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = '9.6px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.72)";
      ctx.fillText("THE BATTLE OF PINKIE CLEUGH", 52, 70);
      ctx.font = 'italic 400 30px "IM Fell English", serif';
      ctx.fillStyle = "#1C1916";
      ctx.fillText("Two Armies", 52, 100);
      strokeHandLine(ctx, [[52, 108], [204, 108]], { width: 0.85, color: "#1C1916", alpha: 0.44, breaks: 0, seed: 500 });
      ctx.font = 'italic 12.0px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.74)";
      ctx.fillText("10 September 1547 — 7 am", 52, 124);

      // 1. Authentic Ink vs. Soft 2B Graphite Legend Swatches
      const keyX = 282, keyY = 62;
      strokeHandLine(ctx, [[keyX, keyY + 8], [keyX + 34, keyY + 8]], { width: 2.0, color: "#1C1916", alpha: 0.94, breaks: 0, seed: 501 });
      ctx.font = '13.0px "IM Fell English", serif';
      ctx.fillStyle = "#1C1916";
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("Solid ink — what we know", keyX + 42, keyY);

      const px0 = keyX + 202, py0 = keyY + 8;
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(104, 96, 84, 0.24)";
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(px0 + 1, py0 + 0.5); ctx.quadraticCurveTo(px0 + 17, py0 - 0.8, px0 + 33, py0 + 0.4); ctx.stroke();
      ctx.strokeStyle = "rgba(96, 88, 76, 0.54)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(px0, py0 - 0.9); ctx.quadraticCurveTo(px0 + 17, py0 - 2.0, px0 + 34, py0 - 0.5);
      ctx.moveTo(px0 + 2, py0 + 1.2); ctx.quadraticCurveTo(px0 + 18, py0 + 0.1, px0 + 32, py0 + 1.5);
      ctx.moveTo(px0 + 5, py0 - 0.1); ctx.quadraticCurveTo(px0 + 20, py0 + 0.9, px0 + 30, py0 - 0.4);
      ctx.stroke();
      ctx.restore();
      ctx.font = 'italic 13.0px "IM Fell English", serif';
      ctx.fillStyle = "#4A433A";
      ctx.fillText("Sketched pencil — reconstructed", px0 + 42, keyY);

      // 2. Editorial marginalia: WHAT WE KNOW + delicate open-chevron solid-ink leader toward the real Firth shoreline!
      let yK = 88;
      ctx.font = 'italic 11.2px "IM Fell English", serif';
      ctx.fillStyle = "#1C1916";
      ctx.fillText("WHAT WE KNOW", keyX, yK);
      strokeHandLine(ctx, [[keyX, yK + 13], [keyX + 114, yK + 13]], { width: 0.85, color: "#1C1916", alpha: 0.48, breaks: 0, seed: 503 });
      yK += 17;
      for (const item of h.known) {
        yK = drawBulletWrapped(item, keyX, yK, 326, 13.8, '11.8px "IM Fell English", serif', "#1C1916") + 1.8;
      }
      const [coastX, coastY] = proj.toXY(334080, S.coastNorthAt(334080));
      const ctrlKX = keyX + 94, ctrlKY = (yK + coastY) * 0.54;
      ctx.save();
      ctx.strokeStyle = "rgba(28, 25, 22, 0.46)";
      ctx.lineWidth = 0.82;
      ctx.beginPath();
      ctx.moveTo(keyX + 74, yK + 4);
      ctx.quadraticCurveTo(ctrlKX, ctrlKY, coastX - 2.5, coastY - 4.0);
      ctx.stroke();
      ctx.restore();
      drawOpenChevron(coastX, coastY, ctrlKX, ctrlKY, "rgba(28, 25, 22, 0.68)", 5.2);

      // 3. Editorial marginalia: WHAT WE ARE GUESSING + delicate open-chevron graphite leader toward sketched English horse!
      const gX = 682;
      let yG = 378;
      ctx.font = 'italic 11.2px "IM Fell English", serif';
      ctx.fillStyle = "#4A433A";
      ctx.fillText("WHAT WE ARE GUESSING", gX, yG);
      drawGraphitePath(ctx, [[gX, yG + 13], [gX + 174, yG + 13]], { width: 0.90, alpha: 0.52, seed: 504 });
      yG += 19;
      for (const item of h.guessing || h.guess) {
        yG = drawBulletWrapped(item, gX, yG, 384, 15.4, '12.6px "IM Fell English", serif', "#3B342C") + 2.4;
      }
      drawGraphitePath(ctx, [[gX, yG + 4], [gX + 120, yG + 4]], { width: 0.65, alpha: 0.34, seed: 505 });

      const [enLeadX, enLeadY] = proj.toXY(337490, 673145);
      const ctrlGX = (gX + 266 + enLeadX) * 0.50, ctrlGY = 354;
      const leadCurve = S.smoothPolyline([
        [gX + 266, 382],
        [ctrlGX, ctrlGY],
        [enLeadX - 4.0, enLeadY + 3.0],
      ], 6);
      drawGraphitePath(ctx, leadCurve, { width: 0.78, alpha: 0.52, seed: 509 });
      drawOpenChevron(enLeadX, enLeadY, ctrlGX, ctrlGY, "rgba(74, 66, 56, 0.72)", 5.2);

      // 4. CURATORIAL QUESTION & SOURCES in the lower rag-paper folio margin below the neatline
      const qY = H - 134;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = 'italic 17.5px "IM Fell English", serif';
      ctx.fillStyle = "#1C1916";
      ctx.fillText(h.question, W * 0.5, qY);
      ctx.font = 'italic 12px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.64)";
      ctx.fillText(h.sources || "Sources: William Patten, The Expedition into Scotland (1548); Historic Environment Scotland (BTL15).", W * 0.5, qY + 25);
    } else {
      const pl = S.getPlateRect(W, H);
      let yK = pl.bottom + 34;
      ctx.font = '12.0px "IM Fell English", serif';
      ctx.fillStyle = "#1C1916";
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("Solid ink: what we know   —   Sketched pencil: reconstructed", 14, yK);
      yK += 18;
      yK = drawWrapped("Known: 65 English ships (35 fighting), 4 rows of Scottish tents, real coast, Esk, bridge, Inveresk, Howe Mire, Fa’side Castle & hills.", 14, yK, W - 28, 15.5, '12.0px "IM Fell English", serif', "#1C1916") + 6;
      yK = drawWrapped("Guessing: exact soldier, tent & ship spots; each figure stands for several people; dawn light; English eyewitness only.", 14, yK, W - 28, 15.0, 'italic 11.8px "IM Fell English", serif', "#403A32") + 8;
      yK = drawWrapped(h.question, 14, yK, W - 28, 17.5, 'italic 14.0px "IM Fell English", serif', "#1C1916") + 5;
      drawWrapped(h.sources || "Sources: William Patten (1548); Historic Environment Scotland (BTL15).", 14, yK, W - 28, 13.0, 'italic 10.6px "IM Fell English", serif', "rgba(28, 25, 22, 0.64)");
    }
    ctx.restore();
  }

  function drawOverlayInk(ctx, proj, W, H, state, opts) {
    ctx.clearRect(0, 0, W, H);
    const knowMix = opts.knowMix || 0;
    const paintKeep = 1 - knowMix;
    const isPortrait = opts.isPortrait;
    const isClose = proj.spanE < 1200;
    const sc = figScale(proj.pxPerM);
    const pl = S.getPlateRect(W, H);

    // Subtle warm cotton-rag paper halo behind land map typography so NO road or hachure stroke ever slices through letters!
    function fillHaloText(text, x, y, fillCol, haloAlpha) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.strokeStyle = `rgba(239, 230, 211, ${haloAlpha !== undefined ? haloAlpha : 0.80})`;
      ctx.lineWidth = isPortrait ? 2.6 : 3.0;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = fillCol;
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    // COMPACT PHONE PORTRAIT MASTHEAD ABOVE THE TALL 370x414 FOLIO PLATE (y=53..97 above pl.top=106!)
    if (isPortrait && !isClose) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = '8.2px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.72)";
      ctx.fillText("T H E   B A T T L E   O F   P I N K I E   C L E U G H", W * 0.5, 53);

      ctx.font = 'italic 400 24.5px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.94)";
      const dTitle = "Two Armies";
      const dTitleW = ctx.measureText(dTitle).width;
      ctx.fillText(dTitle, W * 0.5, 76);

      ctx.strokeStyle = "rgba(28, 25, 22, 0.34)";
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - dTitleW * 0.58, 82);
      ctx.lineTo(W * 0.5 + dTitleW * 0.58, 82);
      ctx.stroke();

      ctx.font = 'italic 10.6px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.80)";
      ctx.fillText("Saturday 10 September 1547 — Seven in the morning", W * 0.5, 96);
      ctx.restore();
    }

    // Clip all interior map-plate banners, desktop title & toponymy cleanly inside the engraved copperplate plate!
    ctx.save();
    ctx.beginPath();
    ctx.rect(pl.left, pl.top, pl.right - pl.left, pl.bottom - pl.top);
    ctx.clip();

    // 1. OVERVIEW & MOBILE HAND-TINTED HERALDIC DIVISION BANNERS (proportionate, muted antique silk)
    if (paintKeep > 0.12 && !isClose) {
      const banners = [
        { e: 332564, n: 672062, scots: true },
        { e: 332580, n: 671790, scots: true },
        { e: 332770, n: 672470, scots: true },
        { e: 332940, n: 672720, scots: true },
        { e: 337940, n: 673920, scots: false },
        { e: 337920, n: 673760, scots: false },
        { e: 337516, n: 673164, scots: false },
      ];
      const bsc = isPortrait ? 0.38 : Math.max(0.52, Math.min(1.06, sc));
      for (const b of banners) {
        const [bx, by] = proj.toXY(b.e, b.n);
        const staffH = (isPortrait ? 13.5 : 16.5) * bsc;
        const fLen   = 11.4 * bsc;
        const fH     = 5.6 * bsc;

        ctx.save();
        ctx.globalAlpha = paintKeep * 0.90;
        ctx.strokeStyle = "rgba(42, 33, 24, 0.84)";
        ctx.lineWidth = Math.max(0.60, 0.90 * bsc);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - staffH); ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(bx, by - staffH + 0.4 * bsc);
        ctx.bezierCurveTo(bx - fLen * 0.35, by - staffH - fH * 0.32, bx - fLen * 0.68, by - staffH + fH * 0.38, bx - fLen, by - staffH + fH * 0.16);
        ctx.lineTo(bx - fLen * 0.76, by - staffH + fH * 0.56);
        ctx.lineTo(bx - fLen * 1.04, by - staffH + fH * 1.04);
        ctx.bezierCurveTo(bx - fLen * 0.65, by - staffH + fH * 1.24, bx - fLen * 0.35, by - staffH + fH * 0.64, bx, by - staffH + fH);
        ctx.closePath();
        ctx.fillStyle = b.scots ? "#2A4B6E" : "#ECE2CC";
        ctx.fill();

        ctx.strokeStyle = b.scots ? "#ECE2CC" : "#A23828";
        ctx.lineWidth = Math.max(0.50, 0.82 * bsc);
        ctx.beginPath();
        if (b.scots) {
          ctx.moveTo(bx - fLen * 0.12, by - staffH + fH * 0.18); ctx.lineTo(bx - fLen * 0.74, by - staffH + fH * 0.88);
          ctx.moveTo(bx - fLen * 0.74, by - staffH + fH * 0.18); ctx.lineTo(bx - fLen * 0.12, by - staffH + fH * 0.88);
        } else {
          ctx.moveTo(bx - fLen * 0.42, by - staffH + fH * 0.04); ctx.lineTo(bx - fLen * 0.42, by - staffH + fH * 1.00);
          ctx.moveTo(bx - fLen * 0.80, by - staffH + fH * 0.54); ctx.lineTo(bx - fLen * 0.04, by - staffH + fH * 0.54);
        }
        ctx.stroke();

        ctx.strokeStyle = "rgba(42, 33, 24, 0.62)";
        ctx.lineWidth = Math.max(0.45, 0.58 * bsc);
        ctx.beginPath();
        ctx.moveTo(bx, by - staffH + 0.4 * bsc);
        ctx.bezierCurveTo(bx - fLen * 0.35, by - staffH - fH * 0.32, bx - fLen * 0.68, by - staffH + fH * 0.38, bx - fLen, by - staffH + fH * 0.16);
        ctx.lineTo(bx - fLen * 0.76, by - staffH + fH * 0.56);
        ctx.lineTo(bx - fLen * 1.04, by - staffH + fH * 1.04);
        ctx.bezierCurveTo(bx - fLen * 0.65, by - staffH + fH * 1.24, bx - fLen * 0.35, by - staffH + fH * 0.64, bx, by - staffH + fH);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. MONUMENTAL EDITORIAL TITLE IN UPPER-LEFT SEA BAY (DESKTOP ONLY; phone renders masthead above the plate!)
    if (!isPortrait && !isClose && paintKeep > 0.10) {
      ctx.save();
      ctx.globalAlpha = paintKeep;
      const tx = pl.left + 84;
      const ty = pl.top + 88;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      ctx.font = '11.4px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.76)";
      ctx.fillText("T H E   B A T T L E   O F   P I N K I E   C L E U G H", tx + 2, ty - 58);

      ctx.font = `italic 400 ${Math.round(W * 0.049)}px "IM Fell English", serif`;
      ctx.fillStyle = "rgba(28, 25, 22, 0.92)";
      const dTitle = "Two Armies";
      const dTitleW = ctx.measureText(dTitle).width;
      ctx.fillText(dTitle, tx, ty);

      ctx.strokeStyle = "rgba(28, 25, 22, 0.38)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(tx + 2, ty + 9);
      ctx.lineTo(tx + dTitleW + 2, ty + 9);
      ctx.stroke();

      ctx.font = 'italic 15.2px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.82)";
      ctx.fillText("Saturday 10 September 1547 — Seven in the morning", tx + 2, ty + 27);
      ctx.restore();
    }

    // 2b. TRUE GEOGRAPHIC ORIENTATION MARGINALIA INSIDE 300 M CLOSE-UPS (guaranteed clear open meadow — ZERO figure overlap!)
    if (isClose && paintKeep > 0.15) {
      const midE = proj.west + proj.spanE * 0.5;
      const isScotsClose = midE < 335000;
      const orientText = isScotsClose
        ? "River Esk lies 1.4 km east →"
        : "← River Esk 3.6 km west  ·  Howe Mire 2.4 km south-west ↙";
      ctx.save();
      ctx.globalAlpha = paintKeep * 0.80;
      ctx.font = 'italic 12.2px "IM Fell English", serif';
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      fillHaloText(orientText, pl.left + 16, pl.top + 13, "#2C241B", 0.72);
      ctx.restore();
    }

    // 3. ENGRAVED CARTOGRAPHIC TOPONYMY OF KNOWN REAL LANDMARKS (100% on-land / in-water truth + clean warm paper halo!)
    if (!isClose) {
      ctx.save();
      const isKnow = knowMix > 0.4;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (isPortrait && paintKeep > 0.15) {
        ctx.save();
        ctx.globalAlpha = paintKeep;
        const [fx, fy] = proj.toXY(333220, 674320);
        ctx.font = 'italic 13.0px "IM Fell English", serif';
        ctx.fillStyle = "rgba(24, 48, 72, 0.62)";
        ctx.fillText("F i r t h   o f   F o r t h", fx, fy);
        ctx.restore();
      } else if (!isPortrait && paintKeep > 0.15) {
        ctx.save();
        ctx.globalAlpha = paintKeep;
        const [fx, fy] = proj.toXY(334320, 673780);
        ctx.font = 'italic 18.5px "IM Fell English", serif';
        ctx.fillStyle = "rgba(24, 48, 72, 0.60)";
        ctx.fillText("F i r t h   o f   F o r t h", fx, fy);
        ctx.restore();
      }

      {
        const [ex, ey] = isPortrait ? proj.toXY(333620, 670740) : proj.toXY(334040, 671180);
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(isPortrait ? -0.95 : -0.92);
        ctx.font = `italic ${isPortrait ? 10.2 : 12.5}px "IM Fell English", serif`;
        fillHaloText("River Esk", 0, 0, isKnow ? "rgba(28, 25, 22, 0.88)" : "rgba(24, 48, 72, 0.76)", 0.72);
        ctx.restore();
      }

      const topoNames = isPortrait
        ? [
            { e: 333720, n: 672940, text: "Musselburgh",    align: "center" },
            { e: 335080, n: 671980, text: "Inveresk",       align: "center" },
            { e: 338950, n: 674280, text: "Prestonpans",    align: "right"  },
            { e: 335850, n: 671140, text: "Howe Mire",      align: "center" },
            { e: 337500, n: 671140, text: "Fa’side Castle", align: "right"  },
          ]
        : [
            { e: 333780, n: 672940, text: "Musselburgh",    align: "center" },
            { e: 334880, n: 671880, text: "Inveresk",       align: "center" },
            { e: 338960, n: 674280, text: "Prestonpans",    align: "center" },
            { e: 335980, n: 671180, text: "Howe Mire",      align: "center" },
            { e: 337490, n: 671130, text: "Fa’side Castle", align: "right"  },
          ];
      ctx.font = `italic ${isPortrait ? 9.8 : 11.8}px "IM Fell English", serif`;
      const topoCol = isKnow ? "rgba(28, 25, 22, 0.92)" : "rgba(34, 29, 23, 0.80)";
      ctx.textBaseline = "middle";
      for (const tn of topoNames) {
        ctx.textAlign = tn.align || "center";
        let [tx, ty] = proj.toXY(tn.e, tn.n);
        if (isPortrait && tn.align === "right") tx = Math.min(pl.right - 10, tx);
        fillHaloText(tn.text, tx, ty, topoCol, isKnow ? 0.88 : 0.78);
      }
      ctx.restore();
    }

    // 4. CARTOGRAPHICALLY ANCHORED UNBOXED STORY LABELS (with subtle warm paper halo on land so zero strokes slice text!)
    if (!isClose) {
      ctx.save();
      const labels = isPortrait
        ? [
            { e: 331720, n: 671100, title: "Scottish camp", sub: "four ridges of tents", col: "#1F3F63", isReal: false, align: "left", onLand: true },
            { e: 337580, n: 672680, title: "English army",  sub: "Somerset’s vanguard & camp", col: "#A3301F", isReal: false, align: "center", onLand: true },
            { e: 336420, n: 675020, title: "Sixty-five English ships", sub: "35 fighting, 30 supply", col: "rgba(30, 52, 72, 0.88)", isReal: false, align: "center", sm: true, onLand: false },
            { e: 338040, n: 670160, title: "Fa’side Hill",  sub: "131 m high",           col: "rgba(28, 25, 22, 0.90)", isReal: true, align: "center", onLand: true },
          ]
        : [
            { e: 332020, n: 671220, title: "Scottish camp", sub: "four ridges of tents", col: "#1F3F63", isReal: false, align: "center", onLand: true },
            { e: 338480, n: 673500, title: "English army",  sub: "Somerset’s vanguard & camp", col: "#A3301F", isReal: false, align: "center", onLand: true },
            { e: 335460, n: 674280, title: "Sixty-five English ships", sub: "35 fighting, 30 supply", col: "rgba(24, 48, 70, 0.86)", isReal: false, align: "right", sm: true, onLand: false },
            { e: 338520, n: 670960, title: "Fa’side Hill",  sub: "131 m high",           col: "rgba(28, 25, 22, 0.90)", isReal: true, align: "center", onLand: true },
          ];

      for (const lb of labels) {
        const alpha = lb.isReal ? 1.0 : paintKeep;
        if (alpha < 0.15) continue;
        let [lx, ly] = proj.toXY(lb.e, lb.n);
        if (lb.align === "left")  lx = Math.max(pl.left + 12, lx);
        if (lb.align === "right") lx = Math.min(pl.right - 12, lx);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.textAlign = lb.align || "center";
        ctx.textBaseline = "middle";
        ctx.font = `italic ${isPortrait ? (lb.sm ? 10.6 : 12.2) : (lb.sm ? 14.5 : 17)}px "IM Fell English", serif`;
        if (lb.onLand) fillHaloText(lb.title, lx, ly, lb.col, 0.82);
        else { ctx.fillStyle = lb.col; ctx.fillText(lb.title, lx, ly); }
        if (lb.sub) {
          ctx.font = `italic ${isPortrait ? 9.1 : (lb.sm ? 11.4 : 12.5)}px "IM Fell English", serif`;
          if (lb.onLand) fillHaloText(lb.sub, lx, ly + (isPortrait ? 11.5 : (lb.sm ? 15.5 : 18)), "rgba(28, 25, 22, 0.78)", 0.82);
          else { ctx.fillStyle = "rgba(28, 25, 22, 0.76)"; ctx.fillText(lb.sub, lx, ly + (isPortrait ? 11.5 : (lb.sm ? 15.5 : 18))); }
        }
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore(); // End plate interior clip!

    // 4b. AUTHENTIC HAND-INKED DOUBLE COPPERPLATE PLATE NEATLINE FRAMING THE PAINTED MAP!
    drawCopperplateNeatline(ctx, W, H, knowMix);

    // 5. STORY CAPTION ON PRISTINE LOWER RAG-PAPER FOLIO MARGIN (balanced widow-free typography on desktop & phone!)
    if (paintKeep > 0.15) {
      ctx.save();
      ctx.globalAlpha = paintKeep;
      if (isPortrait) {
        const ruleY = pl.bottom + 35;
        ctx.strokeStyle = "rgba(28, 25, 22, 0.28)";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(W * 0.5 - 46, ruleY); ctx.lineTo(W * 0.5 - 7, ruleY);
        ctx.moveTo(W * 0.5 + 7, ruleY);  ctx.lineTo(W * 0.5 + 46, ruleY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(W * 0.5, ruleY - 2.6); ctx.lineTo(W * 0.5 + 2.6, ruleY);
        ctx.lineTo(W * 0.5, ruleY + 2.6); ctx.lineTo(W * 0.5 - 2.6, ruleY);
        ctx.closePath();
        ctx.stroke();

        const capTop = ruleY + 13;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.font = '14.0px "IM Fell English", serif';
        ctx.fillStyle = "#1C1916";
        const fullText = "West of the Esk, Scottish tents stood in four long ridges like ripe barley. Across the valley, sixty-five English ships rode off Prestonpans beside Somerset’s camp.";
        const words = fullText.split(" ");
        let maxCapW = W - 32;
        let wrapped = [];
        for (let attempt = 0; attempt < 5; attempt++) {
          wrapped = [];
          let curLine = "";
          for (const wd of words) {
            const test = curLine ? curLine + " " + wd : wd;
            if (ctx.measureText(test).width > maxCapW && curLine) {
              wrapped.push(curLine);
              curLine = wd;
            } else {
              curLine = test;
            }
          }
          if (curLine) wrapped.push(curLine);
          if (wrapped.length <= 1 || wrapped[wrapped.length - 1].split(" ").length >= 3) break;
          maxCapW -= 18;
        }
        const lineStep = 19.5;
        wrapped.forEach((ln, idx) => ctx.fillText(ln, W * 0.5, capTop + idx * lineStep));

        const estTop = capTop + wrapped.length * lineStep + 10;
        ctx.font = 'italic 12.2px "IM Fell English", serif';
        ctx.fillStyle = "rgba(42, 36, 30, 0.76)";
        ctx.fillText("22,000–23,000 Scots behind the Esk;", W * 0.5, estTop);
        ctx.fillText("15,000–19,000 English on the shore.", W * 0.5, estTop + 16);
      } else if (isClose) {
        const midE = proj.west + proj.spanE * 0.5;
        const midN = proj.south + proj.spanN * 0.5;
        const nearG = S.STEP3_GROUP_CENTERS.reduce((best, g) => {
          const d = Math.hypot(g.e - midE, g.n - midN);
          return (!best || d < best.d) ? { g, d } : best;
        }, null);
        const capY = H - 93;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        if (nearG && nearG.d < 500) {
          const gm = nearG.g.meta;
          const step3About = {
            angus: "The front of the Scottish army — about 6,000 pikemen forming east of the four ridges of tents.",
            arran: "The Scottish main body — about 6,600 men under the Regent, holding the terrace west of the Esk.",
            huntly: "The third Scottish division — about 4,200 pikemen on the northern flank nearest the Firth.",
            grey: "About 4,000 armoured horsemen marshalling south of Somerset’s vanguard before the march west.",
            somerset: "The English centre — about 4,000 billmen and pikemen forming near the Prestonpans shore.",
          };
          const desc = step3About[nearG.g.id] || gm.about;
          ctx.font = 'italic 20px "IM Fell English", serif';
          ctx.fillStyle = gm.side === "Scots" ? "#1F3F63" : "#A3301F";
          ctx.fillText(gm.name, W * 0.5, capY - 23);
          ctx.font = '17.2px "IM Fell English", serif';
          ctx.fillStyle = "#1C1916";
          ctx.fillText(desc, W * 0.5, capY);
        } else {
          ctx.font = 'italic 17.5px "IM Fell English", serif';
          ctx.fillStyle = "#1C1916";
          ctx.fillText("East Lothian, seven in the morning — 10 September 1547.", W * 0.5, capY - 8);
        }
      } else {
        const capY = H - 90;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.font = '18.0px "IM Fell English", serif';
        ctx.fillStyle = "#1C1916";
        ctx.fillText("West of the Esk, Scottish tents stood in four long ridges like ripe barley.", W * 0.5, capY - 35);
        ctx.fillText("Across the valley, sixty-five English ships rode off Prestonpans beside Somerset’s camp.", W * 0.5, capY - 14);
        ctx.font = 'italic 12.6px "IM Fell English", serif';
        ctx.fillStyle = "rgba(42, 36, 30, 0.72)";
        ctx.fillText("22,000–23,000 Scots behind the Esk  ·  15,000–19,000 English on the shore.", W * 0.5, capY + 5);
      }
      ctx.restore();
    }

    // 6. BARE-PAPER "HOW DO WE KNOW?" NOTES
    drawKnowBarePaperNotes(ctx, proj, W, H, state, knowMix, isPortrait);

    // 7. THE DAY LINE ALONG THE BOTTOM EDGE
    drawDayLine(ctx, proj, W, H, opts);

    // 8. HOLD-TO-LOOK-CLOSER INK RING
    if (opts.loupe && opts.loupe.alpha > 0.02) {
      const lp = opts.loupe;
      const r = lp.radius;
      ctx.save();
      ctx.globalAlpha = lp.alpha;
      if (lp.canvas) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(lp.canvas, lp.x - r, lp.y - r, r * 2, r * 2);
        ctx.restore();
      }
      ctx.strokeStyle = "#1C1916";
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(28, 25, 22, 0.30)";
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, r + 3.5, 0, Math.PI * 2);
      ctx.stroke();

      if (lp.group) {
        const sideRight = lp.x < W * 0.62;
        const tx = sideRight ? lp.x + r + 16 : lp.x - r - 16;
        ctx.textAlign = sideRight ? "left" : "right";
        ctx.textBaseline = "middle";
        ctx.font = 'italic 17px "IM Fell English", serif';
        ctx.fillStyle = lp.group.meta.side === "Scots" ? "#1F3F63" : "#A3301F";
        ctx.fillText(lp.group.meta.name, tx, lp.y - 12);
        ctx.font = '13.5px "IM Fell English", serif';
        ctx.fillStyle = "#1C1916";
        ctx.fillText(lp.group.meta.about.split(". ")[0] + ".", tx, lp.y + 10);
      }
      ctx.restore();
    }
  }

  window.PinkieInkLayer = {
    drawGroundInk,
    drawOverlayInk,
  };
})();
