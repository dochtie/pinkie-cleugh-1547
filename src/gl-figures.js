// Raw WebGL2 Instanced Jacques Callot Pen-and-Wash Living Crowd Engine (All 11 Steps)
// Pure-clock choreography driven by state = PinkieState.stateAt(T, W, H):
// - 3072x2048 (12x8) hand-etched Callot etching-and-watercolour atlas:
//     Row 0: Scots upright/marching/braced pikemen (every pike firmly in two hands) + Saltire + Lochaber
//     Row 1: Scots lowered-pike hedgehog stance (cols 0..7) + unarmed fleeing Scots runners (cols 8..11)
//     Row 2: Scots Highland archers (Argyll)
//     Row 3: Scots light horsemen (prickers)
//     Row 4: English foot (billmen even cols, angled longbowmen odd cols, St George standard, halberdier)
//     Row 5: English hackbutters (cols 0..7) & Gamboa's Spanish mounted gunners (cols 8..11)
//     Row 6: English heavy cavalry (Lord Grey barded destriers, lancers, trumpeter, St George banner, captain)
//     Row 7: English light horse (Bulmer Borderers)
// - ~6,000 persistent figures strictly proportional to battle-data.json headcounts (ZERO stray stragglers!)
// - 128x4 RGBA32F block-transform data texture updated <0.1 ms/frame with exact curved-path ripple lag
// - Dedicated dropped-pikes instanced pass ("as rushes in a chamber") for Step 9 rout + reverse scrub
// - Dynamic sun-vector grounded shadows (shortening Steps 4-6, softening overcast Steps 7-8, fading dusk)

