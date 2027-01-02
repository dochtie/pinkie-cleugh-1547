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
  //    Refined lighter terraced burin wedges giving Fa'side Hill, Carberry & Inveresk bluff crisp sculptural bone structure
  //    without competing with the armies or muddying the ridge.
  function precomputeHillHachures() {
    const rng = S.mulberry32(1547999);
    const strokes = [];

    const zones = [
      // Fa'side–Carberry primary escarpment & southern valley ridge (~35% lighter density & ink than Round 21)
      { eMin: 331200, eMax: 339740, nMin: 668650, nMax: 672460, minH: 38, stepE: 25, stepN: 25, minSlope: 0.024, lenBase: 30, wMul: 0.86, aMul: 0.52, castleClear: 84, allowEast: true },
      // Inveresk Kirk knoll (delicate bluff wedges overlooking the Esk bend)
      { eMin: 333780, eMax: 334980, nMin: 670900, nMax: 672460, minH: 31, stepE: 29, stepN: 29, minSlope: 0.024, lenBase: 23, wMul: 0.66, aMul: 0.40, castleClear: 64, allowEast: false },
      // Western Monktonhall terrace (airy sparse terrace edge ticks)
      { eMin: 331250, eMax: 333120, nMin: 669700, nMax: 672650, minH: 32, stepE: 35, stepN: 35, minSlope: 0.021, lenBase: 21, wMul: 0.48, aMul: 0.27, castleClear: 56, allowEast: false },
    ];

    for (let zi = 0; zi < zones.length; zi++) {
      const z = zones[zi];
      const placed = [];
      for (let ge = z.eMin; ge <= z.eMax; ge += z.stepE) {
        for (let gn = z.nMin; gn <= z.nMax; gn += z.stepN) {
          const ce = ge + (rng() - 0.5) * z.stepE * 0.90;
          const cn = gn + (rng() - 0.5) * z.stepN * 0.90;
          if (cn > S.coastNorthAt(ce) - 240) continue;

          // Keep Zone 0 cleanly off the western Esk floodplain & River Esk channel
          if (zi === 0) {
            const eskE = 334250 + (cn - 672000) * 0.14;
            if (Math.abs(ce - eskE) < 155) continue;
            if (ce < eskE && cn > 670650) continue;
          }

          const h = S.elevationAt(ce, cn);
          if (h < z.minH) continue;
          // Open sunlit plateau crown at the 131 m summit
          if (zi === 0 && h > 116) continue;

          // Generous sanctuaries around Fa'side Castle, labels, and Inveresk Kirk
          if (Math.hypot(ce - 337759, cn - 670982) < z.castleClear) continue;
          if (Math.hypot(ce - 337280, cn - 671130) < 138) continue;
          if (Math.hypot(ce - 338520, cn - 670960) < 150) continue;
          if (Math.hypot(ce - 338040, cn - 670160) < 120) continue;
          if (Math.hypot(ce - 334405, cn - 672038) < 98) continue;

          const [gx, gy] = S.elevationGrad(ce, cn);
          const slope = Math.hypot(gx, gy);
          if (slope < z.minSlope) continue;

          const downE = -gx / slope, downN = -gy / slope;
          const nwAspect = downE * -0.84 + downN * 0.54;
          const isSunlitEast = (z.allowEast && h > 70 && nwAspect < -0.18 && slope > 0.036);
          if (nwAspect < 0.10 && !isSunlitEast) continue;

          // Airy stepped William Roy brow-bands with breathing paper ledges
          const tierWave = Math.sin(h * 0.25);
          if (zi === 0 && !isSunlitEast && tierWave < -0.16 && slope < 0.058) continue;
          const tierMod = 0.38 + 0.62 * Math.pow(0.5 + 0.5 * tierWave, 0.78);
          const slopeW  = Math.min(1.0, Math.pow((slope - z.minSlope) / 0.046, 1.12));
          const aspectW = isSunlitEast
            ? 0.26
            : Math.pow(Math.min(1.0, (nwAspect - 0.10) / 0.80), 1.05);
          const intensity = aspectW * (0.26 + 0.74 * slopeW) * tierMod;
          if (rng() > (isSunlitEast ? 0.26 : (0.22 + 0.60 * intensity))) continue;

          const minGap = isSunlitEast ? 44 : (46 - intensity * 21.0);
          let clash = false;
          for (let p = 0; p < placed.length; p++) {
            const de = placed[p][0] - ce, dn = placed[p][1] - cn;
            if (de * de + dn * dn < minGap * minGap) { clash = true; break; }
          }
          if (clash) continue;
          placed.push([ce, cn]);

          const totalLen = z.lenBase * (isSunlitEast ? 0.50 : (0.54 + 0.64 * intensity)) * (0.84 + rng() * 0.32);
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
            weight: (0.26 + 0.86 * Math.pow(intensity, 1.18)) * z.wMul * (isSunlitEast ? 0.52 : 1.0) * (0.88 + rng() * 0.24),
            alpha: Math.min(0.46, (0.16 + 0.42 * intensity) * z.aMul * (isSunlitEast ? 0.50 : 1.0) * (0.88 + rng() * 0.24)),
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

  // 3b. STEP 7 CLOSE-UP HOWE MIRE BOG PUDDLES & DIAGONAL PLOUGHED FALLOW FURROWS
  //     ("a fallow field. The furrows lay sideways to the English horsemen" — William Patten, 1548)
  function precomputeHoweMireCloseUp() {
    const rng = S.mulberry32(1547717);

    // 1. Delicate organic irregular multi-lobed bog puddles scattered naturally in Howe Mire
    //    (keeps the cross-ditch centerline near e=336108..336136 clear)
    const puddles = [];
    const puddleSeeds = [
      [335710, 671470, 34, 15], [335835, 671525, 29, 13], [335945, 671445, 38, 16],
      [335780, 671375, 26, 11], [335990, 671540, 31, 13], [336035, 671320, 24, 10],
      [336225, 671475, 36, 15], [336335, 671405, 33, 14], [336255, 671325, 28, 12],
      [336425, 671490, 29, 12], [336475, 671370, 25, 11], [335645, 671415, 27, 12],
      [335885, 671330, 24, 10], [336195, 671575, 26, 11], [336375, 671310, 23, 10],
      [335740, 671560, 25, 11], [336010, 671470, 22, 10], [336295, 671545, 27, 11],
    ];
    for (let pi = 0; pi < puddleSeeds.length; pi++) {
      const [ce0, cn0, rx0, ry0] = puddleSeeds[pi];
      const ce = ce0 + (rng() - 0.5) * 24;
      const cn = cn0 + (rng() - 0.5) * 16;
      const rx = rx0 * (0.82 + rng() * 0.34);
      const ry = ry0 * (0.80 + rng() * 0.34);
      const ang = (rng() - 0.5) * 0.44;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const lobes = 2 + Math.floor(rng() * 3);
      const phase = rng() * Math.PI * 2;
      const nPts = 14;
      const ring = [];
      for (let k = 0; k < nPts; k++) {
        const th = (k / nPts) * Math.PI * 2;
        const mod = 0.78 + 0.24 * Math.sin(th * lobes + phase) + 0.14 * Math.cos(th * (lobes + 1) - phase * 0.7) + (rng() - 0.5) * 0.10;
        const lx = Math.cos(th) * rx * mod;
        const ly = Math.sin(th) * ry * mod;
        ring.push([ce + lx * cosA - ly * sinA, cn + lx * sinA + ly * cosA]);
      }
      // Subtle internal broken water ripple lines inside puddle
      const ripples = [];
      const nRip = 2 + Math.floor(rng() * 3);
      for (let r = 0; r < nRip; r++) {
        const frac = (r + 0.5) / nRip - 0.5;
        const rLen = rx * (0.52 + (1 - Math.abs(frac) * 1.4) * 0.58) * (0.75 + rng() * 0.35);
        const re = ce + (rng() - 0.5) * rx * 0.28;
        const rn = cn + frac * ry * 1.15;
        ripples.push({ e0: re - rLen * 0.5, e1: re + rLen * 0.5, n: rn });
      }
      puddles.push({ ce, cn, rx, ry, ring, ripples, seed: rng() });
    }

    // Helper: check if a world point lies inside any puddle or on the cross-ditch channel
    function inWetSpot(e, n) {
      if (Math.abs(e - 336124) < 16 && n > 671150 && n < 671640) return true;
      for (let i = 0; i < puddles.length; i++) {
        const p = puddles[i];
        const de = (e - p.ce) / (p.rx * 1.12);
        const dn = (n - p.cn) / (p.ry * 1.12);
        if (de * de + dn * dn < 1.0) return true;
      }
      return false;
    }

    // 2. Fine hand-ruled diagonal ploughed fallow furrows lying sideways (~68 deg) to the E->W English horsemen
    const furrows = [];
    const fallowParcels = [
      { e0: 335720, n0: 671590, len: 390, span: 420, ang: 1.14, step: 19, curve: 14 }, // NW fallow above mire
      { e0: 336420, n0: 671575, len: 380, span: 440, ang: 1.22, step: 18, curve: 12 }, // NE fallow where Grey rides in
      { e0: 336440, n0: 671215, len: 370, span: 430, ang: 1.16, step: 19, curve: 13 }, // SE fallow south of mire
      { e0: 335780, n0: 671200, len: 360, span: 420, ang: 1.24, step: 20, curve: 12 }, // SW fallow behind Angus
    ];
    for (const fp of fallowParcels) {
      const cosA = Math.cos(fp.ang), sinA = Math.sin(fp.ang);
      const nx = -sinA, ny = cosA;
      const count = Math.floor(fp.span / fp.step);
      for (let i = 0; i <= count; i++) {
        const uSpan = (i / Math.max(1, count) - 0.5) * fp.span + (rng() - 0.5) * 4.5;
        const segs = 12;
        let run = [];
        for (let s = 0; s <= segs; s++) {
          const frac = s / segs;
          const uLen = (frac - 0.5) * fp.len;
          const bow = Math.sin(frac * Math.PI) * fp.curve;
          const pe = fp.e0 + cosA * uLen + nx * (uSpan + bow) + (rng() - 0.5) * 2.2;
          const pn = fp.n0 + sinA * uLen + ny * (uSpan + bow) + (rng() - 0.5) * 2.2;
          if (inWetSpot(pe, pn)) {
            if (run.length >= 3) furrows.push({ pts: run, seed: rng(), edge: i === 0 || i === count });
            run = [];
          } else {
            run.push([pe, pn]);
          }
        }
        if (run.length >= 3) furrows.push({ pts: run, seed: rng(), edge: i === 0 || i === count });
      }
    }
    return { puddles, furrows };
  }
  const HOWE_CLOSE = precomputeHoweMireCloseUp();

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
    // Slightly irregular ridge eastings & staggered north/south ends with ±18m hand-pitched jitter + organic cross-lanes
    const ridgeSpecs = [
      { baseE: 331818, nMin: 671565, nMax: 672585, gap1: 671940, gap2: 672295 },
      { baseE: 332004, nMin: 671530, nMax: 672645, gap1: 671815, gap2: 672210 },
      { baseE: 332188, nMin: 671550, nMax: 672625, gap1: 671985, gap2: 672360 },
      { baseE: 332362, nMin: 671540, nMax: 672610, gap1: 672075, gap2: 671770 },
    ];
    for (let r = 0; r < ridgeSpecs.length; r++) {
      const rs = ridgeSpecs[r];
      let n = rs.nMin + rng() * 34;
      let idx = 0;
      while (n < rs.nMax) {
        const nearGap =
          Math.abs(n - rs.gap1) < (20 + rng() * 14) ||
          Math.abs(n - rs.gap2) < (18 + rng() * 14);
        const isLaneGap = nearGap || rng() < 0.16;
        if (!isLaneGap) {
          const contourBow =
            Math.sin((n - 671540) * (0.0036 + r * 0.00035) + r * 0.78) * 46 +
            Math.cos((n - 671820) * 0.0078 + r * 1.35) * 14 +
            (n - 672100) * 0.064;
          const jitterE = (rng() - 0.5) * 36; // ±18 m E hand-pitched scatter
          const jitterN = (rng() - 0.5) * 36; // ±18 m N hand-pitched scatter
          const isPav = (idx + r * 3) % 13 === 0;
          scTents.push({
            ridge: r,
            style: (idx + r + (rng() < 0.3 ? 1 : 0)) % 4,
            pavilion: isPav,
            e: rs.baseE + contourBow + jitterE,
            n: n + jitterN,
            lenM: 23 + rng() * 23,
            hM: 13 + rng() * 12,
            tilt: (rng() - 0.5) * 0.22,
            smoke: rng() < 0.22,
            pennon: isPav,
            seed: rng(),
          });
          idx++;
        }
        n += 16 + rng() * 22;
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

  // 8b. ARCHITECTURAL FIGURE-GROUND PLAN OF MODERN WALLYFORD (Step 11 Today & Split view)
  //     ~52 crisp rectangular housing terraces, L-shaped school campus & playing grounds, and railway station platforms
  //     aligned cleanly along Wallyford's streets around [336601, 671945].
  function precomputeModernWallyfordPlan() {
    const rng = S.mulberry32(15472026);
    const blocks = [];

    function makeRectPoly(ce, cn, wM, hM, angRad) {
      const hw = wM * 0.5, hh = hM * 0.5;
      const c = Math.cos(angRad), s = Math.sin(angRad);
      return [
        [ce + (-hw) * c - (-hh) * s, cn + (-hw) * s + (-hh) * c],
        [ce + ( hw) * c - (-hh) * s, cn + ( hw) * s + (-hh) * c],
        [ce + ( hw) * c - ( hh) * s, cn + ( hw) * s + ( hh) * c],
        [ce + (-hw) * c - ( hh) * s, cn + (-hw) * s + ( hh) * c],
      ];
    }

    // Curated architectural housing terraces & civic blocks aligned to Wallyford's street grid
    const specs = [
      // Main Street / A6094 north & south frontages (west -> east)
      [335985, 672042, 48, 16, -0.06, "terrace"],
      [336065, 672035, 52, 16, -0.06, "terrace"],
      [336145, 672028, 44, 16, -0.06, "terrace"],
      [336278, 672016, 46, 15, -0.08, "terrace"],
      [336425, 671998, 52, 16, -0.08, "terrace"],
      [336518, 671990, 46, 16, -0.08, "terrace"],
      [336668, 671990, 50, 16,  0.04, "terrace"],
      [336765, 671994, 48, 16,  0.04, "terrace"],
      [336862, 671998, 52, 16,  0.05, "terrace"],
      [337035, 672006, 54, 16,  0.06, "terrace"],
      [337138, 672014, 48, 16,  0.14, "terrace"],
      [337236, 672034, 52, 16,  0.22, "terrace"],
      [337345, 672064, 56, 16,  0.24, "terrace"],
      [337458, 672094, 48, 16,  0.25, "terrace"],

      // South side of Main Street & eastern estate
      [336252, 671936, 44, 15, -0.08, "terrace"],
      [336332, 671928, 48, 16, -0.08, "terrace"],
      [336462, 671922, 46, 15, -0.06, "terrace"],
      [336690, 671916, 44, 15,  0.04, "terrace"],
      [336785, 671920, 48, 16,  0.06, "terrace"],
      [336895, 671926, 46, 15,  0.08, "terrace"],
      [337045, 671932, 52, 16,  0.08, "terrace"],
      [337158, 671946, 48, 16,  0.16, "terrace"],
      [337282, 671975, 50, 16,  0.22, "terrace"],

      // Northern residential loop & Mason's Way housing blocks
      [336258, 672105, 42, 15,  1.22, "terrace"],
      [336295, 672172, 44, 15,  1.20, "terrace"],
      [336362, 672258, 56, 16,  0.08, "terrace"],
      [336446, 672268, 54, 16,  0.08, "terrace"],
      [336535, 672276, 56, 16,  0.08, "terrace"],
      [336648, 672278, 52, 16, -0.06, "terrace"],
      [336746, 672252, 54, 16, -0.26, "terrace"],
      [336835, 672222, 50, 16, -0.30, "terrace"],
      [336922, 672185, 42, 16, -0.32, "terrace"],
      [336402, 672085, 46, 15,  0.96, "terrace"],
      [336462, 672070, 44, 15, -0.06, "terrace"],
      [336668, 672075, 48, 16, -0.06, "terrace"],
      [336765, 672068, 46, 15, -0.06, "terrace"],
      [336852, 672072, 44, 15,  0.22, "terrace"],

      // Western lane (between Salter's Road and northern loop)
      [336140, 672272, 46, 15, -0.14, "terrace"],
      [336222, 672260, 44, 15, -0.14, "terrace"],
      [336172, 672188, 46, 15, -0.14, "terrace"],

      // Eastern crescent terraces
      [336958, 672132, 52, 16,  0.46, "terrace"],
      [337052, 672136, 54, 16, -0.14, "terrace"],
      [337148, 672122, 50, 16, -0.16, "terrace"],
      [337242, 672108, 46, 16, -0.16, "terrace"],

      // Southern estate & Futures Way SE housing blocks (east of Salter's Road, clear of railway & memorial)
      [336490, 671812, 46, 15, -0.06, "terrace"],
      [336580, 671802, 44, 15, -0.04, "terrace"],
      [336755, 671780, 48, 16,  0.20, "terrace"],
      [336862, 671808, 50, 16,  0.22, "terrace"],
      [336735, 671665, 44, 16, -0.84, "terrace"],
      [336818, 671570, 48, 16, -0.82, "terrace"],
      [336902, 671625, 46, 16, -0.80, "terrace"],

      // SW Salter's Park cul-de-sac blocks
      [336280, 671775, 42, 15,  0.30, "terrace"],
      [336195, 671760, 40, 15, -0.95, "terrace"],

      // Wallyford Primary School & Community Campus (distinctive architectural L-plan civic block)
      [336562, 672182, 74, 24, -0.04, "school"],
      [336606, 672152, 24, 42, -0.04, "school"],
    ];

    for (let i = 0; i < specs.length; i++) {
      const [e, n, w, h, ang, kind] = specs[i];
      blocks.push({
        e, n, kind,
        pts: makeRectPoly(e, n, w, h, ang),
        order: i / specs.length,
        seed: rng(),
      });
    }

    // Wallyford school playing field / village green quad outline (subtle architectural parcel)
    const schoolGrounds = makeRectPoly(336518, 672190, 128, 72, -0.04);

    // Wallyford Railway Station platforms + footbridge along East Coast Main Line near [336645, 671898]
    let stE = 336660, stN = 671904, stAng = 0.27;
    const rw = S.MODERN_FEATURES && S.MODERN_FEATURES.railway;
    if (rw && rw.length >= 2) {
      let bestI = 0, bestD = 1e9;
      for (let i = 0; i < rw.length - 1; i++) {
        const d = Math.hypot(rw[i][0] - 336665, rw[i][1] - 671905);
        if (d < bestD) { bestD = d; bestI = i; }
      }
      const p0 = rw[bestI], p1 = rw[Math.min(rw.length - 1, bestI + 1)];
      stE = (p0[0] + p1[0]) * 0.5;
      stN = (p0[1] + p1[1]) * 0.5;
      stAng = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    }
    const nx = -Math.sin(stAng), ny = Math.cos(stAng);
    const station = {
      e: stE, n: stN, ang: stAng,
      platNorth: makeRectPoly(stE + nx * 16, stN + ny * 16, 118, 12, stAng),
      platSouth: makeRectPoly(stE - nx * 16, stN - ny * 16, 118, 12, stAng),
      shelter:   makeRectPoly(stE + nx * 27, stN + ny * 27, 32, 13, stAng),
      bridgeA:   [stE - nx * 22, stN - ny * 22],
      bridgeB:   [stE + nx * 22, stN + ny * 22],
    };

    return { blocks, schoolGrounds, station };
  }
  const MODERN_WALLYFORD = precomputeModernWallyfordPlan();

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
    const { width = 1.1, alpha = 0.75, seed = 101, color = "#423C34", color2 = "#5C5449" } = opts || {};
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
      ctx.strokeStyle = color;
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
        ctx.strokeStyle = color2;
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

  // Smooth RGB lerp for shifting iron-gall ink -> pale silver-slate / ivory at dusk
  function mixRgba(r0, g0, b0, r1, g1, b1, t, a) {
    const k = Math.max(0, Math.min(1, t || 0));
    const r = Math.round(r0 + (r1 - r0) * k);
    const g = Math.round(g0 + (g1 - g0) * k);
    const b = Math.round(b0 + (b1 - b0) * k);
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  }

  // Terrain dusk ink: warm iron-gall (#1C1916) -> cool pale silver-slate (180, 198, 220)
  function terrainInk(dusk, a) {
    return mixRgba(28, 25, 22, 180, 198, 220, dusk, a);
  }

  // Folio / caption dusk ink: snaps crisply at dusk = 0.48 (NEVER muddy mid-grey on grey paper!)
  function folioInk(dusk, a) {
    const al = Math.max(0, Math.min(1, a));
    return (dusk || 0) >= 0.48
      ? `rgba(237, 228, 208, ${al.toFixed(3)})`
      : `rgba(28, 25, 22, ${al.toFixed(3)})`;
  }

  // Clean rectangular soft-edge rag-paper clearing (#EDE4D0, zero dark smudge!) so ink text stays sharp over hatching/smoke
  function paintSoftRagClearing(ctx, x, y, w, h, alpha, feather, clipRect) {
    const a = Math.max(0, Math.min(1, alpha || 0.86));
    const f = Math.max(4, feather || 14);
    ctx.save();
    if (clipRect) {
      ctx.beginPath();
      ctx.rect(clipRect.left, clipRect.top, clipRect.right - clipRect.left, clipRect.bottom - clipRect.top);
      ctx.clip();
    }
    const colSolid = `rgba(237, 228, 208, ${a.toFixed(3)})`;
    const colZero  = "rgba(237, 228, 208, 0)";

    // Flat luminous core
    ctx.fillStyle = colSolid;
    ctx.fillRect(x, y, w, h);

    // 4 non-overlapping feathered edges
    let g = ctx.createLinearGradient(0, y, 0, y - f);
    g.addColorStop(0, colSolid); g.addColorStop(1, colZero);
    ctx.fillStyle = g;
    ctx.fillRect(x, y - f, w, f);

    g = ctx.createLinearGradient(0, y + h, 0, y + h + f);
    g.addColorStop(0, colSolid); g.addColorStop(1, colZero);
    ctx.fillStyle = g;
    ctx.fillRect(x, y + h, w, f);

    g = ctx.createLinearGradient(x, 0, x - f, 0);
    g.addColorStop(0, colSolid); g.addColorStop(1, colZero);
    ctx.fillStyle = g;
    ctx.fillRect(x - f, y, f, h);

    g = ctx.createLinearGradient(x + w, 0, x + w + f, 0);
    g.addColorStop(0, colSolid); g.addColorStop(1, colZero);
    ctx.fillStyle = g;
    ctx.fillRect(x + w, y, f, h);

    // 4 radial corner quadrants matching edge gradients seamlessly
    const corners = [
      [x, y, x - f, y - f],
      [x + w, y, x + w, y - f],
      [x, y + h, x - f, y + h],
      [x + w, y + h, x + w, y + h],
    ];
    for (let i = 0; i < 4; i++) {
      const [cx, cy, rx, ry] = corners[i];
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, f);
      rg.addColorStop(0, colSolid);
      rg.addColorStop(1, colZero);
      ctx.fillStyle = rg;
      ctx.fillRect(rx, ry, f, f);
    }
    ctx.restore();
  }

  // Screen-space cast-shadow vector from state.shadowVecWorld (world +N is screen -Y)
  function shadowScreenDir(state) {
    const sv = (state && state.shadowVecWorld) || [-1.0, -0.28];
    const light = (state && state.light) || {};
    const overcast = light.overcastMix || 0;
    const dusk = light.duskMix || 0;
    const strength = Math.max(0, (1 - overcast * 0.72) * (1 - dusk * 0.92));
    return { sx: sv[0] * 2.25, sy: -sv[1] * 2.05, strength };
  }

  // Slice any polyline (world or screen) to progress frac in [0, 1] by cumulative arc length
  function slicePolylineByArc(pts, frac) {
    if (!pts || pts.length < 2 || frac <= 0) return { pts: [], head: pts && pts[0] ? pts[0] : null, angle: 0 };
    if (frac >= 0.999) {
      const a = pts[pts.length - 2], b = pts[pts.length - 1];
      return { pts, head: b, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    }
    const lens = new Float64Array(pts.length);
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      lens[i] = total;
    }
    const target = total * frac;
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (lens[i] <= target) {
        out.push(pts[i]);
      } else {
        const segLen = Math.max(1e-6, lens[i] - lens[i - 1]);
        const u = (target - lens[i - 1]) / segLen;
        const hx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u;
        const hy = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u;
        out.push([hx, hy]);
        const ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
        return { pts: out, head: [hx, hy], angle: ang };
      }
    }
    const last = pts[pts.length - 1], prev = pts[pts.length - 2];
    return { pts: out, head: last, angle: Math.atan2(last[1] - prev[1], last[0] - prev[0]) };
  }

  function drawUprightTree(ctx, proj, tr, knowMix, dusk, shDir) {
    const [x, y] = proj.toXY(tr.e, tr.n);
    const sc = figScale(proj.pxPerM);
    const h = Math.max(2.6, tr.hM * proj.pxPerM * 0.92);
    const w = Math.max(2.4, tr.wM * proj.pxPerM * 0.96);
    const paintKeep = (1 - knowMix) * (1 - (dusk || 0) * 0.85);
    const rng = S.mulberry32(Math.floor(tr.seed * 88891));
    const sv = shDir || { sx: -1.95, sy: 0.42, strength: 1 };

    ctx.save();
    if (paintKeep > 0.04 && sv.strength > 0.04) {
      const shX = sv.sx * h * 0.86, shY = sv.sy * h * 0.72;
      const g = ctx.createLinearGradient(x, y, x + shX, y + shY);
      g.addColorStop(0.0, `rgba(26, 48, 76, ${(0.20 * paintKeep * sv.strength).toFixed(3)})`);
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
    ctx.strokeStyle = isKnow ? "rgba(92, 84, 72, 0.34)" : mixRgba(50, 39, 29, 152, 174, 200, dusk || 0, 0.82 - (dusk || 0) * 0.48);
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
    if (knowMix < 0.65 && paintKeep > 0.06) {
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
    ctx.strokeStyle = isKnow ? "rgba(92, 84, 72, 0.34)" : mixRgba(38, 32, 24, 152, 174, 200, dusk || 0, 0.58 - (dusk || 0) * 0.34);
    ctx.lineWidth = Math.max(0.42, (isKnow ? 0.50 : 0.62) * sc);
    ctx.beginPath();
    for (const pf of puffs) {
      ctx.moveTo(x + pf.ox - pf.rx * 0.85, y + pf.oy + pf.ry * 0.35);
      ctx.quadraticCurveTo(x + pf.ox - pf.rx * 0.95, y + pf.oy - pf.ry * 0.75, x + pf.ox + pf.rx * 0.25, y + pf.oy - pf.ry * 0.85);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCottage(ctx, proj, c, knowMix, dusk, shDir) {
    const [x, y] = proj.toXY(c.e, c.n);
    const sc = figScale(proj.pxPerM);
    const rng = S.mulberry32(Math.floor(c.seed * 99991 + c.e));
    const isStepped = (!c.longBarn && c.seed < 0.38);
    const hasWing = (!c.longBarn && c.seed > 0.56);
    const w = Math.max(2.3, c.wM * proj.pxPerM * (c.longBarn ? 0.54 : (isStepped ? 0.32 : 0.39)) * (0.86 + rng() * 0.30));
    const h = Math.max(2.1, c.hM * proj.pxPerM * (c.longBarn ? 0.32 : (isStepped ? 0.54 : 0.39)) * (0.86 + rng() * 0.28));
    const d = dusk || 0;
    const paintKeep = (1 - knowMix) * (1 - d * 0.86);
    const roofH = h * (c.longBarn ? 0.52 : (isStepped ? 0.88 : (c.gablePitch || 0.72)));
    const tilt = (rng() - 0.5) * 0.06;
    const sv = shDir || { sx: -2.25, sy: 0.54, strength: 1 };

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // Dynamic solar cast shadow (soft tapered wash)
    if (paintKeep > 0.05 && sv.strength > 0.05) {
      const shX = sv.sx * (h + roofH) * 0.96;
      const shY = sv.sy * (h + roofH) * 0.82;
      const sg = ctx.createLinearGradient(0, 0, shX, shY);
      sg.addColorStop(0.0, `rgba(24, 48, 80, ${(0.24 * paintKeep * sv.strength).toFixed(3)})`);
      sg.addColorStop(1.0, "rgba(24, 48, 80, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-w, 0); ctx.lineTo(-w + shX, shY);
      ctx.lineTo(w * 0.28 + shX * 0.84, shY + h * 0.36); ctx.lineTo(w, 0.3);
      ctx.closePath();
      ctx.fill();
    }

    const jL = (rng() - 0.5) * 0.32 * sc, jR = (rng() - 0.5) * 0.32 * sc;
    if (knowMix < 0.65 && paintKeep > 0.05) {
      const wallCol = isStepped
        ? `rgba(212, 196, 164, ${0.96 * paintKeep})`
        : (c.longBarn ? `rgba(198, 180, 148, ${0.95 * paintKeep})` : `rgba(220, 206, 176, ${0.96 * paintKeep})`);
      ctx.fillStyle = wallCol;
      ctx.beginPath();
      ctx.moveTo(-w + jL, 0); ctx.lineTo(-w, -h); ctx.lineTo(w, -h + jR); ctx.lineTo(w - jL, 0.2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(64, 54, 42, ${0.30 * paintKeep})`;
      ctx.beginPath();
      ctx.moveTo(-w + jL, 0); ctx.lineTo(-w, -h); ctx.lineTo(-w * 0.08, -h); ctx.lineTo(-w * 0.08, 0.1);
      ctx.closePath(); ctx.fill();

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
      ctx.fillStyle = `rgba(34, 28, 22, ${0.28 * paintKeep})`;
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

    const inkC = knowMix > 0.5 ? "rgba(28, 25, 22, 0.88)" : mixRgba(32, 26, 20, 175, 194, 218, d, 0.84 - d * 0.42);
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

    if (c.smoke && paintKeep > 0.25 && d < 0.3) {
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
  // Overview: unified golden-barley pitched gables with sunlit eastern faces & wave-folding animation in Step 4!
  // Close-up: Jacques Callot hand-etched weathered linen tents, guy-ropes, hand-hatched folds & etched ink-curl wood-smoke!
  function drawUprightTent(ctx, proj, t, isScots, knowMix, isPortrait, foldFrac, alphaMul, shDir) {
    const [tx, ty] = proj.toXY(t.e, t.n);
    const isClose = proj.spanE < 1100;
    const sc = figScale(proj.pxPerM);
    const f = Math.max(0, Math.min(1, foldFrac || 0));
    const aMul = alphaMul !== undefined ? alphaMul : 1;
    const paintKeep = (1 - knowMix) * aMul;
    const style = t.style || 0;
    const sv = shDir || { sx: -2.25, sy: 0.54, strength: 1 };

    if (knowMix > 0.6 || paintKeep < 0.03) return;

    ctx.save();
    ctx.translate(tx, ty);

    // ── OVERVIEW / MOBILE BARLEY-RIDGE & PRESTONPANS PAVILION CARTOGRAPHIC RENDERING ──
    if (!isClose) {
      if (t.tilt) ctx.rotate(t.tilt);
      const enBoost = isScots ? 1.0 : 1.12;
      const w = (isPortrait
        ? Math.max(2.1, t.lenM * proj.pxPerM * 0.28 * enBoost)
        : Math.max(3.3, t.lenM * proj.pxPerM * 0.38 * enBoost)) * (1 + f * 0.16);
      const baseH = isPortrait
        ? Math.max(1.9, t.hM * proj.pxPerM * 0.34 * enBoost)
        : Math.max(3.0, t.hM * proj.pxPerM * 0.44 * enBoost);
      const h = baseH * Math.max(0.10, 1 - f * 0.90);
      const isPav = !!t.pavilion;

      // Once nearly flat (f > 0.78), render a struck/folded linen bundle & faint peg marks on the grass
      if (f > 0.78) {
        const flatA = paintKeep * (1 - (f - 0.78) * 1.4);
        if (flatA > 0.03) {
          ctx.fillStyle = isScots ? `rgba(214, 190, 134, ${(0.72 * flatA).toFixed(3)})` : `rgba(232, 222, 198, ${(0.72 * flatA).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0.2, w * 0.85, Math.max(0.7, baseH * 0.20), 0.06, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(54, 44, 32, ${(0.45 * flatA).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.35, 0.46 * sc);
          ctx.beginPath();
          ctx.moveTo(-w * 0.82, 0.3); ctx.lineTo(w * 0.82, 0.2);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // Dynamic solar cast shadow shrinking as tent folds
      if (paintKeep > 0.05 && sv.strength > 0.05) {
        const shX = sv.sx * h * (isPav ? 1.24 : 0.96);
        const shY = sv.sy * h * (isPav ? 1.15 : 0.88);
        ctx.fillStyle = `rgba(22, 44, 76, ${((isScots ? 0.24 : 0.22) * paintKeep * sv.strength * (1 - f * 0.8)).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-w * 0.95, 0.4);
        ctx.lineTo(-w * 0.45 + shX, shY);
        ctx.lineTo( w * 0.55 + shX * 0.86, shY + h * 0.24);
        ctx.lineTo( w * 0.95, 0.4);
        ctx.closePath();
        ctx.fill();
      }

      if (isPav) {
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
        if (f < 0.45) { ctx.moveTo(0, -ph * 1.28); ctx.lineTo(0, -ph * 1.72); }
        ctx.stroke();
        if (f < 0.45) {
          ctx.strokeStyle = isScots ? `rgba(31, 63, 99, ${0.86 * paintKeep * (1 - f * 2)})` : `rgba(163, 48, 31, ${0.86 * paintKeep * (1 - f * 2)})`;
          ctx.lineWidth = Math.max(0.55, 0.72 * sc);
          ctx.beginPath(); ctx.moveTo(0, -ph * 1.70); ctx.lineTo(-pw * 0.72, -ph * 1.54); ctx.stroke();
        }
      } else {
        const rOff = (style % 2 === 0 ? 0.34 : -0.26) * w;
        const rLift = -0.22 * h;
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
        ctx.fillStyle = `rgba(74, 62, 46, ${0.34 * paintKeep})`;
        ctx.beginPath();
        ctx.moveTo(-w * 0.92, 0.3);
        ctx.lineTo(-w * 0.14, -h);
        ctx.lineTo( w * 0.12, 0.3);
        ctx.closePath();
        ctx.fill();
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

    // ── 300 m CLOSE-UP: JACQUES CALLOT HAND-ETCHED WEATHERED LINEN TENTS & ETCHED SMOKE CURLS ──
    const enBoost = isScots ? 1.0 : 1.14;
    const h = Math.max(3.2, t.hM * proj.pxPerM * 0.48 * enBoost) * Math.max(0.12, 1 - f * 0.88);
    const w = Math.max(3.0, t.lenM * proj.pxPerM * 0.34 * enBoost) * (1 + f * 0.14);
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
  function drawHandShip(ctx, proj, sh, knowMix, isPortrait, shipOpts) {
    const o = shipOpts || {};
    const shipAlpha = o.alpha !== undefined ? o.alpha : 1;
    if (shipAlpha < 0.02) return;
    const slideE = o.slideE || 0;
    const [sx, baseSy] = proj.toXY(sh.e + slideE, sh.n);
    const sc = sh.scale * figScale(proj.pxPerM) * (isPortrait ? 1.38 : 1.0);
    const wt = o.wallTime || 0;
    const bobY = o.reducedMotion ? 0 : Math.sin(wt * 1.32 + sh.seed * 6.28) * 0.55 * sc;
    const roll = o.reducedMotion ? 0 : Math.sin(wt * 0.92 + sh.seed * 11.4) * 0.026;
    const sy = baseSy + bobY;
    const paintKeep = 1 - knowMix;
    const isKnow = knowMix > 0.5;
    const dusk = isKnow ? 0 : (o.dusk || 0);

    ctx.save();
    ctx.globalAlpha = shipAlpha;
    ctx.translate(sx, sy);

    const isCarrack = sh.hullStyle === 0;
    const isPinnace = sh.hullStyle === 1;
    const isGalley  = sh.galley;
    const isHoy     = !isCarrack && !isPinnace && !isGalley;
    const hLen = (isGalley ? 11.4 : (isCarrack ? 10.2 : (isPinnace ? 8.3 : 6.9))) * sc;
    const hH   = (isGalley ? 1.65 : (isCarrack ? 4.05 : (isPinnace ? 2.75 : 2.95))) * sc;

    // Subtle Step 5 firing galley wake & attention halo ring on sea
    if (o.isFiringStep5 && isGalley && !isKnow) {
      ctx.strokeStyle = `rgba(163, 48, 31, ${(0.28 * paintKeep).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.55, 0.72 * sc);
      ctx.beginPath();
      ctx.ellipse(0, hH * 0.55, hLen * 1.48, hH * 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Fine broken horizontal copperplate waterline reflection strokes
    if (paintKeep > 0.05) {
      ctx.strokeStyle = mixRgba(34, 58, 76, 150, 174, 200, dusk, 0.24 * paintKeep * (1 - dusk * 0.35));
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

    // Genuine tide-swing diversity: varied headings & gentle keel roll
    const swingFlip = ((Math.round(sh.e * 7 + sh.n * 3) % 3) === 0 && !isGalley) ? -sh.headingFlip : sh.headingFlip;
    ctx.scale(swingFlip, 1);
    ctx.rotate(sh.heel * 0.92 + (sh.yaw || 0) * 0.24 + roll);

    // Loose double-pass 2B graphite marine sketch in Know mode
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

  // 11. FAR-LOD CRISP LOCAL GROUND-CONTACT INK (OVERVIEW spanE > 4500 ONLY; ZERO RADIAL BLUSH IN STEPS 6-9!)
  function drawFarArmyMasses(ctx, proj, W, H, state, knowMix, isClose) {
    const light = (state && state.light) || {};
    const armAlpha = light.armiesAlpha !== undefined ? light.armiesAlpha : 1;
    const dusk = knowMix > 0.5 ? 0 : (light.duskMix || 0);
    const step = (state && state.step) || 3;
    // ZERO radial blush at spanE <= 4500 or anywhere in Steps 6-9!
    if (isClose || proj.spanE <= 4500 || (step >= 6 && step <= 9) || knowMix > 0.85 || armAlpha < 0.03 || dusk > 0.85) return;
    const paintKeep = (1 - knowMix) * armAlpha * (1 - dusk * 0.88) * (1 - (light.smokeLevel || 0) * 0.42);
    if (paintKeep < 0.03) return;
    const pxM = proj.pxPerM;
    const sv = shadowScreenDir(state);

    // Subtle crisp local ground-contact ink directly under compact blocks (ZERO radial airbrush blush!)
    function drawCompactGroundInk(spts, localAlpha, seed) {
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (let i = 0; i < spts.length; i++) {
        const p = spts[i];
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      if (maxX < -20 || minX > W + 20 || maxY < -20 || minY > H + 20) return;
      const a = paintKeep * localAlpha;
      if (a < 0.03) return;

      const cx = (minX + maxX) * 0.5;
      const cy = (minY + maxY) * 0.5;
      const shX = sv.strength > 0.05 ? sv.sx * 6.5 * pxM : 0;
      const shY = sv.strength > 0.05 ? sv.sy * 5.2 * pxM : 0;

      // Crisp local neutral umber ground-contact footprint (no pink/red wash!)
      ctx.beginPath();
      for (let i = 0; i < spts.length; i++) {
        const px = cx + (spts[i][0] - cx) * 0.86 + shX;
        const py = cy + (spts[i][1] - cy) * 0.82 + shY;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(46, 39, 31, ${(0.085 * a).toFixed(4)})`;
      ctx.fill();

      // Tiny crisp drypoint ground-contact ticks along the shadow edge
      const rng = S.mulberry32(seed);
      ctx.strokeStyle = `rgba(38, 32, 24, ${(0.18 * a).toFixed(4)})`;
      ctx.lineWidth = 0.55;
      ctx.lineCap = "round";
      ctx.beginPath();
      const spanW = Math.max(4, (maxX - minX) * 0.72);
      const nTicks = Math.max(2, Math.min(7, Math.round(spanW / 6)));
      for (let k = 0; k < nTicks; k++) {
        const u = (k / Math.max(1, nTicks - 1)) - 0.5;
        const tx = cx + u * spanW + shX * 0.8 + (rng() - 0.5) * 1.6;
        const ty = maxY * 0.85 + cy * 0.15 + shY + (rng() - 0.5) * 1.2;
        ctx.moveTo(tx - 1.6, ty);
        ctx.lineTo(tx + 1.6, ty + 0.35);
      }
      ctx.stroke();
    }

    ctx.save();
    if (state && state.T < 88.5) {
      for (let i = 0; i < ARMY_FOOTPRINTS.length; i++) {
        const sh = ARMY_FOOTPRINTS[i];
        const spts = sh.pts.map(([e, n]) => proj.toXY(e, n));
        drawCompactGroundInk(spts, 1.0, 3100 + i * 29);
      }
    } else if (state && state.groups) {
      let gi = 0;
      for (const [gid, g] of Object.entries(state.groups)) {
        if (!g || !g.visible || !g.blocks || !g.blocks.length || g.alpha < 0.04) continue;
        for (let bi = 0; bi < g.blocks.length; bi++) {
          const b = g.blocks[bi];
          const [bx, by] = proj.toXY(b[0], b[1]);
          if (bx < -20 || bx > W + 20 || by < -20 || by > H + 20) continue;
          const r = Math.max(2.2, 20 * pxM);
          const rect = [[bx - r, by - r * 0.7], [bx + r, by - r * 0.7], [bx + r, by + r * 0.7], [bx - r, by + r * 0.7]];
          drawCompactGroundInk(rect, g.alpha * 0.75, 3400 + gi * 41 + bi * 7);
        }
        gi++;
      }
    }
    ctx.restore();
  }

  // Shared height/rect helpers for "How do we know?" bare-paper clearings so unit labels NEVER collide with them
  function measureKnowBulletHeight(ctx, list, maxW, lineH, font) {
    ctx.save();
    ctx.font = font;
    const indent = 13;
    let total = 0;
    for (let i = 0; i < list.length; i++) {
      const words = String(list[i] || "").split(" ");
      let line = "", lines = 0;
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > (maxW - indent) && line) {
          lines++;
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines++;
      total += lines * lineH + 2.5;
    }
    ctx.restore();
    return total;
  }

  function getKnowNoteRects(ctx, W, H, state, isPortrait) {
    if (isPortrait) return [];
    const h = (state && state.honesty) || S.STEP3_HONESTY;
    const pl = S.getPlateRect(W, H);
    const step = (state && state.step) || 3;
    const bodyFont = '11.8px "IM Fell English", serif';

    const kX = pl.left + 22;
    const kW = Math.min(350, Math.max(260, W * 0.25));
    const yK0 = pl.top + 18;
    const knownList = h.known || [];
    const leftH = 13 + 30 + 18 + 22 + 7 + 16 + measureKnowBulletHeight(ctx, knownList, kW, 14.2, bodyFont) + 10;

    const gW = Math.min(360, Math.max(270, W * 0.255));
    const gX = pl.right - gW - 22;
    const yG0 = (step <= 3) ? (pl.top + 286) : (pl.top + 18);
    const guessList = h.guess || h.guessing || [];
    const rightH = 7 + 16 + measureKnowBulletHeight(ctx, guessList, gW, 14.2, bodyFont) + 10;

    return [
      [kX - 12, yK0 - 8, kX + kW + 12, yK0 - 8 + leftH + 14],
      [gX - 12, yG0 - 8, gX + gW + 12, yG0 - 8 + rightH + 14],
    ];
  }

  // 12. ARCHITECTURAL 2B GRAPHITE SKETCHBOOK OVERLAY IN "HOW DO WE KNOW?" MODE — DYNAMIC FOR EVERY STEP 1-11!
  function drawKnowArmyFootprints(ctx, proj, W, H, state, knowMix, sc) {
    if (knowMix < 0.14) return;
    const ka = Math.max(0, Math.min(1, (knowMix - 0.14) / 0.70));
    const light = (state && state.light) || {};
    const step = (state && state.step) || 3;
    const ksc = Math.min(1.35, sc);
    const isPortrait = H > W * 1.05;
    const noteRects = getKnowNoteRects(ctx, W, H, state, isPortrait);

    function hitsKnowNote(x0, y0, x1, y1, pad) {
      const p = pad !== undefined ? pad : 20;
      for (let i = 0; i < noteRects.length; i++) {
        const r = noteRects[i];
        if (x1 >= r[0] - p && x0 <= r[2] + p && y1 >= r[1] - p && y0 <= r[3] + p) return true;
      }
      return false;
    }

    function makeLiveBlockPoly(cx, cy, halfE, halfN, rotRad, seed) {
      const r = S.mulberry32(seed);
      const corners = [[-halfE, -halfN], [halfE, -halfN], [halfE, halfN], [-halfE, halfN]];
      const pts = [];
      const cosR = Math.cos(rotRad), sinR = Math.sin(rotRad);
      for (let e = 0; e < 4; e++) {
        const a = corners[e], b = corners[(e + 1) % 4];
        for (let s = 0; s < 4; s++) {
          const t = s / 4;
          const wob = (s === 0) ? 0 : (r() - 0.5) * 6;
          const lx = a[0] + (b[0] - a[0]) * t + (e % 2 === 1 ? wob : 0);
          const ly = a[1] + (b[1] - a[1]) * t + (e % 2 === 0 ? wob : 0);
          pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
        }
      }
      return pts;
    }

    function drawOpenArrowhead(tipX, tipY, angRad, sizePx, alpha, rgb) {
      const spread = 0.46;
      const b1x = tipX - Math.cos(angRad - spread) * sizePx;
      const b1y = tipY - Math.sin(angRad - spread) * sizePx;
      const b2x = tipX - Math.cos(angRad + spread) * sizePx;
      const b2y = tipY - Math.sin(angRad + spread) * sizePx;
      ctx.save();
      ctx.strokeStyle = `rgba(${rgb || "110, 102, 92"}, ${(alpha * ka).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.80, 1.00 * ksc);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(b1x, b1y);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(b2x, b2y);
      ctx.stroke();
      ctx.restore();
    }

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

      ctx.fillStyle = `rgba(110, 102, 92, ${(0.045 * ka).toFixed(3)})`;
      ctx.fill();

      ctx.lineCap = "round";
      for (let d = -diag; d <= diag; d += stepPx) {
        const wob = (rng() - 0.5) * 1.4 * ksc;
        const bx = cx + nx * (d + wob), by = cy + ny * (d + wob);
        const hL = diag * (0.76 + rng() * 0.34);
        ctx.strokeStyle = `rgba(110, 102, 92, ${((alphaBase + rng() * 0.12) * ka).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.36, (0.44 + rng() * 0.24) * ksc);
        ctx.beginPath();
        ctx.moveTo(bx - cosA * hL, by - sinA * hL);
        ctx.quadraticCurveTo(bx + nx * (rng() - 0.5) * 1.2 * ksc, by + ny * (rng() - 0.5) * 1.2 * ksc, bx + cosA * hL, by + sinA * hL);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Step 7 specialized pale-pencil Scottish pike square with tiny crossed-pike hatching & bristling east front
    function drawSketchedPikeSquare(cx, cy, hE, hN, rotRad, localA, seed, labelText) {
      const polyW = makeLiveBlockPoly(cx, cy, hE, hN, rotRad, seed);
      const spts = polyW.map(([e, n]) => proj.toXY(e, n));
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const p of spts) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      if (maxX < -30 || minX > W + 30 || maxY < -30 || minY > H + 30) return;

      const effA = ka * localA;
      if (effA < 0.04) return;
      const rng = S.mulberry32(seed + 409);

      // Whisper-light paper-graphite wash inside compact pike square
      ctx.save();
      ctx.beginPath();
      spts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.closePath();
      ctx.fillStyle = `rgba(110, 102, 92, ${(0.032 * effA).toFixed(3)})`;
      ctx.fill();
      ctx.restore();

      // Delicate pale-graphite sketched square perimeter (clearly distinct from dark solid-ink known terrain!)
      for (let edge = 0; edge < 4; edge++) {
        const i0 = edge * 4;
        const sidePts = [];
        for (let k = 0; k <= 4; k++) sidePts.push(spts[(i0 + k) % spts.length]);
        drawGraphitePath(ctx, sidePts, {
          width: Math.max(0.65, 0.84 * ksc),
          alpha: 0.42 * effA,
          color: "#6E665C",
          color2: "#8E867B",
          seed: seed + edge * 13,
        });
      }

      // Tiny crossed-pike ('x') pale-graphite hatching neatly spaced inside the pike square
      const [scx, scy] = proj.toXY(cx, cy);
      const pw = Math.max(18, maxX - minX);
      const ph = Math.max(18, maxY - minY);
      const cols = Math.max(3, Math.min(7, Math.round(pw / (24 * ksc))));
      const rows = Math.max(3, Math.min(6, Math.round(ph / (22 * ksc))));

      ctx.save();
      ctx.beginPath();
      spts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.closePath();
      ctx.clip();

      ctx.strokeStyle = `rgba(110, 102, 92, ${(0.34 * effA).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.46, 0.58 * ksc);
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const u = (c + 0.5) / cols - 0.5;
          const v = (r + 0.5) / rows - 0.5;
          const px = scx + u * pw * 0.80 + (rng() - 0.5) * 3.5;
          const py = scy + v * ph * 0.78 + (rng() - 0.5) * 3.5;
          const arm = (3.4 + rng() * 1.4) * ksc;
          ctx.moveTo(px - arm, py - arm * 0.75); ctx.lineTo(px + arm, py + arm * 0.75);
          ctx.moveTo(px - arm * 0.85, py + arm * 0.80); ctx.lineTo(px + arm * 0.85, py - arm * 0.80);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Bristling lowered 5 m pike tips sketched in pale graphite along the eastern facing edge of the square
      const eastEdgeStart = 4; // corners[1] -> corners[2] is the eastern face
      ctx.save();
      ctx.strokeStyle = `rgba(110, 102, 92, ${(0.42 * effA).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.48, 0.62 * ksc);
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let k = 0; k <= 4; k++) {
        const p = spts[(eastEdgeStart + k) % spts.length];
        for (let sub = 0; sub < 2; sub++) {
          const pNext = spts[(eastEdgeStart + Math.min(4, k + 1)) % spts.length];
          const f = sub * 0.5;
          if (k === 4 && sub > 0) continue;
          const bx = p[0] + (pNext[0] - p[0]) * f;
          const by = p[1] + (pNext[1] - p[1]) * f;
          const pLen = (8.5 + rng() * 4.5) * ksc;
          const dy = (rng() - 0.5) * 3.2 * ksc;
          ctx.moveTo(bx - 1.5 * ksc, by);
          ctx.lineTo(bx + pLen, by + dy - 1.2 * ksc);
        }
      }
      ctx.stroke();

      // Small quiet italic graphite division name beneath square — skip if inside or within 20px of WHAT WE KNOW / GUESSING boxes!
      if (labelText && scx > 90 && scx < W - 90 && scy > 60 && scy < H - 80) {
        const lblFont = `italic ${Math.round(11.2 * Math.min(1.15, ksc))}px "IM Fell English", serif`;
        ctx.font = lblFont;
        const tw = ctx.measureText(labelText).width;
        const ly = maxY + 4;
        if (!hitsKnowNote(scx - tw * 0.5, ly, scx + tw * 0.5, ly + 15, 20)) {
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.lineJoin = "round";
          ctx.strokeStyle = "rgba(237, 228, 208, 0.92)";
          ctx.lineWidth = 2.6;
          ctx.strokeText(labelText, scx, ly);
          ctx.fillStyle = `rgba(98, 90, 80, ${(0.78 * effA).toFixed(3)})`;
          ctx.fillText(labelText, scx, ly);
        }
      }
      ctx.restore();
    }

    function drawDraftedFootprint(sh, si, localA) {
      const spts = sh.pts.map(([e, n]) => proj.toXY(e, n));
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const p of spts) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      if (maxX < -20 || minX > W + 20 || maxY < -20 || minY > H + 20) return;

      const effA = ka * localA;
      if (effA < 0.04) return;
      const rng = S.mulberry32(9900 + si * 37);
      const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
      const rx = Math.max(6, (maxX - minX) * 0.48);
      const ry = Math.max(6, (maxY - minY) * 0.48);
      const col = "110, 102, 92";

      drawBlockRankHatch(spts, sh.rot || 0, rng, Math.max(3.2, 4.2 * ksc), 0.11 * localA);
      for (let edge = 0; edge < 4; edge++) {
        const i0 = edge * 4;
        const sidePts = [];
        for (let k = 0; k <= 4; k++) sidePts.push(spts[(i0 + k) % spts.length]);
        drawGraphitePath(ctx, sidePts, { width: Math.max(0.56, 0.72 * ksc), alpha: 0.44 * effA, color: "#6E665C", color2: "#8E867B", seed: 4200 + si * 31 + edge * 7 });
      }

      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(${col}, ${(0.42 * effA).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.38, 0.48 * ksc);
      const nTicks = Math.max(4, Math.min(18, Math.round((rx * ry) / (46 * ksc * ksc))));
      ctx.beginPath();
      for (let t = 0; t < nTicks; t++) {
        const tx = cx + (rng() - 0.5) * rx * 1.25;
        const ty = cy + (rng() - 0.5) * ry * 1.15;
        if (sh.isCav) {
          ctx.moveTo(tx - 1.5 * ksc, ty + 0.4 * ksc);
          ctx.quadraticCurveTo(tx, ty - 1.1 * ksc, tx + 1.6 * ksc, ty + 0.4 * ksc);
          ctx.moveTo(tx + 0.2 * ksc, ty - 0.4 * ksc);
          ctx.lineTo(tx - 2.0 * ksc, ty - 5.0 * ksc);
        } else {
          const lean = (sh.isScots ? 1.0 : -1.0) * ksc + (rng() - 0.5) * 0.6 * ksc;
          ctx.moveTo(tx, ty + 0.8 * ksc);
          ctx.lineTo(tx + lean, ty - (4.4 + rng() * 2.2) * ksc);
        }
      }
      ctx.stroke();

      if (rx > 7 * ksc || ry > 7 * ksc) {
        const bx = cx, by = cy - ry * 0.14;
        ctx.strokeStyle = `rgba(${col}, ${(0.54 * effA).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.54, 0.68 * ksc);
        ctx.beginPath();
        ctx.moveTo(bx, by + 2.6 * ksc); ctx.lineTo(bx + 0.2 * ksc, by - 11.0 * ksc);
        ctx.quadraticCurveTo(bx - 4.4 * ksc, by - 11.8 * ksc, bx - 8.2 * ksc, by - 9.2 * ksc);
        ctx.lineTo(bx - 5.6 * ksc, by - 7.1 * ksc);
        ctx.lineTo(bx - 8.4 * ksc, by - 5.0 * ksc);
        ctx.quadraticCurveTo(bx - 4.0 * ksc, by - 6.0 * ksc, bx + 0.1 * ksc, by - 5.4 * ksc);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();

    // A. Dynamic 2B graphite battle-blocks for whichever step has armies (Steps 3-9)
    if ((light.armiesAlpha || 0) > 0.05 && state && state.groups) {
      if (step === 3) {
        for (let si = 0; si < ARMY_FOOTPRINTS.length; si++) {
          drawDraftedFootprint(ARMY_FOOTPRINTS[si], si, light.armiesAlpha);
        }
      } else if (step === 7) {
        // STEP 7 KNOW MODE OVERHAUL: pale-graphite pike squares with tiny crossed-pike hatching
        // & curved pale-graphite cavalry charge sweeps with open arrowheads (contrasting crisply with dark solid-ink known terrain!)
        let si = 0;
        const scLabels = { angus: "Angus’s pike square (guessed)", arran: "Arran", huntly: "Huntly" };
        for (const [gid, g] of Object.entries(state.groups)) {
          if (!g || !g.visible || !g.blocks || !g.blocks.length || g.alpha < 0.04) continue;
          const meta = S.BD.groups[gid];
          if (!meta) continue;
          const isScots = meta.side === "Scots";
          const isCav = ["prick", "lancer", "border", "spanish"].includes(meta.kind);

          let minE = 1e9, maxE = -1e9, minN = 1e9, maxN = -1e9;
          for (const b of g.blocks) {
            if (b[0] < minE) minE = b[0]; if (b[0] > maxE) maxE = b[0];
            if (b[1] < minN) minN = b[1]; if (b[1] > maxN) maxN = b[1];
          }
          const cx = (minE + maxE) * 0.5, cy = (minN + maxN) * 0.5;

          if (isScots) {
            // Compact sketched pike square tightly fitted to the Scottish division
            const hE = Math.min(82, Math.max(38, (maxE - minE) * 0.48 + 18));
            const hN = Math.min(72, Math.max(36, (maxN - minN) * 0.48 + 16));
            drawSketchedPikeSquare(cx, cy, hE, hN, 0.05, g.alpha, 7700 + si * 53, scLabels[gid] || "");
          } else if (gid === "grey") {
            // Lord Grey's horse: compact pale-graphite sketched squadron rings (charge sweeps drawn cleanly below!)
            const nSq = Math.min(3, g.blocks.length);
            for (let q = 0; q < nSq; q++) {
              const b = g.blocks[Math.floor((q * g.blocks.length) / nSq)];
              const [qx, qy] = proj.toXY(b[0], b[1]);
              if (qx < -40 || qx > W + 40 || qy < -40 || qy > H + 40) continue;
              const rx = Math.max(12, 26 * proj.pxPerM);
              const ry = Math.max(8, 16 * proj.pxPerM);
              const ringPts = [];
              for (let k = 0; k <= 14; k++) {
                const th = (k / 14) * Math.PI * 2;
                ringPts.push([qx + Math.cos(th) * rx, qy + Math.sin(th) * ry]);
              }
              drawGraphitePath(ctx, ringPts, {
                width: Math.max(0.58, 0.72 * ksc),
                alpha: 0.36 * ka * g.alpha,
                color: "#6E665C",
                color2: "#8E867B",
                seed: 8740 + q * 19,
              });
            }
          } else if (!isCav) {
            // Compact pale-graphite outline for non-cavalry English blocks in frame (no heavy diagonal hatching!)
            const hE = Math.min(64, Math.max(28, (maxE - minE) * 0.46 + 14));
            const hN = Math.min(54, Math.max(26, (maxN - minN) * 0.46 + 14));
            const poly = makeLiveBlockPoly(cx, cy, hE, hN, -0.05, 7850 + si * 37);
            const spts = poly.map(([e, n]) => proj.toXY(e, n));
            for (let edge = 0; edge < 4; edge++) {
              const i0 = edge * 4;
              const sidePts = [];
              for (let k = 0; k <= 4; k++) sidePts.push(spts[(i0 + k) % spts.length]);
              drawGraphitePath(ctx, sidePts, {
                width: Math.max(0.54, 0.68 * ksc),
                alpha: 0.36 * ka * g.alpha,
                color: "#6E665C",
                color2: "#8E867B",
                seed: 7890 + si * 17 + edge,
              });
            }
          }
          si++;
        }
      } else {
        let si = 0;
        for (const [gid, g] of Object.entries(state.groups)) {
          if (!g || !g.visible || !g.blocks || !g.blocks.length || g.alpha < 0.04) continue;
          const meta = S.BD.groups[gid];
          if (!meta) continue;
          const isScots = meta.side === "Scots";
          const isCav = ["prick", "lancer", "border", "spanish"].includes(meta.kind);
          const routKeep = isScots ? Math.max(0.18, 1 - (g.routU || 0) * 0.72) : 1.0;
          let minE = 1e9, maxE = -1e9, minN = 1e9, maxN = -1e9;
          for (const b of g.blocks) {
            if (b[0] < minE) minE = b[0]; if (b[0] > maxE) maxE = b[0];
            if (b[1] < minN) minN = b[1]; if (b[1] > maxN) maxN = b[1];
          }
          const cx = (minE + maxE) * 0.5, cy = (minN + maxN) * 0.5;
          const hE = Math.max(46, (maxE - minE) * 0.5 + (isScots ? 34 : 28));
          const hN = Math.max(36, (maxN - minN) * 0.5 + (isScots ? 30 : 26));
          const rot = isScots ? 0.08 : -0.06;
          drawDraftedFootprint({
            gid, isScots, isCav, cx, cy, rot,
            pts: makeLiveBlockPoly(cx, cy, hE, hN, rot, 7700 + si * 53 + step * 11),
          }, si, g.alpha * routKeep);
          si++;
        }
      }
    }

    // B. Step 3 & early Step 4 sketched barley tents & Prestonpans camp
    if (step >= 3 && step <= 4 && (light.tentFold || 0) < 0.92) {
      const campKeep = ka * (1 - (light.tentFold || 0) * 0.85);
      ctx.save();
      ctx.lineCap = "round";
      const rngS = S.mulberry32(71547);
      const ridgeEasts = [331818, 332004, 332188, 332362];
      ridgeEasts.forEach((baseE, rIdx) => {
        const rPts = [];
        for (let n = 671560; n <= 672620; n += 120) {
          const bow = Math.sin((n - 671560) * 0.0040 + rIdx * 0.55) * 44 + (n - 672100) * 0.068;
          rPts.push(proj.toXY(baseE + bow, n));
        }
        drawGraphitePath(ctx, rPts, { width: Math.max(0.40, 0.52 * ksc), alpha: 0.20 * campKeep, color: "#6E665C", color2: "#8E867B", seed: 7300 + rIdx * 19 });
      });

      for (let ti = 0; ti < CAMPS.scTents.length; ti++) {
        if (ti % 2 === 1) continue;
        const t = CAMPS.scTents[ti];
        const [tx, ty] = proj.toXY(t.e, t.n);
        if (tx < -20 || tx > W + 20 || ty < -20 || ty > H + 20) continue;
        const tw = (2.6 + (t.seed * 1.8)) * ksc;
        const th = (2.2 + (t.seed * 1.5)) * ksc * (1 - (light.tentFold || 0) * 0.75);
        const rOff = ((t.style || 0) % 2 === 0 ? 0.42 : -0.32) * tw;
        ctx.strokeStyle = `rgba(110, 102, 92, ${((0.36 + rngS() * 0.18) * campKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.38, 0.50 * ksc);
        ctx.beginPath();
        ctx.moveTo(tx - tw, ty + 0.6 * ksc);
        ctx.lineTo(tx - tw * 0.2, ty - th);
        ctx.lineTo(tx + tw * 0.85, ty + 0.5 * ksc);
        ctx.moveTo(tx - tw * 0.2, ty - th);
        ctx.lineTo(tx - tw * 0.2 + rOff, ty - th * 1.18);
        ctx.lineTo(tx + tw * 0.92 + rOff * 0.5, ty + 0.3 * ksc);
        ctx.stroke();
      }

      for (let ti = 0; ti < CAMPS.enTents.length; ti++) {
        if (ti % 2 === 1) continue;
        const t = CAMPS.enTents[ti];
        const [tx, ty] = proj.toXY(t.e, t.n);
        if (tx < -20 || tx > W + 20 || ty < -20 || ty > H + 20) continue;
        const tw = (3.0 + t.seed * 1.7) * ksc;
        const th = (2.5 + t.seed * 1.5) * ksc;
        ctx.strokeStyle = `rgba(110, 102, 92, ${((0.38 + rngS() * 0.18) * campKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.40, 0.52 * ksc);
        ctx.beginPath();
        if (t.pavilion) {
          ctx.moveTo(tx - tw, ty + 0.5 * ksc); ctx.lineTo(tx, ty - th * 1.25); ctx.lineTo(tx + tw, ty + 0.5 * ksc);
          ctx.moveTo(tx, ty - th * 1.25); ctx.lineTo(tx, ty - th * 1.65); ctx.lineTo(tx - tw * 0.65, ty - th * 1.50);
        } else {
          ctx.moveTo(tx - tw, ty + 0.6 * ksc); ctx.lineTo(tx - tw * 0.2, ty - th); ctx.lineTo(tx + tw * 0.85, ty + 0.5 * ksc);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // C. Step 4: Guessed Esk Old Bridge crossing track in dashed 2B graphite
    if (step === 4) {
      const bridgePaths = [
        [[332620, 672100], [333320, 672380], [333994, 672471], [334680, 672050], [335480, 671620]],
        [[332760, 672460], [333440, 672520], [334040, 672485], [334780, 672220], [335420, 671980]],
        [[332640, 671780], [333380, 672140], [333985, 672345], [334520, 671720], [335220, 671340]],
      ];
      for (let bi = 0; bi < bridgePaths.length; bi++) {
        const bPts = S.smoothPolyline(bridgePaths[bi], 6).map(([e, n]) => proj.toXY(e, n));
        drawGraphitePath(ctx, bPts, { width: Math.max(0.70, 0.92 * ksc), alpha: 0.44 * ka, color: "#6E665C", color2: "#8E867B", seed: 8400 + bi * 19 });
      }
      const [lx, ly] = proj.toXY(334320, 672580);
      ctx.font = `italic ${Math.max(10, Math.round(11.5 * Math.min(1.15, ksc)))}px "IM Fell English", serif`;
      const tw = ctx.measureText("guessed crossing by bridge & banks").width;
      if (!hitsKnowNote(lx + 6, ly - 16, lx + 6 + tw, ly - 4, 20)) {
        ctx.fillStyle = `rgba(98, 90, 80, ${(0.80 * ka).toFixed(3)})`;
        ctx.textAlign = "left"; ctx.textBaseline = "bottom";
        ctx.fillText("guessed crossing by bridge & banks", lx + 6, ly - 4);
      }
    }

    // D. Step 5: Sketched galley fire trajectory & Argyll scatter zone
    if (step === 5) {
      const arc = S.smoothPolyline([[334920, S.coastNorthAt(334920) + 195], [334180, 673120], [333360, 672820]], 6).map(([e, n]) => proj.toXY(e, n));
      drawGraphitePath(ctx, arc, { width: Math.max(0.70, 0.88 * ksc), alpha: 0.44 * ka, color: "#6E665C", color2: "#8E867B", seed: 8510 });
    }

    // E. Step 7: Curved pale-graphite cavalry charge sweeps with open arrowheads for Lord Grey's horse!
    if (step === 7) {
      const chargeSweeps = [
        [[336585, 671505], [336405, 671492], [336245, 671462], [336148, 671442]],
        [[336615, 671415], [336430, 671418], [336265, 671398], [336145, 671382]],
        [[336575, 671325], [336410, 671332], [336260, 671320], [336155, 671316]],
      ];
      ctx.save();
      ctx.setLineDash([6.5, 4.5]);
      ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(110, 102, 92, ${(0.42 * ka).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.85, 1.04 * ksc);
      for (let ci = 0; ci < chargeSweeps.length; ci++) {
        const sPts = S.smoothPolyline(chargeSweeps[ci], 6).map(([e, n]) => proj.toXY(e, n));
        ctx.beginPath();
        for (let k = 0; k < sPts.length; k++) {
          if (k === 0) ctx.moveTo(sPts[k][0], sPts[k][1]); else ctx.lineTo(sPts[k][0], sPts[k][1]);
        }
        ctx.stroke();
        const tip = sPts[sPts.length - 1];
        const prev = sPts[sPts.length - 2];
        const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
        ctx.setLineDash([]);
        drawOpenArrowhead(tip[0], tip[1], ang, 8.2 * ksc, 0.48, "110, 102, 92");
        ctx.setLineDash([6.5, 4.5]);
      }

      // Subtle pale-graphite rebound curl showing horsemen recoiling from the boggy ditch & pike wall
      const rebound = S.smoothPolyline([[336168, 671430], [336228, 671478], [336305, 671496]], 5).map(([e, n]) => proj.toXY(e, n));
      ctx.strokeStyle = `rgba(110, 102, 92, ${(0.34 * ka).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.65, 0.80 * ksc);
      ctx.beginPath();
      for (let k = 0; k < rebound.length; k++) {
        if (k === 0) ctx.moveTo(rebound[k][0], rebound[k][1]); else ctx.lineTo(rebound[k][0], rebound[k][1]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const rTip = rebound[rebound.length - 1], rPrev = rebound[rebound.length - 2];
      drawOpenArrowhead(rTip[0], rTip[1], Math.atan2(rTip[1] - rPrev[1], rTip[0] - rPrev[0]), 6.0 * ksc, 0.40, "110, 102, 92");

      // Quiet italic graphite label beside Lord Grey's charge sweeps (collision-guarded against WHAT WE ARE GUESSING!)
      const [gx, gy] = proj.toXY(336420, 671548);
      if (gx > 80 && gx < W - 80 && gy > 50 && gy < H - 70) {
        const gTxt = "Lord Grey’s charge (guessed paths)";
        ctx.font = `italic ${Math.round(11.4 * Math.min(1.15, ksc))}px "IM Fell English", serif`;
        const gw = ctx.measureText(gTxt).width;
        if (!hitsKnowNote(gx - gw * 0.5, gy - 15, gx + gw * 0.5, gy, 20)) {
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.lineJoin = "round";
          ctx.strokeStyle = "rgba(237, 228, 208, 0.92)";
          ctx.lineWidth = 2.6;
          ctx.strokeText(gTxt, gx, gy);
          ctx.fillStyle = `rgba(98, 90, 80, ${(0.78 * ka).toFixed(3)})`;
          ctx.fillText(gTxt, gx, gy);
        }
      }
      ctx.restore();
    }

    // F. Step 9: Sketched three guessed rout corridors (Leith, Edinburgh, Dalkeith)
    if (step === 9) {
      const routPaths = [
        [[335720, 671780], [334680, 672920], [333180, 673080], [331720, 673580]],
        [[335820, 671520], [334420, 672060], [332920, 672620], [331450, 672900]],
        [[335880, 671340], [334920, 670680], [333680, 669720], [332480, 668450]],
      ];
      for (let ri = 0; ri < routPaths.length; ri++) {
        const rPts = S.smoothPolyline(routPaths[ri], 6).map(([e, n]) => proj.toXY(e, n));
        drawGraphitePath(ctx, rPts, { width: Math.max(0.70, 0.88 * ksc), alpha: 0.42 * ka, color: "#6E665C", color2: "#8E867B", seed: 8900 + ri * 23 });
      }
    }

    // G. Step 10: Sketched graphite brackets around the 8,200 light corridors + explicit honesty note on the field
    if (step === 10) {
      const lightCorridors = [
        [[335880, 671340], [334920, 670680], [333680, 669720], [332380, 668350]],
        [[335820, 671520], [334420, 672060], [332920, 672620], [331450, 672900]],
        [[335720, 671780], [334680, 672920], [333180, 673080], [331720, 673580]],
      ];
      for (let li = 0; li < lightCorridors.length; li++) {
        const lPts = S.smoothPolyline(lightCorridors[li], 6).map(([e, n]) => proj.toXY(e, n));
        drawGraphitePath(ctx, lPts, { width: Math.max(0.64, 0.82 * ksc), alpha: 0.40 * ka, color: "#6E665C", color2: "#8E867B", seed: 9100 + li * 17 });
      }
      const [nx, ny] = proj.toXY(335180, 670580);
      const nTxt = "8,200 lights & every light’s position are our choice";
      ctx.font = `italic ${Math.max(10.5, Math.round(12.2 * Math.min(1.1, ksc)))}px "IM Fell English", serif`;
      const nw = ctx.measureText(nTxt).width;
      if (!hitsKnowNote(nx - nw * 0.5, ny - 8, nx + nw * 0.5, ny + 8, 20)) {
        ctx.fillStyle = `rgba(98, 90, 80, ${(0.82 * ka).toFixed(3)})`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(nTxt, nx, ny);
      }
    }

    // H. Fleet anchorage arc in Steps 3-9 when ships are present
    if ((light.fleetReveal || 0) > 0.15 && step >= 2 && step <= 9) {
      const seaArcWorld = [
        [334920, 673880], [335340, 674320], [336180, 674560], [337280, 674600], [338420, 674540],
      ];
      const seaArcPts = S.smoothPolyline(seaArcWorld, 5).map(([e, n]) => proj.toXY(e, n));
      drawGraphitePath(ctx, seaArcPts, { width: Math.max(0.68, 0.84 * ksc), alpha: 0.38 * ka * light.fleetReveal, color: "#6E665C", color2: "#8E867B", seed: 7771 });
    }

    ctx.restore();
  }

  // 13. STEP 2: TWO HAND-INKED RENAISSANCE CROWNS & SNAPPING MARRIAGE TREATY LINE
  function drawStep2Crowns(ctx, proj, state, knowMix, sc) {
    const light = (state && state.light) || {};
    const mix = light.weddingMix || 0;
    if (mix < 0.01) return;
    const isKnow = knowMix > 0.5;
    const paintKeep = (1 - knowMix) * mix;
    const lineDraw = light.weddingLineDraw || 0;
    const brk = light.weddingBreak || 0;

    const [sx, sy] = proj.toXY(333150, 672100);
    const [ex, ey] = proj.toXY(337850, 672150);
    const csc = Math.max(0.78, Math.min(1.38, sc * 1.12));

    ctx.save();
    ctx.globalAlpha = mix;

    // Arching dashed-gold / iron-gall treaty line between Scotland and England that visibly SNAPS at midpoint!
    if (lineDraw > 0.01) {
      const midX = (sx + ex) * 0.5;
      const midY = Math.min(sy, ey) - 44 * csc;
      const N = 40;
      const fullPts = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const om = 1 - u;
        fullPts.push([
          om * om * (sx + 22 * csc) + 2 * om * u * midX + u * u * (ex - 22 * csc),
          om * om * (sy - 4 * csc)  + 2 * om * u * midY + u * u * (ey - 4 * csc),
        ]);
      }

      if (brk < 0.02) {
        const sliced = slicePolylineByArc(fullPts, lineDraw);
        if (sliced.pts.length >= 2) {
          if (isKnow) {
            drawGraphitePath(ctx, sliced.pts, { width: 1.15 * csc, alpha: 0.65 * mix, seed: 2201 });
          } else {
            strokeHandLine(ctx, sliced.pts, { width: 2.0 * csc, color: "#B88C3C", alpha: 0.55 * mix, dashed: true, seed: 2201 });
            strokeHandLine(ctx, sliced.pts, { width: 1.05 * csc, color: "#1C1916", alpha: 0.72 * mix, dashed: true, seed: 2202 });
          }
        }
      } else {
        // Snapped in two: left and right fractured halves droop/recoil apart as brk rises 0 -> 1
        const halfN = Math.floor(N * 0.5);
        const gapFrac = brk * 0.14;
        const droop = brk * brk * 20 * csc;
        const leftHalf = [], rightHalf = [];
        for (let i = 0; i <= halfN; i++) {
          const u = i / halfN;
          if (u > 1 - gapFrac * 2.2) break;
          const p = fullPts[i];
          leftHalf.push([p[0] - brk * 8 * csc * u, p[1] + droop * u * u]);
        }
        for (let i = halfN; i <= N; i++) {
          const u = (i - halfN) / (N - halfN);
          if (u < gapFrac * 2.2) continue;
          const p = fullPts[i];
          const ru = 1 - u;
          rightHalf.push([p[0] + brk * 8 * csc * ru, p[1] + droop * ru * ru]);
        }
        const snapAlpha = mix * (1 - brk * 0.35);
        for (const [seg, seed] of [[leftHalf, 2211], [rightHalf, 2212]]) {
          if (seg.length < 2) continue;
          if (isKnow) {
            drawGraphitePath(ctx, seg, { width: 1.1 * csc, alpha: 0.58 * snapAlpha, seed });
          } else {
            strokeHandLine(ctx, seg, { width: 1.8 * csc, color: "#A3301F", alpha: 0.45 * snapAlpha, dashed: true, seed });
            strokeHandLine(ctx, seg, { width: 1.0 * csc, color: "#1C1916", alpha: 0.68 * snapAlpha, dashed: true, seed: seed + 10 });
          }
        }
        // Crisp ink-splinter break ticks right at the snapped ends
        if (brk < 0.85 && leftHalf.length > 0 && rightHalf.length > 0) {
          const burstA = Math.sin(Math.min(1, brk / 0.85) * Math.PI) * mix;
          const lTip = leftHalf[leftHalf.length - 1];
          const rTip = rightHalf[0];
          const cxB = (lTip[0] + rTip[0]) * 0.5;
          const cyB = (lTip[1] + rTip[1]) * 0.5;
          ctx.strokeStyle = isKnow ? `rgba(72, 64, 54, ${(0.72 * burstA).toFixed(3)})` : `rgba(163, 48, 31, ${(0.82 * burstA).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, 1.1 * csc);
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const a = -Math.PI * 0.85 + k * 0.42;
            const r0 = (4 + brk * 9) * csc;
            const r1 = (11 + brk * 16) * csc;
            ctx.moveTo(cxB + Math.cos(a) * r0, cyB + Math.sin(a) * r0);
            ctx.lineTo(cxB + Math.cos(a) * r1, cyB + Math.sin(a) * r1);
          }
          ctx.stroke();
        }
      }
    }

    // Helper: hand-inked Renaissance crown (Scottish open fleur-de-lis vs English Tudor arched imperial crown)
    function drawCrown(cx, cy, isScottish, label) {
      ctx.save();
      ctx.translate(cx, cy);
      const cw = 18 * csc, ch = 13 * csc;
      const inkCol = isKnow ? "rgba(68, 60, 50, 0.78)" : "rgba(28, 25, 22, 0.90)";

      if (!isKnow && paintKeep > 0.08) {
        // Subtle velvet cap wash
        ctx.fillStyle = isScottish
          ? `rgba(31, 63, 99, ${(0.52 * paintKeep).toFixed(3)})`
          : `rgba(163, 48, 31, ${(0.52 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-cw * 0.78, 0);
        ctx.quadraticCurveTo(0, -ch * (isScottish ? 1.05 : 1.48), cw * 0.78, 0);
        ctx.closePath();
        ctx.fill();

        // Warm ochre circlet band wash
        ctx.fillStyle = `rgba(201, 164, 92, ${(0.78 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-cw * 0.84, 2 * csc);
        ctx.lineTo(-cw * 0.95, -ch * 0.72);
        ctx.lineTo(-cw * 0.45, -ch * 0.34);
        ctx.lineTo(0, -ch * 0.98);
        ctx.lineTo(cw * 0.45, -ch * 0.34);
        ctx.lineTo(cw * 0.95, -ch * 0.72);
        ctx.lineTo(cw * 0.84, 2 * csc);
        ctx.closePath();
        ctx.fill();
      }

      if (isKnow) ctx.setLineDash([3, 2.5]);
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = Math.max(0.85, 1.18 * csc);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      // Base circlet band
      ctx.moveTo(-cw * 0.84, 2.2 * csc);
      ctx.quadraticCurveTo(0, 4.6 * csc, cw * 0.84, 2.2 * csc);
      ctx.moveTo(-cw * 0.80, -1.6 * csc);
      ctx.quadraticCurveTo(0, 0.5 * csc, cw * 0.80, -1.6 * csc);
      // Fleurons / points
      ctx.moveTo(-cw * 0.84, 2.2 * csc);
      ctx.lineTo(-cw * 0.98, -ch * 0.76);
      ctx.lineTo(-cw * 0.46, -ch * 0.34);
      ctx.lineTo(0, -ch * 1.04);
      ctx.lineTo(cw * 0.46, -ch * 0.34);
      ctx.lineTo(cw * 0.98, -ch * 0.76);
      ctx.lineTo(cw * 0.84, 2.2 * csc);
      if (!isScottish) {
        // English Tudor imperial arches + cross pattee
        ctx.moveTo(-cw * 0.90, -ch * 0.70);
        ctx.quadraticCurveTo(-cw * 0.38, -ch * 1.56, 0, -ch * 1.46);
        ctx.quadraticCurveTo(cw * 0.38, -ch * 1.56, cw * 0.90, -ch * 0.70);
        ctx.moveTo(0, -ch * 1.46); ctx.lineTo(0, -ch * 1.92);
        ctx.moveTo(-2.6 * csc, -ch * 1.72); ctx.lineTo(2.6 * csc, -ch * 1.72);
      } else {
        // Scottish crown central pearl & finial
        ctx.moveTo(0, -ch * 1.04); ctx.lineTo(0, -ch * 1.38);
        ctx.moveTo(-2.2 * csc, -ch * 1.22); ctx.lineTo(2.2 * csc, -ch * 1.22);
      }
      ctx.stroke();

      // Tiny circlet jewels
      ctx.setLineDash([]);
      ctx.fillStyle = inkCol;
      for (const jx of [-0.48, 0, 0.48]) {
        ctx.beginPath(); ctx.arc(jx * cw, 0.6 * csc, 1.0 * csc, 0, Math.PI * 2); ctx.fill();
      }

      // Delicate italic label beneath crown
      ctx.font = `italic ${Math.round(12.2 * Math.max(0.85, Math.min(1.15, csc)))}px "IM Fell English", serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillStyle = isKnow ? "rgba(68, 60, 50, 0.86)" : (isScottish ? "#1F3F63" : "#A3301F");
      ctx.fillText(label, 0, 8 * csc);
      ctx.restore();
    }

    drawCrown(sx, sy, true, "Mary, aged 4");
    drawCrown(ex, ey, false, "Edward, aged 9");
    ctx.restore();
  }

  // 14. STEPS 6-9: BOGGY CROSS-DITCH / SLOUGH ACROSS THE FALLOW FIELD IN FRONT OF ANGUS
  // Authentic hand-inked Renaissance drainage ditch: irregular double dip-pen mud banks,
  // subtle olive-slate standing water ribbons, stippled mud verges & fine marsh reed/sedge tufts.
  function drawCrossDitch(ctx, proj, state, knowMix, sc, dusk) {
    const T = (state && state.T) || 0;
    if (T < 152 || T > 322) return;
    const vis = S.smoothstep(152, 162, T) * (1 - S.smoothstep(308, 322, T));
    if (vis < 0.02) return;

    const ditchWorld = S.smoothPolyline([
      [336108, 671625],
      [336125, 671510],
      [336136, 671395],
      [336128, 671285],
      [336105, 671170],
    ], 7);
    const sPts = ditchWorld.map(([e, n]) => proj.toXY(e, n));
    if (sPts.length < 3) return;
    const isKnow = knowMix > 0.5;
    const dsc = Math.max(0.62, Math.min(1.55, sc));
    const rng = S.mulberry32(1547670);

    // Build organic undulating double mud-bank polylines & inner water-ribbon threads
    const leftBank = [], rightBank = [], outerL = [], outerR = [];
    const waterA = [], waterB = [];
    const normals = [];
    for (let i = 0; i < sPts.length; i++) {
      const a = sPts[Math.max(0, i - 1)];
      const b = sPts[Math.min(sPts.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l;
      normals.push([nx, ny]);

      const u = i / (sPts.length - 1);
      const endTaper = 0.52 + 0.48 * Math.sin(u * Math.PI);
      const bulge = 1.0 + 0.30 * Math.sin(u * 13.5 + 0.7) + (rng() - 0.5) * 0.34;
      const hwL = (2.35 * dsc) * endTaper * bulge;
      const hwR = (2.15 * dsc) * endTaper * (1.0 + 0.28 * Math.cos(u * 11.2) + (rng() - 0.5) * 0.32);

      const p = sPts[i];
      leftBank.push([p[0] + nx * hwL, p[1] + ny * hwL]);
      rightBank.push([p[0] - nx * hwR, p[1] - ny * hwR]);
      outerL.push([p[0] + nx * (hwL + (1.3 + rng() * 1.1) * dsc), p[1] + ny * (hwL + (1.3 + rng() * 1.1) * dsc)]);
      outerR.push([p[0] - nx * (hwR + (1.2 + rng() * 1.0) * dsc), p[1] - ny * (hwR + (1.2 + rng() * 1.0) * dsc)]);

      const wOffA = (Math.sin(u * 15.0 + 0.4) * 0.38 - 0.16) * (hwL + hwR) * 0.5;
      const wOffB = (Math.cos(u * 12.0 + 1.9) * 0.34 + 0.22) * (hwL + hwR) * 0.5;
      waterA.push([p[0] + nx * wOffA, p[1] + ny * wOffA]);
      waterB.push([p[0] + nx * wOffB, p[1] + ny * wOffB]);
    }

    ctx.save();
    ctx.globalAlpha = vis;
    if (isKnow) {
      strokeHandLine(ctx, leftBank,  { width: Math.max(1.65, 1.90 * Math.min(1.15, dsc)), color: "#1C1916", alpha: 0.88, breaks: 0.02, seed: 6710, nib: true });
      strokeHandLine(ctx, rightBank, { width: Math.max(1.45, 1.70 * Math.min(1.15, dsc)), color: "#1C1916", alpha: 0.84, breaks: 0.03, seed: 6711, nib: true });
      strokeHandLine(ctx, waterA,    { width: Math.max(0.85, 1.05 * Math.min(1.15, dsc)), color: "#1C1916", alpha: 0.46, breaks: 0.16, seed: 6712 });
    } else {
      const paintKeep = (1 - knowMix) * (1 - dusk * 0.85);

      // 1. Delicate damp-mud basin tint inside the irregular channel polygon (NO thick opaque sausage!)
      if (paintKeep > 0.05) {
        ctx.beginPath();
        ctx.moveTo(leftBank[0][0], leftBank[0][1]);
        for (let i = 1; i < leftBank.length; i++) ctx.lineTo(leftBank[i][0], leftBank[i][1]);
        for (let i = rightBank.length - 1; i >= 0; i--) ctx.lineTo(rightBank[i][0], rightBank[i][1]);
        ctx.closePath();
        ctx.fillStyle = `rgba(116, 102, 74, ${(0.18 * paintKeep).toFixed(3)})`;
        ctx.fill();

        // 2. Subtle olive-slate standing water ribbons meandering down the sunken slough
        strokeHandLine(ctx, waterA, {
          width: Math.max(0.75, 1.45 * dsc),
          color: "#4B635C",
          alpha: 0.38 * paintKeep,
          breaks: 0.22,
          seed: 6702,
          nib: true,
        });
        strokeHandLine(ctx, waterB, {
          width: Math.max(0.55, 1.05 * dsc),
          color: "#637A72",
          alpha: 0.30 * paintKeep,
          breaks: 0.34,
          seed: 6703,
        });
      }

      // 3. Irregular double dip-pen mud banks (chisel-nib ink, shaded bank slightly richer than sunlit bank)
      const bankInk = terrainInk(dusk, 0.78 - dusk * 0.30);
      const vergeInk = terrainInk(dusk, 0.42 - dusk * 0.16);
      strokeHandLine(ctx, leftBank,  { width: Math.max(0.62, 1.02 * dsc), color: bankInk,  alpha: 0.74 - dusk * 0.26, breaks: 0.10, seed: 6704, nib: true });
      strokeHandLine(ctx, rightBank, { width: Math.max(0.52, 0.84 * dsc), color: bankInk,  alpha: 0.62 - dusk * 0.22, breaks: 0.14, seed: 6705, nib: true });
      // Broken outer crumble verge hairlines
      strokeHandLine(ctx, outerL,    { width: Math.max(0.36, 0.55 * dsc), color: vergeInk, alpha: 0.46 - dusk * 0.18, breaks: 0.36, seed: 6706 });
      strokeHandLine(ctx, outerR,    { width: Math.max(0.34, 0.50 * dsc), color: vergeInk, alpha: 0.40 - dusk * 0.16, breaks: 0.40, seed: 6707 });

      // 4. Stippled mud banks (fine engraved cartographic mud-dot clusters hugging both outer banks)
      ctx.fillStyle = terrainInk(dusk, 0.46 - dusk * 0.18);
      for (let i = 1; i < sPts.length - 1; i++) {
        const [nx, ny] = normals[i];
        const nDots = 2 + Math.floor(rng() * 3);
        for (let d = 0; d < nDots; d++) {
          const side = rng() < 0.52 ? 1 : -1;
          const base = side > 0 ? leftBank[i] : rightBank[i];
          const offN = (0.7 + rng() * 3.4) * dsc * side;
          const offT = (rng() - 0.5) * 4.5 * dsc;
          const tx = -ny, ty = nx;
          const px = base[0] + nx * offN + tx * offT;
          const py = base[1] + ny * offN + ty * offT;
          const r = (0.42 + rng() * 0.42) * Math.min(1.25, dsc);
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Fine reed / sedge tufts growing along marshy pockets of the slough
      const reedCol = dusk >= 0.48
        ? "rgba(170, 190, 212, 0.34)"
        : `rgba(54, 64, 40, ${(0.58 * Math.max(0.25, paintKeep)).toFixed(3)})`;
      ctx.strokeStyle = reedCol;
      ctx.lineWidth = Math.max(0.45, 0.62 * dsc);
      ctx.lineCap = "round";
      for (let i = 2; i < sPts.length - 2; i += 2) {
        if (rng() < 0.28) continue;
        const [nx, ny] = normals[i];
        const side = (i % 4 === 0) ? 1 : -1;
        const base = side > 0 ? leftBank[i] : rightBank[i];
        const rx = base[0] + nx * side * (0.9 + rng() * 1.8) * dsc;
        const ry = base[1] + ny * side * (0.9 + rng() * 1.8) * dsc;
        const nBlades = 3 + Math.floor(rng() * 3);
        ctx.beginPath();
        // Tiny water-line foot tick under sedge clump
        ctx.moveTo(rx - 2.2 * dsc, ry + 0.3 * dsc);
        ctx.lineTo(rx + 2.2 * dsc, ry + 0.3 * dsc);
        for (let b = 0; b < nBlades; b++) {
          const frac = (b / Math.max(1, nBlades - 1)) - 0.5;
          const bh = (2.8 + rng() * 3.4) * dsc;
          const lean = (frac * 3.4 + (rng() - 0.5) * 1.4) * dsc;
          const bx0 = rx + frac * 2.2 * dsc;
          ctx.moveTo(bx0, ry);
          ctx.quadraticCurveTo(bx0 + lean * 0.45, ry - bh * 0.58, bx0 + lean, ry - bh);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 15. STEPS 7-8: ALL 15 ENGLISH CANNON (S.HILL_GUNS_15) ALONG FA'SIDE HILL'S BROW!
  function drawHillGuns15(ctx, proj, state, knowMix, sc, dusk, shDir) {
    const light = (state && state.light) || {};
    const reveal = light.hillGunsReveal || 0;
    if (reveal < 0.01) return;
    const guns = S.HILL_GUNS_15 || [];
    const shots = (state && state.shots) || [];
    const isKnow = knowMix > 0.5;
    const paintKeep = (1 - knowMix) * (1 - dusk * 0.86);
    const sv = shDir || { sx: -0.5, sy: 0.4, strength: 0.5 };

    // Index active hill-gun muzzle flashes by gunId
    const flashByGun = {};
    for (let i = 0; i < shots.length; i++) {
      const sh = shots[i];
      if (sh.kind === "hillgun" && sh.gunId >= 0 && sh.flash > 0.02) {
        flashByGun[sh.gunId] = Math.max(flashByGun[sh.gunId] || 0, sh.flash);
      }
    }

    const gsc = Math.max(0.62, Math.min(1.65, sc * 0.88));
    for (let gi = 0; gi < guns.length; gi++) {
      const gun = guns[gi];
      // Slight staggered appearance as hillGunsReveal rises 0 -> 1; at reveal=1 all 15 are at full alpha
      const localA = S.clamp((reveal * 1.45 - (gi / guns.length) * 0.45) / 0.55, 0, 1);
      if (localA < 0.02) continue;

      const [gx, gy] = proj.toXY(gun.e, gun.n);
      // Aim vector in screen space (world aimDeg: 0=N, 90=E -> screen dx=sin, dy=-cos)
      const rad = (gun.aimDeg * Math.PI) / 180;
      const aimAngle = Math.atan2(-Math.cos(rad), Math.sin(rad));

      ctx.save();
      ctx.globalAlpha = localA;
      ctx.translate(gx, gy);

      // Subtle cast shadow under gun carriage
      if (!isKnow && paintKeep > 0.06 && sv.strength > 0.05) {
        ctx.fillStyle = `rgba(26, 42, 66, ${(0.22 * paintKeep * sv.strength).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(sv.sx * 2.4 * gsc, sv.sy * 2.0 * gsc + 1.4 * gsc, 5.4 * gsc, 2.2 * gsc, 0.12, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.rotate(aimAngle);

      // Optional limber / powder cask behind every 3rd cannon
      if (gi % 3 === 1) {
        ctx.strokeStyle = isKnow ? "rgba(74, 66, 56, 0.52)" : terrainInk(dusk, 0.68);
        ctx.lineWidth = Math.max(0.45, 0.62 * gsc);
        if (isKnow) ctx.setLineDash([2, 1.8]);
        if (!isKnow && paintKeep > 0.1) {
          ctx.fillStyle = `rgba(126, 98, 62, ${(0.82 * paintKeep).toFixed(3)})`;
          ctx.fillRect(-12.5 * gsc, -2.0 * gsc, 3.6 * gsc, 4.0 * gsc);
        }
        ctx.strokeRect(-12.5 * gsc, -2.0 * gsc, 3.6 * gsc, 4.0 * gsc);
        ctx.setLineDash([]);
      }

      // Timber gun carriage trail cheek (backwards along -X)
      const inkCol = isKnow ? "rgba(68, 60, 50, 0.72)" : terrainInk(dusk, 0.90);
      if (isKnow) ctx.setLineDash([2.2, 1.8]);
      if (!isKnow && paintKeep > 0.08) {
        ctx.fillStyle = `rgba(116, 82, 48, ${(0.92 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-7.2 * gsc, -1.0 * gsc);
        ctx.lineTo(1.2 * gsc, -1.8 * gsc);
        ctx.lineTo(1.2 * gsc,  1.8 * gsc);
        ctx.lineTo(-7.2 * gsc,  1.0 * gsc);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = Math.max(0.50, 0.72 * gsc);
      ctx.beginPath();
      ctx.moveTo(-7.4 * gsc, -1.0 * gsc); ctx.lineTo(1.2 * gsc, -1.8 * gsc);
      ctx.moveTo(-7.4 * gsc,  1.0 * gsc); ctx.lineTo(1.2 * gsc,  1.8 * gsc);
      ctx.moveTo(-7.2 * gsc, -1.1 * gsc); ctx.lineTo(-7.2 * gsc, 1.1 * gsc);
      ctx.stroke();

      // Spoked gun carriage wheels (two side wheels)
      for (const wy of [-2.4 * gsc, 2.4 * gsc]) {
        ctx.beginPath();
        ctx.ellipse(-0.4 * gsc, wy, 2.3 * gsc, 1.05 * gsc, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Axle & wheel spokes cross-tick
      ctx.beginPath();
      ctx.moveTo(-0.4 * gsc, -3.4 * gsc); ctx.lineTo(-0.4 * gsc, 3.4 * gsc);
      ctx.stroke();

      // Cast-bronze cannon barrel pointing forward (+X)
      if (!isKnow && paintKeep > 0.08) {
        ctx.fillStyle = `rgba(98, 84, 54, ${(0.96 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-2.6 * gsc, -1.35 * gsc);
        ctx.lineTo(5.6 * gsc, -0.82 * gsc);
        ctx.lineTo(6.1 * gsc, -1.15 * gsc);
        ctx.lineTo(6.1 * gsc,  1.15 * gsc);
        ctx.lineTo(5.6 * gsc,  0.82 * gsc);
        ctx.lineTo(-2.6 * gsc,  1.35 * gsc);
        ctx.closePath();
        ctx.fill();
        // Warm metallic highlight along barrel ridge
        ctx.strokeStyle = `rgba(224, 198, 134, ${(0.55 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.35, 0.50 * gsc);
        ctx.beginPath();
        ctx.moveTo(-2.0 * gsc, -0.35 * gsc); ctx.lineTo(5.2 * gsc, -0.22 * gsc);
        ctx.stroke();
      }
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = Math.max(0.55, 0.80 * gsc);
      ctx.beginPath();
      ctx.moveTo(-2.8 * gsc, -1.35 * gsc); ctx.lineTo(5.8 * gsc, -0.88 * gsc);
      ctx.lineTo(5.8 * gsc,  0.88 * gsc); ctx.lineTo(-2.8 * gsc,  1.35 * gsc);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Live gold #FFC867 muzzle flash & crisp inked recoil puff when firing!
      const fl = flashByGun[gun.id] || 0;
      if (fl > 0.02 && !isKnow) {
        const flLen = (6.5 + fl * 9.5) * gsc;
        ctx.fillStyle = `rgba(255, 200, 103, ${(0.95 * fl).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(6.0 * gsc, 0);
        ctx.lineTo(6.0 * gsc + flLen * 0.45, -3.2 * gsc * fl);
        ctx.lineTo(6.0 * gsc + flLen, 0);
        ctx.lineTo(6.0 * gsc + flLen * 0.45, 3.2 * gsc * fl);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(163, 48, 31, ${(0.72 * fl).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, 0.7 * gsc);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 16. STEP 7: ST GEORGE ROYAL BANNER CLASH MOTIF AT THE BOGGY DITCH
  function drawBannerClash(ctx, proj, state, knowMix, sc) {
    const light = (state && state.light) || {};
    const bc = light.bannerClash || 0;
    if (bc < 0.02 || knowMix > 0.65) return;
    const [bx, by] = proj.toXY(336068, 671392);
    const bsc = Math.max(0.85, Math.min(1.6, sc * 0.85));
    const paintKeep = (1 - knowMix) * bc;

    ctx.save();
    ctx.globalAlpha = paintKeep;
    ctx.translate(bx, by);

    // Crossed Scottish pike tips pressing against the tilted royal standard
    ctx.strokeStyle = "rgba(34, 28, 22, 0.82)";
    ctx.lineWidth = Math.max(0.65, 0.90 * bsc);
    ctx.beginPath();
    ctx.moveTo(-16 * bsc, 5 * bsc); ctx.lineTo(5 * bsc, -10 * bsc);
    ctx.moveTo(-18 * bsc, -2 * bsc); ctx.lineTo(4 * bsc, -14 * bsc);
    ctx.moveTo(-14 * bsc, 10 * bsc); ctx.lineTo(7 * bsc, -4 * bsc);
    ctx.stroke();

    // Tilted St George royal banner (ivory silk with crimson cross, swaying in the clash)
    ctx.rotate(-0.28 + Math.sin((state.T || 0) * 6.0) * 0.06);
    const staffH = 22 * bsc;
    const fLen = 16 * bsc, fH = 9.5 * bsc;
    ctx.strokeStyle = "#2A2118";
    ctx.lineWidth = Math.max(0.95, 1.3 * bsc);
    ctx.beginPath(); ctx.moveTo(0, 3 * bsc); ctx.lineTo(0, -staffH); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -staffH + 1 * bsc);
    ctx.quadraticCurveTo(fLen * 0.5, -staffH - 2.2 * bsc, fLen, -staffH + 1.4 * bsc);
    ctx.lineTo(fLen * 0.84, -staffH + fH * 0.54);
    ctx.lineTo(fLen * 1.04, -staffH + fH);
    ctx.quadraticCurveTo(fLen * 0.5, -staffH + fH * 1.15, 0, -staffH + fH * 0.95);
    ctx.closePath();
    ctx.fillStyle = "#F2E8D4";
    ctx.fill();
    ctx.strokeStyle = "#A3301F";
    ctx.lineWidth = Math.max(1.1, 1.65 * bsc);
    ctx.beginPath();
    ctx.moveTo(fLen * 0.44, -staffH + 0.6 * bsc); ctx.lineTo(fLen * 0.44, -staffH + fH * 0.98);
    ctx.moveTo(0.8 * bsc, -staffH + fH * 0.52); ctx.lineTo(fLen * 0.88, -staffH + fH * 0.52);
    ctx.stroke();
    ctx.strokeStyle = "rgba(38, 30, 22, 0.78)";
    ctx.lineWidth = Math.max(0.55, 0.75 * bsc);
    ctx.beginPath();
    ctx.moveTo(0, -staffH + 1 * bsc);
    ctx.quadraticCurveTo(fLen * 0.5, -staffH - 2.2 * bsc, fLen, -staffH + 1.4 * bsc);
    ctx.lineTo(fLen * 0.84, -staffH + fH * 0.54);
    ctx.lineTo(fLen * 1.04, -staffH + fH);
    ctx.quadraticCurveTo(fLen * 0.5, -staffH + fH * 1.15, 0, -staffH + fH * 0.95);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // 17. STEP 5 GALLEY MUZZLE FLASHES, SHOT ARCS & SPLASH/EARTH BURSTS
  function drawGalleyShotInkAccents(ctx, proj, state, knowMix, sc) {
    const shots = (state && state.shots) || [];
    if (!shots.length || knowMix > 0.65) return;
    const paintKeep = 1 - knowMix;
    for (let i = 0; i < shots.length; i++) {
      const sh = shots[i];
      if (sh.kind !== "galley" && sh.kind !== "ship") continue;
      const [fx, fy] = proj.toXY(sh.fromE, sh.fromN);
      const [tx, ty] = proj.toXY(sh.toE, sh.toN);

      ctx.save();
      // Gold #FFC867 muzzle flash & curling pen-ink smoke puff at galley prow
      if (sh.flash > 0.02) {
        const r = (5.5 + sh.flash * 7.5) * sc;
        ctx.fillStyle = `rgba(255, 200, 103, ${(0.95 * sh.flash * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const rad = k % 2 === 0 ? r : r * 0.42;
          const px = fx - 5 * sc + Math.cos(a) * rad;
          const py = fy + Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Faint ink shot arc in flight
      if (sh.u > 0.05 && sh.u < 0.98) {
        const mx = (fx + tx) * 0.5;
        const my = (fy + ty) * 0.5 - 26 * sc;
        const u = sh.u, om = 1 - u;
        const bx = om * om * fx + 2 * om * u * mx + u * u * tx;
        const by = om * om * fy + 2 * om * u * my + u * u * ty;
        ctx.strokeStyle = `rgba(48, 42, 36, ${(0.34 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.55, 0.75 * sc);
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#1C1916";
        ctx.beginPath(); ctx.arc(bx, by, Math.max(1.4, 2.0 * sc), 0, Math.PI * 2); ctx.fill();
      }

      // Crisp etched splash & earth-burst ring on impact
      if (sh.impact > 0.02) {
        const ir = (4 + (1 - sh.impact) * 14) * sc;
        ctx.strokeStyle = `rgba(54, 46, 36, ${(0.72 * sh.impact * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, 0.92 * sc);
        ctx.beginPath();
        ctx.ellipse(tx, ty, ir, ir * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI * (0.15 + k * 0.18);
          ctx.beginPath();
          ctx.moveTo(tx + Math.cos(a) * ir * 0.4, ty + Math.sin(a) * ir * 0.25);
          ctx.lineTo(tx + Math.cos(a) * ir * 1.15, ty + Math.sin(a) * ir * 0.95);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // 18. STEP 11: MODERN WALLYFORD ARCHITECTURAL FIGURE-GROUND & INFRASTRUCTURE (CLIPPED RIGHT OF splitX WHEN ACTIVE!)
  function drawModernWallyford(ctx, proj, W, H, state, knowMix, sc, dusk, splitX, pl) {
    const light = (state && state.light) || {};
    const mDraw = light.modernDraw || 0;
    const hasSplit = splitX !== undefined && splitX !== null && splitX >= 0;
    if (mDraw < 0.005 && !hasSplit) return;

    const MF = S.MODERN_FEATURES;
    if (!MF) return;

    const isKnow = knowMix >= 0.48;
    // If splitX is active, modern side (right of splitX) is in clear Today daylight!
    const effDusk = hasSplit ? 0 : (isKnow ? 0 : dusk);
    const railwayP  = hasSplit ? 1 : (light.modernRailway || 0);
    const a1P       = hasSplit ? 1 : (light.modernA1 || 0);
    const streetsP  = hasSplit ? 1 : (light.modernStreets || 0);
    const memorialP = hasSplit ? 1 : (light.modernMemorial || 0);
    const ghostP    = hasSplit ? 0.88 : (light.englishLineGhost || 0);

    const modInk = isKnow
      ? "rgba(28, 25, 22, 0.88)"
      : (effDusk >= 0.48 ? "rgba(237, 228, 208, 0.88)" : "rgba(38, 36, 33, 0.88)");
    const modSub = isKnow
      ? "rgba(44, 40, 36, 0.72)"
      : (effDusk >= 0.48 ? "rgba(220, 226, 234, 0.76)" : "rgba(62, 60, 56, 0.72)");
    const roadFill = effDusk >= 0.48 ? "rgba(34, 46, 62, 0.74)" : "rgba(242, 236, 222, 0.78)";
    const bldgFill = isKnow
      ? "rgba(228, 220, 202, 0.42)"
      : (effDusk >= 0.48 ? "rgba(76, 88, 104, 0.56)" : "rgba(214, 204, 184, 0.78)");
    const schoolFill = isKnow
      ? "rgba(218, 210, 192, 0.46)"
      : (effDusk >= 0.48 ? "rgba(88, 100, 118, 0.62)" : "rgba(202, 190, 168, 0.84)");
    const bldgInk = isKnow
      ? "rgba(68, 62, 54, 0.64)"
      : (effDusk >= 0.48 ? "rgba(212, 220, 232, 0.58)" : "rgba(64, 60, 54, 0.74)");

    ctx.save();
    if (hasSplit) {
      ctx.beginPath();
      ctx.rect(splitX, pl.top, Math.max(0, pl.right - splitX), pl.bottom - pl.top);
      ctx.clip();
    }

    function fillStrokePolyWorld(pts, fillCol, strokeCol, lw, dashed) {
      const spts = pts.map(([e, n]) => proj.toXY(e, n));
      ctx.beginPath();
      for (let i = 0; i < spts.length; i++) {
        if (i === 0) ctx.moveTo(spts[i][0], spts[i][1]); else ctx.lineTo(spts[i][0], spts[i][1]);
      }
      ctx.closePath();
      if (fillCol) { ctx.fillStyle = fillCol; ctx.fill(); }
      if (strokeCol) {
        if (dashed) ctx.setLineDash([2.5, 2.5]);
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = lw;
        ctx.lineJoin = "miter";
        ctx.stroke();
        if (dashed) ctx.setLineDash([]);
      }
    }

    // Helper: draw parallel double-line track/carriageway with optional railway sleepers
    function drawDoubleModernLine(worldPts, frac, halfGapPx, lw, col, withSleepers, fillBetween) {
      if (frac <= 0.005) return;
      const screenPts = worldPts.map(([e, n]) => proj.toXY(e, n));
      const { pts } = slicePolylineByArc(screenPts, frac);
      if (pts.length < 2) return;

      const left = [], right = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const l = Math.hypot(dx, dy) || 1;
        const nx = -dy / l, ny = dx / l;
        left.push([pts[i][0] + nx * halfGapPx, pts[i][1] + ny * halfGapPx]);
        right.push([pts[i][0] - nx * halfGapPx, pts[i][1] - ny * halfGapPx]);
      }

      if (fillBetween) {
        ctx.beginPath();
        ctx.moveTo(left[0][0], left[0][1]);
        for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
        for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
        ctx.closePath();
        ctx.fillStyle = fillBetween;
        ctx.fill();
      }

      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < left.length; i++) {
        if (i === 0) ctx.moveTo(left[i][0], left[i][1]); else ctx.lineTo(left[i][0], left[i][1]);
      }
      for (let i = 0; i < right.length; i++) {
        if (i === 0) ctx.moveTo(right[i][0], right[i][1]); else ctx.lineTo(right[i][0], right[i][1]);
      }
      ctx.stroke();

      // Fine crisp railway sleeper ticks along East Coast Main Line
      if (withSleepers) {
        const sleeperStep = Math.max(5.5, 6.8 * Math.min(1.2, sc));
        let accum = 0;
        ctx.lineWidth = Math.max(0.65, lw * 0.78);
        ctx.beginPath();
        for (let i = 1; i < pts.length; i++) {
          const ax = pts[i - 1][0], ay = pts[i - 1][1];
          const bx = pts[i][0], by = pts[i][1];
          const seg = Math.hypot(bx - ax, by - ay);
          if (seg < 0.1) continue;
          const nx = -(by - ay) / seg, ny = (bx - ax) / seg;
          let d = sleeperStep - accum;
          while (d <= seg) {
            const u = d / seg;
            const px = ax + (bx - ax) * u;
            const py = ay + (by - ay) * u;
            const sl = halfGapPx + Math.max(1.5, 1.9 * Math.min(1.2, sc));
            ctx.moveTo(px + nx * sl, py + ny * sl);
            ctx.lineTo(px - nx * sl, py - ny * sl);
            d += sleeperStep;
          }
          accum = seg - (d - sleeperStep);
        }
        ctx.stroke();
      }
    }

    // 1. Architectural figure-ground plan of modern Wallyford (~54 realistic housing terraces & school grounds!)
    if (streetsP > 0.04 && MODERN_WALLYFORD) {
      const planA = hasSplit ? 1.0 : S.smoothstep(0.08, 0.92, streetsP);
      if (planA > 0.02) {
        ctx.save();
        // Subtle Wallyford Primary playing grounds parcel outline
        ctx.globalAlpha = planA;
        fillStrokePolyWorld(
          MODERN_WALLYFORD.schoolGrounds,
          effDusk >= 0.48 ? "rgba(56, 72, 82, 0.24)" : "rgba(182, 186, 162, 0.24)",
          effDusk >= 0.48 ? "rgba(188, 200, 214, 0.34)" : "rgba(86, 82, 74, 0.36)",
          Math.max(0.45, 0.55 * sc),
          true
        );

        // ~54 crisp architectural housing terraces & civic school blocks aligned cleanly to Wallyford streets
        const bLw = Math.max(0.55, 0.68 * Math.min(1.25, sc));
        for (let bi = 0; bi < MODERN_WALLYFORD.blocks.length; bi++) {
          const blk = MODERN_WALLYFORD.blocks[bi];
          const localA = hasSplit
            ? 1.0
            : S.clamp((streetsP * 1.42 - blk.order * 0.42) / 0.32, 0, 1);
          if (localA < 0.03) continue;
          ctx.globalAlpha = localA;
          const isSch = blk.kind === "school";
          fillStrokePolyWorld(blk.pts, isSch ? schoolFill : bldgFill, bldgInk, bLw, false);
          // Delicate architectural roof-ridge centerline on longer housing terraces
          if (proj.pxPerM > 0.14) {
            const p0 = proj.toXY((blk.pts[0][0] + blk.pts[3][0]) * 0.5, (blk.pts[0][1] + blk.pts[3][1]) * 0.5);
            const p1 = proj.toXY((blk.pts[1][0] + blk.pts[2][0]) * 0.5, (blk.pts[1][1] + blk.pts[2][1]) * 0.5);
            ctx.strokeStyle = effDusk >= 0.48 ? "rgba(210, 220, 234, 0.24)" : "rgba(74, 68, 60, 0.28)";
            ctx.lineWidth = Math.max(0.35, 0.42 * sc);
            ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    // 2. East Coast Main Line railway (double track + sleepers + Wallyford Station platforms & footbridge!)
    if (railwayP > 0.005) {
      drawDoubleModernLine(MF.railway, railwayP, Math.max(1.4, 1.9 * sc), Math.max(0.85, 1.05 * sc), modInk, true, null);

      const stReveal = hasSplit ? 1.0 : S.smoothstep(0.55, 0.85, railwayP);
      if (stReveal > 0.03 && MODERN_WALLYFORD && MODERN_WALLYFORD.station) {
        const st = MODERN_WALLYFORD.station;
        ctx.save();
        ctx.globalAlpha = stReveal;
        const pLw = Math.max(0.62, 0.78 * Math.min(1.2, sc));
        const platFill = effDusk >= 0.48 ? "rgba(96, 108, 124, 0.72)" : "rgba(224, 214, 194, 0.90)";
        fillStrokePolyWorld(st.platNorth, platFill, modInk, pLw, false);
        fillStrokePolyWorld(st.platSouth, platFill, modInk, pLw, false);
        fillStrokePolyWorld(st.shelter,   schoolFill, modInk, pLw * 0.9, false);
        const [baX, baY] = proj.toXY(st.bridgeA[0], st.bridgeA[1]);
        const [bbX, bbY] = proj.toXY(st.bridgeB[0], st.bridgeB[1]);
        ctx.strokeStyle = modInk;
        ctx.lineWidth = Math.max(0.75, 0.95 * sc);
        ctx.beginPath(); ctx.moveTo(baX, baY); ctx.lineTo(bbX, bbY); ctx.stroke();
        ctx.restore();
      }
    }

    // 3. A1 Dual Carriageway (clean double ink road with central reservation)
    if (a1P > 0.005) {
      drawDoubleModernLine(MF.a1Road, a1P, Math.max(2.0, 2.7 * sc), Math.max(0.95, 1.18 * sc), modInk, false, roadFill);
      const a1Pts = slicePolylineByArc(MF.a1Road.map(([e, n]) => proj.toXY(e, n)), a1P).pts;
      if (a1Pts.length >= 2) {
        ctx.save();
        ctx.strokeStyle = modSub;
        ctx.lineWidth = Math.max(0.45, 0.58 * sc);
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        a1Pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.stroke();
        ctx.restore();
      }
    }

    // 4. Salter's Road & Wallyford Village Streets (staggered crisp modern lines)
    if (streetsP > 0.005) {
      const saltPts = slicePolylineByArc(MF.saltersRoad.map(([e, n]) => proj.toXY(e, n)), S.clamp(streetsP * 1.25, 0, 1)).pts;
      if (saltPts.length >= 2) {
        ctx.strokeStyle = modInk;
        ctx.lineWidth = Math.max(0.95, 1.22 * sc);
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath();
        saltPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.stroke();
      }
      const streets = MF.wallyfordStreets || [];
      ctx.strokeStyle = modSub;
      ctx.lineWidth = Math.max(0.68, 0.88 * sc);
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let si = 0; si < streets.length; si++) {
        const localP = S.clamp((streetsP * 1.45 - (si / Math.max(1, streets.length)) * 0.45), 0, 1);
        if (localP <= 0.01) continue;
        const stPts = slicePolylineByArc(streets[si].map(([e, n]) => proj.toXY(e, n)), localP).pts;
        if (stPts.length < 2) continue;
        ctx.beginPath();
        stPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.stroke();
      }
    }

    // 5. Dignified Classical Architectural Plinth & Slender Stone Obelisk: Battle of Pinkie Memorial (Salter's Road)
    if (memorialP > 0.02 && MF.memorialPos) {
      const [mx, my] = proj.toXY(MF.memorialPos[0], MF.memorialPos[1]);
      const msc = Math.max(0.86, Math.min(1.38, sc));
      ctx.save();
      ctx.globalAlpha = memorialP;

      // Subtle architectural ground shadow tick
      if (effDusk < 0.48) {
        ctx.fillStyle = "rgba(44, 42, 38, 0.18)";
        ctx.beginPath();
        ctx.moveTo(mx - 4.6 * msc, my + 2.2 * msc);
        ctx.lineTo(mx - 9.2 * msc, my + 3.6 * msc);
        ctx.lineTo(mx - 3.0 * msc, my + 3.6 * msc);
        ctx.lineTo(mx + 4.4 * msc, my + 2.2 * msc);
        ctx.closePath();
        ctx.fill();
      }

      // Stepped classical limestone plinth base + slender tapered obelisk shaft & pyramidion cap
      const stoneLight = effDusk >= 0.48 ? "rgba(180, 192, 208, 0.85)" : "rgba(232, 222, 202, 0.96)";
      const stoneShade = effDusk >= 0.48 ? "rgba(116, 130, 148, 0.65)" : "rgba(154, 144, 126, 0.55)";

      // Base plinth step
      ctx.fillStyle = stoneLight;
      ctx.fillRect(mx - 4.4 * msc, my + 0.6 * msc, 8.8 * msc, 1.7 * msc);
      ctx.fillRect(mx - 2.9 * msc, my - 1.1 * msc, 5.8 * msc, 1.7 * msc);

      // Slender tapered obelisk shaft + crisp pyramidion
      ctx.beginPath();
      ctx.moveTo(mx - 1.35 * msc, my - 1.1 * msc);
      ctx.lineTo(mx - 0.85 * msc, my - 10.2 * msc);
      ctx.lineTo(mx, my - 12.2 * msc);
      ctx.lineTo(mx + 0.85 * msc, my - 10.2 * msc);
      ctx.lineTo(mx + 1.35 * msc, my - 1.1 * msc);
      ctx.closePath();
      ctx.fillStyle = stoneLight;
      ctx.fill();

      // Subtle shaded left facet of obelisk for architectural refinement
      ctx.beginPath();
      ctx.moveTo(mx - 1.35 * msc, my - 1.1 * msc);
      ctx.lineTo(mx - 0.85 * msc, my - 10.2 * msc);
      ctx.lineTo(mx, my - 12.2 * msc);
      ctx.lineTo(mx, my - 1.1 * msc);
      ctx.closePath();
      ctx.fillStyle = stoneShade;
      ctx.fill();

      // Fine engraved outline
      ctx.strokeStyle = modInk;
      ctx.lineWidth = Math.max(0.70, 0.88 * msc);
      ctx.lineJoin = "miter";
      ctx.beginPath();
      ctx.moveTo(mx - 4.8 * msc, my + 2.3 * msc); ctx.lineTo(mx + 4.8 * msc, my + 2.3 * msc);
      ctx.rect(mx - 4.4 * msc, my + 0.6 * msc, 8.8 * msc, 1.7 * msc);
      ctx.rect(mx - 2.9 * msc, my - 1.1 * msc, 5.8 * msc, 1.7 * msc);
      ctx.moveTo(mx - 1.35 * msc, my - 1.1 * msc);
      ctx.lineTo(mx - 0.85 * msc, my - 10.2 * msc);
      ctx.lineTo(mx, my - 12.2 * msc);
      ctx.lineTo(mx + 0.85 * msc, my - 10.2 * msc);
      ctx.lineTo(mx + 1.35 * msc, my - 1.1 * msc);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Subtle ghost English line (dashed crimson / 2B graphite; text label rendered crisply in drawModernWallyfordLabels!)
    if (ghostP > 0.02 && MF.englishLineToday) {
      const gPts = MF.englishLineToday.map(([e, n]) => proj.toXY(e, n));
      ctx.save();
      ctx.globalAlpha = ghostP;
      if (isKnow) {
        drawGraphitePath(ctx, gPts, { width: Math.max(1.0, 1.3 * sc), alpha: 0.65, seed: 1105 });
      } else {
        ctx.strokeStyle = effDusk >= 0.48 ? "rgba(224, 114, 94, 0.72)" : "rgba(163, 48, 31, 0.68)";
        ctx.lineWidth = Math.max(1.2, 1.75 * sc);
        ctx.setLineDash([5, 5]);
        ctx.lineCap = "round";
        ctx.beginPath();
        gPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // 18b. CRISP CARTOGRAPHIC MODERN WALLYFORD LABELS (DRAWN IN OVERLAY ABOVE WebGL2 LIGHTS, CLIPPED RIGHT OF splitX!)
  function drawModernWallyfordLabels(ctx, proj, W, H, state, knowMix, sc, dusk, splitX, pl, isPortrait) {
    const light = (state && state.light) || {};
    const mDraw = light.modernDraw || 0;
    const hasSplit = splitX !== undefined && splitX !== null && splitX >= 0;
    if (mDraw < 0.005 && !hasSplit) return;

    const MF = S.MODERN_FEATURES;
    if (!MF) return;

    const isKnow = knowMix >= 0.48;
    const effDusk = hasSplit ? 0 : (isKnow ? 0 : dusk);
    const railwayP  = hasSplit ? 1 : (light.modernRailway || 0);
    const a1P       = hasSplit ? 1 : (light.modernA1 || 0);
    const streetsP  = hasSplit ? 1 : (light.modernStreets || 0);
    const memorialP = hasSplit ? 1 : (light.modernMemorial || 0);
    const ghostP    = hasSplit ? 0.90 : (light.englishLineGhost || 0);

    const inkMain = isKnow
      ? "rgba(38, 34, 28, 0.92)"
      : (effDusk >= 0.48 ? "rgba(237, 228, 208, 0.94)" : "rgba(28, 25, 22, 0.92)");
    const inkSub = isKnow
      ? "rgba(58, 52, 44, 0.86)"
      : (effDusk >= 0.48 ? "rgba(224, 230, 238, 0.88)" : "rgba(44, 42, 38, 0.86)");
    const haloCol = (!isKnow && effDusk >= 0.48)
      ? "rgba(18, 27, 40, 0.94)"
      : "rgba(239, 230, 211, 0.97)";

    function haloText(txt, x, y, col, align, lw) {
      ctx.save();
      ctx.textAlign = align || "center";
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.strokeStyle = haloCol;
      ctx.lineWidth = lw || (isPortrait ? 3.5 : 4.2);
      ctx.strokeText(txt, x, y);
      ctx.fillStyle = col;
      ctx.fillText(txt, x, y);
      ctx.restore();
    }

    // Helper: pick a clean screen point + upright tangent angle along a polyline inside the Today visible region
    function pickAnchorOnLine(worldPts, targetE, minScreenX, maxScreenX) {
      const sPts = worldPts.map(([e, n]) => proj.toXY(e, n));
      let bestI = -1, bestScore = 1e9;
      for (let i = 1; i < sPts.length - 1; i++) {
        const sx = sPts[i][0], sy = sPts[i][1];
        if (sx < minScreenX || sx > maxScreenX || sy < pl.top + 22 || sy > pl.bottom - 22) continue;
        const score = Math.abs(worldPts[i][0] - targetE);
        if (score < bestScore) { bestScore = score; bestI = i; }
      }
      if (bestI < 0) return null;
      const a = sPts[Math.max(0, bestI - 1)];
      const b = sPts[Math.min(sPts.length - 1, bestI + 1)];
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      if (ang > Math.PI * 0.5) ang -= Math.PI;
      if (ang < -Math.PI * 0.5) ang += Math.PI;
      return { x: sPts[bestI][0], y: sPts[bestI][1], ang };
    }

    ctx.save();
    if (hasSplit) {
      ctx.beginPath();
      ctx.rect(splitX, pl.top, Math.max(0, pl.right - splitX), pl.bottom - pl.top);
      ctx.clip();
    }

    const minTodayX = hasSplit ? Math.max(pl.left + 32, splitX + 54) : (pl.left + 44);
    const maxTodayX = pl.right - 34;

    // 1. "Wallyford" architectural town title above the village housing blocks
    //    On desktop non-split, skip completely while the large ground cue "Wallyford" is visible (zero duplicate/ghost!).
    //    On portrait phone & split view, the huge ground cue is suppressed, so draw this crisp architectural title cleanly.
    if (streetsP > 0.35) {
      let titleCueVisible = false;
      if (!isPortrait && !hasSplit && knowMix < 0.35 && state && state.activeGroundCues) {
        for (const gc of state.activeGroundCues) {
          if (gc.id === "title_wallyford" && (gc.alpha || 0) > 0.04) titleCueVisible = true;
        }
      }
      const wAlpha = titleCueVisible ? 0 : (hasSplit ? 1.0 : S.smoothstep(0.35, 0.78, streetsP));
      if (wAlpha > 0.04) {
        let [wx, wy] = proj.toXY(336680, isPortrait ? 672385 : 672375);
        if (hasSplit && wx < splitX + 48 && pl.right - splitX > 110) {
          wx = Math.min(pl.right - 48, splitX + 56);
        }
        if (wx > pl.left + 20 && wx < pl.right - 20 && wy > pl.top + 18 && wy < pl.bottom - 18) {
          ctx.save();
          ctx.globalAlpha = wAlpha;
          ctx.textBaseline = "middle";
          ctx.font = `italic 400 ${isPortrait ? 14.5 : 16.5}px "IM Fell English", serif`;
          haloText("Wallyford", wx, wy, inkMain, "center", isPortrait ? 3.8 : 4.4);
          ctx.restore();
        }
      }
    }

    // 2. "East Coast Railway" angled cleanly along the track on the Today side
    if (railwayP > 0.45) {
      const rA = hasSplit ? 1.0 : S.smoothstep(0.45, 0.85, railwayP);
      const anc = pickAnchorOnLine(MF.railway, isPortrait ? 337480 : 337580, minTodayX + 26, maxTodayX - (isPortrait ? 36 : 28));
      if (anc && rA > 0.04) {
        ctx.save();
        ctx.globalAlpha = rA;
        ctx.translate(anc.x, anc.y);
        ctx.rotate(anc.ang);
        ctx.textBaseline = "bottom";
        ctx.font = `italic ${isPortrait ? 10.2 : 12.2}px "IM Fell English", serif`;
        haloText("East Coast Railway", 0, -(isPortrait ? 8 : 9), inkMain, "center", isPortrait ? 3.4 : 4.0);
        ctx.restore();
      }
    }

    // 3. "A1" angled cleanly along the dual carriageway on the Today side
    if (a1P > 0.45) {
      const aA = hasSplit ? 1.0 : S.smoothstep(0.45, 0.85, a1P);
      const anc = pickAnchorOnLine(MF.a1Road, isPortrait ? 337360 : 337480, minTodayX, maxTodayX - 10);
      if (anc && aA > 0.04) {
        ctx.save();
        ctx.globalAlpha = aA;
        ctx.translate(anc.x, anc.y);
        ctx.rotate(anc.ang);
        ctx.textBaseline = "top";
        ctx.font = `${isPortrait ? 10.8 : 12.8}px "IM Fell English", serif`;
        haloText("A1", 0, isPortrait ? 8 : 10, inkMain, "center", isPortrait ? 3.4 : 4.0);
        ctx.restore();
      }
    }

    // 4. "Salter’s Road" angled cleanly along the lower stretch of Salter's Road (clear of memorial & A1!)
    if (streetsP > 0.45) {
      const sA = hasSplit ? 1.0 : S.smoothstep(0.45, 0.88, streetsP);
      const anc = pickAnchorOnLine(MF.saltersRoad, 336605, hasSplit ? splitX + 18 : pl.left + 32, maxTodayX);
      if (anc && sA > 0.04) {
        ctx.save();
        ctx.globalAlpha = sA;
        ctx.translate(anc.x, anc.y);
        ctx.rotate(anc.ang);
        ctx.textBaseline = "bottom";
        ctx.font = `italic ${isPortrait ? 9.6 : 11.4}px "IM Fell English", serif`;
        haloText("Salter’s Road", 0, -6, inkSub, "center", isPortrait ? 3.4 : 4.0);
        ctx.restore();
      }
    }

    // 5. "Memorial · Salter’s Road" crisply placed right beside the classical stone obelisk
    if (memorialP > 0.06 && MF.memorialPos) {
      const [mx, my] = proj.toXY(MF.memorialPos[0], MF.memorialPos[1]);
      if (mx > (hasSplit ? splitX - 4 : pl.left + 14) && mx < pl.right - 14 && my > pl.top + 18 && my < pl.bottom - 18) {
        ctx.save();
        ctx.globalAlpha = hasSplit ? 1.0 : Math.min(1.0, S.smoothstep(0.06, 0.36, memorialP));
        ctx.textBaseline = "middle";
        const mFont = `italic ${isPortrait ? 9.8 : 11.8}px "IM Fell English", serif`;
        ctx.font = mFont;
        const mLbl = "Memorial · Salter’s Road";
        const mw = ctx.measureText(mLbl).width;
        // Prefer right of obelisk in split view so splitX never cuts it; on portrait non-split place left in open space above Howe Mire
        let placeRight = hasSplit || (mx - 9 - mw < pl.left + 8);
        if (!hasSplit && isPortrait && mx - 8 - mw >= pl.left + 8) placeRight = false;
        if (placeRight && mx + 9 + mw > pl.right - 8) placeRight = false;
        const tx = placeRight ? (mx + 9) : (mx - 9);
        const ty = isPortrait ? (my + 9) : (my - 4);
        haloText(mLbl, tx, ty, inkMain, placeRight ? "left" : "right", isPortrait ? 3.6 : 4.2);
        ctx.restore();
      }
    }

    // 6. "The English line stood just about here" — cleanly ABOVE Howe Mire lights / right of dashed line on phone!
    if (ghostP > 0.04 && MF.englishLineToday) {
      // Anchor at n = 671710 (+264 m above midpoint 671446) — in the open gap between A1 & Railway, well above Howe Mire lights!
      const [gx, gy] = proj.toXY(336850, 671710);
      if (gx > (hasSplit ? splitX - 6 : pl.left + 10) && gx < pl.right - 10) {
        ctx.save();
        ctx.globalAlpha = ghostP;
        const txtCol = isKnow
          ? "rgba(68, 60, 50, 0.90)"
          : (effDusk >= 0.48 ? "rgba(237, 228, 208, 0.94)" : "rgba(142, 42, 28, 0.92)");

        if (isPortrait) {
          ctx.font = 'italic 10.4px "IM Fell English", serif';
          ctx.textBaseline = "middle";
          const lines = isKnow ? ["English line", "(best guess)"] : ["The English line", "stood just about here"];
          const maxW = Math.max(...lines.map((ln) => ctx.measureText(ln).width));
          // Prefer tucking cleanly to the RIGHT of the red dashed line (east of all golden lights!)
          if (gx + 8 + maxW <= pl.right - 6) {
            const lx = gx + 8;
            const ly = Math.max(pl.top + 22, Math.min(pl.bottom - 26, gy));
            haloText(lines[0], lx, ly - 6.5, txtCol, "left", 3.4);
            haloText(lines[1], lx, ly + 6.5, txtCol, "left", 3.4);
          } else {
            // Fallback: cleanly ABOVE the north tip of the dashed line & golden Howe Mire lights!
            const [topX, topY] = proj.toXY(336842, 672120);
            const lx = Math.max(pl.left + maxW * 0.5 + 8, Math.min(pl.right - maxW * 0.5 - 8, topX));
            const ly = Math.max(pl.top + 22, topY - 12);
            haloText(lines[0], lx, ly - 6.5, txtCol, "center", 3.4);
            haloText(lines[1], lx, ly + 6.5, txtCol, "center", 3.4);
          }
        } else {
          const lbl = isKnow ? "English line (best guess)" : "The English line stood just about here";
          ctx.font = `italic ${Math.max(11.0, Math.round(12.4 * Math.min(1.15, sc)))}px "IM Fell English", serif`;
          ctx.textBaseline = "middle";
          const lblW = ctx.measureText(lbl).width;
          const fitsRight = gx + 10 + lblW <= pl.right - 10;
          const lx = fitsRight ? (gx + 10) : Math.max(pl.left + lblW + 10, gx - 10);
          const ly = Math.max(pl.top + 18, Math.min(pl.bottom - 18, gy));
          haloText(lbl, lx, ly, txtCol, fitsRight ? "left" : "right", 4.0);
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // 19. WORDS THAT LIVE ON THE GROUND (Printed on the land under WebGL2 armies so armies march over them!)
  function drawGroundCuesUnderArmies(ctx, proj, W, H, state, knowMix, isPortrait, pl) {
    const cues = (state && state.activeGroundCues) || [];
    if (!cues.length || knowMix > 0.35) return;
    const light = (state && state.light) || {};
    const paintKeep = 1 - knowMix;

    for (let i = 0; i < cues.length; i++) {
      const gc = cues[i];
      // Step 7 cue, Step 10 Black Saturday, Step 11 Wallyford render crisply in drawOverlayInk above dusk/figures
      if (gc.style === "cue" || gc.style === "quiet_title" || gc.style === "modern_title") continue;
      // On portrait phone, do NOT render Step 7's floating ground quote ("the skin of an angry hedgehog") over the clash!
      if (isPortrait && (gc.id === "patten_hedgehog" || (gc.step === 7 && gc.style === "patten"))) continue;
      if (gc.alpha < 0.02) continue;

      let [gx, gy] = proj.toXY(gc.e, gc.n);
      gx = Math.max(pl.left + 80, Math.min(pl.right - 80, gx));
      gy = Math.max(pl.top + 48, Math.min(pl.bottom - 48, gy));

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (gc.style === "title") {
        // Step 1 monumental ground title: "THE BATTLE OF PINKIE CLEUGH" printed huge across the East Lothian fields
        const a = gc.alpha * paintKeep * 0.86;
        const mainPx = isPortrait ? Math.round(W * 0.095) : Math.round(Math.min(72, W * 0.050));
        const eyePx  = isPortrait ? 10.5 : 14.5;
        ctx.globalAlpha = a;
        ctx.font = `${eyePx}px "IM Fell English", serif`;
        ctx.fillStyle = "rgba(28, 25, 22, 0.72)";
        ctx.fillText("T H E   B A T T L E   O F", gx, gy - mainPx * 0.68);
        ctx.font = `italic 400 ${mainPx}px "IM Fell English", serif`;
        ctx.fillStyle = "rgba(28, 25, 22, 0.88)";
        ctx.fillText(gc.text, gx, gy);
        if (gc.subtext) {
          ctx.font = `italic ${isPortrait ? 13.5 : 18.5}px "IM Fell English", serif`;
          ctx.fillStyle = "rgba(28, 25, 22, 0.74)";
          ctx.fillText(gc.subtext, gx, gy + mainPx * 0.62);
        }
      } else if (gc.style === "patten_smoke") {
        // Step 8: "The day darkened above head with smoke of shot" — gradually swallowed & softened by gunsmoke!
        const sm = light.smokeLevel || 0;
        const swallow = S.clamp((sm - 0.25) / 0.68, 0, 1);
        const driftX = -swallow * (isPortrait ? 16 : 32);
        const driftY =  swallow * (isPortrait ? 5 : 10);
        const a = gc.alpha * paintKeep * (0.86 - swallow * 0.62);
        const sz = isPortrait ? 15.5 : 26;
        ctx.globalAlpha = Math.max(0, a);
        ctx.font = `italic 400 ${sz}px "IM Fell English", serif`;
        ctx.fillStyle = mixRgba(28, 25, 22, 132, 126, 118, swallow, 1);
        ctx.fillText(gc.text, gx + driftX, gy + driftY);
        if (gc.subtext) {
          ctx.font = `italic ${isPortrait ? 10.5 : 13.5}px "IM Fell English", serif`;
          ctx.fillStyle = mixRgba(44, 38, 32, 136, 130, 122, swallow, 0.76);
          ctx.fillText("— " + gc.subtext, gx + driftX, gy + driftY + sz * 0.92);
        }
      } else if (gc.style === "patten_break") {
        // Step 9: "They fly! They fly!" — individual letters visibly scatter apart along the rout corridors!
        const rout = light.routWave || 0;
        const scatter = S.clamp((gc.progress - 0.16) / 0.84, 0, 1) * 0.65 + rout * 0.55;
        const sz = isPortrait ? 20 : 34;
        ctx.font = `italic 400 ${sz}px "IM Fell English", serif`;
        const chars = Array.from(gc.text);
        const totalW = ctx.measureText(gc.text).width;
        let curX = gx - totalW * 0.5;
        const rng = S.mulberry32(1547920);
        for (let ci = 0; ci < chars.length; ci++) {
          const ch = chars[ci];
          const cw = ctx.measureText(ch).width;
          const cSeed = rng();
          // Stagger break across characters (right/west edge breaks first, sweeping through the phrase!)
          const localB = S.clamp((scatter * 1.45 - (ci / Math.max(1, chars.length)) * 0.35 - cSeed * 0.18), 0, 1);
          const ease = localB * localB;
          // Three rout directions: WNW (Leith), W (Edinburgh), SSW (Dalkeith)
          const branch = ci % 3;
          const vx = branch === 0 ? -1.05 : (branch === 1 ? -1.25 : -0.82);
          const vy = branch === 0 ? -0.42 : (branch === 1 ? -0.06 :  0.88);
          const dist = ease * (isPortrait ? 58 : 115) * (0.75 + cSeed * 0.65);
          const rot = ease * (cSeed - 0.5) * 1.45;
          const chAlpha = gc.alpha * paintKeep * (0.88 - ease * 0.72);
          if (chAlpha > 0.02) {
            ctx.save();
            ctx.translate(curX + cw * 0.5 + vx * dist, gy + vy * dist);
            ctx.rotate(rot);
            ctx.globalAlpha = chAlpha;
            ctx.fillStyle = "rgba(31, 63, 99, 0.92)";
            ctx.fillText(ch, 0, 0);
            ctx.restore();
          }
          curX += cw;
        }
      } else {
        // Standard italic Patten ground quote (Steps 4, 6, 7 desktop open field)
        const sz = isPortrait ? 15.5 : 25;
        ctx.globalAlpha = gc.alpha * paintKeep * 0.82;
        ctx.font = `italic 400 ${sz}px "IM Fell English", serif`;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(239, 230, 211, 0.82)";
        ctx.lineWidth = 3.2;
        ctx.strokeText(gc.text, gx, gy);
        ctx.fillStyle = "rgba(28, 25, 22, 0.86)";
        ctx.fillText(gc.text, gx, gy);
        if (gc.subtext) {
          ctx.font = `italic ${isPortrait ? 10.5 : 13.0}px "IM Fell English", serif`;
          ctx.lineWidth = 2.4;
          ctx.strokeText("— " + gc.subtext, gx, gy + sz * 0.92);
          ctx.fillStyle = "rgba(44, 38, 32, 0.72)";
          ctx.fillText("— " + gc.subtext, gx, gy + sz * 0.92);
        }
      }
      ctx.restore();
    }
  }

  // ════════════════════════════════════════════════════════════════════
  // LAYER 2: GROUND INK CANVAS (ABOVE WebGL2 terrain, BELOW WebGL2 figures!)
  // ════════════════════════════════════════════════════════════════════
  function drawGroundInk(ctx, proj, W, H, state, opts) {
    ctx.clearRect(0, 0, W, H);
    const o = opts || {};
    const knowMix = o.knowMix || 0;
    const paintKeep = 1 - knowMix;
    const isPortrait = o.isPortrait !== undefined ? o.isPortrait : (H > W * 1.05);
    const isClose = proj.spanE < 1200;
    const sc = figScale(proj.pxPerM);
    const pl = S.getPlateRect(W, H);
    const light = (state && state.light) || {};
    const dusk = knowMix > 0.5 ? 0 : (light.duskMix || 0);
    const shDir = shadowScreenDir(state);

    // Step 1 opening progressive reveal: coastline draws itself west->east, then terrain ink fades in with pigmentBleed!
    const coastDraw = knowMix > 0.5 ? 1.0 : (light.coastDraw !== undefined ? light.coastDraw : 1.0);
    const bleedIn = knowMix > 0.5 ? 1.0 : (light.pigmentBleed !== undefined ? light.pigmentBleed : 1.0);
    const landAlpha = S.clamp(bleedIn, 0, 1);

    ctx.save();
    // CRISP COPPERPLATE PLATE CLIP — ZERO milky bottom gradient fog, ZERO bleed into rag-paper folio margins!
    ctx.beginPath();
    ctx.rect(pl.left, pl.top, pl.right - pl.left, pl.bottom - pl.top);
    ctx.clip();

    // 1. OPEN-ESTUARY VARIABLE-NIB IRON-GALL COASTLINE (SELF-DRAWING WEST->EAST IN STEP 1 WITH GLISTENING INK NIB!)
    {
      const cWidth = Math.max(1.05, (knowMix > 0.5 ? 1.48 : 1.66) * sc);
      const cColor = knowMix > 0.5 ? "#1C1916" : terrainInk(dusk, 1.0);
      const cAlpha = knowMix > 0.5 ? 0.94 : (0.88 - dusk * 0.24);
      const effCoast = Math.max(0.025, coastDraw); // At T=0 show one evocative short wet ink stroke at western shore!

      // Combined west->east progress across COAST_WEST (0..0.44) and COAST_EAST (0.44..1.0)
      const wFrac = S.clamp(effCoast / 0.44, 0, 1);
      const eFrac = S.clamp((effCoast - 0.44) / 0.56, 0, 1);
      let nibHead = null, nibAng = 0;

      if (wFrac > 0.002) {
        const wPts = S.COAST_WEST.map(([e, n]) => proj.toXY(e, n));
        const wSl = slicePolylineByArc(wPts, wFrac);
        if (wSl.pts.length >= 2) {
          strokeHandLine(ctx, wSl.pts, { width: cWidth, color: cColor, alpha: cAlpha, breaks: 0, seed: 11, nib: true });
        }
        if (eFrac <= 0.002 && wSl.head) { nibHead = wSl.head; nibAng = wSl.angle; }
      }
      if (eFrac > 0.002) {
        const ePts = S.COAST_EAST.map(([e, n]) => proj.toXY(e, n));
        const eSl = slicePolylineByArc(ePts, eFrac);
        if (eSl.pts.length >= 2) {
          strokeHandLine(ctx, eSl.pts, { width: cWidth, color: cColor, alpha: cAlpha, breaks: 0, seed: 17, nib: true });
        }
        if (effCoast < 0.995 && eSl.head) { nibHead = eSl.head; nibAng = eSl.angle; }
      }

      // Glistening wet dark ink nib tip at the drawing head while coastline draws itself (Step 1)
      if (nibHead && effCoast < 0.995 && knowMix < 0.5) {
        const nibA = S.smoothstep(0.0, 0.06, effCoast) * (1 - S.smoothstep(0.92, 0.995, effCoast));
        if (nibA > 0.02) {
          ctx.save();
          ctx.globalAlpha = nibA;
          ctx.translate(nibHead[0], nibHead[1]);
          // Wet glistening ink bead on the paper
          ctx.fillStyle = "#120F0C";
          ctx.beginPath(); ctx.arc(0, 0, Math.max(1.8, 2.3 * sc), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(244, 236, 218, 0.72)";
          ctx.beginPath(); ctx.arc(-0.55 * sc, -0.55 * sc, Math.max(0.55, 0.75 * sc), 0, Math.PI * 2); ctx.fill();
          // Tiny angled steel dip-pen nib silhouette hovering at the wet head
          ctx.rotate(nibAng - 0.95);
          ctx.fillStyle = "rgba(28, 25, 22, 0.84)";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(10.5 * sc, -2.2 * sc);
          ctx.lineTo(12.2 * sc, 0);
          ctx.lineTo(10.5 * sc, 2.2 * sc);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(237, 228, 208, 0.55)";
          ctx.lineWidth = Math.max(0.45, 0.6 * sc);
          ctx.beginPath(); ctx.moveTo(1.8 * sc, 0); ctx.lineTo(8.5 * sc, 0); ctx.stroke();
          ctx.restore();
        }
      }

      // Subtle short broken horizontal copperplate coastal hatching gathered just seaward of the shore
      if (!isClose && landAlpha > 0.04) {
        const sRng = S.mulberry32(1547303);
        ctx.save();
        ctx.globalAlpha = landAlpha;
        ctx.strokeStyle = knowMix > 0.5
          ? "rgba(44, 38, 32, 0.28)"
          : mixRgba(32, 56, 72, 162, 184, 210, dusk, 0.22 * (1 - dusk * 0.28));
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

    // All remaining interior land ink fades in smoothly with landAlpha (pigmentBleed in Step 1)
    if (landAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = landAlpha;

      // 2. DELICATE ENGRAVED EAST LOTHIAN RUNRIG STRIP-FIELD FURROWS (quietly fade in dusk & today!)
      const stripFade = (1 - dusk * 0.90) * (1 - (light.todayMix || 0) * 0.55);
      if (!isClose && stripFade > 0.04) {
        ctx.save();
        ctx.globalAlpha = landAlpha * stripFade;
        for (let i = 0; i < FIELD_STRIPS.length; i++) {
          const fs = FIELD_STRIPS[i];
          const spts = fs.pts.map(([e, n]) => proj.toXY(e, n));
          if (knowMix > 0.5) {
            drawGraphitePath(ctx, spts, { width: Math.max(0.32, 0.38 * sc), alpha: 0.09, seed: 500 + i });
          } else {
            strokeHandLine(ctx, spts, {
              width: Math.max(0.34, (fs.isEdge ? fs.weight * 1.18 : fs.weight * 0.96) * sc),
              color: fs.isEdge ? "#5E4A2E" : "#786240",
              alpha: fs.isEdge ? 0.25 : 0.17,
              breaks: 0.26,
              seed: 500 + i,
            });
          }
        }
        ctx.restore();
      }

      // 3. ORGANIC MEANDERING 1547 LOTHIAN BROKEN-VERGE CART TRACKS
      if (!isClose || knowMix > 0.5) {
        const roadFade = 1 - dusk * 0.65;
        ctx.save();
        ctx.globalAlpha = landAlpha * roadFade;
        for (let ri = 0; ri < S.ROADS_SMOOTH.length; ri++) {
          const pts = S.ROADS_SMOOTH[ri];
          const spts = pts.map(([e, n]) => proj.toXY(e, n));
          if (knowMix < 0.5) {
            if (dusk < 0.5) {
              strokeHandLine(ctx, spts, { width: Math.max(1.4, 2.2 * sc), color: "#BA9C68", alpha: 0.22 * paintKeep * (1 - dusk * 1.8), breaks: 0.12, seed: 790 + ri * 11 });
            }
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
            const vCol = mixRgba(104, 84, 58, 165, 184, 208, dusk, 1);
            strokeHandLine(ctx, vergeL, { width: Math.max(0.38, 0.52 * sc), color: vCol, alpha: 0.36 * paintKeep, breaks: 0.34, seed: 801 + ri * 7 });
            strokeHandLine(ctx, vergeR, { width: Math.max(0.38, 0.52 * sc), color: vCol, alpha: 0.30 * paintKeep, breaks: 0.38, seed: 819 + ri * 7 });
          } else {
            strokeHandLine(ctx, spts, {
              width: Math.max(1.55, 1.75 * Math.min(1.15, sc)),
              color: "#1C1916",
              alpha: 0.86,
              breaks: 0.04,
              seed: 860 + ri * 17,
              nib: true,
            });
          }
        }
        ctx.restore();
      }

      // 4. CALLIGRAPHIC RIVER ESK BANKS + ENGRAVED CURRENT HATCHES (DUSK-ADAPTED!)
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

        const eskCol = knowMix > 0.5 ? "#1C1916" : terrainInk(dusk, 1.0);
        const flowCol = knowMix > 0.5 ? "#1C1916" : mixRgba(38, 70, 82, 162, 186, 212, dusk, 1.0);
        strokeHandLine(ctx, leftBank,  { width: knowMix > 0.5 ? Math.max(1.75, 1.95 * Math.min(1.18, sc)) : Math.max(0.88, 1.22 * sc), color: eskCol, alpha: knowMix > 0.5 ? 0.94 : (0.80 - dusk * 0.28), breaks: 0, seed: 31, nib: true });
        strokeHandLine(ctx, rightBank, { width: knowMix > 0.5 ? Math.max(1.50, 1.70 * Math.min(1.18, sc)) : Math.max(0.72, 0.90 * sc), color: eskCol, alpha: knowMix > 0.5 ? 0.88 : (0.66 - dusk * 0.24), breaks: 0, seed: 37, nib: true });
        strokeHandLine(ctx, midFlow,   { width: Math.max(0.38, 0.54 * sc), color: flowCol, alpha: knowMix > 0.5 ? 0.36 : (0.30 - dusk * 0.12), breaks: 0.38, seed: 41 });
        strokeHandLine(ctx, midFlow2,  { width: Math.max(0.34, 0.44 * sc), color: flowCol, alpha: knowMix > 0.5 ? 0.26 : (0.22 - dusk * 0.10), breaks: 0.48, seed: 47 });

        if (!isClose && paintKeep > 0.15 && dusk < 0.65) {
          ctx.save();
          ctx.strokeStyle = `rgba(38, 46, 30, ${(0.40 * paintKeep * (1 - dusk * 1.4)).toFixed(3)})`;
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

        if (!isClose) {
          const [mx, my] = proj.toXY(334572, 673238);
          ctx.save();
          ctx.strokeStyle = knowMix > 0.5
            ? "rgba(28, 25, 22, 0.26)"
            : mixRgba(28, 48, 70, 166, 188, 214, dusk, 0.24 * paintKeep);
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

      // 5. LIGHTER, CLEANER WILLIAM ROY COPPERPLATE ESCARPMENT HACHURES (DUSK-ADAPTED SILVER-SLATE!)
      {
        ctx.save();
        for (let i = 0; i < HILL_HACHURES.length; i++) {
          const st = HILL_HACHURES[i];
          const spts = st.pts.map(([e, n]) => proj.toXY(e, n));
          const p0 = spts[0];
          if (p0[0] < -40 || p0[0] > W + 40 || p0[1] < -40 || p0[1] > H + 40) continue;
          const wMax = Math.max(0.32, st.weight * (knowMix > 0.5 ? 1.12 : 0.94) * sc);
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
          const hAlpha = knowMix > 0.5
            ? Math.min(0.66, st.alpha * 1.46)
            : Math.min(0.42, st.alpha * 0.96) * (1 - dusk * 0.45);
          ctx.fillStyle = knowMix > 0.5
            ? `rgba(28, 25, 22, ${hAlpha.toFixed(3)})`
            : mixRgba(56, 44, 30, 178, 196, 218, dusk, hAlpha);
          ctx.beginPath();
          ctx.moveTo(leftSide[0][0], leftSide[0][1]);
          for (let k = 1; k < leftSide.length; k++) ctx.lineTo(leftSide[k][0], leftSide[k][1]);
          for (let k = rightSide.length - 1; k >= 0; k--) ctx.lineTo(rightSide[k][0], rightSide[k][1]);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 6. HOWE MIRE & FALLOW FIELD: FAR MARSH HATCHING vs CLOSE-UP ORGANIC BOG PUDDLES & DIAGONAL PLOUGHED FURROWS!
      {
        const isHoweClose = proj.spanE < 2200;
        const msc = Math.min(1.42, sc);
        const burnPts = S.MIRE_BURN.map(([e, n]) => proj.toXY(e, n));
        strokeHandLine(ctx, burnPts, {
          width: knowMix > 0.5 ? Math.max(1.55, 1.70 * Math.min(1.15, msc)) : Math.max(0.48, 0.56 * msc),
          color: knowMix > 0.5 ? "#1C1916" : mixRgba(62, 93, 92, 166, 188, 214, dusk, 1.0),
          alpha: knowMix > 0.5 ? 0.86 : (0.38 - dusk * 0.14),
          breaks: knowMix > 0.5 ? 0.04 : 0.30,
          seed: 77,
          nib: knowMix > 0.5,
        });

        ctx.save();
        if (!isHoweClose) {
          // Far overview (spanE >= 2200): delicate copperplate horizontal marsh hatching
          if (knowMix > 0.35) {
            const km = Math.min(1, (knowMix - 0.35) / 0.55);
            const mRng = S.mulberry32(771547);
            ctx.strokeStyle = `rgba(28, 25, 22, ${(0.72 * km).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.60, 0.82 * sc);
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

          const farFade = S.smoothstep(2200, 2650, proj.spanE);
          if (farFade > 0.02) {
            ctx.strokeStyle = knowMix > 0.5
              ? `rgba(28, 25, 22, ${(0.78 * farFade).toFixed(3)})`
              : mixRgba(42, 78, 76, 166, 188, 214, dusk, (0.42 * paintKeep + 0.08) * (1 - dusk * 0.45) * farFade);
            ctx.lineWidth = Math.max(0.42, (knowMix > 0.5 ? 0.82 : 0.54) * sc);
            for (const sh of MIRE.shimmers) {
              const [x, y] = proj.toXY(sh.e, sh.n);
              if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
              const wl = sh.lenM * proj.pxPerM;
              ctx.beginPath();
              ctx.moveTo(x - wl * 0.5, y);
              ctx.lineTo(x + wl * 0.5, y);
              ctx.stroke();
            }
          }
        } else {
          // Close-up (spanE < 2200): Authentic 16th-century engraved diagonal ploughed fallow furrows
          // ("a fallow field. The furrows lay sideways to the English horsemen" — Patten!) + organic hand-inked bog puddles!
          const closeAlpha = S.smoothstep(2200, 1680, proj.spanE) * (1 - dusk * 0.72);
          if (closeAlpha > 0.03) {
            // A. Fine hand-ruled diagonal ploughed fallow furrows (solid iron-gall ink in Know mode — attested by Patten!)
            for (let fi = 0; fi < HOWE_CLOSE.furrows.length; fi++) {
              const fr = HOWE_CLOSE.furrows[fi];
              const spts = fr.pts.map(([e, n]) => proj.toXY(e, n));
              const p0 = spts[0], p1 = spts[spts.length - 1];
              if (Math.max(p0[0], p1[0]) < -40 || Math.min(p0[0], p1[0]) > W + 40 ||
                  Math.max(p0[1], p1[1]) < -40 || Math.min(p0[1], p1[1]) > H + 40) continue;
              if (knowMix > 0.5) {
                strokeHandLine(ctx, spts, {
                  width: fr.edge ? Math.max(1.55, 1.70 * Math.min(1.15, msc)) : Math.max(0.95, 1.15 * Math.min(1.15, msc)),
                  color: "#1C1916",
                  alpha: (fr.edge ? 0.86 : 0.52) * closeAlpha,
                  breaks: 0.08,
                  seed: 7100 + fi,
                });
              } else {
                strokeHandLine(ctx, spts, {
                  width: Math.max(0.42, (fr.edge ? 0.72 : 0.52) * msc),
                  color: fr.edge ? "#6D5636" : "#8A714A",
                  alpha: (fr.edge ? 0.28 : 0.20) * paintKeep * closeAlpha,
                  breaks: 0.22,
                  seed: 7100 + fi,
                });
              }
            }

            // B. Delicate organic irregular hand-inked bog puddles inside Howe Mire
            for (let pi = 0; pi < HOWE_CLOSE.puddles.length; pi++) {
              const pd = HOWE_CLOSE.puddles[pi];
              const [cx, cy] = proj.toXY(pd.ce, pd.cn);
              if (cx < -90 || cx > W + 90 || cy < -90 || cy > H + 90) continue;
              const ringPts = pd.ring.map(([e, n]) => proj.toXY(e, n));
              if (ringPts.length < 4) continue;

              // Build smooth closed quadratic spline around the organic multi-lobed puddle
              ctx.save();
              ctx.beginPath();
              const nP = ringPts.length;
              const mLast = [(ringPts[nP - 1][0] + ringPts[0][0]) * 0.5, (ringPts[nP - 1][1] + ringPts[0][1]) * 0.5];
              ctx.moveTo(mLast[0], mLast[1]);
              for (let k = 0; k < nP; k++) {
                const cur = ringPts[k];
                const nxt = ringPts[(k + 1) % nP];
                ctx.quadraticCurveTo(cur[0], cur[1], (cur[0] + nxt[0]) * 0.5, (cur[1] + nxt[1]) * 0.5);
              }
              ctx.closePath();

              // Subtle translucent peat/olive-slate standing water wash (ZERO flat cyan!)
              if (knowMix < 0.5 && paintKeep > 0.08) {
                ctx.fillStyle = `rgba(96, 114, 102, ${(0.145 * paintKeep * closeAlpha).toFixed(3)})`;
                ctx.fill();
              } else if (knowMix >= 0.5) {
                ctx.fillStyle = `rgba(28, 25, 22, ${(0.055 * closeAlpha).toFixed(3)})`;
                ctx.fill();
              }

              // Delicate internal horizontal etched water-ripple hairlines clipped inside the puddle
              ctx.save();
              ctx.clip();
              ctx.strokeStyle = knowMix > 0.5
                ? `rgba(28, 25, 22, ${(0.56 * closeAlpha).toFixed(3)})`
                : `rgba(54, 72, 66, ${(0.28 * paintKeep * closeAlpha).toFixed(3)})`;
              ctx.lineWidth = knowMix > 0.5 ? Math.max(0.75, 0.90 * Math.min(1.15, msc)) : Math.max(0.36, 0.48 * msc);
              ctx.lineCap = "round";
              ctx.beginPath();
              for (let r = 0; r < pd.ripples.length; r++) {
                const rp = pd.ripples[r];
                const [x0, y0] = proj.toXY(rp.e0, rp.n);
                const [x1, y1] = proj.toXY(rp.e1, rp.n);
                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y1);
              }
              ctx.stroke();
              ctx.restore();

              // Crisp hand-inked organic puddle rim (solid dark iron-gall in Know mode!)
              const closedRim = ringPts.concat([ringPts[0]]);
              if (knowMix > 0.5) {
                strokeHandLine(ctx, closedRim, {
                  width: Math.max(1.25, 1.50 * Math.min(1.15, msc)),
                  color: "#1C1916",
                  alpha: 0.84 * closeAlpha,
                  breaks: 0.06,
                  seed: 7400 + pi * 13,
                });
              } else {
                strokeHandLine(ctx, closedRim, {
                  width: Math.max(0.45, 0.60 * msc),
                  color: "#4A564C",
                  alpha: 0.34 * paintKeep * closeAlpha,
                  breaks: 0.24,
                  seed: 7400 + pi * 13,
                });
              }
              ctx.restore();
            }
          }
        }

        // Delicate marsh sedge / reed tufts (crisp dark solid iron-gall ink in Know mode!)
        const reedSc = isHoweClose ? Math.min(1.22, sc) : sc;
        ctx.strokeStyle = knowMix > 0.5
          ? "rgba(28, 25, 22, 0.86)"
          : mixRgba(42, 48, 30, 152, 174, 200, dusk, 0.42 * (1 - dusk * 0.52));
        ctx.lineWidth = knowMix > 0.5 ? Math.max(1.25, 1.50 * reedSc) : Math.max(0.38, 0.46 * reedSc);
        for (const rd of MIRE.reeds) {
          const [x, y] = proj.toXY(rd.e, rd.n);
          if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
          ctx.beginPath();
          ctx.moveTo(x - 2.4 * reedSc, y + 0.4 * reedSc);
          ctx.lineTo(x + 2.4 * reedSc, y + 0.4 * reedSc);
          for (const bl of rd.blades) {
            const bx = x + bl.dx * reedSc * 0.34;
            const bh = bl.h * reedSc * 0.64;
            const tipX = bx + (bl.lean * 0.72 + (bl.dx > 0 ? 1.0 : -1.0)) * reedSc;
            ctx.moveTo(bx, y);
            ctx.quadraticCurveTo(bx + bl.lean * 0.20 * reedSc, y - bh * 0.65, tipX, y - bh);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6a. STEPS 6-9 BOGGY CROSS-DITCH ACROSS THE FALLOW FIELD
      drawCrossDitch(ctx, proj, state, knowMix, sc, dusk);

      // 6b. SCALE-CONSISTENT CLOSE-UP ENGRAVED GROUND
      drawCloseUpGround(ctx, proj, W, H, knowMix);

      // 6c. LIGHTER, DYNAMIC OVERVIEW ARMY UNDER-WASHES
      drawFarArmyMasses(ctx, proj, W, H, state, knowMix, isClose);

      // 7. ILLUSTRATED 16TH-CENTURY LANDMARKS & BURGH SETTLEMENTS
      {
        for (const c of VILLAGES) drawCottage(ctx, proj, c, knowMix, dusk, shDir);
        const solidBoost = knowMix > 0.5 ? 1.22 : 1.0;
        const dayFill = paintKeep * (1 - dusk * 0.85);

        // Historic Medieval Three-Arched Humpback Stone Bridge (333994, 672471 — Musselburgh Old Bridge!)
        {
          const [bx, by] = proj.toXY(333994, 672471);
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(-0.18);
          if (dayFill > 0.05 && shDir.strength > 0.05) {
            const bsg = ctx.createLinearGradient(0, 0, shDir.sx * 11 * sc, shDir.sy * 8 * sc);
            bsg.addColorStop(0.0, `rgba(22, 44, 76, ${(0.26 * dayFill * shDir.strength).toFixed(3)})`);
            bsg.addColorStop(1.0, "rgba(22, 44, 76, 0)");
            ctx.fillStyle = bsg;
            ctx.beginPath();
            ctx.moveTo(-13.5 * sc, -2.5 * sc); ctx.lineTo(-13.5 * sc + shDir.sx * 10 * sc, shDir.sy * 8 * sc + 2 * sc);
            ctx.lineTo(13.0 * sc + shDir.sx * 7 * sc, shDir.sy * 8 * sc + 4 * sc); ctx.lineTo(13.0 * sc, 3.6 * sc);
            ctx.closePath(); ctx.fill();
          }
          if (knowMix > 0.5 || dayFill > 0.06) {
            ctx.fillStyle = knowMix > 0.5 ? "#EFE6D3" : `rgba(203, 184, 148, ${dayFill.toFixed(3)})`;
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
          }
          if (dayFill > 0.10) {
            ctx.fillStyle = `rgba(34, 44, 52, ${0.74 * dayFill})`;
            for (const [ax, ar] of [[-7.4, 2.9], [0, 3.3], [7.4, 2.9]]) {
              ctx.beginPath(); ctx.arc(ax * sc, 3.8 * sc, ar * sc, Math.PI, 0); ctx.closePath(); ctx.fill();
            }
          }
          ctx.strokeStyle = knowMix > 0.5 ? "#1C1916" : terrainInk(dusk, 0.92 - dusk * 0.25);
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

        // Inveresk Kirk (334405, 672038) — weathered sandstone Scottish kirk
        {
          const [ix, iy] = proj.toXY(334405, 672038);
          const inkK = knowMix > 0.5 ? "#1C1916" : terrainInk(dusk, 0.84 - dusk * 0.30);
          ctx.save();
          if (dayFill > 0.05 && shDir.strength > 0.05) {
            const kShX = shDir.sx * 19 * sc, kShY = shDir.sy * 14 * sc;
            const kg = ctx.createLinearGradient(ix - 5 * sc, iy, ix + kShX, iy + kShY);
            kg.addColorStop(0.0, `rgba(22, 44, 76, ${(0.24 * dayFill * shDir.strength).toFixed(3)})`);
            kg.addColorStop(1.0, "rgba(22, 44, 76, 0)");
            ctx.fillStyle = kg;
            ctx.beginPath();
            ctx.moveTo(ix - 5.5 * sc, iy + 2.6 * sc);
            ctx.lineTo(ix + kShX, iy + kShY + 4 * sc);
            ctx.lineTo(ix + kShX * 1.12, iy + kShY + 1.5 * sc);
            ctx.lineTo(ix + kShX * 0.55, iy + kShY * 0.45 - 1 * sc);
            ctx.lineTo(ix - 5.5 * sc, iy - 3.2 * sc);
            ctx.closePath();
            ctx.fill();
          }
          strokeHandLine(ctx, [
            [ix - 11.2 * sc, iy - 2.2 * sc], [ix + 11.4 * sc, iy - 3.2 * sc],
            [ix + 12.6 * sc, iy + 5.4 * sc], [ix - 10.2 * sc, iy + 6.2 * sc], [ix - 11.2 * sc, iy - 2.2 * sc],
          ], { width: Math.max(0.55, 0.78 * solidBoost * sc), color: inkK, alpha: knowMix > 0.5 ? 0.86 : 0.62, breaks: 0.08, seed: 910 });

          if (dayFill > 0.12) {
            ctx.fillStyle = `rgba(218, 206, 178, ${0.92 * dayFill})`;
            ctx.beginPath();
            ctx.moveTo(ix - 5.4 * sc, iy + 2.8 * sc); ctx.lineTo(ix - 5.2 * sc, iy - 3.4 * sc);
            ctx.lineTo(ix + 7.8 * sc, iy - 3.6 * sc); ctx.lineTo(ix + 7.6 * sc, iy + 2.9 * sc);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = `rgba(112, 98, 78, ${0.86 * dayFill})`;
            ctx.beginPath();
            ctx.moveTo(ix - 6.2 * sc, iy - 3.4 * sc); ctx.lineTo(ix + 1.2 * sc, iy - 7.6 * sc); ctx.lineTo(ix + 8.8 * sc, iy - 3.4 * sc);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = `rgba(224, 212, 184, ${0.94 * dayFill})`;
            ctx.fillRect(ix - 5.8 * sc, iy - 12.0 * sc, 4.2 * sc, 14.6 * sc);
            ctx.fillStyle = `rgba(54, 46, 38, ${0.28 * dayFill})`;
            ctx.fillRect(ix - 5.8 * sc, iy - 12.0 * sc, 1.8 * sc, 14.6 * sc);
          }
          const lwK = Math.max(0.66, 0.96 * solidBoost * sc);
          strokeHandLine(ctx, [[ix - 5.6 * sc, iy + 2.8 * sc], [ix + 8.0 * sc, iy + 2.8 * sc], [ix + 7.8 * sc, iy - 3.4 * sc]], { width: lwK, color: inkK, alpha: knowMix > 0.5 ? 0.96 : 0.86, breaks: 0.03, seed: 911 });
          strokeHandLine(ctx, [[ix - 6.2 * sc, iy - 3.4 * sc], [ix + 1.2 * sc, iy - 7.6 * sc], [ix + 8.8 * sc, iy - 3.4 * sc]], { width: lwK, color: inkK, alpha: knowMix > 0.5 ? 0.96 : 0.84, breaks: 0.03, seed: 912 });
          strokeHandLine(ctx, [[ix - 5.8 * sc, iy + 2.6 * sc], [ix - 5.8 * sc, iy - 12.0 * sc], [ix - 3.8 * sc, iy - 18.4 * sc], [ix - 1.6 * sc, iy - 12.0 * sc], [ix - 1.6 * sc, iy + 2.6 * sc]], { width: lwK, color: inkK, alpha: knowMix > 0.5 ? 0.98 : 0.90, breaks: 0.02, seed: 913 });
          ctx.restore();
        }

        // Fa'side Castle (337759, 670982) — crow-stepped Scottish L-plan tower house + SOFTENED TAPERED INK-WASH SHADOW!
        {
          const [fx, fy] = proj.toXY(337759, 670982);
          const scF = sc * 0.82;
          const inkF = knowMix > 0.5 ? "#1C1916" : terrainInk(dusk, 0.86 - dusk * 0.32);
          ctx.save();
          // Subtle tapered watercolour ink-wash shadow (replaces harsh dark slab next to Fa'side Castle!)
          if (dayFill > 0.05 && shDir.strength > 0.05) {
            const cShX = shDir.sx * 20 * scF;
            const cShY = shDir.sy * 15 * scF;
            const fg = ctx.createLinearGradient(fx - 7 * scF, fy + 2 * scF, fx - 7 * scF + cShX, fy + 2 * scF + cShY);
            fg.addColorStop(0.0, `rgba(24, 46, 76, ${(0.20 * dayFill * shDir.strength).toFixed(3)})`);
            fg.addColorStop(0.55, `rgba(24, 46, 76, ${(0.10 * dayFill * shDir.strength).toFixed(3)})`);
            fg.addColorStop(1.0, "rgba(24, 46, 76, 0)");
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.moveTo(fx - 7.5 * scF, fy + 5.0 * scF);
            ctx.quadraticCurveTo(fx - 8 * scF + cShX * 0.55, fy + 6.5 * scF + cShY * 0.65, fx - 8 * scF + cShX, fy + 3.2 * scF + cShY);
            ctx.quadraticCurveTo(fx - 10 * scF + cShX * 0.52, fy - 0.5 * scF + cShY * 0.35, fx - 12 * scF, fy - 1.8 * scF);
            ctx.closePath();
            ctx.fill();
          }
          if (dayFill > 0.12) {
            ctx.fillStyle = `rgba(196, 180, 148, ${0.84 * dayFill})`;
            ctx.beginPath();
            ctx.moveTo(fx - 15.5 * scF, fy + 5.8 * scF); ctx.lineTo(fx - 13.5 * scF, fy - 1.8 * scF);
            ctx.lineTo(fx + 16.2 * scF, fy - 0.8 * scF); ctx.lineTo(fx + 14.8 * scF, fy + 6.8 * scF);
            ctx.closePath(); ctx.fill();

            ctx.fillStyle = `rgba(216, 200, 168, ${0.95 * dayFill})`;
            ctx.fillRect(fx - 8.2 * scF, fy - 17.0 * scF, 11.4 * scF, 21.6 * scF);
            ctx.fillStyle = `rgba(60, 50, 40, ${0.32 * dayFill})`;
            ctx.fillRect(fx - 8.2 * scF, fy - 17.0 * scF, 5.0 * scF, 21.6 * scF);

            ctx.fillStyle = `rgba(204, 188, 156, ${0.94 * dayFill})`;
            ctx.fillRect(fx + 3.2 * scF, fy - 10.6 * scF, 8.2 * scF, 15.2 * scF);
            ctx.fillStyle = `rgba(88, 82, 74, ${0.88 * dayFill})`;
            ctx.beginPath();
            ctx.moveTo(fx - 8.8 * scF, fy - 17.0 * scF); ctx.lineTo(fx - 2.5 * scF, fy - 23.6 * scF); ctx.lineTo(fx + 3.8 * scF, fy - 17.0 * scF);
            ctx.closePath(); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(fx + 2.6 * scF, fy - 10.6 * scF); ctx.lineTo(fx + 7.4 * scF, fy - 15.2 * scF); ctx.lineTo(fx + 12.2 * scF, fy - 10.6 * scF);
            ctx.closePath(); ctx.fill();

            ctx.fillStyle = `rgba(212, 196, 164, ${0.96 * dayFill})`;
            ctx.fillRect(fx - 10.4 * scF, fy - 19.2 * scF, 3.4 * scF, 5.4 * scF);
            ctx.fillStyle = `rgba(74, 70, 66, ${0.92 * dayFill})`;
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

      // 8. WOODLAND GROVES (dusk-adapted, zero Know-mode cutout hole!)
      for (const grove of GROVES) {
        for (const tr of grove) drawUprightTree(ctx, proj, tr, knowMix, dusk, shDir);
      }

      // 8b. STEP 2 RENAISSANCE CROWNS & SNAPPING MARRIAGE TREATY LINE
      drawStep2Crowns(ctx, proj, state, knowMix, sc);

      // 8c. ALL 15 ENGLISH CANNON ON FA'SIDE HILL BROW (STEPS 7-8)
      drawHillGuns15(ctx, proj, state, knowMix, sc, dusk, shDir);

      // 8d. STEP 7 ST GEORGE ROYAL BANNER CLASH MOTIF
      drawBannerClash(ctx, proj, state, knowMix, sc);

      // 9. 4-RIDGE SCOTTISH BARLEY TENTS & PRESTONPANS PAVILIONS (WITH STEP 4 WEST->EAST FOLDING WAVE!)
      const T = (state && state.T) || 0;
      const campAppear = S.smoothstep(45.5, 48.0, T);
      const scCampFade = 1 - S.smoothstep(106.0, 122.0, T);
      const enCampFade = 1 - S.smoothstep(118.0, 136.0, T);
      const scFoldGlobal = light.tentFold || 0;
      const enFoldGlobal = S.smoothstep(94.0, 112.0, T);
      if (knowMix < 0.55 && campAppear > 0.02) {
        if (scCampFade > 0.02) {
          for (let ti = 0; ti < CAMPS.scTents.length; ti++) {
            const t = CAMPS.scTents[ti];
            // West-to-east wave across the 4 barley ridges!
            const uWestEast = S.clamp((t.e - 331720) / 760, 0, 1);
            const localFold = S.clamp((scFoldGlobal * 1.48 - uWestEast * 0.48) / 0.52, 0, 1);
            drawUprightTent(ctx, proj, t, true, knowMix, isPortrait, localFold, campAppear * scCampFade, shDir);
          }
        }
        if (enCampFade > 0.02) {
          for (let ti = 0; ti < CAMPS.enTents.length; ti++) {
            if (isPortrait && ti % 4 === 3) continue;
            const t = CAMPS.enTents[ti];
            const uEn = S.clamp((t.e - 338150) / 800, 0, 1);
            const localEnFold = S.clamp((enFoldGlobal * 1.4 - uEn * 0.4) / 0.6, 0, 1);
            drawUprightTent(ctx, proj, t, false, knowMix, isPortrait, localEnFold, campAppear * enCampFade, shDir);
          }
        }
      }

      // 9b. DYNAMIC 2B GRAPHITE FORMATIONS & EVIDENCE IN "HOW DO WE KNOW?" MODE (ALL 11 STEPS!)
      drawKnowArmyFootprints(ctx, proj, W, H, state, knowMix, sc);

      // 9c. WORDS THAT LIVE ON THE GROUND (Printed on the fields under WebGL2 armies!)
      drawGroundCuesUnderArmies(ctx, proj, W, H, state, knowMix, isPortrait, pl);

      ctx.restore(); // end landAlpha group
    }

    // 10. ALL 65 ENGLISH SHIPS (REVEALING FROM EAST IN STEP 2, BOBBING, FIRING IN STEP 5, FADING AT DUSK!)
    const fleetRev = light.fleetReveal !== undefined ? light.fleetReveal : 1.0;
    if (fleetRev > 0.01 && state && state.fleet) {
      const isStep5 = state.step === 5;
      const isArriving = (state.T || 0) < 48.0;
      for (const sh of state.fleet) {
        let localA = fleetRev;
        let slideE = 0;
        if (isArriving) {
          // Staggered arrival from the eastern sea edge (ships farther east enter first)
          const eastRank = S.clamp((338500 - sh.e) / 3800, 0, 1);
          const u = S.clamp((fleetRev * 1.38 - eastRank * 0.38) / 0.62, 0, 1);
          const ease = 1 - (1 - u) * (1 - u);
          localA = u;
          slideE = (1 - ease) * 620;
        }
        if (localA < 0.02) continue;
        drawHandShip(ctx, proj, sh, knowMix, isPortrait, {
          alpha: localA,
          slideE,
          wallTime: o.wallTime || 0,
          reducedMotion: !!o.reducedMotion,
          dusk,
          isFiringStep5: isStep5,
        });
      }
      // Step 5 & Step 8 galley/ship muzzle flash & splash ink accents
      drawGalleyShotInkAccents(ctx, proj, state, knowMix, sc);
    }

    // 11. STEP 11: MODERN WALLYFORD SELF-DRAWING OVERLAY (RAILWAY, A1, STREETS, MEMORIAL, GHOST LINE + splitX CLIP!)
    drawModernWallyford(ctx, proj, W, H, state, knowMix, sc, dusk, o.splitX, pl);

    ctx.restore();
  }

  // ════════════════════════════════════════════════════════════════════
  // LAYER 4: OVERLAY INK (Neatline, Dynamic Banners, Titles, Toponymy, <=3 Contextual Labels,
  //                       Step 10 One Light, Step 11 Split Divider, Captions, 11-Step Know Notes,
  //                       Interactive 11-Step Day Line, Audio Notice & Loupe)
  // ════════════════════════════════════════════════════════════════════

  const STEP_FALLBACK_CAPTIONS = {
    1:  "Saturday, 10 September 1547 — just after dawn on the East Lothian coast. Ordinary fields beside the River Esk, before the armies take them.",
    2:  "England wanted four-year-old Mary, Queen of Scots, to marry nine-year-old King Edward VI. When Scotland refused, England sent an army north.",
    3:  "West of the Esk, Scottish tents stood in four long ridges like ripe barley. Across the valley, sixty-five English ships rode off Prestonpans beside Somerset’s camp.",
    4:  "At about eight in the morning, the Scots left their strong camp behind and hurried across the River Esk. Nobody knows for certain why they moved.",
    5:  "An English war-galley opened fire from the Firth on Argyll’s Highland archers marching near the shore. They scattered and could not be brought forward again.",
    6:  "Both armies raced for the high ground of Fa’side Hill. Whoever reached the ridge first could fire down on the valley below.",
    7:  "The Scots halted in a fallow field and lowered five-metre pikes. Lord Grey’s horsemen sank in a boggy ditch and broke on the pike wall.",
    8:  "Fifteen English cannon opened from Fa’side Hill, joined by ships, longbows and eight hundred gunners. Smoke closed over the field.",
    9:  "When one Scottish block tried to pull back in the smoke, panic spread across the field. Pikes fell like rushes as the chase ran towards Leith, Edinburgh and Dalkeith.",
    10: "Thousands did not go home — nobody knows the exact count. Each of these 8,200 lights stands for one person; the number and every place are our choice.",
    11: "Nearly five hundred years later, the railway, the A1 and Wallyford sit across the same ground. Drag the line to compare 1547 and today.",
  };

  function drawCopperplateNeatline(ctx, W, H, knowMix, dusk) {
    const pl = S.getPlateRect(W, H);
    const rng = S.mulberry32(1547111);
    const d = knowMix >= 0.48 ? 0 : (dusk || 0);
    const ink = knowMix >= 0.48 ? "rgba(38, 34, 28, 0.88)" : folioInk(d, d >= 0.48 ? 0.62 : 0.84);
    const fine = knowMix >= 0.48 ? "rgba(48, 42, 36, 0.42)" : folioInk(d, d >= 0.48 ? 0.30 : 0.40);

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

    brokenRule(pl.left,  pl.top,    pl.right, pl.top,    1.28, ink);
    brokenRule(pl.right, pl.top,    pl.right, pl.bottom, 1.28, ink);
    brokenRule(pl.right, pl.bottom, pl.left,  pl.bottom, 1.28, ink);
    brokenRule(pl.left,  pl.bottom, pl.left,  pl.top,    1.28, ink);

    const ins = 3.5;
    brokenRule(pl.left + ins,  pl.top + ins,    pl.right - ins, pl.top + ins,    0.58, fine);
    brokenRule(pl.right - ins, pl.top + ins,    pl.right - ins, pl.bottom - ins, 0.58, fine);
    brokenRule(pl.right - ins, pl.bottom - ins, pl.left + ins,  pl.bottom - ins, 0.58, fine);
    brokenRule(pl.left + ins,  pl.bottom - ins, pl.left + ins,  pl.top + ins,    0.58, fine);
  }

  // Exported exact Day Line geometry for pointer scrubbing & keyboard/click hit-testing in app.js
  function getDayLineRect(W, H, isPortrait) {
    const portrait = isPortrait !== undefined ? isPortrait : (H > W * 1.05);
    const pl = S.getPlateRect(W, H);
    const left = pl.left;
    const right = pl.right;
    const width = Math.max(1, right - left);
    // Anchored tightly beneath the phone caption (eliminates dead gap on 390x844 while keeping safe bottom margin!)
    const baseY = portrait ? Math.min(H - 64, pl.bottom + 178) : (H - 44);
    return {
      left,
      right,
      width,
      baseY,
      top: baseY - 26,
      bottom: baseY + 38,
      height: 64,
    };
  }

  // Exported 11 step knot coordinates on the Day Line mapped linearly to bm.t / S.DURATION
  function getStepKnotPositions(W, H, isPortrait) {
    const rect = getDayLineRect(W, H, isPortrait);
    const dur = S.DURATION || 404.0;
    return (S.STEP_BOOKMARKS || []).map((bm) => {
      const u = S.clamp(bm.t / dur, 0, 1);
      return {
        step: bm.step,
        t: bm.t,
        endT: bm.endT,
        u,
        x: rect.left + u * rect.width,
        y: rect.baseY,
        hour: bm.hour,
        title: bm.title,
      };
    });
  }

  // Full 11-step interactive hand-inked Day Line: inked up to state.T / S.DURATION, dry graphite ahead!
  function drawDayLine(ctx, proj, W, H, state, opts) {
    const o = opts || {};
    const prof = S.DAY_LINE_PROFILE;
    const isPortrait = o.isPortrait !== undefined ? o.isPortrait : (H > W * 1.05);
    const knowMix = o.knowMix || 0;
    const light = (state && state.light) || {};
    const dusk = knowMix >= 0.48 ? 0 : (light.duskMix || 0);
    const pl = S.getPlateRect(W, H);
    const rect = getDayLineRect(W, H, isPortrait);
    const knots = getStepKnotPositions(W, H, isPortrait);
    const padL = rect.left;
    const spanX = rect.width;
    const baseY = rect.baseY;
    const dur = S.DURATION || 404.0;
    const rng = S.mulberry32(15473);

    const curT = state && Number.isFinite(state.T) ? state.T : 62.0;
    const curU = S.clamp(curT / dur, 0, 1);
    const curX = padL + curU * spanX;
    const activeStep = (state && state.step) || 3;

    // Exact linear time-mapped step stop fractions
    const xStops = knots.map((k) => k.u);
    const step9U  = 272 / dur; // 0.6733 (They fly! — indigo frays into loose hairs)
    const step10U = 310 / dur; // 0.7673 (Black Saturday — gold #FFC867 dots)
    const step11U = 354 / dur; // 0.8762 (Wallyford — one clean modern line)
    const hedgehogU = 198 / dur; // 0.490 (Step 7 clash knot)

    // Colors snap crisply at dusk = 0.48 between warm rag paper and Step 10 deep vellum-slate dusk
    const isDusk = dusk >= 0.48;
    const scInkCol = isDusk ? "rgba(108, 158, 212, 1)" : "rgba(31, 63, 99, 1)";
    const enInkCol = isDusk ? "rgba(224, 114, 92, 1)" : "rgba(163, 48, 31, 1)";
    const futureCol = isDusk ? "rgba(188, 202, 220, 1)" : "rgba(62, 56, 48, 1)";
    const mainInkCol = folioInk(dusk, 1);

    const N = 240;
    const scPts = [], enPts = [], scThick = [], enThick = [];

    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = padL + u * spanX;
      let k = 0;
      while (k < xStops.length - 1 && u > xStops[k + 1]) k++;
      const kNext = Math.min(prof.length - 1, k + 1);
      const u0 = xStops[k];
      const u1 = k < xStops.length - 1 ? xStops[k + 1] : 1.0;
      const segT = S.clamp((u - u0) / Math.max(1e-6, u1 - u0), 0, 1);
      const sT = segT * segT * (3 - 2 * segT);
      const a = prof[Math.min(k, prof.length - 1)];
      const b = prof[kNext];

      // Steps 1-2 have dist=0 in battle-data because armies haven't assembled; keep threads wide apart in Steps 1-3!
      const distA = a.step <= 2 ? 5310 : a.dist;
      const distB = b.step <= 2 ? 5310 : b.dist;
      const dist = distA * (1 - sT) + distB * sT;
      const scWA = a.step <= 2 ? 8500 : a.scW;
      const scWB = b.step <= 2 ? 8500 : b.scW;
      const enWA = a.step <= 2 ? 6800 : a.enW;
      const enWB = b.step <= 2 ? 6800 : b.enW;
      const scW = scWA * (1 - sT) + scWB * sT;
      const enW = enWA * (1 - sT) + enWB * sT;

      const halfGap = (dist / 5310) * (isPortrait ? 13.5 : 16.8);
      // Dramatic crossing tangle knot at Step 7 (The hedgehog)
      const tangle = Math.exp(-Math.pow((u - hedgehogU) / 0.026, 2));
      const ripple = Math.sin(u * 42) * 0.62;
      const scY = baseY + halfGap * 0.94 + ripple - tangle * (isPortrait ? 6.2 : 8.2);
      const enY = baseY - halfGap * 0.94 + Math.sin(u * 54) * 0.68 + tangle * (isPortrait ? 7.2 : 9.6);

      scPts.push([x, scY]);
      enPts.push([x, enY]);
      scThick.push(Math.max(1.05, (scW / 21960) * (isPortrait ? 3.5 : 3.9)));
      enThick.push(Math.max(1.05, (enW / 16600) * (isPortrait ? 3.0 : 3.2)));
    }

    // Draw one army thread: rich coloured ink up to min(curU, stopU), dry graphite pencil ahead of curU
    function drawThread(pts, thicks, inkCol, stopU) {
      const stopIdx = Math.min(N, Math.round(stopU * N));
      const cutIdx = Math.min(stopIdx, Math.round(curU * N));
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Past / inked portion (variable width reflecting formation strength!)
      if (cutIdx >= 1) {
        ctx.strokeStyle = inkCol;
        ctx.globalAlpha = knowMix > 0.5 ? 0.72 : 0.94;
        for (let i = 0; i < cutIdx; i++) {
          ctx.lineWidth = knowMix > 0.5 ? thicks[i] * 0.82 : thicks[i];
          ctx.beginPath();
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
          ctx.stroke();
        }
      }

      // Future / dry graphite pencil portion
      for (let i = cutIdx; i < stopIdx; i++) {
        ctx.strokeStyle = futureCol;
        ctx.globalAlpha = (i % 5 === 0) ? 0.22 : 0.38;
        ctx.lineWidth = Math.max(0.95, thicks[i] * 0.54);
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawThread(scPts, scThick, scInkCol, step9U);
    drawThread(enPts, enThick, enInkCol, step10U);

    // Step 9 (They fly!): Indigo thread frays into dozens of fine loose ink hairs!
    {
      ctx.save();
      const routIdx = Math.min(N, Math.round(step9U * N));
      const routP = scPts[routIdx];
      const maxFrayLen = (step10U - step9U) * spanX * 1.18;
      const nStrands = isPortrait ? 18 : 28;
      const frayProg = S.clamp((curU - step9U) / Math.max(0.01, step10U - step9U), 0, 1);

      for (let h = 0; h < nStrands; h++) {
        const uSp = (h / Math.max(1, nStrands - 1) - 0.5) * 2.0 + (rng() - 0.5) * 0.14;
        const bell = Math.exp(-uSp * uSp * 1.05);
        const spread = uSp * (isPortrait ? 11.5 : 17.5) * (0.76 + rng() * 0.42);
        const len = maxFrayLen * (0.36 + bell * 0.44 + rng() * 0.22);
        const ox = routP[0] + rng() * (isPortrait ? 2.5 : 5.0);
        const oy = routP[1] + (rng() - 0.5) * 1.8;
        const strandInked = frayProg > (h % 5) * 0.12 && curU >= step9U;
        const baseRGB = strandInked
          ? (isDusk ? "108, 158, 212" : "31, 63, 99")
          : (isDusk ? "178, 194, 214" : "62, 56, 48");
        const al = (strandInked ? (0.34 + rng() * 0.30) : (0.18 + rng() * 0.16)) * (knowMix > 0.5 ? 0.80 : 1.0);
        const g = ctx.createLinearGradient(ox, oy, ox + len, oy + spread);
        g.addColorStop(0.0, `rgba(${baseRGB}, ${al.toFixed(3)})`);
        g.addColorStop(0.65, `rgba(${baseRGB}, ${(al * 0.58).toFixed(3)})`);
        g.addColorStop(1.0, `rgba(${baseRGB}, 0)`);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.bezierCurveTo(
          ox + len * 0.30, oy + spread * 0.24,
          ox + len * 0.68, oy + spread * 0.88 + (rng() - 0.5) * 3.2,
          ox + len, oy + spread
        );
        ctx.strokeStyle = g;
        ctx.lineWidth = (strandInked ? 0.62 : 0.46) + rng() * 0.34;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Step 10 (Black Saturday): Scatter of tiny gold #FFC867 dots (inked up to curU, graphite stipple ahead!)
    {
      ctx.save();
      const duskSpan = step11U - step10U;
      const nLights = isPortrait ? 14 : 24;
      ctx.strokeStyle = folioInk(dusk, 0.20);
      ctx.lineWidth = 0.68;
      ctx.beginPath();
      ctx.moveTo(padL + step10U * spanX, baseY);
      ctx.lineTo(padL + step11U * spanX, baseY);
      ctx.stroke();

      for (let g = 0; g < nLights; g++) {
        const ux = (g + 0.22 + rng() * 0.56) / nLights;
        const dotU = step10U + ux * duskSpan;
        const uy = (rng() + rng() - 1.0) * 0.46;
        const gx = padL + dotU * spanX;
        const gy = baseY + uy * (isPortrait ? 8.5 : 12.5);
        const rad = (isPortrait ? 0.85 : 1.15) + rng() * (isPortrait ? 0.55 : 0.72);
        const isLit = dotU <= curU;

        if (isLit) {
          // Warm gold #FFC867 ember with subtle warm ochre rim for contrast on paper & dusk!
          ctx.fillStyle = `rgba(182, 122, 34, ${(0.36 * (knowMix > 0.5 ? 0.65 : 1.0)).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(gx, gy, rad * 1.48, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#FFC867";
          ctx.beginPath(); ctx.arc(gx, gy, rad * 0.92, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = isDusk ? "rgba(188, 200, 218, 0.42)" : "rgba(78, 70, 58, 0.42)";
          ctx.beginPath(); ctx.arc(gx, gy, rad * 0.72, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    // Step 11 (Wallyford): One clean modern line (inked up to curU, dry graphite ahead)
    {
      const x11Start = padL + step11U * spanX;
      const x11End = padL + spanX;
      const x11Split = S.clamp(curX, x11Start, x11End);
      ctx.save();
      if (x11Split > x11Start + 0.5) {
        ctx.strokeStyle = folioInk(dusk, 0.86);
        ctx.lineWidth = 1.65;
        ctx.beginPath(); ctx.moveTo(x11Start, baseY); ctx.lineTo(x11Split, baseY); ctx.stroke();
      }
      if (x11End > x11Split + 0.5) {
        ctx.strokeStyle = futureCol;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(x11Split, baseY); ctx.lineTo(x11End, baseY); ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle hand-inked step knots at each of the 11 steps
    {
      ctx.save();
      for (let i = 0; i < knots.length; i++) {
        const kn = knots[i];
        const isPast = kn.u <= curU + 0.004;
        const isCurrent = kn.step === activeStep;
        ctx.strokeStyle = isPast ? folioInk(dusk, isCurrent ? 0.82 : 0.46) : folioInk(dusk, 0.28);
        ctx.lineWidth = isCurrent ? 1.15 : 0.75;
        ctx.beginPath();
        ctx.moveTo(kn.x, baseY - (isCurrent ? 6.5 : 4.2));
        ctx.lineTo(kn.x, baseY + (isCurrent ? 6.5 : 4.2));
        ctx.stroke();

        ctx.fillStyle = isPast ? folioInk(dusk, isCurrent ? 0.90 : 0.55) : folioInk(dusk, 0.30);
        ctx.beginPath();
        ctx.arc(kn.x, baseY, isCurrent ? 2.1 : 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Crisp inked playhead needle & hollow diamond thumb handle at state.T / S.DURATION
    {
      const idx = Math.min(N, Math.round(curU * N));
      ctx.save();
      ctx.strokeStyle = folioInk(dusk, 0.84);
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(curX, baseY - (isPortrait ? 17 : 20));
      ctx.lineTo(curX, baseY + (isPortrait ? 16 : 18));
      ctx.stroke();
      const dr = isPortrait ? 5.2 : 4.4;
      ctx.fillStyle = isDusk ? "#161F2D" : "#EFE6D3";
      ctx.strokeStyle = mainInkCol;
      ctx.lineWidth = isPortrait ? 1.55 : 1.35;
      ctx.beginPath();
      ctx.moveTo(curX, baseY - dr); ctx.lineTo(curX + dr, baseY);
      ctx.lineTo(curX, baseY + dr); ctx.lineTo(curX - dr, baseY);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Thread-intersection dots when both threads are present
      if (curU <= step9U) {
        for (const py of [scPts[idx][1], enPts[idx][1]]) {
          ctx.fillStyle = mainInkCol;
          ctx.beginPath(); ctx.arc(curX, py, 2.0, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    // Clean small hour lettering — clear dusk vs today separation on 390 px phone & highlights ONLY activeStep!
    {
      const mobileKeep = new Set([1, 3, 5, 7, 9, 10, 11]); // 6 am, 7 am, 9 am, 11.30, 1 pm, dusk, today
      ctx.save();
      ctx.textBaseline = "top";
      const lblY = baseY + (isPortrait ? 21 : 20);
      for (let i = 0; i < knots.length; i++) {
        const kn = knots[i];
        if (!kn.hour) continue;
        if (isPortrait && !mobileKeep.has(kn.step)) continue;
        const shortLabel = kn.hour.replace(" am", " am").replace("11.30 am", "11.30").replace("12.30 pm", "12.30");

        let lx = kn.x;
        let align = kn.u <= 0.01 ? "left" : (kn.u >= 0.96 ? "right" : "center");
        if (kn.step === 10) {
          // Step 10 (dusk: 310..354): midpoint on wide desktop; cleanly at knot 310 (+2px) on 390px phone so T=346 playhead stays clear!
          lx = isPortrait ? (kn.x + 2) : (padL + ((310 + 354) * 0.5 / dur) * spanX);
          align = "center";
        } else if (kn.step === 11) {
          // Step 11 (today: 354..404): right-aligned to plate edge on 390px phone (clear of T=346 playhead & dusk!), midpoint on desktop!
          if (isPortrait) {
            lx = padL + spanX;
            align = "right";
          } else {
            lx = padL + ((354 + 404) * 0.5 / dur) * spanX;
            align = "center";
          }
        }

        const isNow = kn.step === activeStep;
        ctx.textAlign = align;
        ctx.fillStyle = isNow
          ? folioInk(dusk, 0.98)
          : (kn.u <= curU + 0.002 ? folioInk(dusk, 0.56) : folioInk(dusk, 0.42));
        ctx.font = isNow
          ? `${isPortrait ? 11.8 : 13.5}px "IM Fell English", serif`
          : `italic ${isPortrait ? 10.2 : 11.6}px "IM Fell English", serif`;
        ctx.fillText(shortLabel, lx, lblY);

        // Delicate short active underline strictly under state.step's own hour label!
        if (isNow) {
          const tw = ctx.measureText(shortLabel).width;
          const x0 = align === "left" ? lx : (align === "right" ? lx - tw : lx - tw * 0.5);
          const uy = lblY + (isPortrait ? 14.0 : 15.5);
          ctx.strokeStyle = folioInk(dusk, 0.72);
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(x0, uy);
          ctx.lineTo(x0 + tw, uy);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Engraved adaptive scale bar aligned cleanly to plate left margin (dusk-adapted!)
    {
      let barM = 1000, barLabel = "1 km";
      if (proj.spanE < 450)       { barM = 50;  barLabel = "50 m (figures enlarged)"; }
      else if (proj.spanE < 1400) { barM = 200; barLabel = "200 m"; }
      else if (proj.spanE < 3600) { barM = 500; barLabel = "500 m"; }
      const barPx = Math.max(36, Math.min(isPortrait ? 86 : 168, Math.round(barM * proj.pxPerM)));
      const sbX = padL, sbY = isPortrait ? (pl.bottom + 14) : (H - 96);
      ctx.save();
      ctx.strokeStyle = folioInk(dusk, 0.76);
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(sbX, sbY); ctx.lineTo(sbX + barPx, sbY);
      ctx.moveTo(sbX, sbY - 4); ctx.lineTo(sbX, sbY + 3);
      ctx.moveTo(sbX + barPx * 0.5, sbY - 2.5); ctx.lineTo(sbX + barPx * 0.5, sbY + 2);
      ctx.moveTo(sbX + barPx, sbY - 4); ctx.lineTo(sbX + barPx, sbY + 3);
      ctx.stroke();
      ctx.font = `italic ${isPortrait ? 10.6 : 11.5}px "IM Fell English", serif`;
      ctx.fillStyle = folioInk(dusk, 0.76);
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(barLabel, sbX + barPx + 7, sbY + 4);
      ctx.restore();
    }
  }

  // CLEAN, NON-SMUDGED BARE-PAPER "HOW DO WE KNOW?" TYPOGRAPHY (WORKS ON EVERY STEP 1-11!)
  // Crisp bare rag-paper (#EDE4D0 at 0.94 alpha) with fine broken ink top/bottom hairline rules — zero bleed-through, zero dark boxes!
  function drawKnowBarePaperNotes(ctx, proj, W, H, state, knowMix, isPortrait) {
    if (knowMix < 0.06) return;
    const h = (state && state.honesty) || S.STEP3_HONESTY;
    const alpha = Math.max(0, Math.min(1, (knowMix - 0.14) / 0.86));
    const pl = S.getPlateRect(W, H);
    const step = (state && state.step) || 3;
    const stepTitle = (state && state.title) || h.title || "Two armies";
    const stepTime = (state && state.timeLabel) ? `10 September 1547 — ${state.timeLabel}` : "10 September 1547";

    ctx.save();
    ctx.globalAlpha = alpha;

    // Subtle bare-paper typography stroke (ONLY on letterforms, NEVER a dark smudge!) so letters stay crisp over any fine line
    function crispPaperText(text, x, y, col, align) {
      ctx.save();
      ctx.textAlign = align || "left";
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.strokeStyle = "rgba(237, 228, 208, 0.92)";
      ctx.lineWidth = 2.4;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = col;
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    function measureBulletHeight(list, maxW, lineH, font) {
      ctx.font = font;
      const indent = 13;
      let total = 0;
      for (let i = 0; i < list.length; i++) {
        const words = String(list[i] || "").split(" ");
        let line = "", lines = 0;
        for (const w of words) {
          const test = line ? line + " " + w : w;
          if (ctx.measureText(test).width > (maxW - indent) && line) {
            lines++;
            line = w;
          } else {
            line = test;
          }
        }
        if (line) lines++;
        total += lines * lineH + 2.5;
      }
      return total;
    }

    function countWrappedLines(text, maxW, font) {
      ctx.font = font;
      const words = String(text || "").split(" ");
      let line = "", lines = 0;
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > maxW && line) {
          lines++;
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines++;
      return lines;
    }

    // Pick 1-2 complete, crisp sentences for phone Know mode — NEVER mid-word "..." truncation!
    function pickPhoneSentences(items, prefix, maxW, font, maxLines) {
      const sentences = [];
      for (const item of (items || [])) {
        const clean = String(item || "").trim();
        if (!clean) continue;
        // Split cleanly at sentence-ending punctuation while keeping quotes intact
        const parts = clean.match(/[^.!?]+[.!?]+(?:[”"’'])?(?=\s|$)|[^.!?]+$/g);
        if (parts) {
          for (const p of parts) {
            const s = p.trim();
            if (s) sentences.push(s);
          }
        }
      }
      if (!sentences.length) return prefix.trim();
      let chosen = prefix + sentences[0];
      if (sentences.length >= 2) {
        const two = chosen + " " + sentences[1];
        if (countWrappedLines(two, maxW, font) <= maxLines) {
          chosen = two;
        }
      }
      return chosen;
    }

    function drawBulletWrapped(text, x, y, maxW, lineH, font, color) {
      ctx.font = font;
      ctx.textBaseline = "top";
      const indent = 13;
      crispPaperText("—", x, y, color, "left");
      const words = String(text || "").split(" ");
      let line = "", cy = y;
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > (maxW - indent) && line) {
          crispPaperText(line, x + indent, cy, color, "left");
          line = w;
          cy += lineH;
        } else {
          line = test;
        }
      }
      if (line) { crispPaperText(line, x + indent, cy, color, "left"); cy += lineH; }
      return cy;
    }

    function drawWrapped(text, x, y, maxW, lineH, font, color, align) {
      ctx.font = font;
      ctx.textBaseline = "top";
      const words = String(text || "").split(" ");
      let line = "", cy = y;
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > maxW && line) {
          crispPaperText(line, x, cy, color, align || "left");
          line = w;
          cy += lineH;
        } else {
          line = test;
        }
      }
      if (line) { crispPaperText(line, x, cy, color, align || "left"); cy += lineH; }
      return cy;
    }

    if (!isPortrait) {
      const bodyFont = '11.8px "IM Fell English", serif';

      // Helper: crisp open rag-paper sheet (#EDE4D0 solid at 0.94 alpha, zero dark box or rounded corners, clipped inside plate)
      function paintCrispBareRagPaper(x, y, w, hBox) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(pl.left + 4, pl.top + 4, pl.right - pl.left - 8, pl.bottom - pl.top - 8);
        ctx.clip();
        ctx.fillStyle = "rgba(237, 228, 208, 0.94)";
        ctx.fillRect(x, y, w, hBox);
        ctx.restore();
      }

      // ── LEFT QUIET MARGIN / OPEN WATER BAY: HEADER, LEGEND & WHAT WE KNOW ──
      const kX = pl.left + 22;
      const kW = Math.min(350, Math.max(260, W * 0.25));
      const yK0 = pl.top + 18;
      const knownList = h.known || [];
      const leftH = 13 + 30 + 18 + 22 + 7 + 16 + measureBulletHeight(knownList, kW, 14.2, bodyFont) + 10;

      // Crisp bare rag-paper (#EDE4D0 at 0.94 alpha) with fine broken ink top/bottom hairline rules — zero hatching bleed-through!
      paintCrispBareRagPaper(kX - 12, yK0 - 8, kW + 24, leftH + 14);
      strokeHandLine(ctx, [[kX - 12, yK0 - 8], [kX + kW + 12, yK0 - 8]], { width: 0.72, color: "#1C1916", alpha: 0.36, breaks: 0.10, seed: 500 });

      let yK = yK0;
      ctx.textBaseline = "top";
      ctx.font = '9.6px "IM Fell English", serif';
      crispPaperText(`THE BATTLE OF PINKIE CLEUGH  ·  STEP ${step}`, kX, yK, "rgba(28, 25, 22, 0.72)", "left");
      yK += 13;

      ctx.font = 'italic 400 26px "IM Fell English", serif';
      crispPaperText(stepTitle, kX, yK, "#1C1916", "left");
      yK += 30;

      ctx.font = 'italic 11.8px "IM Fell English", serif';
      crispPaperText(stepTime, kX, yK, "rgba(28, 25, 22, 0.76)", "left");
      yK += 18;

      // Legend: Solid ink vs Sketched 2B pencil
      strokeHandLine(ctx, [[kX, yK + 6], [kX + 26, yK + 6]], { width: 1.9, color: "#1C1916", alpha: 0.92, breaks: 0, seed: 501 });
      ctx.font = '11.6px "IM Fell English", serif';
      crispPaperText("Solid ink — known", kX + 32, yK, "#1C1916", "left");

      const px0 = kX + 146, py0 = yK + 6;
      drawGraphitePath(ctx, [[px0, py0], [px0 + 26, py0]], { width: 0.95, alpha: 0.46, color: "#6E665C", color2: "#8E867B", seed: 502 });
      ctx.font = 'italic 11.6px "IM Fell English", serif';
      crispPaperText("Pencil — guessed", px0 + 32, yK, "#6E665C", "left");
      yK += 22;

      // Fine broken ink hairline framing WHAT WE KNOW (zero boxes/cards!)
      strokeHandLine(ctx, [[kX, yK], [kX + kW, yK]], { width: 0.80, color: "#1C1916", alpha: 0.44, breaks: 0.08, seed: 503 });
      yK += 7;
      ctx.font = 'italic 11.0px "IM Fell English", serif';
      crispPaperText("WHAT WE KNOW", kX, yK, "#1C1916", "left");
      yK += 16;

      for (let i = 0; i < knownList.length; i++) {
        yK = drawBulletWrapped(knownList[i], kX, yK, kW, 14.2, bodyFont, "#1C1916") + 2.5;
      }
      strokeHandLine(ctx, [[kX - 12, yK0 - 8 + leftH + 14], [kX + kW + 12, yK0 - 8 + leftH + 14]], { width: 0.72, color: "#1C1916", alpha: 0.36, breaks: 0.10, seed: 504 });

      // ── RIGHT QUIET MARGIN / OPEN GROUND: WHAT WE ARE GUESSING (keeps Inveresk & Howe Mire 100% clear!) ──
      const gW = Math.min(360, Math.max(270, W * 0.255));
      const gX = pl.right - gW - 22;
      // On Steps 1-3, place cleanly in the quiet eastern farmland below Prestonpans & north of Fa'side Castle;
      // on Steps 4-11, place cleanly in the quiet upper-right margin!
      const yG0 = (step <= 3) ? (pl.top + 286) : (pl.top + 18);
      const guessList = h.guess || h.guessing || [];
      const rightH = 7 + 16 + measureBulletHeight(guessList, gW, 14.2, bodyFont) + 10;

      // Crisp bare rag-paper (#EDE4D0 at 0.94 alpha) with fine broken top/bottom hairline rules
      paintCrispBareRagPaper(gX - 12, yG0 - 8, gW + 24, rightH + 14);
      strokeHandLine(ctx, [[gX - 12, yG0 - 8], [gX + gW + 12, yG0 - 8]], { width: 0.72, color: "#4A433A", alpha: 0.38, breaks: 0.14, seed: 505 });

      let yG = yG0;
      yG += 3;
      ctx.font = 'italic 11.0px "IM Fell English", serif';
      crispPaperText("WHAT WE ARE GUESSING", gX, yG, "#4A433A", "left");
      yG += 16;

      for (let i = 0; i < guessList.length; i++) {
        yG = drawBulletWrapped(guessList[i], gX, yG, gW, 14.2, bodyFont, "#3B342C") + 2.5;
      }
      strokeHandLine(ctx, [[gX - 12, yG0 - 8 + rightH + 14], [gX + gW + 12, yG0 - 8 + rightH + 14]], { width: 0.72, color: "#4A433A", alpha: 0.38, breaks: 0.14, seed: 506 });

      // ── CURATORIAL QUESTION & SOURCES IN LOWER BARE RAG-PAPER MARGIN ──
      const qY = pl.bottom + 14;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = 'italic 16.5px "IM Fell English", serif';
      ctx.fillStyle = "#1C1916";
      ctx.fillText(h.question || "", W * 0.5, qY);
      ctx.font = 'italic 11.4px "IM Fell English", serif';
      ctx.fillStyle = "rgba(28, 25, 22, 0.66)";
      ctx.fillText(h.sources || "Sources: William Patten, The Expedition into Scotland (1548); Historic Environment Scotland (BTL15).", W * 0.5, qY + 23);
    } else {
      // ── PHONE PORTRAIT (390 x 844): CRISP KEY INSIDE TOP + COMPLETE-SENTENCE HONESTY TIGHTLY ABOVE DAY LINE ──
      ctx.textBaseline = "top";
      ctx.font = 'italic 10.6px "IM Fell English", serif';
      crispPaperText("Solid ink: what we know   —   Sketched pencil: guessed", W * 0.5, pl.top + 8, "#1C1916", "center");

      const dlRect = getDayLineRect(W, H, true);
      const maxBottom = dlRect.top - 4;
      let yK = pl.bottom + 24;
      strokeHandLine(ctx, [[pl.left, yK], [pl.right, yK]], { width: 0.68, color: "#1C1916", alpha: 0.36, breaks: 0.1, seed: 511 });
      yK += 6;

      const maxTxtW = W - 24;
      const knownFont = '11.0px "IM Fell English", serif';
      const guessFont = 'italic 10.8px "IM Fell English", serif';
      const knownText = pickPhoneSentences(h.known || [], "Known: ", maxTxtW, knownFont, 2);
      const guessText = pickPhoneSentences(h.guess || h.guessing || [], "Guessing: ", maxTxtW, guessFont, 2);

      yK = drawWrapped(knownText, 12, yK, maxTxtW, 13.0, knownFont, "#1C1916", "left") + 3;
      if (yK < maxBottom - 26) {
        yK = drawWrapped(guessText, 12, yK, maxTxtW, 12.8, guessFont, "#403A32", "left") + 4;
      }
      if (yK < maxBottom - 16 && h.question) {
        yK = drawWrapped(h.question, 12, yK, maxTxtW, 13.8, 'italic 11.8px "IM Fell English", serif', "#1C1916", "left") + 2;
      }
      if (yK < maxBottom - 10) {
        ctx.font = 'italic 9.4px "IM Fell English", serif';
        ctx.fillStyle = "rgba(28, 25, 22, 0.62)";
        ctx.textAlign = "left";
        ctx.fillText("Sources: Patten (1548); Historic Environment Scotland (BTL15).", 12, yK);
      }
    }
    ctx.restore();
  }

  function drawOverlayInk(ctx, proj, W, H, state, opts) {
    ctx.clearRect(0, 0, W, H);
    const o = opts || {};
    const knowMix = o.knowMix || 0;
    const paintKeep = 1 - knowMix;
    const isPortrait = o.isPortrait !== undefined ? o.isPortrait : (H > W * 1.05);
    const isClose = proj.spanE < 1200;
    const sc = figScale(proj.pxPerM);
    const pl = S.getPlateRect(W, H);
    const light = (state && state.light) || {};
    const step = (state && state.step) || 3;
    const T = (state && state.T) || 0;
    const silentHold = !!light.silentHold && knowMix < 0.35;
    const dusk = knowMix >= 0.48 ? 0 : (light.duskMix || 0);
    const wt = o.wallTime || 0;

    // Adaptive bare-paper halo: crisp threshold at dusk = 0.48 (warm rag paper by day, dark navy at dusk)
    function fillHaloText(text, x, y, fillCol, haloAlpha, duskOverride) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      const ha = haloAlpha !== undefined ? haloAlpha : 0.78;
      const effD = duskOverride !== undefined ? duskOverride : dusk;
      ctx.strokeStyle = effD >= 0.48
        ? `rgba(18, 27, 40, ${(ha * 0.90).toFixed(3)})`
        : `rgba(239, 230, 211, ${ha.toFixed(3)})`;
      ctx.lineWidth = isPortrait ? 2.5 : 3.0;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = fillCol;
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    // Screen-space AABB collision guard so NO TWO labels EVER overlap (desktop or 390x844 phone!)
    const placedBoxes = [];
    function tryPlaceBox(x, y, w, h, pad) {
      const p = pad || 4;
      const bx0 = x - p, by0 = y - p, bx1 = x + w + p, by1 = y + h + p;
      if (bx0 < pl.left + 2 || bx1 > pl.right - 2 || by0 < pl.top + 2 || by1 > pl.bottom - 2) return false;
      for (let i = 0; i < placedBoxes.length; i++) {
        const b = placedBoxes[i];
        if (bx0 < b[2] && bx1 > b[0] && by0 < b[3] && by1 > b[1]) return false;
      }
      placedBoxes.push([bx0, by0, bx1, by1]);
      return true;
    }

    // 0. COMPACT DYNAMIC PHONE PORTRAIT MASTHEAD ABOVE PLATE (y=53..92 cleanly clear of y=44 nav divider & pl.top=96; hidden in silentHold!)
    if (isPortrait && !isClose && !silentHold) {
      const stepTitle = (state && state.title) || "Two Armies";
      const subTime = (state && state.timeLabel)
        ? (step === 11 ? "Wallyford today — nearly 500 years on" : `Saturday 10 September 1547 — ${state.timeLabel}`)
        : "Saturday 10 September 1547";
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = '8.0px "IM Fell English", serif';
      ctx.fillStyle = folioInk(dusk, 0.72);
      ctx.fillText("T H E   B A T T L E   O F   P I N K I E   C L E U G H", W * 0.5, 53);

      ctx.font = 'italic 400 22.5px "IM Fell English", serif';
      ctx.fillStyle = folioInk(dusk, 0.94);
      const dTitleW = ctx.measureText(stepTitle).width;
      ctx.fillText(stepTitle, W * 0.5, 75);

      ctx.strokeStyle = folioInk(dusk, 0.34);
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - dTitleW * 0.56, 80);
      ctx.lineTo(W * 0.5 + dTitleW * 0.56, 80);
      ctx.stroke();

      ctx.font = 'italic 10.4px "IM Fell English", serif';
      ctx.fillStyle = folioInk(dusk, 0.80);
      ctx.fillText(subTime, W * 0.5, 92);
      ctx.restore();
    }

    const hasSplitView = o.splitX !== undefined && o.splitX !== null && o.splitX >= 0;

    // Clip all interior map-plate banners, desktop header, toponymy, contextual labels, One Light & split divider inside plate!
    ctx.save();
    ctx.beginPath();
    ctx.rect(pl.left, pl.top, pl.right - pl.left, pl.bottom - pl.top);
    ctx.clip();

    // 1. DYNAMIC HERALDIC DIVISION BANNERS (Track live state.groups across Steps 3-9!)
    const armAlpha = light.armiesAlpha !== undefined ? light.armiesAlpha : 0;
    if (paintKeep > 0.12 && !isClose && armAlpha > 0.05 && dusk < 0.75 && state && state.groups) {
      const bannerIds = ["angus", "arran", "huntly", "argyll", "warwick", "somerset", "grey"];
      const bsc = isPortrait ? 0.38 : Math.max(0.52, Math.min(1.02, sc));
      const smokeKeep = 1 - (light.smokeLevel || 0) * 0.72;
      for (let bi = 0; bi < bannerIds.length; bi++) {
        const gid = bannerIds[bi];
        const g = state.groups[gid];
        if (!g || !g.visible || !g.blocks || !g.blocks.length || g.alpha < 0.10) continue;
        const meta = S.BD.groups[gid];
        if (!meta) continue;
        const isScots = meta.side === "Scots";
        const routKeep = isScots ? Math.max(0, 1 - (g.routU || 0) * 1.6) : 1;
        const bAlpha = paintKeep * g.alpha * smokeKeep * (1 - dusk) * routKeep * 0.88;
        if (bAlpha < 0.06) continue;

        let se = 0, sn = 0;
        for (const bl of g.blocks) { se += bl[0]; sn += bl[1]; }
        const [bx, by] = proj.toXY(se / g.blocks.length, sn / g.blocks.length);
        if (bx < pl.left - 12 || bx > pl.right + 12 || by < pl.top - 12 || by > pl.bottom + 12) continue;

        const staffH = (isPortrait ? 13.5 : 16.5) * bsc;
        const fLen   = 11.4 * bsc;
        const fH     = 5.6 * bsc;
        const flutter = o.reducedMotion ? 0 : Math.sin(wt * 3.2 + bi * 1.7) * 1.1 * bsc;

        ctx.save();
        ctx.globalAlpha = bAlpha;
        ctx.strokeStyle = "rgba(42, 33, 24, 0.84)";
        ctx.lineWidth = Math.max(0.60, 0.90 * bsc);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - staffH); ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(bx, by - staffH + 0.4 * bsc);
        ctx.bezierCurveTo(bx - fLen * 0.35, by - staffH - fH * 0.32 + flutter * 0.5, bx - fLen * 0.68, by - staffH + fH * 0.38 - flutter * 0.5, bx - fLen, by - staffH + fH * 0.16 + flutter);
        ctx.lineTo(bx - fLen * 0.76, by - staffH + fH * 0.56 + flutter * 0.7);
        ctx.lineTo(bx - fLen * 1.04, by - staffH + fH * 1.04 + flutter);
        ctx.bezierCurveTo(bx - fLen * 0.65, by - staffH + fH * 1.24 - flutter * 0.5, bx - fLen * 0.35, by - staffH + fH * 0.64 + flutter * 0.4, bx, by - staffH + fH);
        ctx.closePath();
        ctx.fillStyle = isScots ? "#2A4B6E" : "#ECE2CC";
        ctx.fill();

        ctx.strokeStyle = isScots ? "#ECE2CC" : "#A23828";
        ctx.lineWidth = Math.max(0.50, 0.82 * bsc);
        ctx.beginPath();
        if (isScots) {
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
        ctx.bezierCurveTo(bx - fLen * 0.35, by - staffH - fH * 0.32 + flutter * 0.5, bx - fLen * 0.68, by - staffH + fH * 0.38 - flutter * 0.5, bx - fLen, by - staffH + fH * 0.16 + flutter);
        ctx.lineTo(bx - fLen * 0.76, by - staffH + fH * 0.56 + flutter * 0.7);
        ctx.lineTo(bx - fLen * 1.04, by - staffH + fH * 1.04 + flutter);
        ctx.bezierCurveTo(bx - fLen * 0.65, by - staffH + fH * 1.24 - flutter * 0.5, bx - fLen * 0.35, by - staffH + fH * 0.64 + flutter * 0.4, bx, by - staffH + fH);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. DYNAMIC DESKTOP CORNER FOLIO HEADER (Hidden on Step 10 where center ground title leads, and on Step 11 split view!)
    if (!isPortrait && !isClose && paintKeep > 0.10 && !silentHold && !(step === 1 && T < 22.0) && step !== 10 && !(step === 11 && hasSplitView)) {
      const stepTitle = (state && state.title) || "Two Armies";
      const subTime = (state && state.timeLabel)
        ? (step === 11 ? "Wallyford today — nearly five hundred years later" : `Saturday 10 September 1547 — ${state.timeLabel}`)
        : "Saturday 10 September 1547";
      // Grand bay title in wide-sea Step 3 (cleanly above coastline in Firth water); Step 9 in open bottom-left corner; compact top-left elsewhere
      const isGrand = (step === 3);
      const tx = isGrand ? (pl.left + 44) : (pl.left + 26);
      const ty = isGrand ? (pl.top + 66) : (step === 9 ? (pl.bottom - 52) : (pl.top + 52));
      const titlePx = isGrand ? Math.round(Math.min(52, W * 0.037)) : 28;
      const kickerText = "T H E   B A T T L E   O F   P I N K I E   C L E U G H";

      ctx.save();
      ctx.globalAlpha = paintKeep;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      ctx.font = `${isGrand ? 10.2 : 9.6}px "IM Fell English", serif`;
      const kickerW = ctx.measureText(kickerText).width;
      ctx.font = `italic 400 ${titlePx}px "IM Fell English", serif`;
      const dTitleW = ctx.measureText(stepTitle).width;
      ctx.font = `italic ${isGrand ? 13.8 : 12.6}px "IM Fell English", serif`;
      const subW = ctx.measureText(subTime).width;
      const ruleW = Math.max(dTitleW, isGrand ? Math.min(kickerW, 290) : dTitleW);

      // Crisp fine-ruled folio top hairline on Step 3 (clean open Firth water — ZERO blurry radial glow!)
      if (isGrand) {
        ctx.strokeStyle = folioInk(dusk, 0.30);
        ctx.lineWidth = 0.72;
        ctx.beginPath();
        ctx.moveTo(tx + 1, ty - 52);
        ctx.lineTo(tx + Math.max(kickerW, ruleW) + 2, ty - 52);
        ctx.stroke();
      }

      ctx.font = `${isGrand ? 10.2 : 9.6}px "IM Fell English", serif`;
      fillHaloText(kickerText, tx + 1, ty - (isGrand ? 40 : 26), folioInk(dusk, 0.76), 0.86);

      ctx.font = `italic 400 ${titlePx}px "IM Fell English", serif`;
      fillHaloText(stepTitle, tx, ty, folioInk(dusk, 0.94), 0.90);

      ctx.strokeStyle = folioInk(dusk, 0.38);
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(tx + 2, ty + (isGrand ? 7 : 8));
      ctx.lineTo(tx + ruleW + 2, ty + (isGrand ? 7 : 8));
      ctx.stroke();

      ctx.font = `italic ${isGrand ? 13.8 : 12.6}px "IM Fell English", serif`;
      fillHaloText(subTime, tx + 2, ty + 22, folioInk(dusk, 0.82), 0.86);

      // Reserve header box in collision guard so no label ever touches the title!
      placedBoxes.push([tx - 6, ty - (isGrand ? 56 : 40), tx + Math.max(kickerW, dTitleW, subW, 250) + 12, ty + 30]);
      ctx.restore();
    }

    // 2b. TRUE GEOGRAPHIC ORIENTATION MARGINALIA INSIDE STEP 3 CAMP CLOSE-UPS ONLY
    if (step === 3 && isClose && paintKeep > 0.15 && !silentHold) {
      const midE = proj.west + proj.spanE * 0.5;
      const orientText = midE < 333500
        ? "River Esk lies 1.4 km east →"
        : (midE > 336800 ? "← River Esk 3.6 km west  ·  Howe Mire 2.4 km south-west ↙" : "");
      if (orientText) {
        ctx.save();
        ctx.globalAlpha = paintKeep * 0.80;
        ctx.font = 'italic 12.2px "IM Fell English", serif';
        ctx.textBaseline = "top";
        ctx.textAlign = "left";
        fillHaloText(orientText, pl.left + 16, pl.top + 13, folioInk(dusk, 0.88), 0.72);
        ctx.restore();
      }
    }

    // 2c. OVERLAY GROUND CUES (Step 7 "English horsemen charge" BEFORE n13; Step 10 "Black Saturday"; Step 11 "Wallyford")
    if (!silentHold && knowMix < 0.35 && state && state.activeGroundCues && state.activeGroundCues.length) {
      for (const gc of state.activeGroundCues) {
        if (gc.style !== "cue" && gc.style !== "quiet_title" && gc.style !== "modern_title") continue;
        if (gc.alpha < 0.02) continue;
        // Portrait phone already has the clean broadsheet masthead above the plate — suppress duplicate center Black Saturday!
        if (gc.style === "quiet_title" && isPortrait) continue;
        // Suppress huge Step 11 ground cue completely on portrait phone & 1547/Today split view (zero collisions!)
        if (gc.style === "modern_title" && (isPortrait || hasSplitView)) continue;

        const cueE = gc.style === "modern_title" ? 336620 : gc.e;
        const cueN = gc.style === "modern_title" ? 672440 : gc.n;
        let [gx, gy] = proj.toXY(cueE, cueN);
        gx = Math.max(pl.left + 90, Math.min(pl.right - 90, gx));
        gy = Math.max(pl.top + 46, Math.min(pl.bottom - 46, gy));

        ctx.save();
        ctx.globalAlpha = gc.alpha * paintKeep;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (gc.style === "cue") {
          // AUDIO.md line 13: "English horsemen charge" clearly printed on the map before n13!
          const sz = isPortrait ? 18 : 28;
          ctx.font = `italic 400 ${sz}px "IM Fell English", serif`;
          fillHaloText(gc.text, gx, gy, "#A3301F", 0.86);
        } else if (gc.style === "quiet_title") {
          const sz = 44;
          ctx.font = `italic 400 ${sz}px "IM Fell English", serif`;
          fillHaloText(gc.text, gx, gy, folioInk(dusk, 0.92), 0.78);
        } else if (gc.style === "modern_title") {
          const sz = 38;
          ctx.font = `italic 400 ${sz}px "IM Fell English", serif`;
          fillHaloText(gc.text, gx, gy, folioInk(dusk, 0.92), 0.88, dusk);
          if (gc.subtext) {
            ctx.font = 'italic 16.0px "IM Fell English", serif';
            fillHaloText(gc.subtext, gx, gy + sz * 0.68, folioInk(dusk, 0.80), 0.86, dusk);
          }
        }
        ctx.restore();
      }
    }

    // 3. ENGRAVED CARTOGRAPHIC TOPONYMY OF KNOWN REAL LANDMARKS (STRICTLY COLLISION-GUARDED; ZERO OVERLAP!)
    if (!isClose && !silentHold && (knowMix > 0.4 || (light.pigmentBleed || 0) > 0.35)) {
      ctx.save();
      const isKnow = knowMix > 0.4;
      const topoVis = isKnow ? 1.0 : S.smoothstep(0.35, 0.85, light.pigmentBleed || 0);
      ctx.globalAlpha = topoVis * (dusk >= 0.48 ? 0.82 : 1.0);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Firth of Forth water label (skip if space occupied)
      if (paintKeep > 0.15) {
        const [fx, fy] = isPortrait ? proj.toXY(333220, 674320) : proj.toXY(334320, 673780);
        const fFont = `italic ${isPortrait ? 12.5 : 17.5}px "IM Fell English", serif`;
        ctx.font = fFont;
        const fw = ctx.measureText("F i r t h   o f   F o r t h").width;
        if (tryPlaceBox(fx - fw * 0.5, fy - 9, fw, 18, 4)) {
          const fDusk = (hasSplitView && fx >= o.splitX) ? 0 : dusk;
          ctx.fillStyle = fDusk >= 0.48
            ? `rgba(210, 224, 240, ${(0.66 * paintKeep).toFixed(3)})`
            : `rgba(24, 48, 72, ${(0.60 * paintKeep).toFixed(3)})`;
          ctx.fillText("F i r t h   o f   F o r t h", fx, fy);
        }
      }

      // River Esk angled along river
      if (step !== 7 && step !== 8) {
        const [ex, ey] = isPortrait ? proj.toXY(333620, 670740) : proj.toXY(334040, 671180);
        if (ex > pl.left + 20 && ex < pl.right - 20 && ey > pl.top + 20 && ey < pl.bottom - 20) {
          const eDusk = isKnow ? 0 : ((hasSplitView && ex >= o.splitX) ? 0 : dusk);
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(isPortrait ? -0.95 : -0.92);
          ctx.font = `italic ${isPortrait ? 10.0 : 12.2}px "IM Fell English", serif`;
          const eskCol = isKnow
            ? "rgba(28, 25, 22, 0.90)"
            : (eDusk >= 0.48 ? "rgba(237, 228, 208, 0.86)" : "rgba(24, 48, 72, 0.82)");
          fillHaloText("River Esk", 0, 0, eskCol, 0.78, eDusk);
          ctx.restore();
        }
      }

      // Priority-ordered toponymy: Inveresk & Howe Mire placed FIRST so they are ALWAYS sharp & legible in Know mode & on phone!
      // Phone coordinates shifted cleanly so Fa'side Castle NEVER collides with Howe Mire, and Prestonpans NEVER collides with ships!
      const topoNames = isPortrait
        ? [
            { e: 334820, n: 671880, text: "Inveresk",       align: "center" },
            { e: 335720, n: 671210, text: "Howe Mire",      align: "center" },
            { e: 337900, n: 670700, text: "Fa’side Castle", align: "center" },
            { e: 333720, n: 672940, text: "Musselburgh",    align: "center" },
            { e: 338940, n: 673920, text: "Prestonpans",    align: "right"  },
          ]
        : [
            { e: 334880, n: 671880, text: "Inveresk",       align: "center" },
            { e: 335980, n: 671180, text: "Howe Mire",      align: "center" },
            { e: 337840, n: 670760, text: "Fa’side Castle", align: "center" },
            { e: 333780, n: 672940, text: "Musselburgh",    align: "center" },
            { e: 338980, n: 673960, text: "Prestonpans",    align: "right"  },
          ];

      ctx.font = `italic ${isPortrait ? 9.6 : 11.6}px "IM Fell English", serif`;
      ctx.textBaseline = "middle";
      for (const tn of topoNames) {
        let [tx, ty] = proj.toXY(tn.e, tn.n);
        if (tn.align === "right") tx = Math.min(pl.right - 10, tx);
        const tw = ctx.measureText(tn.text).width;
        const bx = tn.align === "right" ? tx - tw : (tn.align === "left" ? tx : tx - tw * 0.5);
        if (!tryPlaceBox(bx, ty - 7, tw, 14, isPortrait ? 6 : 4)) continue;
        const tnDusk = isKnow ? 0 : ((hasSplitView && tx >= o.splitX) ? 0 : dusk);
        const topoCol = isKnow ? "rgba(28, 25, 22, 0.94)" : folioInk(tnDusk, tnDusk >= 0.48 ? 0.90 : 0.86);
        ctx.textAlign = tn.align || "center";
        fillHaloText(tn.text, tx, ty, topoCol, isKnow ? 0.90 : 0.84, tnDusk);
      }
      ctx.restore();
    }

    // 4. AT MOST 3 CONTEXTUAL GROUND LABELS PER STEP (Arriving as the voice names them! Collision-guarded!)
    if (!isClose && !silentHold && paintKeep > 0.15) {
      function groupCenter(gid, fallbackE, fallbackN) {
        const g = state && state.groups && state.groups[gid];
        if (!g || !g.blocks || !g.blocks.length) return [fallbackE, fallbackN];
        let se = 0, sn = 0;
        for (const b of g.blocks) { se += b[0]; sn += b[1]; }
        return [se / g.blocks.length, sn / g.blocks.length];
      }

      const candidates = [];
      if (step === 1) {
        if (T >= 11.0) candidates.push({ e: 338360, n: 670680, title: "Fa’side Hill", sub: "131 m high", col: folioInk(dusk, 0.88), fade: S.smoothstep(11.0, 13.0, T), align: "center", onLand: true });
      } else if (step === 2) {
        if (T >= 38.0) candidates.push({ e: isPortrait ? 336420 : 335550, n: isPortrait ? 674980 : 674280, title: "Sixty-five English ships", sub: "35 fighting, 30 supply", col: "rgba(24, 48, 70, 0.88)", fade: S.smoothstep(38.0, 41.5, T), align: isPortrait ? "center" : "right", sm: true, onLand: false });
      } else if (step === 3) {
        // Strictly <= 3 balanced story labels: English army, Scottish army, and 65 English ships!
        if (T >= 49.0) candidates.push({ e: isPortrait ? 337580 : 338450, n: isPortrait ? 672680 : 673460, title: "English army", sub: "Somerset’s vanguard & camp", col: "#A3301F", fade: S.smoothstep(49.0, 51.0, T), align: "center", onLand: true });
        if (T >= 49.0) candidates.push({ e: isPortrait ? 331920 : 332450, n: isPortrait ? 671220 : 671320, title: "Scottish army", sub: "Angus, Arran, Huntly & Argyll", col: "#1F3F63", fade: S.smoothstep(49.0, 51.0, T), align: isPortrait ? "left" : "center", onLand: true });
        if (T >= 52.0) candidates.push({ e: isPortrait ? 336420 : 335480, n: isPortrait ? 674980 : 674280, title: "Sixty-five English ships", sub: "35 fighting, 30 supply", col: "rgba(24, 48, 70, 0.88)", fade: S.smoothstep(52.0, 54.5, T), align: isPortrait ? "center" : "right", sm: true, onLand: false });
      } else if (step === 4) {
        const [ae, an] = groupCenter("angus", 334250, 672250);
        if (T >= 91.0)  candidates.push({ e: 334020, n: 672680, title: "Musselburgh Old Bridge", sub: "", col: "#1C1916", fade: S.smoothstep(91.0, 93.0, T), align: "center", sm: true, onLand: true });
        if (T >= 96.0)  candidates.push({ e: ae, n: an - 240, title: "Scots crossing the Esk", sub: "", col: "#1F3F63", fade: S.smoothstep(96.0, 98.5, T), align: "center", sm: true, onLand: true });
        if (T >= 122.0) candidates.push({ e: 337700, n: 670580, title: "Fa’side Hill", sub: "131 m high", col: "#1C1916", fade: S.smoothstep(122.0, 124.5, T), align: "center", onLand: true });
      } else if (step === 5) {
        if (T >= 137.5) candidates.push({ e: 335020, n: S.coastNorthAt(335020) + 390, title: "English galley", sub: "", col: "#A3301F", fade: S.smoothstep(137.5, 139.0, T), align: "center", sm: true, onLand: false });
        if (T >= 140.0) candidates.push({ e: 333180, n: 672520, title: "Argyll’s Highland archers", sub: "", col: "#1F3F63", fade: S.smoothstep(140.0, 141.5, T), align: "center", sm: true, onLand: true });
      } else if (step === 6) {
        const [ae, an] = groupCenter("angus", 335850, 671400);
        const [se, sn] = groupCenter("somerset", 337050, 671480);
        if (T >= 155.5) candidates.push({ e: 337850, n: 670520, title: "Fa’side Hill", sub: "131 m high", col: "#1C1916", fade: S.smoothstep(155.5, 157.5, T), align: "center", onLand: true });
        if (T >= 157.5) candidates.push({ e: ae - 140, n: an + 280, title: "Scottish pike squares", sub: "", col: "#1F3F63", fade: S.smoothstep(157.5, 159.5, T), align: "center", sm: true, onLand: true });
        if (T >= 159.0) candidates.push({ e: se + 160, n: sn + 280, title: "English line", sub: "", col: "#A3301F", fade: S.smoothstep(159.0, 161.0, T), align: "center", sm: true, onLand: true });
      } else if (step === 7) {
        const [ae, an] = groupCenter("angus", 335940, 671350);
        const [ge, gn] = groupCenter("grey", 336350, 671420);
        if (T >= 182.0) candidates.push({ e: ae - 110, n: an - 200, title: "Angus’s pike square", sub: "", col: "#1F3F63", fade: S.smoothstep(182.0, 184.0, T), align: "center", sm: true, onLand: true });
        if (T >= 185.0) candidates.push({ e: ge + 100, n: gn + 170, title: "Lord Grey’s horse", sub: "", col: "#A3301F", fade: S.smoothstep(185.0, 187.0, T), align: "center", sm: true, onLand: true });
        if (T >= 203.0) candidates.push({ e: 336145, n: 671150, title: "Boggy cross-ditch", sub: "", col: "#3A3126", fade: S.smoothstep(203.0, 205.0, T), align: "center", sm: true, onLand: true });
      } else if (step === 8) {
        const smFade = 1 - (light.smokeLevel || 0) * 0.62;
        if (T >= 225.5) candidates.push({ e: 337580, n: 670850, title: "Fifteen cannon", sub: "along Fa’side brow", col: "#A3301F", fade: S.smoothstep(225.5, 227.5, T) * smFade, align: "center", sm: true, onLand: true });
        if (T >= 228.5) candidates.push({ e: 336660, n: 671720, title: "English archers", sub: "", col: "#A3301F", fade: S.smoothstep(228.5, 230.5, T) * smFade, align: "center", sm: true, onLand: true });
        if (T >= 231.0) candidates.push({ e: 336210, n: 670960, title: "800 gunners", sub: "", col: "#A3301F", fade: S.smoothstep(231.0, 233.0, T) * smFade, align: "center", sm: true, onLand: true });
      } else if (step === 9) {
        if (T >= 295.0) candidates.push({ e: 332550, n: 673240, title: "← Toward Leith", sub: "", col: "#1F3F63", fade: S.smoothstep(295.0, 297.5, T), align: "center", sm: true, onLand: true });
        if (T >= 297.0) candidates.push({ e: 332150, n: 672380, title: "← Toward Edinburgh", sub: "", col: "#1F3F63", fade: S.smoothstep(297.0, 299.5, T), align: "center", sm: true, onLand: true });
        if (T >= 298.5) candidates.push({ e: 333300, n: 669880, title: "↙ Toward Dalkeith", sub: "most of them", col: "#1F3F63", fade: S.smoothstep(298.5, 301.0, T), align: "center", sm: true, onLand: true });
      }

      // Hard cap: AT MOST 3 contextual labels at once!
      let shown = 0;
      for (const lb of candidates) {
        if (shown >= 3) break;
        const alpha = (lb.fade !== undefined ? lb.fade : 1) * paintKeep;
        if (alpha < 0.08) continue;
        let [lx, ly] = proj.toXY(lb.e, lb.n);
        if (lb.modernOnly && hasSplitView && lx < o.splitX + 8) continue;
        if (lb.align === "left")  lx = Math.max(pl.left + 12, lx);
        if (lb.align === "right") lx = Math.min(pl.right - 12, lx);

        const mainFont = `italic ${isPortrait ? (lb.sm ? 10.6 : 12.0) : (lb.sm ? 13.8 : 16.5)}px "IM Fell English", serif`;
        ctx.font = mainFont;
        const tw = ctx.measureText(lb.title).width;
        const bh = lb.sub ? (isPortrait ? 24 : 32) : (isPortrait ? 14 : 18);
        const bx = lb.align === "right" ? lx - tw : (lb.align === "left" ? lx : lx - tw * 0.5);
        if (!tryPlaceBox(bx, ly - 8, tw, bh, isPortrait ? 6 : 5)) continue;

        const lbDusk = lb.duskOverride !== undefined ? lb.duskOverride : dusk;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.textAlign = lb.align || "center";
        ctx.textBaseline = "middle";
        ctx.font = mainFont;
        if (lb.onLand) fillHaloText(lb.title, lx, ly, lb.col, 0.84, lbDusk);
        else { ctx.fillStyle = lb.col; ctx.fillText(lb.title, lx, ly); }
        if (lb.sub) {
          ctx.font = `italic ${isPortrait ? 9.0 : (lb.sm ? 11.0 : 12.2)}px "IM Fell English", serif`;
          const subCol = folioInk(lbDusk, 0.78);
          const subY = ly + (isPortrait ? 11.2 : (lb.sm ? 14.5 : 17.5));
          if (lb.onLand) fillHaloText(lb.sub, lx, subY, subCol, 0.84, lbDusk);
          else { ctx.fillStyle = subCol; ctx.fillText(lb.sub, lx, subY); }
        }
        ctx.restore();
        shown++;
      }
    }

    // 4-mod. STEP 11 CRISP MODERN WALLYFORD CARTOGRAPHIC LABELS (Always crisp on Today & Split right side!)
    if (!isClose && !silentHold) {
      drawModernWallyfordLabels(ctx, proj, W, H, state, knowMix, sc, dusk, o.splitX, pl, isPortrait);
    }

    // 4a. STEP 10 "ONE LIGHT" INTERACTIVE OVERLAY (Visible 5-point dashed-gold guessed path & "We do not know their name.")
    if (o.selectedLight && o.selectedLight.alpha > 0.02) {
      const sl = o.selectedLight;
      const [lx, ly] = proj.toXY(sl.e, sl.n);
      ctx.save();
      ctx.globalAlpha = sl.alpha;

      // Clearly visible 5-point dashed warm-gold guessed trail leading into the selected light's ring
      const trailPts = sl.pathPts || sl.trail || sl.points;
      if (trailPts && trailPts.length >= 2) {
        const sPts = trailPts.map(([e, n]) => proj.toXY(e, n));
        const prog = sl.progress !== undefined ? S.clamp(sl.progress, 0, 1) : 1.0;
        const drawn = prog < 0.999 ? slicePolylineByArc(sPts, prog).pts : sPts;
        if (drawn.length >= 2) {
          ctx.strokeStyle = "rgba(255, 200, 103, 0.78)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 4]);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          drawn.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Crisp fine concentric gold ring around the chosen light (no airbrush blob!)
      ctx.strokeStyle = "#FFC867";
      ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.arc(lx, ly, 7.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255, 200, 103, 0.42)";
      ctx.lineWidth = 0.75;
      ctx.beginPath(); ctx.arc(lx, ly, 12.0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#FFC867";
      ctx.beginPath(); ctx.arc(lx, ly, 2.5, 0, Math.PI * 2); ctx.fill();

      // Quiet unboxed lettering beside the light
      const onRight = lx < (pl.left + pl.right) * 0.56;
      const tx = onRight ? Math.min(pl.right - 14, lx + 18) : Math.max(pl.left + 14, lx - 18);
      const ty = Math.max(pl.top + 30, Math.min(pl.bottom - 34, ly));
      ctx.textAlign = onRight ? "left" : "right";
      ctx.textBaseline = "middle";
      ctx.font = `italic ${isPortrait ? 13.8 : 16.5}px "IM Fell English", serif`;
      fillHaloText("We do not know their name.", tx, ty - 7, dusk >= 0.48 ? "#EDE4D0" : "#1C1916", 0.80);
      ctx.font = `italic ${isPortrait ? 10.6 : 12.0}px "IM Fell English", serif`;
      fillHaloText("Path is a guess", tx, ty + 11, dusk >= 0.48 ? "rgba(255, 200, 103, 0.88)" : "rgba(68, 60, 50, 0.82)", 0.78);
      ctx.restore();
    }

    // 4b. STEP 11 DRAGGABLE 1547 / TODAY SPLIT DIVIDER LINE (Tactile hand-inked divider when opts.splitX >= 0!)
    if (hasSplitView && (step === 11 || (light.modernDraw || 0) > 0.05)) {
      const sx = S.clamp(o.splitX, pl.left + 12, pl.right - 12);
      const midY = (pl.top + pl.bottom) * 0.5;
      const leftIsDusk = dusk >= 0.48;
      ctx.save();
      strokeHandLine(ctx, [[sx, pl.top], [sx, pl.bottom]], {
        width: 1.45,
        color: leftIsDusk ? "#EDE4D0" : "#1C1916",
        alpha: 0.86,
        breaks: 0.02,
        seed: 1147,
      });

      // Small hand-inked diamond grip handle at mid-height
      const dr = isPortrait ? 7.0 : 6.2;
      ctx.fillStyle = leftIsDusk ? "#161F2D" : "#EDE4D0";
      ctx.strokeStyle = leftIsDusk ? "#EDE4D0" : "#1C1916";
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(sx, midY - dr); ctx.lineTo(sx + dr, midY);
      ctx.lineTo(sx, midY + dr); ctx.lineTo(sx - dr, midY);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Tiny tactile left/right drag chevrons beside grip
      ctx.font = 'italic 12px "IM Fell English", serif';
      ctx.textBaseline = "middle";
      ctx.textAlign = "right";
      fillHaloText("‹", sx - dr - 4, midY - 0.5, leftIsDusk ? "#EDE4D0" : "#1C1916", 0.72);
      ctx.textAlign = "left";
      fillHaloText("›", sx + dr + 4, midY - 0.5, "#1C1916", 0.72, 0);

      // Clean "1547" (left) and "Today" (right) bare-paper labels near top of split
      const lblY = pl.top + 18;
      ctx.font = `italic ${isPortrait ? 12.2 : 14.5}px "IM Fell English", serif`;
      ctx.textBaseline = "top";
      ctx.textAlign = "right";
      fillHaloText("1547", sx - 10, lblY, leftIsDusk ? "#EDE4D0" : "#1C1916", 0.80);
      ctx.textAlign = "left";
      fillHaloText("Today", sx + 10, lblY, "#1C1916", 0.82, 0);
      ctx.restore();
    }

    ctx.restore(); // End plate interior clip!

    // 4c. AUTHENTIC HAND-INKED DOUBLE COPPERPLATE PLATE NEATLINE
    drawCopperplateNeatline(ctx, W, H, knowMix, dusk);

    // 4d. QUIET ITALIC AUDIO STATUS NOTICE IN UPPER-RIGHT MARGIN (e.g. autoplay blocked notice)
    if (o.audioStatus && String(o.audioStatus).trim()) {
      ctx.save();
      ctx.font = `italic ${isPortrait ? 10.6 : 12.2}px "IM Fell English", serif`;
      ctx.fillStyle = folioInk(dusk, 0.74);
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(String(o.audioStatus).trim(), pl.right, isPortrait ? 39 : (pl.top - 14));
      ctx.restore();
    }

    // 5. SYNCHRONIZED READABLE CAPTION IN LOWER BARE-PAPER MARGIN
    //    - ZERO caption/voice text during Step 10 silent hold (state.light.silentHold)!
    //    - Shows state.activeVoice.text (at most 2 crisp lines on desktop; italic + attribution if Patten)
    //    - Concise 1-2 sentence step fallback caption when paused/between cues (NEVER both caption & body!)
    //    - Adapts ink smoothly to warm ivory #EDE4D0 in Step 10 dusk!
    if (paintKeep > 0.15 && !silentHold) {
      ctx.save();
      ctx.globalAlpha = paintKeep;

      const voice = state && state.activeVoice;
      const isPatten = !!(voice && voice.isPatten);
      let capText = "";
      let capSub = "";

      if (voice && voice.text) {
        capText = isPatten ? `“${voice.text}”` : voice.text;
        capSub = isPatten ? "— William Patten, 1548" : "";
      } else if (!isPortrait && isClose && state && state.groupCenters && state.groupCenters.length) {
        const midE = proj.west + proj.spanE * 0.5;
        const midN = proj.south + proj.spanN * 0.5;
        const nearG = state.groupCenters.reduce((best, g) => {
          const d = Math.hypot(g.e - midE, g.n - midN);
          return (!best || d < best.d) ? { g, d } : best;
        }, null);
        if (nearG && nearG.d < 520 && nearG.g.meta) {
          capText = nearG.g.meta.about.split(". ")[0] + ".";
          capSub = nearG.g.meta.name;
        } else {
          capText = STEP_FALLBACK_CAPTIONS[step] || STEP_FALLBACK_CAPTIONS[3];
        }
      } else {
        capText = STEP_FALLBACK_CAPTIONS[step] || STEP_FALLBACK_CAPTIONS[3];
      }

      // Helper: balanced widow-free line wrapper fitting within maxLines
      function wrapBalanced(text, maxW, maxLines, startSize, minSize, italic) {
        let size = startSize;
        let lines = [];
        while (size >= minSize) {
          ctx.font = `${italic ? "italic " : ""}${size.toFixed(1)}px "IM Fell English", serif`;
          const words = text.split(" ");
          lines = [];
          let cur = "";
          for (const wd of words) {
            const test = cur ? cur + " " + wd : wd;
            if (ctx.measureText(test).width > maxW && cur) {
              lines.push(cur);
              cur = wd;
            } else {
              cur = test;
            }
          }
          if (cur) lines.push(cur);
          if (lines.length <= maxLines) break;
          size -= 1.0;
        }
        // Balance 2-line wraps slightly if last line is a 1-2 word widow
        if (lines.length === 2 && lines[1].split(" ").length <= 2) {
          const words = text.split(" ");
          const mid = Math.ceil(words.length * 0.52);
          const l1 = words.slice(0, mid).join(" ");
          const l2 = words.slice(mid).join(" ");
          if (ctx.measureText(l1).width <= maxW && ctx.measureText(l2).width <= maxW) {
            lines = [l1, l2];
          }
        }
        return { size, lines };
      }

      if (isPortrait) {
        // Anchored cleanly right below scale bar & tightly above Day Line (ZERO dead gap!)
        const dlRect = getDayLineRect(W, H, true);
        const ruleY = pl.bottom + 30;
        ctx.strokeStyle = folioInk(dusk, 0.28);
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(W * 0.5 - 42, ruleY); ctx.lineTo(W * 0.5 - 6, ruleY);
        ctx.moveTo(W * 0.5 + 6, ruleY);  ctx.lineTo(W * 0.5 + 42, ruleY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(W * 0.5, ruleY - 2.4); ctx.lineTo(W * 0.5 + 2.4, ruleY);
        ctx.lineTo(W * 0.5, ruleY + 2.4); ctx.lineTo(W * 0.5 - 2.4, ruleY);
        ctx.closePath();
        ctx.stroke();

        const availH = Math.max(46, dlRect.top - (ruleY + 12));
        const { size, lines } = wrapBalanced(capText, W - 28, 4, 14.0, 11.4, isPatten);
        const lineStep = size * 1.32;
        const blockH = lines.length * lineStep + (capSub ? 15 : 0);
        const capTop = ruleY + 10 + Math.max(0, (availH - blockH) * 0.34);

        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.font = `${isPatten ? "italic " : ""}${size.toFixed(1)}px "IM Fell English", serif`;
        ctx.fillStyle = folioInk(dusk, 0.96);
        lines.forEach((ln, idx) => ctx.fillText(ln, W * 0.5, capTop + idx * lineStep));

        if (capSub) {
          ctx.font = 'italic 11.4px "IM Fell English", serif';
          ctx.fillStyle = folioInk(dusk, 0.72);
          ctx.fillText(capSub, W * 0.5, capTop + lines.length * lineStep + 3);
        }
      } else {
        // Desktop: crisp at-most-2-line caption centered cleanly with >= 280px clean air on left & right!
        const maxW = Math.max(260, Math.min(820, W - 560));
        const { size, lines } = wrapBalanced(capText, maxW, 2, 17.5, 12.5, isPatten);
        const lineStep = size * 1.28;
        const dlRect = getDayLineRect(W, H, false);
        const bandMidY = (pl.bottom + dlRect.top) * 0.5 - (capSub ? 4 : 0);
        const startY = bandMidY - ((lines.length - 1) * lineStep) * 0.5;

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `${isPatten ? "italic " : ""}${size.toFixed(1)}px "IM Fell English", serif`;
        ctx.fillStyle = folioInk(dusk, 0.96);
        lines.forEach((ln, idx) => ctx.fillText(ln, W * 0.5, startY + idx * lineStep));

        if (capSub) {
          ctx.font = 'italic 12.2px "IM Fell English", serif';
          ctx.fillStyle = folioInk(dusk, 0.70);
          ctx.fillText(capSub, W * 0.5, startY + lines.length * lineStep + 3);
        }
      }
      ctx.restore();
    }

    // 6. BARE-PAPER "HOW DO WE KNOW?" NOTES (All 11 steps!)
    drawKnowBarePaperNotes(ctx, proj, W, H, state, knowMix, isPortrait);

    // 7. INTERACTIVE HAND-INKED 11-STEP DAY LINE ALONG THE BOTTOM EDGE
    drawDayLine(ctx, proj, W, H, state, o);

    // 8. HOLD-TO-LOOK-CLOSER INK RING
    if (o.loupe && o.loupe.alpha > 0.02) {
      const lp = o.loupe;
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
      ctx.strokeStyle = folioInk(dusk, 0.94);
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = folioInk(dusk, 0.32);
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, r + 3.5, 0, Math.PI * 2);
      ctx.stroke();

      if (lp.group && lp.group.meta) {
        const sideRight = lp.x < W * 0.56;
        const tx = sideRight ? Math.min(W - 14, lp.x + r + 16) : Math.max(14, lp.x - r - 16);
        const ty = Math.max(pl.top + 28, Math.min(pl.bottom - 28, lp.y));
        ctx.textAlign = sideRight ? "left" : "right";
        ctx.textBaseline = "middle";
        ctx.font = `italic ${isPortrait ? 14.5 : 17}px "IM Fell English", serif`;
        const sideCol = lp.group.meta.side === "Scots"
          ? (dusk >= 0.48 ? "#8AB6E8" : "#1F3F63")
          : (dusk >= 0.48 ? "#EA7E66" : "#A3301F");
        fillHaloText(lp.group.meta.name, tx, ty - 11, sideCol, 0.84);
        ctx.font = `${isPortrait ? 11.8 : 13.5}px "IM Fell English", serif`;
        const oneLine = (lp.group.meta.about || "").split(". ")[0] + ".";
        fillHaloText(oneLine, tx, ty + 10, folioInk(dusk, 0.94), 0.84);
      }
      ctx.restore();
    }
  }

  window.PinkieInkLayer = {
    drawGroundInk,
    drawOverlayInk,
    getDayLineRect,
    getStepKnotPositions,
  };
})();
