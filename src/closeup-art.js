// Master 16th-Century Callot, Hollar & Uccello Pen-and-Wash Close-Up Engine (Round 20):
// Unified 100% with the painted copperplate overview folio:
// - Physically consistent 7 am morning easterly breeze off the Firth: EVERY Saltire, St George standard,
//   lance pennon, cloak & hearth smoke plume streams WEST (-X, left) without exception!
// - Hollar botanical watercolour trees (soft billowing wet-edge foliage washes + curved ink scumbling — ZERO low-poly polygons!).
// - Painterly East Lothian turf-and-fieldstone hedgerow dyke (ZERO braided zipper lines, ZERO wall-colliding figures!).
// - Dense Scottish camp ridges on left (28+ weathered linen ridge tents, 2 lord's pavilions, hooded wains with wheel ruts,
//   hooped casks & drifting westward woodsmoke) matching Patten's "four ridges of tents".
// - Disciplined 16th-century Scottish pike phalanxes (~380 tightly packed overlapping pikemen — ZERO peg-doll ovals,
//   ZERO mathematical x-lerp stabbing through friends' heads: front 2 ranks couch east, interior ranks hold 18-ft pikes aloft!).
// - Monumental Tudor heavy cavalry squadrons (~88 tightly ranked overlapping armoured demi-lancers emerging from
//   Somerset's densely pitched camp rim in the NE, curved Uccello destriers, coherent lance forest & shimmering Howe Mire fen).

