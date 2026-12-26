// Battle of Pinkie Cleugh (1547) — Museum-Grade 16th-Century Painted Cartographic Renderer
// Pure flat 2D Canvas: procedural watercolour granulation, directional sunlit relief,
// engraved elevation contours & copperplate hachures, Blaeu-inspired Firth of Forth,
// pictorial 16th-century Scottish landmarks, razor-sharp zoomable battlefield ground,
// and interactive "1547 ⇄ Today" Wallyford comparison layer.

window.PinkieMapPainter = (function () {
  const WORLD = {
    west: 330200,
    east: 341800,
    south: 667400,
    north: 678200
  };
  WORLD.width = WORLD.east - WORLD.west;    // 11,600 m
  WORLD.height = WORLD.north - WORLD.south; // 10,800 m

  let cachedCoastPts = null;
  function coastNorthAt(e) {
    const pts = cachedCoastPts;
    if (!pts || !pts.length) return 674000;
    if (e <= pts[0][0]) return pts[0][1];
    if (e >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (e >= a[0] && e <= b[0]) {
        const t = (e - a[0]) / Math.max(1, b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return pts[pts.length - 1][1];
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Smooth deterministic 2D value noise for organic watercolour pigment granulation
  function hash2D(ix, iy) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + 15470910;
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function valueNoise2D(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2D(ix, iy);
    const b = hash2D(ix + 1, iy);
    const c = hash2D(ix, iy + 1);
    const d = hash2D(ix + 1, iy + 1);
    return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy;
  }

  function fbm2D(x, y) {
    return (
      0.54 * valueNoise2D(x, y) +
      0.28 * valueNoise2D(x * 2.03 + 17.3, y * 2.01 + 31.7) +
      0.18 * valueNoise2D(x * 4.11 + 53.1, y * 4.07 + 11.9)
    );
  }

  function sampleCatmullRom(pts, subdivisions = 8) {
    if (!pts || pts.length < 2) return pts || [];
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < subdivisions; s++) {
        const t = s / subdivisions;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (
          (2 * p1[0]) +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
        );
        const y = 0.5 * (
          (2 * p1[1]) +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
        );
        out.push([x, y]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  // Real East Lothian relief model calibrated to SIMULATION_BRIEF.md spot heights:
  // Fa'side Hill & Castle ~131 m, Howe Mire / bog ~29 m, Inveresk church ridge above the Esk,
  // Carberry southern rise, and steep Esk valley banks descending to the Firth of Forth.
  function approxElevation(e, n) {
    const wob = 4.6 * Math.sin(e * 0.00145 + n * 0.0011) + 2.8 * Math.cos(e * 0.0023 - n * 0.0018);

    // 1. Fa'side Hill & Castle (~131 m at 337759, 670982 — commanding broad ENE–WSW ridge)
    const dx1 = (e - 337760) / 1480;
    const dy1 = (n - 670970) / 940;
    const rx1 = dx1 * 0.91 + dy1 * 0.41;
    const ry1 = -dx1 * 0.41 + dy1 * 0.91;
    const faside = 109 * Math.exp(-(rx1 * rx1 * 0.84 + ry1 * ry1 * 1.42));

    // 2. Carberry / southern high ground
    const dx2 = (e - 336350) / 1620;
    const dy2 = (n - 669200) / 1120;
    const carberry = 58 * Math.exp(-(dx2 * dx2 + dy2 * dy2));

    // 3. Inveresk Church knoll overlooking the steep Esk valley (334405, 672038)
    const dx3 = (e - 334450) / 510;
    const dy3 = (n - 671990) / 390;
    const inveresk = 30 * Math.exp(-(dx3 * dx3 + dy3 * dy3));

    // 4. Scottish camp rise west of the Esk
    const dx4 = (e - 332560) / 860;
    const dy4 = (n - 672220) / 600;
    const westRise = 21 * Math.exp(-(dx4 * dx4 + dy4 * dy4));

    // 5. Howe Mire bog hollow (~29 m around 336108, 671400)
    const dxb = (e - 336108) / 360;
    const dyb = (n - 671400) / 400;
    const bogDip = -14 * Math.exp(-(dxb * dxb + dyb * dyb));

    // 6. Incised River Esk channel dip (approximate north-south trench near E ~ 334300)
    const eskN = (n - 672100) / 680;
    const eskE = 334450 - 380 * Math.exp(-(eskN * eskN));
    const eskDist = Math.abs(e - eskE) / 135;
    const eskCut = (n > 669900 && n < 673250) ? -10 * Math.exp(-(eskDist * eskDist)) : 0;

    // 7. Coastal descent into the Firth of Forth
    const shoreDist = Math.max(0, coastNorthAt(e) - n);
    const coastalRamp = Math.min(1, shoreDist / 720);

    return Math.max(2, (16 + faside + carberry + inveresk + westRise + bogDip + eskCut + wob) * (0.24 + 0.76 * coastalRamp));
  }

  function elevGradient(e, n) {
    const h = 36;
    const de = (approxElevation(e + h, n) - approxElevation(e - h, n)) / (2 * h);
    const dn = (approxElevation(e, n + h) - approxElevation(e, n - h)) / (2 * h);
    return { de, dn };
  }

  // Paint rich watercolour terrain pigments + directional relief + hypsometric contours in one pixel pass
  function createPaintedTerrainCanvas() {
    const rw = 640, rh = 596;
    const c = document.createElement("canvas");
    c.width = rw;
    c.height = rh;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(rw, rh);
    const d = img.data;

    // Warm golden east-southeast sunlight illuminating slopes like a hand-painted Tudor map
    const lx = 0.76, ly = -0.34, lz = 0.55;

    for (let y = 0; y < rh; y++) {
      const n = WORLD.north - (y / (rh - 1)) * WORLD.height;
      for (let x = 0; x < rw; x++) {
        const e = WORLD.west + (x / (rw - 1)) * WORLD.width;
        const idx = (y * rw + x) * 4;
        const shoreN = coastNorthAt(e);

        if (n > shoreN + 45) {
          d[idx + 3] = 0;
          continue;
        }

        const z = approxElevation(e, n);
        const { de, dn } = elevGradient(e, n);
        const slopeMag = Math.hypot(de, dn);

        // Organic multi-octave pigment granulation (hand-washed watercolour variation)
        const gran = fbm2D(e * 0.00085, n * 0.00085); // 0..1
        const micro = valueNoise2D(e * 0.0032, n * 0.0032);
        const shoreDist = Math.max(0, shoreN - n);

        // Base Tudor archival pigment blend by landscape biome & elevation:
        // Lowland valley: warm celadon-olive vellum; Coastal links: golden sand-ochre;
        // Mid arable slopes: warm honey-parchment; Upper Fa'side Hill: heather russet-ochre
        const altNorm = Math.min(1, Math.max(0, (z - 14) / 116));

        // Base warm cotton-rag vellum tinted with lush muted Lothian greens & ochres
        let r = 232 - altNorm * 22 + (gran - 0.5) * 18;
        let g = 222 - altNorm * 34 + (gran - 0.5) * 16;
        let b = 186 - altNorm * 42 + (gran - 0.5) * 14;

        // Lush Esk valley & western Scottish camp pasture (muted celadon-sage watercolour)
        const valleyWeight = Math.exp(-(((e - 333600) / 2100) ** 2 + ((n - 671900) / 1450) ** 2));
        r -= valleyWeight * 24;
        g -= valleyWeight * 8;
        b -= valleyWeight * 24;

        // Prestonpans & eastern links pasture
        const linksWeight = Math.exp(-(((e - 338300) / 1600) ** 2 + ((n - 673200) / 1100) ** 2));
        r -= linksWeight * 10;
        g -= linksWeight * 2;
        b -= linksWeight * 16;

        // Warm sunlit coastal dune strip hugging the Firth sands
        const cs = (shoreDist - 120) / 160;
        const coastStrip = Math.exp(-(cs * cs));
        r += coastStrip * 14;
        g += coastStrip * 9;
        b -= coastStrip * 6;

        // Fa'side Hill warm russet-heather & dry golden bracken uplands
        const hillGlow = Math.pow(altNorm, 1.35);
        r += hillGlow * 14;
        g -= hillGlow * 10;
        b -= hillGlow * 22;

        // Damp olive-moss tint in Howe Mire (~336140, 671410) & western Esk marsh (~332520, 671020)
        const bogW1 = Math.exp(-(((e - 336160) / 360) ** 2 + ((n - 671410) / 360) ** 2));
        const bogW2 = Math.exp(-(((e - 332520) / 960) ** 2 + ((n - 671020) / 480) ** 2));
        const bogW = Math.min(1, bogW1 + bogW2 * 0.85);
        r -= bogW * 34;
        g -= bogW * 16;
        b -= bogW * 32;

        // Analytical directional relief shading (sculpts hills & Esk valley clearly!)
        const ex = 9.5;
        let nx = -de * ex, ny = -dn * ex, nz = 1.0;
        const invLen = 1 / Math.hypot(nx, ny, nz);
        nx *= invLen; ny *= invLen; nz *= invLen;
        const dot = nx * lx + ny * ly + nz * lz;

        if (dot < 0.56) {
          // Cool raw-umber shadow on NW-facing flanks
          const sh = Math.min(1, (0.56 - dot) * 2.25);
          r = r * (1 - sh * 0.28) + 74 * (sh * 0.28);
          g = g * (1 - sh * 0.29) + 62 * (sh * 0.29);
          b = b * (1 - sh * 0.26) + 48 * (sh * 0.26);
        } else {
          // Warm golden morning sunlight on E/SE-facing flanks
          const hi = Math.min(1, (dot - 0.56) * 2.1) * (0.35 + Math.min(1, slopeMag * 14) * 0.65);
          r += hi * 22;
          g += hi * 17;
          b += hi * 6;
        }

        // Delicate watercolour granulation edge-bloom texture
        const grainDelta = (micro - 0.5) * 9;
        r += grainDelta;
        g += grainDelta * 0.92;
        b += grainDelta * 0.78;

        d[idx] = Math.max(0, Math.min(255, Math.round(r)));
        d[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        d[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // Tileable 256x256 cotton-rag handmade laid paper grain (subtle warm tactile tooth)
  function createPaperGrainCanvas() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(256, 256);
    const d = img.data;
    const rand = mulberry32(15470910);

    for (let y = 0; y < 256; y++) {
      const laid = (y % 7 === 0) ? -4.5 : 0;
      for (let x = 0; x < 256; x++) {
        const i = (y * 256 + x) * 4;
        const n1 = (rand() - 0.5) * 26;
        const fibre = Math.sin(x * 0.14 + y * 0.04) * 3.6 + Math.cos(y * 0.19 - x * 0.05) * 3.0;
        const foxing = rand() > 0.9965 ? -44 : (rand() > 0.996 ? 18 : 0);
        const v = Math.max(0, Math.min(255, Math.round(238 + n1 + fibre + laid + foxing)));
        d[i] = Math.min(255, v + 7);
        d[i + 1] = v;
        d[i + 2] = Math.max(0, v - 14);
        d[i + 3] = 44;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // Hand-inked Renaissance miniature woodland copse (layered olive/moss canopies + sunlit crowns + ink curls)
  function drawWoodlandCopse(ctx, toX, toY, sx, ce, cn, radiusM, count, rand) {
    ctx.save();
    // Soft mossy woodland floor wash first
    const gx = toX(ce), gy = toY(cn), gr = radiusM * 1.15 * sx;
    const wg = ctx.createRadialGradient(gx, gy, gr * 0.1, gx, gy, gr);
    wg.addColorStop(0, "rgba(74, 88, 52, 0.24)");
    wg.addColorStop(1, "rgba(74, 88, 52, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();

    const trees = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * radiusM;
      trees.push({
        e: ce + Math.cos(a) * r,
        n: cn + Math.sin(a) * r * 0.80,
        rad: (15 + rand() * 14) * sx,
        shade: i % 3
      });
    }
    // Sort north to south so southern tree crowns naturally overlap northern trunks
    trees.sort((a, b) => b.n - a.n);

    for (const tr of trees) {
      const x = toX(tr.e), y = toY(tr.n), r = tr.rad;
      // Soft directional shadow cast to WNW
      ctx.fillStyle = "rgba(44, 38, 24, 0.26)";
      ctx.beginPath();
      ctx.ellipse(x - r * 0.42, y + r * 0.34, r * 1.05, r * 0.72, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Tiny inked trunk stem
      ctx.strokeStyle = "rgba(56, 40, 24, 0.65)";
      ctx.lineWidth = Math.max(0.8, r * 0.24);
      ctx.beginPath();
      ctx.moveTo(x, y + r * 0.35);
      ctx.lineTo(x, y + r * 0.95);
      ctx.stroke();

      // Painterly scalloped foliage canopy
      ctx.fillStyle = tr.shade === 0 ? "#5a6e42" : (tr.shade === 1 ? "#6b7e4c" : "#4b5e38");
      ctx.beginPath();
      ctx.arc(x - r * 0.25, y + r * 0.08, r * 0.72, 0, Math.PI * 2);
      ctx.arc(x + r * 0.25, y + r * 0.06, r * 0.70, 0, Math.PI * 2);
      ctx.arc(x, y - r * 0.22, r * 0.78, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit golden-moss eastern crown highlight
      ctx.fillStyle = "rgba(186, 194, 126, 0.48)";
      ctx.beginPath();
      ctx.arc(x + r * 0.28, y - r * 0.26, r * 0.44, 0, Math.PI * 2);
      ctx.fill();

      // Fine copperplate sepia ink outline curl on shaded western rim
      ctx.strokeStyle = "rgba(38, 44, 28, 0.56)";
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.arc(x, y - r * 0.06, r * 0.88, 1.4, 4.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Fine Blaeu-style copperplate slope hachures sculpting Fa'side Hill & Inveresk ridge
  // Strictly avoids the zoomed Step 7 low meadow (which renders dynamic vector hachures live!)
  function drawCopperplateHachures(ctx, toX, toY, sx, sy, rand) {
    ctx.save();
    ctx.lineCap = "round";
    const stepE = 64, stepN = 64;

    for (let e0 = WORLD.west + 120; e0 < WORLD.east - 120; e0 += stepE) {
      for (let n0 = WORLD.south + 120; n0 < 674800; n0 += stepN) {
        const e = e0 + (rand() - 0.5) * stepE * 0.68;
        const n = n0 + (rand() - 0.5) * stepN * 0.68;
        if (n > coastNorthAt(e) - 90) continue;

        // Keep Step 7 low battlefield floor clear of baked base-map hachures
        if (e > 335480 && e < 336760 && n > 670840 && n < 672050) continue;

        const z = approxElevation(e, n);
        const { de, dn } = elevGradient(e, n);
        const slope = Math.hypot(de, dn);
        if (slope < 0.025 || z < 32) continue;

        const edgeFade = (e > 336760 && e < 337060 && n > 670840 && n < 672050)
          ? (e - 336760) / 300
          : 1.0;

        const ux = -de / slope;
        const uy = -dn / slope;
        const strength = Math.min(1, (slope - 0.025) / 0.062);
        const nwFace = Math.max(0, ux * -0.72 + uy * 0.68);
        const alpha = (0.10 + strength * 0.25) * (0.55 + nwFace * 0.78) * edgeFade;
        const lenM = (34 + strength * 52) * (0.80 + rand() * 0.40);

        const x1 = toX(e), y1 = toY(n);
        const x2 = toX(e + ux * lenM), y2 = toY(n + uy * lenM);

        ctx.strokeStyle = `rgba(74, 52, 28, ${Math.min(0.44, alpha).toFixed(3)})`;
        ctx.lineWidth = 0.44 + strength * 0.44 * (0.65 + nwFace * 0.55);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) * 0.5 + (rand() - 0.5) * 1.1, (y1 + y2) * 0.5 + (rand() - 0.5) * 1.1, x2, y2);
        ctx.stroke();

        if (strength > 0.38 && rand() > 0.28) {
          const px = -uy * 20, py = ux * 20;
          ctx.strokeStyle = `rgba(78, 56, 32, ${Math.min(0.32, alpha * 0.78).toFixed(3)})`;
          ctx.lineWidth = 0.38 + strength * 0.32;
          ctx.beginPath();
          ctx.moveTo(toX(e + px), toY(n + py));
          ctx.lineTo(toX(e + px + ux * lenM * 0.78), toY(n + py + uy * lenM * 0.78));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Build full 3200 x 2980 painted 16th-century map once into offscreen canvas
  function buildBaseMap(battleData) {
    const W = 3200;
    const H = 2980;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const rand = mulberry32(1547);

    const sx = W / WORLD.width;
    const sy = H / WORLD.height;
    const toX = (e) => (e - WORLD.west) * sx;
    const toY = (n) => (WORLD.north - n) * sy;

    const rawCoast = battleData.map.coast;
    const extCoast = [
      [WORLD.west, rawCoast[0][1] + 550],
      ...rawCoast,
      [WORLD.east, rawCoast[rawCoast.length - 1][1]]
    ];
    const coastSmooth = sampleCatmullRom(extCoast, 8);
    cachedCoastPts = coastSmooth;
    const riverSmooth = sampleCatmullRom(battleData.map.riverEsk, 8);

    // ── 1. Rich Procedural Painted Watercolour Topography + Directional Relief ──
    const terrainCanvas = createPaintedTerrainCanvas();
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(terrainCanvas, 0, 0, W, H);
    ctx.restore();

    // ── 2. Subtle Organic Feathered Medieval Rig-and-Furrow Strip Fields (zero oval borders!) ──
    ctx.save();
    const fieldPatches = [
      { e: 332450, n: 672420, w: 1280, h: 680, ang: 0.14 },
      { e: 335120, n: 672420, w: 1620, h: 780, ang: -0.07 },
      { e: 336960, n: 672760, w: 1580, h: 820, ang: 0.18 },
      { e: 338180, n: 673360, w: 1320, h: 720, ang: -0.16 },
      { e: 334980, n: 670820, w: 1220, h: 680, ang: 0.08 }
    ];
    for (const fp of fieldPatches) {
      ctx.save();
      ctx.translate(toX(fp.e), toY(fp.n));
      ctx.rotate(fp.ang);
      const pw = fp.w * sx, ph = fp.h * sy;
      const stepX = 13;
      for (let x = -pw * 0.44; x <= pw * 0.44; x += stepX) {
        const u = Math.abs(x) / (pw * 0.48);
        const edgeAlpha = Math.max(0, 1 - u * u);
        if (edgeAlpha < 0.09) continue;
        const organicWave = 0.72 + 0.28 * Math.sin(x * 0.05 + fp.ang * 7) + (rand() - 0.5) * 0.24;
        const half = ph * 0.40 * Math.sqrt(edgeAlpha) * organicWave;
        const bend = (rand() - 0.5) * 5;
        const gLine = ctx.createLinearGradient(x, -half, x, half);
        const aMid = (0.14 * edgeAlpha).toFixed(3);
        gLine.addColorStop(0, "rgba(118, 90, 52, 0)");
        gLine.addColorStop(0.22, `rgba(118, 90, 52, ${aMid})`);
        gLine.addColorStop(0.78, `rgba(118, 90, 52, ${aMid})`);
        gLine.addColorStop(1, "rgba(118, 90, 52, 0)");
        ctx.strokeStyle = gLine;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(x, -half);
        ctx.quadraticCurveTo(x + bend, 0, x + (rand() - 0.5) * 2.5, half);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();

    // ── 3. True Gradient-Following Copperplate Hill Hachures ──
    drawCopperplateHachures(ctx, toX, toY, sx, sy, rand);

    // ── 4. Marshes, Howe Mire Bog & Subtle Fallow Field Wash ──
    // Western Esk marsh gets delicate overview reeds; Howe Mire clash bog stays pure painterly
    // moss-peat watercolour on base map so close-up vector reeds & ditch stay razor-sharp!
    drawMarshZone(ctx, toX, toY, sx, sy, 332520, 671020, 1080, 500, rand, 1.0, true);
    drawMarshZone(ctx, toX, toY, sx, sy, 336165, 671420, 340, 350, rand, 0.5, false);
    drawFallowFieldBase(ctx, toX, toY, sx, sy, rand);

    // ── 5. Lush 16th-Century Pictorial Woodland Copses (Inveresk, Esk banks, Fa'side flanks) ──
    drawWoodlandCopse(ctx, toX, toY, sx, 334590, 672170, 175, 22, rand);
    drawWoodlandCopse(ctx, toX, toY, sx, 334170, 671620, 155, 16, rand);
    drawWoodlandCopse(ctx, toX, toY, sx, 337480, 670660, 235, 24, rand);
    drawWoodlandCopse(ctx, toX, toY, sx, 338380, 671460, 195, 18, rand);
    drawWoodlandCopse(ctx, toX, toY, sx, 334820, 670320, 185, 17, rand);
    drawWoodlandCopse(ctx, toX, toY, sx, 337260, 670280, 175, 15, rand);
    drawWoodlandCopse(ctx, toX, toY, sx, 333780, 671050, 150, 13, rand);
    drawWoodlandCopse(ctx, toX, toY, sx, 338220, 670580, 180, 15, rand);

    // ── 6. Historic Coast Road & Country Track across the River Esk Bridge ──
    ctx.save();
    const track = sampleCatmullRom([
      [330300, 673180], [332600, 672620], [333994, 672471],
      [334900, 672720], [336400, 673250], [338649, 674479], [340500, 675250]
    ], 8);
    ctx.strokeStyle = "rgba(248, 240, 222, 0.62)";
    ctx.lineWidth = 6.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    track.forEach((p, i) => i === 0 ? ctx.moveTo(toX(p[0]), toY(p[1])) : ctx.lineTo(toX(p[0]), toY(p[1])));
    ctx.stroke();
    ctx.strokeStyle = "rgba(104, 78, 48, 0.50)";
    ctx.lineWidth = 1.9;
    ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // ── 7. River Esk with Steep Engraved Valley Banks & Shimmering Currents ──
    drawRiverEsk(ctx, riverSmooth, toX, toY, sx, sy, rand);

    // ── 8. Luminous Firth of Forth Sea, 14 Engraved Coastal Ripples, Golden Sands & Sea Compass ──
    drawSeaAndCoast(ctx, coastSmooth, toX, toY, sx, sy, W, H, rand);

    // ── 9. Exquisite Miniature 16th-Century Hand-Inked Pictorial Landmarks ──
    drawBridgeIcon(ctx, toX(333994), toY(672471));
    drawChurchIcon(ctx, toX(334405), toY(672038));
    drawCastleIcon(ctx, toX(337759), toY(670982));
    drawVillageIcon(ctx, toX(338649), toY(674479), rand);

    // ── 10. Cotton-Rag Laid Paper Texture Overlay ──
    const grain = createPaperGrainCanvas();
    const pat = ctx.createPattern(grain, "repeat");
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    return {
      canvas,
      world: WORLD,
      coastSmooth,
      riverSmooth,
      coastNorthAt,
      approxElevation
    };
  }

  function drawMarshZone(ctx, toX, toY, sx, sy, ce, cn, rx, ry, rand, density, drawStamps) {
    const gx = toX(ce), gy = toY(cn);
    const rad = Math.max(rx * sx, ry * sy);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale((rx * sx) / rad, (ry * sy) / rad);
    const g = ctx.createRadialGradient(0, 0, rad * 0.08, 0, 0, rad);
    g.addColorStop(0, "rgba(86, 108, 72, 0.34)");
    g.addColorStop(0.58, "rgba(108, 124, 84, 0.18)");
    g.addColorStop(1, "rgba(108, 124, 84, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!drawStamps) return;

    const count = Math.round(135 * density);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const e = ce + Math.cos(a) * rx * 0.88 * r;
      const n = cn + Math.sin(a) * ry * 0.88 * r;
      const x = toX(e), y = toY(n);
      const w = 6 + rand() * 10;
      if (i % 8 === 0) {
        ctx.fillStyle = "rgba(96, 128, 128, 0.30)";
        ctx.beginPath();
        ctx.ellipse(x, y, w * 0.82, w * 0.28, (rand() - 0.5) * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = `rgba(62, 82, 54, ${(0.28 + rand() * 0.24).toFixed(2)})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.lineTo(x + w / 2, y);
      if (rand() > 0.38) {
        ctx.moveTo(x - 1.8, y); ctx.lineTo(x - 3.4, y - 4.0);
        ctx.moveTo(x + 0.2, y); ctx.lineTo(x + 0.5, y - 4.8);
        ctx.moveTo(x + 2.2, y); ctx.lineTo(x + 3.6, y - 3.6);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFallowFieldBase(ctx, toX, toY, sx, sy, rand) {
    // Warm turned-earth wash with soft organic edges (crisp furrows & cross-ditch render dynamically in vector!)
    const gx = toX(335885), gy = toY(671355), rad = 265 * sx;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(1.06, 1.02);
    const fg = ctx.createRadialGradient(0, 0, rad * 0.14, 0, 0, rad);
    fg.addColorStop(0, "rgba(146, 108, 66, 0.26)");
    fg.addColorStop(0.62, "rgba(162, 126, 82, 0.14)");
    fg.addColorStop(1, "rgba(162, 126, 82, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRiverEsk(ctx, riverSmooth, toX, toY, sx, sy, rand) {
    ctx.save();
    // 1. Soft dark valley shadow under steep Esk banks
    ctx.strokeStyle = "rgba(88, 72, 48, 0.24)";
    ctx.lineWidth = 48;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    riverSmooth.forEach((p, i) => i === 0 ? ctx.moveTo(toX(p[0]), toY(p[1])) : ctx.lineTo(toX(p[0]), toY(p[1])));
    ctx.stroke();

    // 2. Engraved steep river-bank hachure strokes (illustrating Patten's "steep banks")
    ctx.strokeStyle = "rgba(74, 56, 34, 0.38)";
    ctx.lineWidth = 1.0;
    for (let i = 1; i < riverSmooth.length - 1; i += 2) {
      const p0 = riverSmooth[i - 1], p1 = riverSmooth[i], p2 = riverSmooth[i + 1];
      const dx = p2[0] - p0[0], dy = p2[1] - p0[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const bankW = 24 + (i / riverSmooth.length) * 18;
      const hLen = 36 + rand() * 24;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(toX(p1[0] + nx * side * bankW), toY(p1[1] + ny * side * bankW));
        ctx.lineTo(toX(p1[0] + nx * side * (bankW + hLen)), toY(p1[1] + ny * side * (bankW + hLen)));
        ctx.stroke();
      }
    }

    // 3. Water wash & tapering blue-slate channel widening toward the Forth estuary
    ctx.strokeStyle = "rgba(86, 122, 132, 0.36)";
    ctx.lineWidth = 22;
    ctx.beginPath();
    riverSmooth.forEach((p, i) => i === 0 ? ctx.moveTo(toX(p[0]), toY(p[1])) : ctx.lineTo(toX(p[0]), toY(p[1])));
    ctx.stroke();

    for (let i = 0; i < riverSmooth.length - 1; i++) {
      const t = i / (riverSmooth.length - 1);
      const p1 = riverSmooth[i], p2 = riverSmooth[i + 1];
      const w = 6.5 + t * t * 14.5;
      ctx.strokeStyle = "rgba(38, 56, 68, 0.80)";
      ctx.lineWidth = w + 2.8;
      ctx.beginPath();
      ctx.moveTo(toX(p1[0]), toY(p1[1]));
      ctx.lineTo(toX(p2[0]), toY(p2[1]));
      ctx.stroke();

      ctx.strokeStyle = "#7ea1ac";
      ctx.lineWidth = w;
      ctx.stroke();
    }

    // 4. Shimmering pale-ivory current flow lines
    ctx.strokeStyle = "rgba(236, 246, 244, 0.58)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    riverSmooth.forEach((p, i) => i === 0 ? ctx.moveTo(toX(p[0]), toY(p[1])) : ctx.lineTo(toX(p[0]), toY(p[1])));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawSeaAndCoast(ctx, coastSmooth, toX, toY, sx, sy, W, H, rand) {
    // 1. Warm golden sandy foreshore ("the sands to Leith") with fine stipple hatching
    ctx.save();
    ctx.strokeStyle = "rgba(232, 206, 152, 0.86)";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    coastSmooth.forEach((p, i) => i === 0 ? ctx.moveTo(toX(p[0]), toY(p[1]) + 12) : ctx.lineTo(toX(p[0]), toY(p[1]) + 12));
    ctx.stroke();

    ctx.fillStyle = "rgba(132, 98, 60, 0.36)";
    for (let i = 0; i < coastSmooth.length; i += 2) {
      const cx = toX(coastSmooth[i][0]);
      const cy = toY(coastSmooth[i][1]);
      for (let k = 0; k < 6; k++) {
        ctx.fillRect(cx + (rand() - 0.5) * 20, cy + 3 + rand() * 22, 1.6, 1.6);
      }
    }
    ctx.restore();

    // 2. Clipped Firth of Forth sea watercolour
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, toY(coastSmooth[coastSmooth.length - 1][1]));
    for (let i = coastSmooth.length - 1; i >= 0; i--) {
      ctx.lineTo(toX(coastSmooth[i][0]), toY(coastSmooth[i][1]));
    }
    ctx.lineTo(0, toY(coastSmooth[0][1]));
    ctx.closePath();
    ctx.clip();

    // Rich Blaeu/Ortelius hand-tinted sea gradient (deep Prussian-indigo north -> luminous verdigris-celadon shore)
    const seaGrad = ctx.createLinearGradient(0, 0, 0, H * 0.56);
    seaGrad.addColorStop(0, "#4c6d7e");
    seaGrad.addColorStop(0.28, "#678998");
    seaGrad.addColorStop(0.64, "#8eaab0");
    seaGrad.addColorStop(0.90, "#b6c8c0");
    seaGrad.addColorStop(1, "#ced5c6");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, W, H);

    // Warm morning sun reflection shimmering from the east across the Forth
    const sunGlint = ctx.createRadialGradient(toX(338800), toY(676400), 30, toX(337800), toY(675800), 1250);
    sunGlint.addColorStop(0, "rgba(255, 238, 194, 0.28)");
    sunGlint.addColorStop(0.5, "rgba(238, 234, 206, 0.10)");
    sunGlint.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sunGlint;
    ctx.fillRect(0, 0, W, H * 0.65);

    // Organic watercolour sea-depth blooms
    for (let i = 0; i < 24; i++) {
      const bx = rand() * W;
      const by = rand() * H * 0.52;
      const br = 140 + rand() * 340;
      const bg = ctx.createRadialGradient(bx, by, 14, bx, by, br);
      bg.addColorStop(0, i % 2 === 0 ? "rgba(44, 78, 96, 0.16)" : "rgba(220, 234, 226, 0.14)");
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(bx - br, by - br, br * 2, br * 2);
    }

    // Antique 32-point maritime compass rose & rhumb-line web etched subtly into the Firth of Forth!
    const rhumbX = toX(332950), rhumbY = toY(674850);
    ctx.strokeStyle = "rgba(32, 50, 62, 0.11)";
    ctx.lineWidth = 1.0;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(rhumbX, rhumbY);
      ctx.lineTo(rhumbX + Math.cos(a) * W, rhumbY + Math.sin(a) * W);
      ctx.stroke();
    }
    // Delicate engraved maritime compass star at rhumb origin
    ctx.save();
    ctx.translate(rhumbX, rhumbY);
    ctx.strokeStyle = "rgba(32, 50, 62, 0.24)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      const len = i % 2 === 0 ? 48 : 34;
      ctx.fillStyle = "rgba(32, 50, 62, 0.22)";
      ctx.beginPath();
      ctx.moveTo(0, -len); ctx.lineTo(6, 0); ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 14 finely engraved concentric coastal copperplate ripple lines!
    const offsets = [5, 11, 18, 27, 37, 49, 63, 79, 98, 120, 145, 174, 206, 242];
    offsets.forEach((off, idx) => {
      const alpha = 0.38 * Math.pow(0.82, idx);
      ctx.strokeStyle = `rgba(36, 56, 68, ${alpha.toFixed(3)})`;
      ctx.lineWidth = idx < 2 ? 1.35 : 0.95;
      ctx.beginPath();
      coastSmooth.forEach((p, i) => {
        const x = toX(p[0]);
        const y = toY(p[1]) - off;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });

    // Coastal surf foam line
    ctx.strokeStyle = "rgba(250, 246, 236, 0.62)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    coastSmooth.forEach((p, i) => i === 0 ? ctx.moveTo(toX(p[0]), toY(p[1]) - 2.5) : ctx.lineTo(toX(p[0]), toY(p[1]) - 2.5));
    ctx.stroke();

    // Hand-engraved open-water wave flicks
    ctx.strokeStyle = "rgba(36, 56, 68, 0.22)";
    ctx.lineWidth = 1.05;
    for (let i = 0; i < 190; i++) {
      const wx = rand() * W;
      const wy = rand() * H * 0.48;
      const wl = 16 + rand() * 30;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + wl * 0.25, wy - 2.8, wx + wl * 0.5, wy);
      ctx.quadraticCurveTo(wx + wl * 0.75, wy + 2.4, wx + wl, wy);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Crisp hand-inked sepia coastline double-edge
    ctx.save();
    ctx.strokeStyle = "rgba(44, 34, 24, 0.86)";
    ctx.lineWidth = 2.8;
    ctx.lineJoin = "round";
    ctx.beginPath();
    coastSmooth.forEach((p, i) => i === 0 ? ctx.moveTo(toX(p[0]), toY(p[1])) : ctx.lineTo(toX(p[0]), toY(p[1])));
    ctx.stroke();
    ctx.restore();
  }

  // ── Exquisite Miniature 16th-Century Pictorial Landmarks (John Speed / Blaeu ink-and-wash style!) ──
  function drawBridgeIcon(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.22);
    // Cast shadow on water
    ctx.fillStyle = "rgba(30, 44, 52, 0.34)";
    ctx.fillRect(-24, -4, 48, 17);
    // Stone bridge parapet deck
    ctx.fillStyle = "#e6d4ae";
    ctx.strokeStyle = "#322418";
    ctx.lineWidth = 1.9;
    ctx.fillRect(-23, -8, 46, 14);
    ctx.strokeRect(-23, -8, 46, 14);
    // Inner cobble roadway
    ctx.fillStyle = "#cbb58c";
    ctx.fillRect(-21, -4, 42, 6);
    // Three pointed stone cutwater piers
    ctx.fillStyle = "#8a7258";
    for (const px of [-11, 0, 11]) {
      ctx.beginPath();
      ctx.moveTo(px - 3.5, -8); ctx.lineTo(px, -14); ctx.lineTo(px + 3.5, -8);
      ctx.moveTo(px - 3.5, 6); ctx.lineTo(px, 12); ctx.lineTo(px + 3.5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawChurchIcon(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // Walled Inveresk kirkyard on green knoll
    ctx.fillStyle = "rgba(154, 168, 118, 0.72)";
    ctx.strokeStyle = "rgba(62, 48, 32, 0.78)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-28, -20, 56, 40, 7);
    ctx.fill();
    ctx.stroke();
    // Tiny antique kirkyard markers
    ctx.fillStyle = "rgba(92, 82, 68, 0.55)";
    for (const [gx, gy] of [[-18, 8], [-12, 11], [12, -10], [18, -6], [14, 10], [20, 8], [-16, -11]]) {
      ctx.fillRect(gx, gy, 2.5, 3.5);
    }
    // Cast shadow
    ctx.fillStyle = "rgba(38, 30, 20, 0.30)";
    ctx.beginPath();
    ctx.moveTo(-16, 4); ctx.lineTo(14, 4); ctx.lineTo(10, 14); ctx.lineTo(-20, 14);
    ctx.closePath();
    ctx.fill();
    // Pictorial 16th-century kirk nave (warm sandstone walls + blue-grey Scottish slate roof)
    ctx.fillStyle = "#d8c39e";
    ctx.strokeStyle = "#2b2016";
    ctx.lineWidth = 1.4;
    ctx.fillRect(-10, -4, 24, 11);
    ctx.strokeRect(-10, -4, 24, 11);
    // Pitched slate roof
    ctx.fillStyle = "#5c6770";
    ctx.beginPath();
    ctx.moveTo(-11, -4); ctx.lineTo(-6, -12); ctx.lineTo(14, -12); ctx.lineTo(15, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Western bell tower & pointed spire with tiny finial cross
    ctx.fillStyle = "#c8b08a";
    ctx.fillRect(-17, -14, 9, 21);
    ctx.strokeRect(-17, -14, 9, 21);
    ctx.fillStyle = "#4b555e";
    ctx.beginPath();
    ctx.moveTo(-18, -14); ctx.lineTo(-12.5, -28); ctx.lineTo(-7, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tiny church finial cross
    ctx.strokeStyle = "#2b2016";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12.5, -28); ctx.lineTo(-12.5, -34);
    ctx.moveTo(-15, -31.5); ctx.lineTo(-10, -31.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawCastleIcon(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // Stone barmkin courtyard wall on Fa'side summit
    ctx.fillStyle = "rgba(196, 174, 134, 0.72)";
    ctx.strokeStyle = "rgba(56, 42, 28, 0.82)";
    ctx.lineWidth = 1.6;
    ctx.fillRect(-25, -18, 50, 36);
    ctx.strokeRect(-25, -18, 50, 36);
    // Cast hill shadow
    ctx.fillStyle = "rgba(38, 28, 18, 0.34)";
    ctx.beginPath();
    ctx.moveTo(-14, 6); ctx.lineTo(14, 6); ctx.lineTo(6, 17); ctx.lineTo(-22, 17);
    ctx.closePath();
    ctx.fill();
    // Authentic Scottish L-plan stone tower-house (Fa'side Castle)
    ctx.fillStyle = "#b89b72";
    ctx.strokeStyle = "#281d14";
    ctx.lineWidth = 1.6;
    ctx.fillRect(-14, -20, 26, 27);
    ctx.strokeRect(-14, -20, 26, 27);
    // Projecting wing of L-plan
    ctx.fillStyle = "#a3855e";
    ctx.fillRect(-14, -8, 11, 18);
    ctx.strokeRect(-14, -8, 11, 18);
    // Crow-stepped gable & pitched slate roof
    ctx.fillStyle = "#5b4a3e";
    ctx.beginPath();
    ctx.moveTo(-15, -20); ctx.lineTo(-9, -30); ctx.lineTo(12, -30); ctx.lineTo(13, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Parapet battlements & narrow arrow-slit windows
    ctx.fillStyle = "#322418";
    ctx.fillRect(-8, -14, 2.6, 5);
    ctx.fillRect(1, -14, 2.6, 5);
    ctx.fillRect(6, -14, 2.6, 5);
    ctx.fillRect(-10, -2, 2.6, 4.5);
    // Gatehouse arch
    ctx.fillStyle = "#3a2a1c";
    ctx.beginPath();
    ctx.arc(4, 7, 3.5, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawVillageIcon(ctx, x, y, rand) {
    ctx.save();
    ctx.translate(x, y);
    const cottages = [
      [-26, 4, 15, 8], [-8, -5, 16, 8.5], [12, 3, 14, 8],
      [-16, 16, 15, 8], [5, 17, 14, 7.5], [24, 12, 13, 7.5], [-2, 6, 13, 7.5]
    ];
    for (const [cx, cy, cw, ch] of cottages) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rand() - 0.5) * 0.25);
      // Cast shadow
      ctx.fillStyle = "rgba(42, 32, 22, 0.26)";
      ctx.fillRect(-cw / 2 - 2, -ch / 2 + 2.5, cw, ch);
      // Sandstone walls + terracotta/thatch pitched roof
      ctx.fillStyle = "#a26d48";
      ctx.strokeStyle = "#342418";
      ctx.lineWidth = 1.2;
      ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
      ctx.strokeRect(-cw / 2, -ch / 2, cw, ch);
      // Sunlit roof ridge highlight
      ctx.strokeStyle = "#e6cfa4";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.44, -ch * 0.08);
      ctx.lineTo(cw * 0.44, -ch * 0.08);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // ── Optional Live Topographic Elevation Contours Layer (browser layer toggle!) ──
  function drawElevationContours(ctx, worldToScreen, pxPerMetre, isDark) {
    ctx.save();
    const levels = [30, 50, 75, 100, 120];
    // Hand-calibrated smooth topographic rings around Fa'side Hill & Inveresk knoll
    const fasideRings = [
      { e: 337760, n: 670970, rx: 1650, ry: 1080, rot: -0.42, label: "50 m" },
      { e: 337760, n: 670970, rx: 1200, ry: 780, rot: -0.42, label: "75 m" },
      { e: 337760, n: 670970, rx: 780, ry: 500, rot: -0.42, label: "100 m" },
      { e: 337760, n: 670970, rx: 380, ry: 240, rot: -0.42, label: "120 m" }
    ];
    const strokeCol = isDark ? "rgba(236, 214, 174, 0.24)" : "rgba(116, 78, 38, 0.34)";
    const textCol = isDark ? "rgba(244, 224, 186, 0.62)" : "rgba(104, 68, 32, 0.72)";
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.0;
    ctx.setLineDash([5, 4]);

    for (const r of fasideRings) {
      const c = worldToScreen(r.e, r.n);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(r.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, r.rx * pxPerMetre, r.ry * pxPerMetre, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Spot height label on NW edge of ring
      const lp = worldToScreen(r.e - r.rx * 0.78, r.n + r.ry * 0.45);
      ctx.font = 'italic 600 9.5px Georgia, serif';
      ctx.fillStyle = textCol;
      ctx.textAlign = "center";
      ctx.fillText(r.label, lp.x, lp.y);
    }

    // Inveresk ridge ~35 m contour
    const ic = worldToScreen(334450, 671990);
    ctx.beginPath();
    ctx.ellipse(ic.x, ic.y, 440 * pxPerMetre, 330 * pxPerMetre, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ── Razor-Sharp Vector Close-Up Battlefield Terrain (Step 6–8 & whenever user zooms in!) ──
  function drawCloseUpTerrainDetail(ctx, worldToScreen, pxPerMetre) {
    if (pxPerMetre < 0.30) return;
    const alpha = Math.min(1, (pxPerMetre - 0.30) / 0.25);
    const rand = mulberry32(154707);

    ctx.save();

    // 1. Rich Hand-Painted Fallow Field ("a fallow field" whose furrows lay sideways to the cavalry charge)
    // Warm turned earth wash + distinct N–S ploughed clay ridges & shadowed troughs
    const fCenter = worldToScreen(335875, 671355);
    const fRadX = 195 * pxPerMetre, fRadY = 220 * pxPerMetre;
    const earthG = ctx.createRadialGradient(fCenter.x, fCenter.y, fRadX * 0.1, fCenter.x, fCenter.y, Math.max(fRadX, fRadY));
    earthG.addColorStop(0, `rgba(148, 108, 66, ${(0.28 * alpha).toFixed(3)})`);
    earthG.addColorStop(0.70, `rgba(164, 126, 80, ${(0.16 * alpha).toFixed(3)})`);
    earthG.addColorStop(1, "rgba(164, 126, 80, 0)");
    ctx.fillStyle = earthG;
    ctx.beginPath();
    ctx.ellipse(fCenter.x, fCenter.y, fRadX, fRadY, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let e = 335710; e <= 336034; e += 7.4) {
      const distNorm = Math.abs(e - 335875) / 182;
      const edgeFade = Math.max(0.10, 1 - distNorm * distNorm * 0.72);
      const halfH = 198 * Math.sqrt(edgeFade);
      const nTop = 671355 + halfH + (rand() - 0.5) * 18;
      const nBot = 671355 - halfH + (rand() - 0.5) * 18;
      const pTop = worldToScreen(e, nTop);
      const pBot = worldToScreen(e, nBot);

      // Deep turned-soil furrow trough
      const troughG = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
      const aT = (0.34 * alpha * edgeFade).toFixed(3);
      troughG.addColorStop(0, "rgba(88, 58, 30, 0)");
      troughG.addColorStop(0.14, `rgba(88, 58, 30, ${aT})`);
      troughG.addColorStop(0.86, `rgba(88, 58, 30, ${aT})`);
      troughG.addColorStop(1, "rgba(88, 58, 30, 0)");
      ctx.strokeStyle = troughG;
      ctx.lineWidth = Math.max(1.0, 1.8 * pxPerMetre);
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.stroke();

      // Sunlit golden-clay ridge crest
      const crestG = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
      const aC = (0.28 * alpha * edgeFade).toFixed(3);
      crestG.addColorStop(0, "rgba(252, 240, 210, 0)");
      crestG.addColorStop(0.16, `rgba(252, 240, 210, ${aC})`);
      crestG.addColorStop(0.84, `rgba(252, 240, 210, ${aC})`);
      crestG.addColorStop(1, "rgba(252, 240, 210, 0)");
      ctx.strokeStyle = crestG;
      ctx.lineWidth = Math.max(0.7, 1.15 * pxPerMetre);
      ctx.beginPath();
      ctx.moveTo(pTop.x + 1.8 * pxPerMetre, pTop.y);
      ctx.lineTo(pBot.x + 1.8 * pxPerMetre, pBot.y);
      ctx.stroke();
    }

    // 2. Organic Hand-Painted Howe Mire Bog — irregular winding peat channels & crisp sedge reeds (NO cartoon ovals!)
    const bogCenterE = 336185, bogCenterN = 671415;
    const bogW = worldToScreen(bogCenterE, bogCenterN);
    const bRad = 270 * pxPerMetre;
    const bgWash = ctx.createRadialGradient(bogW.x, bogW.y, bRad * 0.1, bogW.x, bogW.y, bRad);
    bgWash.addColorStop(0, `rgba(88, 108, 72, ${(0.26 * alpha).toFixed(3)})`);
    bgWash.addColorStop(0.65, `rgba(104, 120, 82, ${(0.12 * alpha).toFixed(3)})`);
    bgWash.addColorStop(1, "rgba(104, 120, 82, 0)");
    ctx.fillStyle = bgWash;
    ctx.beginPath();
    ctx.arc(bogW.x, bogW.y, bRad, 0, Math.PI * 2);
    ctx.fill();

    // Soft painterly wet-peat moss hollows (layered watercolour washes + delicate ink ripples, ZERO hard grey shapes!)
    const poolCenters = [
      [336148, 671542, 34, 15], [336228, 671502, 42, 18], [336168, 671442, 36, 16],
      [336268, 671392, 44, 18], [336188, 671328, 38, 16], [336242, 671264, 34, 15],
      [336132, 671224, 36, 15], [336312, 671464, 30, 13]
    ];
    for (const [pe, pn, rx, ry] of poolCenters) {
      const spC = worldToScreen(pe, pn);
      const rPx = Math.max(rx, ry) * pxPerMetre;
      ctx.save();
      ctx.translate(spC.x, spC.y);
      ctx.scale((rx * pxPerMetre) / rPx, (ry * pxPerMetre) / rPx);
      const pg = ctx.createRadialGradient(0, 0, rPx * 0.06, 0, 0, rPx);
      pg.addColorStop(0, `rgba(74, 102, 98, ${(0.34 * alpha).toFixed(3)})`);
      pg.addColorStop(0.55, `rgba(92, 108, 76, ${(0.22 * alpha).toFixed(3)})`);
      pg.addColorStop(1, "rgba(92, 108, 76, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, rPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Tiny hand-drawn water-ripple shimmer hairlines
      ctx.strokeStyle = `rgba(226, 238, 234, ${(0.40 * alpha).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(spC.x - rx * 0.34 * pxPerMetre, spC.y - 1.5);
      ctx.lineTo(spC.x + rx * 0.22 * pxPerMetre, spC.y - 1.5);
      ctx.moveTo(spC.x - rx * 0.16 * pxPerMetre, spC.y + 2.2);
      ctx.lineTo(spC.x + rx * 0.32 * pxPerMetre, spC.y + 2.2);
      ctx.stroke();
    }

    // Crisp hand-inked botanical marsh sedge & rush tufts
    for (let i = 0; i < 86; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 0.94;
      const te = bogCenterE + Math.cos(a) * 265 * r;
      const tn = bogCenterN + Math.sin(a) * 285 * r;
      const p = worldToScreen(te, tn);
      const w = (4.2 + rand() * 5.8) * Math.max(0.75, Math.min(1.5, pxPerMetre * 1.1));
      const h = (3.4 + rand() * 4.4) * Math.max(0.75, Math.min(1.5, pxPerMetre * 1.1));

      ctx.strokeStyle = `rgba(58, 78, 48, ${((0.32 + rand() * 0.25) * alpha).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(p.x - w * 0.55, p.y);
      ctx.lineTo(p.x + w * 0.55, p.y);
      ctx.moveTo(p.x - w * 0.24, p.y); ctx.lineTo(p.x - w * 0.44, p.y - h * 0.88);
      ctx.moveTo(p.x - w * 0.04, p.y); ctx.lineTo(p.x - w * 0.08, p.y - h * 1.14);
      ctx.moveTo(p.x + w * 0.14, p.y); ctx.lineTo(p.x + w * 0.28, p.y - h * 0.92);
      ctx.stroke();
    }

    // 3. Rising Eastern Slope of Fa'side Hill — crisp vector copperplate slope hachures!
    ctx.lineCap = "round";
    for (let e0 = 336580; e0 <= 337160; e0 += 46) {
      for (let n0 = 670840; n0 <= 671980; n0 += 48) {
        const e = e0 + (rand() - 0.5) * 30;
        const n = n0 + (rand() - 0.5) * 30;
        const { de, dn } = elevGradient(e, n);
        const slope = Math.hypot(de, dn);
        if (slope < 0.017) continue;
        const riseFactor = Math.min(1, (e - 336560) / 360);
        const ux = -de / slope;
        const uy = -dn / slope;
        const lenM = (16 + riseFactor * 24) * (0.78 + rand() * 0.44);
        const p1 = worldToScreen(e, n);
        const p2 = worldToScreen(e + ux * lenM, n + uy * lenM);

        ctx.strokeStyle = `rgba(92, 66, 36, ${((0.09 + riseFactor * 0.18) * alpha).toFixed(3)})`;
        ctx.lineWidth = 0.75 + riseFactor * 0.34;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }

    // 4. Scattered gorse / heather tussocks on the open pasture
    for (let i = 0; i < 68; i++) {
      const e = 336140 + rand() * 820;
      const n = 670900 + rand() * 980;
      const p = worldToScreen(e, n);
      ctx.fillStyle = i % 4 === 0
        ? `rgba(146, 134, 70, ${(0.24 * alpha).toFixed(3)})`
        : `rgba(96, 112, 68, ${(0.20 * alpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, (1.8 + rand() * 3.0) * pxPerMetre, (1.1 + rand() * 1.8) * pxPerMetre, rand(), 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Tactile Hand-Inked Boggy Cross-Ditch / Slough ("a stone's cast" in front of Angus)
    const ditchPts = sampleCatmullRom([
      [336056, 671148], [336044, 671238], [336038, 671330],
      [336042, 671422], [336055, 671504], [336076, 671582]
    ], 10);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Wide churned-mud bank verge
    ctx.strokeStyle = `rgba(92, 70, 42, ${(0.46 * alpha).toFixed(3)})`;
    ctx.lineWidth = 25 * pxPerMetre;
    ctx.beginPath();
    ditchPts.forEach((p, i) => {
      const sp = worldToScreen(p[0], p[1]);
      if (i === 0) ctx.moveTo(sp.x, sp.y); else ctx.lineTo(sp.x, sp.y);
    });
    ctx.stroke();

    // Dark recessed cut-earth trench
    ctx.strokeStyle = `rgba(54, 44, 28, ${(0.72 * alpha).toFixed(3)})`;
    ctx.lineWidth = 12.5 * pxPerMetre;
    ctx.stroke();

    // Standing dark peat-slough water down the trench bottom
    ctx.strokeStyle = `rgba(60, 84, 80, ${(0.84 * alpha).toFixed(3)})`;
    ctx.lineWidth = 6.8 * pxPerMetre;
    ctx.stroke();

    // Organic irregular cloudy-sky puddle reflections along the slough (NEVER uniform road dashes!)
    for (let i = 2; i < ditchPts.length - 2; i += 2) {
      if (rand() < 0.25) continue;
      const p1 = worldToScreen(ditchPts[i][0], ditchPts[i][1]);
      const p2 = worldToScreen(ditchPts[i + 1][0], ditchPts[i + 1][1]);
      const offX = (rand() - 0.5) * 2.2 * pxPerMetre;
      ctx.strokeStyle = `rgba(202, 220, 218, ${((0.26 + rand() * 0.24) * alpha).toFixed(3)})`;
      ctx.lineWidth = (0.9 + rand() * 1.1) * Math.max(0.65, pxPerMetre);
      ctx.beginPath();
      ctx.moveTo(p1.x + offX, p1.y);
      ctx.lineTo(p2.x + offX * 0.6, p2.y);
      ctx.stroke();
    }

    // Crisp engraved cut-bank hachures & waterside ditch reeds
    ctx.strokeStyle = `rgba(42, 34, 22, ${(0.58 * alpha).toFixed(3)})`;
    ctx.lineWidth = 1.0;
    for (let i = 1; i < ditchPts.length - 1; i++) {
      const sp = worldToScreen(ditchPts[i][0], ditchPts[i][1]);
      for (const side of [-1, 1]) {
        const bx = sp.x + side * (5.2 + rand() * 3.0) * pxPerMetre;
        const by = sp.y + (rand() - 0.5) * 3;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + side * 4.5 * pxPerMetre, by + (rand() - 0.5) * 2.0);
        ctx.stroke();
      }
      if (i % 2 === 0) {
        const tx = sp.x + (rand() - 0.5) * 14 * pxPerMetre;
        const ty = sp.y;
        ctx.beginPath();
        ctx.moveTo(tx - 2, ty); ctx.lineTo(tx - 4.0, ty - 5.0);
        ctx.moveTo(tx, ty); ctx.lineTo(tx + 0.4, ty - 6.0);
        ctx.moveTo(tx + 2, ty); ctx.lineTo(tx + 4.0, ty - 4.5);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ── "1547 ⇄ Today" Wallyford Comparison Overlay (renders over ANY step via browser slider!) ──
  function drawTodayComparisonLayer(ctx, worldToScreen, pxPerMetre, opacity, isDark) {
    if (opacity <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = opacity;

    // 1. Subtle architectural village footprint for modern Wallyford (clean cluster + perimeter)
    const wp = worldToScreen(336601, 671945);
    const rx = 430 * pxPerMetre, ry = 300 * pxPerMetre;
    ctx.fillStyle = isDark ? "rgba(255, 248, 232, 0.18)" : "rgba(255, 250, 238, 0.34)";
    ctx.strokeStyle = isDark ? "rgba(252, 240, 214, 0.80)" : "rgba(44, 36, 28, 0.62)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.ellipse(wp.x, wp.y, rx, ry, -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Fine miniature modern street grid hint inside Wallyford boundary
    ctx.strokeStyle = isDark ? "rgba(252, 244, 224, 0.34)" : "rgba(56, 46, 36, 0.32)";
    ctx.lineWidth = 1.1;
    const streets = [
      [[336310, 671920], [336920, 672020]],
      [[336380, 671780], [336860, 671860]],
      [[336520, 672140], [336560, 671720]],
      [[336720, 672150], [336740, 671740]]
    ];
    for (const [a, b] of streets) {
      const p1 = worldToScreen(a[0], a[1]), p2 = worldToScreen(b[0], b[1]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // 2. East Coast Main Line Railway (classic cartographic double-cased dashed rail!)
    const rail = sampleCatmullRom([[333100, 672110], [334600, 672180], [335900, 672220], [337200, 672360], [339000, 672780]], 6);
    ctx.strokeStyle = "rgba(32, 28, 24, 0.85)";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    rail.forEach((pt, i) => { const sp = worldToScreen(pt[0], pt[1]); i === 0 ? ctx.moveTo(sp.x, sp.y) : ctx.lineTo(sp.x, sp.y); });
    ctx.stroke();
    ctx.strokeStyle = "#fdf8ec";
    ctx.lineWidth = 2.0;
    ctx.setLineDash([7, 7]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Modern A1 Trunk Road (warm amber cased carriageway)
    const a1 = sampleCatmullRom([[333300, 670660], [334800, 670850], [336100, 671100], [337300, 671450], [339000, 672000]], 6);
    ctx.strokeStyle = "rgba(68, 42, 16, 0.72)";
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    a1.forEach((pt, i) => { const sp = worldToScreen(pt[0], pt[1]); i === 0 ? ctx.moveTo(sp.x, sp.y) : ctx.lineTo(sp.x, sp.y); });
    ctx.stroke();
    ctx.strokeStyle = "#f2b24c";
    ctx.lineWidth = 3.0;
    ctx.stroke();

    // 4. Salter's Road Battle Memorial monument marker
    const mp = worldToScreen(336350, 671590);
    ctx.fillStyle = "#fdf6e6";
    ctx.strokeStyle = "#241c15";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(mp.x, mp.y, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8f2921";
    ctx.beginPath();
    ctx.arc(mp.x, mp.y, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // 5. Crisp inline map callouts when overlay is active outside Step 11
    const drawChip = (e, n, text) => {
      const p = worldToScreen(e, n);
      ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const w = ctx.measureText(text).width + 12;
      ctx.fillStyle = "rgba(28, 34, 46, 0.86)";
      ctx.beginPath();
      ctx.roundRect(p.x - w / 2, p.y - 10, w, 19, 3);
      ctx.fill();
      ctx.strokeStyle = "rgba(246, 232, 200, 0.65)";
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.fillStyle = "#fcf5e6";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, p.x, p.y);
    };
    drawChip(336601, 672040, "Wallyford today");
    drawChip(336350, 671640, "Salter’s Road memorial");
    drawChip(335450, 672265, "East Coast railway");
    drawChip(336100, 671035, "A1 road");

    ctx.restore();
  }

  // Ornate antique 16th-century double neatline frame, decorative title cartouche, 16-point compass rose & dynamic scale bar
  function drawMapFurniture(ctx, canvasW, canvasH, pxPerMetre, isDark, showCartouche) {
    const ink = isDark ? "rgba(244, 234, 214, 0.88)" : "rgba(42, 32, 22, 0.86)";
    const inkSoft = isDark ? "rgba(244, 234, 214, 0.34)" : "rgba(56, 42, 28, 0.34)";
    const pillBg = isDark ? "rgba(16, 24, 42, 0.72)" : "rgba(251, 246, 236, 0.88)";

    // 1. Classic 16th-century cartographic double neatline border with alternating degree ticks
    ctx.save();
    const m = 6;
    ctx.strokeStyle = inkSoft;
    ctx.lineWidth = 1.0;
    ctx.strokeRect(m, m, canvasW - m * 2, canvasH - m * 2);
    ctx.strokeRect(m + 4, m + 4, canvasW - (m + 4) * 2, canvasH - (m + 4) * 2);
    const tick = 56;
    ctx.fillStyle = isDark ? "rgba(244, 234, 214, 0.16)" : "rgba(56, 42, 28, 0.22)";
    for (let x = m + 4; x < canvasW - m - 4; x += tick * 2) {
      const w = Math.min(tick, canvasW - m - 4 - x);
      ctx.fillRect(x, m, w, 4);
      ctx.fillRect(x, canvasH - m - 4, w, 4);
    }
    for (let y = m + 4; y < canvasH - m - 4; y += tick * 2) {
      const h = Math.min(tick, canvasH - m - 4 - y);
      ctx.fillRect(m, y, 4, h);
      ctx.fillRect(canvasW - m - 4, y, 4, h);
    }
    ctx.restore();

    // 2. Engraved Tudor Title Cartouche on wide overview steps (Steps 1–3)
    if (showCartouche && canvasW >= 540) {
      ctx.save();
      const cw = 264, ch = 64;
      const cx = 84, cy = 17;
      ctx.fillStyle = "rgba(251, 245, 232, 0.90)";
      ctx.strokeStyle = "rgba(60, 44, 28, 0.74)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 3);
      ctx.fill();
      ctx.stroke();

      // Inner Tudor crimson hairline + corner lozenges
      ctx.strokeStyle = "rgba(143, 41, 33, 0.48)";
      ctx.lineWidth = 0.85;
      ctx.strokeRect(cx + 4, cy + 4, cw - 8, ch - 8);
      ctx.fillStyle = "#8f2921";
      for (const [ox, oy] of [[cx + 4, cy + 4], [cx + cw - 4, cy + 4], [cx + 4, cy + ch - 4], [cx + cw - 4, cy + ch - 4]]) {
        ctx.beginPath();
        ctx.moveTo(ox, oy - 3); ctx.lineTo(ox + 3, oy); ctx.lineTo(ox, oy + 3); ctx.lineTo(ox - 3, oy);
        ctx.closePath();
        ctx.fill();
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '700 13px Georgia, "Palatino Linotype", serif';
      ctx.fillStyle = "#221a13";
      ctx.fillText("THE BATTLE OF PINKIE CLEUGH", cx + cw / 2, cy + 24);

      ctx.strokeStyle = "rgba(143, 41, 33, 0.48)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(cx + 38, cy + 36); ctx.lineTo(cx + cw - 38, cy + 36);
      ctx.stroke();

      ctx.font = 'italic 600 10.5px Georgia, serif';
      ctx.fillStyle = "#5a4b3c";
      ctx.fillText("Saturday, 10 September 1547  ·  East Lothian", cx + cw / 2, cy + 48);
      ctx.restore();
    }

    // 3. Ornate 16-Point Mariner's Compass Rose (top-left)
    const cx = 42, cy = 44, R = 21;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = pillBg;
    ctx.beginPath();
    ctx.arc(0, 0, R + 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = inkSoft;
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, R + 4, 0, Math.PI * 2);
    ctx.strokeStyle = isDark ? "rgba(244, 234, 214, 0.22)" : "rgba(56, 42, 28, 0.24)";
    ctx.lineWidth = 0.65;
    ctx.stroke();

    ctx.fillStyle = inkSoft;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4 + Math.PI / 8);
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.56); ctx.lineTo(1.7, 0); ctx.lineTo(0, R * 0.56); ctx.lineTo(-1.7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.74); ctx.lineTo(2.9, 0); ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.74); ctx.lineTo(-2.9, 0); ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = isDark ? "rgba(244, 234, 214, 0.35)" : "rgba(232, 218, 190, 0.9)";
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      const len = i === 0 ? R : R * 0.84;
      ctx.beginPath();
      ctx.moveTo(0, -len); ctx.lineTo(4.0, 0); ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? (isDark ? "#efc48c" : "#8f2921") : ink;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -len); ctx.lineTo(-4.0, 0); ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = isDark ? "rgba(244, 234, 214, 0.58)" : "#f9f2e4";
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "#c8963e";
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 10px Georgia, serif';
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("N", 0, -R - 2);
    ctx.restore();

    // 4. Dynamic Engraved Scale Bar (bottom-right)
    const candidates = [50, 100, 200, 500, 1000, 2000];
    let metres = 1000;
    for (const cm of candidates) {
      const px = cm * pxPerMetre;
      if (px >= 54 && px <= 136) { metres = cm; break; }
      if (px > 136) { metres = candidates[0]; break; }
      metres = cm;
    }
    const barW = Math.round(metres * pxPerMetre);
    const label = metres >= 1000 ? `${metres / 1000} km` : `${metres} m`;
    const bx = canvasW - barW - 24;
    const by = canvasH - 22;

    ctx.save();
    ctx.fillStyle = pillBg;
    ctx.beginPath();
    ctx.roundRect(bx - 10, by - 20, barW + 22, 28, 3);
    ctx.fill();
    ctx.strokeStyle = inkSoft;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    const segs = 4;
    const sw = barW / segs;
    for (let i = 0; i < segs; i++) {
      ctx.fillStyle = i % 2 === 0 ? ink : "transparent";
      ctx.fillRect(bx + i * sw, by - 4.5, sw, 4.5);
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by - 4.5, barW, 4.5);

    ctx.font = '600 10px Georgia, serif';
    ctx.fillStyle = ink;
    ctx.textBaseline = "bottom";
    ctx.textAlign = "left";
    ctx.fillText("0", bx - 1, by - 6.5);
    ctx.textAlign = "right";
    ctx.fillText(label, bx + barW + 2, by - 6.5);
    ctx.restore();
  }

  return {
    WORLD,
    mulberry32,
    sampleCatmullRom,
    coastNorthAt,
    approxElevation,
    buildBaseMap,
    drawElevationContours,
    drawCloseUpTerrainDetail,
    drawTodayComparisonLayer,
    drawMapFurniture
  };
})();
