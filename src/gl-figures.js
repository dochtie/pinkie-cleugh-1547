// Raw WebGL2 instanced Jacques Callot 16th-century pen-and-wash miniature armies (Round 6).
// Fewer, LARGER, breathing, exquisitely drawn 256x256 etching-and-watercolour figures (3072x1536 atlas):
// - Expressive sculpted human profiles, tilted Scottish wool bonnets & fluted steel burgonets (ZERO bowling-ball dots!)
// - Four genuinely distinct equine compositions (3/4 front chest-on, high-stepping trot, resting/reining, wheeling flank)
// - Native mounted English St George's Cross standard-bearer & standing Scottish Saltire ensign inside the same etching hand
// - Coherent sheared full-silhouette 7 am Prussian-indigo dawn shadows under EVERY figure, horse & banner
// - Crisp copperplate plate clipping at close-up zoom (ZERO nav/caption collisions, ZERO milky fog!)

(function () {
  const S = window.PinkieState;

  function buildFigureAtlasCanvas() {
    const COLS = 12, ROWS = 6, CELL = 256;
    const c = document.createElement("canvas");
    c.width = COLS * CELL;
    c.height = ROWS * CELL;
    const ctx = c.getContext("2d");

    // Work in 160-unit logical design coordinates scaled 1.6x into crisp 256x256 retina cells!
    const SCALE = CELL / 160;

    function taper(x0, y0, x1, y1, w0, w1, col) {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x0 + nx * w0 * 0.5, y0 + ny * w0 * 0.5);
      ctx.lineTo(x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5);
      ctx.lineTo(x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5);
      ctx.lineTo(x0 - nx * w0 * 0.5, y0 - ny * w0 * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    // Tapered muscular limb with subtle etched shadow edge
    function drawLimb(x0, y0, x1, y1, x2, y2, w0, w1, w2, col, inkCol) {
      taper(x0, y0, x1, y1, w0, w1, col);
      taper(x1, y1, x2, y2, w1, w2, col);
      if (inkCol) {
        ctx.strokeStyle = inkCol;
        ctx.lineWidth = 0.85;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0 - w0 * 0.38, y0);
        ctx.lineTo(x1 - w1 * 0.38, y1);
        ctx.lineTo(x2 - w2 * 0.38, y2);
        ctx.stroke();
      }
    }

    // Fine Callot quill-pen parallel hatching inside a shaded garment zone
    function drawHatch(x0, y0, x1, y1, count, dx, dy) {
      ctx.strokeStyle = "rgba(24, 19, 15, 0.42)";
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1);
        const hx = x0 + (x1 - x0) * t;
        const hy = y0 + (y1 - y0) * t;
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + dx, hy + dy);
      }
      ctx.stroke();
    }

    // Sculpted 3/4 human head & headgear (fluted steel sallet/burgonet OR tilted Scottish flat bonnet — ZERO round dots!)
    function drawSculptedHead(hx, hy, style, accentCol) {
      // Sculpted neck & 3/4 jawline + nose bridge facing +X
      ctx.fillStyle = "#D9C3A3";
      ctx.beginPath();
      ctx.moveTo(hx - 2.6, hy + 4.8);
      ctx.lineTo(hx - 3.2, hy - 1.5);
      ctx.quadraticCurveTo(hx + 0.5, hy - 4.2, hx + 4.2, hy - 1.5);
      ctx.lineTo(hx + 4.8, hy + 0.8); // nose profile
      ctx.lineTo(hx + 3.6, hy + 2.0);
      ctx.quadraticCurveTo(hx + 2.8, hy + 4.6, hx + 0.4, hy + 4.8);
      ctx.closePath();
      ctx.fill();
      // Subtle bearded/shadowed jaw stroke
      ctx.strokeStyle = "rgba(38, 28, 20, 0.72)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(hx + 4.4, hy + 0.9);
      ctx.lineTo(hx + 3.2, hy + 3.6);
      ctx.lineTo(hx - 0.5, hy + 4.5);
      ctx.stroke();

      if (style === "burgonet" || style === "sallet") {
        // Fluted 16th-century steel helmet with swept brim, high comb & crisp golden dawn highlight!
        ctx.fillStyle = "#5B636C";
        ctx.strokeStyle = "#1B1713";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(hx - 8.2, hy + 2.0); // swept neck tail
        ctx.quadraticCurveTo(hx - 6.2, hy - 5.6, hx - 0.2, hy - 6.8); // high steel comb
        ctx.quadraticCurveTo(hx + 5.2, hy - 6.0, hx + 6.8, hy - 0.4); // brow peak
        ctx.lineTo(hx + 2.2, hy - 0.2);
        ctx.lineTo(hx + 1.0, hy + 2.8); // cheek-guard
        ctx.lineTo(hx - 3.6, hy + 2.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Bright dawn catch-light along eastern steel comb
        ctx.strokeStyle = "#FAF2DF";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(hx + 0.2, hy - 5.4);
        ctx.quadraticCurveTo(hx + 4.4, hy - 4.4, hx + 5.4, hy - 0.8);
        ctx.stroke();
        if (accentCol) {
          ctx.strokeStyle = accentCol;
          ctx.lineWidth = 1.8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(hx - 2.2, hy - 5.8);
          ctx.bezierCurveTo(hx - 8.5, hy - 10.5, hx - 12.5, hy - 5.0, hx - 11.5, hy + 1.0);
          ctx.stroke();
        }
      } else if (style === "bonnet") {
        // Authentic wide draped Scottish blue woollen bonnet (tam) tilted jauntily with fold crease!
        ctx.fillStyle = accentCol || "#1F3F63";
        ctx.strokeStyle = "#1B1713";
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(hx - 8.5, hy - 1.5);
        ctx.bezierCurveTo(hx - 8.2, hy - 6.2, hx + 3.2, hy - 6.6, hx + 7.2, hy - 2.6);
        ctx.quadraticCurveTo(hx + 5.5, hy - 0.4, hx - 1.5, hy - 0.4);
        ctx.quadraticCurveTo(hx - 6.5, hy + 0.5, hx - 8.5, hy - 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Woollen rim band & warm top highlight
        ctx.strokeStyle = "rgba(240, 232, 212, 0.28)";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(hx - 2.0, hy - 4.5); ctx.quadraticCurveTo(hx + 2.5, hy - 4.8, hx + 5.6, hy - 2.8);
        ctx.stroke();
      } else {
        // Shaggy dark hair bare-headed Scotsman
        ctx.fillStyle = "#3D2E22";
        ctx.beginPath();
        ctx.moveTo(hx - 4.8, hy + 1.5);
        ctx.quadraticCurveTo(hx - 5.2, hy - 4.8, hx + 0.8, hy - 4.8);
        ctx.quadraticCurveTo(hx + 4.8, hy - 4.2, hx + 4.2, hy - 1.0);
        ctx.quadraticCurveTo(hx + 0.2, hy - 1.8, hx - 2.4, hy + 1.5);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 12 GENUINELY VARIED CALLOT PEN-AND-WASH FOOT SOLDIERS (including native Saltire Standard-Bearer on v===10!)
    function drawFoot(cellX, cellY, cls, v) {
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const hSc = 0.92 + ((v * 5) % 7) * 0.025;
      // 100% tactically unified facing (Scots face east +X toward Esk; English face west -X) — ZERO backwards turnAside!
      const facing = (cls === 0 || cls === 1) ? +1 : -1;
      const poseType = v % 4; // 0=bracing forward, 1=planted alert, 2=leaning into shaft, 3=stepping into rank

      ctx.scale(facing, 1);

      // Subtle dark grounding pen wash beneath boots
      ctx.fillStyle = "rgba(26, 21, 16, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0.5, 0.6, 10.2, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sturdy anatomical legs (woollen hose & cuffed 16th-century boots)
      const bKneeX = poseType === 0 ? -6.4 : (poseType === 3 ? -7.2 : -3.8);
      const bFootX = poseType === 0 ? -8.8 : (poseType === 3 ? -9.5 : -4.8);
      const fKneeX = poseType === 0 ?  6.2 : (poseType === 3 ?  6.8 :  4.2);
      const fFootX = poseType === 0 ?  8.2 : (poseType === 3 ?  8.8 :  5.4);
      const hoseCol = cls === 0 ? "#38342E" : (cls === 1 ? "#A88B6A" : "#443A32");
      const bootCol = "#221A14";

      drawLimb(-2.6, -24 * hSc, bKneeX, -12.0 * hSc, bFootX, -1.6, 5.4, 3.9, 3.0, hoseCol, "rgba(22,18,14,0.78)");
      ctx.fillStyle = bootCol;
      ctx.beginPath(); ctx.ellipse(bFootX + 1.8, -1.1, 4.4, 2.1, 0, 0, Math.PI * 2); ctx.fill();

      drawLimb(2.8, -24 * hSc, fKneeX, -11.5 * hSc, fFootX, -1.2, 5.6, 4.0, 3.1, hoseCol, "rgba(22,18,14,0.84)");
      ctx.fillStyle = bootCol;
      ctx.beginPath(); ctx.ellipse(fFootX + 1.9, -0.9, 4.6, 2.2, 0, 0, Math.PI * 2); ctx.fill();

      const lean = poseType === 0 ? 3.4 : (poseType === 3 ? 2.4 : (poseType === 2 ? 1.6 : 0.4));

      if (cls === 0) {
        // SCOTS VANGUARD PIKEMEN — richly varied 1547 Lowland Scots with soaring 16-18 ft ash pikes & two-handed grip!
        const washes = [
          "rgba(24, 52, 84, 0.96)",  // deep Scots indigo jack
          "rgba(98, 84, 62, 0.95)",  // unbleached hodden-grey wool
          "rgba(36, 64, 94, 0.95)",  // faded indigo woollen cloak
          "rgba(86, 60, 40, 0.96)",  // stitched buff-brown leather jack
          "rgba(78, 85, 92, 0.96)",  // front-rank steel corselet
          "rgba(42, 58, 76, 0.96)",  // dark iron-indigo brigandine
          "rgba(108, 78, 50, 0.95)", // peat-russet woollen doublet
          "rgba(28, 56, 88, 0.95)",  // deep indigo plaid mantle
          "rgba(64, 70, 76, 0.95)",  // charcoal-slate quilted gambeson
          "rgba(88, 74, 54, 0.95)",  // weathered oak-brown jack
        ];
        const coat = (v === 10) ? "rgba(22, 48, 78, 0.98)" : washes[v % washes.length];
        const hemY = (-17.5 - (v % 3) * 2.4) * hSc;
        const shY  = -47.0 * hSc;

        // Asymmetric billowing Scottish woollen plaid/cloak breaking silhouette uniformity on v===2, 6, 7, 10
        if (v === 2 || v === 6 || v === 7 || v === 10) {
          ctx.fillStyle = (v === 6) ? "rgba(132, 102, 58, 0.90)" : "rgba(26, 52, 82, 0.92)";
          ctx.beginPath();
          ctx.moveTo(-6.8 + lean, shY + 1.2);
          ctx.bezierCurveTo(-18.0, shY + 9, -20.5, hemY - 2, -15.5, hemY + 4.8);
          ctx.quadraticCurveTo(-10.5, hemY + 2.2, -5.2, hemY + 1.0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(22, 18, 15, 0.74)"; ctx.lineWidth = 0.95; ctx.stroke();
          drawHatch(-16.0, shY + 10, -13.5, hemY + 2, 5, 4.2, 1.5);
        }

        // Broad-shouldered belted woollen doublet / padded jack / steel breastplate silhouette (NO teardrop blobs!)
        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.moveTo(-9.6 - (poseType === 0 ? 1.8 : 0), hemY + 1.5);
        ctx.lineTo(-10.4 + lean * 0.5, -28.0 * hSc); // cinched waist
        ctx.quadraticCurveTo(-12.2 + lean * 0.8, shY + 6.5, -9.2 + lean, shY + 0.5); // broad back shoulder
        ctx.quadraticCurveTo(1.2 + lean, shY - 3.6, 10.6 + lean, shY + 1.5); // broad eastern shoulder
        ctx.quadraticCurveTo(10.8 + lean * 0.6, -34.0 * hSc, 8.2 + lean * 0.3, -27.5 * hSc);
        ctx.lineTo(8.8 + lean * 0.2, hemY + 0.5);
        ctx.closePath();
        ctx.fill();

        // Steel breastplate dawn glint on front-rank veterans (v === 0, 4) or warm eastern dawn rim
        if (v === 4 || v === 0) {
          ctx.fillStyle = "rgba(250, 242, 220, 0.52)";
          ctx.beginPath(); ctx.ellipse(4.8 + lean * 0.7, shY + 11.0, 4.4, 9.2, 0.12, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = "rgba(250, 240, 214, 0.30)";
          ctx.beginPath(); ctx.ellipse(6.2 + lean * 0.7, shY + 9.0, 3.6, 9.6, 0.14, 0, Math.PI * 2); ctx.fill();
        }
        drawHatch(-9.8 + lean * 0.4, shY + 5, -8.8, hemY - 2, 6, 4.8, 1.4);

        // Belted saffron/ochre OR indigo woollen plaid sash slung diagonally across chest
        if (v === 1 || v === 3 || v === 6 || v === 8) {
          ctx.strokeStyle = (v === 1 || v === 6) ? "rgba(31, 63, 99, 0.86)" : "rgba(194, 152, 82, 0.86)";
          ctx.lineWidth = 4.0;
          ctx.beginPath(); ctx.moveTo(-7.2 + lean, shY + 2.5); ctx.lineTo(7.4, hemY - 2); ctx.stroke();
        }

        // Crisp quill-pen shadow edge, cinched leather waist belt & hanging broadsword/dirk
        ctx.strokeStyle = "rgba(22, 18, 15, 0.88)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-9.6 - (poseType === 0 ? 1.8 : 0), hemY + 1.5);
        ctx.lineTo(-10.4 + lean * 0.5, -28.0 * hSc);
        ctx.quadraticCurveTo(-12.2 + lean * 0.8, shY + 6.5, -9.2 + lean, shY + 0.5);
        ctx.moveTo(-9.2, -27.5 * hSc); ctx.lineTo(8.5, -26.8 * hSc);
        if (v % 2 === 0) {
          ctx.moveTo(-6.2, -26.0 * hSc); ctx.lineTo(-15.8, -9.5 * hSc);
        }
        ctx.stroke();

        // Round studded Scottish leather targe (shield) carried by select veterans (v === 5, 9)
        if (v === 5 || v === 9) {
          ctx.fillStyle = "#5B442E";
          ctx.strokeStyle = "#1E1813";
          ctx.lineWidth = 1.05;
          ctx.beginPath(); ctx.ellipse(-8.0 + lean * 0.3, -30 * hSc, 6.0, 8.4, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#C9B07A";
          ctx.beginPath(); ctx.arc(-7.5 + lean * 0.3, -30 * hSc, 1.8, 0, Math.PI * 2); ctx.fill();
        }

        // WEAPON / PAINTERLY RIPPLING SILK SALTIRE STANDARD (v===10) — DRAWN WITH TWO-HANDED GRIP!
        const sleeveCol = (v === 4 || v === 0) ? "#4E555E" : "#24364C";
        if (v === 10) {
          // HEROIC SCOTTISH SALTIRE STANDARD-BEARER (hand-painted rippling silk folds, sunlit crests & shaded troughs)
          const sx = 9.5 + lean, syTop = -140;
          taper(sx - 2, -2, sx, syTop, 2.5, 1.7, "#2C2117");
          taper(sx - 1.3, -6, sx + 0.5, syTop + 4, 0.6, 0.4, "#C8B084");
          // Two-handed grip on standard staff
          taper(-3.5 + lean, shY + 5, sx - 1.2, -28 * hSc, 4.2, 3.0, sleeveCol);
          taper(5.0 + lean, shY + 4, sx - 0.5, -39 * hSc, 4.2, 3.0, sleeveCol);
          ctx.fillStyle = "#D9C3A3";
          ctx.beginPath(); ctx.arc(sx - 1.0, -28 * hSc, 2.2, 0, Math.PI * 2); ctx.arc(sx - 0.4, -39 * hSc, 2.2, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = "#C69A44"; ctx.strokeStyle = "#1B1713"; ctx.lineWidth = 0.85;
          ctx.beginPath(); ctx.moveTo(sx, syTop - 9); ctx.lineTo(sx + 2.6, syTop); ctx.lineTo(sx - 2.6, syTop); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "rgba(232, 218, 186, 0.85)"; ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.moveTo(sx, syTop + 2); ctx.quadraticCurveTo(sx + 5, syTop + 10, sx + 3, syTop + 18); ctx.stroke();

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(sx, syTop + 3);
          ctx.bezierCurveTo(sx - 18, syTop - 10, sx - 38, syTop + 16, sx - 68, syTop + 4);
          ctx.lineTo(sx - 56, syTop + 19);
          ctx.lineTo(sx - 73, syTop + 36);
          ctx.bezierCurveTo(sx - 44, syTop + 44, sx - 20, syTop + 22, sx, syTop + 36);
          ctx.closePath();
          const bGrad = ctx.createLinearGradient(sx, syTop + 18, sx - 72, syTop + 22);
          bGrad.addColorStop(0.0, "#1A3758");
          bGrad.addColorStop(0.28, "#2B527E");
          bGrad.addColorStop(0.52, "#152E4A");
          bGrad.addColorStop(0.76, "#2C5682");
          bGrad.addColorStop(1.0, "#193352");
          ctx.fillStyle = bGrad;
          ctx.fill();
          ctx.clip();

          ctx.strokeStyle = "#EFE6D0"; ctx.lineWidth = 5.0; ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(sx - 2, syTop + 5);
          ctx.bezierCurveTo(sx - 20, syTop + 8, sx - 36, syTop + 26, sx - 59, syTop + 33);
          ctx.moveTo(sx - 58, syTop + 6);
          ctx.bezierCurveTo(sx - 38, syTop + 18, sx - 20, syTop + 22, sx - 2, syTop + 34);
          ctx.stroke();

          ctx.fillStyle = "rgba(10, 16, 26, 0.30)";
          ctx.beginPath();
          ctx.moveTo(sx - 28, syTop - 10); ctx.quadraticCurveTo(sx - 39, syTop + 18, sx - 45, syTop + 46);
          ctx.lineTo(sx - 30, syTop + 46); ctx.quadraticCurveTo(sx - 24, syTop + 18, sx - 17, syTop - 10);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = "rgba(252, 244, 218, 0.20)";
          ctx.beginPath();
          ctx.moveTo(sx - 12, syTop - 10); ctx.quadraticCurveTo(sx - 20, syTop + 16, sx - 24, syTop + 44);
          ctx.lineTo(sx - 15, syTop + 44); ctx.quadraticCurveTo(sx - 10, syTop + 16, sx - 5, syTop - 10);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(16, 18, 22, 0.42)"; ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(sx - 33, syTop + 6); ctx.quadraticCurveTo(sx - 37, syTop + 20, sx - 39, syTop + 34);
          ctx.moveTo(sx - 52, syTop + 10); ctx.quadraticCurveTo(sx - 54, syTop + 20, sx - 55, syTop + 29);
          ctx.stroke();
          ctx.restore();

          ctx.strokeStyle = "rgba(26, 22, 18, 0.68)"; ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(sx, syTop + 3);
          ctx.bezierCurveTo(sx - 18, syTop - 10, sx - 38, syTop + 16, sx - 68, syTop + 4);
          ctx.lineTo(sx - 56, syTop + 19);
          ctx.lineTo(sx - 73, syTop + 36);
          ctx.bezierCurveTo(sx - 44, syTop + 44, sx - 20, syTop + 22, sx, syTop + 36);
          ctx.closePath();
          ctx.stroke();
        } else if (v === 11) {
          // Scottish sergeant with crescent Lochaber pole-axe
          const axX = 20, axY = -108;
          taper(-4, -3, axX, axY, 2.6, 1.8, "#2E2217");
          taper(5.0 + lean, shY + 5, 11.0 + lean, -34 * hSc, 4.4, 3.1, sleeveCol);
          ctx.fillStyle = "#D9C3A3";
          ctx.beginPath(); ctx.arc(11.0 + lean, -34 * hSc, 2.3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#EAE1CB"; ctx.strokeStyle = "#1A1612"; ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(axX - 1, axY + 9); ctx.lineTo(axX + 8.5, axY - 8);
          ctx.quadraticCurveTo(axX + 12.0, axY + 3, axX + 1, axY + 14);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          // AUTHENTIC 16-18 FOOT SCOTTISH ASH PIKE (~3x man height!) with smooth progressive rank cant from front (v=0..2) to rear (v=7..9)!
          const slopes = [46, 40, 34, 27, 21, 16, 11, 6, 2, -2];
          const tipYs  = [-124, -129, -133, -137, -140, -142, -144, -145, -146, -144];
          const pSlope = slopes[v % slopes.length];
          const buttX = poseType === 0 ? -11 : (poseType === 3 ? -8 : -4);
          const buttY = -3;
          const tipX = buttX + pSlope;
          const tipY = tipYs[v % tipYs.length];

          // Slender tapered 18-ft ash shaft + sunlit eastern wood bevel
          taper(buttX, buttY, tipX, tipY, 2.15, 1.15, "#2F2419");
          taper(buttX + 0.55, buttY - 3, tipX + 0.40, tipY + 4, 0.56, 0.36, "#DFCA9A");

          // Two-handed grip placed directly ON the shaft!
          const tLow = 0.18, tHigh = 0.29;
          const gx1 = buttX + (tipX - buttX) * tLow,  gy1 = buttY + (tipY - buttY) * tLow;
          const gx2 = buttX + (tipX - buttX) * tHigh, gy2 = buttY + (tipY - buttY) * tHigh;
          taper(-3.8 + lean, shY + 5.5, gx1, gy1, 4.1, 3.0, sleeveCol);
          taper(5.2 + lean,  shY + 4.5, gx2, gy2, 4.3, 3.1, sleeveCol);
          ctx.fillStyle = "#D9C3A3";
          ctx.beginPath();
          ctx.arc(gx1, gy1, 2.1, 0, Math.PI * 2);
          ctx.arc(gx2, gy2, 2.2, 0, Math.PI * 2);
          ctx.fill();

          // Crisp leaf-shaped steel pike-head catching 7 am dawn light!
          const pAng = Math.atan2(tipY - buttY, tipX - buttX);
          ctx.save();
          ctx.translate(tipX, tipY);
          ctx.rotate(pAng);
          ctx.fillStyle = "#F4ECD8"; ctx.strokeStyle = "#1B1713"; ctx.lineWidth = 0.88;
          ctx.beginPath();
          ctx.moveTo(-1, 0); ctx.lineTo(3.8, -2.1); ctx.lineTo(13.5, 0); ctx.lineTo(3.8, 2.1);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        // Sculpted 3/4 head & genuinely varied Scottish headgear (steel sallets, dark/grey/blue bonnets, bare tousled hair)
        const hx = 1.8 + lean, hy = -54.0 * hSc;
        if (v === 10 || v === 0 || v === 4 || v === 11) drawSculptedHead(hx, hy, "sallet", v === 10 ? "#F4ECD8" : null);
        else if (v === 3 || v === 9) drawSculptedHead(hx, hy, "bare", null);
        else if (v === 1 || v === 6) drawSculptedHead(hx, hy, "bonnet", "#5A5248");
        else drawSculptedHead(hx, hy, "bonnet", v % 2 === 0 ? "#1F3F63" : "#2D4966");

      } else if (cls === 1) {
        // HIGHLAND ARCHER (Argyll): belted saffron/plaid tunic & curved yew longbow
        const shY = -46.5 * hSc, hemY = -18.5 * hSc;
        ctx.fillStyle = (v % 2 === 0) ? "rgba(134, 98, 50, 0.94)" : "rgba(32, 62, 94, 0.94)";
        ctx.beginPath();
        ctx.moveTo(-9.5, hemY); ctx.lineTo(-7.8 + lean, shY); ctx.lineTo(8.8 + lean, shY + 1); ctx.lineTo(9.4, hemY);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = (v % 2 === 0) ? "rgba(31,63,99,0.88)" : "rgba(201,164,92,0.88)";
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-6.5 + lean, shY + 1); ctx.lineTo(7.4, hemY - 2); ctx.stroke();
        drawHatch(-8.5, shY + 4, -8.0, hemY - 2, 5, 4.0, 1.2);
        ctx.strokeStyle = "#2E2115"; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(10.5 + lean, -82 * hSc); ctx.quadraticCurveTo(23.5 + lean, -46 * hSc, 9.5 + lean, -12 * hSc); ctx.stroke();
        ctx.strokeStyle = "rgba(28,25,22,0.42)"; ctx.lineWidth = 0.75;
        ctx.beginPath(); ctx.moveTo(10.5 + lean, -82 * hSc); ctx.lineTo(9.5 + lean, -12 * hSc); ctx.stroke();
        drawSculptedHead(1.2 + lean, -53.5 * hSc, v % 2 === 0 ? "bare" : "bonnet", "#1F3F63");

      } else if (cls === 3) {
        // ENGLISH FOOT (Warwick, Somerset, Dacre): white/madder Tudor coats + St George cross + bills/longbows
        const isArcher = (v % 2 === 1);
        const coats = ["rgba(163,48,31,0.95)", "rgba(232,222,200,0.97)", "rgba(148,40,25,0.95)", "rgba(136,36,22,0.95)"];
        const isWhiteCoat = (v % 4 === 1);
        const shY = -46.5 * hSc, hemY = -19.5 * hSc;
        ctx.fillStyle = coats[v % coats.length];
        ctx.beginPath();
        ctx.moveTo(-9.2, hemY); ctx.quadraticCurveTo(-10.5, (hemY + shY) * 0.5, -7.8 + lean, shY);
        ctx.quadraticCurveTo(1 + lean, shY - 3, 8.8 + lean, shY + 1);
        ctx.quadraticCurveTo(10.2, (hemY + shY) * 0.5, 7.8, hemY);
        ctx.closePath(); ctx.fill();
        drawHatch(-8.8, shY + 4, -8.2, hemY - 2, 5, 4.2, 1.2);
        ctx.strokeStyle = isWhiteCoat ? "#A3301F" : "rgba(244, 236, 218, 0.84)";
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(-4.2 + lean * 0.4, -33.5 * hSc); ctx.lineTo(5.2 + lean * 0.4, -33.5 * hSc);
        ctx.moveTo(0.5 + lean * 0.4, -39.5 * hSc); ctx.lineTo(0.5 + lean * 0.4, -27.5 * hSc);
        ctx.stroke();

        if (isArcher) {
          ctx.strokeStyle = "#312214"; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(10.5 + lean, -86 * hSc); ctx.quadraticCurveTo(25.0 + lean, -46 * hSc, 9.5 + lean, -10 * hSc); ctx.stroke();
          ctx.strokeStyle = "rgba(28,25,22,0.42)"; ctx.lineWidth = 0.75;
          ctx.beginPath(); ctx.moveTo(10.5 + lean, -86 * hSc); ctx.lineTo(9.5 + lean, -10 * hSc); ctx.stroke();
        } else {
          const bx = 13 + (v % 3) * 4, by = -112 - (v % 3) * 4;
          taper(-5, -5, bx, by, 2.4, 1.6, "#2E2116");
          ctx.fillStyle = "#EAE1CA"; ctx.strokeStyle = "#1A1612"; ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(bx - 1, by + 6); ctx.lineTo(bx + 4.8, by - 12.5);
          ctx.quadraticCurveTo(bx + 13.0, by - 5, bx + 6.5, by + 3.0); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        drawSculptedHead(1.2 + lean, -53.5 * hSc, "sallet", null);

      } else if (cls === 4) {
        // ENGLISH HACKBUTTERS & SPANISH GUNNERS
        const shY = -46.5 * hSc, hemY = -19.5 * hSc;
        ctx.fillStyle = "rgba(74, 38, 31, 0.95)";
        ctx.beginPath(); ctx.moveTo(-8.5, hemY); ctx.lineTo(-7.6 + lean, shY); ctx.lineTo(8.2 + lean, shY); ctx.lineTo(8.4, hemY); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#A3301F"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-5.5 + lean, shY + 1); ctx.lineTo(6.5, hemY - 3); ctx.stroke();
        taper(-11, -29 * hSc, 31, -60 * hSc, 3.5, 1.8, "#2B2118");
        drawSculptedHead(0.5 + lean, -53.5 * hSc, "burgonet", null);
      }
      ctx.restore();
    }

    // 12 UNIFIED-FACING CALLOT FLEMISH DESTRIERS & ARMOURED TUDOR DEMI-LANCERS (ZERO backwards horses!)
    function drawRider(cellX, cellY, isEnglish, v, dir) {
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const coats = isEnglish
        ? ["#7D4829", "#3E2618", "#ACA79C", "#68351D", "#28221F", "#9E7548", "#C8C2B4", "#583520", "#764E30", "#4A3C31", "#4C2C1B", "#BCB6A8"]
        : ["#5E4834", "#745E44", "#463B31", "#857D70", "#513E2D", "#6E553D", "#3E342B", "#7A6A56", "#614D39", "#4E4337", "#7D7466", "#584431"];
      const manes = ["#1E1510", "#14100C", "#4A4742", "#1C120D", "#100E0C", "#362518", "#5E5952", "#1B130E", "#261810", "#181410", "#16100C", "#54504A"];
      const coat = coats[v % coats.length];
      const mane = manes[v % manes.length];

      // 100% UNIFIED TACTICAL FACING (Lord Grey's horsemen ALL face WEST -X toward the Esk; zero backwards horses!)
      // Varied noble Renaissance postures:
      // A (0, 4, 8): 3/4 oblique-forward charger turning neck slightly toward viewer
      // B (1, 5, 9, 11): Proud high-stepping trot (bent raised foreleg, arched crest, sweeping tail)
      // C (2, 6):    Poised snorting/champing bit (lowered crest, alert stance)
      // D (3, 7):    Coiled reining destrier (tucked chin, eager arched neck, stepped hind leg)
      // E (10):      HEROIC MOUNTED STANDARD-BEARER (St George's Cross / Saltire)
      const isFrontOblique = (v === 0 || v === 4 || v === 8);
      const isTrotting     = (v === 1 || v === 5 || v === 9 || v === 11);
      const isGrazing      = (v === 2 || v === 6);
      const isReining      = (v === 3 || v === 7);
      const isBannerBearer = (v === 10);

      const effDir = dir;
      ctx.scale(effDir, 1);

      // Grounding hoof pen wash
      ctx.fillStyle = "rgba(26, 21, 16, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 1.0, isFrontOblique ? 18 : 25, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isFrontOblique) {
        // ── ARCHETYPE A: NOBLE 3/4 OBLIQUE FLEMISH DESTRIER ──
        drawLimb(-14.5, -25, -18.0, -12.5, -15.5, -1.0, 5.2, 2.7, 2.0, "#33261E", null);
        drawLimb(-9.5,  -23, -11.5, -11.5, -10.0, -0.7, 5.5, 2.8, 2.0, coat, "rgba(22,16,12,0.84)");

        ctx.strokeStyle = mane; ctx.lineWidth = 3.0; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-18, -36); ctx.bezierCurveTo(-26, -32, -26, -18, -22, -9); ctx.stroke();

        // Leaner, longer noble warhorse barrel & broad 3/4 chest
        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.moveTo(-16.5, -40);
        ctx.quadraticCurveTo(-5, -41.5, 9, -41);
        ctx.quadraticCurveTo(19, -38, 19.5, -27);
        ctx.quadraticCurveTo(12, -21, -1, -22);
        ctx.quadraticCurveTo(-17, -23.5, -20, -31.5);
        ctx.quadraticCurveTo(-21, -38, -16.5, -40);
        ctx.closePath();
        ctx.fill();

        // Graceful arched 3/4 neck & noble horse head
        ctx.beginPath();
        ctx.moveTo(5, -40);
        ctx.bezierCurveTo(11, -53, 18.5, -60, 22.5, -56.5);
        ctx.lineTo(24.5, -61.5);
        ctx.lineTo(26.0, -55.5);
        ctx.lineTo(29.0, -42.5);
        ctx.quadraticCurveTo(26.0, -39.5, 22.5, -41.5);
        ctx.lineTo(18.5, -47.5);
        ctx.quadraticCurveTo(18.0, -36, 17.0, -28);
        ctx.closePath();
        ctx.fill();

        drawHatch(-13, -34, -2, -24, 5, 6.0, 2.2);
        ctx.strokeStyle = "rgba(24, 18, 14, 0.86)"; ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(5, -40); ctx.bezierCurveTo(11, -53, 18.5, -60, 22.5, -56.5); ctx.lineTo(29.0, -42.5);
        ctx.moveTo(19.5, -27); ctx.quadraticCurveTo(8, -21, -11, -23); ctx.quadraticCurveTo(-20, -27, -18, -38);
        ctx.stroke();

        // Riveted steel chamfron (head armour) & chest peytral dawn glint on heavy gendarmes!
        if (isEnglish) {
          ctx.fillStyle = "#67707A"; ctx.strokeStyle = "#1E1915"; ctx.lineWidth = 0.85;
          ctx.beginPath(); ctx.moveTo(22.0, -55.5); ctx.lineTo(25.2, -54.0); ctx.lineTo(28.2, -43.0); ctx.lineTo(24.5, -43.5); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#FAF2DF"; ctx.lineWidth = 1.05;
          ctx.beginPath(); ctx.moveTo(23.2, -54.5); ctx.lineTo(26.8, -44.0); ctx.stroke();
        } else {
          ctx.strokeStyle = "rgba(248, 242, 228, 0.78)"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(23.5, -54); ctx.lineTo(27.5, -43.5); ctx.stroke();
        }

        drawLimb(14.5, -26.5, 17.5, -13.5, 16.0, -0.9, 4.6, 2.5, 1.9, "#33261E", null);
        drawLimb(8.5,  -25.5, 10.5, -12.5,  9.2, -0.5, 5.0, 2.6, 1.9, coat, "rgba(22,16,12,0.86)");
      } else {
        // ── ARCHETYPES B, C, D, E, F: NOBLE SIDE-3/4 RENAISSANCE WARHORSES ──
        const stride = isTrotting ? 6.8 : (isReining ? 3.2 : (isBannerBearer ? 2.8 : 0));
        drawLimb(-15, -25.5, -19.5 - stride * 0.4, -12.5, -17.5 - stride * 0.7, -0.9, 5.2, 2.6, 1.9, "#31251E", null);
        drawLimb( 13.5, -24.5, 15.5 + stride * 0.4, -11.5, 14.5 + stride * 0.6, -0.9, 4.6, 2.4, 1.8, "#31251E", null);

        ctx.strokeStyle = mane; ctx.lineWidth = 3.1; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-23.0, -36.5);
        ctx.bezierCurveTo(-32 - (isTrotting ? 5 : 0), -34, -35, -21, -30 - (v % 3) * 3.0, -9);
        ctx.stroke();

        const hYOff = isGrazing ? 11 : (isTrotting ? -7.5 : (isReining ? -6.0 : (isBannerBearer ? -5.5 : 0)));
        const hXOff = isGrazing ? 5 : (isReining ? -4.5 : (isTrotting ? -2 : 0));
        const noseDrop = isGrazing ? 6 : (isReining ? 3.5 : 0);

        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.moveTo(7, -41.5);
        ctx.bezierCurveTo(15.5, -52 + hYOff * 0.45, 22.0 + hXOff * 0.5, -60 + hYOff * 0.75, 28.5 + hXOff, -58.0 + hYOff);
        ctx.lineTo(30.5 + hXOff, -62.8 + hYOff);
        ctx.lineTo(32.5 + hXOff, -56.8 + hYOff);
        ctx.lineTo(39.8 + hXOff - (isReining ? 4.5 : 0), -44.0 + hYOff + noseDrop);
        ctx.quadraticCurveTo(37.5 + hXOff - (isReining ? 4.5 : 0), -40.5 + hYOff + noseDrop, 33.8 + hXOff - (isReining ? 3.5 : 0), -41.5 + hYOff + noseDrop * 0.7);
        ctx.lineTo(26.5 + hXOff * 0.5, -46.0 + hYOff * 0.7);
        ctx.quadraticCurveTo(24.5, -34, 20.5, -25.5);
        ctx.quadraticCurveTo(2, -21.5, -15.5, -24.5);
        ctx.bezierCurveTo(-26.0, -26.5, -27.0, -40, -17, -42);
        ctx.quadraticCurveTo(-5, -39.5, 7, -41.5);
        ctx.closePath();
        ctx.fill();

        if (v === 2 || v === 6 || v === 11) {
          ctx.fillStyle = "rgba(248, 244, 236, 0.38)";
          ctx.beginPath(); ctx.ellipse(-8, -34, 7.0, 3.6, 0.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(8, -33, 5.5, 3.1, -0.2, 0, Math.PI * 2); ctx.fill();
        }
        drawHatch(-18, -34, 2, -24, 6, 5.5, 2.2);
        ctx.strokeStyle = "rgba(24, 18, 14, 0.84)"; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(7, -41.5);
        ctx.bezierCurveTo(15.5, -52 + hYOff * 0.45, 22.0 + hXOff * 0.5, -60 + hYOff * 0.75, 28.5 + hXOff, -58.0 + hYOff);
        ctx.lineTo(39.8 + hXOff - (isReining ? 4.5 : 0), -44.0 + hYOff + noseDrop);
        ctx.moveTo(20.5, -25.5); ctx.quadraticCurveTo(2, -21.5, -15.5, -24.5);
        ctx.bezierCurveTo(-26.0, -26.5, -27.0, -40, -17, -42);
        ctx.stroke();

        // Steel chamfron face-plate on heavy English gendarmes (v=1, 5, 11)
        if (isEnglish && (v === 1 || v === 5 || v === 11)) {
          ctx.fillStyle = "#6A737D"; ctx.strokeStyle = "#1E1915"; ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(28.5 + hXOff, -57.5 + hYOff);
          ctx.lineTo(31.8 + hXOff, -56.0 + hYOff);
          ctx.lineTo(38.6 + hXOff, -44.8 + hYOff + noseDrop);
          ctx.lineTo(35.0 + hXOff, -45.2 + hYOff + noseDrop);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        ctx.strokeStyle = mane; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(8.5, -42.5); ctx.quadraticCurveTo(18.5, -53 + hYOff * 0.45, 27.5 + hXOff, -56 + hYOff); ctx.stroke();
        ctx.strokeStyle = "rgba(24, 18, 14, 0.70)"; ctx.lineWidth = 0.85;
        ctx.beginPath(); ctx.moveTo(35.0 + hXOff - (isReining ? 3.5 : 0), -43 + hYOff + noseDrop); ctx.quadraticCurveTo(19, -44 + hYOff * 0.3, 6.5, -48.5); ctx.stroke();

        if (isGrazing) {
          drawLimb(-17.5, -27, -20.0, -13.5, -15.5, -2.0, 5.8, 2.9, 2.0, coat, "rgba(22,16,12,0.86)");
        } else {
          drawLimb(-17.5, -27, -22.5 + stride * 0.45, -13.5, -20.5 + stride * 0.65, -0.8, 5.8, 2.9, 2.0, coat, "rgba(22,16,12,0.86)");
        }
        if (isTrotting || isReining) {
          drawLimb(17.0, -26.5, 25.5, -17.0, 21.0, -6.2, 5.2, 2.7, 1.9, coat, "rgba(22,16,12,0.86)");
        } else {
          drawLimb(17.0, -26.5, 18.0 - stride * 0.35, -12.5, 19.0 - stride * 0.50, -0.8, 5.2, 2.7, 1.9, coat, "rgba(22,16,12,0.86)");
        }
      }

      // Flowing Tudor barded caparison & steel chest peytral on heavy gendarmes
      if (isEnglish && (v === 1 || v === 4 || v === 5 || v === 10 || v === 11)) {
        const capCol = (v === 10 || v === 11) ? "rgba(158, 42, 26, 0.95)" : (v === 4 ? "rgba(234, 224, 200, 0.95)" : "rgba(136, 36, 22, 0.93)");
        ctx.fillStyle = capCol;
        ctx.beginPath();
        ctx.moveTo(-23, -37);
        ctx.quadraticCurveTo(-8, -42, 16, -39);
        ctx.quadraticCurveTo(23, -31, 21.5, -18.5);
        ctx.lineTo(10, -20.5);
        ctx.quadraticCurveTo(-2, -17.5, -21, -19.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(24, 18, 14, 0.74)"; ctx.lineWidth = 0.9; ctx.stroke();
        ctx.strokeStyle = (v === 4) ? "rgba(163, 48, 31, 0.78)" : "rgba(218, 188, 118, 0.80)";
        ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(-20, -21.5); ctx.quadraticCurveTo(0, -20.0, 20, -21.0); ctx.stroke();
      } else {
        ctx.fillStyle = isEnglish
          ? (v % 3 === 1 ? "rgba(236, 226, 204, 0.95)" : "rgba(154, 42, 26, 0.93)")
          : "rgba(31, 63, 99, 0.93)";
        ctx.beginPath(); ctx.moveTo(-12, -41.5); ctx.lineTo(8, -41.5); ctx.lineTo(9, -29.0); ctx.lineTo(-13, -30.0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(24, 18, 14, 0.64)"; ctx.lineWidth = 0.85; ctx.stroke();
      }

      // Armoured rider (steel cuirass + crimson cloak, buff leather brigandine + sash, cream St George surcoat, blued plate)
      const rLean = isTrotting ? 2.6 : (isGrazing ? -1.2 : (isReining ? -0.8 : (isFrontOblique ? 1.4 : 0.4)));
      drawLimb(-1, -40.5, 2.0, -30.5, 0.8, -21.5, 5.2, 3.7, 2.9, "#2A2520", "rgba(18,14,11,0.84)");

      if (isEnglish && (v === 0 || v === 3 || v === 4 || v === 5 || v === 9 || v === 11)) {
        ctx.fillStyle = (v === 11) ? "rgba(148, 36, 22, 0.95)" : "rgba(128, 34, 24, 0.91)";
        ctx.beginPath();
        ctx.moveTo(-4.8 + rLean, -56.5);
        ctx.bezierCurveTo(-16.5, -53, -24.0, -42, -22.0, -29.5);
        ctx.quadraticCurveTo(-14.5, -31.5, -6.0, -39.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(24, 18, 14, 0.74)"; ctx.lineWidth = 0.9; ctx.stroke();
        drawHatch(-18.5, -46, -15.5, -32.5, 4, 4.0, 1.5);
      }

      const riderStyle = v % 4;
      const isWhiteTabard = isEnglish && (riderStyle === 2 || isBannerBearer);
      ctx.fillStyle = isEnglish
        ? (isWhiteTabard ? "#EFE6D0" : (riderStyle === 0 ? "#666F79" : (riderStyle === 1 ? "#785D43" : "#3E454E")))
        : "#1F3F63";
      ctx.beginPath();
      ctx.moveTo(-7.0, -40.5);
      ctx.quadraticCurveTo(-8.0 + rLean * 0.5, -49, -6.4 + rLean, -58.5);
      ctx.quadraticCurveTo(1.0 + rLean, -60.5, 7.8 + rLean, -57.2);
      ctx.quadraticCurveTo(8.8 + rLean * 0.5, -48, 6.6, -39.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(24, 18, 14, 0.82)"; ctx.lineWidth = 1.05; ctx.stroke();

      if (isEnglish) {
        if (isWhiteTabard) {
          drawHatch(-6.2, -54, -5.4, -42, 4, 3.2, 1.0);
          ctx.strokeStyle = "#A3301F"; ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.moveTo(-2.5 + rLean * 0.5, -48.5); ctx.lineTo(4.5 + rLean * 0.5, -48.5);
          ctx.moveTo(1.0 + rLean * 0.5, -54); ctx.lineTo(1.0 + rLean * 0.5, -43.5);
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(250, 244, 226, 0.46)";
          ctx.beginPath(); ctx.ellipse(3.8 + rLean * 0.7, -50.5, 3.2, 6.4, 0.14, 0, Math.PI * 2); ctx.fill();
          if (riderStyle === 1 || riderStyle === 3) {
            ctx.strokeStyle = "#A3301F"; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(-4.8 + rLean, -56.5); ctx.lineTo(5.2, -41.5); ctx.stroke();
          }
        }
      }

      const plumeCol = isEnglish && (v === 0 || v === 3 || v === 4 || v === 8 || v === 10 || v === 11)
        ? ((v === 11 || v === 10 || v === 0 || v === 3) ? "#A3301F" : "#F4ECD8")
        : null;
      drawSculptedHead(0.8 + rLean, -63.8, isEnglish ? "burgonet" : "bonnet", plumeCol);

      // WEAPON / PAINTERLY RIPPLING SILK HERALDIC STANDARD — ALL BANNERS & PENNONS STREAM WEST (wf = -effDir)!
      const wf = -effDir;
      if (isBannerBearer) {
        const sx = 6.5 + rLean, syTop = -142;
        taper(4.5, -38, sx, syTop, 2.5, 1.7, "#2A2016");
        taper(5.0, -40, sx + 0.5, syTop + 4, 0.6, 0.4, "#CCB488");
        ctx.fillStyle = "#C69A44"; ctx.strokeStyle = "#2A2118"; ctx.lineWidth = 0.85;
        ctx.beginPath(); ctx.moveTo(sx, syTop - 9); ctx.lineTo(sx + 2.6, syTop); ctx.lineTo(sx - 2.6, syTop); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(163, 48, 31, 0.85)"; ctx.lineWidth = 1.05;
        ctx.beginPath(); ctx.moveTo(sx, syTop + 2); ctx.quadraticCurveTo(sx - wf * 6, syTop + 11, sx - wf * 4, syTop + 20); ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, syTop + 2);
        ctx.bezierCurveTo(sx + wf * 20, syTop - 11, sx + wf * 44, syTop + 16, sx + wf * 74, syTop + 4);
        ctx.lineTo(sx + wf * 58, syTop + 20);
        ctx.lineTo(sx + wf * 78, syTop + 37);
        ctx.bezierCurveTo(sx + wf * 46, syTop + 45, sx + wf * 22, syTop + 22, sx, syTop + 36);
        ctx.closePath();
        if (isEnglish) {
          const sGrad = ctx.createLinearGradient(sx, syTop + 18, sx + wf * 76, syTop + 22);
          sGrad.addColorStop(0.0, "#EAE0C8");
          sGrad.addColorStop(0.26, "#FCF6E6");
          sGrad.addColorStop(0.50, "#D3C5A8");
          sGrad.addColorStop(0.76, "#F8F0DC");
          sGrad.addColorStop(1.0, "#D8CBB0");
          ctx.fillStyle = sGrad;
        } else {
          ctx.fillStyle = "#1F3F63";
        }
        ctx.fill();
        ctx.clip();

        if (isEnglish) {
          ctx.strokeStyle = "#A3301F"; ctx.lineWidth = 5.4;
          ctx.beginPath();
          ctx.moveTo(sx + wf * 27, syTop - 4);
          ctx.bezierCurveTo(sx + wf * 30, syTop + 12, sx + wf * 26, syTop + 26, sx + wf * 29, syTop + 42);
          ctx.moveTo(sx - wf * 2, syTop + 18);
          ctx.bezierCurveTo(sx + wf * 20, syTop + 14, sx + wf * 42, syTop + 26, sx + wf * 68, syTop + 19);
          ctx.stroke();
          ctx.fillStyle = "rgba(42, 34, 26, 0.24)";
          ctx.beginPath();
          ctx.moveTo(sx + wf * 32, syTop - 10); ctx.quadraticCurveTo(sx + wf * 42, syTop + 18, sx + wf * 48, syTop + 46);
          ctx.lineTo(sx + wf * 34, syTop + 46); ctx.quadraticCurveTo(sx + wf * 28, syTop + 18, sx + wf * 21, syTop - 10);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(38, 30, 22, 0.36)"; ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(sx + wf * 36, syTop + 6); ctx.quadraticCurveTo(sx + wf * 40, syTop + 20, sx + wf * 42, syTop + 34);
          ctx.moveTo(sx + wf * 56, syTop + 10); ctx.quadraticCurveTo(sx + wf * 58, syTop + 20, sx + wf * 59, syTop + 30);
          ctx.stroke();
        } else {
          ctx.strokeStyle = "#F4ECD8"; ctx.lineWidth = 4.8;
          ctx.beginPath();
          ctx.moveTo(sx + wf * 4, syTop + 4); ctx.lineTo(sx + wf * 56, syTop + 34);
          ctx.moveTo(sx + wf * 56, syTop + 4); ctx.lineTo(sx + wf * 4, syTop + 34);
          ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = "rgba(36, 28, 20, 0.72)"; ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(sx, syTop + 2);
        ctx.bezierCurveTo(sx + wf * 20, syTop - 11, sx + wf * 44, syTop + 16, sx + wf * 74, syTop + 4);
        ctx.lineTo(sx + wf * 58, syTop + 20);
        ctx.lineTo(sx + wf * 78, syTop + 37);
        ctx.bezierCurveTo(sx + wf * 46, syTop + 45, sx + wf * 22, syTop + 22, sx, syTop + 36);
        ctx.closePath();
        ctx.stroke();
      } else if (v === 8 && isEnglish) {
        // Mounted cavalry trumpeter sounding assembly
        ctx.strokeStyle = "#2A2016"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(4 + rLean, -54); ctx.lineTo(13 + rLean, -61); ctx.stroke();
        taper(7 + rLean, -62, 27 + rLean, -73, 1.4, 4.5, "#D6AA48");
        ctx.strokeStyle = "#2A2118"; ctx.lineWidth = 0.75;
        ctx.beginPath(); ctx.moveTo(7 + rLean, -62); ctx.lineTo(27 + rLean, -73); ctx.stroke();
        ctx.fillStyle = "#A3301F";
        ctx.beginPath();
        ctx.moveTo(15 + rLean, -66.5); ctx.lineTo(24 + rLean, -71);
        ctx.lineTo(25 + rLean, -60); ctx.lineTo(15 + rLean, -57);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (v === 11) {
        // Armoured cavalry captain raising steel broadsword
        taper(5 + rLean, -49, 25 + rLean, -88, 2.5, 0.95, "#ECEEEB");
        ctx.strokeStyle = "#2A2118"; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(2.0 + rLean, -52); ctx.lineTo(10.0 + rLean, -47.5); ctx.stroke();
      } else {
        // TALL 12-FOOT HEAVY CAVALRY LANCES (~2.5x horse height!) creating an unmistakable bristling Renaissance lance forest!
        const lSlopes = [40, 48, 16, 26, 44, 52, 10, 20, 32, 12];
        const lTipYs  = [-126, -118, -140, -135, -124, -116, -139, -136, -130, -142];
        const lTipX = 3 + lSlopes[v % lSlopes.length];
        const lTipY = lTipYs[v % lTipYs.length];
        taper(0, -34, lTipX, lTipY, 2.35, 1.05, "#2C2217");
        taper(0.6, -36, lTipX - 0.4, lTipY + 4, 0.55, 0.35, "#D8C294");
        const lAng = Math.atan2(lTipY - (-34), lTipX);
        ctx.save();
        ctx.translate(6 + Math.cos(lAng) * 7, -45 + Math.sin(lAng) * 7);
        ctx.rotate(lAng);
        ctx.fillStyle = "#727A84"; ctx.strokeStyle = "#2A2118"; ctx.lineWidth = 0.75;
        ctx.beginPath(); ctx.moveTo(-2, -3.6); ctx.lineTo(6.5, 0); ctx.lineTo(-2, 3.6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(lTipX, lTipY); ctx.rotate(lAng);
        ctx.fillStyle = "#F4ECD8";
        ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(10.5, 0); ctx.lineTo(2, -1.9); ctx.lineTo(2, 1.9); ctx.closePath();
        ctx.fill(); ctx.restore();

        if (v === 1 || v === 3 || v === 4 || v === 5 || v === 7) {
          const pDrop = (v % 2 === 0) ? 7 : 11;
          ctx.fillStyle = isEnglish ? (v === 5 || v === 7 ? "#EFE6D0" : "#A3301F") : "#1F3F63";
          ctx.beginPath();
          ctx.moveTo(lTipX + wf * 1, lTipY + 4);
          ctx.quadraticCurveTo(lTipX + wf * 9, lTipY + pDrop * 0.4, lTipX + wf * 19, lTipY + pDrop);
          ctx.lineTo(lTipX + wf * 12, lTipY + pDrop + 2.4);
          ctx.lineTo(lTipX + wf * 18, lTipY + pDrop + 6.4);
          ctx.quadraticCurveTo(lTipX + wf * 8, lTipY + pDrop * 0.7 + 3.5, lTipX + wf * 1.5, lTipY + 10);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(36, 28, 20, 0.56)"; ctx.lineWidth = 0.65; ctx.stroke();
        }
      }

      ctx.restore();
    }

    for (let v = 0; v < COLS; v++) {
      const cx = v * CELL;
      drawFoot(cx,  0 * CELL, 0, v);
      drawFoot(cx,  1 * CELL, 1, v);
      drawRider(cx, 2 * CELL, false, v, +1);
      drawFoot(cx,  3 * CELL, 3, v);
      drawFoot(cx,  4 * CELL, 4, v);
      drawRider(cx, 5 * CELL, true, v, -1);
    }
    return c;
  }

  // Generate ~3,100 exquisitely drawn Jacques Callot figures in tight, overlapping Renaissance rank-and-file formations
  // matching battle-data.json 100% — genuine shoulder-to-shoulder pike schiltrons & knee-to-knee cavalry squadrons!
  function buildStep3Instances() {
    const rng = S.mulberry32(15470719);
    const s3 = S.BD.steps[2].groups;
    const KIND_ROW = {
      pike: 0, highland: 1, prick: 2,
      bill: 3, archer: 3, hackbut: 4, spanish: 4,
      lancer: 5, border: 5,
    };

    const records = [];
    const heroAnchors = [
      [332564, 672062], [332612, 672136], [332578, 671972],
      [332542, 672074], [332586, 672042], [332580, 671785], [332765, 672450],
      [337516, 673164], [337496, 673148], [337544, 673174], [337626, 673228], [337930, 673800],
    ];
    function nearHero(e, n, r) {
      const r2 = r * r;
      for (let i = 0; i < heroAnchors.length; i++) {
        const de = heroAnchors[i][0] - e, dn = heroAnchors[i][1] - n;
        if (de * de + dn * dn < r2) return true;
      }
      return false;
    }

    for (const [gid, g] of Object.entries(s3)) {
      const meta = S.BD.groups[gid];
      const isScots = meta.side === "Scots";
      const isCav = ["prick", "lancer", "border", "spanish"].includes(meta.kind);
      const isWinged = (meta.kind === "archer" || meta.kind === "bill");
      const rowCls = KIND_ROW[meta.kind] !== undefined ? KIND_ROW[meta.kind] : 0;

      if (gid === "angus") {
        // Earl of Angus's 6,000 vanguard pikemen (exact battle-data.json footprint 332510..332710, 671925..672205):
        // Four cohesive overlapping Callot pike companies (schiltrons) separated by narrow organic company lanes,
        // plus a few men hurrying out from the 4th barley-tent ridge to join their ranks at 7 am!
        const companies = [
          { cx: 332592, cy: 672146, depth: 92,  width: 64, rot: 0.14 }, // north company
          { cx: 332578, cy: 672056, depth: 108, width: 68, rot: 0.13 }, // centre hero schiltron
          { cx: 332592, cy: 671968, depth: 96,  width: 66, rot: 0.14 }, // south company
          { cx: 332676, cy: 672074, depth: 68,  width: 158, rot: 0.12 }, // eastern supporting pike hedge
        ];
        for (let ci = 0; ci < companies.length; ci++) {
          const co = companies[ci];
          const cosR = Math.cos(co.rot), sinR = Math.sin(co.rot);
          const stepRank = 4.6, stepFile = 4.0;
          const nR = Math.max(4, Math.round(co.depth / stepRank));
          const nF = Math.max(4, Math.round(co.width / stepFile));
          for (let ri = 0; ri < nR; ri++) {
            const u = (ri / Math.max(1, nR - 1)) * 2 - 1; // -1 west rear -> +1 east front
            for (let fi = 0; fi < nF; fi++) {
              const v = (fi / Math.max(1, nF - 1)) * 2 - 1;
              // Gently rounded organic schiltron corners + natural 7 am muster ragged rear edge
              const corner = Math.pow(Math.abs(u), 3.6) + Math.pow(Math.abs(v), 3.6);
              if (corner > 1.24) continue;
              if (u < -0.78 && rng() < 0.34) continue;
              if (rng() < 0.085) continue; // subtle human breathing pockets

              const wave = Math.sin(v * Math.PI * 1.3 + ci * 1.1) * 3.0;
              const locE = (u * co.depth * 0.5) + wave + (rng() - 0.5) * 2.1;
              const locN = (v * co.width * 0.5) + (rng() - 0.5) * 1.9;
              const e = co.cx + locE * cosR - locN * sinR;
              const n = co.cy + locE * sinR + locN * cosR;
              if (nearHero(e, n, 5.2)) continue;

              // Smooth progressive 18-ft pike cant from braced forward vanguard (+1 -> v=0..2) to upright rear (-1 -> v=7..9)
              const tBack = Math.max(0, Math.min(1, (1.0 - u) * 0.5));
              const rawV = Math.round(tBack * 8.4 + (rng() - 0.5) * 2.2);
              const variant = (rng() < 0.04 && Math.abs(v) > 0.65) ? 11 : Math.max(0, Math.min(9, rawV));
              const sizeM = 28.0 + rng() * 3.2;
              records.push([e, n, 0.0, sizeM, 0, variant, 1.0, rng()]);
            }
          }
        }
        // 13 rallying Scottish pikemen stepping briskly out of the 4th barley-tent ridge toward the forming vanguard at 7 am!
        const stragglers = [
          [332458, 672088, 3], [332472, 672074, 4], [332488, 672062, 2], [332466, 672042, 6],
          [332496, 672096, 5], [332506, 672048, 3], [332478, 672016, 7], [332502, 672004, 4],
          [332486, 672128, 6], [332512, 672136, 3], [332462, 672112, 5], [332494, 671984, 4],
          [332518, 672110, 2],
        ];
        for (const [se, sn, sv] of stragglers) {
          records.push([se, sn, 0.0, 28.4 + rng() * 2.4, 0, sv, 1.0, rng()]);
        }
        continue;
      }

      if (gid === "grey") {
        // Lord Grey's 4,000 heavy armoured horsemen (exact battle-data.json footprint 337480..337705, 673090..673300):
        // Three tight, cohesive knee-to-knee Renaissance cavalry squadrons marshalling west-southwest — ALL facing WEST!
        const troops = [
          { cx: 337544, cy: 673156, depth: 92, width: 52, rot: -0.22 }, // western vanguard squadron (Lord Grey's banner!)
          { cx: 337648, cy: 673226, depth: 96, width: 56, rot: -0.22 }, // north-centre heavy echelon
          { cx: 337672, cy: 673132, depth: 82, width: 48, rot: -0.22 }, // south-east supporting squadron
        ];
        for (let ti = 0; ti < troops.length; ti++) {
          const tr = troops[ti];
          const cosR = Math.cos(tr.rot), sinR = Math.sin(tr.rot);
          const stepRank = 8.4, stepFile = 6.6;
          const nR = Math.max(3, Math.round(tr.depth / stepRank));
          const nF = Math.max(3, Math.round(tr.width / stepFile));
          for (let ri = 0; ri < nR; ri++) {
            const u = (ri / Math.max(1, nR - 1)) * 2 - 1; // -1 west lead -> +1 east rear
            for (let fi = 0; fi < nF; fi++) {
              const v = (fi / Math.max(1, nF - 1)) * 2 - 1;
              const corner = Math.pow(Math.abs(u), 3.2) + Math.pow(Math.abs(v), 3.2);
              if (corner > 1.20) continue;
              if (u > 0.72 && rng() < 0.30) continue;
              if (rng() < 0.11) continue;

              // Subtle cavalry wedge advance along squadron centreline
              const wedge = (1.0 - v * v) * -7.5;
              const locE = (u * tr.depth * 0.5) + wedge + (rng() - 0.5) * 3.4;
              const locN = (v * tr.width * 0.5) + (rng() - 0.5) * 2.8;
              const e = tr.cx + locE * cosR - locN * sinR;
              const n = tr.cy + locE * sinR + locN * cosR;
              if (nearHero(e, n, 9.5)) continue;

              const isLead = (u < -0.22);
              const pool = isLead ? [0, 1, 3, 4, 5, 7, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 9];
              const variant = pool[Math.floor(rng() * pool.length)];
              const sizeM = 33.5 + rng() * 3.8;
              records.push([e, n, 0.0, sizeM, rowCls, variant, 0.0, rng()]);
            }
          }
        }
        // 5 scouting / liaison riders trotting cleanly between squadrons (all facing west!)
        const riders = [
          [337596, 673194, 1], [337612, 673174, 5], [337576, 673216, 4],
          [337610, 673132, 3], [337530, 673114, 0],
        ];
        for (const [re, rn, rv] of riders) {
          records.push([re, rn, 0.0, 34.0 + rng() * 2.6, rowCls, rv, 0.0, rng()]);
        }
        continue;
      }

      if (gid === "bulmer") {
        let minE = 1e9, maxE = -1e9, minN = 1e9, maxN = -1e9;
        for (const b of g.blocks) {
          if (b[0] < minE) minE = b[0]; if (b[0] > maxE) maxE = b[0];
          if (b[1] < minN) minN = b[1]; if (b[1] > maxN) maxN = b[1];
        }
        const cx = (minE + maxE) * 0.5 + 14, cy = (minN + maxN) * 0.5 - 4;
        const depth = (maxE - minE) + 74, width = (maxN - minN) + 54;
        const stepRank = 10.5, stepFile = 8.4;
        const nR = Math.max(3, Math.round(depth / stepRank));
        const nF = Math.max(3, Math.round(width / stepFile));
        for (let ri = 0; ri < nR; ri++) {
          const u = (ri / Math.max(1, nR - 1)) * 2 - 1;
          for (let fi = 0; fi < nF; fi++) {
            const v = (fi / Math.max(1, nF - 1)) * 2 - 1;
            if (u * u + v * v > 1.08 || rng() < 0.18) continue;
            const e = cx + u * depth * 0.48 + (rng() - 0.5) * 4.5;
            const n = cy + v * width * 0.48 + (rng() - 0.5) * 4.0;
            const pool = [0, 1, 2, 3, 4, 5, 6, 7, 9];
            records.push([e, n, 0.0, 31.0 + rng() * 3.6, rowCls, pool[Math.floor(rng() * pool.length)], 0.0, rng()]);
          }
        }
        continue;
      }

      // All other Scots & English divisions: tight, cohesive Renaissance rank-and-file blocks matching battle-data.json!
      for (let bi = 0; bi < g.blocks.length; bi++) {
        const [be, bn, hdgDeg, people] = g.blocks[bi];
        const hdgRad = ((90 - hdgDeg) * Math.PI) / 180;
        const fwdE = Math.cos(hdgRad), fwdN = Math.sin(hdgRad);
        const rightE = Math.sin(hdgRad), rightN = -Math.cos(hdgRad);

        const isScotsPike = isScots && !isCav && rowCls === 0;
        const depthM = isScots ? (isCav ? 68 : 88) : (isCav ? 56 : 66);
        const widthM = isScots ? (isCav ? 70 : 72) : (isCav ? 62 : 84);
        const stepR = isCav ? 11.2 : (isScotsPike ? 9.8 : 10.6);
        const stepF = isCav ? 9.4  : (isScotsPike ? 8.6 : 9.4);
        const nR = Math.max(3, Math.round(depthM / stepR));
        const nF = Math.max(3, Math.round(widthM / stepF));

        for (let ri = 0; ri < nR; ri++) {
          const u = (ri / Math.max(1, nR - 1) - 0.5) * 0.96;
          for (let fi = 0; fi < nF; fi++) {
            const v = (fi / Math.max(1, nF - 1) - 0.5) * 0.96;
            const sup = Math.pow(Math.abs(u / 0.52), 3.4) + Math.pow(Math.abs(v / 0.52), 3.4);
            if (sup > 1.12) continue;
            if (u < -0.38 && rng() < 0.28) continue;
            if (rng() < 0.12) continue;

            const waveU = isScotsPike ? (Math.sin(v * Math.PI * 1.4 + bi * 0.9) * 0.04) : 0;
            const wingU = (isWinged && Math.abs(v) > 0.28) ? ((Math.abs(v) - 0.28) * 0.45) : 0;
            const locFwd = (u + waveU + wingU) * depthM + (rng() - 0.5) * 3.8;
            const locRight = v * widthM + (rng() - 0.5) * 3.4;
            const e = be + locFwd * fwdE + locRight * rightE;
            const n = bn + locFwd * fwdN + locRight * rightN;

            let variant;
            if (isScotsPike) {
              const tBack = Math.max(0, Math.min(1, (0.48 - u) / 0.96));
              const rawV = Math.round(tBack * 8.4 + (rng() - 0.5) * 2.2);
              variant = (rng() < 0.04 && Math.abs(v) > 0.32) ? 11 : Math.max(0, Math.min(9, rawV));
            } else {
              variant = Math.floor(rng() * 11);
              if (variant === 10) variant = 11;
              if (rowCls === 3) {
                if (meta.kind === "archer" || (isWinged && Math.abs(v) > 0.28)) {
                  variant = Math.floor(rng() * 6) * 2 + 1;
                } else {
                  variant = Math.floor(rng() * 6) * 2;
                }
              }
            }

            const sizeM = isCav ? (32.5 + rng() * 3.8) : (28.5 + rng() * 3.6);
            records.push([e, n, 0.0, sizeM, rowCls, variant, isScots ? 1.0 : 0.0, rng()]);
          }
        }
      }
    }

    // EXPLICIT HEROIC STANDARD-BEARERS & COMMAND GROUP integrated INTO their fighting ranks:
    records.push([332564, 672062, 0.0, 35.5, 0, 10, 1.0, 0.88]); // Angus centre Saltire ensign
    records.push([332612, 672136, 0.0, 34.5, 0, 10, 1.0, 0.78]); // Angus north Saltire ensign
    records.push([332578, 671972, 0.0, 34.0, 0, 10, 1.0, 0.81]); // Angus south Saltire ensign
    records.push([332542, 672074, 0.0, 31.5, 0, 11, 1.0, 0.84]); // Vanguard Lochaber sergeant
    records.push([332586, 672042, 0.0, 31.0, 0, 11, 1.0, 0.72]); // Mid-rank Lochaber sergeant
    records.push([332580, 671785, 0.0, 34.5, 0, 10, 1.0, 0.85]); // Arran Saltire
    records.push([332765, 672450, 0.0, 34.5, 0, 10, 1.0, 0.82]); // Huntly Saltire
    records.push([337516, 673164, 0.0, 42.0, 5, 10, 0.0, 0.92]); // Lord Grey St George standard-bearer
    records.push([337496, 673148, 0.0, 39.0, 5, 11, 0.0, 0.88]); // Armoured cavalry captain raising broadsword
    records.push([337544, 673174, 0.0, 37.5, 5,  8, 0.0, 0.84]); // Mounted cavalry brass trumpeter
    records.push([337626, 673228, 0.0, 40.5, 5, 10, 0.0, 0.86]); // Second squadron St George banner
    records.push([337930, 673800, 0.0, 39.5, 5, 10, 0.0, 0.90]); // Somerset banner

    records.sort((a, b) => b[1] - a[1]);

    const data = new Float32Array(records.length * 8);
    for (let i = 0; i < records.length; i++) data.set(records[i], i * 8);
    return { data, count: records.length };
  }

  const VERT = `#version 300 es
  layout(location = 0) in vec2 a_quad;    // [0..1] in X, [0..1] in Y
  layout(location = 1) in vec4 a_posSize; // e, n, unused, sizeM
  layout(location = 2) in vec4 a_meta;    // rowCls, variant (0..11), isScots, seed

  uniform vec4 u_bounds;
  uniform vec2 u_res;
  uniform float u_pass;
  uniform float u_time;

  out vec2 v_uv;
  out vec2 v_cellUv;
  out float v_isScots;
  out float v_seed;
  out float v_lod;
  out float v_screenY;

  void main() {
    float pxPerM = u_res.x / max(1.0, u_bounds.z);
    float lod = smoothstep(0.24, 3.2, pxPerM);
    v_lod = lod;

    float sway = sin(u_time * 1.0 + a_meta.w * 6.28318) * 0.14;
    vec2 feetWorld = a_posSize.xy + vec2(sway, 0.0);

    // Rich Callot figure scale from 8.3 km overview down to 300 m close-up (genuinely overlapping shoulder-to-shoulder at 300 m!)
    float farMult = mix(1.38, 0.76, lod);
    float hM = a_posSize.w * farMult;
    float wM = hM;

    float pad = hM * 2.8;
    if (feetWorld.x < u_bounds.x - pad || feetWorld.x > u_bounds.x + u_bounds.z + pad ||
        feetWorld.y < u_bounds.y - pad || feetWorld.y > u_bounds.y + u_bounds.w + pad) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_uv = vec2(0.0);
      v_cellUv = vec2(0.0);
      v_isScots = a_meta.z;
      v_seed = a_meta.w;
      v_screenY = 0.0;
      return;
    }

    vec2 worldPos;
    float localX = (a_quad.x - 0.5) * wM;
    float localY = (a_quad.y - 0.05) * hM;
    if (u_pass < 0.5) {
      // Unified low-angle 7 am WSW dawn cast shadows matching every tent, tree, hill & landmark!
      float hAbove = max(0.0, localY);
      float shMul = mix(1.68, 2.05, lod);
      worldPos = feetWorld + vec2(localX, 0.0) + vec2(-shMul, -shMul * 0.24) * hAbove;
    } else {
      worldPos = feetWorld + vec2(localX, localY);
    }

    vec2 ndc = vec2(
      ((worldPos.x - u_bounds.x) / u_bounds.z) * 2.0 - 1.0,
      ((worldPos.y - u_bounds.y) / u_bounds.w) * 2.0 - 1.0
    );
    gl_Position = vec4(ndc, 0.0, 1.0);
    v_screenY = ndc.y * 0.5 + 0.5;

    v_uv = a_quad;
    float col = floor(a_meta.y + 0.5);
    float row = floor(a_meta.x + 0.5);
    v_cellUv = vec2((col + a_quad.x) / 12.0, (row + (1.0 - a_quad.y)) / 6.0);
    v_isScots = a_meta.z;
    v_seed = a_meta.w;
  }`;

  const FRAG = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in vec2 v_cellUv;
  in float v_isScots;
  in float v_seed;
  in float v_lod;
  in float v_screenY;

  uniform sampler2D u_atlas;
  uniform float u_pass;
  uniform float u_knowMix;
  uniform float u_portrait;
  uniform vec2 u_res;
  uniform vec4 u_plate;
  uniform float u_dpr;
  uniform float u_closePlate;

  out vec4 outColor;

  void main() {
    float paintKeep = 1.0 - smoothstep(0.05, 0.85, u_knowMix);
    if (paintKeep < 0.02) discard;

    // Crisp clip inside engraved copperplate plate rectangle (zero bleed into margins!)
    float dpr = max(1.0, u_dpr);
    vec2 cssXY = vec2(gl_FragCoord.x / dpr, (u_res.y - gl_FragCoord.y) / dpr);
    if (cssXY.x < u_plate.x || cssXY.x > u_plate.z || cssXY.y < u_plate.y || cssXY.y > u_plate.w) discard;

    vec4 tex = texture(u_atlas, v_cellUv);
    if (tex.a < 0.08) discard;

    if (u_pass < 0.5) {
      float tipFade = 1.0 - smoothstep(0.32, 0.96, v_uv.y) * 0.70;
      float a = tex.a * mix(0.24, 0.30, v_lod) * tipFade * paintKeep;
      if (a < 0.015) discard;
      outColor = vec4(0.10, 0.19, 0.34, a);
      return;
    }

    vec3 deepScots   = vec3(0.085, 0.185, 0.315);
    vec3 deepEnglish = vec3(0.580, 0.132, 0.082);
    vec3 darkTone = mix(deepEnglish, deepScots, v_isScots);

    vec3 sunGlint = vec3(0.22, 0.17, 0.08) * smoothstep(0.52, 0.95, v_uv.y) * smoothstep(0.45, 0.88, v_seed);
    vec3 baseCol = mix(mix(tex.rgb, darkTone, 0.20) + sunGlint * 0.64, tex.rgb, v_lod);
    float baseA = clamp(tex.a * mix(1.18, 0.96, v_lod), 0.0, 1.0) * paintKeep;
    outColor = vec4(baseCol, baseA);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error("Figures shader error: " + gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  let cachedAtlasCanvas = null;
  let cachedInstances = null;

  function createFiguresRenderer(gl) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error("Figures link error: " + gl.getProgramInfoLog(prog));
    }

    if (!cachedAtlasCanvas) cachedAtlasCanvas = buildFigureAtlasCanvas();
    const atlasTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cachedAtlasCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    if (!cachedInstances) cachedInstances = buildStep3Instances();
    const { data, count } = cachedInstances;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const qbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      0, 0,  1, 0,  0, 1,
      0, 1,  1, 0,  1, 1,
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
    gl.vertexAttribDivisor(2, 1);

    gl.bindVertexArray(null);

    const u = {
      bounds: gl.getUniformLocation(prog, "u_bounds"),
      res: gl.getUniformLocation(prog, "u_res"),
      plate: gl.getUniformLocation(prog, "u_plate"),
      pass: gl.getUniformLocation(prog, "u_pass"),
      time: gl.getUniformLocation(prog, "u_time"),
      knowMix: gl.getUniformLocation(prog, "u_knowMix"),
      portrait: gl.getUniformLocation(prog, "u_portrait"),
      dpr: gl.getUniformLocation(prog, "u_dpr"),
      closePlate: gl.getUniformLocation(prog, "u_closePlate"),
      atlas: gl.getUniformLocation(prog, "u_atlas"),
    };

    return {
      count,
      draw(proj, fbW, fbH, opts) {
        // Unified Jacques Callot etched armies render seamlessly at EVERY scale (8.3 km down to 300 m)!
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const dpr = opts.dpr || Math.min(2, window.devicePixelRatio || 1);
        const cssW = fbW / dpr, cssH = fbH / dpr;
        const pl = S.getPlateRect(cssW, cssH);
        const pxPerM = fbW / Math.max(1.0, proj.spanE);
        const closePlate = (pxPerM > 1.2 && !opts.isPortrait) ? 1.0 : 0.0;

        gl.uniform4f(u.bounds, proj.west, proj.south, proj.spanE, proj.spanN);
        gl.uniform2f(u.res, fbW, fbH);
        gl.uniform4f(u.plate, pl.left, pl.top, pl.right, pl.bottom);
        gl.uniform1f(u.time, opts.reducedMotion ? 0.0 : (opts.wallTime || 0.0));
        gl.uniform1f(u.knowMix, opts.knowMix || 0);
        gl.uniform1f(u.portrait, opts.isPortrait ? 1.0 : 0.0);
        gl.uniform1f(u.dpr, dpr);
        gl.uniform1f(u.closePlate, closePlate);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlasTex);
        gl.uniform1i(u.atlas, 0);

        // Pass 0: Long dramatic 7 am Prussian-blue cast shadows
        gl.uniform1f(u.pass, 0.0);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);

        // Pass 1: Bold graphic Callot-etching army blocks
        gl.uniform1f(u.pass, 1.0);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);

        gl.bindVertexArray(null);
      },
    };
  }

  window.PinkieGLFigures = { createFiguresRenderer };
})();