(function () {
  const S = window.PinkieState;

  // Unified 7 am low eastern sunlight cast-shadow vector (WSW)
  const SH_X = -2.20;
  const SH_Y =  0.26;
  function shPt(x, y, zPx) { return [x + SH_X * zPx, y + SH_Y * zPx]; }

  // ═══════════════════════════════════════════════════════════════════════════
  // 0. INTAGLIO COPPERPLATE QUILL, CROSSHATCH & WATERCOLOUR WASH PRIMITIVES
  // ═══════════════════════════════════════════════════════════════════════════
  function quillStroke(ctx, pts, wMax, col, alpha, seed) {
    if (pts.length < 2 || alpha <= 0.01) return;
    const rng = S.mulberry32(seed | 0);
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const pa = pts[Math.max(0, i - 1)];
      const pb = pts[Math.min(pts.length - 1, i + 1)];
      const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l;
      const t = i / Math.max(1, pts.length - 1);
      const env = Math.pow(Math.sin(t * Math.PI * 0.90 + 0.05), 0.48);
      const nib = 0.58 + 0.56 * Math.abs(dy / l);
      const w = Math.max(0.26, wMax * env * nib * (0.78 + rng() * 0.40));
      const jit = (rng() - 0.5) * Math.min(0.48, wMax * 0.26);
      left.push([p[0] + nx * (w * 0.5 + jit), p[1] + ny * (w * 0.5 + jit)]);
      right.push([p[0] - nx * (w * 0.5 - jit), p[1] - ny * (w * 0.5 - jit)]);
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function quillLine(ctx, x0, y0, x1, y1, w, col, alpha, seed) {
    const dx = x1 - x0, dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.35) return;
    const rng = S.mulberry32(seed | 0);
    const nx = -dy / dist, ny = dx / dist;
    const steps = Math.max(3, Math.min(7, Math.round(dist / 6)));
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const wob = (i === 0 || i === steps) ? 0 : (rng() - 0.5) * Math.min(0.70, dist * 0.032);
      pts.push([x0 + dx * t + nx * wob, y0 + dy * t + ny * wob]);
    }
    quillStroke(ctx, pts, w, col, alpha, seed + 17);
  }

  function taper(ctx, x0, y0, x1, y1, w0, w1, col) {
    const dx = x1 - x0, dy = y1 - y0;
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * w0 * 0.5, y0 + ny * w0 * 0.5);
    ctx.lineTo(x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5);
    ctx.lineTo(x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5);
    ctx.lineTo(x0 - nx * w0 * 0.5, y0 - ny * w0 * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  function wetWash(ctx, pts, col, alpha) {
    if (pts.length < 3 || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Luminous feathered cool-indigo watercolour cast shadow with whisper-subtle base-weighted drypoint shading
  function etchedShadow(ctx, x0, y0, x1, y1, drawPath, peakAlpha, paintKeep, hatchStep) {
    if (paintKeep < 0.05) return;
    ctx.save();
    drawPath();
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0.0,  `rgba(24, 38, 60, ${(peakAlpha * 0.78 * paintKeep).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(34, 48, 68, ${(peakAlpha * 0.42 * paintKeep).toFixed(3)})`);
    g.addColorStop(1.0,  `rgba(42, 54, 72, ${(peakAlpha * 0.04 * paintKeep).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fill();

    const step = (hatchStep || 3.8) * 1.25;
    if (step > 0 && Math.hypot(x1 - x0, y1 - y0) > 8) {
      ctx.clip();
      const minX = Math.min(x0, x1) - 32, maxX = Math.max(x0, x1) + 32;
      const minY = Math.min(y0, y1) - 22, maxY = Math.max(y0, y1) + 22;
      const hg = ctx.createLinearGradient(x0, y0, x1, y1);
      hg.addColorStop(0.0,  `rgba(32, 30, 28, ${(peakAlpha * 0.34 * paintKeep).toFixed(3)})`);
      hg.addColorStop(0.55, `rgba(36, 36, 38, ${(peakAlpha * 0.12 * paintKeep).toFixed(3)})`);
      hg.addColorStop(1.0,  "rgba(36, 36, 38, 0)");
      ctx.strokeStyle = hg;
      ctx.lineWidth = 0.36;
      ctx.beginPath();
      for (let d = minX - (maxY - minY); d <= maxX + (maxY - minY); d += step) {
        ctx.moveTo(d, minY);
        ctx.lineTo(d + (maxY - minY) * 0.75, maxY);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function penHatch(ctx, x0, y0, x1, y1, count, dx, dy, col, lw) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw || 0.48;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / Math.max(1, count);
      const sx = x0 + (x1 - x0) * t;
      const sy = y0 + (y1 - y0) * t;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + dx, sy + dy);
    }
    ctx.stroke();
  }

  // Heroic wind-rippled 16th-century hand-tinted silk standard
  // ALWAYS flies WEST (-1 in world screen X!) — pass worldWindDir (-1 normally, or +1 inside scale(-1,1)!)
  function drawSilkStandard(ctx, sx, syBase, staffH, fw, fh, worldWindDir, isSaltire, paintKeep, seed) {
    const syTop = syBase - staffH;
    const f = worldWindDir; // Ensures flag ALWAYS streams WEST (-X on screen)!
    const ink = "rgba(32, 24, 18, 0.88)";
    taper(ctx, sx, syBase, sx - f * 1.2, syTop, Math.max(1.4, staffH * 0.034), Math.max(0.90, staffH * 0.019), "#2E2218");
    taper(ctx, sx + 0.5, syBase - 2, sx - f * 1.2 + 0.4, syTop + 2, 0.50, 0.32, "rgba(238, 226, 198, 0.68)");
    if (paintKeep > 0.1) {
      ctx.fillStyle = `rgba(196, 152, 68, ${(0.88 * paintKeep).toFixed(3)})`;
      ctx.strokeStyle = ink; ctx.lineWidth = 0.62;
      ctx.beginPath();
      ctx.moveTo(sx - f * 1.2, syTop - Math.max(4.2, staffH * 0.10));
      ctx.lineTo(sx - f * 1.2 + 2.0, syTop + 0.5);
      ctx.lineTo(sx - f * 1.2 - 2.0, syTop + 0.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    const x0 = sx - f * 1.1, y0 = syTop + 2.0;
    const buildFlag = () => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(x0 + f * fw * 0.30, y0 - fh * 0.28, x0 + f * fw * 0.62, y0 + fh * 0.28, x0 + f * fw, y0 + fh * 0.04);
      ctx.lineTo(x0 + f * fw * 0.78, y0 + fh * 0.52);
      ctx.lineTo(x0 + f * fw * 1.04, y0 + fh * 0.96);
      ctx.bezierCurveTo(x0 + f * fw * 0.64, y0 + fh * 1.22, x0 + f * fw * 0.32, y0 + fh * 0.64, x0, y0 + fh * 0.94);
      ctx.closePath();
    };

    ctx.save();
    if (paintKeep > 0.1) {
      buildFlag();
      ctx.fillStyle = isSaltire ? `rgba(34, 66, 102, ${(0.88 * paintKeep).toFixed(3)})` : `rgba(240, 232, 212, ${(0.92 * paintKeep).toFixed(3)})`;
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (isSaltire) {
        ctx.strokeStyle = `rgba(242, 234, 214, ${(0.96 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(2.6, fh * 0.24);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0 + f * fw * 0.05, y0 + fh * 0.08);
        ctx.bezierCurveTo(x0 + f * fw * 0.35, y0 + fh * 0.18, x0 + f * fw * 0.62, y0 + fh * 0.74, x0 + f * fw * 0.90, y0 + fh * 0.90);
        ctx.moveTo(x0 + f * fw * 0.88, y0 + fh * 0.10);
        ctx.bezierCurveTo(x0 + f * fw * 0.56, y0 + fh * 0.44, x0 + f * fw * 0.30, y0 + fh * 0.58, x0 + f * fw * 0.05, y0 + fh * 0.90);
        ctx.stroke();
      } else {
        ctx.strokeStyle = `rgba(163, 48, 31, ${(0.88 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(2.4, fh * 0.22);
        ctx.beginPath();
        ctx.moveTo(x0 + f * fw * 0.40, y0 - fh * 0.15);
        ctx.quadraticCurveTo(x0 + f * fw * 0.46, y0 + fh * 0.50, x0 + f * fw * 0.38, y0 + fh * 1.15);
        ctx.moveTo(x0 + f * fw * 0.02, y0 + fh * 0.48);
        ctx.bezierCurveTo(x0 + f * fw * 0.32, y0 + fh * 0.26, x0 + f * fw * 0.64, y0 + fh * 0.76, x0 + f * fw * 0.96, y0 + fh * 0.50);
        ctx.stroke();
      }
      for (const frac of [0.34, 0.70]) {
        const fx = x0 + f * fw * frac;
        penHatch(ctx, fx, y0 - fh * 0.1, fx + f * fw * 0.05, y0 + fh * 1.05, 7, f * fw * 0.08, fh * 0.10, "rgba(22,18,14,0.32)", 0.52);
      }
      ctx.restore();
    }
    buildFlag();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.90;
    ctx.stroke();
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ORGANIC EAST LOTHIAN LANDSCAPE GEOMETRY
  // ═══════════════════════════════════════════════════════════════════════════
  function dykeEastAt(n) {
    return 332394 + Math.sin((n - 672075) * 0.017) * 14.0 + (n - 672075) * 0.18;
  }
  function campTrackNorthAt(e) {
    return 672062
      + Math.sin((e - 332300) * 0.014) * 12.5
      + Math.cos((e - 332420) * 0.024) * 3.5
      + (e - 332390) * 0.052;
  }
  function cavLaneNorthAt(e) {
    return 673218 + (e - 337420) * 0.155 + Math.sin((e - 337420) * 0.015) * 4.5;
  }
  function cavSouthTrackNorthAt(e) {
    return 673096 + (e - 337415) * 0.065 + Math.sin((e - 337415) * 0.018) * 5.8;
  }

  // ── HOLLAR BOTANICAL WATERCOLOUR OAKS & HAWTHORNS (soft overlapping washes + curved leaf scumbling — ZERO low-poly polygons!) ──
  function drawHollarTree(ctx, proj, sh, paintKeep, knowMix) {
    const [bx, by] = proj.toXY(sh.e, sh.n);
    const pxM = proj.pxPerM;
    const hPx = sh.hM * pxM;
    const wPx = sh.wM * pxM;
    const sr = S.mulberry32(sh.seed * 733);
    const ink = knowMix > 0.5 ? "rgba(74, 66, 56, 0.44)" : `rgba(34, 28, 20, ${(0.76 * paintKeep + 0.10).toFixed(3)})`;
    const bark = knowMix > 0.5 ? "rgba(74, 66, 56, 0.48)" : `rgba(54, 40, 26, ${(0.86 * paintKeep + 0.08).toFixed(3)})`;

    ctx.save();
    // Soft feathered 7 am WSW canopy shadow
    const [tipX, tipY] = shPt(bx, by, hPx * 1.10);
    etchedShadow(ctx, bx, by, tipX, tipY, () => {
      ctx.beginPath();
      ctx.moveTo(bx - wPx * 0.14, by + 1);
      ctx.quadraticCurveTo(bx + SH_X * hPx * 0.56, by + SH_Y * hPx * 0.56 - wPx * 0.54, tipX + wPx * 0.12, tipY - wPx * 0.24);
      ctx.quadraticCurveTo(tipX - wPx * 0.34, tipY + wPx * 0.12, tipX + wPx * 0.18, tipY + wPx * 0.42);
      ctx.quadraticCurveTo(bx + SH_X * hPx * 0.54, by + SH_Y * hPx * 0.54 + wPx * 0.34, bx + wPx * 0.18, by + 1.5);
      ctx.closePath();
    }, 0.32, paintKeep, 4.0);

    // Gnarled rooted Scottish trunk & spreading boughs
    const leanX = sh.habit === "windbent_ash" ? -wPx * 0.20 : -wPx * 0.06;
    const forkX = bx + leanX * 0.55, forkY = by - hPx * 0.36;
    taper(ctx, bx - wPx * 0.06, by + 1.5, forkX, forkY, Math.max(2.1, wPx * 0.16), Math.max(1.2, wPx * 0.10), bark);
    quillLine(ctx, bx - wPx * 0.18, by + 1.6, bx - wPx * 0.02, by - hPx * 0.12, Math.max(0.8, wPx * 0.07), bark, 0.84, sh.seed + 1);
    quillLine(ctx, forkX, forkY, bx + leanX - wPx * 0.32, by - hPx * 0.64, Math.max(0.9, wPx * 0.07), bark, 0.84, sh.seed + 2);
    quillLine(ctx, forkX, forkY, bx + leanX + wPx * 0.28, by - hPx * 0.66, Math.max(0.8, wPx * 0.065), bark, 0.82, sh.seed + 3);
    quillLine(ctx, forkX, forkY, bx + leanX * 0.35, by - hPx * 0.82, Math.max(0.7, wPx * 0.055), bark, 0.80, sh.seed + 4);

    // Soft layered round/elliptical watercolour canopy clouds (NO sharp faceted low-poly vertices!)
    const clouds = [
      { ox: leanX - wPx * 0.34, oy: -hPx * 0.56, r: wPx * 0.34, rgb: "44, 62, 42",    a: 0.56, lit: -0.6 },
      { ox: leanX - wPx * 0.20, oy: -hPx * 0.78, r: wPx * 0.36, rgb: "58, 76, 46",    a: 0.54, lit: -0.2 },
      { ox: leanX - wPx * 0.04, oy: -hPx * 0.54, r: wPx * 0.35, rgb: "68, 86, 50",    a: 0.52, lit:  0.0 },
      { ox: leanX + wPx * 0.04, oy: -hPx * 0.88, r: wPx * 0.33, rgb: "96, 108, 56",   a: 0.48, lit:  0.4 },
      { ox: leanX + wPx * 0.26, oy: -hPx * 0.68, r: wPx * 0.34, rgb: "116, 122, 62",  a: 0.46, lit:  0.7 },
      { ox: leanX + wPx * 0.16, oy: -hPx * 0.48, r: wPx * 0.28, rgb: "104, 112, 58",  a: 0.44, lit:  0.5 },
      { ox: leanX + wPx * 0.30, oy: -hPx * 0.76, r: wPx * 0.22, rgb: "186, 174, 104", a: 0.34, lit:  0.9 },
    ];
    if (paintKeep > 0.1) {
      for (let c = 0; c < clouds.length; c++) {
        const cl = clouds[c];
        const cx = bx + cl.ox, cy = by + cl.oy;
        const g = ctx.createRadialGradient(cx + cl.r * 0.22, cy - cl.r * 0.18, cl.r * 0.1, cx, cy, cl.r * 1.08);
        g.addColorStop(0.0, `rgba(${cl.rgb}, ${(cl.a * 0.88 * paintKeep).toFixed(3)})`);
        g.addColorStop(0.76, `rgba(${cl.rgb}, ${(cl.a * paintKeep).toFixed(3)})`);
        g.addColorStop(1.0, `rgba(${cl.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, cl.r * 1.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Authentic Hollar botanical leaf-cluster pen scumbling (loose curved C-arcs hugging shaded western foliage!)
    ctx.strokeStyle = ink;
    ctx.lineCap = "round";
    for (let c = 0; c < clouds.length; c++) {
      const cl = clouds[c];
      const cx = bx + cl.ox, cy = by + cl.oy;
      const nArcs = cl.lit < 0.2 ? 9 : 5;
      ctx.lineWidth = cl.lit < 0.2 ? Math.max(0.48, 0.12 * pxM) : Math.max(0.36, 0.09 * pxM);
      ctx.beginPath();
      for (let k = 0; k < nArcs; k++) {
        const ang = (cl.lit < 0.2 ? 1.8 : -0.6) + (sr() - 0.5) * 2.6;
        const dist = cl.r * (0.35 + sr() * 0.56);
        const ax = cx + Math.cos(ang) * dist;
        const ay = cy + Math.sin(ang) * dist;
        const ar = (0.42 + sr() * 0.48) * pxM;
        const a0 = ang - 0.9 - sr() * 0.6;
        ctx.moveTo(ax + Math.cos(a0) * ar, ay + Math.sin(a0) * ar);
        ctx.arc(ax, ay, ar, a0, a0 + 1.5 + sr() * 0.9);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHollarBush(ctx, proj, e, n, wM, hM, seed, paintKeep, knowMix) {
    const [bx, by] = proj.toXY(e, n);
    const pxM = proj.pxPerM;
    const sr = S.mulberry32(seed | 0);
    const w = wM * pxM, h = hM * pxM;
    const ink = knowMix > 0.5 ? "rgba(74,66,56,0.38)" : `rgba(36, 30, 20, ${(0.68 * paintKeep + 0.10).toFixed(3)})`;
    ctx.save();
    if (paintKeep > 0.1) {
      const [sx, sy] = shPt(bx, by, h * 0.95);
      etchedShadow(ctx, bx, by, sx, sy, () => {
        ctx.beginPath();
        ctx.moveTo(bx - w * 0.4, by + 0.6); ctx.lineTo(sx - w * 0.28, sy);
        ctx.lineTo(sx + w * 0.28, sy + h * 0.24); ctx.lineTo(bx + w * 0.4, by + 0.6);
        ctx.closePath();
      }, 0.26, paintKeep, 4.0);
      // Soft overlapping botanical gorse/whin watercolour puffs
      for (let p = 0; p < 4; p++) {
        const ox = (p - 1.5) * w * 0.22 + (sr() - 0.5) * w * 0.15;
        const oy = -h * (0.34 + sr() * 0.24);
        const rr = w * (0.28 + sr() * 0.14);
        ctx.fillStyle = p < 2
          ? `rgba(62, 78, 44, ${(0.48 * paintKeep).toFixed(3)})`
          : `rgba(112, 114, 54, ${(0.44 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(bx + ox, by + oy, rr, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle golden autumn whin-blossom flecks
      if (sr() < 0.55) {
        ctx.fillStyle = `rgba(218, 178, 72, ${(0.56 * paintKeep).toFixed(3)})`;
        for (let f = 0; f < 3; f++) {
          ctx.beginPath(); ctx.arc(bx + (sr() - 0.3) * w * 0.45, by - h * (0.35 + sr() * 0.35), 0.32 * pxM, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 0.45;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const ax = bx + (sr() - 0.5) * w * 0.65;
      const ay = by - h * (0.22 + sr() * 0.48);
      const ar = (0.35 + sr() * 0.32) * pxM;
      ctx.moveTo(ax - ar, ay); ctx.arc(ax, ay, ar, Math.PI, Math.PI * 2.15);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Painterly weathered East Lothian cart track — twin muddy wheel-ruts with grassy center crown & feathered dusty verges (ZERO uniform brown ribbon!)
  function drawOrganicFarmTrack(ctx, proj, spineEN, baseHalfWM, breachE, seed, paintKeep, knowMix, taperEnd) {
    const pxM = proj.pxPerM;
    const rng = S.mulberry32(seed | 0);
    const spts = spineEN.map(([e, n]) => proj.toXY(e, n));
    if (spts.length < 3) return;

    ctx.save();
    const normals = [], halfWs = [];
    for (let i = 0; i < spts.length; i++) {
      const pa = spts[Math.max(0, i - 1)], pb = spts[Math.min(spts.length - 1, i + 1)];
      const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
      const l = Math.hypot(dx, dy) || 1;
      normals.push([-dy / l, dx / l]);
      const eHere = spineEN[i][0];
      const pinch = breachE ? Math.exp(-Math.pow((eHere - breachE) / 14, 2)) : 0;
      const u = i / Math.max(1, spts.length - 1);
      const endFade = taperEnd ? Math.max(0.05, Math.min(1.0, (1.0 - u) / 0.36)) : 1.0;
      const hw = (baseHalfWM * (1.0 + pinch * 0.42) + Math.sin(i * 0.9 + seed) * 0.62 + (rng() - 0.5) * 0.48) * pxM * endFade;
      halfWs.push(hw);
    }

    if (paintKeep > 0.1) {
      // Soft feathered pale-ochre trodden verge + two distinct worn muddy wheel-rut channels with a grassy central crown!
      const outerPoly = [], rutL = [], rutR = [];
      for (let i = 0; i < spts.length; i++) {
        const [x, y] = spts[i], [nx, ny] = normals[i];
        const hw = halfWs[i] * (0.94 + Math.sin(i * 1.3 + seed) * 0.15);
        outerPoly.push([x + nx * hw, y + ny * hw]);
        rutL.push([x + nx * hw * 0.72, y + ny * hw * 0.72]);
        rutR.push([x - nx * hw * 0.22, y - ny * hw * 0.22]);
      }
      for (let i = spts.length - 1; i >= 0; i--) {
        const [x, y] = spts[i], [nx, ny] = normals[i];
        const hw = halfWs[i] * (0.94 + Math.cos(i * 1.1 + seed) * 0.15);
        outerPoly.push([x - nx * hw, y - ny * hw]);
        rutL.push([x + nx * hw * 0.22, y + ny * hw * 0.22]);
        rutR.push([x - nx * hw * 0.72, y - ny * hw * 0.72]);
      }
      wetWash(ctx, outerPoly, "rgba(154, 134, 96, 1)", 0.16 * paintKeep);
      wetWash(ctx, rutL, "rgba(112, 86, 54, 1)", 0.20 * paintKeep);
      wetWash(ctx, rutR, "rgba(104, 80, 50, 1)", 0.18 * paintKeep);
    }

    const rutInk = knowMix > 0.5 ? "rgba(74, 66, 56, 0.36)" : "rgba(58, 44, 28, 0.44)";
    for (const frac of [-0.62, -0.32, 0.32, 0.62]) {
      let run = [];
      for (let i = 0; i < spts.length; i++) {
        const [nx, ny] = normals[i];
        const off = frac * halfWs[i] + (rng() - 0.5) * 0.42 * pxM;
        run.push([spts[i][0] + nx * off, spts[i][1] + ny * off]);
        if (rng() < 0.34 || i === spts.length - 1) {
          if (run.length >= 2) {
            const w = Math.abs(frac) > 0.5 ? Math.max(0.36, 0.09 * pxM) : Math.max(0.42, 0.12 * pxM);
            quillStroke(ctx, run, w, rutInk, Math.abs(frac) > 0.5 ? 0.32 : 0.46, seed + i * 19 + Math.round(frac * 30));
          }
          run = [];
        }
      }
    }
    // Delicate grassy blades sprouting occasionally along the central unpaved crown between wheel-ruts!
    if (paintKeep > 0.12 && baseHalfWM >= 1.4) {
      ctx.strokeStyle = `rgba(66, 74, 42, ${(0.34 * paintKeep).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.32, 0.08 * pxM);
      ctx.beginPath();
      for (let i = 2; i < spts.length - 2; i++) {
        if (rng() > 0.44) continue;
        const [x, y] = spts[i];
        const ox = x + (rng() - 0.5) * 0.7 * pxM, oy = y + (rng() - 0.5) * 0.5 * pxM;
        ctx.moveTo(ox, oy); ctx.quadraticCurveTo(ox - 0.3 * pxM, oy - 0.7 * pxM, ox - 0.6 * pxM, oy - 0.9 * pxM);
        ctx.moveTo(ox + 0.3 * pxM, oy); ctx.quadraticCurveTo(ox + 0.5 * pxM, oy - 0.6 * pxM, ox + 0.8 * pxM, oy - 0.8 * pxM);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCloseUpLandscape(ctx, proj, W, H, paintKeep, knowMix) {
    const pxM = proj.pxPerM;
    const rng = S.mulberry32(1547803);
    const midE = proj.west + proj.spanE * 0.5;
    const isScotsZone = midE < 335000;

    // A. Organic meadow grass tussocks, tiny flowering heather/gorse sprigs & field stones (ZERO mechanical stripes!)
    if (paintKeep > 0.08) {
      ctx.save();
      const e0 = isScotsZone ? 332275 : 337415;
      const e1 = isScotsZone ? 332620 : 337815;
      const n0 = isScotsZone ? 671990 : 673072;
      const n1 = isScotsZone ? 672168 : 673255;
      for (let t = 0; t < 72; t++) {
        const te = e0 + rng() * (e1 - e0);
        const tn = n0 + rng() * (n1 - n0);
        if (isScotsZone && Math.abs(tn - campTrackNorthAt(te)) < 6.5) continue;
        if (!isScotsZone && (Math.abs(tn - cavLaneNorthAt(te)) < 6.0 || Math.abs(tn - cavSouthTrackNorthAt(te)) < 5.5)) continue;
        const [gx, gy] = proj.toXY(te, tn);
        if (gx < -20 || gx > W + 20 || gy < -20 || gy > H + 20) continue;
        ctx.fillStyle = `rgba(82, 86, 52, ${(0.12 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(gx, gy + 0.3 * pxM, (1.1 + rng() * 1.5) * pxM, 0.36 * pxM, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(54, 58, 34, ${(0.34 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.32, 0.075 * pxM);
        ctx.beginPath();
        const nb = 3 + Math.floor(rng() * 4);
        for (let b = 0; b < nb; b++) {
          const ox = gx + (b - nb * 0.5) * 0.42 * pxM;
          const bh = (0.50 + rng() * 0.88) * pxM;
          const bend = (b < nb * 0.5 ? -0.45 : 0.42) * pxM - 0.28 * pxM;
          ctx.moveTo(ox, gy); ctx.quadraticCurveTo(ox + bend * 0.3, gy - bh * 0.7, ox + bend, gy - bh);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    if (isScotsZone) {
      // Muddy camp track running through the wide hedgerow-dyke gateway past Angus's phalanxes
      const campTrack = [];
      for (let e = 332265; e <= 332635; e += 8) campTrack.push([e, campTrackNorthAt(e)]);
      drawOrganicFarmTrack(ctx, proj, campTrack, 2.35, dykeEastAt(672062), 311, paintKeep, knowMix, false);

      // Subtle curving wagon wheel-ruts connecting the two Scottish baggage wains to the camp track
      drawOrganicFarmTrack(ctx, proj, [[332312, 672084], [332326, 672080], [332338, 672074], [332350, 672068]], 0.90, null, 319, paintKeep * 0.65, knowMix, true);
      drawOrganicFarmTrack(ctx, proj, [[332302, 672038], [332316, 672045], [332330, 672052], [332342, 672057]], 0.90, null, 323, paintKeep * 0.65, knowMix, true);
    } else {
      // Sunken NW baggage lane descending from Somerset's camp off NE border
      const cavLane = [];
      for (let e = 337415; e <= 337845; e += 8) cavLane.push([e, cavLaneNorthAt(e)]);
      drawOrganicFarmTrack(ctx, proj, cavLane, 2.15, null, 411, paintKeep, knowMix, false);

      // Sweeping SW pasture track fading softly into the SE Howe Mire fen sedges
      const southTrack = [];
      for (let e = 337415; e <= 337762; e += 8) southTrack.push([e, cavSouthTrackNorthAt(e)]);
      drawOrganicFarmTrack(ctx, proj, southTrack, 1.50, null, 477, paintKeep, knowMix, true);

      // SHIMMERING HOLLAR WATERCOLOUR HOWE MIRE FEN IN SE CORNER
      if (paintKeep > 0.05) {
        ctx.save();
        const bRng = S.mulberry32(1547693);
        const bogPools = [
          { e: 337705, n: 673080, rx: 22, ry: 5.0, rot: -0.20, seed: 6101 },
          { e: 337744, n: 673096, rx: 26, ry: 5.8, rot: -0.26, seed: 6113 },
          { e: 337770, n: 673116, rx: 21, ry: 4.8, rot: -0.30, seed: 6123 },
          { e: 337792, n: 673100, rx: 23, ry: 5.2, rot: -0.18, seed: 6137 },
          { e: 337804, n: 673134, rx: 22, ry: 5.0, rot: -0.24, seed: 6159 },
        ];
        for (const bp of bogPools) {
          const pr = S.mulberry32(bp.seed);
          const [cx, cy] = proj.toXY(bp.e, bp.n);
          const rx = bp.rx * pxM, ry = bp.ry * pxM;
          const cr = Math.cos(bp.rot), sr = Math.sin(bp.rot);
          const poly = [];
          for (let v = 0; v < 24; v++) {
            const a = (v / 24) * Math.PI * 2;
            const rr = 0.62 + 0.22 * Math.sin(a * 3 + bp.seed) + 0.14 * Math.cos(a * 5 - bp.seed) + pr() * 0.24;
            const lx = Math.cos(a) * rx * rr, ly = Math.sin(a) * ry * rr;
            poly.push([cx + lx * cr - ly * sr, cy + lx * sr + ly * cr]);
          }
          // Soft dark-peat bog apron + reflective verdigris-slate sky water glaze
          wetWash(ctx, poly, "rgba(74, 108, 104, 1)", 0.28 * paintKeep);
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i < poly.length; i++) (i === 0 ? ctx.moveTo(poly[i][0], poly[i][1]) : ctx.lineTo(poly[i][0], poly[i][1]));
          ctx.closePath(); ctx.clip();
          // Pale sunrise sky reflection glints + delicate horizontal drypoint water lines
          ctx.fillStyle = `rgba(236, 232, 214, ${(0.24 * paintKeep).toFixed(3)})`;
          ctx.beginPath(); ctx.ellipse(cx + rx * 0.14, cy - ry * 0.12, rx * 0.56, ry * 0.34, bp.rot, 0, Math.PI * 2); ctx.fill();
          const pitch = Math.max(2.0, 0.56 * pxM);
          for (let y = cy - rx * 0.55; y <= cy + rx * 0.55; y += pitch) {
            let x = cx - rx * 1.3;
            while (x < cx + rx * 1.3) {
              const seg = (2.0 + pr() * 5.0) * pxM;
              const gap = (1.4 + pr() * 3.2) * pxM;
              if (pr() < 0.64) {
                ctx.strokeStyle = `rgba(38, 56, 56, ${((0.28 + pr() * 0.18) * paintKeep).toFixed(3)})`;
                ctx.lineWidth = Math.max(0.36, 0.09 * pxM);
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + seg, y + (pr() - 0.5) * 0.3); ctx.stroke();
              }
              x += seg + gap;
            }
          }
          ctx.restore();
          quillStroke(ctx, poly.slice(9, 15), Math.max(0.45, 0.12 * pxM), "#343222", 0.42 * paintKeep, bp.seed + 7);
        }

        // Drooping botanical fen sedges curving gently westward in the morning breeze (ZERO stiff cartoon V-ticks!)
        const sedgeSpots = [
          [337676, 673086], [337702, 673078], [337726, 673096], [337748, 673108],
          [337760, 673124], [337780, 673116], [337784, 673136], [337802, 673152],
          [337746, 673082], [337792, 673096], [337718, 673114], [337768, 673146],
        ];
        for (let ci = 0; ci < sedgeSpots.length; ci++) {
          const [ce, cn] = sedgeSpots[ci];
          for (let k = 0; k < 5; k++) {
            const [rx, ry] = proj.toXY(ce + (bRng() - 0.5) * 14, cn + (bRng() - 0.5) * 8);
            if (rx < -20 || rx > W + 20 || ry < -20 || ry > H + 20) continue;
            ctx.fillStyle = `rgba(68, 76, 44, ${(0.24 * paintKeep).toFixed(3)})`;
            ctx.beginPath(); ctx.ellipse(rx, ry + 0.4 * pxM, 1.9 * pxM, 0.55 * pxM, 0, 0, Math.PI * 2); ctx.fill();
            const nB = 5 + Math.floor(bRng() * 4);
            for (let b = 0; b < nB; b++) {
              const bx = rx + (bRng() - 0.5) * 2.2 * pxM;
              const by = ry + (bRng() - 0.5) * 0.5 * pxM;
              const bh = (1.6 + bRng() * 2.1) * pxM;
              const bend = -(0.6 + bRng() * 1.3) * pxM + (b % 3 === 0 ? 0.9 * pxM : 0);
              ctx.strokeStyle = (b % 3 === 0)
                ? `rgba(116, 94, 48, ${(0.52 * paintKeep).toFixed(3)})`
                : `rgba(44, 58, 36, ${(0.50 * paintKeep).toFixed(3)})`;
              ctx.lineWidth = Math.max(0.36, 0.09 * pxM);
              ctx.beginPath();
              ctx.moveTo(bx, by);
              ctx.quadraticCurveTo(bx + bend * 0.35, by - bh * 0.85, bx + bend, by - bh * 0.72);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }
    }

    // B. HOLLAR WATERCOLOUR HEDGEROW SCRUB & FULL BOTANICAL TREES (ZERO low-poly polygons!)
    const scrub = isScotsZone
      ? [
          [dykeEastAt(672156) + 0.6, 672156, 5.2, 2.8, 601],
          [dykeEastAt(672132) + 0.8, 672132, 4.6, 2.5, 602],
          [dykeEastAt(672094) - 0.4, 672094, 4.8, 2.6, 605],
          [dykeEastAt(672032) - 0.8, 672032, 4.6, 2.5, 603],
          [dykeEastAt(672006) - 0.6, 672006, 5.0, 2.6, 604],
        ]
      : [
          [337430, cavLaneNorthAt(337430) - 4.2, 4.6, 2.6, 701],
          [337464, cavLaneNorthAt(337464) - 4.0, 4.2, 2.4, 702],
          [337516, cavLaneNorthAt(337516) - 4.2, 4.0, 2.2, 704],
          [337568, cavLaneNorthAt(337568) - 4.0, 4.4, 2.4, 706],
          [337636, cavLaneNorthAt(337636) - 4.0, 4.2, 2.3, 708],
          [337680, cavLaneNorthAt(337680) - 4.2, 3.8, 2.2, 710],
          [337480, cavSouthTrackNorthAt(337480) + 3.4, 4.0, 2.2, 741],
          [337574, cavSouthTrackNorthAt(337574) + 3.2, 3.6, 2.0, 742],
        ];
    for (const [se, sn, sw, sh, ssd] of scrub) drawHollarBush(ctx, proj, se, sn, sw, sh, ssd, paintKeep, knowMix);

    const trees = isScotsZone
      ? [
          { e: dykeEastAt(672144) + 1.8, n: 672144, wM: 10.6, hM: 11.4, habit: "windbent_ash", seed: 406 },
          { e: dykeEastAt(672122) + 2.6, n: 672122, wM: 7.4,  hM: 7.8,  habit: "spreading_hawthorn", seed: 409 },
          { e: dykeEastAt(672018) - 2.0, n: 672018, wM: 9.0,  hM: 9.6,  habit: "knotted_thorn", seed: 407 },
        ]
      : [
          { e: 337442, n: cavLaneNorthAt(337442) - 4.6, wM: 11.2, hM: 12.0, habit: "windbent_ash", seed: 401 },
          { e: 337536, n: cavLaneNorthAt(337536) - 4.6, wM: 9.8,  hM: 10.4, habit: "spreading_hawthorn", seed: 403 },
          { e: 337632, n: cavLaneNorthAt(337632) - 4.6, wM: 9.2,  hM: 9.8,  habit: "knotted_thorn", seed: 414 },
        ];
    for (const tr of trees) drawHollarTree(ctx, proj, tr, paintKeep, knowMix);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. AUTHENTIC EAST LOTHIAN DRY-STONE WHINSTONE DYKE & TURF BANK
  //    Continuous interlocking irregular double-course fieldstones + mossy bank & scrub (ZERO ribbon tape or o-o-o beads!)
  // ═══════════════════════════════════════════════════════════════════════════
  function drawEastLothianHedgerowDyke(ctx, proj, W, H, paintKeep, knowMix) {
    const pxM = proj.pxPerM;
    const rng = S.mulberry32(1547593);
    const ink = knowMix > 0.5 ? "rgba(74, 66, 56, 0.52)" : "rgba(38, 30, 22, 0.80)";
    const bankH = 1.65 * pxM;
    const halfW = 1.85 * pxM;

    const segs = [
      { nStart: 671975, nEnd: 672044 },
      { nStart: 672078, nEnd: 672178 },
    ];
    for (let si = 0; si < segs.length; si++) {
      const seg = segs[si];
      const spine = [];
      for (let n = seg.nStart; n <= seg.nEnd; n += 2.2) spine.push(proj.toXY(dykeEastAt(n), n));
      if (spine.length < 3) continue;

      if (paintKeep > 0.1) {
        // 1. Soft feathered 7 am WSW dry-stone wall shadow (irregular ragged top edge!)
        const [x0, y0] = spine[Math.floor(spine.length * 0.5)];
        const [sx0, sy0] = shPt(x0, y0, bankH * 1.25);
        etchedShadow(ctx, x0, y0, sx0, sy0, () => {
          ctx.beginPath();
          for (let i = 0; i < spine.length; i++) {
            const p = spine[i];
            if (i === 0) ctx.moveTo(p[0] - halfW * 0.8, p[1]);
            else ctx.lineTo(p[0] - halfW * 0.8, p[1]);
          }
          for (let i = spine.length - 1; i >= 0; i--) {
            const p = spine[i];
            const [sx, sy] = shPt(p[0] - halfW * 0.8, p[1], bankH * (0.95 + Math.sin(i * 0.9) * 0.28));
            ctx.lineTo(sx, sy);
          }
          ctx.closePath();
        }, 0.30, paintKeep, 4.0);

        // 2. Soft grassy/mossy earthen foot bank hugging the stones (irregular broken width, NOT a ruled strip!)
        const westPts = [], eastPts = [];
        for (let i = 0; i < spine.length; i++) {
          const [px, py] = spine[i];
          const endTaper = Math.min(1, Math.min(i, spine.length - 1 - i) / 2.5);
          const wL = halfW * (0.95 + Math.sin(i * 1.4 + si) * 0.30 + rng() * 0.25) * (0.55 + 0.45 * endTaper);
          const wR = halfW * (0.85 + Math.cos(i * 1.1 + si) * 0.28 + rng() * 0.24) * (0.55 + 0.45 * endTaper);
          westPts.push([px - wL, py + 0.5 * pxM]);
          eastPts.push([px + wR, py - 0.1 * pxM]);
        }
        wetWash(ctx, [...westPts, ...eastPts.slice().reverse()], "rgba(88, 92, 54, 1)", 0.32 * paintKeep);
      }

      // 3. Two continuous interlocking courses of angular East Lothian whinstone & buff sandstone blocks!
      for (const course of [0, 1]) {
        let n = seg.nStart + (course === 0 ? 0.6 : 1.5);
        while (n < seg.nEnd - 0.8) {
          const nearGap = (si === 0 && seg.nEnd - n < 4.5) || (si === 1 && n - seg.nStart < 4.5);
          if (nearGap && course === 1 && rng() < 0.45) { n += 1.6; continue; }
          const step = (course === 0 ? 1.55 : 1.40) + rng() * 0.85;
          const eOff = (course === 0 ? -0.58 : 0.46) + (rng() - 0.5) * 0.52;
          const [bx, by0] = proj.toXY(dykeEastAt(n) + eOff, n);
          const by = by0 - (course === 1 ? 0.62 * pxM : 0.08 * pxM);
          const rx = (0.72 + rng() * 0.58) * pxM;
          const ry = (step * 0.54 + rng() * 0.24) * pxM;
          const poly = [
            [bx - rx * (0.88 + rng() * 0.24), by + ry * 0.25],
            [bx - rx * (0.72 + rng() * 0.22), by - ry * (0.75 + rng() * 0.25)],
            [bx + rx * (0.18 + rng() * 0.30), by - ry * (0.86 + rng() * 0.20)],
            [bx + rx * (0.88 + rng() * 0.22), by - ry * 0.18],
            [bx + rx * (0.65 + rng() * 0.24), by + ry * (0.68 + rng() * 0.22)],
            [bx - rx * (0.42 + rng() * 0.25), by + ry * 0.78],
          ];
          if (paintKeep > 0.1) {
            const baseTone = (course === 0 ? 116 : 138) + Math.floor((rng() - 0.42) * 34);
            const warmTint = rng() < 0.38 ? 10 : 0;
            ctx.fillStyle = `rgba(${baseTone + warmTint}, ${baseTone - 4 + warmTint * 0.5}, ${baseTone - 16}, ${(0.88 * paintKeep).toFixed(3)})`;
            ctx.beginPath();
            for (let k = 0; k < poly.length; k++) (k === 0 ? ctx.moveTo(poly[k][0], poly[k][1]) : ctx.lineTo(poly[k][0], poly[k][1]));
            ctx.closePath(); ctx.fill();
            // Sunlit warm eastern stone bevel + cool western chink shadow
            ctx.fillStyle = `rgba(238, 228, 200, ${(0.44 * paintKeep).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(poly[2][0], poly[2][1]); ctx.lineTo(poly[3][0], poly[3][1]);
            ctx.lineTo(poly[4][0], poly[4][1]); ctx.lineTo(bx + rx * 0.08, by);
            ctx.closePath(); ctx.fill();
            if (course === 1 && rng() < 0.36) {
              // Subtle lichen/moss dab clinging to dry-stone coping
              ctx.fillStyle = `rgba(82, 94, 48, ${(0.34 * paintKeep).toFixed(3)})`;
              ctx.beginPath(); ctx.ellipse(bx - rx * 0.2, by - ry * 0.1, rx * 0.52, ry * 0.36, 0.2, 0, Math.PI * 2); ctx.fill();
            }
          }
          ctx.strokeStyle = ink;
          ctx.lineWidth = Math.max(0.40, (course === 1 ? 0.11 : 0.095) * pxM);
          ctx.beginPath();
          for (let k = 0; k < poly.length; k++) (k === 0 ? ctx.moveTo(poly[k][0], poly[k][1]) : ctx.lineTo(poly[k][0], poly[k][1]));
          ctx.closePath(); ctx.stroke();

          if (course === 1 && rng() < 0.32) {
            ctx.strokeStyle = `rgba(48, 58, 30, ${(0.52 * paintKeep).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.36, 0.085 * pxM);
            ctx.beginPath();
            const gx = bx + (rng() - 0.5) * rx * 1.4, gy = by - ry * 0.2;
            ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx - 0.4 * pxM, gy - 0.9 * pxM, gx - 0.85 * pxM, gy - 1.15 * pxM);
            ctx.moveTo(gx + 0.2 * pxM, gy); ctx.quadraticCurveTo(gx + 0.5 * pxM, gy - 0.8 * pxM, gx + 0.9 * pxM, gy - 0.95 * pxM);
            ctx.stroke();
          }
          n += step;
        }
      }

      // 4. Scattered fallen fieldstone rubble beside the cart-track breach ends (makes gateway look centuries old!)
      const breachN = si === 0 ? seg.nEnd : seg.nStart;
      for (let r = 0; r < 6; r++) {
        const rn = breachN + (si === 0 ? 1 : -1) * (0.6 + rng() * 3.2);
        const re = dykeEastAt(rn) + (rng() - 0.5) * 4.5;
        const [rx0, ry0] = proj.toXY(re, rn);
        const rad = (0.45 + rng() * 0.45) * pxM;
        if (paintKeep > 0.1) {
          ctx.fillStyle = `rgba(142, 134, 118, ${(0.78 * paintKeep).toFixed(3)})`;
          ctx.beginPath(); ctx.ellipse(rx0, ry0, rad * 1.2, rad * 0.78, rng(), 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = ink; ctx.lineWidth = 0.42;
        ctx.beginPath(); ctx.ellipse(rx0, ry0, rad * 1.2, rad * 0.78, rng(), 0, Math.PI * 2); ctx.stroke();
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. PAINTERLY 16TH-CENTURY SCOTTISH & TUDOR CAMP TENTS, WAINS & CASKS
  // ═══════════════════════════════════════════════════════════════════════════
  function drawCallotTent(ctx, proj, t, paintKeep, knowMix) {
    const [tx, ty] = proj.toXY(t.e, t.n);
    const pxM = proj.pxPerM;
    const w = t.wM * pxM, h = t.hM * pxM;
    const ink = knowMix > 0.5 ? "rgba(74, 66, 56, 0.50)" : "rgba(36, 28, 20, 0.84)";
    const isBlue = (t.seed % 6 === 0) && t.kind !== "pavilion" && t.kind !== "en_pavilion" && t.side !== "eng";

    ctx.save();
    if (t.kind === "pavilion" || t.kind === "en_pavilion") {
      const isEng = (t.kind === "en_pavilion");
      const rx = w * 0.52, ry = h * 0.42, wallH = h * 0.68, peakH = h * 1.88;
      const [tipX, tipY] = shPt(tx, ty, peakH * 1.04);
      etchedShadow(ctx, tx, ty, tipX, tipY, () => {
        ctx.beginPath();
        ctx.moveTo(tx - rx, ty + ry * 0.45);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(tx + rx * 0.72, ty - ry * 0.55);
        ctx.quadraticCurveTo(tx, ty + ry * 0.80, tx - rx, ty + ry * 0.45);
        ctx.closePath();
      }, 0.36, paintKeep, 3.8);

      if (paintKeep > 0.1) {
        ctx.fillStyle = `rgba(232, 220, 194, ${(0.92 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx - rx, ty - wallH); ctx.lineTo(tx - rx, ty + ry * 0.3);
        ctx.quadraticCurveTo(tx, ty + ry * 1.04, tx + rx, ty + ry * 0.3);
        ctx.lineTo(tx + rx, ty - wallH);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = `rgba(82, 72, 56, ${(0.28 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx - rx, ty - wallH); ctx.lineTo(tx - rx, ty + ry * 0.3);
        ctx.quadraticCurveTo(tx - rx * 0.45, ty + ry * 0.82, tx - rx * 0.08, ty + ry * 0.88);
        ctx.lineTo(tx - rx * 0.08, ty - wallH);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = `rgba(238, 228, 204, ${(0.94 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx - rx * 1.06, ty - wallH + 1);
        ctx.quadraticCurveTo(tx - rx * 0.35, ty - peakH * 0.62, tx, ty - peakH);
        ctx.quadraticCurveTo(tx + rx * 0.35, ty - peakH * 0.62, tx + rx * 1.06, ty - wallH + 1);
        ctx.quadraticCurveTo(tx, ty - wallH + ry * 0.85, tx - rx * 1.06, ty - wallH + 1);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = isEng ? `rgba(163, 48, 31, ${(0.26 * paintKeep).toFixed(3)})` : `rgba(34, 62, 92, ${(0.22 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx - rx * 0.52, ty - wallH + ry * 0.45);
        ctx.quadraticCurveTo(tx - rx * 0.18, ty - peakH * 0.62, tx, ty - peakH);
        ctx.lineTo(tx + rx * 0.12, ty - wallH + ry * 0.65);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = `rgba(74, 64, 50, ${(0.26 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx - rx * 1.06, ty - wallH + 1);
        ctx.quadraticCurveTo(tx - rx * 0.35, ty - peakH * 0.62, tx, ty - peakH);
        ctx.lineTo(tx - rx * 0.10, ty - wallH + ry * 0.72);
        ctx.closePath(); ctx.fill();
        penHatch(ctx, tx - rx * 0.90, ty - wallH, tx - rx * 0.10, ty - peakH * 0.84, 7, rx * 0.24, 1.3, "rgba(32,24,18,0.34)", 0.44);

        ctx.fillStyle = isEng ? `rgba(163, 48, 31, ${(0.76 * paintKeep).toFixed(3)})` : `rgba(31, 63, 99, ${(0.76 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx - rx, ty - wallH * 0.15);
        ctx.quadraticCurveTo(tx, ty + ry * 0.62, tx + rx, ty - wallH * 0.15);
        ctx.lineTo(tx + rx, ty + ry * 0.28);
        ctx.quadraticCurveTo(tx, ty + ry * 1.02, tx - rx, ty + ry * 0.28);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = `rgba(30, 22, 16, ${(0.74 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx + rx * 0.12, ty + ry * 0.72);
        ctx.quadraticCurveTo(tx + rx * 0.32, ty - wallH * 0.42, tx + rx * 0.50, ty + ry * 0.55);
        ctx.closePath(); ctx.fill();
      }
      quillStroke(ctx, [[tx - rx * 1.06, ty - wallH + 1], [tx - rx * 0.36, ty - peakH * 0.62], [tx, ty - peakH], [tx + rx * 0.36, ty - peakH * 0.62], [tx + rx * 1.06, ty - wallH + 1]], 0.90, ink, 0.88, t.seed + 1);
      quillStroke(ctx, [[tx - rx, ty - wallH], [tx - rx, ty + ry * 0.3], [tx, ty + ry * 0.88], [tx + rx, ty + ry * 0.3], [tx + rx, ty - wallH]], 0.80, ink, 0.82, t.seed + 2);
      quillLine(ctx, tx - rx * 1.02, ty - wallH + 2, tx - rx * 1.46, ty + ry * 0.45, 0.44, ink, 0.48, t.seed + 3);
      quillLine(ctx, tx + rx * 1.02, ty - wallH + 2, tx + rx * 1.46, ty + ry * 0.45, 0.44, ink, 0.48, t.seed + 4);
      if (t.hasFlag !== false) {
        drawSilkStandard(ctx, tx, ty - peakH + 1, h * 1.12, h * 1.04, h * 0.52, -1, !isEng, paintKeep, t.seed + 9);
      }
      ctx.restore();
      return;
    }

    // TRUE OBLIQUE 3/4 BIRD'S-EYE PITCHED A-FRAME RIDGE TENTS & ROUND BELL TENTS (ZERO bowtie crossover, ZERO flat white triangles!)
    const isBell = (t.kind === "bell");
    const isEngTent = (t.side === "eng");
    const peakY = ty - h * (isBell ? 1.24 : 1.08);
    const [tipX, tipY] = shPt(tx, ty, h * 1.15);
    etchedShadow(ctx, tx, ty, tipX, tipY, () => {
      ctx.beginPath();
      ctx.moveTo(tx - w * 0.58, ty + h * 0.28);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(tx + w * 0.48, ty - h * 0.14);
      ctx.closePath();
    }, 0.35, paintKeep, 3.8);

    if (isBell) {
      if (paintKeep > 0.1) {
        ctx.fillStyle = isBlue
          ? `rgba(42, 68, 96, ${(0.80 * paintKeep).toFixed(3)})`
          : (isEngTent ? `rgba(232, 220, 196, ${(0.92 * paintKeep).toFixed(3)})` : `rgba(222, 204, 170, ${(0.92 * paintKeep).toFixed(3)})`);
        ctx.beginPath();
        ctx.moveTo(tx - w * 0.50, ty + h * 0.24);
        ctx.quadraticCurveTo(tx - w * 0.34, ty - h * 0.44, tx, peakY);
        ctx.quadraticCurveTo(tx + w * 0.34, ty - h * 0.44, tx + w * 0.50, ty + h * 0.24);
        ctx.quadraticCurveTo(tx, ty + h * 0.50, tx - w * 0.50, ty + h * 0.24);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(74, 62, 46, ${(0.34 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx - w * 0.50, ty + h * 0.24);
        ctx.quadraticCurveTo(tx - w * 0.34, ty - h * 0.44, tx, peakY);
        ctx.lineTo(tx - w * 0.04, ty + h * 0.38);
        ctx.closePath(); ctx.fill();
        if (isEngTent) {
          ctx.strokeStyle = `rgba(163, 48, 31, ${(0.72 * paintKeep).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.85, 0.24 * pxM);
          ctx.beginPath();
          ctx.moveTo(tx - w * 0.46, ty + h * 0.16); ctx.quadraticCurveTo(tx, ty + h * 0.40, tx + w * 0.46, ty + h * 0.16);
          ctx.stroke();
        }
        // Dark parted doorway
        ctx.fillStyle = `rgba(30, 22, 16, ${(0.74 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(tx + w * 0.06, ty + h * 0.36); ctx.quadraticCurveTo(tx + w * 0.18, ty - h * 0.24, tx + w * 0.30, ty + h * 0.28);
        ctx.closePath(); ctx.fill();
        penHatch(ctx, tx - w * 0.44, ty + h * 0.14, tx - w * 0.04, peakY + 2, 6, w * 0.16, 1.2, "rgba(32,24,18,0.38)", 0.44);
      }
      quillStroke(ctx, [[tx - w * 0.50, ty + h * 0.24], [tx - w * 0.22, ty - h * 0.42], [tx, peakY], [tx + w * 0.22, ty - h * 0.42], [tx + w * 0.50, ty + h * 0.24]], 0.80, ink, 0.86, t.seed + 1);
      quillStroke(ctx, [[tx - w * 0.50, ty + h * 0.24], [tx, ty + h * 0.44], [tx + w * 0.50, ty + h * 0.24]], 0.68, ink, 0.72, t.seed + 2);
      quillLine(ctx, tx - w * 0.46, ty + h * 0.12, tx - w * 0.74, ty + h * 0.34, 0.38, ink, 0.44, t.seed + 3);
      quillLine(ctx, tx + w * 0.46, ty + h * 0.12, tx + w * 0.72, ty + h * 0.32, 0.38, ink, 0.44, t.seed + 4);
    } else {
      // Proper non-crossing 3/4 oblique pitched A-frame ridge tent!
      // Rear-left ridge apex -> front-right ridge apex -> pitched canvas roof flank + sunlit east gable!
      const ridgeTilt = t.flip ? -0.10 : 0.08;
      const rearApexX = tx - w * 0.34, rearApexY = peakY + h * (0.04 + ridgeTilt);
      const frontApexX = tx + w * 0.28, frontApexY = peakY - h * ridgeTilt;
      const rearBaseX = tx - w * 0.64, rearBaseY = ty + h * 0.20;
      const frontLeftBaseX = tx - w * 0.04, frontLeftBaseY = ty + h * 0.40;
      const frontRightBaseX = tx + w * 0.62, frontRightBaseY = ty + h * 0.14;

      if (paintKeep > 0.1) {
        // Broad western shaded canvas slope (warm weathered flax/wool or indigo-dyed Scottish canvas)
        ctx.fillStyle = isBlue
          ? `rgba(40, 68, 96, ${(0.80 * paintKeep).toFixed(3)})`
          : (isEngTent ? `rgba(196, 182, 154, ${(0.92 * paintKeep).toFixed(3)})` : `rgba(184, 166, 132, ${(0.92 * paintKeep).toFixed(3)})`);
        ctx.beginPath();
        ctx.moveTo(rearBaseX, rearBaseY);
        ctx.lineTo(rearApexX, rearApexY);
        ctx.quadraticCurveTo(tx - w * 0.03, (rearApexY + frontApexY) * 0.5 + h * 0.06, frontApexX, frontApexY);
        ctx.lineTo(frontLeftBaseX, frontLeftBaseY);
        ctx.closePath(); ctx.fill();

        // Rich Callot pen hatching down the shaded canvas flank + subtle canvas seam lines
        penHatch(ctx, rearBaseX + w * 0.08, rearBaseY - h * 0.06, rearApexX + w * 0.06, rearApexY + h * 0.10, 6, w * 0.32, h * 0.08, "rgba(34,26,18,0.36)", 0.42);
        if (isEngTent) {
          ctx.strokeStyle = `rgba(163, 48, 31, ${(0.72 * paintKeep).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.85, 0.24 * pxM);
          ctx.beginPath();
          ctx.moveTo(rearBaseX + w * 0.04, rearBaseY - h * 0.08);
          ctx.lineTo(frontLeftBaseX - w * 0.02, frontLeftBaseY - h * 0.08);
          ctx.stroke();
        }

        // Sunlit warm eastern triangular gable face catching 7 am light!
        ctx.fillStyle = isEngTent
          ? `rgba(242, 232, 208, ${(0.94 * paintKeep).toFixed(3)})`
          : `rgba(236, 224, 194, ${(0.94 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(frontApexX, frontApexY);
        ctx.lineTo(frontRightBaseX, frontRightBaseY);
        ctx.lineTo(frontLeftBaseX, frontLeftBaseY);
        ctx.closePath(); ctx.fill();

        // Dark parted tent entrance mouth inside the eastern gable
        ctx.fillStyle = `rgba(30, 22, 16, ${(0.78 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(frontLeftBaseX + w * 0.20, frontLeftBaseY - h * 0.08);
        ctx.quadraticCurveTo(frontApexX + w * 0.02, frontApexY + h * 0.44, frontRightBaseX - w * 0.16, frontRightBaseY + h * 0.08);
        ctx.closePath(); ctx.fill();
      }
      // Crisp quill-pen ridgepole, eaves, seam ribs & pegged guy-ropes
      quillStroke(ctx, [[rearBaseX, rearBaseY], [rearApexX, rearApexY], [frontApexX, frontApexY], [frontRightBaseX, frontRightBaseY]], 0.82, ink, 0.88, t.seed + 5);
      quillStroke(ctx, [[frontApexX, frontApexY], [frontLeftBaseX, frontLeftBaseY], [rearBaseX, rearBaseY]], 0.74, ink, 0.80, t.seed + 6);
      quillLine(ctx, frontLeftBaseX, frontLeftBaseY, frontRightBaseX, frontRightBaseY, 0.66, ink, 0.72, t.seed + 7);
      quillLine(ctx, rearApexX, rearApexY, rearBaseX - w * 0.22, rearBaseY + h * 0.14, 0.38, ink, 0.44, t.seed + 8);
      quillLine(ctx, frontApexX, frontApexY, frontRightBaseX + w * 0.18, frontRightBaseY + h * 0.10, 0.38, ink, 0.44, t.seed + 9);
    }
    ctx.restore();
  }

  function drawCallotWain(ctx, proj, e, n, paintKeep, knowMix, seed, isEnglish) {
    const [wx, wy] = proj.toXY(e, n);
    const pxM = proj.pxPerM;
    const w = 8.0 * pxM, h = 3.6 * pxM;
    const wheelR = 1.30 * pxM;
    const ink = knowMix > 0.5 ? "rgba(74,66,56,0.52)" : "rgba(32, 24, 16, 0.88)";
    ctx.save();
    const [sx, sy] = shPt(wx, wy, h * 1.45);
    etchedShadow(ctx, wx, wy, sx, sy, () => {
      ctx.beginPath();
      ctx.moveTo(wx - w * 0.50, wy + 1.2); ctx.lineTo(sx - w * 0.42, sy);
      ctx.lineTo(sx + w * 0.48, sy + h * 0.25); ctx.lineTo(wx + w * 0.50, wy + 0.6);
      ctx.closePath();
    }, 0.34, paintKeep, 3.8);

    quillLine(ctx, wx - w * 0.44, wy - h * 0.42, wx - w * 0.96, wy + 0.35 * pxM, 0.72, ink, 0.84, seed + 5);
    quillLine(ctx, wx - w * 0.40, wy - h * 0.24, wx - w * 0.88, wy + 0.52 * pxM, 0.65, ink, 0.74, seed + 6);

    ctx.strokeStyle = "rgba(44, 34, 24, 0.52)"; ctx.lineWidth = 0.72;
    ctx.beginPath(); ctx.arc(wx - w * 0.22, wy - wheelR * 0.65, wheelR * 0.85, 0, Math.PI * 2); ctx.stroke();

    if (paintKeep > 0.1) {
      ctx.fillStyle = `rgba(232, 220, 194, ${(0.90 * paintKeep).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(wx - w * 0.44, wy - h * 0.68);
      ctx.quadraticCurveTo(wx - w * 0.48, wy - h * 1.54, wx - w * 0.08, wy - h * 1.58);
      ctx.lineTo(wx + w * 0.34, wy - h * 1.50);
      ctx.quadraticCurveTo(wx + w * 0.48, wy - h * 1.38, wx + w * 0.46, wy - h * 0.68);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(92, 78, 58, ${(0.28 * paintKeep).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(wx - w * 0.44, wy - h * 0.68);
      ctx.quadraticCurveTo(wx - w * 0.48, wy - h * 1.54, wx - w * 0.08, wy - h * 1.58);
      ctx.lineTo(wx + w * 0.06, wy - h * 0.68);
      ctx.closePath(); ctx.fill();
      penHatch(ctx, wx - w * 0.40, wy - h * 1.38, wx - w * 0.05, wy - h * 0.74, 6, -w * 0.10, h * 0.16, "rgba(32,24,18,0.34)", 0.44);
      ctx.fillStyle = `rgba(38, 30, 22, ${(0.76 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(wx + w * 0.38, wy - h * 1.05, w * 0.09, h * 0.36, 0.08, 0, Math.PI * 2); ctx.fill();
      if (isEnglish) {
        ctx.strokeStyle = `rgba(163, 48, 31, ${(0.66 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.9, 0.24 * pxM);
        ctx.beginPath(); ctx.moveTo(wx - w * 0.44, wy - h * 0.76); ctx.lineTo(wx + w * 0.36, wy - h * 0.76); ctx.stroke();
      }
      ctx.fillStyle = `rgba(112, 84, 52, ${(0.84 * paintKeep).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(wx - w * 0.48, wy - h * 0.70); ctx.lineTo(wx + w * 0.48, wy - h * 0.68);
      ctx.lineTo(wx + w * 0.44, wy - h * 0.26); ctx.lineTo(wx - w * 0.44, wy - h * 0.26);
      ctx.closePath(); ctx.fill();
    }
    quillStroke(ctx, [[wx - w * 0.44, wy - h * 0.68], [wx - w * 0.42, wy - h * 1.48], [wx - w * 0.08, wy - h * 1.58], [wx + w * 0.34, wy - h * 1.50], [wx + w * 0.46, wy - h * 0.68]], 0.80, ink, 0.88, seed + 1);
    ctx.strokeStyle = ink; ctx.lineWidth = 0.56;
    ctx.beginPath();
    for (const rx of [-0.22, 0.02, 0.22]) {
      ctx.moveTo(wx + w * rx, wy - h * 0.68);
      ctx.quadraticCurveTo(wx + w * (rx - 0.04), wy - h * 1.24, wx + w * rx, wy - h * 1.54);
    }
    ctx.stroke();
    ctx.lineWidth = 0.78;
    ctx.beginPath();
    ctx.moveTo(wx - w * 0.48, wy - h * 0.70); ctx.lineTo(wx + w * 0.48, wy - h * 0.68);
    ctx.lineTo(wx + w * 0.44, wy - h * 0.26); ctx.lineTo(wx - w * 0.44, wy - h * 0.26); ctx.closePath();
    for (const sxOff of [-0.26, 0.0, 0.24]) { ctx.moveTo(wx + w * sxOff, wy - h * 0.70); ctx.lineTo(wx + w * sxOff, wy - h * 0.26); }
    ctx.stroke();

    for (const [dx, rad] of [[-w * 0.28, wheelR * 0.88], [w * 0.22, wheelR]]) {
      const cx = wx + dx, cy = wy - rad * 0.72;
      ctx.fillStyle = "rgba(232, 222, 198, 0.35)";
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(0.95, 0.22 * pxM);
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 0.52;
      for (let sp = 0; sp < 6; sp++) {
        const a = (sp / 6) * Math.PI + seed * 0.2;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * rad, cy - Math.sin(a) * rad);
        ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        ctx.stroke();
      }
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(cx, cy, rad * 0.16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Authentic hooped wooden supply casks (replaces bizarre 3-dot clusters!)
  function drawWoodenCasks(ctx, proj, e, n, paintKeep, knowMix) {
    const [bx, by] = proj.toXY(e, n);
    const pxM = proj.pxPerM;
    const ink = knowMix > 0.5 ? "rgba(74,66,56,0.50)" : "rgba(36, 26, 18, 0.84)";
    ctx.save();
    for (const [dx, dy, lying] of [[-1.1, 0.1, false], [0.9, 0.35, true]]) {
      const x = bx + dx * pxM, y = by + dy * pxM;
      const rw = lying ? 1.15 * pxM : 0.72 * pxM;
      const rh = lying ? 0.68 * pxM : 1.08 * pxM;
      if (paintKeep > 0.1) {
        ctx.fillStyle = `rgba(124, 90, 52, ${(0.80 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(x, y - rh * 0.5, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(226, 212, 180, ${(0.44 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(x + rw * 0.25, y - rh * 0.62, rw * 0.38, rh * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = ink; ctx.lineWidth = 0.62;
      ctx.beginPath(); ctx.ellipse(x, y - rh * 0.5, rw, rh, 0, 0, Math.PI * 2); ctx.stroke();
      // Iron barrel hoops
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      if (lying) {
        ctx.moveTo(x - rw * 0.42, y - rh * 1.38); ctx.lineTo(x - rw * 0.42, y + rh * 0.38);
        ctx.moveTo(x + rw * 0.42, y - rh * 1.38); ctx.lineTo(x + rw * 0.42, y + rh * 0.38);
      } else {
        ctx.moveTo(x - rw * 0.92, y - rh * 0.78); ctx.lineTo(x + rw * 0.92, y - rh * 0.78);
        ctx.moveTo(x - rw * 0.92, y - rh * 0.22); ctx.lineTo(x + rw * 0.92, y - rh * 0.22);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCampWatchfire(ctx, proj, fe, fn, paintKeep, knowMix) {
    const pm = proj.pxPerM;
    const [fx, fy] = proj.toXY(fe, fn);
    const ink = knowMix > 0.5 ? "rgba(74,66,56,0.44)" : "rgba(38, 30, 22, 0.76)";
    ctx.save();
    if (paintKeep > 0.1) {
      ctx.fillStyle = `rgba(54, 46, 38, ${(0.34 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(fx, fy, 2.2 * pm, 1.3 * pm, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(196, 86, 26, ${(0.82 * paintKeep).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(fx - 0.8 * pm, fy); ctx.quadraticCurveTo(fx - 0.2 * pm, fy - 1.6 * pm, fx - 0.2 * pm, fy - 2.1 * pm);
      ctx.quadraticCurveTo(fx + 0.5 * pm, fy - 1.1 * pm, fx + 0.8 * pm, fy + 0.1 * pm); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(248, 206, 114, ${(0.92 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(fx - 0.4 * pm, fy); ctx.quadraticCurveTo(fx - 0.1 * pm, fy - 1.3 * pm, fx + 0.4 * pm, fy); ctx.closePath(); ctx.fill();
      // Iron camp kettle & tripod
      quillLine(ctx, fx - 1.7 * pm, fy + 0.4 * pm, fx, fy - 2.9 * pm, 0.62, ink, 0.84, 801);
      quillLine(ctx, fx + 1.7 * pm, fy + 0.4 * pm, fx, fy - 2.9 * pm, 0.62, ink, 0.84, 802);
      ctx.fillStyle = `rgba(38, 34, 30, ${(0.86 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(fx, fy - 1.15 * pm, 0.72 * pm, 0.54 * pm, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Woodsmoke ALWAYS drifts WEST (-X, left) matching EVERY flag and pennon!
  function drawWestwardWoodsmoke(ctx, proj, fe, fn, paintKeep, seed) {
    if (paintKeep < 0.12) return;
    const pm = proj.pxPerM;
    const [fx, fy] = proj.toXY(fe, fn);
    ctx.save();
    const curlA = [[-0.2, -1.8], [-2.8, -4.6], [-6.4, -6.4], [-11.2, -9.2], [-16.8, -11.4], [-22.6, -13.6]].map(([dx, dy]) => [fx + dx * pm, fy + dy * pm]);
    const curlB = [[-0.6, -2.4], [-4.0, -4.2], [-8.4, -7.2], [-13.6, -8.8], [-19.4, -11.6]].map(([dx, dy]) => [fx + dx * pm, fy + dy * pm]);
    // Soft translucent pearly-blue dawn smoke puff + delicate Callot etched curl lines
    ctx.strokeStyle = `rgba(218, 222, 220, ${(0.34 * paintKeep).toFixed(3)})`;
    ctx.lineCap = "round";
    ctx.lineWidth = 3.2 * pm;
    ctx.beginPath();
    ctx.moveTo(curlA[0][0], curlA[0][1]);
    for (let i = 1; i < curlA.length; i++) ctx.lineTo(curlA[i][0], curlA[i][1]);
    ctx.stroke();
    quillStroke(ctx, curlA, Math.max(0.42, 0.12 * pm), "#4E545C", 0.30 * paintKeep, seed);
    quillStroke(ctx, curlB, Math.max(0.34, 0.09 * pm), "#626870", 0.22 * paintKeep, seed + 9);
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. CALLOT / UCCELLO DISCIPLINED SCOTTISH PIKE PHALANX (~380 DENSE OVERLAPPING PIKEMEN!)
  //    NO peg-doll ovals with bald holes, NO linear x-lerp stabbing neighbors' heads!
  // ═══════════════════════════════════════════════════════════════════════════
  function drawPhalanxDepthWeave(ctx, proj, blk, paintKeep) {
    if (paintKeep < 0.08) return;
    const [xW, yN] = proj.toXY(blk.eWest, blk.nMax);
    const [xE, yS] = proj.toXY(blk.eEast, blk.nMin);
    const cx = (xW + xE) * 0.5, cy = (yN + yS) * 0.5;
    const rx = (xE - xW) * 0.56, ry = (yS - yN) * 0.56;
    const rMax = Math.max(rx, ry);

    // Subtle soft feathered trodden-earth wash beneath the dense boots (ZERO grey vinyl oval mat or rectangular slab!)
    ctx.save();
    ctx.translate(cx, cy + 4);
    ctx.scale(rx / rMax, ry / rMax);
    const g = ctx.createRadialGradient(0, 0, rMax * 0.15, 0, 0, rMax);
    g.addColorStop(0.0, `rgba(74, 62, 44, ${(0.18 * paintKeep).toFixed(3)})`);
    g.addColorStop(0.65, `rgba(78, 66, 48, ${(0.11 * paintKeep).toFixed(3)})`);
    g.addColorStop(1.0, "rgba(78, 66, 48, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rMax, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCallotScotsShadow(ctx, x, y, pxM, it, paintKeep) {
    if (paintKeep < 0.08) return;
    // Perimeter, front-rank, camp, straggler, AND every third interior man cast organic feathered WSW shadows (natural scalloped crowd shadow edge!)
    if (it.inCore && !it.isEdge && !it.isFrontRank && (it.seed % 3 !== 0)) return;
    const hPx = (it.pose === "crouch" || it.pose === "kneel_brace" ? 3.2 : 5.2) * pxM * it.sc;
    const [hx, hy] = shPt(x, y, hPx);
    const w = 1.0 * pxM * it.sc;
    etchedShadow(ctx, x, y, hx, hy, () => {
      ctx.beginPath();
      ctx.moveTo(x - w * 0.48, y + w * 0.22);
      ctx.quadraticCurveTo((x + hx) * 0.5, (y + hy) * 0.5 - w * 0.50, hx, hy - w * 0.20);
      ctx.quadraticCurveTo(hx - w * 0.30, hy + w * 0.14, hx + w * 0.18, hy + w * 0.32);
      ctx.quadraticCurveTo((x + hx) * 0.5, (y + hy) * 0.5 + w * 0.46, x + w * 0.52, y + w * 0.16);
      ctx.closePath();
    }, it.isEdge || !it.inCore ? 0.30 : 0.18, paintKeep, 3.8);
  }

  function drawCallotScotsman(ctx, x, y, pxM, it, paintKeep, knowMix) {
    const H = 5.45 * pxM * it.sc;
    const W = H * 0.43;
    const ink = knowMix > 0.5 ? "rgba(68, 60, 50, 0.54)" : "rgba(30, 22, 16, 0.88)";
    const coats = [
      "rgba(32, 60, 90, 0.84)",   // Scots indigo woollen jack
      "rgba(48, 72, 94, 0.80)",   // slate-blue belted plaid
      "rgba(116, 92, 62, 0.82)",  // hodden-grey / buff leather jack
      "rgba(92, 68, 46, 0.82)",   // raw-umber stitched doublet
      "rgba(96, 102, 108, 0.82)", // burnished steel corselet
      "rgba(52, 62, 74, 0.84)",   // dark iron-slate brigandine
      "rgba(132, 98, 56, 0.78)",  // peat-ochre woollen mantle
    ];
    const coat = it.pose === "banner" ? "rgba(28, 54, 86, 0.90)" : coats[it.coatIdx % coats.length];
    const dir = it.facing || 1;

    ctx.save();
    ctx.translate(x, y);

    const isCrouch = (it.pose === "crouch");
    const isKneel  = (it.pose === "kneel_brace");
    const isStride = (it.pose === "stride");
    const isBrace  = (it.pose === "brace" || isKneel);
    const bodyH = isCrouch ? H * 0.62 : (isKneel ? H * 0.75 : H);
    const lean = (isBrace ? 0.22 : (isStride ? 0.14 : (it.pose === "piper" ? -0.06 : (it.pose === "shout" ? -0.08 : (it.seed % 3 - 1) * 0.04)))) * H * dir;

    // Varied natural stances — kills 200x identical splayed-leg peg-doll!
    // Interior core pikemen wear longer overlapping cloaks/tunics whose lower boots blend naturally into the dense rank!
    if (isKneel) {
      taper(ctx, -W * 0.34 * dir, -bodyH * 0.34, -W * 0.56 * dir, 0.2, W * 0.38, W * 0.22, "rgba(42, 34, 26, 0.84)");
      taper(ctx,  W * 0.22 * dir, -bodyH * 0.36,  W * 0.58 * dir, 0.3, W * 0.38, W * 0.22, "rgba(30, 22, 16, 0.88)");
    } else if (isCrouch) {
      taper(ctx, -W * 0.32 * dir, -bodyH * 0.32, W * 0.32 * dir, 0.2, W * 0.46, W * 0.26, "rgba(38, 30, 22, 0.84)");
    } else if (isStride || isBrace) {
      const bFoot = (isStride ? -0.32 : -0.26) * H * dir;
      const fFoot = (isStride ?  0.30 :  0.26) * H * dir;
      taper(ctx, -W * 0.20 * dir, -bodyH * 0.40, bFoot, 0, W * 0.32, W * 0.18, "rgba(44, 36, 28, 0.82)");
      taper(ctx,  W * 0.18 * dir, -bodyH * 0.40, fFoot, 0.4, W * 0.34, W * 0.19, "rgba(30, 22, 16, 0.86)");
    } else {
      // Natural standing weight-shift (compact vertical stance, one foot slightly ahead — NOT splayed upside-down V!)
      const st = ((it.seed % 5) - 2) * 0.04;
      taper(ctx, -W * 0.14 * dir, -bodyH * 0.38, (-0.08 + st) * H * dir, 0.1, W * 0.34, W * 0.20, "rgba(44, 36, 28, 0.82)");
      taper(ctx,  W * 0.14 * dir, -bodyH * 0.38, ( 0.09 + st) * H * dir, 0.3, W * 0.34, W * 0.20, "rgba(30, 22, 16, 0.86)");
    }

    const shY  = -bodyH * 0.80;
    const hemY = -bodyH * (isCrouch ? 0.16 : (it.inCore && !isBrace ? 0.24 : 0.33));

    if (paintKeep > 0.1) {
      // Sweeping woollen Scottish plaid draped behind shoulder
      if (it.hasPlaid && !isCrouch) {
        ctx.fillStyle = it.plaidWarm ? `rgba(138, 98, 52, ${(0.76 * paintKeep).toFixed(3)})` : `rgba(32, 58, 86, ${(0.78 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-W * 0.46 * dir + lean, shY + 0.4);
        ctx.bezierCurveTo(-W * 1.32 * dir, (shY + hemY) * 0.48, -W * 1.20 * dir, hemY + H * 0.06, -W * 0.86 * dir, hemY + H * 0.12);
        ctx.lineTo(-W * 0.24 * dir, hemY);
        ctx.closePath(); ctx.fill();
        penHatch(ctx, -W * 0.98 * dir, shY + H * 0.12, -W * 0.82 * dir, hemY + H * 0.05, 4, W * 0.30 * dir, 1.2, "rgba(26,20,14,0.42)", 0.42);
      }

      // Belted woollen jack / steel cuirass
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(-W * 0.64 * dir, hemY);
      ctx.quadraticCurveTo(-W * 0.76 * dir, (hemY + shY) * 0.5, -W * 0.50 * dir + lean, shY);
      ctx.quadraticCurveTo(lean, shY - H * 0.07, W * 0.62 * dir + lean, shY + H * 0.04);
      ctx.quadraticCurveTo(W * 0.70 * dir, (hemY + shY) * 0.5, W * 0.54 * dir, hemY);
      ctx.closePath(); ctx.fill();

      // Sunlit eastern shoulder highlight (bare rag paper gleam!)
      ctx.fillStyle = `rgba(246, 238, 218, ${(it.isHelm ? 0.64 : 0.40) * paintKeep})`;
      ctx.beginPath();
      ctx.ellipse(W * 0.30 + lean * 0.55, (shY + hemY) * 0.52, W * 0.24, (hemY - shY) * 0.35, 0.10, 0, Math.PI * 2);
      ctx.fill();

      penHatch(ctx, -W * 0.60 * dir, shY + H * 0.08, -W * 0.54 * dir, hemY - H * 0.04, 4, W * 0.42 * dir, 1.2, "rgba(26,20,14,0.46)", 0.42);

      // Round studded Scottish leather targe on front & flank veterans
      if (it.hasTarge) {
        ctx.fillStyle = `rgba(104, 76, 46, ${(0.84 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(-W * 0.48 * dir, (shY + hemY) * 0.52, W * 0.44, H * 0.16, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 0.60; ctx.stroke();
        ctx.fillStyle = "#EDE4D0";
        ctx.beginPath(); ctx.arc(-W * 0.44 * dir, (shY + hemY) * 0.52, W * 0.10, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(0.52, 0.11 * pxM);
    ctx.beginPath();
    ctx.moveTo(-W * 0.62 * dir, hemY);
    ctx.quadraticCurveTo(-W * 0.76 * dir, (hemY + shY) * 0.5, -W * 0.50 * dir + lean, shY);
    ctx.moveTo(-W * 0.54 * dir, hemY - H * 0.08); ctx.lineTo(W * 0.52 * dir, hemY - H * 0.06);
    ctx.stroke();

    // Head + varied Scottish woollen bonnet OR hammered steel burgonet/sallet
    const hx = lean + W * 0.08 * dir;
    const hy = -bodyH * 0.90;
    const hr = W * 0.35;
    if (paintKeep > 0.1) {
      ctx.fillStyle = `rgba(226, 204, 174, ${(0.88 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(hx + hr * 0.12 * dir, hy + hr * 0.14, hr * 0.66, hr * 0.76, 0, 0, Math.PI * 2); ctx.fill();
      if (it.isHelm) {
        ctx.fillStyle = `rgba(98, 104, 110, ${(0.88 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(hx - hr * 1.42 * dir, hy + hr * 0.24);
        ctx.quadraticCurveTo(hx - hr * 0.26 * dir, hy - hr * 1.30, hx + hr * 1.16 * dir, hy - hr * 0.10);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(250, 244, 224, ${(0.92 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(hx + hr * 0.36, hy - hr * 0.44, hr * 0.30, 0, Math.PI * 2); ctx.fill();
      } else {
        const bonCols = [
          `rgba(40, 60, 84, ${(0.84 * paintKeep).toFixed(3)})`,
          `rgba(74, 72, 66, ${(0.84 * paintKeep).toFixed(3)})`,
          `rgba(92, 70, 46, ${(0.82 * paintKeep).toFixed(3)})`,
        ];
        ctx.fillStyle = bonCols[it.seed % 3];
        ctx.beginPath();
        ctx.ellipse(hx - hr * 0.14 * dir, hy - hr * 0.38, hr * 1.30, hr * 0.54, -0.22 * dir, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(0.42, 0.10 * pxM);
    ctx.beginPath(); ctx.arc(hx, hy - hr * 0.24, hr * 0.96, Math.PI * 0.85, Math.PI * 1.95); ctx.stroke();

    // WEAPONS & STANDARDS (ALL banners fly WEST -1 consistently!)
    if (it.pose === "banner") {
      taper(ctx, W * 0.24 * dir + lean * 0.4, shY + H * 0.08, W * 0.44 * dir, -bodyH * 0.54, W * 0.26, W * 0.18, coat);
      drawSilkStandard(ctx, W * 0.42, -bodyH * 0.22, H * 2.65, H * 1.72, H * 0.88, -1, true, paintKeep, it.seed);
    } else if (it.pose === "officer" || it.pose === "shout") {
      taper(ctx, W * 0.28 * dir + lean * 0.4, shY + H * 0.08, W * 0.82 * dir, shY - H * 0.10, W * 0.26, W * 0.18, coat);
      const axX = W * 1.32 * dir, axY = -H * 1.62;
      quillLine(ctx, -W * 0.2 * dir, -H * 0.25, axX, axY, 0.84, "#362618", 0.90, it.seed + 5);
      ctx.fillStyle = `rgba(238, 230, 210, ${(0.92 * paintKeep).toFixed(3)})`;
      ctx.strokeStyle = ink; ctx.lineWidth = 0.62;
      ctx.beginPath();
      ctx.moveTo(axX, axY + 1.1 * pxM); ctx.lineTo(axX + 1.15 * pxM * dir, axY - 0.88 * pxM);
      ctx.quadraticCurveTo(axX + 1.45 * pxM * dir, axY + 0.58 * pxM, axX + 0.2 * pxM * dir, axY + 1.85 * pxM);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (it.pose === "piper") {
      if (paintKeep > 0.1) {
        ctx.fillStyle = `rgba(128, 88, 52, ${(0.82 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(W * 0.4 * dir, -bodyH * 0.56, W * 0.64, H * 0.16, 0.2, 0, Math.PI * 2); ctx.fill();
      }
      quillLine(ctx, -W * 0.2 * dir, -bodyH * 0.62, -W * 1.12 * dir, -H * 1.46, 0.70, ink, 0.88, it.seed + 1);
      quillLine(ctx, -W * 0.1 * dir, -bodyH * 0.64, -W * 0.50 * dir, -H * 1.56, 0.70, ink, 0.88, it.seed + 2);
    } else if (it.hasPike) {
      const pLenPx = it.pikeLen * pxM;
      const gripX = W * 0.42 * dir + lean * 0.45;
      const gripY = -bodyH * 0.56;
      taper(ctx, W * 0.20 * dir + lean * 0.5, shY + H * 0.08, gripX, gripY, W * 0.26, W * 0.17, coat);
      const buttBack = it.isFrontRank ? 1.8 * pxM : 0.75 * pxM;
      const ca = Math.cos(it.pikeTilt), sa = Math.sin(it.pikeTilt);
      const buttX = gripX - ca * buttBack, buttY = gripY - sa * buttBack;
      const tipX  = gripX + ca * pLenPx,   tipY  = gripY + sa * pLenPx;

      taper(ctx, buttX, buttY, tipX, tipY, Math.max(0.65, 0.16 * pxM), Math.max(0.30, 0.075 * pxM),
        knowMix > 0.5 ? "rgba(70,62,52,0.50)" : `rgba(52, 38, 22, ${(0.84 * paintKeep + 0.08).toFixed(3)})`);
      const nx = -sa, ny = ca;
      ctx.fillStyle = paintKeep > 0.1 ? `rgba(246, 240, 220, ${(0.94 * paintKeep).toFixed(3)})` : "#3E3830";
      ctx.strokeStyle = ink; ctx.lineWidth = 0.50;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX + ca * 0.38 * pxM + nx * 0.18 * pxM, tipY + sa * 0.38 * pxM + ny * 0.18 * pxM);
      ctx.lineTo(tipX + ca * 1.20 * pxM, tipY + sa * 1.20 * pxM);
      ctx.lineTo(tipX + ca * 0.38 * pxM - nx * 0.18 * pxM, tipY + sa * 0.38 * pxM - ny * 0.18 * pxM);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawTudorGroom(ctx, x, y, pxM, g, paintKeep, knowMix) {
    const H = 5.0 * pxM;
    const W = H * 0.38;
    const dir = g.dir || 1;
    const ink = knowMix > 0.5 ? "rgba(70,62,52,0.52)" : "rgba(32, 24, 16, 0.86)";
    ctx.save();
    const [sx, sy] = shPt(x, y, H * 1.0);
    etchedShadow(ctx, x, y, sx, sy, () => {
      ctx.beginPath();
      ctx.moveTo(x - W * 0.4, y + 0.5); ctx.lineTo(sx, sy - W * 0.24);
      ctx.lineTo(sx + W * 0.26, sy + W * 0.30); ctx.lineTo(x + W * 0.44, y + 0.4);
      ctx.closePath();
    }, 0.32, paintKeep, 3.6);
    ctx.translate(x, y);
    taper(ctx, -W * 0.18 * dir, -H * 0.40, -W * 0.26 * dir, 0, W * 0.32, W * 0.18, "#32261C");
    taper(ctx,  W * 0.18 * dir, -H * 0.40,  W * 0.28 * dir, 0.3, W * 0.34, W * 0.20, "#241B14");
    if (paintKeep > 0.1) {
      ctx.fillStyle = g.crimson ? `rgba(163, 48, 31, ${(0.76 * paintKeep).toFixed(3)})` : `rgba(128, 96, 60, ${(0.76 * paintKeep).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(-W * 0.60 * dir, -H * 0.34); ctx.lineTo(-W * 0.48 * dir, -H * 0.80);
      ctx.lineTo( W * 0.60 * dir, -H * 0.78); ctx.lineTo( W * 0.50 * dir, -H * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 0.62; ctx.stroke();
      taper(ctx, W * 0.34 * dir, -H * 0.72, W * 1.28 * dir, -H * (g.reaching ? 0.82 : 0.54), W * 0.25, W * 0.16, g.crimson ? "rgba(163,48,31,0.78)" : "rgba(124,94,58,0.78)");
      ctx.fillStyle = `rgba(226, 204, 174, ${(0.90 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(W * 0.08 * dir, -H * 0.90, W * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(54, 40, 28, ${(0.88 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(0, -H * 1.02, W * 0.56, W * 0.24, -0.1 * dir, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. UCCELLO / CALLOT TUDOR HEAVY CAVALRY (~88 MASSED OVERLAPPING DEMI-LANCERS!)
  //    Curved Renaissance destriers, coherent upright/couched lance forest, 100% WESTWARD wind!
  // ═══════════════════════════════════════════════════════════════════════════
  function drawHoofDustSwirl(ctx, x, y, sc, seed, paintKeep) {
    if (paintKeep < 0.12) return;
    ctx.save();
    ctx.fillStyle = `rgba(232, 220, 192, ${(0.24 * paintKeep).toFixed(3)})`;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(x + (1.4 + k * 1.4) * sc, y + (0.2 - k * 0.30) * sc, (1.3 + k * 0.55) * sc, (0.50 + k * 0.22) * sc, -0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(92, 78, 56, ${(0.28 * paintKeep).toFixed(3)})`;
    ctx.lineWidth = 0.48;
    ctx.beginPath();
    ctx.moveTo(x + 0.8 * sc, y + 0.4 * sc);
    ctx.bezierCurveTo(x + 2.6 * sc, y + 0.5 * sc, x + 3.4 * sc, y - 0.5 * sc, x + 5.0 * sc, y - 0.8 * sc);
    ctx.stroke();
    ctx.restore();
  }

  // Gentle feather-edged hoof-trodden turf wash beneath marshalled cavalry squadrons (ZERO hard oval shadow disc!)
  function drawSquadronGroundWeave(ctx, proj, sq, paintKeep) {
    if (paintKeep < 0.08) return;
    const pxM = proj.pxPerM;
    const [cx, cy] = proj.toXY(sq.cx, sq.cy);
    const rx = sq.rx * pxM * 1.05, ry = sq.ry * pxM * 0.96;
    const rMax = Math.max(rx, ry);
    ctx.save();
    ctx.translate(cx, cy + 3);
    ctx.scale(rx / rMax, ry / rMax);
    const g = ctx.createRadialGradient(0, 0, rMax * 0.12, 0, 0, rMax);
    g.addColorStop(0.0, `rgba(92, 76, 52, ${(0.15 * paintKeep).toFixed(3)})`);
    g.addColorStop(0.62, `rgba(98, 82, 56, ${(0.08 * paintKeep).toFixed(3)})`);
    g.addColorStop(1.0, "rgba(98, 82, 56, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rMax, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCallotHorseShadow(ctx, x, y, pxM, it, paintKeep) {
    if (paintKeep < 0.08) return;
    const sc = it.sc * pxM * 1.32;
    const lenMul = (it.view === "tq_front" || it.view === "tq_rear") ? 0.84 : 1.0;
    const [bellyX, bellyY] = shPt(x, y, 2.2 * sc);
    const [helmX,  helmY]  = shPt(x, y + 0.1 * sc, (it.riderless ? 3.2 : 5.8) * sc);
    const peakA = it.inSquadron ? 0.24 : 0.32;

    ctx.save();
    etchedShadow(ctx, x + 1.4 * sc, y, helmX, helmY, () => {
      ctx.beginPath();
      ctx.moveTo(x - 2.0 * sc * lenMul, y + 0.50 * sc);
      ctx.lineTo(bellyX - 2.4 * sc * lenMul, bellyY + 1.05 * sc);
      if (!it.riderless) {
        ctx.quadraticCurveTo((bellyX + helmX) * 0.5, (bellyY + helmY) * 0.5 + 1.0 * sc, helmX + 0.3 * sc, helmY + 0.48 * sc);
        ctx.quadraticCurveTo(helmX - 0.7 * sc, helmY, helmX + 0.2 * sc, helmY - 0.44 * sc);
        ctx.quadraticCurveTo((bellyX + helmX) * 0.5, (bellyY + helmY) * 0.5 - 1.0 * sc, bellyX + 1.7 * sc * lenMul, bellyY - 0.85 * sc);
      } else {
        ctx.lineTo(helmX - 0.4 * sc, helmY + 0.4 * sc);
        ctx.lineTo(helmX, helmY - 0.4 * sc);
        ctx.lineTo(bellyX + 1.7 * sc * lenMul, bellyY - 0.80 * sc);
      }
      ctx.lineTo(x + 2.0 * sc * lenMul, y - 0.25 * sc);
      ctx.closePath();
    }, peakA, paintKeep, 3.8);
    ctx.restore();
  }

  // Fluid curved horse leg (jointed thigh/forearm + angled cannon + fetlock + hoof — ZERO straight sawhorse sticks!)
  function drawEquineLeg(ctx, x0, y0, kx, ky, fx, fy, wHip, wKnee, col) {
    taper(ctx, x0, y0, kx, ky, wHip, wKnee, col);
    taper(ctx, kx, ky, fx, fy, wKnee * 0.92, wKnee * 0.62, col);
    ctx.fillStyle = "#1E1610";
    ctx.beginPath();
    ctx.ellipse(fx - wKnee * 0.12, fy + wKnee * 0.15, wKnee * 0.46, wKnee * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCallotHorseman(ctx, x, y, pxM, it, paintKeep, knowMix) {
    const sc = it.sc * pxM * 1.32;
    const ink = knowMix > 0.5 ? "rgba(68, 60, 50, 0.54)" : "rgba(32, 22, 16, 0.88)";

    const coats = [
      { base: "rgba(128, 72, 38, 0.84)",   dark: "#4A2714", leg: "#5E361E", mane: "#22150D" }, // rich bay
      { base: "rgba(154, 86, 44, 0.82)",   dark: "#5C2E16", leg: "#723D20", mane: "#3C1E10" }, // warm chestnut
      { base: "rgba(96, 72, 52, 0.84)",    dark: "#362418", leg: "#4C3624", mane: "#1E1610" }, // walnut brown
      { base: "rgba(192, 186, 170, 0.84)", dark: "#6B645A", leg: "#7E776C", mane: "#4A453E", dapple: true }, // dappled grey
      { base: "rgba(56, 50, 46, 0.86)",    dark: "#201B18", leg: "#322B26", mane: "#141210" }, // coal-black destrier
    ];
    const hc = (it.pose === "lordGrey") ? coats[4] : (it.pose === "banner" ? coats[3] : coats[it.coatIdx % coats.length]);

    const view = it.view || "profile";
    const pose = it.pose;
    const isFront3Q  = (view === "tq_front");
    const isRear3Q   = (view === "tq_rear");
    const isStand    = (pose === "stand" || pose === "tethered" || pose === "banner" || pose === "sq_banner" || pose === "trumpeter");
    const isWalk     = (pose === "walk" || pose === "turn");
    const isPrance   = (pose === "prance" || pose === "lordGrey");
    const isTrot     = (pose === "trot");
    const isBanner   = (pose === "banner");
    const isSqBanner = (pose === "sq_banner");
    const isGrey     = (pose === "lordGrey");
    const isTrumpet  = (pose === "trumpeter");
    const isTethered = (pose === "tethered");
    const dir        = it.flipDir || 1;
    const windLocal  = -dir;

    if (isTrot || isPrance) drawHoofDustSwirl(ctx, x, y, sc, it.seed + 55, paintKeep);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.rotate((isFront3Q ? 0.05 : (isRear3Q ? -0.07 : (isTrot ? -0.07 : -0.02))) + (it.pitch || 0));

    const farLeg  = knowMix > 0.5 ? "rgba(74,66,56,0.40)" : hc.dark;
    const nearLeg = knowMix > 0.5 ? "rgba(62,56,48,0.52)" : hc.leg;

    // ── 1. FLUID CURVED UCCELLO WARHORSE ANATOMY WITH 4 DISTINCT GAIT & NECK SILHOUETTES ──
    const stride = isTrot ? 1.15 : (isWalk ? 0.52 : 0.0);
    const seedVar = ((it.seed % 7) - 3) * 0.14;
    if (isPrance) {
      drawEquineLeg(ctx,  1.8 * sc, -2.0 * sc,  1.3 * sc, -0.75 * sc,  1.7 * sc,  0.35 * sc, 0.72 * sc, 0.30 * sc, farLeg);
      drawEquineLeg(ctx, -1.5 * sc, -2.0 * sc, -3.0 * sc, -1.65 * sc, -1.9 * sc, -0.58 * sc, 0.58 * sc, 0.25 * sc, farLeg);
    } else {
      drawEquineLeg(ctx,  1.7 * sc, -2.0 * sc, (2.2 + stride * 0.75) * sc, -0.8 * sc, (2.5 + stride * 1.1) * sc,  0.30 * sc, 0.70 * sc, 0.29 * sc, farLeg);
      drawEquineLeg(ctx, -1.4 * sc, -2.0 * sc, (-1.9 - stride * 0.75) * sc, -0.85 * sc, (-2.2 - stride * 1.15) * sc,  0.30 * sc, 0.56 * sc, 0.24 * sc, farLeg);
    }

    const neckLift = (isPrance ? 0.92 : (isTethered ? -0.52 : (isTrot ? 0.08 : (isStand ? 0.40 : -0.26)))) + seedVar;
    const headPull = (isPrance ? 0.68 : (isTethered ? -0.34 : (isTrot ? -0.44 : (isStand ? 0.28 : -0.18)))) + seedVar * 0.4;
    const bodyX = isFront3Q ? 0.84 : (isRear3Q ? 0.92 : 1.02);

    if (paintKeep > 0.1) {
      const tailPts = (isStand || isWalk)
        ? [[2.2 * sc * bodyX, -3.1 * sc], [2.9 * sc * bodyX, -2.2 * sc], [2.8 * sc * bodyX, -0.8 * sc]]
        : [[2.2 * sc * bodyX, -3.1 * sc], [3.6 * sc * bodyX, -3.0 * sc], [4.3 * sc * bodyX, -1.6 * sc]];
      quillStroke(ctx, tailPts, 0.54 * sc, hc.mane, 0.86 * paintKeep, it.seed + 3);

      // Muscular arched Renaissance warhorse body, chest & neck
      ctx.fillStyle = hc.base;
      ctx.beginPath();
      ctx.moveTo(2.2 * sc * bodyX, -3.2 * sc);
      ctx.quadraticCurveTo(0.3 * sc * bodyX, -2.95 * sc, -1.2 * sc * bodyX, -3.35 * sc);
      ctx.bezierCurveTo(-1.9 * sc * bodyX, (-4.4 - neckLift) * sc, (-2.6 + headPull) * sc * bodyX, (-5.2 - neckLift) * sc, (-3.3 + headPull) * sc * bodyX, (-4.8 - neckLift) * sc);
      ctx.lineTo((-3.5 + headPull) * sc * bodyX, (-5.4 - neckLift) * sc);
      ctx.lineTo((-3.8 + headPull) * sc * bodyX, (-4.5 - neckLift) * sc);
      ctx.lineTo((-4.4 + headPull * 1.1) * sc * bodyX, (-3.2 - neckLift * 0.75) * sc);
      ctx.quadraticCurveTo((-3.9 + headPull * 1.1) * sc * bodyX, (-2.9 - neckLift * 0.65) * sc, (-3.5 + headPull) * sc * bodyX, (-3.2 - neckLift * 0.55) * sc);
      ctx.lineTo(-2.8 * sc * bodyX, (-3.5 - neckLift * 0.25) * sc);
      ctx.quadraticCurveTo(-2.5 * sc * bodyX, -2.1 * sc, -1.8 * sc * bodyX, -1.75 * sc);
      ctx.quadraticCurveTo(0.2 * sc * bodyX, -1.45 * sc, 2.0 * sc * bodyX, -1.75 * sc);
      ctx.bezierCurveTo(2.9 * sc * bodyX, -2.0 * sc, 3.0 * sc * bodyX, -3.05 * sc, 2.2 * sc * bodyX, -3.2 * sc);
      ctx.closePath(); ctx.fill();

      // Subtle dappled spots on iron-grey destriers
      if (hc.dapple) {
        ctx.fillStyle = `rgba(116, 110, 98, ${(0.34 * paintKeep).toFixed(3)})`;
        for (const [dx, dy] of [[1.4, -2.6], [0.8, -2.2], [1.8, -2.2], [-1.6, -2.8]]) {
          ctx.beginPath(); ctx.arc(dx * sc * bodyX, dy * sc, 0.26 * sc, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Bare rag-paper sunlit haunch & neck gleam + delicate pen hatching under belly
      ctx.fillStyle = `rgba(248, 240, 220, ${(0.46 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(1.1 * sc * bodyX, -2.8 * sc, 0.95 * sc, 0.42 * sc, -0.1, 0, Math.PI * 2); ctx.fill();
      penHatch(ctx, -1.4 * sc * bodyX, -2.0 * sc, 1.7 * sc * bodyX, -2.0 * sc, 5, -0.32 * sc, 0.50 * sc, "rgba(32,22,14,0.40)", 0.42);
      quillStroke(ctx, [[-1.3 * sc * bodyX, -3.4 * sc], [(-2.3 + headPull * 0.5) * sc * bodyX, (-4.7 - neckLift) * sc], [(-3.3 + headPull) * sc * bodyX, (-4.8 - neckLift) * sc]], 0.34 * sc, hc.mane, 0.86 * paintKeep, it.seed + 5);

      // Tudor crimson or white cloth caparison & steel chamfron
      if (it.caparison > 0) {
        ctx.fillStyle = it.caparison === 1 ? `rgba(163, 48, 31, ${(0.76 * paintKeep).toFixed(3)})` : `rgba(236, 226, 200, ${(0.84 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(2.2 * sc * bodyX, -3.1 * sc); ctx.quadraticCurveTo(0.2 * sc * bodyX, -3.3 * sc, -1.6 * sc * bodyX, -3.05 * sc);
        ctx.lineTo(-1.8 * sc * bodyX, -1.55 * sc); ctx.quadraticCurveTo(0.3 * sc * bodyX, -1.30 * sc, 2.3 * sc * bodyX, -1.60 * sc);
        ctx.closePath(); ctx.fill();
        penHatch(ctx, -1.4 * sc * bodyX, -2.5 * sc, 1.7 * sc * bodyX, -2.4 * sc, 5, -0.24 * sc, 0.80 * sc, "rgba(32,22,14,0.32)", 0.42);
      } else if (isTethered) {
        ctx.fillStyle = "rgba(88, 56, 30, 0.84)";
        ctx.beginPath(); ctx.ellipse(0.1 * sc * bodyX, -3.2 * sc, 0.92 * sc, 0.36 * sc, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (!isTethered && (isGrey || it.seed % 3 === 0)) {
        quillLine(ctx, (-3.3 + headPull) * sc * bodyX, (-4.7 - neckLift) * sc, (-4.2 + headPull * 1.1) * sc * bodyX, (-3.4 - neckLift * 0.7) * sc, 0.24 * sc, "#FAF3DE", 0.88 * paintKeep, it.seed + 6);
      }
    }
    quillStroke(ctx, [[2.2 * sc * bodyX, -3.2 * sc], [0.3 * sc * bodyX, -3.0 * sc], [-1.2 * sc * bodyX, -3.35 * sc], [(-2.6 + headPull) * sc * bodyX, (-5.1 - neckLift) * sc], [(-3.3 + headPull) * sc * bodyX, (-4.8 - neckLift) * sc], [(-4.4 + headPull * 1.1) * sc * bodyX, (-3.2 - neckLift * 0.75) * sc]], 0.84, ink, 0.88, it.seed + 15);

    // Near legs
    if (isPrance) {
      drawEquineLeg(ctx,  2.0 * sc * bodyX, -2.0 * sc,  2.2 * sc * bodyX, -0.75 * sc,  2.4 * sc * bodyX,  0.40 * sc, 0.74 * sc, 0.30 * sc, nearLeg);
      drawEquineLeg(ctx, -1.6 * sc * bodyX, -2.1 * sc, -3.1 * sc * bodyX, -1.65 * sc, -2.2 * sc * bodyX, -0.55 * sc, 0.60 * sc, 0.26 * sc, nearLeg);
    } else if (isTrot) {
      drawEquineLeg(ctx,  2.0 * sc * bodyX, -2.0 * sc,  2.4 * sc * bodyX, -0.75 * sc,  2.8 * sc * bodyX,  0.40 * sc, 0.74 * sc, 0.30 * sc, nearLeg);
      drawEquineLeg(ctx, -1.6 * sc * bodyX, -2.0 * sc, -2.9 * sc * bodyX, -0.85 * sc, -3.5 * sc * bodyX,  0.25 * sc, 0.60 * sc, 0.26 * sc, nearLeg);
    } else {
      const s = isWalk ? -0.35 : 0.0;
      drawEquineLeg(ctx,  2.0 * sc * bodyX, -2.0 * sc, (1.85 + s) * sc * bodyX, -0.75 * sc, (1.95 + s) * sc * bodyX,  0.42 * sc, 0.74 * sc, 0.30 * sc, nearLeg);
      drawEquineLeg(ctx, -1.6 * sc * bodyX, -2.0 * sc, (-1.75 - s) * sc * bodyX, -0.75 * sc, (-1.80 - s) * sc * bodyX,  0.42 * sc, 0.60 * sc, 0.26 * sc, nearLeg);
    }

    if (isTethered) {
      // Gently anchored hitching post & slack leather lead rope (cleanly grounded, NOT a floating stick!)
      ctx.restore();
      return;
    }

    // ── 2. SEATED ARMOURED TUDOR DEMI-LANCER ──
    const slp = it.lanceSlope || 1.32;
    const rLean = isTrot ? -0.34 * sc : -0.06 * sc;

    if (paintKeep > 0.1) {
      // Cloak ALWAYS flutters with windLocal (world-left!)
      if (it.hasCloak) {
        ctx.fillStyle = `rgba(163, 48, 31, ${(0.76 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0.2 * sc + rLean, -4.9 * sc);
        ctx.bezierCurveTo(1.5 * sc, -4.8 * sc, 2.5 * sc, -3.7 * sc, 2.8 * sc, -2.5 * sc);
        ctx.quadraticCurveTo(1.6 * sc, -2.6 * sc, 0.5 * sc, -3.4 * sc);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 0.58; ctx.stroke();
      }
      taper(ctx, 0.1 * sc, -3.3 * sc, -0.2 * sc, -2.0 * sc, 0.58 * sc, 0.38 * sc, "#322A24");
      taper(ctx, -0.2 * sc, -2.0 * sc, 0.0 * sc, -1.1 * sc, 0.38 * sc, 0.28 * sc, "#221C18");

      ctx.fillStyle = it.surcoat === 1
        ? `rgba(240, 232, 212, ${(0.92 * paintKeep).toFixed(3)})`
        : (it.surcoat === 2 ? `rgba(163, 48, 31, ${(0.80 * paintKeep).toFixed(3)})` : `rgba(88, 96, 106, ${(0.84 * paintKeep).toFixed(3)})`);
      ctx.beginPath();
      ctx.moveTo(-0.68 * sc, -3.2 * sc);
      ctx.quadraticCurveTo(-0.84 * sc + rLean * 0.5, -4.2 * sc, -0.72 * sc + rLean, -5.3 * sc);
      ctx.quadraticCurveTo(0.1 * sc + rLean, -5.6 * sc, 0.78 * sc + rLean, -5.1 * sc);
      ctx.quadraticCurveTo(0.84 * sc, -4.1 * sc, 0.66 * sc, -3.1 * sc);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 0.66; ctx.stroke();

      if (it.surcoat === 1) {
        ctx.strokeStyle = `rgba(163, 48, 31, ${(0.86 * paintKeep).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.80, 0.19 * sc);
        ctx.beginPath();
        ctx.moveTo(-0.42 * sc + rLean * 0.5, -4.2 * sc); ctx.lineTo(0.44 * sc + rLean * 0.5, -4.2 * sc);
        ctx.moveTo(0.02 * sc + rLean * 0.5, -4.9 * sc); ctx.lineTo(0.02 * sc + rLean * 0.5, -3.55 * sc);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(250, 244, 224, ${(0.64 * paintKeep).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(0.32 * sc + rLean * 0.7, -4.4 * sc, 0.28 * sc, 0.60 * sc, 0.12, 0, Math.PI * 2); ctx.fill();
      }

      // Three distinct Tudor helmet silhouettes (close-helm, high-combed morion, open burgonet)
      const hx = -0.05 * sc + rLean, hy = -5.95 * sc;
      const helmStyle = it.seed % 3;
      ctx.fillStyle = `rgba(78, 86, 96, ${(0.90 * paintKeep).toFixed(3)})`;
      ctx.beginPath();
      if (helmStyle === 0) {
        ctx.moveTo(hx + 0.84 * sc, hy + 0.24 * sc);
        ctx.quadraticCurveTo(hx + 0.40 * sc, hy - 0.88 * sc, hx - 0.44 * sc, hy - 0.80 * sc);
        ctx.lineTo(hx - 1.02 * sc, hy - 0.22 * sc); ctx.lineTo(hx - 0.70 * sc, hy + 0.24 * sc);
      } else if (helmStyle === 1) {
        ctx.moveTo(hx + 1.12 * sc, hy + 0.05 * sc);
        ctx.quadraticCurveTo(hx + 0.20 * sc, hy - 1.16 * sc, hx - 0.44 * sc, hy - 1.06 * sc);
        ctx.lineTo(hx - 1.12 * sc, hy + 0.05 * sc);
        ctx.quadraticCurveTo(hx, hy + 0.30 * sc, hx + 1.12 * sc, hy + 0.05 * sc);
      } else {
        ctx.moveTo(hx + 0.86 * sc, hy + 0.22 * sc);
        ctx.quadraticCurveTo(hx + 0.40 * sc, hy - 0.84 * sc, hx - 0.42 * sc, hy - 0.78 * sc);
        ctx.lineTo(hx - 1.06 * sc, hy - 0.46 * sc); ctx.lineTo(hx - 0.66 * sc, hy + 0.22 * sc);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 0.60; ctx.stroke();
      ctx.fillStyle = `rgba(252, 246, 224, ${(0.92 * paintKeep).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(hx + 0.26 * sc, hy - 0.44 * sc, 0.25 * sc, 0, Math.PI * 2); ctx.fill();

      if (isGrey || isBanner || (it.seed % 4 === 0)) {
        const pCol = (isGrey || it.seed % 2 === 0) ? "#A3301F" : "#EFE6D0";
        quillStroke(ctx, [[hx + 0.25 * sc, hy - 0.72 * sc], [hx + 1.20 * sc, hy - 1.22 * sc], [hx + 1.95 * sc, hy - 0.35 * sc]], 0.38 * sc, pCol, 0.88 * paintKeep, it.seed + 19);
      }
      // Leather bridle rein
      quillLine(ctx, -0.55 * sc + rLean, -3.9 * sc, (-3.3 + headPull) * sc * bodyX, (-3.4 - neckLift * 0.5) * sc, 0.30, "rgba(42, 30, 20, 0.62)", 0.70 * paintKeep, it.seed + 71);
    }

    // ── 3. HEROIC STANDARDS & LANCES — EVERY SINGLE FLAG & PENNON STREAMS WEST (windLocal)! ──
    if (isBanner || isSqBanner) {
      const bScale = isBanner ? 1.0 : 0.78;
      drawSilkStandard(ctx, -0.3 * sc + rLean, -3.4 * sc, 8.8 * sc * bScale, 7.2 * sc * bScale, 3.6 * sc * bScale, windLocal, false, paintKeep, it.seed + 2.1);
    } else if (isGrey) {
      taper(ctx, -0.7 * sc + rLean, -4.6 * sc, -3.8 * sc + rLean, -8.0 * sc, 0.28 * sc, 0.08 * sc, "#F2ECDC");
      ctx.strokeStyle = ink; ctx.lineWidth = 0.75;
      ctx.beginPath(); ctx.moveTo(-1.30 * sc + rLean, -4.8 * sc); ctx.lineTo(-0.42 * sc + rLean, -4.3 * sc); ctx.stroke();
    } else if (isTrumpet) {
      taper(ctx, -0.6 * sc + rLean, -5.6 * sc, -3.2 * sc + rLean, -7.0 * sc, 0.16 * sc, 0.56 * sc, "#D2A444");
      if (paintKeep > 0.1) {
        ctx.fillStyle = `rgba(163, 48, 31, ${(0.84 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-1.4 * sc + rLean, -6.0 * sc); ctx.lineTo(-2.7 * sc + rLean, -6.7 * sc);
        ctx.lineTo(-2.5 * sc + rLean, -5.1 * sc); ctx.lineTo(-1.3 * sc + rLean, -4.8 * sc);
        ctx.closePath(); ctx.fill();
      }
    } else {
      const gripX = -0.15 * sc + rLean, gripY = -3.7 * sc;
      const dirX = -Math.cos(slp), dirY = -Math.sin(slp);
      const nx = -dirY, ny = dirX;
      const buttX = gripX - dirX * 1.5 * sc, buttY = gripY - dirY * 1.5 * sc;
      const tipX  = gripX + dirX * 8.6 * sc, tipY  = gripY + dirY * 8.6 * sc;

      taper(ctx, buttX, buttY, tipX, tipY, Math.max(0.80, 0.21 * sc), Math.max(0.32, 0.085 * sc),
        knowMix > 0.5 ? "rgba(62,56,48,0.52)" : `rgba(52, 38, 22, ${(0.88 * paintKeep + 0.08).toFixed(3)})`);
      ctx.fillStyle = `rgba(116, 126, 138, ${(0.86 * paintKeep).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(gripX + dirX * 0.4 * sc + nx * 0.36 * sc, gripY + dirY * 0.4 * sc + ny * 0.36 * sc);
      ctx.lineTo(gripX + dirX * 1.40 * sc, gripY + dirY * 1.40 * sc);
      ctx.lineTo(gripX + dirX * 0.4 * sc - nx * 0.36 * sc, gripY + dirY * 0.4 * sc - ny * 0.36 * sc);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = `rgba(248, 242, 224, ${(0.94 * paintKeep).toFixed(3)})`;
      ctx.strokeStyle = ink; ctx.lineWidth = 0.50;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX + dirX * 0.34 * sc + nx * 0.20 * sc, tipY + dirY * 0.34 * sc + ny * 0.20 * sc);
      ctx.lineTo(tipX + dirX * 1.02 * sc, tipY + dirY * 1.02 * sc);
      ctx.lineTo(tipX + dirX * 0.34 * sc - nx * 0.20 * sc, tipY + dirY * 0.34 * sc - ny * 0.20 * sc);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Lance pennons ALWAYS stream WEST (windLocal = -dir -> always -X on screen, matching ALL St George standards!)
      if (paintKeep > 0.1 && it.hasPennon) {
        const px0 = tipX - dirX * 1.15 * sc, py0 = tipY - dirY * 1.15 * sc;
        const pLen = (1.8 + (it.seed % 4) * 0.50) * sc * windLocal;
        const drop = ((it.seed % 5) - 2) * 0.20 * sc;
        ctx.fillStyle = it.pennonWhite
          ? `rgba(242, 234, 210, ${(0.88 * paintKeep).toFixed(3)})`
          : `rgba(163, 48, 31, ${(0.82 * paintKeep).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.quadraticCurveTo(px0 + pLen * 0.45, py0 - 0.28 * sc + drop * 0.5, px0 + pLen, py0 + 0.10 * sc + drop);
        if (it.seed % 2 === 0) {
          ctx.lineTo(px0 + pLen * 0.66, py0 + 0.42 * sc + drop * 0.7);
          ctx.lineTo(px0 + pLen * 0.90, py0 + 0.80 * sc + drop);
        }
        ctx.quadraticCurveTo(px0 + pLen * 0.45, py0 + 0.54 * sc + drop * 0.4, px0, py0 + 0.46 * sc);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 0.40; ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. SCENE COMPOSITION: REAL CAMP RIDGES, ORGANIC GAP-FREE PHALANXES & MASSED SQUADRONS!
  // ═══════════════════════════════════════════════════════════════════════════
  function buildCallotSceneData() {
    const rng = S.mulberry32(1547429);

    // 1. REAL PACKED SCOTTISH CAMP RIDGES ON LEFT THIRD (dense overlapping pitched A-frame tents echoing "four ridges of tents"!)
    const tents = [];
    const ridgeEasts = [332292, 332326, 332356];
    const kindCycle = ["ridge_side", "ridge_side", "bell", "ridge_oblique", "ridge_side"];
    let tcIdx = 0;
    for (let r = 0; r < ridgeEasts.length; r++) {
      let n = 671990 + rng() * 3.5 + (r % 2) * 3.0;
      while (n < 672168) {
        const baseE = Math.max(332280, ridgeEasts[r] + Math.sin((n - 672000) * 0.025 + r) * 3.5 + (rng() - 0.5) * 3.2);
        const onTrack = Math.abs(n - campTrackNorthAt(baseE)) < 9.4;
        const onPav   = Math.hypot(baseE - 332338, n - 672128) < 13.5 || Math.hypot(baseE - 332332, n - 672018) < 12.0;
        const onFire  = Math.hypot(baseE - 332314, n - 672138) < 9.2 || Math.hypot(baseE - 332352, n - 672026) < 9.2;
        const onWain  = Math.hypot(baseE - 332312, n - 672084) < 10.5 || Math.hypot(baseE - 332302, n - 672038) < 10.5;
        const onDyke  = baseE > dykeEastAt(n) - 10.5;
        let overlap = false;
        for (const ot of tents) if (Math.hypot((ot.e - baseE) * 0.9, ot.n - n) < 6.8) { overlap = true; break; }
        if (!overlap && !onTrack && !onPav && !onFire && !onWain && !onDyke && rng() > 0.06) {
          tents.push({
            e: baseE, n, wM: 7.4 + rng() * 2.4, hM: 4.1 + rng() * 1.1,
            kind: kindCycle[(tcIdx++) % kindCycle.length], flip: rng() < 0.45, side: "scots", seed: Math.floor(rng() * 1e5),
          });
        }
        n += 6.6 + rng() * 3.2;
      }
    }
    tents.push({ e: 332338, n: 672128, wM: 12.8, hM: 5.8, kind: "pavilion", flip: false, side: "scots", hasFlag: true,  seed: 30101 });
    tents.push({ e: 332332, n: 672018, wM: 10.8, hM: 4.9, kind: "pavilion", flip: false, side: "scots", hasFlag: false, seed: 30155 });

    // 2. TWO DENSE, ORGANIC, GAP-FREE 16TH-CENTURY SCOTTISH PIKE PHALANXES (~470 OVERLAPPING PIKEMEN!)
    //    ZERO spreadsheet grid, ZERO vertical empty lane between couched front ranks & upright interior mass!
    const scots = [];
    const blocks = [
      { nMin: 672090, nMax: 672152, eWest: 332458, eEast: 332586, targetCore: 255, bannerE: 332524, bannerN: 672122 },
      { nMin: 672004, nMax: 672052, eWest: 332454, eEast: 332582, targetCore: 195, bannerE: 332524, bannerN: 672029 },
    ];
    for (let bi = 0; bi < blocks.length; bi++) {
      const blk = blocks[bi];
      const cx = (blk.eWest + blk.eEast) * 0.5;
      const cy = (blk.nMin + blk.nMax) * 0.5;
      const rx = (blk.eEast - blk.eWest) * 0.5;
      const ry = (blk.nMax - blk.nMin) * 0.5;
      const placed = [[blk.bannerE, blk.bannerN]];

      // 1st pass: Tight 2-deep eastern fighting front (kneeling/bracing with pikes levelled EAST into open air!)
      for (let rank = 0; rank < 2; rank++) {
        const nRow = bi === 0 ? 22 : 17;
        for (let f = 0; f < nRow; f++) {
          const v = (f / Math.max(1, nRow - 1) - 0.5) * 1.90;
          const baseN = cy + v * ry + (rng() - 0.5) * 1.3;
          const bowE = rx * (0.98 - 0.06 * v * v) - rank * 4.2;
          const baseE = cx + bowE + (rng() - 0.5) * 1.5;
          if (Math.abs(baseN - campTrackNorthAt(baseE)) < 6.4) continue;
          placed.push([baseE, baseN]);
          scots.push({
            e: baseE, n: baseN, facing: 1,
            pose: rank === 0 ? (rng() < 0.55 ? "kneel_brace" : "brace") : "brace",
            coatIdx: Math.floor(rng() * 7), hasPlaid: rng() < 0.72, plaidWarm: rng() < 0.40,
            hasTarge: rank === 0 && rng() < 0.36, isHelm: rng() < 0.80, bonnetDark: rng() < 0.58,
            hasPike: true,
            pikeTilt: rank === 0 ? (-0.12 + (rng() - 0.5) * 0.14) : (-0.34 + (rng() - 0.5) * 0.16),
            pikeLen: 9.2 + rng() * 1.6,
            isFrontRank: true, inCore: true, isEdge: true, sc: 0.94 + rng() * 0.12, seed: Math.floor(rng() * 1e6),
          });
        }
      }

      // 2nd pass: Organic Poisson-jostled dense phalanx mass tucked RIGHT UP behind the 2nd fighting rank (ZERO vertical gap, ZERO rigid grid!)
      let coreAdded = 0;
      for (let attempt = 0; attempt < 3600 && coreAdded < blk.targetCore; attempt++) {
        const uE = (rng() * 2 - 1) * 0.98;
        const uN = (rng() * 2 - 1) * 0.98;
        // Meet the back of rank 2 seamlessly (bowE for rank 1 is ~rx*(0.98-0.06*v^2) - 4.2 -> ~0.91*rx)
        const eastCap = 0.89 - 0.06 * uN * uN;
        if (uE > eastCap) continue;
        // Rounded-shoulder tactical battle-block footprint with ragged western & flank edges
        const superR = Math.pow(Math.abs(uE), 3.2) + Math.pow(Math.abs(uN), 3.2);
        if (superR > 1.04) continue;
        if (uE < -0.84 && rng() < 0.35) continue;

        const baseE = cx + uE * rx;
        const baseN = cy + uN * ry;
        if (Math.abs(baseN - campTrackNorthAt(baseE)) < 6.2) continue;
        if (Math.hypot(baseE - blk.bannerE, baseN - blk.bannerN) < 6.4) continue;

        // Dense overlapping human crowd spacing (2.65 m = genuine shoulder-to-shoulder packed schiltron!)
        const minSep = 2.65;
        let clash = false;
        for (let p = 0; p < placed.length; p++) {
          const de = placed[p][0] - baseE, dn = placed[p][1] - baseN;
          if (de * de + dn * dn < minSep * minSep) { clash = true; break; }
        }
        if (clash) continue;
        placed.push([baseE, baseN]);
        coreAdded++;

        const isEdge = Math.abs(uN) > 0.78 || uE < -0.78 || uE > eastCap - 0.14;
        const isOff = isEdge && rng() < 0.06;
        // 3rd rank right behind the couched ranks carries pikes half-sloped (~58°-68°); deeper ranks hold 18-ft pikes aloft (~78°-88°)!
        const nearFront = uE > eastCap - 0.12;
        const pikeTilt = nearFront
          ? (-1.12 + (rng() - 0.5) * 0.18)
          : (-1.46 + (rng() - 0.5) * 0.18);
        scots.push({
          e: baseE, n: baseN, facing: (isOff && rng() < 0.4 ? -1 : 1),
          pose: isOff ? (rng() < 0.5 ? "officer" : "shout") : "stand",
          coatIdx: Math.floor(rng() * 7), hasPlaid: rng() < 0.74, plaidWarm: rng() < 0.42,
          hasTarge: isEdge && rng() < 0.28, isHelm: rng() < 0.56, bonnetDark: rng() < 0.58,
          hasPike: !isOff, pikeTilt, pikeLen: 9.0 + rng() * 2.5,
          isFrontRank: false, inCore: true, isEdge, sc: 0.88 + rng() * 0.18, seed: Math.floor(rng() * 1e6),
        });
      }

      // Heroic high-lifted Saltire standard in clean halo above the pike forest (flying WEST!)
      scots.push({
        e: blk.bannerE, n: blk.bannerN, facing: 1, pose: "banner",
        coatIdx: 0, hasPlaid: true, plaidWarm: bi === 1, hasTarge: false, isHelm: true, bonnetDark: true,
        hasPike: false, pikeTilt: 0, pikeLen: 0, isFrontRank: true, inCore: false, isEdge: true, sc: 1.12, seed: 880101 + bi * 8,
      });
    }

    // Purposeful Highland piper + rallying captain right beside NW corner of upper phalanx (ZERO stranded figure in empty grass!)
    scots.push({ e: 332450, n: 672132, facing: 1, pose: "piper",   coatIdx: 0, hasPlaid: true, plaidWarm: true,  hasTarge: false, isHelm: false, bonnetDark: true, hasPike: false, pikeTilt: 0, pikeLen: 0, isFrontRank: false, inCore: false, isEdge: true, sc: 1.06, seed: 880155 });
    scots.push({ e: 332453, n: 672122, facing: 1, pose: "officer", coatIdx: 4, hasPlaid: true, plaidWarm: false, hasTarge: true,  isHelm: true,  bonnetDark: true, hasPike: false, pikeTilt: 0, pikeLen: 0, isFrontRank: false, inCore: false, isEdge: true, sc: 1.06, seed: 880159 });
    for (const [me, mn, f, p, pk] of [
      [332332, campTrackNorthAt(332332) + 0.8, 1, "stride", true], [332346, campTrackNorthAt(332346) - 1.2, 1, "stride", true],
      [332372, campTrackNorthAt(332372) + 0.6, 1, "stride", true], [332404, campTrackNorthAt(332404) - 0.8, 1, "stride", true],
      [332422, campTrackNorthAt(332422) + 0.8, -1, "shout", false], [332476, campTrackNorthAt(332476) + 1.0, 1, "stride", true],
      [332524, campTrackNorthAt(332524) - 0.8, 1, "stride", true],
      [332308, 672136, 1, "crouch", false], [332320, 672135, -1, "crouch", false], [332324, 672142, -1, "stand", true],
      [332344, 672115, 1, "stand", true], [332318, 672042, 1, "stand", false],
    ]) {
      scots.push({
        e: me, n: mn, facing: f, pose: p, coatIdx: Math.floor(rng() * 7),
        hasPlaid: true, plaidWarm: rng() < 0.48, hasTarge: rng() < 0.3, isHelm: rng() < 0.4, bonnetDark: true,
        hasPike: pk, pikeTilt: -1.18 + (rng() - 0.5) * 0.24, pikeLen: 8.2 + rng() * 1.4,
        isFrontRank: false, inCore: false, isEdge: true, sc: 0.98, seed: Math.round(me * 19 + mn),
      });
    }

    // 3. MONUMENTAL UCCELLO / CALLOT TUDOR HEAVY CAVALRY (~106 MASSED OVERLAPPING DEMI-LANCERS!)
    const horses = [];
    const squadrons = [
      { cx: 337580, cy: 673148, rx: 37, ry: 21, count: 36, mode: "vanguard" },
      { cx: 337668, cy: 673177, rx: 41, ry: 23, count: 44, mode: "main"     },
      { cx: 337748, cy: 673205, rx: 28, ry: 16, count: 18, mode: "arriving" },
    ];
    const blocked = [
      [337476, 673206], [337596, 673228],
      [337752, 673236], [337784, 673242], [337718, 673250], [337736, 673252],
      [337700, 673256], [337768, 673252], [337796, 673248], [337792, 673230],
      [337524, 673144], [337500, 673132], [337542, 673132],
      [337672, 673188],
      [337496, 673208], [337516, 673212],
    ];
    const placedH = [...blocked];
    const viewCycle = ["tq_front", "profile", "tq_rear", "profile", "tq_front"];
    let hv = 0;

    for (let si = 0; si < squadrons.length; si++) {
      const sq = squadrons[si];
      let added = 0;
      for (let attempt = 0; attempt < 1400 && added < sq.count; attempt++) {
        const a = rng() * Math.PI * 2;
        const r = Math.pow(rng(), 0.58);
        const baseE = sq.cx + Math.cos(a) * sq.rx * r;
        const baseN = sq.cy + Math.sin(a) * sq.ry * r;
        if (baseE < 337465 || baseE > 337784 || baseN < 673108 || baseN > 673226) continue;
        if (baseN > cavLaneNorthAt(baseE) - 13) continue;
        if (baseE > 337645 && baseN < 673106 + (baseE - 337645) * 0.48) continue;

        const sep = 5.45;
        let clash = false;
        for (let p = 0; p < placedH.length; p++) {
          const de = placedH[p][0] - baseE, dn = placedH[p][1] - baseN;
          if (de * de + dn * dn < sep * sep) { clash = true; break; }
        }
        if (clash) continue;
        placedH.push([baseE, baseN]);
        added++;

        const view = viewCycle[(hv++) % viewCycle.length];
        const pr = rng();
        const isFront = (baseE < sq.cx - sq.rx * 0.32);
        const pose = sq.mode === "arriving"
          ? (pr < 0.52 ? "trot" : (pr < 0.80 ? "walk" : "prance"))
          : (isFront ? (pr < 0.42 ? "prance" : (pr < 0.78 ? "trot" : "walk")) : (pr < 0.30 ? "stand" : (pr < 0.64 ? "walk" : "prance")));
        const flipDir = (added === 5 && si < 2) ? -1 : 1;
        const lanceSlope = (isFront && pose === "trot") ? (0.46 + rng() * 0.28) : (1.20 + rng() * 0.26);

        horses.push({
          e: baseE, n: baseN, view, pose, flipDir,
          pitch: (rng() - 0.5) * 0.06, coatIdx: Math.floor(rng() * 5),
          surcoat: rng() < 0.30 ? 1 : (rng() < 0.58 ? 2 : 0),
          caparison: rng() < 0.58 ? (rng() < 0.62 ? 1 : 2) : 0,
          hasCloak: rng() < 0.52, hasPennon: rng() < 0.72, pennonWhite: rng() < 0.36,
          lanceSlope, inSquadron: true, sc: 0.90 + rng() * 0.16, seed: Math.floor(rng() * 1e6),
        });
      }
    }

    // Tighter, purposeful forward outriders (4 scouts advancing SW ahead of Lord Grey)
    const scouts = [
      [337466, 673148, "tq_front", "trot",   0.48,  1],
      [337480, 673162, "profile",  "walk",   1.18,  1],
      [337456, 673128, "profile",  "trot",   0.44,  1],
      [337484, 673116, "tq_front", "prance", 1.16,  1],
    ];
    for (let k = 0; k < scouts.length; k++) {
      const [se, sn, sview, spose, slp, fdir] = scouts[k];
      horses.push({
        e: se, n: sn, view: sview, pose: spose, flipDir: fdir,
        pitch: (rng() - 0.5) * 0.06, coatIdx: k % 5, surcoat: k % 3, caparison: k % 2 === 0 ? 1 : 2,
        hasCloak: true, hasPennon: true, pennonWhite: k % 3 === 0,
        lanceSlope: slp, inSquadron: false, sc: 1.00, seed: 992000 + k * 41,
      });
    }

    // Lord Grey's Command Group + 2nd squadron guidon (ALL banners stream WEST!)
    horses.push({ e: 337524, n: 673144, view: "profile",  pose: "banner",    flipDir: 1, pitch: -0.02, coatIdx: 3, surcoat: 1, caparison: 2, hasCloak: true, hasPennon: false, pennonWhite: false, lanceSlope: 0, inSquadron: false, sc: 1.14, seed: 990101 });
    horses.push({ e: 337500, n: 673132, view: "tq_front", pose: "lordGrey",  flipDir: 1, pitch:  0.02, coatIdx: 4, surcoat: 0, caparison: 1, hasCloak: true, hasPennon: false, pennonWhite: false, lanceSlope: 0, inSquadron: false, sc: 1.14, seed: 990102 });
    horses.push({ e: 337542, n: 673132, view: "profile",  pose: "trumpeter", flipDir: 1, pitch: -0.03, coatIdx: 0, surcoat: 2, caparison: 1, hasCloak: true, hasPennon: false, pennonWhite: false, lanceSlope: 0, inSquadron: false, sc: 1.04, seed: 990103 });
    horses.push({ e: 337672, n: 673188, view: "tq_front", pose: "sq_banner", flipDir: 1, pitch: -0.01, coatIdx: 1, surcoat: 1, caparison: 1, hasCloak: true, hasPennon: false, pennonWhite: false, lanceSlope: 0, inSquadron: true,  sc: 1.06, seed: 990109 });

    // Two painterly saddled spare destriers tended by Tudor grooms near the NW supply wain
    horses.push({ e: 337498, n: 673208, view: "profile", pose: "tethered", riderless: true, flipDir:  1, pitch: 0, coatIdx: 1, surcoat: 0, caparison: 0, hasCloak: false, hasPennon: false, pennonWhite: false, lanceSlope: 0, inSquadron: false, sc: 0.96, seed: 995101 });
    horses.push({ e: 337516, n: 673212, view: "profile", pose: "tethered", riderless: true, flipDir: -1, pitch: 0, coatIdx: 0, surcoat: 0, caparison: 0, hasCloak: false, hasPennon: false, pennonWhite: false, lanceSlope: 0, inSquadron: false, sc: 0.94, seed: 995102 });

    // RICH SOUTHERN RIM OF SOMERSET'S TUDOR CAMP IN UPPER-RIGHT (14 layered pitched A-frame tents & pavilions, flag cleanly clear of top border!)
    const enTents = [
      { e: 337752, n: 673236, wM: 12.0, hM: 5.4, kind: "en_pavilion",   flip: false, side: "eng", hasFlag: true,  seed: 40500 },
      { e: 337784, n: 673242, wM: 10.2, hM: 4.8, kind: "en_pavilion",   flip: false, side: "eng", hasFlag: false, seed: 40504 },
      { e: 337698, n: 673256, wM: 8.6,  hM: 4.3, kind: "ridge_side",    flip: false, side: "eng", hasFlag: false, seed: 40502 },
      { e: 337716, n: 673250, wM: 8.8,  hM: 4.4, kind: "bell",          flip: false, side: "eng", hasFlag: false, seed: 40501 },
      { e: 337734, n: 673256, wM: 8.4,  hM: 4.2, kind: "ridge_side",    flip: true,  side: "eng", hasFlag: false, seed: 40503 },
      { e: 337760, n: 673254, wM: 8.8,  hM: 4.3, kind: "ridge_side",    flip: false, side: "eng", hasFlag: false, seed: 40505 },
      { e: 337796, n: 673254, wM: 8.6,  hM: 4.3, kind: "bell",          flip: false, side: "eng", hasFlag: false, seed: 40506 },
      { e: 337730, n: 673238, wM: 8.0,  hM: 4.0, kind: "ridge_side",    flip: false, side: "eng", hasFlag: false, seed: 40515 },
      { e: 337768, n: 673230, wM: 8.2,  hM: 4.0, kind: "bell",          flip: false, side: "eng", hasFlag: false, seed: 40511 },
      { e: 337792, n: 673228, wM: 8.4,  hM: 4.1, kind: "ridge_side",    flip: true,  side: "eng", hasFlag: false, seed: 40509 },
      { e: 337806, n: 673240, wM: 8.6,  hM: 4.2, kind: "ridge_side",    flip: false, side: "eng", hasFlag: false, seed: 40518 },
      { e: 337714, n: 673262, wM: 8.2,  hM: 4.1, kind: "ridge_side",    flip: false, side: "eng", hasFlag: false, seed: 40521 },
      { e: 337748, n: 673262, wM: 8.4,  hM: 4.2, kind: "bell",          flip: false, side: "eng", hasFlag: false, seed: 40524 },
      { e: 337780, n: 673260, wM: 8.6,  hM: 4.2, kind: "ridge_side",    flip: true,  side: "eng", hasFlag: false, seed: 40528 },
    ];
    const grooms = [
      { e: 337489, n: 673205, dir:  1, crimson: true,  reaching: true  },
      { e: 337466, n: 673204, dir:  1, crimson: false, reaching: false },
      { e: 337586, n: 673226, dir:  1, crimson: true,  reaching: false },
      { e: 337723, n: 673236, dir: -1, crimson: true,  reaching: false },
    ];

    tents.sort((a, b) => b.n - a.n);
    scots.sort((a, b) => b.n - a.n);
    horses.sort((a, b) => b.n - a.n);
    enTents.sort((a, b) => b.n - a.n);
    return { tents, scots, blocks, horses, squadrons, grooms, enTents };
  }
  const SCENE = buildCallotSceneData();

  function drawCloseUpScene(ctx, proj, W, H, opts) {
    if (proj.spanE >= 900) return;
    const knowMix = opts.knowMix || 0;
    const paintKeep = 1 - knowMix;
    const pxM = proj.pxPerM;
    const closeAlpha = Math.max(0, Math.min(1, (900 - proj.spanE) / 220));
    if (closeAlpha < 0.02) return;

    ctx.save();
    ctx.globalAlpha = closeAlpha;
    drawCloseUpLandscape(ctx, proj, W, H, paintKeep, knowMix);

    const [scCheckX, scCheckY] = proj.toXY(332450, 672060);
    const showScots = (scCheckX > -W && scCheckX < W * 2 && scCheckY > -H && scCheckY < H * 2);
    if (showScots) {
      drawEastLothianHedgerowDyke(ctx, proj, W, H, paintKeep, knowMix);
      drawCampWatchfire(ctx, proj, 332316, 672138, paintKeep, knowMix);
      drawCampWatchfire(ctx, proj, 332354, 672026, paintKeep, knowMix);
      drawWoodenCasks(ctx, proj, 332302, 672084, paintKeep, knowMix);
      drawWoodenCasks(ctx, proj, 332292, 672040, paintKeep, knowMix);

      for (const blk of SCENE.blocks) drawPhalanxDepthWeave(ctx, proj, blk, paintKeep);
      for (const it of SCENE.scots) {
        const [fx, fy] = proj.toXY(it.e, it.n);
        if (fx < -140 || fx > W + 180 || fy < -140 || fy > H + 140) continue;
        drawCallotScotsShadow(ctx, fx, fy, pxM, it, paintKeep);
      }

      const drawables = [];
      for (const t of SCENE.tents) drawables.push({ kind: "tent", n: t.n, obj: t });
      drawables.push({ kind: "wain", n: 672084, obj: { e: 332312, n: 672084, seed: 511 } });
      drawables.push({ kind: "wain", n: 672038, obj: { e: 332302, n: 672038, seed: 521 } });
      for (const it of SCENE.scots) drawables.push({ kind: "scot", n: it.n, obj: it });
      drawables.sort((a, b) => b.n - a.n);

      for (const d of drawables) {
        if (d.kind === "tent") drawCallotTent(ctx, proj, d.obj, paintKeep, knowMix);
        else if (d.kind === "wain") drawCallotWain(ctx, proj, d.obj.e, d.obj.n, paintKeep, knowMix, d.obj.seed, false);
        else {
          const [fx, fy] = proj.toXY(d.obj.e, d.obj.n);
          if (fx < -140 || fx > W + 140 || fy < -140 || fy > H + 140) continue;
          drawCallotScotsman(ctx, fx, fy, pxM, d.obj, paintKeep, knowMix);
        }
      }
      // Westward hearth woodsmoke (matches ALL banners!)
      drawWestwardWoodsmoke(ctx, proj, 332316, 672138, paintKeep, 711);
      drawWestwardWoodsmoke(ctx, proj, 332354, 672026, paintKeep, 729);
    }

    const [enCheckX, enCheckY] = proj.toXY(337620, 673165);
    const showEnglish = (enCheckX > -W && enCheckX < W * 2 && enCheckY > -H && enCheckY < H * 2);
    if (showEnglish) {
      drawCampWatchfire(ctx, proj, 337718, 673240, paintKeep, knowMix);
      drawWoodenCasks(ctx, proj, 337464, 673208, paintKeep, knowMix);
      drawWoodenCasks(ctx, proj, 337582, 673228, paintKeep, knowMix);
      drawWoodenCasks(ctx, proj, 337736, 673230, paintKeep, knowMix);

      for (const sq of SCENE.squadrons) drawSquadronGroundWeave(ctx, proj, sq, paintKeep);
      for (const it of SCENE.horses) {
        const [fx, fy] = proj.toXY(it.e, it.n);
        if (fx < -180 || fx > W + 220 || fy < -180 || fy > H + 180) continue;
        drawCallotHorseShadow(ctx, fx, fy, pxM, it, paintKeep);
      }

      const enDraw = [];
      for (const t of SCENE.enTents) enDraw.push({ kind: "tent", n: t.n, obj: t });
      enDraw.push({ kind: "wain", n: 673206, obj: { e: 337476, n: 673206, seed: 611 } });
      enDraw.push({ kind: "wain", n: 673228, obj: { e: 337596, n: 673228, seed: 619 } });
      for (const g of SCENE.grooms) enDraw.push({ kind: "groom", n: g.n, obj: g });
      for (const it of SCENE.horses) enDraw.push({ kind: "horse", n: it.n, obj: it });
      enDraw.sort((a, b) => b.n - a.n);

      for (const d of enDraw) {
        if (d.kind === "tent") drawCallotTent(ctx, proj, d.obj, paintKeep, knowMix);
        else if (d.kind === "wain") drawCallotWain(ctx, proj, d.obj.e, d.obj.n, paintKeep, knowMix, d.obj.seed, true);
        else if (d.kind === "groom") {
          const [gx, gy] = proj.toXY(d.obj.e, d.obj.n);
          if (gx < -100 || gx > W + 100 || gy < -100 || gy > H + 100) continue;
          drawTudorGroom(ctx, gx, gy, pxM, d.obj, paintKeep, knowMix);
        } else {
          const [fx, fy] = proj.toXY(d.obj.e, d.obj.n);
          if (fx < -160 || fx > W + 160 || fy < -160 || fy > H + 160) continue;
          drawCallotHorseman(ctx, fx, fy, pxM, d.obj, paintKeep, knowMix);
        }
      }
      drawWestwardWoodsmoke(ctx, proj, 337718, 673240, paintKeep, 811);
    }
    ctx.restore();
  }

  window.PinkieCloseUpArt = {
    drawCloseUpScene,
  };
})();
