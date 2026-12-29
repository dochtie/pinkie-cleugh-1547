// Pure clock state(T), verified Pinkie Cleugh (1547) geography, historic Lothian tracks,
// 65-ship varied Tudor fleet, analytical topography, Day Line profile, and Step 3 honesty data.

(function () {
  const BD = window.PINKIE_BATTLE_DATA;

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
  // Split coastline cleanly at a natural asymmetric Esk estuary mouth (west Fisherrow spit 334475..east bank 334668 — ZERO symmetrical trumpet!)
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

  // Historic 1547 Lothian tracks — gently meandering around contours, bridge, kirkyard & coastal hamlets (NEVER ruler-straight!)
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
  function smoothstep(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  // Distance to a ridge line-segment [ax,ay]->[bx,by] for natural elongated East Lothian ridges (ZERO circular donuts!)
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
    const dSpurN  = segDist(e, n, 337280, 671180, 338340, 671860); // northern Fa'side shoulder spur
    const dSpurW  = segDist(e, n, 336380, 670580, 337180, 670820); // Carberry western shoulder
    const fasidePeak = 102.0 * Math.exp(-(dRidge1 * dRidge1) / (880 * 880));
    const ridgeSpine = 78.0  * Math.exp(-(dRidge2 * dRidge2) / (760 * 760));
    const spurs = 26.0 * Math.exp(-(dSpurN * dSpurN) / (460 * 460))
                + 22.0 * Math.exp(-(dSpurW * dSpurW) / (440 * 440));
    // Crown summit knob right beneath Fa'side Castle (131 m)
    const dfx = e - 337780, dfy = n - 670960;
    const crown = 28.0 * Math.exp(-(dfx * dfx) / (660 * 660) - (dfy * dfy) / (500 * 500));
    // Subtle natural NW cleugh hollows breaking uniform Gaussian contours without carving stark pale islands
    const cleugh1 = -5.5 * Math.exp(-Math.pow(segDist(e, n, 336880, 671280, 337540, 670960) / 220, 2));
    const cleugh2 = -6.0 * Math.exp(-Math.pow(segDist(e, n, 335980, 670520, 336680, 670280) / 230, 2));
    const mainEscarp = Math.max(fasidePeak, ridgeSpine) + crown + spurs + cleugh1 + cleugh2;

    // 2. Inveresk Kirk knoll & steep eastern river bluff overlooking the Esk loop (334420, 672020)
    const dInv = segDist(e, n, 334260, 671860, 334720, 672200);
    const inveresk = 36.0 * Math.exp(-(dInv * dInv) / (360 * 360));

    // 3. Elevated Western Scottish Camp terrace (Edmonstone / Monktonhall rise west of Esk)
    const dWest = segDist(e, n, 331820, 671380, 332420, 672580);
    const wbank = 28.0 * Math.exp(-(dWest * dWest) / (780 * 780));

    // 4. Howe Mire shallow damp basin (~29 m at 336060, 671440)
    const dmx = e - 336040, dmy = n - 671440;
    const mireDip = -15.0 * Math.exp(-(dmx * dmx) / (640 * 640) - (dmy * dmy) / (390 * 390));

    // 5. Gentle carved Esk river trough so the Esk visibly sits inside a real East Lothian valley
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

  // Exact 65 English ships (35 fighting ships + 30 supply vessels) arranged in authentic 1547 naval divisions:
  // inshore war-galley scouts, central Admiral Clinton battle squadron, and clustered Prestonpans victualling anchorage!
  function buildFleet65() {
    const rng = mulberry32(15470937);
    const ships = [];

    function placeInCluster(cx, cy, rx, ry, minOffCoast, minDist) {
      for (let attempt = 0; attempt < 180; attempt++) {
        // Gaussian-like organic clustering (average of 2 uniforms) — kills algorithmic scatter-brush uniformity!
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
      // Clean wider Firth fallback — zero overlaps, strictly below top neatline and clear of label bay!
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

    // 2. Admiral Clinton's main fighting battle squadron (29 warships with open water between hulls — ZERO messy clump!)
    const warClusters = [
      { cx: 336340, cy: 673990, rx: 540, ry: 245, count: 17, minOff: 210, minD: 118 }, // main battle crescent around flagship
      { cx: 337180, cy: 674260, rx: 430, ry: 205, count: 12, minOff: 205, minD: 116 }, // eastern windward fighting wing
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

    // 3. 30 victualling & supply hoys cleanly spaced across the roadstead off Prestonpans (zero overlapping stamp pile!)
    const supClusters = [
      { cx: 337620, cy: 674250, rx: 410, ry: 185, count: 14, minOff: 160, minD: 102 }, // main Prestonpans supply anchorage
      { cx: 338180, cy: 674430, rx: 320, ry: 150, count: 10, minOff: 155, minD: 96  }, // inshore unloading hoys
      { cx: 336120, cy: 674220, rx: 310, ry: 145, count:  6, minOff: 260, minD: 108 }, // outer lee tenders (clear of fleet label!)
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

  function buildDayLineProfile() {
    const out = [];
    for (const st of BD.steps) {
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
      out.push({ step: st.step, title: st.title, scW, scFled, enW, dist });
    }
    return out;
  }

  const DAY_LINE_PROFILE = buildDayLineProfile();

  const STEP_BOOKMARKS = [
    { step: 1, t: 0,   hour: "6 am",     title: "Dawn" },
    { step: 2, t: 28,  hour: "",         title: "The wedding" },
    { step: 3, t: 62,  hour: "7 am",     title: "Two armies" },
    { step: 4, t: 94,  hour: "8 am",     title: "Across the Esk" },
    { step: 5, t: 132, hour: "9 am",     title: "The galley" },
    { step: 6, t: 168, hour: "10 am",    title: "Race for the hill" },
    { step: 7, t: 204, hour: "11.30 am", title: "The hedgehog" },
    { step: 8, t: 254, hour: "12.30 pm", title: "The storm of shot" },
    { step: 9, t: 294, hour: "1 pm",     title: "They fly!" },
    { step: 10, t: 334, hour: "dusk",    title: "Black Saturday" },
    { step: 11, t: 382, hour: "today",   title: "Wallyford" },
  ];

  const STEP3_HONESTY = {
    step: 3,
    known: [
      "Patten counted 65 English ships offshore — 35 ready to fight, the rest carrying food and supplies.",
      "From a hill he saw the Scottish tents in four long rows, like “four great ridges of ripe barley”.",
      "Historic Environment Scotland estimates 22,000 to 23,000 Scots and 15,000 to 19,000 English. The coast, Esk, bridge, Inveresk, Howe Mire, Fa’side Castle and hills are real.",
    ],
    guess: [
      "Exact soldier, tent and ship positions are uncertain (shown in sketched pencil).",
      "Each drawn figure stands for several real people, scaled in proportion to each division.",
      "Clear dawn light, tracks and field details are added for clarity; Patten noted “cloudy and lowering” only later.",
      "Patten marched with the English army; no Scottish soldier’s account is used here.",
    ],
    question: "We have only William Patten’s English account — what might look different through Scottish eyes?",
    sources: "Sources: William Patten, The Expedition into Scotland (1548); Historic Environment Scotland (BTL15).",
  };

  // Shared engraved copperplate plate rectangle (CSS pixels) — generous folio proportions on BOTH desktop & phone!
  function getPlateRect(W, H) {
    const isPortrait = H > W * 1.05;
    if (isPortrait) {
      // Compact broadsheet masthead on bare rag paper above (y=44..98); tall immersive 370x414 folio plate!
      return { left: 10, top: 106, right: W - 10, bottom: 520 };
    }
    return { left: 26, top: 48, right: W - 26, bottom: H - 156 };
  }

  function stateAt(T, viewportW, viewportH) {
    const isPortrait = viewportH > viewportW * 1.05;
    let baseCam;
    if (isPortrait) {
      // Exact plate-centered isotropic camera: cleanly frames 4 Scottish ridges (west) through Prestonpans (east)
      const pl = getPlateRect(viewportW, viewportH);
      const spanE = 7820;
      const pxPerM = viewportW / spanE;
      const plateMidY = (pl.top + pl.bottom) * 0.5;
      const targetN = 672420;
      const camN = targetN - (viewportH * 0.5 - plateMidY) / pxPerM;
      baseCam = { e: 335360, n: camN, spanE, spanN: spanE * (viewportH / Math.max(1, viewportW)) };
    } else {
      const pl = getPlateRect(viewportW, viewportH);
      const spanE = 8320;
      const pxPerM = viewportW / spanE;
      const plateMidY = (pl.top + pl.bottom) * 0.5;
      const targetN = 672520;
      const camN = targetN - (viewportH * 0.5 - plateMidY) / pxPerM;
      baseCam = { e: 335360, n: camN, spanE, spanN: spanE * (viewportH / Math.max(1, viewportW)) };
    }

    return {
      T,
      step: 3,
      timeLabel: "7 am",
      sunDir: [0.955, 0.275, 0.195],
      shadowVecWorld: [-1.0, -0.28],
      camera: baseCam,
      groups: BD.steps[2].groups,
      fleet: FLEET_65,
      honesty: STEP3_HONESTY,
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
  };
})();