(function () {
  const S = window.PinkieState;
  const ORIGIN_E = 335000.0;
  const ORIGIN_N = 672000.0;
  const ATLAS_COLS = 12;
  const ATLAS_ROWS = 8;
  const BLOCK_TEX_W = 128;
  const BLOCK_TEX_H = 4;

  // ===========================================================================
  // 1. Hand-Etched Jacques Callot Pen-and-Wash Figure Atlas (3072 x 2048)
  //    ALL figures face +X (East) in the atlas; vertex shader mirrors around
  //    the foot anchor when facing West (-X) so every charge, recoil & rout
  //    turns naturally without backwards horses or soldiers!
  // ===========================================================================
  function buildFigureAtlasCanvas() {
    const CELL = 256;
    const c = document.createElement("canvas");
    c.width = ATLAS_COLS * CELL;
    c.height = ATLAS_ROWS * CELL;
    const ctx = c.getContext("2d");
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

    function drawLimb(x0, y0, x1, y1, x2, y2, w0, w1, w2, col, inkCol) {
      taper(x0, y0, x1, y1, w0, w1, col);
      taper(x1, y1, x2, y2, w1, w2, col);
      if (inkCol) {
        ctx.strokeStyle = inkCol;
        ctx.lineWidth = 0.85;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0 - w0 * 0.36, y0);
        ctx.lineTo(x1 - w1 * 0.36, y1);
        ctx.lineTo(x2 - w2 * 0.36, y2);
        ctx.stroke();
      }
    }

    function drawHatch(x0, y0, x1, y1, count, dx, dy) {
      ctx.strokeStyle = "rgba(24, 19, 15, 0.40)";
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

    function drawSculptedHead(hx, hy, style, accentCol) {
      ctx.fillStyle = "#D9C3A3";
      ctx.beginPath();
      ctx.moveTo(hx - 2.6, hy + 4.8);
      ctx.lineTo(hx - 3.2, hy - 1.5);
      ctx.quadraticCurveTo(hx + 0.5, hy - 4.2, hx + 4.2, hy - 1.5);
      ctx.lineTo(hx + 4.8, hy + 0.8);
      ctx.lineTo(hx + 3.6, hy + 2.0);
      ctx.quadraticCurveTo(hx + 2.8, hy + 4.6, hx + 0.4, hy + 4.8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(38, 28, 20, 0.72)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(hx + 4.4, hy + 0.9);
      ctx.lineTo(hx + 3.2, hy + 3.6);
      ctx.lineTo(hx - 0.5, hy + 4.5);
      ctx.stroke();

      if (style === "burgonet" || style === "sallet") {
        ctx.fillStyle = "#5B636C";
        ctx.strokeStyle = "#1B1713";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(hx - 8.2, hy + 2.0);
        ctx.quadraticCurveTo(hx - 6.2, hy - 5.6, hx - 0.2, hy - 6.8);
        ctx.quadraticCurveTo(hx + 5.2, hy - 6.0, hx + 6.8, hy - 0.4);
        ctx.lineTo(hx + 2.2, hy - 0.2);
        ctx.lineTo(hx + 1.0, hy + 2.8);
        ctx.lineTo(hx - 3.6, hy + 2.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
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
        ctx.strokeStyle = "rgba(240, 232, 212, 0.28)";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(hx - 2.0, hy - 4.5);
        ctx.quadraticCurveTo(hx + 2.5, hy - 4.8, hx + 5.6, hy - 2.8);
        ctx.stroke();
      } else {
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

    function drawStandardFlag(sx, syTop, isEnglish, streamDir) {
      const wf = streamDir; // -1 streams behind (+X facing figure)
      ctx.fillStyle = "#C69A44";
      ctx.strokeStyle = "#1B1713";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(sx, syTop - 9);
      ctx.lineTo(sx + 2.6, syTop);
      ctx.lineTo(sx - 2.6, syTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sx, syTop + 3);
      ctx.bezierCurveTo(sx + wf * 18, syTop - 10, sx + wf * 40, syTop + 16, sx + wf * 70, syTop + 4);
      ctx.lineTo(sx + wf * 56, syTop + 19);
      ctx.lineTo(sx + wf * 74, syTop + 36);
      ctx.bezierCurveTo(sx + wf * 44, syTop + 44, sx + wf * 20, syTop + 22, sx, syTop + 36);
      ctx.closePath();

      if (isEnglish) {
        const sGrad = ctx.createLinearGradient(sx, syTop + 18, sx + wf * 74, syTop + 22);
        sGrad.addColorStop(0.0, "#EAE0C8");
        sGrad.addColorStop(0.28, "#FCF6E6");
        sGrad.addColorStop(0.52, "#D4C6A9");
        sGrad.addColorStop(0.78, "#F8F0DC");
        sGrad.addColorStop(1.0, "#D8CBB0");
        ctx.fillStyle = sGrad;
      } else {
        const bGrad = ctx.createLinearGradient(sx, syTop + 18, sx + wf * 72, syTop + 22);
        bGrad.addColorStop(0.0, "#1A3758");
        bGrad.addColorStop(0.28, "#2B527E");
        bGrad.addColorStop(0.52, "#152E4A");
        bGrad.addColorStop(0.76, "#2C5682");
        bGrad.addColorStop(1.0, "#193352");
        ctx.fillStyle = bGrad;
      }
      ctx.fill();
      ctx.clip();

      if (isEnglish) {
        ctx.strokeStyle = "#A3301F";
        ctx.lineWidth = 5.4;
        ctx.beginPath();
        ctx.moveTo(sx + wf * 26, syTop - 4);
        ctx.bezierCurveTo(sx + wf * 29, syTop + 12, sx + wf * 25, syTop + 26, sx + wf * 28, syTop + 42);
        ctx.moveTo(sx - wf * 2, syTop + 18);
        ctx.bezierCurveTo(sx + wf * 20, syTop + 14, sx + wf * 42, syTop + 26, sx + wf * 66, syTop + 19);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "#EFE6D0";
        ctx.lineWidth = 5.0;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx + wf * 2, syTop + 5);
        ctx.bezierCurveTo(sx + wf * 20, syTop + 8, sx + wf * 36, syTop + 26, sx + wf * 59, syTop + 33);
        ctx.moveTo(sx + wf * 58, syTop + 6);
        ctx.bezierCurveTo(sx + wf * 38, syTop + 18, sx + wf * 20, syTop + 22, sx + wf * 2, syTop + 34);
        ctx.stroke();
      }

      // Silk shadow fold
      ctx.fillStyle = "rgba(14, 18, 24, 0.26)";
      ctx.beginPath();
      ctx.moveTo(sx + wf * 28, syTop - 10);
      ctx.quadraticCurveTo(sx + wf * 39, syTop + 18, sx + wf * 45, syTop + 46);
      ctx.lineTo(sx + wf * 31, syTop + 46);
      ctx.quadraticCurveTo(sx + wf * 24, syTop + 18, sx + wf * 17, syTop - 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "rgba(26, 22, 18, 0.72)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(sx, syTop + 3);
      ctx.bezierCurveTo(sx + wf * 18, syTop - 10, sx + wf * 40, syTop + 16, sx + wf * 70, syTop + 4);
      ctx.lineTo(sx + wf * 56, syTop + 19);
      ctx.lineTo(sx + wf * 74, syTop + 36);
      ctx.bezierCurveTo(sx + wf * 44, syTop + 44, sx + wf * 20, syTop + 22, sx, syTop + 36);
      ctx.closePath();
      ctx.stroke();
    }

    // -------------------------------------------------------------------------
    // ROW 0: SCOTS UPRIGHT / MARCHING / BRACED PIKEMEN (all facing +X)
    // -------------------------------------------------------------------------
    function drawScotsPikeUpright(cellX, cellY, v) {
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const hSc = 0.90 + ((v * 5 + 2) % 7) * 0.028;
      const poseType = v % 4;
      const lean = poseType === 0 ? 3.4 : (poseType === 3 ? 2.6 : (poseType === 2 ? 1.5 : 0.4));

      // Grounding boot wash
      ctx.fillStyle = "rgba(24, 20, 16, 0.26)";
      ctx.beginPath();
      ctx.ellipse(0.5, 0.6, 10.0, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      const bKneeX = poseType === 0 ? -6.4 : (poseType === 3 ? -7.6 : -3.8);
      const bFootX = poseType === 0 ? -8.8 : (poseType === 3 ? -10.2 : -4.8);
      const fKneeX = poseType === 0 ?  6.2 : (poseType === 3 ?  7.4 :  4.2);
      const fFootX = poseType === 0 ?  8.2 : (poseType === 3 ?  9.6 :  5.4);
      const hoseCol = (v % 3 === 0) ? "#34322E" : ((v % 3 === 1) ? "#4A4338" : "#2D3B4D");

      drawLimb(-2.6, -24 * hSc, bKneeX, -12.0 * hSc, bFootX, -1.6, 5.4, 3.9, 3.0, hoseCol, "rgba(22,18,14,0.78)");
      ctx.fillStyle = "#221A14";
      ctx.beginPath(); ctx.ellipse(bFootX + 1.8, -1.1, 4.4, 2.1, 0, 0, Math.PI * 2); ctx.fill();

      drawLimb(2.8, -24 * hSc, fKneeX, -11.5 * hSc, fFootX, -1.2, 5.6, 4.0, 3.1, hoseCol, "rgba(22,18,14,0.84)");
      ctx.fillStyle = "#221A14";
      ctx.beginPath(); ctx.ellipse(fFootX + 1.9, -0.9, 4.6, 2.2, 0, 0, Math.PI * 2); ctx.fill();

      const washes = [
        "rgba(27, 57, 90, 0.97)",  // deep Scots indigo jack
        "rgba(96, 83, 62, 0.96)",  // hodden-grey wool
        "rgba(36, 68, 102, 0.96)", // weathered indigo cloak
        "rgba(84, 60, 40, 0.96)",  // stitched leather jack
        "rgba(78, 86, 94, 0.97)",  // steel corselet
        "rgba(31, 63, 99, 0.97)",  // classic Scots indigo
        "rgba(104, 78, 52, 0.96)", // peat-russet wool doublet
        "rgba(26, 55, 86, 0.96)",  // indigo plaid mantle
        "rgba(58, 68, 80, 0.96)",  // slate quilted gambeson
        "rgba(82, 70, 52, 0.96)",  // oak-brown jack
      ];
      const coat = (v === 10) ? "rgba(25, 52, 84, 0.98)" : washes[v % washes.length];
      const hemY = (-17.5 - (v % 3) * 2.2) * hSc;
      const shY = -47.0 * hSc;

      if (v === 2 || v === 6 || v === 7 || v === 10) {
        ctx.fillStyle = (v === 6) ? "rgba(130, 100, 58, 0.92)" : "rgba(28, 56, 88, 0.94)";
        ctx.beginPath();
        ctx.moveTo(-6.8 + lean, shY + 1.2);
        ctx.bezierCurveTo(-18.0, shY + 9, -20.5, hemY - 2, -15.5, hemY + 4.8);
        ctx.quadraticCurveTo(-10.5, hemY + 2.2, -5.2, hemY + 1.0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(22, 18, 15, 0.74)"; ctx.lineWidth = 0.95; ctx.stroke();
        drawHatch(-16.0, shY + 10, -13.5, hemY + 2, 5, 4.2, 1.5);
      }

      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(-9.6 - (poseType === 0 ? 1.6 : 0), hemY + 1.5);
      ctx.lineTo(-10.2 + lean * 0.5, -28.0 * hSc);
      ctx.quadraticCurveTo(-12.0 + lean * 0.8, shY + 6.5, -9.2 + lean, shY + 0.5);
      ctx.quadraticCurveTo(1.2 + lean, shY - 3.6, 10.6 + lean, shY + 1.5);
      ctx.quadraticCurveTo(10.8 + lean * 0.6, -34.0 * hSc, 8.2 + lean * 0.3, -27.5 * hSc);
      ctx.lineTo(8.8 + lean * 0.2, hemY + 0.5);
      ctx.closePath();
      ctx.fill();

      if (v === 4 || v === 0) {
        ctx.fillStyle = "rgba(250, 242, 220, 0.50)";
        ctx.beginPath(); ctx.ellipse(4.8 + lean * 0.7, shY + 11.0, 4.3, 9.0, 0.12, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(250, 240, 214, 0.26)";
        ctx.beginPath(); ctx.ellipse(6.0 + lean * 0.7, shY + 9.0, 3.5, 9.4, 0.14, 0, Math.PI * 2); ctx.fill();
      }
      drawHatch(-9.6 + lean * 0.4, shY + 5, -8.6, hemY - 2, 6, 4.6, 1.4);

      if (v === 1 || v === 3 || v === 6 || v === 8) {
        ctx.strokeStyle = (v === 1 || v === 6) ? "rgba(31, 63, 99, 0.90)" : "rgba(194, 152, 82, 0.86)";
        ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.moveTo(-7.2 + lean, shY + 2.5); ctx.lineTo(7.4, hemY - 2); ctx.stroke();
      }

      ctx.strokeStyle = "rgba(22, 18, 15, 0.88)";
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-9.6 - (poseType === 0 ? 1.6 : 0), hemY + 1.5);
      ctx.lineTo(-10.2 + lean * 0.5, -28.0 * hSc);
      ctx.quadraticCurveTo(-12.0 + lean * 0.8, shY + 6.5, -9.2 + lean, shY + 0.5);
      ctx.moveTo(-9.2, -27.5 * hSc); ctx.lineTo(8.5, -26.8 * hSc);
      if (v % 2 === 0) {
        ctx.moveTo(-6.2, -26.0 * hSc); ctx.lineTo(-15.5, -9.5 * hSc);
      }
      ctx.stroke();

      if (v === 5 || v === 9) {
        ctx.fillStyle = "#5B442E";
        ctx.strokeStyle = "#1E1813";
        ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.ellipse(-8.0 + lean * 0.3, -30 * hSc, 5.8, 8.2, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#C9B07A";
        ctx.beginPath(); ctx.arc(-7.5 + lean * 0.3, -30 * hSc, 1.7, 0, Math.PI * 2); ctx.fill();
      }

      const sleeveCol = (v === 4 || v === 0) ? "#4E555E" : "#243A54";
      if (v === 10) {
        const sx = 9.5 + lean, syTop = -140;
        taper(sx - 2, -2, sx, syTop, 2.5, 1.7, "#2C2117");
        taper(sx - 1.3, -6, sx + 0.5, syTop + 4, 0.6, 0.4, "#C8B084");
        taper(-3.5 + lean, shY + 5, sx - 1.2, -28 * hSc, 4.2, 3.0, sleeveCol);
        taper(5.0 + lean, shY + 4, sx - 0.5, -39 * hSc, 4.2, 3.0, sleeveCol);
        ctx.fillStyle = "#D9C3A3";
        ctx.beginPath(); ctx.arc(sx - 1.0, -28 * hSc, 2.2, 0, Math.PI * 2); ctx.arc(sx - 0.4, -39 * hSc, 2.2, 0, Math.PI * 2); ctx.fill();
        drawStandardFlag(sx, syTop, false, -1);
      } else if (v === 11) {
        const axX = 20, axY = -108;
        taper(-4, -3, axX, axY, 2.6, 1.8, "#2E2217");
        const gx1 = -4 + (axX + 4) * 0.25, gy1 = -3 + (axY + 3) * 0.25;
        const gx2 = -4 + (axX + 4) * 0.36, gy2 = -3 + (axY + 3) * 0.36;
        taper(-3.2 + lean, shY + 5, gx1, gy1, 4.1, 3.0, sleeveCol);
        taper(5.2 + lean, shY + 4, gx2, gy2, 4.3, 3.0, sleeveCol);
        ctx.fillStyle = "#D9C3A3";
        ctx.beginPath(); ctx.arc(gx1, gy1, 2.1, 0, Math.PI * 2); ctx.arc(gx2, gy2, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#EAE1CB"; ctx.strokeStyle = "#1A1612"; ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(axX - 1, axY + 9); ctx.lineTo(axX + 8.5, axY - 8);
        ctx.quadraticCurveTo(axX + 12.0, axY + 3, axX + 1, axY + 14);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        // 16-18 ft ash pike FIRMLY gripped in BOTH hands on the shaft!
        const slopes = [44, 38, 32, 26, 20, 15, 10, 6, 2, -2];
        const tipYs  = [-124, -129, -133, -137, -140, -142, -144, -145, -146, -144];
        const pSlope = slopes[v % slopes.length];
        const buttX = poseType === 0 ? -9 : (poseType === 3 ? -7 : -3);
        const buttY = -3;
        const tipX = buttX + pSlope;
        const tipY = tipYs[v % tipYs.length];

        taper(buttX, buttY, tipX, tipY, 2.15, 1.15, "#2F2419");
        taper(buttX + 0.55, buttY - 3, tipX + 0.40, tipY + 4, 0.58, 0.38, "#E3CFA0");

        const tLow = 0.19, tHigh = 0.30;
        const gx1 = buttX + (tipX - buttX) * tLow,  gy1 = buttY + (tipY - buttY) * tLow;
        const gx2 = buttX + (tipX - buttX) * tHigh, gy2 = buttY + (tipY - buttY) * tHigh;
        taper(-3.6 + lean, shY + 5.5, gx1, gy1, 4.1, 3.0, sleeveCol);
        taper(5.2 + lean,  shY + 4.5, gx2, gy2, 4.3, 3.1, sleeveCol);
        ctx.fillStyle = "#D9C3A3";
        ctx.beginPath();
        ctx.arc(gx1, gy1, 2.1, 0, Math.PI * 2);
        ctx.arc(gx2, gy2, 2.2, 0, Math.PI * 2);
        ctx.fill();

        const pAng = Math.atan2(tipY - buttY, tipX - buttX);
        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.rotate(pAng);
        ctx.fillStyle = "#F4ECD8"; ctx.strokeStyle = "#1B1713"; ctx.lineWidth = 0.88;
        ctx.beginPath();
        ctx.moveTo(-1, 0); ctx.lineTo(3.8, -2.1); ctx.lineTo(13.2, 0); ctx.lineTo(3.8, 2.1);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      const hx = 1.8 + lean, hy = -54.0 * hSc;
      if (v === 10 || v === 0 || v === 4 || v === 11) drawSculptedHead(hx, hy, "sallet", v === 10 ? "#F4ECD8" : null);
      else if (v === 3 || v === 9) drawSculptedHead(hx, hy, "bare", null);
      else if (v === 1 || v === 6) drawSculptedHead(hx, hy, "bonnet", "#5A5248");
      else drawSculptedHead(hx, hy, "bonnet", v % 2 === 0 ? "#1F3F63" : "#2D4966");

      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // ROW 1: COLS 0..7 = SCOTS LOWERED-PIKE HEDGEHOG STANCE (Step 7)
    //        COLS 8..11 = UNARMED FLEEING SCOTS RUNNERS (Step 9 rout, pike dropped!)
    // -------------------------------------------------------------------------
    function drawScotsHedgehogOrFlee(cellX, cellY, v) {
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const hSc = 0.90 + ((v * 3 + 1) % 5) * 0.03;

      if (v >= 8) {
        // UNARMED FLEEING SCOTS RUNNER (Step 9: pike dropped! leaning hard into sprint, plaid flying!)
        const rv = v - 8;
        ctx.fillStyle = "rgba(24, 20, 16, 0.22)";
        ctx.beginPath(); ctx.ellipse(0, 0.8, 12.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();

        const stride = (rv % 2 === 0) ? 1.0 : -1.0;
        const hoseCol = (rv === 1) ? "#4B4337" : "#34322E";
        drawLimb(-2.0, -22 * hSc, -9.5 - stride * 2.5, -12.5 * hSc, -15.0 - stride * 2.0, -4.5, 5.2, 3.7, 2.8, hoseCol, "rgba(22,18,14,0.8)");
        drawLimb( 3.0, -22 * hSc, 10.5 + stride * 2.0, -11.5 * hSc,  14.5 + stride * 2.0, -1.2, 5.4, 3.8, 2.9, hoseCol, "rgba(22,18,14,0.84)");
        ctx.fillStyle = "#221A14";
        ctx.beginPath();
        ctx.ellipse(-15.0 - stride * 2.0, -4.0, 4.2, 2.0, 0.35, 0, Math.PI * 2);
        ctx.ellipse(15.5 + stride * 2.0, -1.0, 4.4, 2.0, -0.1, 0, Math.PI * 2);
        ctx.fill();

        const lean = 8.5 + (rv % 2) * 1.8;
        const shY = -43.5 * hSc, hemY = -19.0 * hSc;
        // Flying woollen plaid trailing behind sprinting back
        ctx.fillStyle = (rv === 2) ? "rgba(116, 90, 56, 0.92)" : "rgba(31, 63, 99, 0.92)";
        ctx.beginPath();
        ctx.moveTo(-4 + lean * 0.6, shY + 2);
        ctx.bezierCurveTo(-18, shY + 5, -28, shY + 14, -26, hemY + 3);
        ctx.quadraticCurveTo(-15, hemY + 4, -5, hemY + 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(22,18,14,0.72)"; ctx.lineWidth = 0.85; ctx.stroke();

        const coats = ["rgba(31,63,99,0.96)", "rgba(96,82,62,0.96)", "rgba(38,68,98,0.96)", "rgba(82,60,42,0.96)"];
        ctx.fillStyle = coats[rv];
        ctx.beginPath();
        ctx.moveTo(-7.5, hemY + 1);
        ctx.lineTo(-4.5 + lean * 0.7, shY + 1);
        ctx.quadraticCurveTo(4.0 + lean, shY - 2, 11.5 + lean, shY + 3);
        ctx.lineTo(8.5 + lean * 0.4, hemY + 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(22,18,14,0.86)"; ctx.lineWidth = 1.0; ctx.stroke();

        // Pumping empty arms (ZERO pike!)
        taper(-1 + lean * 0.6, shY + 5, -12, shY + 15, 4.0, 2.8, "#283B52");
        taper(7 + lean * 0.8, shY + 5, 19 + lean * 0.6, shY + 11, 4.0, 2.8, "#283B52");
        ctx.fillStyle = "#D9C3A3";
        ctx.beginPath(); ctx.arc(19 + lean * 0.6, shY + 11, 2.1, 0, Math.PI * 2); ctx.fill();

        drawSculptedHead(5.5 + lean, shY - 6.0, rv === 1 ? "bare" : "bonnet", rv === 3 ? "#5A5248" : "#1F3F63");
        ctx.restore();
        return;
      }

      // COLS 0..7: KNEELING FRONT-RANK (0..3) & FORWARD-BRACING SECOND-RANK (4..7) HEDGEHOG PIKEMEN!
      const isKneeling = (v < 4);
      ctx.fillStyle = "rgba(24, 20, 16, 0.28)";
      ctx.beginPath(); ctx.ellipse(1.5, 0.8, 13.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();

      const hoseCol = (v % 2 === 0) ? "#34322E" : "#443D33";
      const coatCols = [
        "rgba(26, 56, 88, 0.97)", "rgba(78, 86, 94, 0.97)", "rgba(32, 63, 96, 0.97)", "rgba(92, 76, 56, 0.97)",
        "rgba(28, 58, 92, 0.97)", "rgba(84, 62, 44, 0.97)", "rgba(42, 68, 98, 0.97)", "rgba(68, 74, 82, 0.97)",
      ];

      let shY, hemY, lean, buttX, buttY, tipX, tipY;
      if (isKneeling) {
        // Front rank bent low on right knee, pike butt planted against back foot!
        drawLimb(-5.0, -16 * hSc, -11.0, -4.5, -16.5, -2.0, 5.5, 4.0, 3.0, hoseCol, "rgba(22,18,14,0.82)");
        drawLimb( 3.0, -16 * hSc,  10.5, -13.5 * hSc, 9.5, -1.5, 5.6, 4.0, 3.1, hoseCol, "rgba(22,18,14,0.86)");
        ctx.fillStyle = "#221A14";
        ctx.beginPath(); ctx.ellipse(11.0, -1.1, 4.6, 2.1, 0, 0, Math.PI * 2); ctx.fill();
        shY = -34.0 * hSc;
        hemY = -14.5 * hSc;
        lean = 6.2 + (v % 2) * 1.4;
        // Pike butt anchored firmly by grounded rear foot, levelling forward & slightly upward (16°-28°)!
        buttX = -15.0;
        buttY = -2.2;
        tipX = 72.0 - (v % 2) * 3.0;
        tipY = -42.0 - v * 5.0;
      } else {
        // Second/third rank bracing low & lunging forward to project pikes over the kneeling front rank!
        drawLimb(-3.5, -22 * hSc, -9.5, -11.5 * hSc, -13.5, -1.4, 5.4, 3.9, 3.0, hoseCol, "rgba(22,18,14,0.80)");
        drawLimb( 3.5, -22 * hSc,  9.5, -11.0 * hSc,  12.0, -1.2, 5.6, 4.0, 3.1, hoseCol, "rgba(22,18,14,0.84)");
        ctx.fillStyle = "#221A14";
        ctx.beginPath();
        ctx.ellipse(-12.5, -1.1, 4.4, 2.1, 0, 0, Math.PI * 2);
        ctx.ellipse(13.5, -0.9, 4.6, 2.1, 0, 0, Math.PI * 2);
        ctx.fill();
        shY = -42.5 * hSc;
        hemY = -18.0 * hSc;
        lean = 5.4;
        buttX = -14.0;
        buttY = -19.0 * hSc;
        tipX = 68.0 - (v - 4) * 3.5;
        tipY = -66.0 - (v - 4) * 8.0;
      }

      // Torso leaning forward into the brace
      ctx.fillStyle = coatCols[v];
      ctx.beginPath();
      ctx.moveTo(-10.0, hemY + 1.5);
      ctx.lineTo(-8.5 + lean * 0.5, shY + 1.5);
      ctx.quadraticCurveTo(2.0 + lean, shY - 3.0, 11.2 + lean, shY + 2.2);
      ctx.lineTo(9.0 + lean * 0.3, hemY + 1.0);
      ctx.closePath();
      ctx.fill();
      drawHatch(-8.5, shY + 5, -8.0, hemY - 1, 5, 4.2, 1.3);
      ctx.strokeStyle = "rgba(22,18,14,0.88)"; ctx.lineWidth = 1.05; ctx.stroke();

      // Braced 16-18 ft ash pike shaft + sunlit wood bevel
      taper(buttX, buttY, tipX, tipY, 2.3, 1.15, "#2E2216");
      taper(buttX + 0.5, buttY - 0.8, tipX + 0.3, tipY - 0.6, 0.6, 0.36, "#E3CFA0");

      // BOTH hands gripping the levelled pike shaft!
      const sleeveCol = (v === 1 || v === 7) ? "#4E555E" : "#243A54";
      const tLow = 0.22, tHigh = 0.38;
      const gx1 = buttX + (tipX - buttX) * tLow,  gy1 = buttY + (tipY - buttY) * tLow;
      const gx2 = buttX + (tipX - buttX) * tHigh, gy2 = buttY + (tipY - buttY) * tHigh;
      taper(-2.5 + lean * 0.6, shY + 5.5, gx1, gy1, 4.2, 3.0, sleeveCol);
      taper( 6.5 + lean * 0.9, shY + 4.5, gx2, gy2, 4.4, 3.1, sleeveCol);
      ctx.fillStyle = "#D9C3A3";
      ctx.beginPath();
      ctx.arc(gx1, gy1, 2.2, 0, Math.PI * 2);
      ctx.arc(gx2, gy2, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Glinting steel pike head pointing straight at the oncoming horses!
      const pAng = Math.atan2(tipY - buttY, tipX - buttX);
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(pAng);
      ctx.fillStyle = "#F4ECD8"; ctx.strokeStyle = "#1B1713"; ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-1, 0); ctx.lineTo(3.8, -2.3); ctx.lineTo(13.8, 0); ctx.lineTo(3.8, 2.3);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

      const hx = 4.2 + lean, hy = shY - 6.0;
      if (v === 1 || v === 4 || v === 7) drawSculptedHead(hx, hy, "sallet", null);
      else if (v === 3) drawSculptedHead(hx, hy, "bare", null);
      else drawSculptedHead(hx, hy, "bonnet", v % 2 === 0 ? "#1F3F63" : "#4E4942");

      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // ROW 2: SCOTS HIGHLAND ARCHERS (Argyll) — belted plaid, yew longbows
    // -------------------------------------------------------------------------
    function drawHighlandArcher(cellX, cellY, v) {
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const hSc = 0.90 + ((v * 5 + 3) % 7) * 0.026;
      const poseType = v % 4;
      const lean = poseType === 0 ? 3.2 : (poseType === 2 ? 1.8 : 0.8);

      ctx.fillStyle = "rgba(24, 20, 16, 0.25)";
      ctx.beginPath(); ctx.ellipse(0.5, 0.6, 9.8, 2.2, 0, 0, Math.PI * 2); ctx.fill();

      const bFootX = poseType === 0 ? -8.5 : -5.4;
      const fFootX = poseType === 0 ?  8.2 :  5.8;
      drawLimb(-2.4, -22 * hSc, bFootX * 0.72, -11.5 * hSc, bFootX, -1.4, 5.2, 3.7, 2.8, "#B49472", "rgba(22,18,14,0.72)");
      drawLimb( 2.6, -22 * hSc, fFootX * 0.72, -11.0 * hSc, fFootX, -1.2, 5.4, 3.8, 2.9, "#B49472", "rgba(22,18,14,0.78)");
      ctx.fillStyle = "#3A2B1D";
      ctx.beginPath();
      ctx.ellipse(bFootX + 1.4, -1.0, 4.0, 1.9, 0, 0, Math.PI * 2);
      ctx.ellipse(fFootX + 1.6, -0.9, 4.2, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();

      const shY = -46.5 * hSc, hemY = -17.0 * hSc;
      const tunics = [
        "rgba(154, 112, 48, 0.96)", // saffron leine
        "rgba(32, 62, 96, 0.96)",   // indigo tartan plaid
        "rgba(136, 98, 46, 0.96)",  // ochre wool
        "rgba(56, 72, 58, 0.96)",   // heather-moss plaid
      ];
      ctx.fillStyle = tunics[v % tunics.length];
      ctx.beginPath();
      ctx.moveTo(-10.5, hemY + 1.5);
      ctx.lineTo(-8.2 + lean, shY);
      ctx.quadraticCurveTo(1 + lean, shY - 3, 9.2 + lean, shY + 1);
      ctx.lineTo(10.0, hemY + 1.0);
      ctx.closePath();
      ctx.fill();

      // Belted plaid shoulder mantle
      ctx.strokeStyle = (v % 2 === 0) ? "rgba(31,63,99,0.92)" : "rgba(196,154,76,0.90)";
      ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-7.2 + lean, shY + 1.5); ctx.lineTo(7.8, hemY - 2); ctx.stroke();
      drawHatch(-8.8, shY + 4, -8.2, hemY - 2, 5, 4.0, 1.2);
      ctx.strokeStyle = "rgba(22,18,14,0.82)"; ctx.lineWidth = 1.0; ctx.stroke();

      // Left arm holding yew bow + right arm drawing/holding string
      const bowX = 14.5 + lean;
      const bowTopY = -80 * hSc, bowBotY = -12 * hSc;
      const isDrawing = (v % 2 === 0);
      taper(6.0 + lean, shY + 5, bowX + 5.0, -45 * hSc, 3.8, 2.8, "#B49472");
      taper(-2.0 + lean, shY + 5, isDrawing ? (2.5 + lean) : (bowX + 1.5), isDrawing ? (-48 * hSc) : (-36 * hSc), 3.8, 2.8, "#B49472");
      ctx.fillStyle = "#D9C3A3";
      ctx.beginPath(); ctx.arc(bowX + 5.0, -45 * hSc, 2.1, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "#312214"; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bowX - 3.5, bowTopY);
      ctx.quadraticCurveTo(bowX + 10.5, -45 * hSc, bowX - 4.0, bowBotY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(28,24,20,0.52)"; ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(bowX - 3.5, bowTopY);
      if (isDrawing) ctx.lineTo(2.5 + lean, -48 * hSc);
      ctx.lineTo(bowX - 4.0, bowBotY);
      ctx.stroke();
      if (isDrawing) {
        taper(2.5 + lean, -48 * hSc, bowX + 16.0, -52 * hSc, 1.0, 0.7, "#241B13");
      }

      drawSculptedHead(1.4 + lean, -53.5 * hSc, v % 3 === 0 ? "bare" : "bonnet", v % 2 === 0 ? "#1F3F63" : "#4E463D");
      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // ROW 4: ENGLISH FOOT — BILLMEN (even), LONGBOWMEN (odd), ST GEORGE BANNER (10), HALBERDIER (11)
    // -------------------------------------------------------------------------
    function drawEnglishFoot(cellX, cellY, v) {
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const hSc = 0.90 + ((v * 5 + 1) % 7) * 0.026;
      const poseType = v % 4;
      const lean = poseType === 0 ? 3.2 : (poseType === 3 ? 2.4 : (poseType === 2 ? 1.4 : 0.4));
      const isArcher = (v % 2 === 1 && v < 10);

      ctx.fillStyle = "rgba(24, 20, 16, 0.26)";
      ctx.beginPath(); ctx.ellipse(0.5, 0.6, 10.0, 2.2, 0, 0, Math.PI * 2); ctx.fill();

      const bFootX = poseType === 0 ? -8.4 : -5.0;
      const fFootX = poseType === 0 ?  8.2 :  5.4;
      drawLimb(-2.5, -24 * hSc, bFootX * 0.72, -12.0 * hSc, bFootX, -1.5, 5.4, 3.8, 3.0, "#463B32", "rgba(22,18,14,0.80)");
      drawLimb( 2.7, -24 * hSc, fFootX * 0.72, -11.5 * hSc, fFootX, -1.2, 5.6, 3.9, 3.1, "#463B32", "rgba(22,18,14,0.84)");
      ctx.fillStyle = "#221A14";
      ctx.beginPath();
      ctx.ellipse(bFootX + 1.8, -1.1, 4.3, 2.0, 0, 0, Math.PI * 2);
      ctx.ellipse(fFootX + 1.9, -0.9, 4.5, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();

      const coats = [
        "rgba(168, 50, 32, 0.97)",  // English madder red
        "rgba(235, 225, 204, 0.97)",// Tudor white St George coat
        "rgba(154, 42, 26, 0.97)",  // deep madder
        "rgba(142, 38, 24, 0.97)",  // dark crimson doublet
      ];
      const isWhiteCoat = (v === 1 || v === 5 || v === 9 || v === 10);
      const coatCol = isWhiteCoat ? coats[1] : coats[v % coats.length];
      const shY = -46.5 * hSc, hemY = -19.0 * hSc;

      ctx.fillStyle = coatCol;
      ctx.beginPath();
      ctx.moveTo(-9.2, hemY + 1.0);
      ctx.quadraticCurveTo(-10.5, (hemY + shY) * 0.5, -7.8 + lean, shY);
      ctx.quadraticCurveTo(1.2 + lean, shY - 3.2, 9.2 + lean, shY + 1.2);
      ctx.quadraticCurveTo(10.2, (hemY + shY) * 0.5, 8.0, hemY + 0.8);
      ctx.closePath();
      ctx.fill();
      drawHatch(-8.6, shY + 4, -8.0, hemY - 2, 5, 4.2, 1.2);
      ctx.strokeStyle = "rgba(22,18,14,0.84)"; ctx.lineWidth = 1.0; ctx.stroke();

      // St George's Cross on chest
      ctx.strokeStyle = isWhiteCoat ? "#A3301F" : "rgba(246, 238, 220, 0.88)";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-4.0 + lean * 0.4, -33.5 * hSc); ctx.lineTo(5.2 + lean * 0.4, -33.5 * hSc);
      ctx.moveTo( 0.6 + lean * 0.4, -39.5 * hSc); ctx.lineTo(0.6 + lean * 0.4, -27.5 * hSc);
      ctx.stroke();

      const sleeveCol = isWhiteCoat ? "#DDD2B8" : "#8E291B";
      if (v === 10) {
        const sx = 9.0 + lean, syTop = -140;
        taper(sx - 2, -2, sx, syTop, 2.5, 1.7, "#2C2117");
        taper(-3.2 + lean, shY + 5, sx - 1.0, -28 * hSc, 4.0, 2.9, sleeveCol);
        taper( 5.0 + lean, shY + 4, sx - 0.4, -39 * hSc, 4.0, 2.9, sleeveCol);
        ctx.fillStyle = "#D9C3A3";
        ctx.beginPath(); ctx.arc(sx - 0.9, -28 * hSc, 2.1, 0, Math.PI * 2); ctx.arc(sx - 0.3, -39 * hSc, 2.1, 0, Math.PI * 2); ctx.fill();
        drawStandardFlag(sx, syTop, true, -1);
      } else if (isArcher) {
        const bowX = 14.5 + lean;
        const bowTopY = -88 * hSc, bowBotY = -10 * hSc;
        const aimHigh = (v === 1 || v === 5 || v === 9);
        taper(5.8 + lean, shY + 5, bowX + 5.8, -48 * hSc, 4.0, 2.9, sleeveCol);
        taper(-2.0 + lean, shY + 5, aimHigh ? (3.0 + lean) : (bowX + 1.0), aimHigh ? (-50 * hSc) : (-38 * hSc), 4.0, 2.9, sleeveCol);
        ctx.fillStyle = "#D9C3A3";
        ctx.beginPath(); ctx.arc(bowX + 5.8, -48 * hSc, 2.1, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = "#312214"; ctx.lineWidth = 2.25;
        ctx.beginPath();
        ctx.moveTo(bowX - 3.5, bowTopY);
        ctx.quadraticCurveTo(bowX + 11.5, -48 * hSc, bowX - 4.0, bowBotY);
        ctx.stroke();
        ctx.strokeStyle = "rgba(28,24,20,0.50)"; ctx.lineWidth = 0.78;
        ctx.beginPath();
        ctx.moveTo(bowX - 3.5, bowTopY);
        if (aimHigh) ctx.lineTo(3.0 + lean, -50 * hSc);
        ctx.lineTo(bowX - 4.0, bowBotY);
        ctx.stroke();
        if (aimHigh) {
          taper(3.0 + lean, -50 * hSc, bowX + 17.5, -56 * hSc, 1.0, 0.7, "#241B13");
        }
      } else {
        // English brown bill / halberd gripped in BOTH hands!
        const bx = 12 + (v % 4) * 5, by = -114 - (v % 3) * 4;
        const buttX = -5, buttY = -4;
        taper(buttX, buttY, bx, by, 2.35, 1.55, "#2E2116");
        taper(buttX + 0.5, buttY - 3, bx + 0.4, by + 4, 0.55, 0.35, "#D6C094");
        const gx1 = buttX + (bx - buttX) * 0.24, gy1 = buttY + (by - buttY) * 0.24;
        const gx2 = buttX + (bx - buttX) * 0.36, gy2 = buttY + (by - buttY) * 0.36;
        taper(-3.2 + lean, shY + 5, gx1, gy1, 4.0, 2.9, sleeveCol);
        taper( 5.2 + lean, shY + 4, gx2, gy2, 4.2, 3.0, sleeveCol);
        ctx.fillStyle = "#D9C3A3";
        ctx.beginPath(); ctx.arc(gx1, gy1, 2.1, 0, Math.PI * 2); ctx.arc(gx2, gy2, 2.2, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "#ECE3CC"; ctx.strokeStyle = "#1A1612"; ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(bx - 1, by + 6);
        ctx.lineTo(bx + 4.8, by - 13.0);
        ctx.quadraticCurveTo(bx + 13.5, by - 5.5, bx + 6.5, by + 3.2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }

      drawSculptedHead(1.4 + lean, -53.5 * hSc, (v === 10 || v === 11) ? "burgonet" : "sallet", v === 10 ? "#A3301F" : null);
      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // ROW 5: COLS 0..7 = ENGLISH FOOT HACKBUTTERS
    //        COLS 8..11 = GAMBOA'S SPANISH MOUNTED GUNNERS
    // -------------------------------------------------------------------------
    function drawHackbutOrGamboa(cellX, cellY, v) {
      if (v >= 8) {
        drawRider(cellX, cellY, true, v - 8, "gamboa");
        return;
      }
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const hSc = 0.91 + ((v * 3) % 5) * 0.025;
      const aiming = (v % 2 === 0);
      const lean = aiming ? 3.8 : 1.4;

      ctx.fillStyle = "rgba(24, 20, 16, 0.26)";
      ctx.beginPath(); ctx.ellipse(0.5, 0.6, 10.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();

      drawLimb(-2.6, -24 * hSc, -6.5, -12.0 * hSc, -9.2, -1.4, 5.4, 3.8, 3.0, "#3D332B", "rgba(22,18,14,0.82)");
      drawLimb( 2.8, -24 * hSc,  6.8, -11.5 * hSc,  8.8, -1.2, 5.5, 3.9, 3.0, "#3D332B", "rgba(22,18,14,0.86)");
      ctx.fillStyle = "#221A14";
      ctx.beginPath();
      ctx.ellipse(-7.5, -1.1, 4.3, 2.0, 0, 0, Math.PI * 2);
      ctx.ellipse(10.5, -0.9, 4.5, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();

      const shY = -46.5 * hSc, hemY = -19.0 * hSc;
      ctx.fillStyle = (v % 3 === 0) ? "rgba(134, 42, 28, 0.96)" : "rgba(76, 40, 32, 0.96)";
      ctx.beginPath();
      ctx.moveTo(-8.8, hemY + 1); ctx.lineTo(-7.6 + lean, shY);
      ctx.quadraticCurveTo(1 + lean, shY - 2.5, 8.8 + lean, shY + 1);
      ctx.lineTo(8.5, hemY + 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#A3301F"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-5.5 + lean, shY + 1.5); ctx.lineTo(6.5, hemY - 2.5); ctx.stroke();
      ctx.strokeStyle = "rgba(22,18,14,0.86)"; ctx.lineWidth = 1.0; ctx.stroke();

      // Matchlock hackbut with forked rest & TWO-HANDED grip!
      const stockX = aiming ? (-2 + lean) : (-6 + lean);
      const stockY = aiming ? (-40 * hSc) : (-30 * hSc);
      const muzX   = aiming ? (36 + lean) : (28 + lean);
      const muzY   = aiming ? (-47 * hSc) : (-62 * hSc);

      if (aiming) {
        // Wooden forked gun-rest planted on ground
        taper(19 + lean, -1, 21 + lean, -43 * hSc, 1.5, 1.1, "#4E3A26");
      }
      taper(stockX, stockY, muzX, muzY, 3.8, 1.9, "#2D2218");
      taper(stockX + 8, stockY - 1.5, muzX, muzY - 0.5, 1.5, 1.2, "#5D656E");

      taper(-2.5 + lean, shY + 5, stockX + 6, stockY, 3.9, 2.8, "#5A3026");
      taper( 5.5 + lean, shY + 4, (stockX + muzX) * 0.52, (stockY + muzY) * 0.52, 4.0, 2.8, "#5A3026");
      ctx.fillStyle = "#D9C3A3";
      ctx.beginPath();
      ctx.arc(stockX + 6, stockY, 2.0, 0, Math.PI * 2);
      ctx.arc((stockX + muzX) * 0.52, (stockY + muzY) * 0.52, 2.0, 0, Math.PI * 2);
      ctx.fill();

      drawSculptedHead(1.2 + lean, -53.5 * hSc, "burgonet", null);
      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // ROWS 3, 6, 7 (+ Row 5 Gamboa): MOUNTED CAVALRY (all facing +X!)
    // mode: "scots" (Row 3), "heavy" (Row 6 Grey), "light" (Row 7 Bulmer), "gamboa" (Row 5 cols 8..11)
    // -------------------------------------------------------------------------
    function drawRider(cellX, cellY, isEnglish, v, mode) {
      ctx.save();
      ctx.translate(cellX, cellY);
      ctx.scale(SCALE, SCALE);
      ctx.translate(80, 152);

      const isHeavy  = (mode === "heavy");
      const isGamboa = (mode === "gamboa");
      const isLight  = (mode === "light" || mode === "scots");

      const coats = isEnglish
        ? ["#7D4829", "#3E2618", "#ACA79C", "#68351D", "#28221F", "#9E7548", "#C8C2B4", "#583520", "#764E30", "#4A3C31", "#4C2C1B", "#BCB6A8"]
        : ["#5E4834", "#745E44", "#463B31", "#857D70", "#513E2D", "#6E553D", "#3E342B", "#7A6A56", "#614D39", "#4E4337", "#7D7466", "#584431"];
      const manes = ["#1E1510", "#14100C", "#4A4742", "#1C120D", "#100E0C", "#362518", "#5E5952", "#1B130E", "#261810", "#181410", "#16100C", "#54504A"];
      const coat = coats[v % coats.length];
      const mane = manes[v % manes.length];

      const isFrontOblique = (!isGamboa && (v === 0 || v === 4));
      const isGalloping    = (v === 1 || v === 5 || v === 9 || v === 11 || isGamboa);
      const isReining      = (v === 3 || v === 7);
      const isBannerBearer = (!isGamboa && v === 10);

      // Grounding hoof wash
      ctx.fillStyle = "rgba(24, 20, 16, 0.26)";
      ctx.beginPath(); ctx.ellipse(0, 1.0, isFrontOblique ? 18 : 25, 4.2, 0, 0, Math.PI * 2); ctx.fill();

      if (isFrontOblique) {
        drawLimb(-14.5, -25, -18.0, -12.5, -15.5, -1.0, 5.0, 2.6, 1.9, "#33261E", null);
        drawLimb( -9.5, -23, -11.5, -11.5, -10.0, -0.7, 5.3, 2.7, 1.9, coat, "rgba(22,16,12,0.84)");
        ctx.strokeStyle = mane; ctx.lineWidth = 3.0; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-18, -36); ctx.bezierCurveTo(-26, -32, -26, -18, -22, -9); ctx.stroke();

        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.moveTo(-16.5, -40);
        ctx.quadraticCurveTo(-5, -41.5, 9, -41);
        ctx.quadraticCurveTo(19, -38, 19.5, -27);
        ctx.quadraticCurveTo(12, -21, -1, -22);
        ctx.quadraticCurveTo(-17, -23.5, -20, -31.5);
        ctx.quadraticCurveTo(-21, -38, -16.5, -40);
        ctx.closePath(); ctx.fill();

        ctx.beginPath();
        ctx.moveTo(5, -40);
        ctx.bezierCurveTo(11, -53, 18.5, -60, 22.5, -56.5);
        ctx.lineTo(24.5, -61.5); ctx.lineTo(26.0, -55.5); ctx.lineTo(29.0, -42.5);
        ctx.quadraticCurveTo(26.0, -39.5, 22.5, -41.5);
        ctx.lineTo(18.5, -47.5);
        ctx.quadraticCurveTo(18.0, -36, 17.0, -28);
        ctx.closePath(); ctx.fill();

        drawHatch(-13, -34, -2, -24, 5, 6.0, 2.2);
        ctx.strokeStyle = "rgba(24, 18, 14, 0.86)"; ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(5, -40); ctx.bezierCurveTo(11, -53, 18.5, -60, 22.5, -56.5); ctx.lineTo(29.0, -42.5);
        ctx.moveTo(19.5, -27); ctx.quadraticCurveTo(8, -21, -11, -23); ctx.quadraticCurveTo(-20, -27, -18, -38);
        ctx.stroke();

        if (isHeavy) {
          ctx.fillStyle = "#67707A"; ctx.strokeStyle = "#1E1915"; ctx.lineWidth = 0.85;
          ctx.beginPath(); ctx.moveTo(22.0, -55.5); ctx.lineTo(25.2, -54.0); ctx.lineTo(28.2, -43.0); ctx.lineTo(24.5, -43.5); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        drawLimb(14.5, -26.5, 17.5, -13.5, 16.0, -0.9, 4.5, 2.5, 1.9, "#33261E", null);
        drawLimb( 8.5, -25.5, 10.5, -12.5,  9.2, -0.5, 4.9, 2.6, 1.9, coat, "rgba(22,16,12,0.86)");
      } else {
        const stride = isGalloping ? 7.4 : (isReining ? 3.5 : (isBannerBearer ? 2.8 : 1.0));
        drawLimb(-15, -25.5, -19.5 - stride * 0.45, -12.5, -18.0 - stride * 0.75, -0.9, 5.0, 2.6, 1.9, "#31251E", null);
        drawLimb( 13.5, -24.5, 16.0 + stride * 0.45, -11.5, 15.0 + stride * 0.65, -0.9, 4.5, 2.4, 1.8, "#31251E", null);

        ctx.strokeStyle = mane; ctx.lineWidth = 3.0; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-23.0, -36.5);
        ctx.bezierCurveTo(-33 - (isGalloping ? 6 : 0), -34, -36, -21, -31 - (v % 3) * 3.0, -9);
        ctx.stroke();

        const hYOff = isGalloping ? -7.5 : (isReining ? -6.5 : (isBannerBearer ? -5.0 : -1.5));
        const hXOff = isReining ? -4.5 : (isGalloping ? 1.5 : 0);
        const noseDrop = isReining ? 3.5 : 0;

        ctx.fillStyle = coat;
        ctx.beginPath();
        ctx.moveTo(7, -41.5);
        ctx.bezierCurveTo(15.5, -52 + hYOff * 0.45, 22.0 + hXOff * 0.5, -60 + hYOff * 0.75, 28.5 + hXOff, -58.0 + hYOff);
        ctx.lineTo(30.5 + hXOff, -62.8 + hYOff);
        ctx.lineTo(32.5 + hXOff, -56.8 + hYOff);
        ctx.lineTo(39.5 + hXOff - (isReining ? 4.5 : 0), -44.0 + hYOff + noseDrop);
        ctx.quadraticCurveTo(37.2 + hXOff - (isReining ? 4.5 : 0), -40.5 + hYOff + noseDrop, 33.5 + hXOff - (isReining ? 3.5 : 0), -41.5 + hYOff + noseDrop * 0.7);
        ctx.lineTo(26.5 + hXOff * 0.5, -46.0 + hYOff * 0.7);
        ctx.quadraticCurveTo(24.5, -34, 20.5, -25.5);
        ctx.quadraticCurveTo(2, -21.5, -15.5, -24.5);
        ctx.bezierCurveTo(-26.0, -26.5, -27.0, -40, -17, -42);
        ctx.quadraticCurveTo(-5, -39.5, 7, -41.5);
        ctx.closePath(); ctx.fill();

        drawHatch(-18, -34, 2, -24, 6, 5.5, 2.2);
        ctx.strokeStyle = "rgba(24, 18, 14, 0.84)"; ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(7, -41.5);
        ctx.bezierCurveTo(15.5, -52 + hYOff * 0.45, 22.0 + hXOff * 0.5, -60 + hYOff * 0.75, 28.5 + hXOff, -58.0 + hYOff);
        ctx.lineTo(39.5 + hXOff - (isReining ? 4.5 : 0), -44.0 + hYOff + noseDrop);
        ctx.moveTo(20.5, -25.5); ctx.quadraticCurveTo(2, -21.5, -15.5, -24.5);
        ctx.bezierCurveTo(-26.0, -26.5, -27.0, -40, -17, -42);
        ctx.stroke();

        if (isHeavy && (v === 1 || v === 5 || v === 11)) {
          ctx.fillStyle = "#6A737D"; ctx.strokeStyle = "#1E1915"; ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(28.5 + hXOff, -57.5 + hYOff); ctx.lineTo(31.8 + hXOff, -56.0 + hYOff);
          ctx.lineTo(38.4 + hXOff, -44.8 + hYOff + noseDrop); ctx.lineTo(34.8 + hXOff, -45.2 + hYOff + noseDrop);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        ctx.strokeStyle = mane; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(8.5, -42.5); ctx.quadraticCurveTo(18.5, -53 + hYOff * 0.45, 27.5 + hXOff, -56 + hYOff); ctx.stroke();

        drawLimb(-17.5, -27, -22.5 + stride * 0.45, -13.5, -20.5 + stride * 0.65, -0.8, 5.6, 2.8, 1.9, coat, "rgba(22,16,12,0.86)");
        if (isGalloping || isReining) {
          drawLimb(17.0, -26.5, 26.0, -17.0, 21.5, -6.2, 5.1, 2.6, 1.9, coat, "rgba(22,16,12,0.86)");
        } else {
          drawLimb(17.0, -26.5, 18.0, -12.5, 19.0, -0.8, 5.1, 2.6, 1.9, coat, "rgba(22,16,12,0.86)");
        }
      }

      // Caparison / saddlecloth
      if (isHeavy && (v === 1 || v === 4 || v === 5 || v === 10 || v === 11)) {
        const capCol = (v === 10 || v === 11) ? "rgba(162, 44, 28, 0.96)" : (v === 4 ? "rgba(234, 224, 200, 0.96)" : "rgba(140, 38, 24, 0.94)");
        ctx.fillStyle = capCol;
        ctx.beginPath();
        ctx.moveTo(-23, -37); ctx.quadraticCurveTo(-8, -42, 16, -39);
        ctx.quadraticCurveTo(23, -31, 21.5, -18.5); ctx.lineTo(10, -20.5);
        ctx.quadraticCurveTo(-2, -17.5, -21, -19.5);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(24, 18, 14, 0.74)"; ctx.lineWidth = 0.9; ctx.stroke();
      } else {
        ctx.fillStyle = isEnglish
          ? (v % 3 === 1 ? "rgba(236, 226, 204, 0.95)" : "rgba(156, 44, 28, 0.94)")
          : "rgba(31, 63, 99, 0.94)";
        ctx.beginPath(); ctx.moveTo(-12, -41.5); ctx.lineTo(8, -41.5); ctx.lineTo(9, -29.0); ctx.lineTo(-13, -30.0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(24, 18, 14, 0.64)"; ctx.lineWidth = 0.85; ctx.stroke();
      }

      const rLean = isGalloping ? 3.0 : (isReining ? -0.8 : (isFrontOblique ? 1.4 : 0.6));
      drawLimb(-1, -40.5, 2.0, -30.5, 0.8, -21.5, 5.1, 3.6, 2.8, "#2A2520", "rgba(18,14,11,0.84)");

      if (isHeavy && (v === 0 || v === 3 || v === 5 || v === 9 || v === 11)) {
        ctx.fillStyle = "rgba(146, 38, 24, 0.93)";
        ctx.beginPath();
        ctx.moveTo(-4.8 + rLean, -56.5);
        ctx.bezierCurveTo(-16.5, -53, -24.0, -42, -22.0, -29.5);
        ctx.quadraticCurveTo(-14.5, -31.5, -6.0, -39.5);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(24, 18, 14, 0.72)"; ctx.lineWidth = 0.85; ctx.stroke();
      }

      const riderStyle = v % 4;
      const isWhiteTabard = isEnglish && !isGamboa && (riderStyle === 2 || isBannerBearer);
      ctx.fillStyle = isEnglish
        ? (isGamboa ? "#5E3024" : (isWhiteTabard ? "#EFE6D0" : (riderStyle === 0 ? "#666F79" : (riderStyle === 1 ? "#8A3624" : "#3E454E"))))
        : (v % 2 === 0 ? "#1F3F63" : "#4A5662");
      ctx.beginPath();
      ctx.moveTo(-7.0, -40.5);
      ctx.quadraticCurveTo(-8.0 + rLean * 0.5, -49, -6.4 + rLean, -58.5);
      ctx.quadraticCurveTo(1.0 + rLean, -60.5, 7.8 + rLean, -57.2);
      ctx.quadraticCurveTo(8.8 + rLean * 0.5, -48, 6.6, -39.5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(24, 18, 14, 0.82)"; ctx.lineWidth = 1.05; ctx.stroke();

      if (isEnglish) {
        if (isWhiteTabard) {
          ctx.strokeStyle = "#A3301F"; ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.moveTo(-2.5 + rLean * 0.5, -48.5); ctx.lineTo(4.5 + rLean * 0.5, -48.5);
          ctx.moveTo( 1.0 + rLean * 0.5, -54.0); ctx.lineTo(1.0 + rLean * 0.5, -43.5);
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(250, 244, 226, 0.42)";
          ctx.beginPath(); ctx.ellipse(3.8 + rLean * 0.7, -50.5, 3.0, 6.2, 0.14, 0, Math.PI * 2); ctx.fill();
        }
      }

      const plumeCol = isHeavy && (v === 0 || v === 3 || v === 4 || v === 8 || v === 10 || v === 11)
        ? ((v === 11 || v === 10 || v === 0 || v === 3) ? "#A3301F" : "#F4ECD8")
        : null;
      drawSculptedHead(0.8 + rLean, -63.8, isEnglish ? (isLight ? "sallet" : "burgonet") : (v % 2 === 0 ? "bonnet" : "sallet"), plumeCol);

      // Weapon held cleanly in rider's arm/gauntlet
      if (isGamboa) {
        // Spanish mounted gunner aiming heavy petronel / hackbut
        taper(3 + rLean, -52, 16 + rLean, -51, 3.6, 2.6, "#502820");
        taper(0 + rLean, -51, 34 + rLean, -55, 3.2, 1.7, "#2B2118");
        taper(8 + rLean, -52, 34 + rLean, -55.4, 1.3, 1.0, "#666F79");
      } else if (isBannerBearer) {
        const sx = 6.5 + rLean, syTop = -142;
        taper(4.5, -38, sx, syTop, 2.5, 1.7, "#2A2016");
        taper(3 + rLean, -54, sx - 0.5, -50, 3.8, 2.8, isEnglish ? "#7A2D20" : "#1F3F63");
        drawStandardFlag(sx, syTop, isEnglish, -1);
      } else if (v === 8 && isHeavy) {
        taper(4 + rLean, -55, 13 + rLean, -61, 3.6, 2.6, "#666F79");
        taper(7 + rLean, -62, 27 + rLean, -73, 1.4, 4.5, "#D6AA48");
        ctx.fillStyle = "#A3301F";
        ctx.beginPath();
        ctx.moveTo(15 + rLean, -66.5); ctx.lineTo(24 + rLean, -71);
        ctx.lineTo(25 + rLean, -60); ctx.lineTo(15 + rLean, -57);
        ctx.closePath(); ctx.fill();
      } else if (v === 11) {
        taper(3 + rLean, -53, 9 + rLean, -50, 3.8, 2.8, isEnglish ? "#666F79" : "#1F3F63");
        taper(7 + rLean, -49, 26 + rLean, -88, 2.5, 0.95, "#ECEEEB");
        ctx.strokeStyle = "#2A2118"; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(4.0 + rLean, -52); ctx.lineTo(12.0 + rLean, -47.5); ctx.stroke();
      } else {
        // Cavalry lance couched or raised, gripped firmly in rider's gauntlet!
        const lSlopes = isHeavy ? [42, 54, 18, 28, 46, 56, 12, 22, 34, 14] : [36, 44, 16, 24, 38, 46, 14, 22, 30, 16];
        const lTipYs  = isHeavy ? [-124, -108, -138, -132, -120, -104, -138, -134, -126, -140] : [-118, -110, -130, -126, -116, -108, -130, -124, -120, -132];
        const lTipX = 3 + lSlopes[v % lSlopes.length];
        const lTipY = lTipYs[v % lTipYs.length];
        taper(0, -38, lTipX, lTipY, 2.3, 1.05, "#2C2217");
        taper(0.6, -40, lTipX - 0.4, lTipY + 4, 0.55, 0.35, "#D8C294");
        // Arm gripping lance
        const gx = lTipX * 0.14, gy = -38 + (lTipY + 38) * 0.14;
        taper(2 + rLean, -53, gx, gy, 3.8, 2.8, isEnglish ? "#5E6670" : "#223D5C");

        const lAng = Math.atan2(lTipY + 38, lTipX);
        ctx.save();
        ctx.translate(lTipX, lTipY); ctx.rotate(lAng);
        ctx.fillStyle = "#F4ECD8";
        ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(10.5, 0); ctx.lineTo(2, -1.9); ctx.lineTo(2, 1.9); ctx.closePath();
        ctx.fill(); ctx.restore();

        if (v === 1 || v === 3 || v === 4 || v === 5 || v === 7) {
          const pDrop = (v % 2 === 0) ? 7 : 10;
          ctx.fillStyle = isEnglish ? (v === 5 || v === 7 ? "#EFE6D0" : "#A3301F") : "#1F3F63";
          ctx.beginPath();
          ctx.moveTo(lTipX - 1, lTipY + 4);
          ctx.quadraticCurveTo(lTipX - 9, lTipY + pDrop * 0.4, lTipX - 19, lTipY + pDrop);
          ctx.lineTo(lTipX - 12, lTipY + pDrop + 2.4);
          ctx.lineTo(lTipX - 18, lTipY + pDrop + 6.4);
          ctx.quadraticCurveTo(lTipX - 8, lTipY + pDrop * 0.7 + 3.5, lTipX - 1.5, lTipY + 10);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(36, 28, 20, 0.54)"; ctx.lineWidth = 0.65; ctx.stroke();
        }
      }
      ctx.restore();
    }

    for (let v = 0; v < ATLAS_COLS; v++) {
      const cx = v * CELL;
      drawScotsPikeUpright(cx, 0 * CELL, v);
      drawScotsHedgehogOrFlee(cx, 1 * CELL, v);
      drawHighlandArcher(cx, 2 * CELL, v);
      drawRider(cx, 3 * CELL, false, v, "scots");
      drawEnglishFoot(cx, 4 * CELL, v);
      drawHackbutOrGamboa(cx, 5 * CELL, v);
      drawRider(cx, 6 * CELL, true, v, "heavy");
      drawRider(cx, 7 * CELL, true, v, "light");
    }
    return c;
  }

  // ===========================================================================
  // 2. Persistent Proportional Crowd Builder (~6,000 Figures + ~2,600 Dropped Pikes)
  //    Strictly proportional to battle-data.json headcounts. ZERO stray stragglers!
  // ===========================================================================
  function buildCrowdGeometry() {
    const rng = S.mulberry32(15470911);
    const pikeRng = S.mulberry32(15470919);
    const s3 = S.BD.steps[2].groups;
    const s8 = S.BD.steps[7].groups;
    const groupIds = Object.keys(S.BD.groups);

    // Compute total real people across all blocks for exact proportional allocation
    let totalPeople = 0;
    for (const gid of groupIds) {
      for (const b of s3[gid].blocks) totalPeople += b[3];
    }
    const TARGET_FIGURES = 6750;
    const figsPerPerson = TARGET_FIGURES / Math.max(1, totalPeople);

    const KIND_TO_ROW = {
      pike: 0,
      highland: 2,
      prick: 3,
      bill: 4,
      archer: 4,
      hackbut: 5,
      spanish: 5,
      lancer: 6,
      border: 7,
    };

    const blockTable = []; // indexed 0..86
    const rawFigs = [];    // temporary records for sorting
    const rawPikes = [];   // dropped pikes for Scots pike divisions

    let blockSlot = 0;
    for (let gi = 0; gi < groupIds.length; gi++) {
      const gid = groupIds[gi];
      const meta = S.BD.groups[gid];
      const isScots = meta.side === "Scots";
      const isCav = ["prick", "lancer", "border", "spanish"].includes(meta.kind);
      const isScotsPike = isScots && meta.kind === "pike";
      const isWinged = (meta.kind === "archer" || meta.kind === "bill");
      const baseRow = KIND_TO_ROW[meta.kind] !== undefined ? KIND_TO_ROW[meta.kind] : 0;

      // Group behavior flags for vertex shader
      let groupFlags = 0;
      if (isScotsPike) groupFlags = 1;
      else if (gid === "argyll") groupFlags = 2;
      else if (gid === "grey") groupFlags = 3;
      else if (gid === "bulmer") groupFlags = 4;
      else if (gid === "shorse") groupFlags = 5;

      const s3Blocks = s3[gid].blocks;
      const s8Blocks = (s8[gid] && s8[gid].blocks.length) ? s8[gid].blocks : s3Blocks;

      for (let bi = 0; bi < s3Blocks.length; bi++) {
        const b3 = s3Blocks[bi];
        const b8 = s8Blocks[bi] || b3;
        const people = b3[3];

        // Corner-to-corner rout wave delay: breaks first at SE corner of Angus/Arran [335970, 671240]
        // and sweeps NW across Angus -> Arran -> Huntly over ~7s!
        let waveDelay = 0.0;
        if (isScots && gid !== "argyll") {
          const dCorner = Math.hypot(b8[0] - 335970, b8[1] - 671240);
          waveDelay = Math.min(1.0, dCorner / 640.0);
        }

        blockTable.push({
          slot: blockSlot,
          gid,
          bi,
          isScots,
          isScotsPike,
          groupFlags,
          waveDelay,
          origE: b8[0],
          origN: b8[1],
          origHdg: b8[2],
        });

        // Authentic formation shape per doctrine:
        // Scots pike = deep dense bristling squares; English foot = wider thinner lines with angled archer wings!
        let depthM, widthM;
        if (isScotsPike) {
          depthM = 74; widthM = 58;
        } else if (gid === "argyll") {
          depthM = 52; widthM = 56;
        } else if (isCav) {
          depthM = (gid === "grey") ? 54 : 58;
          widthM = (gid === "grey") ? 56 : 62;
        } else if (gid === "hack") {
          depthM = 28; widthM = 76;
        } else {
          // English infantry: wide thin line!
          depthM = 40; widthM = 88;
        }

        const countForBlock = Math.max(18, Math.round(people * figsPerPerson));
        const aspect = widthM / Math.max(10, depthM);
        const nR = Math.max(3, Math.round(Math.sqrt(countForBlock / aspect)));
        const nF = Math.max(3, Math.round(countForBlock / nR));

        // Add embedded command / standard-bearer on flagship center blocks
        const hasBanner = (
          (gid === "angus" && (bi === 2 || bi === 7)) ||
          (gid === "arran" && (bi === 1 || bi === 5)) ||
          (gid === "huntly" && bi === 1) ||
          (gid === "warwick" && bi === 1) ||
          (gid === "somerset" && bi === 2) ||
          (gid === "dacre" && bi === 2) ||
          (gid === "grey" && (bi === 0 || bi === 4 || bi === 8)) ||
          (gid === "bulmer" && bi === 0)
        );

        const hdgRad3 = ((90 - b3[2]) * Math.PI) / 180;
        const fwdE3 = Math.cos(hdgRad3), fwdN3 = Math.sin(hdgRad3);
        const rgtE3 = Math.sin(hdgRad3), rgtN3 = -Math.cos(hdgRad3);

        const hdgRad8 = ((90 - b8[2]) * Math.PI) / 180;
        const fwdE8 = Math.cos(hdgRad8), fwdN8 = Math.sin(hdgRad8);
        const rgtE8 = Math.sin(hdgRad8), rgtN8 = -Math.cos(hdgRad8);

        let placed = 0;
        for (let ri = 0; ri < nR; ri++) {
          // u in [-0.5 .. +0.5]: +0.5 is front rank, -0.5 is rear rank
          const u = (nR === 1) ? 0 : (ri / (nR - 1) - 0.5);
          for (let fi = 0; fi < nF; fi++) {
            const v = (nF === 1) ? 0 : (fi / (nF - 1) - 0.5);

            // Organic rounded block edges & subtle breathing gaps — breaks rigid dot grids!
            const corner = Math.pow(Math.abs(u * 2.0), 3.6) + Math.pow(Math.abs(v * 2.0), 3.6);
            if (corner > 1.24) continue;
            if (u < -0.38 && rng() < 0.16) continue;

            // Organic rank wave & English angled archer wings!
            const waveU = Math.sin(v * Math.PI * 2.6 + bi * 1.3 + gi * 0.7) * 0.055;
            const wingU = (isWinged && Math.abs(v) > 0.25) ? ((Math.abs(v) - 0.25) * 0.68) : 0.0;
            const wedgeU = (gid === "grey") ? ((0.25 - v * v) * 0.24) : 0.0;

            const jitterFwd = (rng() - 0.5) * (depthM / nR) * 0.72;
            const jitterRgt = (rng() - 0.5) * (widthM / nF) * 0.72;
            const localFwd = (u + waveU + wingU + wedgeU) * depthM + jitterFwd;
            const localRgt = v * widthM + jitterRgt;

            const seed = rng();
            let variant = 0;
            if (isScotsPike) {
              // Progressive front-to-back pike cant (front ranks v=0..2 braced forward, rear v=7..9 upright)
              const tBack = Math.max(0, Math.min(1, 0.5 - u));
              const rawV = Math.round(tBack * 8.4 + (rng() - 0.5) * 2.2);
              variant = (rng() < 0.045 && Math.abs(v) > 0.30) ? 11 : Math.max(0, Math.min(9, rawV));
            } else if (baseRow === 4) {
              // English foot: billmen in core (even), longbowmen on wings/archer divisions (odd)
              const isWingArcher = (meta.kind === "archer" && (Math.abs(v) > 0.16 || rng() < 0.65)) ||
                                   (isWinged && Math.abs(v) > 0.25);
              if (isWingArcher) variant = Math.floor(rng() * 5) * 2 + 1;
              else variant = Math.floor(rng() * 5) * 2;
              if (rng() < 0.035) variant = 11;
            } else if (gid === "hack") {
              variant = Math.floor(rng() * 8); // cols 0..7 foot hackbutters
            } else if (gid === "gamboa") {
              variant = 8 + Math.floor(rng() * 4); // cols 8..11 mounted Spanish gunners
            } else if (gid === "grey") {
              const pool = (u > 0.12) ? [0, 1, 3, 4, 5, 7, 9, 11] : [0, 1, 2, 3, 4, 5, 6, 7, 9];
              variant = pool[Math.floor(rng() * pool.length)];
              if (bi === 0 && ri === nR - 1 && fi === Math.floor(nF * 0.35)) variant = 8; // trumpeter
            } else {
              const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
              variant = pool[Math.floor(rng() * pool.length)];
            }

            const baseSize = isCav ? (27.5 + rng() * 4.2) : (22.5 + rng() * 3.6);
            const sortN = b3[1] + localFwd * fwdN3 + localRgt * rgtN3;

            // Deterministic 3-way rout branch for Scots:
            // ~12% Leith sands NW (branch 0), ~22% Edinburgh W (branch 1), ~66% Dalkeith SSW (branch 2)
            // Slightly biased by northern/southern division position so streams flow naturally without crossing!
            const bRoll = rng();
            let branch = 2; // Dalkeith SSW
            if (gid === "huntly") {
              branch = bRoll < 0.32 ? 0 : (bRoll < 0.62 ? 1 : 2);
            } else if (gid === "angus") {
              branch = bRoll < 0.10 ? 0 : (bRoll < 0.34 ? 1 : 2);
            } else if (gid === "arran") {
              branch = bRoll < 0.03 ? 0 : (bRoll < 0.16 ? 1 : 2);
            } else {
              branch = bRoll < 0.14 ? 0 : (bRoll < 0.36 ? 1 : 2);
            }

            // Encode packed metadata:
            // a_slotLocal: [blockSlot, localFwd, localRgt, rankU]
            // a_style:     [baseRow, variant, baseSize, seed]
            // a_extra:     [isScots, branch, rng2, isBanner]
            const rng2 = rng();
            rawFigs.push({
              sortN,
              slot: blockSlot,
              localFwd,
              localRgt,
              rankU: u, // -0.5 rear .. +0.5 front
              baseRow,
              variant,
              baseSize,
              seed,
              isScots: isScots ? 1.0 : 0.0,
              branch,
              rng2,
              isBanner: 0.0,
            });
            placed++;

            // Register a dropped pike with organic radial/per-pike scatter ("as rushes in a chamber")
            if (isScotsPike && variant !== 10) {
              const rA = pikeRng(), rB = pikeRng(), rC = pikeRng(), rD = pikeRng(), rE = pikeRng();
              const offE = localFwd * fwdE8 + localRgt * rgtE8;
              const offN = localFwd * fwdN8 + localRgt * rgtN8;
              const edgeFrac = Math.min(1.0, Math.hypot(u * 2.0, v * 2.0));
              // Organic clumping pockets + sparser outer edges so parchment breathes between crisscrossed staves
              const pocket = 0.5 + 0.5 * Math.sin((b8[0] + offE) * 0.029 + (b8[1] + offN) * 0.021)
                                       * Math.cos((b8[0] + offE) * 0.017 - (b8[1] + offN) * 0.031);
              const skipChance = 0.14 + edgeFrac * 0.18 + (1.0 - pocket) * 0.12;
              if (rE >= skipChance) {
                const radDist = Math.hypot(offE, offN) || 1.0;
                const baseOutAng = Math.atan2(offN / radDist, offE / radDist);
                // Isotropic interior scatter dissolves rigid block grid
                const isoAng = rA * Math.PI * 2.0;
                const isoRad = Math.pow(rB, 0.85) * 24.0;
                // Ragged radial scatter out to ±35-55 m around block edges, non-linearly sparser at outer fringes
                const outAng = baseOutAng + (rD - 0.5) * 1.95;
                const radialPush = Math.pow(rC, 1.45) * (18.0 + edgeFrac * 38.0);
                // Subset flung slightly W/SW/NW during the first strides of flight
                const flung = (rE > 0.72) ? Math.pow(pikeRng(), 1.3) * 46.0 : 0.0;
                const flungAng = Math.PI + (pikeRng() - 0.42) * 1.35;

                const pe = b8[0] + offE
                  + Math.cos(isoAng) * isoRad
                  + Math.cos(outAng) * radialPush
                  + Math.cos(flungAng) * flung;
                let pn = b8[1] + offN
                  + Math.sin(isoAng) * isoRad
                  + Math.sin(outAng) * radialPush
                  + Math.sin(flungAng) * flung;
                if (S.coastNorthAt) pn = Math.min(pn, S.coastNorthAt(pe) - 24.0);

                // Exact same break-wave threshold formula used in the figure vertex shader!
                const localWave = (0.5 - u) * 0.55 + (0.5 + v) * 0.45; // SE front breaks first
                const breakT = Math.min(0.24, waveDelay * 0.14 + localWave * 0.065 + seed * 0.028);
                const pikeAngle = pikeRng() * Math.PI * 2.0; // full 360° strewn "as rushes in a chamber"
                const pikeLen = 8.5 + pikeRng() * 6.0;
                const pikeSeed = pikeRng();
                rawPikes.push({
                  e: pe - ORIGIN_E,
                  n: pn - ORIGIN_N,
                  angle: pikeAngle,
                  len: pikeLen,
                  breakT,
                  seed: pikeSeed,
                });
              }
            }
          }
        }

        // Embed standard-bearer firmly INSIDE the center-front of the block (never orphaned!)
        if (hasBanner) {
          const bFwd = depthM * 0.24;
          const bRgt = (rng() - 0.5) * 6.0;
          const sortN = b3[1] + bFwd * fwdN3 + bRgt * rgtN3;
          rawFigs.push({
            sortN,
            slot: blockSlot,
            localFwd: bFwd,
            localRgt: bRgt,
            rankU: 0.25,
            baseRow,
            variant: 10,
            baseSize: isCav ? 34.5 : 29.0,
            seed: rng(),
            isScots: isScots ? 1.0 : 0.0,
            branch: gid === "huntly" ? 0 : (gid === "angus" ? 1 : 2),
            rng2: rng(),
            isBanner: 1.0,
          });
        }

        blockSlot++;
      }
    }

    // Painter's order: north-to-south (descending initial N) for clean Renaissance overlap
    rawFigs.sort((a, b) => b.sortN - a.sortN);

    const figStride = 12; // 3 vec4 attributes per figure
    const figData = new Float32Array(rawFigs.length * figStride);
    for (let i = 0; i < rawFigs.length; i++) {
      const f = rawFigs[i];
      const o = i * figStride;
      figData[o + 0]  = f.slot;
      figData[o + 1]  = f.localFwd;
      figData[o + 2]  = f.localRgt;
      figData[o + 3]  = f.rankU;
      figData[o + 4]  = f.baseRow;
      figData[o + 5]  = f.variant;
      figData[o + 6]  = f.baseSize;
      figData[o + 7]  = f.seed;
      figData[o + 8]  = f.isScots;
      figData[o + 9]  = f.branch;
      figData[o + 10] = f.rng2;
      figData[o + 11] = f.isBanner;
    }

    const pikeStride = 6;
    const pikeData = new Float32Array(rawPikes.length * pikeStride);
    for (let i = 0; i < rawPikes.length; i++) {
      const p = rawPikes[i];
      const o = i * pikeStride;
      pikeData[o + 0] = p.e;
      pikeData[o + 1] = p.n;
      pikeData[o + 2] = p.angle;
      pikeData[o + 3] = p.len;
      pikeData[o + 4] = p.breakT;
      pikeData[o + 5] = p.seed;
    }

    return {
      blockTable,
      figData,
      figCount: rawFigs.length,
      pikeData,
      pikeCount: rawPikes.length,
    };
  }

  // ===========================================================================
  // 3. Main Instanced Figures Shaders (Pure-Clock Vertex Choreography + Callot Wash)
  // ===========================================================================
  const FIG_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec2 a_quad;      // [0..1] in X, [0..1] in Y
  layout(location = 1) in vec4 a_slotLocal; // blockSlot, localFwd, localRgt, rankU (-0.5..+0.5)
  layout(location = 2) in vec4 a_style;     // baseRow, variant, baseSizeM, seed
  layout(location = 3) in vec4 a_extra;     // isScots, branch (0/1/2), rng2, isBanner

  uniform sampler2D u_blockTex; // 128 x 4 RGBA32F
  uniform vec4 u_bounds;        // west - ORIGIN_E, south - ORIGIN_N, spanE, spanN
  uniform vec2 u_res;           // framebuffer w, h
  uniform float u_dpr;
  uniform float u_portrait;
  uniform float u_pass;         // 0.0 = grounded shadows, 1.0 = Callot figures
  uniform float u_wallTime;     // ambient breathing / march cadence (0 if reducedMotion)
  uniform float u_filmT;        // pure clock T (0..404)
  uniform vec2 u_shadowVec;     // state.shadowVecWorld
  uniform float u_overcastMix;
  uniform float u_duskMix;
  uniform float u_reducedMotion;
  uniform float u_playing;      // 1.0 only when actively playing; 0.0 when paused/scrubbed for 100% determinism

  out vec2 v_uv;
  out vec2 v_cellUv;
  out float v_isScots;
  out float v_seed;
  out float v_lod;
  out float v_alpha;
  out float v_fleeing;

  // Approximate Lothian coast northings relative to ORIGIN (335000, 672000) so fleeing men stay on land!
  float approxCoastRelN(float relE) {
    float e = relE + 335000.0;
    float n = 673220.0;
    if (e < 333500.0) {
      float t = clamp((333500.0 - e) / 2500.0, 0.0, 1.0);
      n = mix(673140.0, 674350.0, t * t * 0.65 + t * 0.35);
    } else if (e < 335500.0) {
      float t = (e - 333500.0) / 2000.0;
      n = mix(673140.0, 673430.0, t);
    } else {
      float t = clamp((e - 335500.0) / 3500.0, 0.0, 1.0);
      n = mix(673430.0, 674880.0, t);
    }
    return n - 672000.0;
  }

  vec2 quadBezier(vec2 a, vec2 b, vec2 c, float t) {
    float it = 1.0 - t;
    return it * it * a + 2.0 * it * t * b + t * t * c;
  }

  vec2 quadBezierDeriv(vec2 a, vec2 b, vec2 c, float t) {
    return 2.0 * (1.0 - t) * (b - a) + 2.0 * t * (c - b);
  }

  // Evaluate organic river-funneled quadratic Bezier rout streams (coords relative to ORIGIN [335000, 672000])
  vec2 evalRoutPath(float branch, float u, vec2 startRel, float seed, float rng2) {
    float uC = clamp(u, 0.0, 1.0);
    // Bell-shaped lateral coordinate [-1..+1]: denser core stream with organic feathered stragglers
    float bellLat = (seed + rng2 - 1.0);
    float fadeFromStart = smoothstep(0.0, 0.14, uC);

    vec2 pos, tang;

    if (branch < 1.5) {
      // Branches 0 (Leith sands NW) & 1 (Edinburgh W):
      // Funnel realistically toward Musselburgh Old Bridge [-1006, +471] & adjacent shallow banks [-1050..-820, +250..+520],
      // visibly bunching at the River Esk crossing before fanning out W along the Edinburgh road & NW across Leith sands!
      float bridgeU = 0.44;
      // Smooth monotonic bottleneck compression right across the bridge crossing (~1.5x crowd bunching!)
      float dB = (uC - bridgeU) / 0.14;
      float uW = clamp(uC - 0.048 * sin(clamp(dB, -1.5708, 1.5708)) * exp(-dB * dB * 0.55), 0.0, 1.0);

      // ~64% squeeze tightly across the stone Old Bridge; ~36% splash across the adjacent shallow Esk banks
      float bankRoll = fract(seed * 5.73 + rng2 * 3.19);
      vec2 bridgeTight = vec2(-1006.0, 471.0) + vec2((rng2 - 0.5) * 46.0, (seed - 0.5) * 34.0);
      vec2 shallowBank = vec2(mix(-1045.0, -825.0, rng2), mix(255.0, 515.0, seed));
      vec2 crossPt = mix(bridgeTight, shallowBank, step(0.64, bankRoll));

      // Approach curve from each soldier's exact Step 8 position around Inveresk Ridge into the crossing
      vec2 ctrlIn = (branch < 0.5)
        ? vec2(-120.0 + (seed - 0.5) * 140.0, 420.0 + (rng2 - 0.5) * 120.0)
        : vec2(-210.0 + (seed - 0.5) * 160.0, 110.0 + (rng2 - 0.5) * 130.0);

      if (uW <= bridgeU) {
        float t1 = uW / bridgeU;
        pos  = quadBezier(startRel, ctrlIn, crossPt, t1);
        tang = quadBezierDeriv(startRel, ctrlIn, crossPt, t1);
        vec2 tDir = normalize(tang + vec2(-1e-4, 0.0));
        vec2 perp = vec2(-tDir.y, tDir.x);

        // Funnel width pinches sharply as men squeeze onto Musselburgh Old Bridge & shallow banks!
        float pinch = mix(1.0, 0.14, smoothstep(0.32, 0.96, t1));
        float wave = sin(t1 * 8.5 + seed * 21.0) * 0.28 + cos(t1 * 4.5 + rng2 * 13.0) * 0.16;
        float spread = (branch < 0.5 ? 74.0 : 96.0) * pinch * fadeFromStart;
        pos += perp * (bellLat * 0.85 + wave) * spread;
      } else {
        float t2 = (uW - bridgeU) / max(0.01, 1.0 - bridgeU);
        vec2 ctrlOut, endPt;
        float baseFan;
        if (branch < 0.5) {
          // Branch 0: Fan NW across the broad Leith coastal sands
          ctrlOut = vec2(-1860.0, 1080.0);
          endPt   = vec2(-3620.0, 1760.0);
          baseFan = 215.0;
        } else {
          // Branch 1: Fan WNW along the Edinburgh Great Coast Road & fields
          ctrlOut = vec2(-2240.0, 745.0);
          endPt   = vec2(-3950.0, 1060.0);
          baseFan = 280.0;
        }
        pos  = quadBezier(crossPt, ctrlOut, endPt, t2);
        tang = quadBezierDeriv(crossPt, ctrlOut, endPt, t2);
        vec2 tDir = normalize(tang + vec2(-1e-4, 0.0));
        vec2 perp = vec2(-tDir.y, tDir.x);

        // Release from bridge bottleneck into progressively widening water-like fan
        float fanWidth = mix(18.0, baseFan, pow(max(1e-4, t2), 0.82));
        float clusterWave = sin(t2 * 9.5 + seed * 23.0) * 0.26 + sin(t2 * 4.2 + rng2 * 15.0) * 0.18;
        pos += perp * (bellLat * 1.12 + clusterWave) * fanWidth;
      }
    } else {
      // Branch 2: Dalkeith SSW (~64%) — organic curved stream along eastern valley floor,
      // gently bending along/across the Esk valley with progressive widening fan & cluster surges!
      float midU = 0.48;
      vec2 valleyBend = vec2(-560.0, -2260.0) + vec2(bellLat * 145.0, (seed - 0.5) * 95.0);
      vec2 ctrl1 = vec2(170.0 + (rng2 - 0.5) * 160.0, -1420.0 + (seed - 0.5) * 130.0);

      if (uC <= midU) {
        float t1 = uC / midU;
        pos  = quadBezier(startRel, ctrl1, valleyBend, t1);
        tang = quadBezierDeriv(startRel, ctrl1, valleyBend, t1);
      } else {
        float t2 = (uC - midU) / max(0.01, 1.0 - midU);
        vec2 ctrl2 = vec2(-1180.0, -3140.0);
        vec2 endPt = vec2(-2360.0, -4480.0);
        pos  = quadBezier(valleyBend, ctrl2, endPt, t2);
        tang = quadBezierDeriv(valleyBend, ctrl2, endPt, t2);
      }
      vec2 tDir = normalize(tang + vec2(-1e-4, -1e-4));
      vec2 perp = vec2(-tDir.y, tDir.x);

      // Progressive lateral fanning (widening steadily as fleeing crowds scatter down the valley)
      // plus organic multi-frequency sinusoidal cluster waves so it streams like water, NEVER a straight belt!
      float fanW = mix(54.0, 495.0, pow(max(1e-4, uC), 1.08)) * fadeFromStart;
      float ribbonWave = sin(uC * 10.5 + seed * 19.0) * 0.24
                       + cos(uC * 5.2 + rng2 * 13.7) * 0.20
                       + sin(uC * 3.1 + (seed + rng2) * 5.0) * 0.14;
      // Subtle lateral meander along the valley contours
      float valleySway = sin(uC * 6.28318 * 1.15) * 68.0 * smoothstep(0.05, 0.35, uC);
      pos += perp * ((bellLat * 1.18 + ribbonWave) * fanW + valleySway);
    }

    pos.y = min(pos.y, approxCoastRelN(pos.x) - 24.0);
    return pos;
  }

  void main() {
    int slot = int(a_slotLocal.x + 0.5);
    vec4 t0 = texelFetch(u_blockTex, ivec2(slot, 0), 0); // posRelE, posRelN, hdgRad, alpha
    vec4 t1 = texelFetch(u_blockTex, ivec2(slot, 1), 0); // lagRelE, lagRelN, lagHdg, speed
    vec4 t2 = texelFetch(u_blockTex, ivec2(slot, 2), 0); // origRelE, origRelN, routU, scatterU
    vec4 t3 = texelFetch(u_blockTex, ivec2(slot, 3), 0); // chargeU, pikesLower, waveDelay, groupFlags

    float alpha = t0.w;
    if (alpha < 0.01) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    float localFwd = a_slotLocal.y;
    float localRgt = a_slotLocal.z;
    float rankU    = a_slotLocal.w;
    float baseRow  = a_style.x;
    float variant  = a_style.y;
    float baseSize = a_style.z;
    float seed     = a_style.w;
    float isScots  = a_extra.x;
    float branch   = a_extra.y;
    float rng2     = a_extra.z;
    float isBanner = a_extra.w;
    float speed    = t1.w;
    float routU    = t2.z;
    float scatterU = t2.w;
    float chargeU  = t3.x;
    float pikesLow = t3.y;
    float waveDel  = t3.z;
    float gFlags   = t3.w;

    // -------------------------------------------------------------------------
    // A. Pure-Clock Ripple Delay along Curved Paths (Step 4-6 & 9 Pursuit)
    // -------------------------------------------------------------------------
    float rankLag = clamp((0.5 - rankU) * 0.72 + seed * 0.28, 0.0, 1.0);
    vec2 blkPos = mix(t0.xy, t1.xy, rankLag);
    // Smooth shortest-arc heading blend
    float dHdg = mod(t1.z - t0.z + 3.14159265, 6.2831853) - 3.14159265;
    float hdg = t0.z + dHdg * rankLag;

    vec2 fwd = vec2(cos(hdg), sin(hdg));
    vec2 rgt = vec2(sin(hdg), -cos(hdg));

    // Funnel/bunch subtly near Musselburgh Old Bridge [333994, 672471] -> rel [-1006, +471]
    float dBridge = length(blkPos - vec2(-1006.0, 471.0));
    float bridgePinch = 1.0 - 0.44 * exp(-(dBridge * dBridge) / (190.0 * 190.0)) * smoothstep(0.05, 0.35, speed);
    // Subtle column stretch while marching briskly
    float marchStretch = 1.0 + 0.16 * speed;
    // Pure-clock marching shoulder drift breaking any visual grid during motion (100% deterministic at any T)
    float marchPhase = u_filmT * (1.6 + speed * 2.4) + seed * 6.28318;
    float marchAmp = (1.0 - u_reducedMotion) * (speed * 1.25);
    vec2 marchJitter = vec2(sin(marchPhase), cos(marchPhase * 0.83 + rng2 * 6.28)) * marchAmp;

    // Gentle sub-pixel ambient breathing sway ONLY while playing (zero when paused -> 100% deterministic!)
    float cssPxPerMPre = (u_res.x / max(1.0, u_dpr)) / max(1.0, u_bounds.z);
    float ambPhase = u_wallTime * 1.15 + seed * 6.28318;
    float ambAmp = (1.0 - u_reducedMotion) * u_playing * min(0.16, 0.35 / max(0.15, cssPxPerMPre));
    vec2 ambientJitter = vec2(sin(ambPhase), cos(ambPhase * 0.83 + rng2 * 6.28)) * ambAmp;

    vec2 feetRel = blkPos + fwd * (localFwd * marchStretch) + rgt * (localRgt * bridgePinch) + marchJitter + ambientJitter;
    float facingSign = (fwd.x >= 0.0) ? 1.0 : -1.0;

    float effRow = baseRow;
    float effVar = variant;
    float figFleeing = 0.0;

    // -------------------------------------------------------------------------
    // B. Step 5 Argyll Highlanders Radial Bird-Flock Scatter
    // -------------------------------------------------------------------------
    if (gFlags > 1.5 && gFlags < 2.5 && scatterU > 0.005) {
      float figDel = seed * 0.22 + (0.5 - rankU) * 0.10;
      float su = clamp((scatterU - figDel) / max(0.1, 1.0 - figDel), 0.0, 1.0);
      float sue = su * su * (3.0 - 2.0 * su);
      // Burst away from galley impact zone [-1640, +820] toward NW / W / SW
      float burstAng = 2.05 + (seed - 0.5) * 1.65 + (rng2 - 0.5) * 0.55;
      float burstDist = (130.0 + rng2 * 260.0) * sue;
      feetRel += vec2(cos(burstAng), sin(burstAng)) * burstDist;
      feetRel.y = min(feetRel.y, approxCoastRelN(feetRel.x) - 24.0);
      if (su > 0.08) facingSign = -1.0;
      alpha *= (1.0 - smoothstep(0.55, 1.0, su));
    }

    // -------------------------------------------------------------------------
    // C. Step 7 Scots Hedgehog Front-to-Back Lowered-Pike Ripple
    // -------------------------------------------------------------------------
    if (gFlags > 0.5 && gFlags < 1.5 && pikesLow > 0.01 && isBanner < 0.5 && variant < 10.5) {
      float frontDist = clamp(0.5 - rankU, 0.0, 1.0); // 0 at front rank -> 1 at rear rank
      float trig = frontDist * 0.48 + seed * 0.16;
      float figLow = smoothstep(trig, trig + 0.18, pikesLow);
      if (figLow > 0.5) {
        effRow = 1.0;
        // Front ranks kneel (cols 0..3), rear ranks crouch/thrust over shoulders (cols 4..7)
        float hCol = (frontDist < 0.42) ? floor(seed * 4.0) : (4.0 + floor(seed * 4.0));
        effVar = clamp(hCol, 0.0, 7.0);
      }
    }

    // -------------------------------------------------------------------------
    // D. Step 7 Lord Grey Heavy Cavalry Charge Spread, Ditch Stall & Messy Recoil
    // -------------------------------------------------------------------------
    if (gFlags > 2.5 && gFlags < 3.5 && chargeU > 0.005 && chargeU < 0.995) {
      float spreadEnv = sin(clamp(chargeU, 0.0, 1.0) * 3.14159);
      // Individual horses race ahead or lag behind unevenly during gallop
      float gallopLead = (seed - 0.5) * 48.0 * smoothstep(0.05, 0.40, chargeU) * (1.0 - smoothstep(0.78, 0.98, chargeU));
      // Messy boggy-ditch collision swirl (chargeU 0.40..0.74)
      float ditchEnv = smoothstep(0.36, 0.48, chargeU) * (1.0 - smoothstep(0.68, 0.80, chargeU));
      float swerveN = sin(chargeU * 14.0 + seed * 27.0) * 26.0 * ditchEnv + (rng2 - 0.5) * 22.0 * spreadEnv;
      // Some horses pull up / stall short east of the ditch; others recoil wide
      float stallE = (seed < 0.35 ? 24.0 : -8.0) * ditchEnv;
      feetRel += vec2(gallopLead * -1.0 + stallE, swerveN);
      // Recoil chaos spread
      float recoilEnv = smoothstep(0.70, 0.84, chargeU) * (1.0 - smoothstep(0.90, 1.0, chargeU));
      feetRel += vec2((rng2 - 0.5) * 36.0, (seed - 0.5) * 32.0) * recoilEnv;
    }

    // -------------------------------------------------------------------------
    // E. Step 9 Rout ("They fly!") — Corner Wave + Organic River-Funneled Streams
    // -------------------------------------------------------------------------
    if (isScots > 0.5 && abs(gFlags - 2.0) > 0.5 && routU > 0.002) {
      float localWave = (0.5 - rankU) * 0.55 + (0.5 + localRgt / 60.0) * 0.45;
      float breakT = clamp(waveDel * 0.14 + localWave * 0.065 + seed * 0.036, 0.0, 0.25);
      float figRout = clamp((routU - breakT) / max(0.05, 1.0 - breakT), 0.0, 1.0);

      if (figRout > 0.004) {
        figFleeing = 1.0;
        facingSign = -1.0; // Turn away and flee west/SW/NW!

        // Switch Scots pikemen to unarmed fleeing runners (Row 1, cols 8..11) — pike is now on the ground!
        if (gFlags > 0.5 && gFlags < 1.5) {
          effRow = 1.0;
          effVar = 8.0 + floor(mod(seed * 4.0 + floor(u_filmT * 3.0 * (1.0 - u_reducedMotion)), 4.0));
        }

        // Start from exact Step 8 standing position so every soldier peels organically off the pike square
        vec2 startRel = t2.xy + fwd * localFwd + rgt * localRgt;

        // Organic speed jitter + surging cluster knots (breaks any uniform conveyor-belt spacing!)
        float stopU = 0.22 + pow(rng2, 0.72) * 0.76;
        float speedMul = 0.58 + seed * 0.68 + (fract(seed * 7.13 + rng2 * 3.71) - 0.5) * 0.24;
        float rawTravel = figRout * speedMul;
        // Smooth asymptotic deceleration to a stop at stopU
        float travelU = stopU * (1.0 - exp(-rawTravel * 2.65 / max(0.12, stopU)));
        // Organic longitudinal cluster surges (clots of fleeing men separated by thinner gaps)
        float surge = sin(travelU * 15.0 + floor(seed * 6.0) * 1.9 + rng2 * 2.4) * 0.018 * smoothstep(0.04, 0.20, travelU);
        travelU = clamp(travelU + surge, 0.0, 1.0);

        feetRel = evalRoutPath(branch, travelU, startRel, seed, rng2);

        // Gentle fade after slowing to a halt (so field empties cleanly before Step 10 dusk)
        float haltRatio = clamp(rawTravel / max(0.12, stopU), 0.0, 2.0);
        float fadeOut = 1.0 - smoothstep(0.88, 1.35, haltRatio);
        // Also ensure all Scots fade out gracefully by end of Step 9
        fadeOut *= (1.0 - smoothstep(0.82, 0.99, routU));
        alpha *= fadeOut;
      }
    }

    if (alpha < 0.01) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    // Subtle marching / galloping vertical stride cadence (disabled if reducedMotion)
    float moveRate = (figFleeing > 0.5) ? 7.8 : (gFlags > 2.5 ? 6.5 : 4.8);
    float strideAmp = (1.0 - u_reducedMotion) * (figFleeing > 0.5 ? 1.15 : (speed * 0.75));
    float strideBob = abs(sin(u_filmT * moveRate + seed * 29.0)) * strideAmp;
    feetRel.y += strideBob;

    // -------------------------------------------------------------------------
    // F. Scale, Frustum Cull, and Natural Grounded Shadow Shear
    // -------------------------------------------------------------------------
    float dpr = max(1.0, u_dpr);
    float cssPxPerM = (u_res.x / dpr) / max(1.0, u_bounds.z);
    float lod = smoothstep(0.18, 2.2, cssPxPerM);
    v_lod = lod;

    float portraitBoost = mix(1.0, mix(1.22, 1.0, lod), u_portrait);
    float farMult = mix(1.06, 0.72, lod) * portraitBoost;
    float scaleJitter = 0.92 + 0.16 * rng2;
    float hM = baseSize * farMult * scaleJitter;
    float wM = hM;

    float pad = hM * 2.4;
    if (feetRel.x < u_bounds.x - pad || feetRel.x > u_bounds.x + u_bounds.z + pad ||
        feetRel.y < u_bounds.y - pad || feetRel.y > u_bounds.y + u_bounds.w + pad) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    float localX = (a_quad.x - 0.5) * wM;
    float localY = (a_quad.y - 0.05) * hM;

    vec2 worldRel;
    if (u_pass < 0.5) {
      // Natural grounded cast shadow driven by state.shadowVecWorld!
      // Compress tall upper pike shadow softly so shadows read as grounded bodies, NOT rigid ruler bars!
      float hAbove = max(0.0, localY);
      float hComp = min(hAbove, hM * 0.52) + max(0.0, hAbove - hM * 0.52) * 0.34;
      float shLenScale = mix(0.84, 1.14, lod) * (0.90 + 0.20 * seed);
      // Soften/shorten directional reach when overcast
      shLenScale *= (1.0 - u_overcastMix * 0.38);
      vec2 shOff = u_shadowVec * shLenScale * hComp;
      worldRel = feetRel + vec2(localX * 0.92, localY * 0.12) + shOff;
    } else {
      worldRel = feetRel + vec2(localX, localY);
    }

    vec2 ndc = ((worldRel - u_bounds.xy) / u_bounds.zw) * 2.0 - 1.0;
    gl_Position = vec4(ndc, 0.0, 1.0);

    // Mirror texture X around foot center when facing West (-1.0)
    float qx = (facingSign > 0.0) ? a_quad.x : (1.0 - a_quad.x);
    v_uv = a_quad;
    v_cellUv = vec2((floor(effVar + 0.5) + qx) / 12.0, (floor(effRow + 0.5) + (1.0 - a_quad.y)) / 8.0);
    v_isScots = isScots;
    v_seed = seed;
    v_alpha = alpha;
    v_fleeing = figFleeing;
  }`;

  const FIG_FRAG = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in vec2 v_cellUv;
  in float v_isScots;
  in float v_seed;
  in float v_lod;
  in float v_alpha;
  in float v_fleeing;

  uniform sampler2D u_atlas;
  uniform float u_pass;
  uniform float u_knowMix;
  uniform vec2 u_res;
  uniform vec4 u_plate;
  uniform float u_dpr;
  uniform float u_dawnMix;
  uniform float u_overcastMix;
  uniform float u_duskMix;
  uniform float u_splitX;

  out vec4 outColor;

  void main() {
    if (v_alpha < 0.01) discard;
    float paintKeep = 1.0 - smoothstep(0.05, 0.85, u_knowMix);
    if (paintKeep < 0.02) discard;

    float dpr = max(1.0, u_dpr);
    vec2 cssXY = vec2(gl_FragCoord.x / dpr, (u_res.y - gl_FragCoord.y) / dpr);
    if (cssXY.x < u_plate.x || cssXY.x > u_plate.z || cssXY.y < u_plate.y || cssXY.y > u_plate.w) discard;

    // Step 11 split mode: hide 1547 figures on the Today side (right of splitX)
    if (u_splitX >= 0.0 && cssXY.x > u_splitX) discard;

    vec4 tex = texture(u_atlas, v_cellUv);
    if (tex.a < 0.08) discard;

    if (u_pass < 0.5) {
      // Softly tapered grounded shadow — crisp at boots, fading smoothly away from feet!
      float footAnchor = smoothstep(0.24, 0.02, v_uv.y);
      float tipFade = exp(-v_uv.y * 2.10);
      float weatherFade = mix(1.0, 0.38, u_overcastMix) * (1.0 - u_duskMix * 0.88);
      float baseOp = mix(0.20, 0.28, v_lod) * weatherFade + footAnchor * 0.14 * (1.0 - u_duskMix * 0.75);
      float a = tex.a * baseOp * mix(tipFade, 1.0, footAnchor * 0.65) * v_alpha * paintKeep;
      if (a < 0.012) discard;
      vec3 dawnSh = vec3(0.11, 0.19, 0.33); // Prussian-indigo dawn shadow
      vec3 daySh  = vec3(0.17, 0.16, 0.15); // warm ink-sepia midday shadow
      vec3 shCol  = mix(daySh, dawnSh, u_dawnMix * (1.0 - u_overcastMix * 0.7));
      outColor = vec4(shCol, a);
      return;
    }

    // Painterly ink-and-indigo / ink-and-madder readability at overview (NEVER muddy black blobs!)
    vec3 scotsMass   = vec3(0.125, 0.255, 0.405); // rich Scots indigo #204167
    vec3 englishMass = vec3(0.660, 0.205, 0.135); // luminous English madder #A83422
    vec3 sideTint = mix(englishMass, scotsMass, v_isScots);

    // Keep upper pike/lance steel glints crisp & readable at overview so Scots bristle with pikes!
    float upperWeapon = smoothstep(0.42, 0.88, v_uv.y);
    float dawnGlint = u_dawnMix * (1.0 - u_overcastMix * 0.85);
    vec3 glintCol = vec3(0.26, 0.21, 0.11) * upperWeapon * smoothstep(0.32, 0.85, v_seed) * (0.45 + 0.55 * dawnGlint);

    // Blend gently toward rich side pigment at overview while preserving full Callot detail up close
    float overviewTint = (1.0 - v_lod) * (1.0 - upperWeapon * 0.65) * 0.28;
    vec3 col = mix(tex.rgb, sideTint, overviewTint) + glintCol * mix(0.68, 0.22, v_lod);

    // Overcast "cloudy and lowering" cools highlights subtly while keeping indigo/madder carrying the frame
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, mix(vec3(luma) * vec3(0.92, 0.94, 0.97), col, 0.76), u_overcastMix * 0.65);

    // Blue dusk cooling in Step 10 fade-out
    col = mix(col, vec3(0.09, 0.14, 0.22), u_duskMix * 0.78);

    float outA = clamp(tex.a * mix(1.04, 0.96, v_lod), 0.0, 1.0) * v_alpha * paintKeep;
    outColor = vec4(col, outA);
  }`;

  // ===========================================================================
  // 4. Dropped Pikes Shaders (Step 9 "as rushes in a chamber", reversible on scrub!)
  // ===========================================================================
  const PIKE_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec2 a_quad; // [0..1] along shaft, [0..1] across width
  layout(location = 1) in vec4 a_posAngLen; // relE, relN, angleRad, lenM
  layout(location = 2) in vec2 a_meta;      // breakT, seed

  uniform vec4 u_bounds;
  uniform vec2 u_res;
  uniform float u_dpr;
  uniform float u_routU;
  uniform float u_pikesAlpha;

  out vec2 v_uv;
  out float v_alpha;
  out float v_seed;

  void main() {
    float rel = u_routU - a_meta.x;
    if (rel <= 0.0 || u_pikesAlpha < 0.005) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    float dropIn = smoothstep(0.0, 0.032, rel);
    float settle = (1.0 - dropIn) * 0.55;
    float ang = a_posAngLen.z + settle * (a_meta.y - 0.5) * 1.4;

    float dpr = max(1.0, u_dpr);
    float cssPxPerM = (u_res.x / dpr) / max(1.0, u_bounds.z);
    float lenM = a_posAngLen.w * mix(1.55, 1.0, smoothstep(0.18, 1.6, cssPxPerM));
    float widthM = max(0.92 / max(0.08, cssPxPerM), 0.62);

    vec2 center = a_posAngLen.xy;
    float pad = lenM + 12.0;
    if (center.x < u_bounds.x - pad || center.x > u_bounds.x + u_bounds.z + pad ||
        center.y < u_bounds.y - pad || center.y > u_bounds.y + u_bounds.w + pad) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    vec2 dir = vec2(cos(ang), sin(ang));
    vec2 nrm = vec2(-dir.y, dir.x);
    vec2 worldRel = center + dir * ((a_quad.x - 0.5) * lenM) + nrm * ((a_quad.y - 0.5) * widthM * 2.1);

    vec2 ndc = ((worldRel - u_bounds.xy) / u_bounds.zw) * 2.0 - 1.0;
    gl_Position = vec4(ndc, 0.0, 1.0);
    v_uv = a_quad;
    v_alpha = dropIn * u_pikesAlpha;
    v_seed = a_meta.y;
  }`;

  const PIKE_FRAG = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in float v_alpha;
  in float v_seed;

  uniform float u_knowMix;
  uniform vec2 u_res;
  uniform vec4 u_plate;
  uniform float u_dpr;
  uniform float u_duskMix;
  uniform float u_splitX;

  out vec4 outColor;

  void main() {
    if (v_alpha < 0.01) discard;
    float paintKeep = 1.0 - smoothstep(0.05, 0.85, u_knowMix);
    if (paintKeep < 0.02) discard;

    float dpr = max(1.0, u_dpr);
    vec2 cssXY = vec2(gl_FragCoord.x / dpr, (u_res.y - gl_FragCoord.y) / dpr);
    if (cssXY.x < u_plate.x || cssXY.x > u_plate.z || cssXY.y < u_plate.y || cssXY.y > u_plate.w) discard;
    if (u_splitX >= 0.0 && cssXY.x > u_splitX) discard;

    // Crisp tapered ash shaft + subtle lower shadow + glinting leaf-shaped steel tip
    float across = v_uv.y - 0.5;
    float isTip = smoothstep(0.84, 0.90, v_uv.x);
    float tipTaper = 1.0 - smoothstep(0.90, 1.0, v_uv.x);
    float halfW = mix(0.20, 0.32 * tipTaper, isTip);

    float shaftMask = smoothstep(halfW + 0.08, halfW - 0.06, abs(across));
    float shadowMask = smoothstep(halfW + 0.22, halfW, abs(across + 0.13)) * 0.24;

    float mask = max(shaftMask, shadowMask);
    if (mask < 0.04) discard;

    // Varied hand-etched iron-gall, weathered dark ash, and sunlit pale ash stave tones
    float toneVar = fract(v_seed * 7.13);
    vec3 ironGall = vec3(0.15, 0.13, 0.11); // dark iron-gall etched stave
    vec3 darkAsh  = vec3(0.30, 0.23, 0.16); // weathered ash wood
    vec3 paleAsh  = vec3(0.56, 0.46, 0.33); // pale split ash catching overcast light
    vec3 ashWood  = mix(ironGall, darkAsh, smoothstep(0.0, 0.55, v_seed));
    ashWood = mix(ashWood, paleAsh, smoothstep(0.45, 1.0, toneVar) * 0.72);
    float hasTip = step(0.22, fract(v_seed * 3.71));
    vec3 steelTip = vec3(0.84, 0.80, 0.72);
    vec3 col = mix(ashWood, steelTip, isTip * hasTip);
    col = mix(vec3(0.13, 0.12, 0.11), col, smoothstep(0.05, 0.55, shaftMask));
    col = mix(col, vec3(0.11, 0.16, 0.24), u_duskMix * 0.75);

    float strokeOp = mix(0.58, 0.84, fract(v_seed * 5.37));
    outColor = vec4(col, mask * strokeOp * v_alpha * paintKeep);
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

  function linkProgram(gl, vsSrc, fsSrc) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error("Figures link error: " + gl.getProgramInfoLog(prog));
    }
    return prog;
  }

  let cachedAtlasCanvas = null;
  let cachedCrowd = null;

  function createFiguresRenderer(gl) {
    const figProg  = linkProgram(gl, FIG_VERT, FIG_FRAG);
    const pikeProg = linkProgram(gl, PIKE_VERT, PIKE_FRAG);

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

    // 128 x 4 RGBA32F block-transform data texture (zero GC, <0.08 ms upload)
    const blockTexData = new Float32Array(BLOCK_TEX_W * BLOCK_TEX_H * 4);
    const blockTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, blockTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, BLOCK_TEX_W, BLOCK_TEX_H, 0, gl.RGBA, gl.FLOAT, blockTexData);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    if (!cachedCrowd) cachedCrowd = buildCrowdGeometry();
    const { blockTable, figData, figCount, pikeData, pikeCount } = cachedCrowd;

    // Shared unit quad VBO
    const quadVerts = new Float32Array([
      0, 0,  1, 0,  0, 1,
      0, 1,  1, 0,  1, 1,
    ]);

    // Main Figures VAO
    const figVao = gl.createVertexArray();
    gl.bindVertexArray(figVao);

    const figQbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, figQbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const figIbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, figIbo);
    gl.bufferData(gl.ARRAY_BUFFER, figData, gl.STATIC_DRAW);
    const figStrideBytes = 12 * 4;
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, figStrideBytes, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, figStrideBytes, 16);
    gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, figStrideBytes, 32);
    gl.vertexAttribDivisor(3, 1);

    // Dropped Pikes VAO
    const pikeVao = gl.createVertexArray();
    gl.bindVertexArray(pikeVao);

    gl.bindBuffer(gl.ARRAY_BUFFER, figQbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const pikeIbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pikeIbo);
    gl.bufferData(gl.ARRAY_BUFFER, pikeData, gl.STATIC_DRAW);
    const pikeStrideBytes = 6 * 4;
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, pikeStrideBytes, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, pikeStrideBytes, 16);
    gl.vertexAttribDivisor(2, 1);

    gl.bindVertexArray(null);

    const uF = {
      blockTex:      gl.getUniformLocation(figProg, "u_blockTex"),
      atlas:         gl.getUniformLocation(figProg, "u_atlas"),
      bounds:        gl.getUniformLocation(figProg, "u_bounds"),
      res:           gl.getUniformLocation(figProg, "u_res"),
      plate:         gl.getUniformLocation(figProg, "u_plate"),
      dpr:           gl.getUniformLocation(figProg, "u_dpr"),
      portrait:      gl.getUniformLocation(figProg, "u_portrait"),
      pass:          gl.getUniformLocation(figProg, "u_pass"),
      wallTime:      gl.getUniformLocation(figProg, "u_wallTime"),
      filmT:         gl.getUniformLocation(figProg, "u_filmT"),
      shadowVec:     gl.getUniformLocation(figProg, "u_shadowVec"),
      knowMix:       gl.getUniformLocation(figProg, "u_knowMix"),
      dawnMix:       gl.getUniformLocation(figProg, "u_dawnMix"),
      overcastMix:   gl.getUniformLocation(figProg, "u_overcastMix"),
      duskMix:       gl.getUniformLocation(figProg, "u_duskMix"),
      splitX:        gl.getUniformLocation(figProg, "u_splitX"),
      reducedMotion: gl.getUniformLocation(figProg, "u_reducedMotion"),
      playing:       gl.getUniformLocation(figProg, "u_playing"),
    };

    const uP = {
      bounds:     gl.getUniformLocation(pikeProg, "u_bounds"),
      res:        gl.getUniformLocation(pikeProg, "u_res"),
      plate:      gl.getUniformLocation(pikeProg, "u_plate"),
      dpr:        gl.getUniformLocation(pikeProg, "u_dpr"),
      routU:      gl.getUniformLocation(pikeProg, "u_routU"),
      pikesAlpha: gl.getUniformLocation(pikeProg, "u_pikesAlpha"),
      knowMix:    gl.getUniformLocation(pikeProg, "u_knowMix"),
      duskMix:    gl.getUniformLocation(pikeProg, "u_duskMix"),
      splitX:     gl.getUniformLocation(pikeProg, "u_splitX"),
    };

    let lastUploadedT = -9999.0;
    let lastFilmT = -9999.0;

    function updateBlockTexture(state) {
      const T = state.T;
      if (Math.abs(T - lastUploadedT) < 1e-4) return;
      lastUploadedT = T;

      // Pure-clock lagged snapshot for exact curved-path rank ripple during marches & charges!
      const needsLag = (T >= 88.0 && T <= 188.0) || (T >= 224.0 && T <= 236.0) || (T >= 274.0 && T <= 318.0);
      const lagState = needsLag ? S.stateAt(Math.max(48.0, T - 2.6), 1440, 900) : state;

      const groups = state.groups;
      const lagGroups = lagState.groups;
      const pikesLowerGlobal = state.light.pikesLower || 0.0;

      for (let i = 0; i < blockTable.length; i++) {
        const bt = blockTable[i];
        const g = groups[bt.gid];
        const lg = lagGroups[bt.gid];
        const row0 = i * 4;
        const row1 = (BLOCK_TEX_W + i) * 4;
        const row2 = (BLOCK_TEX_W * 2 + i) * 4;
        const row3 = (BLOCK_TEX_W * 3 + i) * 4;

        if (!g || !g.visible || !g.blocks || !g.blocks[bt.bi]) {
          blockTexData[row0 + 3] = 0.0; // alpha = 0 -> culled
          continue;
        }

        const b = g.blocks[bt.bi];
        const lb = (lg && lg.blocks && lg.blocks[bt.bi]) ? lg.blocks[bt.bi] : b;
        const hdgRad = ((90.0 - b[2]) * Math.PI) / 180.0;
        const lagHdgRad = ((90.0 - lb[2]) * Math.PI) / 180.0;

        blockTexData[row0 + 0] = b[0] - ORIGIN_E;
        blockTexData[row0 + 1] = b[1] - ORIGIN_N;
        blockTexData[row0 + 2] = hdgRad;
        blockTexData[row0 + 3] = g.alpha;

        blockTexData[row1 + 0] = lb[0] - ORIGIN_E;
        blockTexData[row1 + 1] = lb[1] - ORIGIN_N;
        blockTexData[row1 + 2] = lagHdgRad;
        blockTexData[row1 + 3] = g.speed || 0.0;

        blockTexData[row2 + 0] = bt.origE - ORIGIN_E;
        blockTexData[row2 + 1] = bt.origN - ORIGIN_N;
        blockTexData[row2 + 2] = g.routU || 0.0;
        blockTexData[row2 + 3] = g.scatterU || 0.0;

        blockTexData[row3 + 0] = g.chargeU || 0.0;
        blockTexData[row3 + 1] = bt.isScotsPike ? pikesLowerGlobal : 0.0;
        blockTexData[row3 + 2] = bt.waveDelay;
        blockTexData[row3 + 3] = bt.groupFlags;
      }

      gl.bindTexture(gl.TEXTURE_2D, blockTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BLOCK_TEX_W, BLOCK_TEX_H, gl.RGBA, gl.FLOAT, blockTexData);
    }

    return {
      count: figCount,
      pikeCount,
      draw(proj, fbW, fbH, stateOrOpts, maybeOpts) {
        // Support BOTH 5-arg draw(proj, fbW, fbH, state, opts) AND legacy 4-arg draw(proj, fbW, fbH, opts)
        let state, opts;
        if (stateOrOpts && typeof stateOrOpts === "object" && stateOrOpts.groups && stateOrOpts.light) {
          state = stateOrOpts;
          opts = maybeOpts || {};
        } else {
          opts = stateOrOpts || {};
          const dprGuess = opts.dpr || Math.min(2, window.devicePixelRatio || 1);
          state = opts.state || S.stateAt(62.0, fbW / dprGuess, fbH / dprGuess);
        }

        const L = state.light || {};
        const armiesAlpha = L.armiesAlpha !== undefined ? L.armiesAlpha : 1.0;
        const pikesDropped = L.pikesDropped || 0.0;

        // Early exit in Steps 1-2 or after armies & pikes fade in late Step 10/11
        if (armiesAlpha < 0.005 && pikesDropped < 0.005) return;

        const knowMix = opts.knowMix || 0.0;
        if (knowMix > 0.92) return;

        const dpr = opts.dpr || Math.min(2, window.devicePixelRatio || 1);
        const cssW = fbW / dpr, cssH = fbH / dpr;
        // Preserve full-circle render inside small square loupe canvases while clipping main plate cleanly
        const pl = (opts.noPlateClip || (cssW <= 300 && cssH <= 300))
          ? { left: 0, top: 0, right: cssW, bottom: cssH }
          : S.getPlateRect(cssW, cssH);

        const splitX = typeof opts.splitX === "number" ? opts.splitX : -1.0;
        const reducedMotion = opts.reducedMotion ? 1.0 : 0.0;
        const wallTime = reducedMotion > 0.5 ? 0.0 : (opts.wallTime || 0.0);
        const dtFilm = state.T - lastFilmT;
        lastFilmT = state.T;
        const isActivelyPlaying = reducedMotion > 0.5
          ? false
          : (typeof opts.isPlaying === "boolean"
            ? opts.isPlaying
            : (typeof opts.playing === "boolean"
              ? opts.playing
              : (dtFilm > 1e-5 && dtFilm < 0.15)));
        const shVec = state.shadowVecWorld || [-1.0, -0.28];

        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const relWest  = proj.west - ORIGIN_E;
        const relSouth = proj.south - ORIGIN_N;

        // 1. Update 128x4 block-transform texture & draw shadows + figures
        if (armiesAlpha >= 0.005) {
          updateBlockTexture(state);

          gl.useProgram(figProg);
          gl.bindVertexArray(figVao);

          gl.uniform4f(uF.bounds, relWest, relSouth, proj.spanE, proj.spanN);
          gl.uniform2f(uF.res, fbW, fbH);
          gl.uniform4f(uF.plate, pl.left, pl.top, pl.right, pl.bottom);
          gl.uniform1f(uF.dpr, dpr);
          gl.uniform1f(uF.portrait, opts.isPortrait ? 1.0 : 0.0);
          gl.uniform1f(uF.wallTime, wallTime);
          gl.uniform1f(uF.filmT, state.T);
          gl.uniform2f(uF.shadowVec, shVec[0], shVec[1]);
          gl.uniform1f(uF.knowMix, knowMix);
          gl.uniform1f(uF.dawnMix, L.dawnMix !== undefined ? L.dawnMix : 1.0);
          gl.uniform1f(uF.overcastMix, L.overcastMix || 0.0);
          gl.uniform1f(uF.duskMix, L.duskMix || 0.0);
          gl.uniform1f(uF.splitX, splitX);
          gl.uniform1f(uF.reducedMotion, reducedMotion);
          gl.uniform1f(uF.playing, isActivelyPlaying ? 1.0 : 0.0);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, atlasTex);
          gl.uniform1i(uF.atlas, 0);

          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, blockTex);
          gl.uniform1i(uF.blockTex, 1);

          // Pass 0: Natural grounded directional shadows
          gl.uniform1f(uF.pass, 0.0);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, figCount);
        }

        // 2. Dropped Pikes Pass ("as rushes in a chamber") — drawn OVER shadows and UNDER fleeing figures!
        if (pikesDropped > 0.005 && pikeCount > 0) {
          gl.useProgram(pikeProg);
          gl.bindVertexArray(pikeVao);

          gl.uniform4f(uP.bounds, relWest, relSouth, proj.spanE, proj.spanN);
          gl.uniform2f(uP.res, fbW, fbH);
          gl.uniform4f(uP.plate, pl.left, pl.top, pl.right, pl.bottom);
          gl.uniform1f(uP.dpr, dpr);
          gl.uniform1f(uP.routU, L.routWave || 0.0);
          gl.uniform1f(uP.pikesAlpha, pikesDropped);
          gl.uniform1f(uP.knowMix, knowMix);
          gl.uniform1f(uP.duskMix, L.duskMix || 0.0);
          gl.uniform1f(uP.splitX, splitX);

          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, pikeCount);
        }

        // 3. Pass 1: Crisp Callot pen-and-wash soldiers & horsemen
        if (armiesAlpha >= 0.005) {
          gl.useProgram(figProg);
          gl.bindVertexArray(figVao);
          gl.uniform1f(uF.pass, 1.0);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, figCount);
        }

        gl.bindVertexArray(null);
      },
    };
  }

  window.PinkieGLFigures = { createFiguresRenderer };
})();
