// Battle of Pinkie Cleugh (1547) — Living Painterly Crowds & Step 7 "Pike Hedgehog Charge"
// Pure flat 2D Canvas: organic non-rectangular human crowds, LOD-adaptive miniature pikemen
// & armoured Tudor warhorses, 15 bronze field cannon, "four great ridges of ripe barley" camp,
// Tudor warship carracks, hover/selection antique gold halos, and zero blood or wounds.

window.PinkieCrowdRenderer = (function () {
  const mulberry32 = window.PinkieMapPainter.mulberry32;

  function degToCanvasAngle(deg) {
    return ((deg - 90) * Math.PI) / 180;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function smoothstep(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOutQuad(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function blockFootprintMetres(kind, people) {
    const scale = Math.sqrt(Math.max(120, people) / 500);
    switch (kind) {
      case "pike":     return { depth: 21 * scale, width: 40 * scale };
      case "highland": return { depth: 28 * scale, width: 38 * scale };
      case "prick":    return { depth: 28 * scale, width: 42 * scale };
      case "archer":   return { depth: 22 * scale, width: 74 * scale };
      case "bill":     return { depth: 23 * scale, width: 76 * scale };
      case "hackbut":  return { depth: 19 * scale, width: 68 * scale };
      case "spanish":  return { depth: 23 * scale, width: 54 * scale };
      case "lancer":   return { depth: 26 * scale, width: 56 * scale };
      case "border":   return { depth: 26 * scale, width: 52 * scale };
      default:         return { depth: 22 * scale, width: 44 * scale };
    }
  }

  // Soft painterly organic shadow/pigment stain beneath a human crowd (no rigid mechanical rectangle!)
  function drawOrganicCrowdShadow(ctx, dPx, wPx, isScots, kind) {
    ctx.save();
    if (isScots) {
      // Soft indigo-umber watercolour pool under Scottish schiltron
      const rad = Math.max(dPx, wPx) * 0.68;
      ctx.save();
      ctx.scale((dPx * 0.68) / rad, (wPx * 0.64) / rad);
      const g = ctx.createRadialGradient(-2, 2, rad * 0.12, 0, 0, rad);
      g.addColorStop(0, kind === "highland" ? "rgba(28, 52, 76, 0.34)" : "rgba(18, 38, 60, 0.42)");
      g.addColorStop(0.68, "rgba(24, 46, 68, 0.20)");
      g.addColorStop(1, "rgba(24, 46, 68, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Sweeping Tudor winged crescent wash (distinct by shape AND colour!)
      ctx.fillStyle = "rgba(46, 20, 16, 0.20)";
      ctx.beginPath();
      if (kind === "lancer" || kind === "border" || kind === "spanish") {
        ctx.moveTo(dPx * 0.62, 2);
        ctx.quadraticCurveTo(dPx * 0.14, -wPx * 0.56 + 2, -dPx * 0.58, -wPx * 0.50 + 2);
        ctx.quadraticCurveTo(-dPx * 0.32, 2, -dPx * 0.58, wPx * 0.50 + 2);
        ctx.quadraticCurveTo(dPx * 0.14, wPx * 0.56 + 2, dPx * 0.62, 2);
      } else {
        ctx.moveTo(dPx * 0.38, -wPx * 0.56 + 2);
        ctx.quadraticCurveTo(dPx * 0.66, 2, dPx * 0.38, wPx * 0.56 + 2);
        ctx.quadraticCurveTo(-dPx * 0.22, wPx * 0.46 + 2, -dPx * 0.52, wPx * 0.46 + 2);
        ctx.quadraticCurveTo(-dPx * 0.34, 2, -dPx * 0.52, -wPx * 0.46 + 2);
        ctx.quadraticCurveTo(-dPx * 0.22, -wPx * 0.46 + 2, dPx * 0.38, -wPx * 0.56 + 2);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ── Draw one troop block as a richly painted, LOD-adaptive crowd of miniature figures & weapons ──
  function drawTroopBlock(ctx, worldToScreen, pxPerMetre, block, groupMeta, opts) {
    const [e, n, heading, people] = block;
    const pos = worldToScreen(e, n);
    const angle = degToCanvasAngle(heading);
    const fp = blockFootprintMetres(groupMeta.kind, people);
    const dPx = Math.max(9, fp.depth * pxPerMetre);
    const wPx = Math.max(14, fp.width * pxPerMetre);

    const side = groupMeta.side;
    const kind = groupMeta.kind;
    const isScots = side === "Scots";
    const seed = opts.seed || 101;
    const rand = mulberry32(seed);
    const pikeLevel = opts.pikeLevel || 0;
    const gallopPhase = opts.gallopPhase || 0;
    const disarray = opts.disarray || 0;
    const alpha = opts.alpha !== undefined ? opts.alpha : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    drawOrganicCrowdShadow(ctx, dPx, wPx, isScots, kind);

    const isCavalry = (kind === "lancer" || kind === "border" || kind === "prick" || kind === "spanish");

    if (kind === "pike") {
      // ── SCOTTISH PIKEMEN: dense organic schiltron crowd + towering forest of 5 m steel-tipped pikes ──
      const rows = clamp(Math.round(dPx / 3.4), 4, 9);
      const cols = clamp(Math.round(wPx / 2.7), 6, 22);
      // Visually unmistakable 5-metre ash-and-steel pike length scaling smoothly into close zoom!
      const pikeLen = Math.max(7.0, (7.5 + pikeLevel * 8.2) * Math.max(pxPerMetre, 0.32));

      const woolPal = ["#183654", "#22466a", "#2e5478", "#1f3e5c", "#35536d", "#284056"];
      const figs = [];
      for (let r = 0; r < rows; r++) {
        const rxNorm = (r / Math.max(1, rows - 1)) - 0.5;
        const isFront = r >= rows - 2;
        const isMid = r >= rows - 4 && !isFront;
        for (let c = 0; c < cols; c++) {
          const cyNorm = (c / Math.max(1, cols - 1)) - 0.5;
          // Organic shoulder-to-shoulder variation so edges look human, not machined bricks
          const edgeJit = (Math.abs(cyNorm) > 0.42 || r === 0) ? 2.6 : 1.7;
          const sx = rxNorm * dPx * 0.90 + (rand() - 0.5) * edgeJit;
          const sy = cyNorm * wPx * 0.94 + (rand() - 0.5) * edgeJit;
          figs.push({
            r, c, sx, sy, cyNorm, isFront, isMid,
            col: woolPal[(r * 7 + c * 3) % woolPal.length],
            rot: (rand() - 0.5) * 0.4,
            splayJit: (rand() - 0.5) * 0.085,
            bonnet: (r + c) % 3 === 0 ? "steel" : ((r + c) % 3 === 1 ? "bonnet" : "linen")
          });
        }
      }

      // Pass 1: Miniature bodies & heads (back-to-front so front braced pikes layer cleanly over bodies)
      const rad = clamp(pxPerMetre * 2.2, 1.3, 3.6);
      for (const f of figs) {
        // Tiny ground shadow per soldier at close zoom
        if (pxPerMetre > 0.55) {
          ctx.fillStyle = "rgba(20, 26, 34, 0.28)";
          ctx.beginPath();
          ctx.ellipse(f.sx - 0.8, f.sy + 1.0, rad * 0.9, rad * 1.15, f.rot, 0, Math.PI * 2);
          ctx.fill();
        }
        // Broad wool-clad shoulders
        ctx.fillStyle = f.col;
        ctx.beginPath();
        ctx.ellipse(f.sx, f.sy, rad * 0.84, rad * 1.18, f.rot, 0, Math.PI * 2);
        ctx.fill();
        // Steel sallet / blue Scottish bonnet / weathered brow
        if (pxPerMetre > 0.30) {
          ctx.fillStyle = f.bonnet === "steel" ? "#e2e8ee" : (f.bonnet === "bonnet" ? "#3b668f" : "#c7ba9f");
          ctx.beginPath();
          ctx.arc(f.sx + rad * 0.16, f.sy, rad * 0.48, 0, Math.PI * 2);
          ctx.fill();
          if (f.bonnet === "steel" && pxPerMetre > 0.65) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(f.sx + rad * 0.26, f.sy - rad * 0.12, rad * 0.18, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Pass 2: Layered forest of 5 m ash-wood pikes & sunlit forged-steel diamond spearheads!
      for (const f of figs) {
        const flankFactor = Math.abs(f.cyNorm) > 0.28 ? Math.sign(f.cyNorm) * (Math.abs(f.cyNorm) - 0.28) * 2.1 : 0;
        const splay = pikeLevel * flankFactor * 0.62 + f.splayJit;
        const reach = f.isFront
          ? pikeLen * (1.28 + pikeLevel * 0.16)
          : (f.isMid ? pikeLen * (0.82 + pikeLevel * 0.38) : pikeLen * (0.48 + pikeLevel * 0.24));
        const tx = f.sx + Math.cos(splay) * reach;
        const ty = f.sy + Math.sin(splay) * reach;

        // Crisp pike shadow cast across ploughed fallow ground
        if ((f.isFront || f.isMid) && pxPerMetre > 0.38) {
          ctx.strokeStyle = f.isFront ? "rgba(32, 22, 12, 0.26)" : "rgba(32, 22, 12, 0.12)";
          ctx.lineWidth = clamp(pxPerMetre * (f.isFront ? 1.15 : 0.8), 0.75, 1.8);
          ctx.beginPath();
          ctx.moveTo(f.sx, f.sy + 1.6);
          ctx.lineTo(tx, ty + 2.1);
          ctx.stroke();
        }

        // Tapered ash shaft braced back to soldier's right foot
        ctx.strokeStyle = f.isFront ? "rgba(48, 32, 18, 0.96)" : (f.isMid ? "rgba(62, 44, 28, 0.80)" : "rgba(74, 56, 38, 0.48)");
        ctx.lineWidth = clamp(pxPerMetre * (f.isFront ? 1.35 : 0.95), 0.75, 2.0);
        ctx.beginPath();
        ctx.moveTo(f.sx - (f.isFront ? 2.8 : 0.8), f.sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Double-bevel forged-steel leaf spearhead catching daylight!
        if (f.isFront || f.isMid || pikeLevel > 0.40) {
          const tipLen = Math.max(2.8, reach * 0.24);
          const tipX = tx - Math.cos(splay) * tipLen;
          const tipY = ty - Math.sin(splay) * tipLen;
          ctx.strokeStyle = f.isFront ? "rgba(96, 120, 142, 0.92)" : "rgba(122, 142, 160, 0.68)";
          ctx.lineWidth = clamp(pxPerMetre * (f.isFront ? 2.4 : 1.5), 1.15, 3.0);
          ctx.beginPath();
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.strokeStyle = f.isFront ? "#ffffff" : "rgba(236, 244, 250, 0.90)";
          ctx.lineWidth = clamp(pxPerMetre * (f.isFront ? 1.25 : 0.9), 0.75, 1.7);
          ctx.beginPath();
          ctx.moveTo(tipX + Math.cos(splay) * 0.6, tipY + Math.sin(splay) * 0.6);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      }
    } else if (kind === "highland") {
      // ── HIGHLAND ARCHERS (Argyll): fluid organic cluster of plaid-clad bowmen ──
      const count = clamp(Math.round((dPx * wPx) / 14), 16, 68);
      const rad = clamp(pxPerMetre * 2.0, 1.25, 3.0);
      for (let i = 0; i < count; i++) {
        const a = rand() * Math.PI * 2;
        const rr = Math.sqrt(rand());
        const sx = Math.cos(a) * dPx * 0.58 * rr;
        const sy = Math.sin(a) * wPx * 0.56 * rr;
        ctx.fillStyle = i % 3 === 0 ? "#24486e" : (i % 3 === 1 ? "#3a5e7e" : "#6c593e");
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(88, 56, 28, 0.86)";
        ctx.lineWidth = Math.max(0.9, rad * 0.42);
        ctx.beginPath();
        ctx.arc(sx + rad * 0.9, sy, rad * 1.3, -0.95, 0.95);
        ctx.stroke();
      }
    } else if (isCavalry) {
      // ── ARMOURED TUDOR CAVALRY (Lord Grey's heavy lancers, Bulmer's borderers, Gamboa, Scottish horse) ──
      const rows = clamp(Math.round(dPx / 6.8), 2, 4);
      const cols = clamp(Math.round(wPx / 5.8), 4, 13);
      const horseLen = clamp(pxPerMetre * 6.4, 4.2, 14.5);
      const horseW = horseLen * 0.44;
      const lanceLen = horseLen * (kind === "spanish" ? 1.05 : 1.98);
      const horseCoats = ["#52301b", "#382114", "#6c4327", "#271a12", "#78573d", "#5e5852"];

      for (let r = 0; r < rows; r++) {
        const rxNorm = (r / Math.max(1, rows - 1)) - 0.5;
        for (let c = 0; c < cols; c++) {
          const cyNorm = (c / Math.max(1, cols - 1)) - 0.5;
          const chevron = (0.5 - Math.abs(cyNorm)) * dPx * 0.28;
          const stride = Math.sin(gallopPhase + r * 1.9 + c * 2.4) * (disarray > 0.1 ? 2.8 : 2.1);
          const spreadX = (rand() - 0.5) * (3.0 + disarray * 15);
          const spreadY = (rand() - 0.5) * (3.0 + disarray * 14);
          const sx = rxNorm * dPx * 0.86 + chevron + stride + spreadX;
          const sy = cyNorm * wPx * 0.92 + spreadY;
          const localTurn = disarray * (rand() - 0.5) * 1.65;

          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(localTurn);

          // Elongated directional hoof/horse shadow
          ctx.fillStyle = "rgba(30, 20, 12, 0.34)";
          ctx.beginPath();
          ctx.ellipse(-0.9, 1.9, horseLen * 0.62, horseW * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();

          // Flowing horse tail whipping behind stride
          ctx.strokeStyle = "#22160f";
          ctx.lineWidth = Math.max(0.9, horseW * 0.26);
          ctx.beginPath();
          ctx.moveTo(-horseLen * 0.48, 0);
          ctx.quadraticCurveTo(-horseLen * 0.72, Math.sin(gallopPhase + c) * 1.4, -horseLen * 0.86, Math.sin(gallopPhase + c) * 2.0);
          ctx.stroke();

          // Muscular warhorse barrel + stretching neck & head
          const coat = horseCoats[(r * 5 + c * 3) % horseCoats.length];
          ctx.fillStyle = coat;
          ctx.beginPath();
          ctx.ellipse(0, 0, horseLen * 0.56, horseW * 0.50, 0, 0, Math.PI * 2);
          ctx.fill();
          // Stretched neck & head forward
          ctx.beginPath();
          ctx.ellipse(horseLen * 0.52, 0, horseLen * 0.24, horseW * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();

          // Burnished steel horse armour (chanfron & breastplate) on Lord Grey's heavy cavalry!
          if (kind === "lancer" && pxPerMetre > 0.34) {
            ctx.fillStyle = "rgba(222, 232, 240, 0.84)";
            ctx.beginPath();
            ctx.ellipse(horseLen * 0.32, 0, horseLen * 0.17, horseW * 0.44, 0, 0, Math.PI * 2);
            ctx.fill();
            // Steel chanfron nose-plate glint on horse's head
            if (pxPerMetre > 0.62) {
              ctx.fillStyle = "#f2f7fb";
              ctx.beginPath();
              ctx.ellipse(horseLen * 0.62, 0, horseLen * 0.10, horseW * 0.16, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Rider cloak / Tudor madder-crimson surcoat (or Scottish indigo / Spanish rust)
          ctx.fillStyle = isScots ? "#224a72" : (kind === "spanish" ? "#b24224" : "#9f221a");
          ctx.beginPath();
          ctx.ellipse(-horseLen * 0.08, 0, horseW * 0.84, horseW * 0.78, 0, 0, Math.PI * 2);
          ctx.fill();

          // Crisp white St George cross fleck on Tudor surcoat shoulders at close zoom
          if (!isScots && kind !== "spanish" && pxPerMetre > 0.65) {
            ctx.fillStyle = "rgba(250, 244, 234, 0.88)";
            ctx.fillRect(-horseLen * 0.14, -horseW * 0.44, horseW * 0.32, horseW * 0.88);
          }

          // Gleaming polished steel helmet with specular crown glint
          ctx.fillStyle = kind === "lancer" ? "#eef4f8" : "#d4c6ae";
          ctx.beginPath();
          ctx.arc(-horseLen * 0.02, 0, Math.max(1.1, horseW * 0.42), 0, Math.PI * 2);
          ctx.fill();

          // Couched wooden cavalry lance + flickering crimson-and-white swallowtail pennon!
          if (kind === "spanish") {
            ctx.strokeStyle = "#221b16";
            ctx.lineWidth = Math.max(1.3, horseW * 0.34);
            ctx.beginPath();
            ctx.moveTo(0, horseW * 0.36);
            ctx.lineTo(lanceLen, horseW * 0.20);
            ctx.stroke();
          } else {
            ctx.strokeStyle = isScots ? "#3e2c1e" : "#4c2216";
            ctx.lineWidth = clamp(pxPerMetre * 1.15, 0.85, 1.85);
            ctx.beginPath();
            ctx.moveTo(-horseLen * 0.22, horseW * 0.46);
            ctx.lineTo(lanceLen, horseW * 0.08);
            ctx.stroke();

            // Fluttering crimson-and-ivory swallowtail lance pennon!
            if (kind === "lancer" && pxPerMetre > 0.36) {
              const pWave = Math.sin(gallopPhase * 0.7 + r + c) * 1.1;
              ctx.fillStyle = (r + c) % 2 === 0 ? "#c82d20" : "#f6ecdc";
              ctx.beginPath();
              ctx.moveTo(lanceLen - 2.4, horseW * 0.08);
              ctx.lineTo(lanceLen - 7.2, horseW * 0.08 + 2.2 + pWave);
              ctx.lineTo(lanceLen - 5.8, horseW * 0.08 + 0.5 + pWave * 0.5);
              ctx.lineTo(lanceLen - 7.0, horseW * 0.08 - 1.1 + pWave);
              ctx.closePath();
              ctx.fill();
            }

            // Forged steel lance point
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(lanceLen - 1.8, horseW * 0.08 - 0.75, 2.5, 1.5);
          }

          ctx.restore();
        }
      }
    } else {
      // ── ENGLISH INFANTRY (Somerset bills, Warwick/Dacre winged longbowmen, Hackbutters) ──
      const rows = clamp(Math.round(dPx / 3.6), 3, 7);
      const cols = clamp(Math.round(wPx / 3.2), 6, 22);
      const redPal = ["#862019", "#9e2c23", "#b2372c", "#781e18"];
      const rad = clamp(pxPerMetre * 2.0, 1.2, 3.2);

      for (let r = 0; r < rows; r++) {
        const rxNorm = (r / Math.max(1, rows - 1)) - 0.5;
        for (let c = 0; c < cols; c++) {
          const cyNorm = (c / Math.max(1, cols - 1)) - 0.5;
          const bowCurve = (0.28 - cyNorm * cyNorm) * dPx * 0.42;
          const sx = rxNorm * dPx * 0.86 + bowCurve + (rand() - 0.5) * 2.2;
          const sy = cyNorm * wPx * 0.94 + (rand() - 0.5) * 2.2;

          ctx.fillStyle = kind === "hackbut"
            ? ((r + c) % 2 === 0 ? "#8a321e" : "#642a1b")
            : redPal[(r * 5 + c * 3) % redPal.length];
          ctx.beginPath();
          ctx.ellipse(sx, sy, rad * 0.88, rad * 1.10, 0, 0, Math.PI * 2);
          ctx.fill();

          // Tudor steel morion / white coat cross fleck
          if (pxPerMetre > 0.32) {
            ctx.fillStyle = (r + c) % 3 === 0 ? "#e8edf2" : "#f4e9d6";
            ctx.beginPath();
            ctx.arc(sx + 0.3, sy, rad * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }

          if (kind === "archer" && r >= rows - 2) {
            ctx.strokeStyle = "rgba(86, 52, 24, 0.90)";
            ctx.lineWidth = Math.max(0.95, rad * 0.42);
            ctx.beginPath();
            ctx.arc(sx + rad * 1.1, sy, clamp(pxPerMetre * 3.6, 2.3, 5.2), -0.98, 0.98);
            ctx.stroke();
          } else if (kind === "bill" && r >= rows - 2) {
            const billLen = clamp(pxPerMetre * 5.0, 3.6, 7.6);
            ctx.strokeStyle = "rgba(56, 40, 26, 0.90)";
            ctx.lineWidth = Math.max(0.95, pxPerMetre * 0.95);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + billLen, sy - 0.5);
            ctx.stroke();
            ctx.strokeStyle = "#eaf0f4";
            ctx.lineWidth = Math.max(1.35, pxPerMetre * 1.35);
            ctx.beginPath();
            ctx.moveTo(sx + billLen - 1.5, sy - 2.0);
            ctx.lineTo(sx + billLen + 1.0, sy - 0.2);
            ctx.lineTo(sx + billLen - 1.5, sy + 1.4);
            ctx.stroke();
          } else if (kind === "hackbut") {
            const gunLen = clamp(pxPerMetre * 5.2, 3.8, 7.6);
            ctx.strokeStyle = "#221b16";
            ctx.lineWidth = Math.max(1.3, pxPerMetre * 1.25);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + gunLen, sy);
            ctx.stroke();
            // Tiny warm orange slow-match ember at close zoom
            if (pxPerMetre > 0.65 && (r + c) % 3 === 0) {
              ctx.fillStyle = "#f28e2b";
              ctx.beginPath();
              ctx.arc(sx + gunLen * 0.4, sy + 1.1, 1.1, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }

    ctx.restore();
  }

  // Miniature hand-painted 16th-century English bronze field cannon on spoked wooden carriage!
  // Visually supports Honesty Rule #6: a few English cannon were ALREADY near the top of Fa'side Hill.
  function drawFieldCannon(ctx, worldToScreen, pxPerMetre, e, n, headingDeg) {
    const p = worldToScreen(e, n);
    const s = clamp(pxPerMetre * 1.55, 0.72, 2.2);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(degToCanvasAngle(headingDeg));

    // Cast shadow
    ctx.fillStyle = "rgba(32, 24, 16, 0.28)";
    ctx.fillRect(-7 * s, -3 * s + 1.5, 15 * s, 7 * s);
    // Wooden oak gun carriage trail
    ctx.fillStyle = "#6e4b2c";
    ctx.strokeStyle = "#2e1e10";
    ctx.lineWidth = 0.85;
    ctx.fillRect(-7.5 * s, -1.7 * s, 9.5 * s, 3.4 * s);
    ctx.strokeRect(-7.5 * s, -1.7 * s, 9.5 * s, 3.4 * s);
    // Two iron-rimmed carriage wheels
    ctx.fillStyle = "#3a2818";
    ctx.fillRect(-1.5 * s, -4.4 * s, 4.2 * s, 1.5 * s);
    ctx.fillRect(-1.5 * s, 2.9 * s, 4.2 * s, 1.5 * s);
    // Tapered burnished bronze cannon barrel pointing toward Scots
    ctx.fillStyle = "#7a6a42";
    ctx.strokeStyle = "#2b2314";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-2.5 * s, -1.5 * s);
    ctx.lineTo(7.2 * s, -1.0 * s);
    ctx.lineTo(7.2 * s, 1.0 * s);
    ctx.lineTo(-2.5 * s, 1.5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sunlit brass glint along barrel top
    ctx.strokeStyle = "rgba(244, 224, 164, 0.85)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-1.5 * s, -0.4 * s); ctx.lineTo(6.5 * s, -0.3 * s);
    ctx.stroke();
    ctx.restore();
  }

  // Fluttering St Andrew's Saltire, St George pennants & Sir Andrew Flammock's Royal Standard of England
  function drawDivisionBanner(ctx, x, y, side, windPhase, isKingsBanner) {
    ctx.save();
    ctx.translate(x, y);
    const poleH = isKingsBanner ? 28 : 15;
    const wave = Math.sin(windPhase) * (isKingsBanner ? 3.6 : 1.7);

    // Pole shadow
    ctx.strokeStyle = "rgba(32, 24, 16, 0.30)";
    ctx.lineWidth = isKingsBanner ? 2.2 : 1.15;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-5, -poleH * 0.55);
    ctx.stroke();

    // Oak staff
    ctx.strokeStyle = "#342416";
    ctx.lineWidth = isKingsBanner ? 2.2 : 1.25;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -poleH);
    ctx.stroke();

    if (isKingsBanner) {
      // King of England's Royal Standard (quartered royal azure & crimson, gold trim, gold lions & fleurs-de-lis)
      const bw = 27, bh = 15;
      ctx.beginPath();
      ctx.moveTo(0, -poleH);
      ctx.quadraticCurveTo(bw * 0.45, -poleH - 2.6 + wave, bw, -poleH + 1 + wave * 0.7);
      ctx.lineTo(bw - 3.5, -poleH + bh * 0.5 + wave * 0.5);
      ctx.lineTo(bw, -poleH + bh + wave * 0.8);
      ctx.quadraticCurveTo(bw * 0.45, -poleH + bh - 1.2 + wave * 0.5, 0, -poleH + bh);
      ctx.closePath();
      ctx.fillStyle = "#a31e19";
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#1f3c6e";
      ctx.fillRect(0, -poleH, bw * 0.48, bh * 0.52);
      ctx.fillRect(bw * 0.48, -poleH + bh * 0.52, bw * 0.52, bh * 0.52);
      // Gold heraldic lions & fleurs-de-lis
      ctx.fillStyle = "#f4cf62";
      ctx.fillRect(3.5, -poleH + 2.5, 5.5, 2.2);
      ctx.fillRect(15, -poleH + 3.0, 6.5, 2.0);
      ctx.fillRect(3.5, -poleH + 9.2, 6.5, 2.0);
      ctx.fillRect(15, -poleH + 9.2, 5.5, 2.2);
      ctx.restore();

      ctx.strokeStyle = "#f4cf62";
      ctx.lineWidth = 1.45;
      ctx.stroke();

      ctx.fillStyle = "#f4cf62";
      ctx.beginPath();
      ctx.arc(0, -poleH - 1.8, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (side === "Scots") {
      ctx.fillStyle = "#1e4872";
      ctx.beginPath();
      ctx.moveTo(0, -poleH);
      ctx.lineTo(13, -poleH + 3.5 + wave);
      ctx.lineTo(0, -poleH + 7.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(248, 250, 254, 0.94)";
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(1, -poleH + 1.2); ctx.lineTo(8.5, -poleH + 6.0);
      ctx.moveTo(1, -poleH + 6.4); ctx.lineTo(8.5, -poleH + 1.6);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#faf3e6";
      ctx.beginPath();
      ctx.moveTo(0, -poleH);
      ctx.lineTo(13, -poleH + 3.5 + wave);
      ctx.lineTo(0, -poleH + 7.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#9b271e";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0.5, -poleH + 3.7); ctx.lineTo(11, -poleH + 3.7 + wave * 0.7);
      ctx.moveTo(4.4, -poleH + 0.9); ctx.lineTo(4.4, -poleH + 6.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Scottish Camp ("four long rows, like four great ridges of ripe barley") + English Camp near Prestonpans
  function drawCampTents(ctx, worldToScreen, pxPerMetre, mode) {
    if (mode === "none") return;
    const flat = mode === "flat";
    ctx.save();
    // Four unmistakable golden-barley ridges of tents west of the Esk
    const scotsRows = [332320, 332490, 332660, 332830];
    for (let r = 0; r < scotsRows.length; r++) {
      for (let n = 671680; n <= 672680; n += 78) {
        const p = worldToScreen(scotsRows[r] + (r % 2) * 14, n);
        const s = clamp(22 * pxPerMetre, 4.4, 15);
        if (flat) {
          // Laid flat on the grass before marching!
          ctx.fillStyle = "rgba(226, 212, 178, 0.78)";
          ctx.strokeStyle = "rgba(92, 74, 52, 0.56)";
          ctx.lineWidth = 0.85;
          ctx.fillRect(p.x - s * 0.65, p.y - s * 0.28, s * 1.3, s * 0.56);
          ctx.strokeRect(p.x - s * 0.65, p.y - s * 0.28, s * 1.3, s * 0.56);
        } else {
          // Warm sunlit golden-linen ridge tent + soft shadow ("like ripe barley")
          ctx.fillStyle = "rgba(42, 32, 20, 0.24)";
          ctx.fillRect(p.x - s * 0.55 - 1.5, p.y - s * 0.15 + 1.5, s * 1.1, s * 0.58);
          ctx.fillStyle = "#f2dfae";
          ctx.strokeStyle = "#5c462c";
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.moveTo(p.x - s * 0.56, p.y + s * 0.36);
          ctx.lineTo(p.x, p.y - s * 0.52);
          ctx.lineTo(p.x + s * 0.56, p.y + s * 0.36);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Shaded left slope of tent
          ctx.fillStyle = "rgba(138, 108, 64, 0.28)";
          ctx.beginPath();
          ctx.moveTo(p.x - s * 0.56, p.y + s * 0.36);
          ctx.lineTo(p.x, p.y - s * 0.52);
          ctx.lineTo(p.x, p.y + s * 0.36);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    if (!flat) {
      // English camp pavilions near Prestonpans with crimson trim
      for (let e = 337540; e <= 338220; e += 110) {
        for (let n = 673460; n <= 674080; n += 96) {
          const p = worldToScreen(e, n);
          const s = clamp(20 * pxPerMetre, 4.4, 14);
          ctx.fillStyle = "rgba(42, 32, 20, 0.22)";
          ctx.fillRect(p.x - s * 0.5 - 1.2, p.y - s * 0.1 + 1.4, s, s * 0.55);
          ctx.fillStyle = "#f8f0df";
          ctx.strokeStyle = "#8a2920";
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.moveTo(p.x - s * 0.52, p.y + s * 0.34);
          ctx.lineTo(p.x, p.y - s * 0.50);
          ctx.lineTo(p.x + s * 0.52, p.y + s * 0.34);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Hand-painted 16th-century Tudor Carracks / Fighting Warships & Oared Galley
  function drawShips(ctx, worldToScreen, pxPerMetre, showFleet, showGalley, galleyShot) {
    const rand = mulberry32(154765);
    const coastNorthAt = window.PinkieMapPainter.coastNorthAt;
    if (showFleet) {
      const ships = [];
      for (let i = 0; i < 28; i++) {
        const e = 335650 + (i % 9) * 325 + (rand() - 0.5) * 140;
        const shoreN = coastNorthAt(e);
        const row = Math.floor(i / 9);
        const n = shoreN + 310 + row * 310 + (rand() - 0.5) * 105;
        ships.push([e, n, i < 18]);
      }
      for (const [e, n, isWarship] of ships) {
        const p = worldToScreen(e, n);
        const sz = clamp((isWarship ? 13 : 9.5) * Math.max(pxPerMetre * 4.8, 0.80), 6, 18);
        ctx.save();
        ctx.translate(p.x, p.y);
        // Engraved oval ripple wake around anchored ship
        ctx.strokeStyle = "rgba(238, 246, 244, 0.52)";
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.ellipse(0, sz * 0.28, sz * 1.08, sz * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Curved oak hull with Tudor fore & stern castles
        ctx.fillStyle = "#4c321e";
        ctx.strokeStyle = "#24160c";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-sz * 0.72, -sz * 0.10);
        ctx.lineTo(-sz * 0.52, sz * 0.24);
        ctx.quadraticCurveTo(0, sz * 0.44, sz * 0.56, sz * 0.22);
        ctx.lineTo(sz * 0.76, -sz * 0.16);
        ctx.lineTo(sz * 0.42, -sz * 0.22);
        ctx.lineTo(-sz * 0.46, -sz * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Billowing ivory canvas mainsail & foresail
        ctx.fillStyle = "#f9f2e2";
        ctx.strokeStyle = "#5a4632";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-sz * 0.36, -sz * 0.18);
        ctx.quadraticCurveTo(-sz * 0.04, -sz * 1.06, sz * 0.42, -sz * 0.76);
        ctx.quadraticCurveTo(sz * 0.18, -sz * 0.38, sz * 0.36, -sz * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Fighting warship crimson St George banner + tiny red cross on sail!
        if (isWarship) {
          ctx.strokeStyle = "rgba(154, 34, 24, 0.65)";
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(sz * 0.04, -sz * 0.66); ctx.lineTo(sz * 0.04, -sz * 0.34);
          ctx.moveTo(-sz * 0.12, -sz * 0.50); ctx.lineTo(sz * 0.20, -sz * 0.50);
          ctx.stroke();
          ctx.fillStyle = "#a3241c";
          ctx.fillRect(0, -sz * 1.08, 6.2, 2.8);
        }
        ctx.restore();
      }
    }

    if (showGalley) {
      const gp = worldToScreen(335250, 674050);
      ctx.save();
      ctx.translate(gp.x, gp.y);
      ctx.rotate(0.28);
      ctx.strokeStyle = "rgba(236, 244, 242, 0.55)";
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(0, 1, 24, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#472f1e";
      ctx.strokeStyle = "#241810";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.quadraticCurveTo(0, -5.5, 22, 0);
      ctx.quadraticCurveTo(0, 5.5, -20, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Banks of sweeping oars
      ctx.strokeStyle = "rgba(60, 42, 26, 0.90)";
      ctx.lineWidth = 1.0;
      for (let x = -12; x <= 12; x += 3.0) {
        ctx.beginPath();
        ctx.moveTo(x, -3.5); ctx.lineTo(x - 2.0, -10.5);
        ctx.moveTo(x, 3.5); ctx.lineTo(x - 2.0, 10.5);
        ctx.stroke();
      }
      ctx.fillStyle = "#a3241c";
      ctx.fillRect(-2, -11, 9, 3.6);
      ctx.restore();

      if (galleyShot) {
        const target = worldToScreen(333050, 672720);
        const mx = (gp.x + target.x) * 0.5;
        const my = (gp.y + target.y) * 0.5 - 38;
        ctx.save();
        ctx.strokeStyle = "rgba(202, 102, 24, 0.88)";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(gp.x, gp.y);
        ctx.quadraticCurveTo(mx, my, target.x, target.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(104, 96, 86, 0.48)";
        ctx.beginPath();
        ctx.arc(target.x, target.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(226, 126, 34, 0.86)";
        ctx.beginPath();
        ctx.arc(target.x, target.y, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawMapArrows(ctx, worldToScreen, arrows) {
    if (!arrows) return;
    ctx.save();
    for (const ar of arrows) {
      const a = worldToScreen(ar.from[0], ar.from[1]);
      const b = worldToScreen(ar.to[0], ar.to[1]);
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5 - 14;
      const col = ar.side === "Scots" ? "rgba(32, 70, 108, 0.72)" : "rgba(143, 41, 33, 0.72)";
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx, my, b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const ang = Math.atan2(b.y - my, b.x - mx);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - 11 * Math.cos(ang - 0.45), b.y - 11 * Math.sin(ang - 0.45));
      ctx.lineTo(b.x - 11 * Math.cos(ang + 0.45), b.y - 11 * Math.sin(ang + 0.45));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFledScattering(ctx, worldToScreen, pxPerMetre, stepNum) {
    const rand = mulberry32(154700 + stepNum);
    ctx.save();
    if (stepNum === 5) {
      ctx.fillStyle = "rgba(40, 80, 118, 0.72)";
      for (let i = 0; i < 145; i++) {
        const e = 332850 - rand() * 880;
        const n = 672680 + (rand() - 0.55) * 440;
        const p = worldToScreen(e, n);
        ctx.beginPath();
        ctx.arc(p.x, p.y, clamp(pxPerMetre * 3.6, 1.4, 2.5), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stepNum === 9) {
      // Dropped pikes scattered "as rushes in a chamber"
      ctx.strokeStyle = "rgba(82, 58, 36, 0.62)";
      ctx.lineWidth = 1.15;
      for (let i = 0; i < 210; i++) {
        const e = 335700 + rand() * 360;
        const n = 671150 + rand() * 620;
        const p = worldToScreen(e, n);
        const a = rand() * Math.PI * 2;
        const l = 5.5 + rand() * 5.5;
        ctx.beginPath();
        ctx.moveTo(p.x - Math.cos(a) * l * 0.5, p.y - Math.sin(a) * l * 0.5);
        ctx.lineTo(p.x + Math.cos(a) * l * 0.5, p.y + Math.sin(a) * l * 0.5);
        ctx.stroke();
      }
      const drawStream = (fromE, fromN, toE, toN, spread, count) => {
        for (let i = 0; i < count; i++) {
          const t = Math.pow(rand(), 0.72);
          const e = lerp(fromE, toE, t) + (rand() - 0.5) * spread * (0.35 + t);
          const n = lerp(fromN, toN, t) + (rand() - 0.5) * spread * (0.35 + t);
          const p = worldToScreen(e, n);
          ctx.fillStyle = `rgba(38, 76, 114, ${(0.38 + (1 - t) * 0.50).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.95, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawStream(335600, 671900, 331800, 673300, 320, 140);
      drawStream(335400, 671600, 331700, 672250, 420, 190);
      drawStream(335500, 671250, 333400, 670150, 560, 360);
    }
    ctx.restore();
  }

  let cachedLightPoints = null;
  function getMemorialLights() {
    if (cachedLightPoints) return cachedLightPoints;
    const rand = mulberry32(154710);
    const pts = [];
    for (let i = 0; i < 8200; i++) {
      const r = rand();
      let e, n;
      if (r < 0.34) {
        e = 335850 + (rand() - 0.5) * 900 + (rand() - 0.5) * 450;
        n = 671450 + (rand() - 0.5) * 850 + (rand() - 0.5) * 380;
      } else if (r < 0.66) {
        const t = rand();
        e = lerp(335600, 333600, t) + (rand() - 0.5) * 780;
        n = lerp(671350, 670200, t) + (rand() - 0.5) * 520;
      } else if (r < 0.86) {
        const t = rand();
        e = lerp(335400, 332100, t) + (rand() - 0.5) * 620;
        n = lerp(671800, 672300, t) + (rand() - 0.5) * 480;
      } else {
        const t = rand();
        e = lerp(335500, 332300, t) + (rand() - 0.5) * 500;
        n = lerp(672100, 673150, t) + (rand() - 0.5) * 320;
      }
      pts.push([e, n, 0.55 + rand() * 0.45]);
    }
    cachedLightPoints = pts;
    return pts;
  }

  function drawMemorialLights(ctx, worldToScreen, alphaScale) {
    const pts = getMemorialLights();
    ctx.save();
    for (let i = 0; i < pts.length; i++) {
      const [e, n, b] = pts[i];
      const p = worldToScreen(e, n);
      const a = b * alphaScale;
      if (i % 5 === 0) {
        ctx.fillStyle = `rgba(255, 198, 102, ${(a * 0.32).toFixed(3)})`;
        ctx.fillRect(p.x - 2.6, p.y - 2.6, 5.2, 5.2);
      }
      ctx.fillStyle = `rgba(255, 242, 198, ${(a * 0.95).toFixed(3)})`;
      ctx.fillRect(p.x - 0.8, p.y - 0.8, 1.65, 1.65);
    }
    ctx.restore();
  }

  // Interactive antique brass-gold focus halo around hovered or clicked army group / landmark
  function drawFocusHalo(ctx, worldToScreen, pxPerMetre, target, isSelected) {
    if (!target) return;
    const p = worldToScreen(target.e, target.n);
    const rx = Math.max(24, (target.rx || 110) * pxPerMetre);
    const ry = Math.max(24, (target.ry || 110) * pxPerMetre);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = isSelected ? "rgba(218, 152, 42, 0.95)" : "rgba(212, 158, 56, 0.72)";
    ctx.lineWidth = isSelected ? 2.2 : 1.5;
    ctx.setLineDash(isSelected ? [7, 4] : [4, 4]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (isSelected) {
      ctx.fillStyle = "rgba(244, 210, 128, 0.10)";
      ctx.fill();
    }
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 7 FINISHED STYLE SAMPLE: THE PIKE HEDGEHOG CHARGE (11.30 am)
  // Fully scrubbable (t = 0..1), zoomable down to individual pikemen & horses,
  // with zero blood and complete historical fidelity to Patten (1548) & HES BTL15.
  // ═══════════════════════════════════════════════════════════════════════
  function renderStep7HedgehogSample(ctx, worldToScreen, pxPerMetre, battleData, animT, reducedMotion, forcedPhase, showArrows) {
    const t = forcedPhase !== null && forcedPhase !== undefined
      ? clamp(forcedPhase, 0, 1)
      : (reducedMotion ? 0.46 : (animT % 1));
    const s6 = battleData.steps[5].groups;
    const s7 = battleData.steps[6].groups;
    const meta = battleData.groups;

    const pikeDrop = smoothstep(t / 0.18);
    const chargeFwd = easeOutCubic(clamp((t - 0.04) / 0.38, 0, 1));
    const recoil = easeInOutQuad(clamp((t - 0.56) / 0.30, 0, 1));
    const clashHeat = Math.sin(clamp((t - 0.33) / 0.30, 0, 1) * Math.PI);
    const footAdvance = smoothstep(clamp(t / 0.85, 0, 1));
    const gallopClock = (reducedMotion && forcedPhase === null) ? 1.4 : t * 52;
    const windClock = (reducedMotion && forcedPhase === null) ? 0.6 : t * 14;

    // 1. Hand-inked sweeping cavalry charge trajectories (toggleable via Tactical Arrows layer)
    if (showArrows !== false) {
      const ribbonAlpha = (0.42 * chargeFwd) * (1 - recoil * 0.42);
      if (ribbonAlpha > 0.03) {
        ctx.save();
        ctx.strokeStyle = `rgba(143, 41, 33, ${ribbonAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.7, 2.6 * pxPerMetre);
        ctx.setLineDash([8, 6]);
        const lanes = [
          [[336660, 671412], [336340, 671418], [336065, 671412]],
          [[336660, 671310], [336340, 671306], [336065, 671308]],
          [[336725, 671540], [336380, 671575], [336085, 671508]]
        ];
        for (const [p0, p1, p2] of lanes) {
          const a = worldToScreen(p0[0], p0[1]);
          const m = worldToScreen(p1[0], p1[1]);
          const b = worldToScreen(p2[0], p2[1]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(m.x, m.y, b.x, b.y);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 2. Layered painterly gouache hoof-dust & turf plumes billowing behind Grey's surging cavalry
    const greyStart = s6.grey.blocks;
    const greyEnd = s7.grey.blocks;
    const dustAlpha = (chargeFwd * (1 - recoil * 0.34)) * 0.56;
    if (dustAlpha > 0.02) {
      ctx.save();
      for (let i = 0; i < 10; i++) {
        const b0 = greyStart[i], b1 = greyEnd[i];
        const prog = chargeFwd * (1 - recoil * 0.38);
        const curE = lerp(b0[0], b1[0], prog);
        const curN = lerp(b0[1], b1[1], prog);
        for (let k = 1; k <= 5; k++) {
          const trailE = curE + k * 44 + Math.sin(gallopClock * 0.25 + i + k) * 9;
          const trailN = curN + Math.cos(i * 2.1 + k) * 12;
          const tp = worldToScreen(trailE, trailN);
          const rad = (12 + k * 12) * pxPerMetre;
          const a0 = dustAlpha * (1 - k * 0.16);
          const g = ctx.createRadialGradient(tp.x, tp.y, rad * 0.08, tp.x, tp.y, rad);
          g.addColorStop(0, `rgba(190, 162, 118, ${a0.toFixed(3)})`);
          g.addColorStop(0.58, `rgba(216, 194, 156, ${(a0 * 0.46).toFixed(3)})`);
          g.addColorStop(1, "rgba(216, 194, 156, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 3. Muddy slough churn, splashed clods & 8 mired warhorses stuck fast in the boggy cross-ditch (ZERO blood!)
    const ditchSplash = clamp((chargeFwd - 0.54) / 0.28, 0, 1) * (1 - recoil * 0.36);
    if (ditchSplash > 0.04) {
      ctx.save();
      const randD = mulberry32(7709);
      for (let i = 0; i < 32; i++) {
        const e = 336040 + (randD() - 0.5) * 32;
        const n = 671220 + (i / 31) * 290;
        const dp = worldToScreen(e, n);
        const rad = (4.5 + randD() * 8.5) * pxPerMetre * (0.7 + ditchSplash * 0.65);
        ctx.fillStyle = `rgba(64, 52, 32, ${(0.38 * ditchSplash).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      // Kicked turf clods along muddy eastern verge
      for (let i = 0; i < 24; i++) {
        const ce = 336044 + (randD() - 0.5) * 38;
        const cn = 671238 + randD() * 255;
        const cp = worldToScreen(ce, cn);
        ctx.fillStyle = `rgba(52, 38, 22, ${(0.62 * ditchSplash).toFixed(3)})`;
        ctx.fillRect(cp.x, cp.y, 2.1, 1.7);
      }
      // 8 distinct mired warhorses slewed sideways in the sunken ditch water with dropped wooden lances
      const stuckCoords = [
        [336048, 671492, 244], [336044, 671456, 286], [336040, 671418, 250], [336038, 671382, 294],
        [336041, 671346, 238], [336043, 671308, 290], [336046, 671272, 248], [336050, 671238, 296]
      ];
      const hs = clamp(pxPerMetre * 6.2, 4.4, 13.0);
      for (const [se, sn, sang] of stuckCoords) {
        const sp = worldToScreen(se, sn);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(degToCanvasAngle(sang));
        ctx.globalAlpha = ditchSplash;
        // Expanding water/mud splash ring
        ctx.strokeStyle = "rgba(204, 220, 216, 0.46)";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(0, 0.8, hs * 1.15, hs * 0.58, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Horse shadow & mired warhorse body
        ctx.fillStyle = "rgba(38, 28, 18, 0.48)";
        ctx.beginPath();
        ctx.ellipse(0, 1.6, hs * 0.62, hs * 0.30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3c2315";
        ctx.beginPath();
        ctx.ellipse(0, 0, hs * 0.56, hs * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        // Fallen wooden lance resting across ditch mud
        ctx.strokeStyle = "rgba(74, 42, 24, 0.90)";
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(-hs * 0.25, hs * 0.16); ctx.lineTo(hs * 1.15, hs * 0.42);
        ctx.stroke();
        // Rider Tudor crimson surcoat & steel helm
        ctx.fillStyle = "#a3241c";
        ctx.beginPath();
        ctx.arc(-hs * 0.08, 0, hs * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#eef4f8";
        ctx.beginPath();
        ctx.arc(-hs * 0.04, 0, hs * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 4. English winged infantry & gunners advancing onto Fa'side Hill's lower slope (showing WHY Grey charged!)
    const englishFootIds = ["warwick", "somerset", "dacre", "hack", "gamboa", "bulmer"];
    for (const gid of englishFootIds) {
      const b6 = s6[gid].blocks;
      const b7 = s7[gid].blocks;
      for (let i = 0; i < b7.length; i++) {
        const src = b6[i] || b7[i];
        const dst = b7[i];
        const cur = [lerp(src[0], dst[0], footAdvance), lerp(src[1], dst[1], footAdvance), dst[2], dst[3]];
        drawTroopBlock(ctx, worldToScreen, pxPerMetre, cur, meta[gid], {
          seed: 700 + gid.charCodeAt(0) * 31 + i * 17
        });
      }
    }

    // 4b. A few English bronze cannon ALREADY positioned on the rising flank of Fa'side Hill (Honesty Rule #6!)
    const hillGuns = [[337010, 671310], [337025, 671375], [337018, 671440], [337032, 671505]];
    for (const [ge, gn] of hillGuns) {
      drawFieldCannon(ctx, worldToScreen, pxPerMetre, ge, gn, 270);
    }

    // 5. Scottish rear & flank divisions (Arran, Huntly, Scottish light horsemen)
    for (const gid of ["arran", "huntly", "shorse"]) {
      const blocks = s7[gid].blocks;
      for (let i = 0; i < blocks.length; i++) {
        drawTroopBlock(ctx, worldToScreen, pxPerMetre, blocks[i], meta[gid], {
          seed: 900 + gid.charCodeAt(0) * 29 + i * 19,
          pikeLevel: gid === "shorse" ? 0 : pikeDrop * 0.90
        });
      }
    }

    // 6. ANGUS'S PIKE HEDGEHOG — closing shoulder to shoulder & bracing 5 m steel-tipped pikes!
    const angusBlocks = s7.angus.blocks;
    for (let i = 0; i < angusBlocks.length; i++) {
      const b = angusBlocks[i];
      const isFrontCol = i < 5;
      const shudder = isFrontCol ? Math.sin(gallopClock * 1.4 + i * 1.3) * clashHeat * 2.2 : 0;
      const cur = [b[0] - shudder, b[1], b[2], b[3]];
      drawTroopBlock(ctx, worldToScreen, pxPerMetre, cur, meta.angus, {
        seed: 1200 + i * 23,
        pikeLevel: pikeDrop * 1.35
      });
    }

    // Gleaming forged-steel pike-tip shimmer along the entire braced hedgehog wall!
    if (pikeDrop > 0.22) {
      ctx.save();
      const randG = mulberry32(15477);
      for (let i = 0; i < 68; i++) {
        const n = 671222 + (i / 67) * 238;
        const e = 335990 + (randG() - 0.5) * 14;
        const p = worldToScreen(e, n);
        const twinkle = 0.44 + 0.56 * Math.abs(Math.sin(windClock * 1.5 + i * 0.9));
        ctx.fillStyle = `rgba(255, 255, 255, ${(twinkle * pikeDrop * 0.96).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, clamp(pxPerMetre * 2.1, 1.35, 2.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. LORD GREY'S HEAVY CAVALRY: dramatic armoured waves crashing into Angus & breaking back!
    for (let i = 0; i < greyEnd.length; i++) {
      const b0 = greyStart[i];
      const b1 = greyEnd[i];
      let curE, curN, curHeading, disarray = 0;

      if (i < 10) {
        const waveDelay = i < 3 ? 0 : (i < 6 ? 0.05 : 0.09);
        const wFwd = easeOutCubic(clamp((t - 0.04 - waveDelay) / 0.36, 0, 1));
        const ditchHitch = wFwd > 0.78 && wFwd < 0.95 ? (wFwd - 0.78) * 0.25 : 0;
        const effFwd = clamp(wFwd - ditchHitch, 0, 1);

        const recoilDistE = recoil * (162 + (i % 3) * 62);
        const recoilDriftN = recoil * ((i >= 6 ? 78 : -40) + (i % 2 === 0 ? 22 : -22));

        curE = lerp(b0[0], b1[0], effFwd) + recoilDistE;
        curN = lerp(b0[1], b1[1], effFwd) + recoilDriftN;
        const baseHeading = lerp(b0[2], b1[2], effFwd);
        curHeading = baseHeading + recoil * (i >= 6 ? -58 : 48);
        disarray = clamp(recoil * 0.98 + clashHeat * 0.28, 0, 1);
      } else {
        curE = lerp(b0[0], b1[0], footAdvance);
        curN = lerp(b0[1], b1[1], footAdvance);
        curHeading = b1[2];
      }

      drawTroopBlock(ctx, worldToScreen, pxPerMetre, [curE, curN, curHeading, b1[3]], meta.grey, {
        seed: 1500 + i * 37,
        gallopPhase: i < 10 ? gallopClock : 0,
        disarray
      });
    }

    // 8. Metallic steel-on-steel clash glints & splintered oak lance staves (ZERO blood or wounds!)
    if (clashHeat > 0.04 || recoil > 0.05) {
      ctx.save();
      const randS = mulberry32(154799);
      const splinterAlpha = Math.max(clashHeat * 0.88, recoil * 0.76);
      ctx.strokeStyle = `rgba(88, 54, 28, ${(splinterAlpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      for (let i = 0; i < 24; i++) {
        const sn = 671235 + randS() * 228;
        const se = 336000 + (randS() - 0.5) * 30;
        const sp = worldToScreen(se, sn);
        const ang = randS() * Math.PI * 2;
        const len = 4.0 + randS() * 5.8;
        ctx.beginPath();
        ctx.moveTo(sp.x - Math.cos(ang) * len * 0.5, sp.y - Math.sin(ang) * len * 0.5);
        ctx.lineTo(sp.x + Math.cos(ang) * len * 0.5, sp.y + Math.sin(ang) * len * 0.5);
        ctx.stroke();
      }
      if (clashHeat > 0.04) {
        for (let i = 0; i < 26; i++) {
          const sparkN = 671244 + randS() * 214;
          const sparkE = 335990 + (randS() - 0.5) * 18;
          const sp = worldToScreen(sparkE, sparkN);
          const pulse = Math.max(0, Math.sin(gallopClock * 1.1 + i * 2.1));
          if (pulse > 0.32) {
            const r = (3.4 + pulse * 5.0) * clashHeat;
            ctx.strokeStyle = `rgba(255, 246, 206, ${(0.98 * clashHeat).toFixed(3)})`;
            ctx.lineWidth = 1.55;
            ctx.beginPath();
            ctx.moveTo(sp.x - r, sp.y - r * 0.6); ctx.lineTo(sp.x + r, sp.y + r * 0.6);
            ctx.moveTo(sp.x - r * 0.6, sp.y + r); ctx.lineTo(sp.x + r * 0.6, sp.y - r);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    // Sir Andrew Flammock's Royal Standard of England surging to a spear's length of Angus's pikes!
    // On recoil, the famous broken oak lower pole staff remains at Angus's pike edge while he saves the flag!
    const bannerProg = easeOutCubic(clamp((t - 0.05) / 0.37, 0, 1));
    const bannerE = lerp(336640, 336000, bannerProg) + recoil * 140;
    const bannerN = lerp(671415, 671422, bannerProg) + recoil * 30;
    const bp = worldToScreen(bannerE, bannerN);
    if (recoil > 0.10) {
      const brokenPos = worldToScreen(335998, 671420);
      ctx.save();
      ctx.strokeStyle = `rgba(68, 42, 20, ${(0.90 * Math.min(1, recoil * 2)).toFixed(3)})`;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(brokenPos.x - 5, brokenPos.y + 4);
      ctx.lineTo(brokenPos.x + 6, brokenPos.y - 6);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    const bg = ctx.createRadialGradient(bp.x + 10, bp.y - 18, 2, bp.x + 10, bp.y - 18, 26);
    bg.addColorStop(0, "rgba(255, 234, 168, 0.38)");
    bg.addColorStop(1, "rgba(255, 234, 168, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bp.x + 10, bp.y - 18, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawDivisionBanner(ctx, bp.x, bp.y, "English", windClock * (1 + clashHeat * 2.2), true);

    // Scottish St Andrew's Saltires & English St George pennants
    drawDivisionBanner(ctx, worldToScreen(335945, 671340).x, worldToScreen(335945, 671340).y, "Scots", windClock, false);
    drawDivisionBanner(ctx, worldToScreen(335756, 671290).x, worldToScreen(335756, 671290).y, "Scots", windClock + 1.1, false);
    drawDivisionBanner(ctx, worldToScreen(335796, 671680).x, worldToScreen(335796, 671680).y, "Scots", windClock + 2.2, false);
    drawDivisionBanner(ctx, worldToScreen(336846, 671500).x, worldToScreen(336846, 671500).y, "English", windClock + 0.7, false);
    drawDivisionBanner(ctx, worldToScreen(336862, 671080).x, worldToScreen(336862, 671080).y, "English", windClock + 1.6, false);

    // 9. Translucent watercolour gunsmoke wisps & breaking late-morning shaft of light
    ctx.save();
    const smokeDrift = (reducedMotion && forcedPhase === null) ? 0.35 : (t * 0.85) % 1;
    const puffs = [
      { e: 336068, n: 671468, r: 48 },
      { e: 336128, n: 671310, r: 58 },
      { e: 336235, n: 671392, r: 72 },
      { e: 336025, n: 671255, r: 44 }
    ];
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const pe = pf.e + smokeDrift * 82 + Math.sin(i * 1.9 + windClock * 0.25) * 14;
      const pn = pf.n + smokeDrift * 42;
      const sp = worldToScreen(pe, pn);
      const rad = pf.r * pxPerMetre;
      const g = ctx.createRadialGradient(sp.x, sp.y, rad * 0.08, sp.x, sp.y, rad);
      g.addColorStop(0, `rgba(228, 226, 220, ${(0.22 + clashHeat * 0.16).toFixed(3)})`);
      g.addColorStop(0.6, `rgba(198, 196, 190, ${(0.10 + clashHeat * 0.07).toFixed(3)})`);
      g.addColorStop(1, "rgba(198, 196, 190, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Breaking late-morning light shaft slicing across the dust & pike points
    const rayAnchor = worldToScreen(336080, 671410);
    const rayG = ctx.createLinearGradient(rayAnchor.x + 240, rayAnchor.y - 280, rayAnchor.x - 180, rayAnchor.y + 240);
    rayG.addColorStop(0, "rgba(255, 246, 212, 0)");
    rayG.addColorStop(0.45, "rgba(255, 246, 212, 0.09)");
    rayG.addColorStop(1, "rgba(255, 246, 212, 0)");
    ctx.fillStyle = rayG;
    ctx.beginPath();
    ctx.moveTo(rayAnchor.x + 150, rayAnchor.y - 360);
    ctx.lineTo(rayAnchor.x + 340, rayAnchor.y - 250);
    ctx.lineTo(rayAnchor.x - 110, rayAnchor.y + 320);
    ctx.lineTo(rayAnchor.x - 290, rayAnchor.y + 210);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Slow drifting overcast cloud shadows across the Scottish landscape ("cloudy and lowering")
  function drawCloudShadows(ctx, cssW, cssH, cloudT, intensity) {
    if (intensity <= 0.01) return;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const x = ((cloudT * (26 + i * 10) + i * 440) % (cssW + 560)) - 280;
      const y = cssH * (0.20 + i * 0.29) + Math.sin(cloudT * 0.2 + i) * 32;
      const rx = 260 + i * 70;
      const ry = 115 + i * 38;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.22);
      ctx.scale(rx / ry, 1);
      const g = ctx.createRadialGradient(0, 0, ry * 0.14, 0, 0, ry);
      g.addColorStop(0, `rgba(28, 38, 52, ${(0.12 * intensity).toFixed(3)})`);
      g.addColorStop(1, "rgba(28, 38, 52, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, ry, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Luminous golden Scottish dawn light wash breaking from the east across Steps 1–2!
  function drawAtmosphericLighting(ctx, cssW, cssH, light, stepNum) {
    if (!light) return;
    ctx.save();
    if (stepNum <= 2) {
      // Warm golden-rose dawn glow breaking from the eastern Firth horizon
      const dawnG = ctx.createRadialGradient(cssW * 0.92, cssH * 0.24, 20, cssW * 0.85, cssH * 0.30, Math.max(cssW, cssH) * 0.95);
      dawnG.addColorStop(0, "rgba(255, 204, 120, 0.28)");
      dawnG.addColorStop(0.45, "rgba(246, 178, 102, 0.12)");
      dawnG.addColorStop(1, "rgba(38, 48, 72, 0.12)");
      ctx.fillStyle = dawnG;
      ctx.fillRect(0, 0, cssW, cssH);
    } else if (light.tint) {
      ctx.fillStyle = light.tint;
      ctx.fillRect(0, 0, cssW, cssH);
    }

    // Subtle warm sunlit edge vignette (deeper during twilight Step 10)
    const vig = ctx.createRadialGradient(cssW * 0.5, cssH * 0.5, Math.min(cssW, cssH) * 0.32, cssW * 0.5, cssH * 0.5, Math.max(cssW, cssH) * 0.74);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, stepNum === 10 ? "rgba(8, 14, 28, 0.42)" : "rgba(44, 30, 16, 0.18)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.restore();
  }

  function renderStepStill(ctx, worldToScreen, pxPerMetre, battleData, stepIndex, meta, showArrows) {
    const stepData = battleData.steps[stepIndex];
    const groupsMeta = battleData.groups;

    drawCampTents(ctx, worldToScreen, pxPerMetre, meta.showTents || "none");
    drawShips(ctx, worldToScreen, pxPerMetre, !!meta.showFleet, !!meta.showGalley, !!meta.galleyShot);
    if (showArrows !== false) drawMapArrows(ctx, worldToScreen, meta.arrows);

    if (meta.showArmies) {
      drawFledScattering(ctx, worldToScreen, pxPerMetre, meta.step);

      // Show English field cannon on Fa'side slope during Steps 6–8
      if (meta.step >= 6 && meta.step <= 8) {
        const guns = meta.step === 8
          ? [[337280, 671080], [337310, 671150], [337340, 671220], [337360, 671290], [337330, 671360]]
          : [[337010, 671310], [337025, 671375], [337018, 671440]];
        for (const [ge, gn] of guns) drawFieldCannon(ctx, worldToScreen, pxPerMetre, ge, gn, 270);
      }

      const order = ["argyll", "arran", "huntly", "angus", "shorse", "dacre", "somerset", "warwick", "hack", "gamboa", "bulmer", "grey"];
      for (const gid of order) {
        const g = stepData.groups[gid];
        if (!g || !g.blocks || g.blocks.length === 0) continue;
        for (let i = 0; i < g.blocks.length; i++) {
          drawTroopBlock(ctx, worldToScreen, pxPerMetre, g.blocks[i], groupsMeta[gid], {
            seed: (stepIndex + 1) * 1000 + gid.charCodeAt(0) * 19 + i * 13,
            pikeLevel: meta.step === 8 && gid === "angus" ? 0.72 : 0.16
          });
        }
        if (["angus", "arran", "huntly", "somerset", "warwick", "grey"].includes(gid)) {
          const b0 = g.blocks[0];
          const bp = worldToScreen(b0[0], b0[1]);
          drawDivisionBanner(ctx, bp.x, bp.y, groupsMeta[gid].side, stepIndex * 0.7, false);
        }
      }
    }
  }

  return {
    renderStepStill,
    renderStep7HedgehogSample,
    drawMemorialLights,
    drawCloudShadows,
    drawAtmosphericLighting,
    drawFocusHalo
  };
})();
