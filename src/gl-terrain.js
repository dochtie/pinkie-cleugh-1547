// Master WebGL2 cold-pressed cotton rag paper, 2D Euclidean coastal SDF copperplate waterlining,
// wet-edge East Lothian watercolour landscape washes, crisp Howe Mire bog pools, sculpted dawn hillshade,
// and clean Renaissance copperplate plate margins at close-up zoom (Round 6).

(function () {
  const S = window.PinkieState;

  const VERT = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;

  uniform vec4 u_bounds;     // west, south, spanE, spanN
  uniform vec2 u_res;        // framebuffer pixels (w, h)
  uniform vec4 u_plate;      // CSS px plate rect: left, top, right, bottom
  uniform float u_knowMix;   // 0.0 = painted dawn, 1.0 = "How do we know?" bare paper
  uniform float u_contours;  // 0.0..1.0 optional contour toggle
  uniform float u_portrait;  // 1.0 on phone portrait
  uniform float u_dpr;       // devicePixelRatio for exact CSS-pixel copperplate margins
  uniform sampler2D u_coast;
  uniform sampler2D u_river;
  uniform sampler2D u_topo;  // R=height, G=ndotl, B=dawnShadow, A=slope
  uniform sampler2D u_seaSdf; // RG=16-bit Euclidean distance to coast (0..2600m)

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p = m * p * 2.04 + vec2(17.3, 9.1);
      a *= 0.5;
    }
    return v;
  }

  float coastN(float e) {
    float u = clamp((e - 330500.0) / 11000.0, 0.0, 1.0);
    vec4 c = texture(u_coast, vec2(u, 0.5));
    float norm = (c.r * 255.0 * 256.0 + c.g * 255.0) / 65535.0;
    return 672500.0 + norm * 4000.0;
  }

  float coastSdf(vec2 en) {
    vec2 uv = vec2((en.x - 330500.0) / 11000.0, (en.y - 663200.0) / 13400.0);
    vec4 s = texture(u_seaSdf, clamp(uv, 0.0, 1.0));
    return ((s.r * 255.0 * 256.0 + s.g * 255.0) / 65535.0) * 2600.0;
  }

  vec2 riverInfo(vec2 en) {
    vec2 uv = vec2((en.x - 330500.0) / 11000.0, (en.y - 663200.0) / 13400.0);
    vec4 r = texture(u_river, clamp(uv, 0.0, 1.0));
    float distM = ((r.r * 255.0 * 256.0 + r.g * 255.0) / 65535.0) * 650.0;
    return vec2(distM, r.b);
  }

  float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / (dot(ab, ab) + 1e-6), 0.0, 1.0);
    return length(p - (a + ab * t));
  }

  float exactElevation(vec2 en, float cn) {
    float inland = max(0.0, cn - en.y);
    float h = smoothstep(0.0, 2900.0, inland) * 22.0;

    float dRidge1 = segDist(en, vec2(337720.0, 670960.0), vec2(339420.0, 671480.0));
    float dRidge2 = segDist(en, vec2(335320.0, 669240.0), vec2(337760.0, 670980.0));
    float dSpurN  = segDist(en, vec2(337280.0, 671180.0), vec2(338340.0, 671860.0));
    float dSpurW  = segDist(en, vec2(336380.0, 670580.0), vec2(337180.0, 670820.0));
    float fasidePeak = 102.0 * exp(-(dRidge1 * dRidge1) / (880.0 * 880.0));
    float ridgeSpine = 78.0  * exp(-(dRidge2 * dRidge2) / (760.0 * 760.0));
    float spurs = 26.0 * exp(-(dSpurN * dSpurN) / (460.0 * 460.0))
                + 22.0 * exp(-(dSpurW * dSpurW) / (440.0 * 440.0));
    vec2 df = en - vec2(337780.0, 670960.0);
    float crown = 28.0 * exp(-(df.x * df.x) / (660.0 * 660.0) - (df.y * df.y) / (500.0 * 500.0));
    float c1 = segDist(en, vec2(336880.0, 671280.0), vec2(337540.0, 670960.0)) / 220.0;
    float c2 = segDist(en, vec2(335980.0, 670520.0), vec2(336680.0, 670280.0)) / 230.0;
    float cleughs = -5.5 * exp(-(c1 * c1)) - 6.0 * exp(-(c2 * c2));
    float mainEscarp = max(fasidePeak, ridgeSpine) + crown + spurs + cleughs;

    float dInv = segDist(en, vec2(334260.0, 671860.0), vec2(334720.0, 672200.0));
    float inveresk = 36.0 * exp(-(dInv * dInv) / (360.0 * 360.0));

    float dWest = segDist(en, vec2(331820.0, 671380.0), vec2(332420.0, 672580.0));
    float wbank = 28.0 * exp(-(dWest * dWest) / (780.0 * 780.0));

    vec2 dm = en - vec2(336040.0, 671440.0);
    float mireDip = -15.0 * exp(-(dm.x * dm.x) / (640.0 * 640.0) - (dm.y * dm.y) / (390.0 * 390.0));

    float dEskEst = abs(en.x - (334250.0 + (en.y - 672000.0) * 0.14));
    float eskValley = -12.0 * exp(-(dEskEst * dEskEst) / (260.0 * 260.0)) * smoothstep(669000.0, 672900.0, en.y);

    float micro = (fbm(en * 0.0016) - 0.5) * 8.5 * smoothstep(0.0, 380.0, inland);
    return max(0.0, h + mainEscarp + inveresk + wbank + mireDip + eskValley + micro);
  }

  vec4 topoSample(vec2 en) {
    vec2 uv = vec2((en.x - 330500.0) / 11000.0, (en.y - 663200.0) / 13400.0);
    return texture(u_topo, clamp(uv, 0.0, 1.0));
  }

  // Real granulating watercolour wash: pigment settles into paper tooth valleys & pools slightly darker at edges
  vec3 pigmentWash(vec3 base, vec3 pigment, float alpha, float tooth) {
    float gran = 0.76 + 0.48 * tooth;
    float a = clamp(alpha * gran, 0.0, 0.86);
    vec3 mulCol = base * mix(vec3(1.0), pigment / vec3(0.938, 0.904, 0.830), 0.92);
    vec3 glaze = mix(mulCol, pigment, 0.18);
    return mix(base, glaze, a);
  }

  void main() {
    vec2 px = gl_FragCoord.xy;
    float dpr = max(1.0, u_dpr);
    vec2 cssXY = vec2(px.x / dpr, (u_res.y - px.y) / dpr);

    // Pure isotropic 300gsm cold-pressed cotton rag paper (#EFE6D3) — ZERO directional/vertical banding!
    float toothFine  = vnoise(px * 0.54 + vec2(3.1, 7.2));
    float toothMed   = vnoise(px * 0.18 + vec2(14.2, 8.7));
    float toothCoarse= fbm(px * 0.042 + vec2(5.4, 11.3));
    float toothLrg   = fbm(px * 0.011 + vec2(1.7, 3.4));
    float tooth      = toothFine * 0.44 + toothMed * 0.34 + toothCoarse * 0.22;

    vec3 barePaper   = vec3(0.938, 0.904, 0.830)
                     + (tooth - 0.5) * 0.056
                     + (toothLrg - 0.5) * 0.018;

    // Outside the engraved copperplate plate rectangle -> pure crisp rag paper + subtle blind platemark deboss!
    float outL = u_plate.x - cssXY.x;
    float outT = u_plate.y - cssXY.y;
    float outR = cssXY.x - u_plate.z;
    float outB = cssXY.y - u_plate.w;
    float outDist = max(max(outL, outR), max(outT, outB));
    if (outDist > 0.0) {
      // Subtle 16th-century intaglio platemark bevel ~5px outside neatline (tactile, zero drop shadow!)
      float pmShade = smoothstep(7.5, 4.5, outDist) * smoothstep(1.5, 4.5, outDist);
      float litSide = step(0.0, max(outR, outB)) * 2.0 - 1.0;
      vec3 marginCol = barePaper + litSide * pmShade * 0.016;
      outColor = vec4(marginCol, 1.0);
      return;
    }

    vec2 en = vec2(u_bounds.x + v_uv.x * u_bounds.z, u_bounds.y + v_uv.y * u_bounds.w);
    float pxPerM = u_res.x / max(1.0, u_bounds.z);
    float closeZoom = smoothstep(0.45, 1.8, pxPerM);
    float cn = coastN(en.x);
    float seaDist = en.y - cn;
    float paintKeep = 1.0 - u_knowMix;

    // Dramatic 7 am low eastern golden light flooding across cool silver-indigo western dawn paper
    float eastSun = smoothstep(-0.04, 1.02, v_uv.x * 0.86 + v_uv.y * 0.14);
    vec3 paper = mix(
      barePaper * vec3(0.972, 0.980, 0.996),
      barePaper * vec3(1.044, 1.012, 0.942),
      eastSun * paintKeep
    );

    vec3 ink       = vec3(0.110, 0.098, 0.086); // #1C1916
    vec3 indigo    = vec3(0.122, 0.247, 0.388); // #1F3F63
    vec3 verdigris = vec3(0.365, 0.545, 0.530); // #5D8B87 sea verdigris
    vec3 ochre     = vec3(0.805, 0.648, 0.355); // #CDA55A Lothian field ochre
    vec3 sienna    = vec3(0.655, 0.475, 0.285); // #A77949 tilled earth
    vec3 umber     = vec3(0.390, 0.310, 0.220); // #634F38 damp turf
    vec3 sage      = vec3(0.510, 0.585, 0.415); // #82956A river meadow sage
    vec3 peat      = vec3(0.280, 0.350, 0.285); // #475949 Howe Mire peat

    vec3 col = paper;

    if (seaDist > 0.0) {
      // TRUE 2D EUCLIDEAN COASTAL SDF — bright reflective North Sea dawn water with crisp Hollar copperplate sea-engraving!
      float dCoast = coastSdf(en);
      float dWarp  = dCoast + (fbm(en * 0.0018) - 0.5) * 42.0;
      float shelf  = smoothstep(1450.0, 0.0, max(0.0, dWarp));
      float mouthOpen = exp(-pow((en.x - 334572.0) / 155.0, 2.0)) * smoothstep(320.0, 0.0, seaDist);
      float littoral = smoothstep(190.0, 0.0, max(0.0, dCoast)) * (1.0 - mouthOpen * 0.92);

      // Luminous verdigris watercolour wash that pools gently near shore & lets warm rag paper shine in open water
      float titleCalmZone = smoothstep(334800.0, 331800.0, en.x) * smoothstep(673550.0, 675000.0, en.y);
      float washAmt = mix(0.18 + shelf * 0.34, 0.14 + shelf * 0.26, titleCalmZone * (1.0 - u_portrait * 0.7));
      col = pigmentWash(col, verdigris, washAmt * paintKeep, tooth);
      col = pigmentWash(col, indigo, (0.025 + littoral * 0.13) * paintKeep, tooth);

      // Crisp dried watercolour rim offshore for tactile pigment honesty
      float seaRim = smoothstep(235.0, 155.0, dWarp) * smoothstep(85.0, 155.0, dWarp) * (1.0 - mouthOpen * 0.88);
      col = pigmentWash(col, mix(verdigris, indigo, 0.38), seaRim * 0.12 * paintKeep, tooth);

      // Sandy intertidal shallows & warm 7 am eastern sunrise sheen across the Firth
      float surf = smoothstep(40.0, 0.0, dCoast) * (0.50 + 0.50 * fbm(en * 0.007)) * (1.0 - mouthOpen * 0.96);
      col = mix(col, vec3(0.968, 0.944, 0.880), surf * 0.48 * paintKeep);
      float sunBand = smoothstep(50.0, 920.0, dCoast) * smoothstep(0.18, 0.98, v_uv.x) * paintKeep;
      float waveGlint = smoothstep(0.44, 0.78, fbm(vec2(en.x * 0.0022, en.y * 0.0090)));
      col = mix(col, vec3(0.996, 0.968, 0.880), sunBand * (0.30 + waveGlint * 0.26));

      // CRISP 16TH-CENTURY HOLLAR / BLAEU BROKEN HORIZONTAL COPPERPLATE SEA-LINES (legible hand-engraved texture!)
      float hNearSpace = mix(24.0, 10.0, smoothstep(0.16, 2.2, pxPerM));
      float hNearPhase = en.y / hNearSpace + (fbm(vec2(en.x * 0.0009, en.y * 0.0018)) - 0.5) * 0.36;
      float hNearFw = max(0.028, fwidth(hNearPhase));
      float hNearLine = 1.0 - smoothstep(hNearFw * 0.24, hNearFw * 1.08, abs(fract(hNearPhase) - 0.5));
      float nearDash = smoothstep(0.32, 0.48, vnoise(vec2(en.x * 0.0038 + floor(hNearPhase) * 3.7, floor(hNearPhase) * 2.1)));
      float nearShoreMask = smoothstep(560.0, 14.0, dCoast) * smoothstep(3.0, 22.0, dCoast) * (1.0 - mouthOpen * 0.85);

      float hFarSpace = mix(46.0, 18.0, smoothstep(0.16, 2.2, pxPerM));
      float hFarPhase = en.y / hFarSpace + sin(en.x * 0.0010) * 0.20 + (fbm(en * 0.0010) - 0.5) * 0.48;
      float hFarFw = max(0.026, fwidth(hFarPhase));
      float hFarLine = 1.0 - smoothstep(hFarFw * 0.26, hFarFw * 1.08, abs(fract(hFarPhase) - 0.5));
      float farDash = smoothstep(0.48, 0.66, vnoise(vec2(en.x * 0.0026 + floor(hFarPhase) * 2.3, floor(hFarPhase) * 4.9)));
      float farMask = smoothstep(120.0, 520.0, dCoast) * smoothstep(2200.0, 580.0, dCoast);

      float titleCalm = 1.0 - smoothstep(334750.0, 333300.0, en.x) * smoothstep(673460.0, 674000.0, en.y);
      float knowBayCalm = 1.0 - smoothstep(335650.0, 334850.0, en.x) * smoothstep(331100.0, 331600.0, en.x)
                              * smoothstep(673000.0, 673400.0, en.y) * u_knowMix;
      float waveInk = max(hNearLine * nearDash * nearShoreMask * 0.92, hFarLine * farDash * farMask * 0.56) * titleCalm * knowBayCalm;
      vec3 ripCol = mix(mix(indigo, ink, 0.46), ink, u_knowMix);
      col = mix(col, ripCol, waveInk * mix(0.40, 0.18, u_knowMix));
    } else {
      float h = exactElevation(en, cn);
      vec4 tp = topoSample(en);
      float ndotl  = tp.g;
      float shadow = tp.b;
      float slope  = tp.a;
      float dCoast = coastSdf(en);

      // 1. CLEAN LUMINOUS WILLIAM ROY HAND-TINTED TOPOGRAPHY (ZERO muddy Perlin fog clouds!)
      if (paintKeep > 0.01 && closeZoom < 0.85) {
        float ovKeep = (1.0 - smoothstep(0.18, 0.78, closeZoom)) * paintKeep;

        // Crisp sandy coastal links hugging the Firth shore
        float linksEdge = dCoast + (fbm(en * 0.0026) - 0.5) * 85.0;
        float links = smoothstep(260.0, 18.0, linksEdge);
        float linksRim = smoothstep(285.0, 220.0, linksEdge) * smoothstep(165.0, 220.0, linksEdge);
        col = pigmentWash(col, ochre, (links * 0.22 + linksRim * 0.11) * ovKeep, tooth);

        // Fresh translucent mineral-sage alluvial meadows strictly along the River Esk flood-plain
        vec2 rvLow = riverInfo(en);
        float eskD = rvLow.x + (fbm(en * 0.0030 + vec2(3.1, 7.4)) - 0.5) * 145.0;
        float valleyMeadow = smoothstep(520.0, 35.0, eskD) * smoothstep(30.0, 165.0, dCoast);
        float eskRim = smoothstep(555.0, 465.0, eskD) * smoothstep(385.0, 465.0, eskD) * smoothstep(30.0, 165.0, dCoast);
        col = pigmentWash(col, sage, (valleyMeadow * 0.34 + eskRim * 0.14) * ovKeep, tooth);

        // Subtle sunlit coastal-bench meadow east of Inveresk & warm golden barley terrace under the Scottish camp
        float campTerr = smoothstep(333150.0, 331850.0, en.x + (fbm(en * 0.0020) - 0.5) * 260.0)
                       * smoothstep(120.0, 320.0, dCoast) * smoothstep(670600.0, 671700.0, en.y);
        col = pigmentWash(col, ochre, campTerr * 0.14 * ovKeep, tooth);

        // Subtle mossy valley fold around Howe Mire (crisp ink reeds carry the bog!)
        vec2 dmApron = (en - vec2(335980.0, 671460.0)) / vec2(960.0, 420.0);
        float mireApron = smoothstep(1.08, 0.32, length(dmApron) + (fbm(en * 0.0032) - 0.5) * 0.38);
        col = pigmentWash(col, mix(sage, peat, 0.20), mireApron * 0.18 * ovKeep, tooth);
      }

      // 2. HOWE MIRE: RESTRAINED ENGRAVED FEN WASH (crisp drypoint ink reeds & water cuts carry the bog!)
      {
        vec2 c1 = (en - vec2(335800.0, 671450.0)) / vec2(355.0, 128.0);
        vec2 c2 = (en - vec2(336260.0, 671405.0)) / vec2(315.0, 118.0);
        vec2 c3 = (en - vec2(336000.0, 671525.0)) / vec2(265.0, 102.0);
        vec2 c4 = (en - vec2(335480.0, 671545.0)) / vec2(220.0, 82.0);
        float lob = (fbm(en * 0.0062 + vec2(5.1, 2.3)) - 0.5) * 0.78 + (fbm(en * 0.018) - 0.5) * 0.38;
        float mireD = min(min(length(c1), length(c2)), min(length(c3), length(c4))) + lob;
        float mireEdge = smoothstep(1.06, 0.90, mireD);
        float mireRim  = smoothstep(1.08, 0.96, mireD) * smoothstep(0.84, 0.96, mireD);
        if (mireEdge > 0.01 && paintKeep > 0.01) {
          col = pigmentWash(col, mix(sage, peat, 0.42), (mireEdge * 0.16 + mireRim * 0.11) * paintKeep, tooth);
          float poolN = fbm(en * 0.0145 + vec2(1.4, 8.2));
          float waterPool = smoothstep(0.525, 0.545, poolN) * smoothstep(0.88, 0.76, mireD);
          float poolRim   = smoothstep(0.505, 0.530, poolN) * smoothstep(0.565, 0.530, poolN) * smoothstep(0.90, 0.78, mireD);
          col = pigmentWash(col, peat, poolRim * 0.24 * paintKeep, tooth);
          col = mix(col, mix(barePaper, verdigris, 0.46), waterPool * 0.56 * paintKeep);
        }
      }

      // 3. DRAMATIC 7 AM RAKING EAST-DAWN CHIAROSCURO (glowing golden eastern flanks vs cool Prussian-indigo NW escarpments!)
      float macroKeep = (1.0 - smoothstep(0.20, 0.78, closeZoom)) * paintKeep;
      if (macroKeep > 0.01) {
        // Warm heather-ochre upland tone on Fa'side Hill & Carberry ridge
        float browBody = smoothstep(38.0, 114.0, h) * (0.46 + 0.54 * tooth);
        vec3 heather = vec3(0.610, 0.475, 0.345);
        if (browBody > 0.005) {
          col = pigmentWash(col, mix(sienna, heather, 0.52), browBody * 0.24 * macroKeep, tooth);
        }
        // Raking low-angle 7 am golden sunlight from ESE illuminating east-facing hill flanks & eastern slopes!
        float reliefMask = smoothstep(16.0, 70.0, h) * 0.70 + smoothstep(0.10, 0.40, slope) * 0.35;
        float eastLit = smoothstep(0.46, 0.92, ndotl) * clamp(reliefMask, 0.0, 1.0) * (1.0 - shadow * 0.88);
        col = mix(col, vec3(0.996, 0.946, 0.818), eastLit * 0.38 * macroKeep);
        col = pigmentWash(col, ochre, eastLit * 0.16 * macroKeep, tooth);

        // Sculpted cool Prussian-indigo & raw-umber dawn shadows sweeping off NW escarpment & ridge spurs!
        float spurMod = 0.64 + 0.36 * (
          0.50 * sin((en.x - 336200.0) * 0.0046 + (en.y - 670600.0) * 0.0031) +
          0.50 * cos((en.x - 337500.0) * 0.0080 - (en.y - 671100.0) * 0.0056)
        );
        float nwSlopeMask = smoothstep(0.06, 0.34, slope) * smoothstep(16.0, 52.0, h);
        float westShadow = smoothstep(0.66, 0.10, ndotl) * nwSlopeMask * (0.62 + 0.38 * spurMod);
        float castOcc    = shadow * smoothstep(10.0, 44.0, h) * 0.34;
        float hillShade  = clamp(westShadow * 0.92 + castOcc, 0.0, 0.66);
        if (hillShade > 0.005) {
          col = pigmentWash(col, mix(umber, indigo, 0.56), hillShade * 0.50 * macroKeep, tooth);
        }

        // Subtle sweeping 7 am morning sunlight warmth grading from right (+E sunrise) to cool slate-shadow west
        float dawnSweep = smoothstep(0.05, 0.98, v_uv.x);
        col = mix(col, vec3(0.992, 0.962, 0.884), dawnSweep * 0.12 * macroKeep);
        col = mix(col, vec3(0.878, 0.886, 0.876), (1.0 - dawnSweep) * 0.07 * macroKeep);
      }

      // 4. OPTIONAL ENGRAVED CONTOURS
      if (u_contours > 0.05) {
        float slopeGate = smoothstep(0.14, 0.28, slope) * smoothstep(26.0, 44.0, h);
        if (slopeGate > 0.01) {
          float cPhase = h / 14.0;
          float cfw = max(0.018, fwidth(cPhase));
          float cLine = 1.0 - smoothstep(cfw * 0.40, cfw * 1.15, abs(fract(cPhase) - 0.5));
          float cBrk = smoothstep(0.14, 0.22, vnoise(en * 0.0045));
          col = mix(col, ink, cLine * cBrk * u_contours * 0.44 * slopeGate);
        }
      }

      // 5. AT CLOSE-UP ZOOM (300 m): PURE LUMINOUS LAID COTTON RAG PAPER + SUBTLE MINERAL DAWN WASHES
      //    Strict geographic truth: dry golden heather rise SE toward Fa'side Hill; cool pasture SW toward Howe Mire!
      if (closeZoom > 0.04 && paintKeep > 0.04) {
        float laidLines  = sin(px.y * 0.86 + sin(px.x * 0.03) * 0.6) * 0.5 + 0.5;
        float chainLines = exp(-pow(sin(px.x * 0.022), 2.0) * 60.0);
        float toothMicro = vnoise(px * 0.72 + vec2(2.1, 5.7));
        float toothMid   = vnoise(px * 0.22 + vec2(11.3, 4.2));
        float toothCU    = clamp(toothMicro * 0.48 + toothMid * 0.30 + laidLines * 0.12 + tooth * 0.10, 0.0, 1.0);
        float wMacro     = fbm(en * 0.008 + vec2(2.7, 6.4));
        float wMed       = fbm(en * 0.024 + vec2(8.2, 1.9));
        float wFine      = fbm(en * 0.090 + vec2(1.4, 5.2));
        float soilSpeck  = vnoise(en * 0.82 + vec2(5.1, 2.8));

        vec3 cuPaper = barePaper * vec3(1.010, 1.004, 0.988) + (toothCU - 0.5) * 0.078 - chainLines * 0.014;

        float isScotsArea = smoothstep(334000.0, 333000.0, en.x);
        float campTerrace = smoothstep(332465.0, 332355.0, en.x + (wMacro - 0.5) * 26.0);
        float swMireDir = (1.0 - isScotsArea) * smoothstep(337640.0, 337420.0, en.x + (en.y - 673120.0) * 0.85 + (wMed - 0.5) * 26.0);
        float seDryRise = (1.0 - isScotsArea) * smoothstep(337580.0, 337790.0, en.x + (673220.0 - en.y) * 0.65 + (wMed - 0.5) * 26.0);

        // Whisper-light sunlit mineral glaze (warm cotton paper stays luminous and crisp — ZERO green mist blotches!)
        float ochreWash = mix(
          0.10 + wMacro * 0.08 + seDryRise * 0.12,
          mix(0.08 + wMacro * 0.07, 0.17 + wMacro * 0.08, campTerrace),
          isScotsArea
        );
        float sageWash = mix(
          0.07 + wMed * 0.07 + swMireDir * 0.12,
          mix(0.11 + wMed * 0.08, 0.05 + wMed * 0.05, campTerrace),
          isScotsArea
        );
        float umberWash = smoothstep(0.56, 0.86, wFine) * 0.06 + seDryRise * 0.04;

        vec3 cuCol = pigmentWash(cuPaper, ochre, clamp(ochreWash, 0.0, 0.28) * paintKeep, toothCU);
        cuCol = pigmentWash(cuCol, sage, clamp(sageWash, 0.0, 0.24) * paintKeep, toothCU);
        cuCol = pigmentWash(cuCol, umber, clamp(umberWash, 0.0, 0.15) * paintKeep, toothCU);

        float fineGrit = smoothstep(0.64, 0.92, soilSpeck) * (0.40 + 0.60 * wFine);
        cuCol = mix(cuCol, ink, fineGrit * 0.055 * paintKeep);

        // Crisp 7 am eastern sunrise light raking gently from right to left across the close-up pasture
        float rakingGold = smoothstep(0.08, 0.96, v_uv.x);
        cuCol = mix(cuCol, vec3(0.996, 0.970, 0.896), rakingGold * 0.14 * paintKeep);

        col = mix(col, cuCol, closeZoom);
      }

      // 6. River Esk water channel — translucent granulated verdigris wash seamlessly merging into the Firth estuary!
      vec2 rv = riverInfo(en);
      float bankWob = (fbm(en * 0.0095) - 0.5) * 10.0;
      float bridgePinch = exp(-pow(length(en - vec2(333994.0, 672471.0)) / 135.0, 2.0));
      float shoalWiden  = exp(-pow(length(en - vec2(334250.0, 672100.0)) / 240.0, 2.0));
      float halfW = mix(9.5, 28.0, smoothstep(0.05, 0.88, rv.y)) + bankWob - bridgePinch * 9.0 + shoalWiden * 9.0;
      halfW += pow(smoothstep(0.74, 1.0, rv.y), 2.0) * 46.0;
      if (rv.x < halfW) {
        float mouthBlend = smoothstep(-320.0, 0.0, seaDist);
        float shoal = smoothstep(0.62, 0.76, fbm(en * 0.017 + vec2(4.0, 1.0))) * smoothstep(0.18, 0.84, rv.y) * (1.0 - mouthBlend);
        // Exact match to seaDist=0 coastal Firth verdigris+indigo so ZERO color seam appears at the Esk mouth!
        vec3 firthExact = pigmentWash(paper, verdigris, 0.52 * paintKeep, tooth);
        firthExact = pigmentWash(firthExact, indigo, 0.038 * paintKeep, tooth);
        vec3 rivCol = pigmentWash(paper, verdigris, (0.44 + 0.10 * tooth) * paintKeep + 0.05 * u_knowMix, tooth);
        rivCol = pigmentWash(rivCol, indigo, 0.045 * paintKeep, tooth);
        rivCol = mix(rivCol, firthExact, mouthBlend * paintKeep);
        col = mix(rivCol, mix(barePaper, ochre, 0.20), shoal * 0.48);
      }

      // 7. Delicate translucent dawn river mist ribbons drifting gently off the Esk gorge
      if (paintKeep > 0.01 && closeZoom < 0.5) {
        float eskMist = exp(-(rv.x * rv.x) / (260.0 * 260.0)) * smoothstep(90.0, 400.0, dCoast);
        float ribbon = smoothstep(0.48, 0.80, fbm(vec2(en.x * 0.0014 - 0.3, en.y * 0.0036))) * eskMist * (1.0 - closeZoom * 2.0);
        col = mix(col, vec3(0.980, 0.968, 0.935), clamp(ribbon * 0.42 * paintKeep, 0.0, 0.42));
      }
    }

    outColor = vec4(col, 1.0);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error("Terrain shader error: " + gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  let cachedCoastPixels = null;
  let cachedSeaSdfPixels = null;
  let cachedRiverPixels = null;
  let cachedTopoPixels = null;

  function buildCoastTexture(gl) {
    const W = 512;
    if (!cachedCoastPixels) {
      const arr = new Uint8Array(W * 4);
      for (let i = 0; i < W; i++) {
        const e = 330500 + (i / (W - 1)) * 11000;
        const cn = S.coastNorthAt(e);
        const norm = Math.max(0, Math.min(1, (cn - 672500) / 4000));
        const v16 = Math.round(norm * 65535);
        arr[i * 4 + 0] = (v16 >> 8) & 255;
        arr[i * 4 + 1] = v16 & 255;
        arr[i * 4 + 2] = 0;
        arr[i * 4 + 3] = 255;
      }
      cachedCoastPixels = arr;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, cachedCoastPixels);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  // Bake TRUE 2D Euclidean Distance Field to the smoothed Firth coastline (ZERO vertical pinch creases!)
  function buildSeaSdfTexture(gl) {
    const N = 256;
    if (!cachedSeaSdfPixels) {
      const arr = new Uint8Array(N * N * 4);
      const E0 = 330500, E1 = 341500, N0 = 663200, N1 = 676600;
      // Gently smooth coastline sample vertices (64 evenly spaced points) for silky copperplate waterlining!
      const cPts = [];
      for (let i = 0; i <= 72; i++) {
        const e = 330200 + (i / 72) * 11600;
        const n = (S.coastNorthAt(e - 180) * 0.25 + S.coastNorthAt(e) * 0.50 + S.coastNorthAt(e + 180) * 0.25);
        cPts.push([e, n]);
      }
      for (let y = 0; y < N; y++) {
        const n = N0 + (y / (N - 1)) * (N1 - N0);
        for (let x = 0; x < N; x++) {
          const e = E0 + (x / (N - 1)) * (E1 - E0);
          let minD2 = 1e12;
          for (let i = 0; i < cPts.length - 1; i++) {
            const ax = cPts[i][0], ay = cPts[i][1];
            const bx = cPts[i + 1][0], by = cPts[i + 1][1];
            const dx = bx - ax, dy = by - ay;
            const l2 = dx * dx + dy * dy + 1e-6;
            const t = Math.max(0, Math.min(1, ((e - ax) * dx + (n - ay) * dy) / l2));
            const px = ax + t * dx, py = ay + t * dy;
            const d2 = (e - px) * (e - px) + (n - py) * (n - py);
            if (d2 < minD2) minD2 = d2;
          }
          const dist = Math.sqrt(minD2);
          const d16 = Math.round(Math.min(1, dist / 2600) * 65535);
          const idx = (y * N + x) * 4;
          arr[idx + 0] = (d16 >> 8) & 255;
          arr[idx + 1] = d16 & 255;
          arr[idx + 2] = 0;
          arr[idx + 3] = 255;
        }
      }
      cachedSeaSdfPixels = arr;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, cachedSeaSdfPixels);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  function buildRiverTexture(gl) {
    const N = 256;
    if (!cachedRiverPixels) {
      const arr = new Uint8Array(N * N * 4);
      const E0 = 330500, E1 = 341500, N0 = 663200, N1 = 676600;
      const pts = S.ESK_SMOOTH;
      for (let y = 0; y < N; y++) {
        const n = N0 + (y / (N - 1)) * (N1 - N0);
        for (let x = 0; x < N; x++) {
          const e = E0 + (x / (N - 1)) * (E1 - E0);
          let minD2 = 1e12, bestT = 0;
          for (let i = 0; i < pts.length - 1; i++) {
            const ax = pts[i][0], ay = pts[i][1];
            const bx = pts[i + 1][0], by = pts[i + 1][1];
            const dx = bx - ax, dy = by - ay;
            const l2 = dx * dx + dy * dy + 1e-6;
            const t = Math.max(0, Math.min(1, ((e - ax) * dx + (n - ay) * dy) / l2));
            const px = ax + t * dx, py = ay + t * dy;
            const d2 = (e - px) * (e - px) + (n - py) * (n - py);
            if (d2 < minD2) { minD2 = d2; bestT = (i + t) / (pts.length - 1); }
          }
          const dist = Math.sqrt(minD2);
          const d16 = Math.round(Math.min(1, dist / 650) * 65535);
          const idx = (y * N + x) * 4;
          arr[idx + 0] = (d16 >> 8) & 255;
          arr[idx + 1] = d16 & 255;
          arr[idx + 2] = Math.round(bestT * 255);
          arr[idx + 3] = 255;
        }
      }
      cachedRiverPixels = arr;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, cachedRiverPixels);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  function buildTopoTexture(gl) {
    const N = 256;
    if (!cachedTopoPixels) {
      const E0 = 330500, E1 = 341500, N0 = 663200, N1 = 676600;
      const H = new Float32Array(N * N);
      for (let y = 0; y < N; y++) {
        const n = N0 + (y / (N - 1)) * (N1 - N0);
        for (let x = 0; x < N; x++) {
          const e = E0 + (x / (N - 1)) * (E1 - E0);
          H[y * N + x] = S.elevationAt(e, n);
        }
      }
      function sampleH(e, n) {
        const fx = ((e - E0) / (E1 - E0)) * (N - 1);
        const fy = ((n - N0) / (N1 - N0)) * (N - 1);
        const x0 = Math.max(0, Math.min(N - 2, Math.floor(fx)));
        const y0 = Math.max(0, Math.min(N - 2, Math.floor(fy)));
        const tx = fx - x0, ty = fy - y0;
        const a = H[y0 * N + x0], b = H[y0 * N + x0 + 1];
        const c = H[(y0 + 1) * N + x0], d = H[(y0 + 1) * N + x0 + 1];
        return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
      }

      const arr = new Uint8Array(N * N * 4);
      const sunE = 0.955, sunN = 0.275, sunZ = 0.195;
      const sunSlope = 0.145;
      for (let y = 0; y < N; y++) {
        const n = N0 + (y / (N - 1)) * (N1 - N0);
        for (let x = 0; x < N; x++) {
          const e = E0 + (x / (N - 1)) * (E1 - E0);
          const h0 = H[y * N + x];
          const hx = (sampleH(e + 45, n) - sampleH(e - 45, n)) / 90;
          const hy = (sampleH(e, n + 45) - sampleH(e, n - 45)) / 90;
          const slope = Math.hypot(hx, hy);
          const invN = 1 / Math.hypot(-hx, -hy, 0.115);
          const ndotl = Math.max(0, Math.min(1, ((-hx) * sunE + (-hy) * sunN + 0.115 * sunZ) * invN));

          let occ = 0;
          for (let s = 1; s <= 14; s++) {
            const d = s * 125;
            const sh = sampleH(e + sunE * d, n + sunN * d);
            const diff = (sh - h0) - d * sunSlope;
            const k = Math.max(0, Math.min(1, (diff + 1.5) / 18.0));
            if (k > occ) occ = k;
          }
          const idx = (y * N + x) * 4;
          arr[idx + 0] = Math.round(Math.max(0, Math.min(1, h0 / 150)) * 255);
          arr[idx + 1] = Math.round(ndotl * 255);
          arr[idx + 2] = Math.round(occ * 255);
          arr[idx + 3] = Math.round(Math.max(0, Math.min(1, slope / 0.12)) * 255);
        }
      }
      cachedTopoPixels = arr;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, cachedTopoPixels);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  function createTerrainRenderer(gl) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error("Terrain link error: " + gl.getProgramInfoLog(prog));
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const coastTex  = buildCoastTexture(gl);
    const riverTex  = buildRiverTexture(gl);
    const topoTex   = buildTopoTexture(gl);
    const seaSdfTex = buildSeaSdfTexture(gl);

    const u = {
      bounds: gl.getUniformLocation(prog, "u_bounds"),
      res: gl.getUniformLocation(prog, "u_res"),
      plate: gl.getUniformLocation(prog, "u_plate"),
      knowMix: gl.getUniformLocation(prog, "u_knowMix"),
      contours: gl.getUniformLocation(prog, "u_contours"),
      portrait: gl.getUniformLocation(prog, "u_portrait"),
      dpr: gl.getUniformLocation(prog, "u_dpr"),
      coast: gl.getUniformLocation(prog, "u_coast"),
      river: gl.getUniformLocation(prog, "u_river"),
      topo: gl.getUniformLocation(prog, "u_topo"),
      seaSdf: gl.getUniformLocation(prog, "u_seaSdf"),
    };

    return {
      draw(proj, fbW, fbH, opts) {
        const dpr = opts.dpr || Math.min(2, window.devicePixelRatio || 1);
        const cssW = fbW / dpr, cssH = fbH / dpr;
        const pl = S.getPlateRect(cssW, cssH);
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniform4f(u.bounds, proj.west, proj.south, proj.spanE, proj.spanN);
        gl.uniform2f(u.res, fbW, fbH);
        gl.uniform4f(u.plate, pl.left, pl.top, pl.right, pl.bottom);
        gl.uniform1f(u.knowMix, opts.knowMix || 0);
        gl.uniform1f(u.contours, opts.showContours ? 1.0 : 0.0);
        gl.uniform1f(u.portrait, opts.isPortrait ? 1.0 : 0.0);
        gl.uniform1f(u.dpr, dpr);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, coastTex);
        gl.uniform1i(u.coast, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, riverTex);
        gl.uniform1i(u.river, 1);

        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, topoTex);
        gl.uniform1i(u.topo, 2);

        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, seaSdfTex);
        gl.uniform1i(u.seaSdf, 3);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.bindVertexArray(null);
      },
    };
  }

  window.PinkieGLTerrain = { createTerrainRenderer };
})();
