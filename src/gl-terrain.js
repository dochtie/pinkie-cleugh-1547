// Master WebGL2 cold-pressed cotton rag paper, 2D Euclidean coastal SDF living copperplate waterlining,
// wet-edge East Lothian watercolour landscape & slope-following field washes, crisp Howe Mire bog pools,
// dynamic sun-vector hillshade + cast shadows, full 11-step time-of-day lighting script (bleed, dawn,
// drifting clouds, lowering overcast, battle smoke shadow, Black Saturday dusk, clear Today + splitX),
// and clean Renaissance copperplate plate margins at every zoom.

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

  uniform vec4 u_bounds;       // west, south, spanE, spanN
  uniform vec2 u_res;          // framebuffer pixels (w, h)
  uniform vec4 u_plate;        // CSS px plate rect: left, top, right, bottom
  uniform float u_knowMix;     // 0.0 = painted scene, 1.0 = "How do we know?" bare paper
  uniform float u_contours;    // 0.0..1.0 optional contour toggle
  uniform float u_portrait;    // 1.0 on phone portrait
  uniform float u_dpr;         // devicePixelRatio for exact CSS-pixel copperplate margins
  uniform vec3 u_sunDir;       // normalized sun vector (E, N, Z); dawn default (0.955, 0.275, 0.195)
  uniform float u_time;        // wall seconds for gentle living engraved sea waves
  uniform float u_filmT;       // film clock T (state.T) for deterministic clouds, under-smoke & mist
  uniform float u_dawnMix;     // 6-7 am warm low golden light + cool Prussian shadows + Esk mist
  uniform float u_cloudCover;  // 8-10 am drifting soft ink-wash cloud shadows across East Lothian
  uniform float u_overcastMix; // 11.30 am "cloudy and lowering" desaturated moody grey-parchment
  uniform float u_smokeLevel;  // 12.30 pm heavy atmospheric under-smoke ground darkening
  uniform float u_duskMix;     // Step 10 Black Saturday deep indigo-slate twilight
  uniform float u_todayMix;    // Step 11 clear modern daylight on crisp warm-ivory paper
  uniform float u_pigmentBleed;// Step 1 watercolour bleed-in (0 = pure rag paper, 1 = full wash)
  uniform float u_splitX;      // Step 11 1547/Today CSS X divider (< 0 disabled)
  uniform sampler2D u_coast;
  uniform sampler2D u_river;
  uniform sampler2D u_topo;    // R=height, G=dawnNdotL, B=dawnShadow, A=slope
  uniform sampler2D u_seaSdf;  // RG=16-bit Euclidean distance to coast (0..2600m)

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

  // Smooth noise-free macro elevation for exact float32 dynamic hillshade gradients (zero 8-bit banding)
  float baseElevation(vec2 en, float cn) {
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

    return h + mainEscarp + inveresk + wbank + mireDip + eskValley;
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

    // Resolve effective lighting parameters (handling Step 11 interactive 1547 / Today splitX cleanly)
    float effDawn     = clamp(u_dawnMix, 0.0, 1.0);
    float effCloud    = clamp(u_cloudCover, 0.0, 1.0);
    float effOvercast = clamp(u_overcastMix, 0.0, 1.0);
    float effSmoke    = clamp(u_smokeLevel, 0.0, 1.0);
    float effDusk     = clamp(u_duskMix, 0.0, 1.0);
    float effToday    = clamp(u_todayMix, 0.0, 1.0);
    float effBleed    = clamp(u_pigmentBleed, 0.0, 1.0);
    vec3 sunDir       = length(u_sunDir) > 0.001 ? normalize(u_sunDir) : normalize(vec3(0.955, 0.275, 0.195));

    if (u_splitX >= 0.0) {
      float rightSide = smoothstep(u_splitX - 0.75, u_splitX + 0.75, cssXY.x);
      effToday    = rightSide;
      effDusk     = mix(effDusk, 0.0, rightSide);
      effSmoke    = mix(effSmoke, 0.0, rightSide);
      effOvercast = mix(effOvercast, 0.0, rightSide);
      effCloud    = mix(effCloud, 0.0, rightSide);
      effDawn     = mix(effDawn, 0.0, rightSide);
      effBleed    = mix(effBleed, 1.0, rightSide);
      sunDir      = normalize(mix(sunDir, normalize(vec3(0.32, -0.55, 0.77)), rightSide));
    }

    float knowMix  = clamp(u_knowMix, 0.0, 1.0);
    float notKnow  = 1.0 - knowMix;
    float duskAmt  = effDusk * notKnow;
    float todayAmt = effToday * notKnow;

    // Pure isotropic 300gsm cold-pressed cotton rag paper (#EDE4D0) — ZERO directional/vertical banding!
    float toothFine  = vnoise(px * 0.54 + vec2(3.1, 7.2));
    float toothMed   = vnoise(px * 0.18 + vec2(14.2, 8.7));
    float toothCoarse= fbm(px * 0.042 + vec2(5.4, 11.3));
    float toothLrg   = fbm(px * 0.011 + vec2(1.7, 3.4));
    float tooth      = toothFine * 0.44 + toothMed * 0.34 + toothCoarse * 0.22;

    vec3 barePaper   = vec3(0.929, 0.894, 0.816) // #EDE4D0 cold-pressed cotton rag
                     + (tooth - 0.5) * 0.056
                     + (toothLrg - 0.5) * 0.018;

    // Outside the engraved copperplate plate rectangle -> pure crisp rag paper (softly darkened to deep vellum-slate at dusk)
    float outL = u_plate.x - cssXY.x;
    float outT = u_plate.y - cssXY.y;
    float outR = cssXY.x - u_plate.z;
    float outB = cssXY.y - u_plate.w;
    float outDist = max(max(outL, outR), max(outT, outB));
    if (outDist > 0.0) {
      float pmShade = smoothstep(7.5, 4.5, outDist) * smoothstep(1.5, 4.5, outDist);
      float litSide = step(0.0, max(outR, outB)) * 2.0 - 1.0;
      vec3 marginToday = mix(barePaper, vec3(0.954, 0.935, 0.892) + (tooth - 0.5) * 0.044, todayAmt * 0.60);
      vec3 marginDay   = marginToday + litSide * pmShade * 0.016;
      // Deep vellum-slate dusk margin (#161F2D) so there is zero jarring white frame around Black Saturday night
      vec3 marginDusk  = vec3(0.086, 0.122, 0.176)
                       + (tooth - 0.5) * 0.024
                       + (toothLrg - 0.5) * 0.008
                       + litSide * pmShade * 0.012;
      float marginDuskCurve = smoothstep(0.25, 0.75, duskAmt);
      vec3 marginCol   = mix(marginDay, marginDusk, marginDuskCurve);
      outColor = vec4(marginCol, 1.0);
      return;
    }

    vec2 en = vec2(u_bounds.x + v_uv.x * u_bounds.z, u_bounds.y + v_uv.y * u_bounds.w);
    float pxPerM = u_res.x / max(1.0, u_bounds.z);
    float closeZoom = smoothstep(0.45, 1.8, pxPerM);
    float cn = coastN(en.x);
    float seaDist = en.y - cn;
    float dCoast = coastSdf(en);
    vec2 rv = riverInfo(en);

    // Step 1 organic watercolour bleed-in: pigment soaks outward from coastline & River Esk into dry cotton rag
    float localBleed = 1.0;
    float bleedRim = 0.0;
    if (effBleed <= 0.001) {
      localBleed = 0.0;
    } else if (effBleed < 0.999) {
      float anchorDist = (seaDist > 0.0)
        ? clamp(dCoast / 2350.0, 0.0, 1.0)
        : clamp(min(dCoast / 2600.0, rv.x / 1850.0), 0.0, 1.0);
      float bleedNoise = (fbm(en * 0.00145 + vec2(4.2, 1.9)) - 0.5) * 0.34
                       + (toothCoarse - 0.5) * 0.12
                       + (tooth - 0.5) * 0.06;
      float front = clamp(anchorDist + bleedNoise, 0.0, 1.0);
      float thresh = effBleed * 1.28 - 0.12;
      localBleed = smoothstep(front - 0.15, front + 0.07, thresh) * smoothstep(0.0, 0.05, effBleed);
      localBleed = mix(localBleed, 1.0, smoothstep(0.92, 1.0, effBleed));
      bleedRim = localBleed * (1.0 - localBleed) * 4.0 * smoothstep(0.02, 0.15, effBleed) * smoothstep(0.98, 0.85, effBleed);
    }

    float paintKeep = notKnow * localBleed;
    duskAmt *= localBleed;
    // Allow knowMix to retain clean bare-paper ink structure even if pigmentBleed is 0
    float inkStructureKeep = max(localBleed, knowMix);

    // Sun horizontal direction for directional sky/sheet warmth & water shimmer
    float sunHorizLen = length(sunDir.xy);
    vec2 sunXY = sunHorizLen > 0.01 ? (sunDir.xy / sunHorizLen) : vec2(0.96, 0.28);
    float sunSweep = smoothstep(-0.58, 0.62, dot(v_uv - 0.5, sunXY));

    // Base paper tone adapts smoothly across dawn, midday, lowering overcast, and clear Today
    vec3 todayPaper = vec3(0.955, 0.936, 0.892) + (tooth - 0.5) * 0.044 + (toothLrg - 0.5) * 0.012;
    vec3 dayBasePaper = mix(barePaper, todayPaper, todayAmt * localBleed);

    // Dawn low eastern golden light flooding across cool silver-indigo western dawn paper
    float dawnWarmFactor = effDawn * (1.0 - effOvercast * 0.80) * (1.0 - effToday) * (1.0 - effDusk * 0.85);
    vec3 dawnPaper = mix(
      dayBasePaper * vec3(0.968, 0.978, 0.996),
      dayBasePaper * vec3(1.046, 1.012, 0.938),
      sunSweep
    );
    // Mid-morning / clear daylight gentle sun bias (subtler than dawn)
    float midSunFactor = (1.0 - effDawn) * (1.0 - effOvercast * 0.85) * (1.0 - effDusk) * (1.0 - effToday * 0.65);
    vec3 midPaper = mix(
      dayBasePaper * vec3(0.988, 0.992, 0.998),
      dayBasePaper * vec3(1.018, 1.008, 0.982),
      sunSweep
    );
    vec3 paper = dayBasePaper;
    paper = mix(paper, midPaper, midSunFactor * paintKeep);
    paper = mix(paper, dawnPaper, dawnWarmFactor * paintKeep);

    // Drifting slow ink-wash cloud shadows across East Lothian world coordinates (Steps 4-8, 100% deterministic from u_filmT)
    float cloudShadow = 0.0;
    if (effCloud > 0.005 && paintKeep > 0.01) {
      vec2 cloudWind = vec2(u_filmT * 24.0, u_filmT * 8.5);
      float c1 = fbm((en - cloudWind) * 0.00038 + vec2(2.3, 6.1));
      float c2 = fbm((en - cloudWind * 1.25) * 0.00084 + vec2(11.7, 3.4));
      float cloudField = c1 * 0.72 + c2 * 0.28;
      cloudShadow = smoothstep(0.57 - effCloud * 0.22, 0.75 - effCloud * 0.14, cloudField) * effCloud * (1.0 - effDusk * 0.85);
    }

    // Subtle under-smoke cast shadow on the ground over Howe Mire & battlefield (Step 8-9, 100% deterministic from u_filmT)
    float smokeGround = 0.0;
    if (effSmoke > 0.005 && paintKeep > 0.01) {
      vec2 smDelta = (en - vec2(335950.0, 671720.0)) / vec2(2250.0, 1280.0);
      float smWarp = (fbm(en * 0.00072 + vec2(u_filmT * 0.018, -u_filmT * 0.006)) - 0.5) * 0.58;
      float smCore = smoothstep(1.38, 0.22, length(smDelta) + smWarp);
      float smBillow = 0.52 + 0.48 * fbm(en * 0.00175 + vec2(u_filmT * 0.036, -u_filmT * 0.014));
      smokeGround = clamp((0.20 + smCore * 0.80) * smBillow * effSmoke, 0.0, 1.0);
    }

    // Today softens historical washes so modern railway / A1 / Wallyford ink lines read cleanly
    float todayWashScale = mix(1.0, 0.56, effToday);
    float todaySeaScale  = mix(1.0, 0.72, effToday);

    // Restrained historical pigment palette
    vec3 ink       = vec3(0.110, 0.098, 0.086); // #1C1916
    vec3 indigo    = vec3(0.122, 0.247, 0.388); // #1F3F63
    vec3 verdigris = vec3(0.373, 0.522, 0.514); // #5F8583 sea verdigris
    vec3 ochre     = vec3(0.788, 0.643, 0.361); // #C9A45C Lothian field ochre
    vec3 sienna    = vec3(0.655, 0.475, 0.285); // #A77949 tilled earth
    vec3 umber     = vec3(0.390, 0.310, 0.220); // #634F38 damp turf
    vec3 sage      = vec3(0.510, 0.585, 0.415); // #82956A river meadow sage
    vec3 peat      = vec3(0.280, 0.350, 0.285); // #475949 Howe Mire peat

    vec3 col = paper;

    if (seaDist > 0.0) {
      // =========================================================================
      // FIRTH OF FORTH: TRUE 2D EUCLIDEAN COASTAL SDF + LIVING ENGRAVED SEA WAVES
      // =========================================================================
      float dWarp = dCoast + (fbm(en * 0.0018) - 0.5) * 42.0;
      float shelf = smoothstep(1450.0, 0.0, max(0.0, dWarp));
      float mouthDx = (en.x - 334572.0) / 155.0;
      float mouthOpen = exp(-(mouthDx * mouthDx)) * smoothstep(320.0, 0.0, seaDist);
      float littoral = smoothstep(190.0, 0.0, max(0.0, dCoast)) * (1.0 - mouthOpen * 0.92);

      // Luminous verdigris watercolour wash pooling gently near shore (plus capillary rim during Step 1 bleed)
      float titleCalmZone = smoothstep(334800.0, 331800.0, en.x) * smoothstep(673550.0, 675000.0, en.y);
      float washAmt = mix(0.18 + shelf * 0.34, 0.14 + shelf * 0.26, titleCalmZone * (1.0 - u_portrait * 0.7));
      washAmt = (washAmt + bleedRim * 0.16) * todaySeaScale;
      col = pigmentWash(col, verdigris, washAmt * paintKeep, tooth);
      col = pigmentWash(col, indigo, (0.025 + littoral * 0.13 + bleedRim * 0.05) * todaySeaScale * paintKeep, tooth);

      // Crisp dried watercolour rim offshore for tactile pigment honesty
      float seaRim = smoothstep(235.0, 155.0, dWarp) * smoothstep(85.0, 155.0, dWarp) * (1.0 - mouthOpen * 0.88);
      col = pigmentWash(col, mix(verdigris, indigo, 0.38), seaRim * 0.12 * todaySeaScale * paintKeep, tooth);

      // Sandy intertidal shallows
      float surf = smoothstep(40.0, 0.0, dCoast) * (0.50 + 0.50 * fbm(en * 0.007)) * (1.0 - mouthOpen * 0.96);
      col = mix(col, vec3(0.968, 0.944, 0.880), surf * 0.46 * todaySeaScale * paintKeep);

      // Morning / daylight water sheen & delicate cross-waterline shimmer (suppressed by clouds, overcast, smoke, dusk)
      float sunGlintKeep = (1.0 - effDusk) * (1.0 - effOvercast * 0.78) * (1.0 - effSmoke * 0.65) * (1.0 - cloudShadow * 0.70) * paintKeep;
      if (sunGlintKeep > 0.01) {
        float sunBand = smoothstep(50.0, 920.0, dCoast) * smoothstep(0.14, 0.98, sunSweep) * sunGlintKeep;
        float waveGlint = smoothstep(0.42, 0.78, fbm(vec2(en.x * 0.0024 - u_time * 0.08, en.y * 0.0094 + u_time * 0.06)));
        // Delicate animated cross-waterline sparkle strokes catching low morning sun
        float shimmerWave = sin(en.x * 0.018 + en.y * 0.006 - u_time * 1.15) * 0.5 + 0.5;
        float crossSparkle = smoothstep(0.62, 0.92, vnoise(vec2(en.x * 0.0068 + u_time * 0.16, en.y * 0.022 - u_time * 0.10)))
                           * shimmerWave * smoothstep(25.0, 260.0, dCoast);
        vec3 glintCol = mix(vec3(0.988, 0.982, 0.952), vec3(0.996, 0.962, 0.862), effDawn);
        float dawnBoost = mix(0.62, 1.0, effDawn);
        col = mix(col, glintCol, clamp(sunBand * (0.26 + waveGlint * 0.24) * dawnBoost + crossSparkle * sunBand * 0.22 * dawnBoost, 0.0, 0.58));
      }

      // Apply drifting cloud shadows & overcast/smoke atmosphere to sea before engraved lines
      if (cloudShadow > 0.005) {
        col = pigmentWash(col, mix(indigo, umber, 0.30), cloudShadow * 0.22 * paintKeep, tooth);
      }
      if (effOvercast > 0.005 && paintKeep > 0.01) {
        float lumaS = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 pewterSea = mix(col, vec3(lumaS) * vec3(0.925, 0.950, 0.985), 0.44);
        col = mix(col, pewterSea, effOvercast * paintKeep);
      }
      if (smokeGround > 0.005) {
        col = mix(col, col * vec3(0.84, 0.85, 0.87), smokeGround * 0.42 * paintKeep);
      }

      // Black Saturday dusk sea remapping -> deep rich slate-indigo #0F1826 (open) to #142032 (littoral)
      if (duskAmt > 0.005) {
        vec3 seaDuskDeep  = vec3(0.059, 0.094, 0.149); // #0F1826
        vec3 seaDuskShelf = vec3(0.080, 0.125, 0.194); // #142032
        vec3 seaDusk = mix(seaDuskDeep, seaDuskShelf, shelf * 0.72 + littoral * 0.28)
                     + (tooth - 0.5) * 0.018
                     + (toothLrg - 0.5) * 0.007;
        // Exact mouth color match for Esk continuity at dusk
        vec3 mouthDusk = vec3(0.072, 0.112, 0.175) + (tooth - 0.5) * 0.018;
        seaDusk = mix(seaDusk, mouthDusk, mouthOpen * 0.85);
        col = mix(col, seaDusk, duskAmt);
      }

      // LIVING ENGRAVED COPPERPLATE SEA WAVE LINES:
      // 1) Coastal-contour-aligned waterlines from u_seaSdf gently rolling shoreward with u_time
      float contourSpace = mix(24.0, 10.5, smoothstep(0.16, 2.2, pxPerM));
      float dStretched = pow(max(0.01, dCoast), 0.84) * 2.15;
      float cWaveNoise = (fbm(vec2(en.x * 0.0012, en.y * 0.0016) + vec2(u_time * 0.025, 0.0)) - 0.5) * 0.42;
      float cPhase = dStretched / contourSpace + u_time * 0.24 + cWaveNoise;
      float cFw = max(0.026, fwidth(cPhase));
      float cLine = 1.0 - smoothstep(cFw * 0.24, cFw * 1.12, abs(fract(cPhase) - 0.5));
      float cDash = smoothstep(0.28, 0.48, vnoise(vec2(en.x * 0.0042 - u_time * 0.07 + floor(cPhase) * 3.1, floor(cPhase) * 2.3 + en.y * 0.0012)));
      float cShoreMask = smoothstep(540.0, 14.0, dCoast) * smoothstep(3.0, 20.0, dCoast) * (1.0 - mouthOpen * 0.88);

      // 2) Broken horizontal Hollar/Blaeu open-Firth swell strokes drifting slowly
      float hFarSpace = mix(44.0, 17.0, smoothstep(0.16, 2.2, pxPerM));
      float swellBend = sin(en.x * 0.0011 - u_time * 0.42) * 0.22 + (fbm(en * 0.0010 + vec2(u_time * 0.015, 0.0)) - 0.5) * 0.44;
      float hFarPhase = en.y / hFarSpace + u_time * 0.14 + swellBend;
      float hFarFw = max(0.024, fwidth(hFarPhase));
      float hFarLine = 1.0 - smoothstep(hFarFw * 0.26, hFarFw * 1.10, abs(fract(hFarPhase) - 0.5));
      float farDash = smoothstep(0.46, 0.64, vnoise(vec2(en.x * 0.0028 + u_time * 0.05 + floor(hFarPhase) * 2.3, floor(hFarPhase) * 4.9)));
      float farMask = smoothstep(110.0, 480.0, dCoast) * smoothstep(2350.0, 560.0, dCoast);

      float titleCalm = 1.0 - smoothstep(334750.0, 333300.0, en.x) * smoothstep(673460.0, 674000.0, en.y);
      float knowBayCalm = 1.0 - smoothstep(335650.0, 334850.0, en.x) * smoothstep(331100.0, 331600.0, en.x)
                              * smoothstep(673000.0, 673400.0, en.y) * knowMix;
      float waveVis = smoothstep(0.0, 0.22, inkStructureKeep);
      float waveInk = max(cLine * cDash * cShoreMask * 0.92, hFarLine * farDash * farMask * 0.58)
                    * titleCalm * knowBayCalm * waveVis;

      vec3 ripDay  = mix(mix(indigo, ink, 0.46), ink, knowMix);
      vec3 ripDusk = vec3(0.215, 0.305, 0.420); // quiet moonlit slate-indigo engraving at night
      vec3 ripCol  = mix(ripDay, ripDusk, duskAmt);
      float ripStrength = mix(mix(0.40, 0.18, knowMix), 0.30, duskAmt);
      col = mix(col, ripCol, waveInk * ripStrength);
    } else {
      // =========================================================================
      // EAST LOTHIAN LAND: GRANULATED WASHES, DYNAMIC SUN HILLSHADE & ATMOSPHERE
      // =========================================================================
      float inland = max(0.0, cn - en.y);
      float baseH = baseElevation(en, cn);
      float microH = (fbm(en * 0.0016) - 0.5) * 8.5 * smoothstep(0.0, 380.0, inland);
      float h = max(0.0, baseH + microH);
      vec4 tp = topoSample(en);
      float slope = tp.a;

      // Dynamic sun-vector hillshade & cast shadow (using float32 baseElevation gradient + u_topo heightfield)
      float ndotl = tp.g;
      float shadow = tp.b;
      vec2 gradH = vec2(0.0);
      if (paintKeep > 0.01) {
        float epsG = 28.0;
        float hEx = baseElevation(en + vec2(epsG, 0.0), cn);
        float hNy = baseElevation(en + vec2(0.0, epsG), cn);
        gradH = vec2((hEx - baseH) / epsG, (hNy - baseH) / epsG);
        vec3 terrN = normalize(vec3(-gradH.x, -gradH.y, 0.115));
        float dynNdotL = clamp(dot(terrN, sunDir), 0.0, 1.0);

        float dawnAlign = smoothstep(0.86, 0.992, dot(sunDir, normalize(vec3(0.955, 0.275, 0.195))));
        ndotl = mix(dynNdotL, mix(dynNdotL, tp.g, 0.35), dawnAlign);

        // Lightweight 5-tap dynamic shadow march when sun moves away from dawn (skipped at dawn, dusk, full overcast, close-up)
        if (closeZoom < 0.85 && effDusk < 0.98 && effOvercast < 0.95 && dawnAlign < 0.98) {
          float raySlope = clamp((sunDir.z / max(0.18, sunHorizLen)) * 0.72, 0.11, 1.25);
          float dynShadow = 0.0;
          float hRef = tp.r * 150.0;
          for (int si = 1; si <= 5; si++) {
            float distM = float(si) * 260.0;
            float shH = topoSample(en + sunXY * distM).r * 150.0;
            float diff = (shH - hRef) - distM * raySlope;
            dynShadow = max(dynShadow, clamp((diff + 2.0) / 18.0, 0.0, 1.0));
          }
          shadow = mix(dynShadow, max(tp.b, dynShadow * 0.72), dawnAlign);
        }
      }

      // 1. WILLIAM ROY HAND-TINTED TOPOGRAPHY + RICH MID-VALLEY EAST LOTHIAN FIELD GRANULATION
      if (paintKeep > 0.01 && closeZoom < 0.85) {
        float ovKeep = (1.0 - smoothstep(0.18, 0.78, closeZoom)) * paintKeep * todayWashScale;

        // Crisp sandy coastal links hugging the Firth shore
        float linksEdge = dCoast + (fbm(en * 0.0026) - 0.5) * 85.0;
        float links = smoothstep(260.0, 18.0, linksEdge);
        float linksRim = smoothstep(285.0, 220.0, linksEdge) * smoothstep(165.0, 220.0, linksEdge);
        col = pigmentWash(col, ochre, (links * 0.22 + linksRim * 0.11 + bleedRim * 0.06) * ovKeep, tooth);

        // Fresh translucent mineral-sage alluvial meadows along the River Esk flood-plain
        float eskD = rv.x + (fbm(en * 0.0030 + vec2(3.1, 7.4)) - 0.5) * 145.0;
        float valleyMeadow = smoothstep(560.0, 35.0, eskD) * smoothstep(30.0, 165.0, dCoast);
        float eskRim = smoothstep(595.0, 500.0, eskD) * smoothstep(420.0, 500.0, eskD) * smoothstep(30.0, 165.0, dCoast);
        col = pigmentWash(col, sage, (valleyMeadow * 0.35 + eskRim * 0.15) * ovKeep, tooth);
        col = pigmentWash(col, mix(umber, ochre, 0.48), eskRim * 0.07 * ovKeep, tooth);

        // Mid-valley & coastal-bench tonal richness: gentle warm-ochre/sage wet-edge granulation
        // with subtle slope-following strip-field wash bands (quiet enough that armies remain darkest on land!)
        float valleyZone = smoothstep(55.0, 220.0, dCoast) * smoothstep(98.0, 40.0, h);
        float stripA = (en.x * 0.0044 + en.y * 0.0017) + h * 0.015 + (fbm(en * 0.0011) - 0.5) * 1.45;
        float stripB = (en.x * 0.0018 - en.y * 0.0050) + (fbm(en * 0.0014 + vec2(7.3, 2.1)) - 0.5) * 1.25;
        float parcelTone = vnoise(vec2(floor(stripA * 1.15), floor(stripB * 0.72)));
        float bandWave = sin(stripA * 6.28318) * 0.5 + 0.5;
        float fA = fract(stripA);
        float bandWetRim = (1.0 - smoothstep(0.08, 0.24, fA) * smoothstep(0.92, 0.76, fA))
                         * smoothstep(0.0, 0.12, fA) * smoothstep(1.0, 0.88, fA);
        float granVar = fbm(en * 0.0042 + vec2(3.7, 9.1));
        float ochreStrip = smoothstep(0.24, 0.78, parcelTone * 0.64 + bandWave * 0.36) * valleyZone;
        float sageStrip  = smoothstep(0.24, 0.78, (1.0 - parcelTone) * 0.64 + (1.0 - bandWave) * 0.36) * valleyZone;

        col = pigmentWash(col, mix(ochre, sienna, 0.18), (0.09 + 0.11 * granVar + bandWetRim * 0.055) * ochreStrip * ovKeep, tooth);
        col = pigmentWash(col, mix(sage, ochre, 0.24),   (0.08 + 0.10 * (1.0 - granVar) + bandWetRim * 0.045) * sageStrip * ovKeep, tooth);

        // Whisper-light slope-following hand-ruled furrow texture at medium zoom (never moires or forms a grid)
        float medZoom = smoothstep(0.24, 0.75, pxPerM) * (1.0 - smoothstep(0.40, 0.85, closeZoom));
        if (medZoom > 0.01 && valleyZone > 0.05) {
          float gLen = length(gradH);
          vec2 slopeDir = gLen > 0.004 ? (gradH / gLen) : vec2(0.35, -0.94);
          vec2 furrowDir = vec2(-slopeDir.y, slopeDir.x);
          float fCoord = dot(en, furrowDir) * 0.068 + (fbm(en * 0.0055) - 0.5) * 0.85;
          float fFw = max(0.04, fwidth(fCoord));
          float fLine = 1.0 - smoothstep(fFw * 0.35, fFw * 1.35, abs(fract(fCoord) - 0.5));
          float fBrk = smoothstep(0.36, 0.62, vnoise(en * 0.0095));
          col = mix(col, mix(umber, ink, 0.35), fLine * fBrk * valleyZone * medZoom * 0.065 * ovKeep);
        }

        // Warm golden barley terrace under the western Scottish camp
        float campTerr = smoothstep(333150.0, 331850.0, en.x + (fbm(en * 0.0020) - 0.5) * 260.0)
                       * smoothstep(120.0, 320.0, dCoast) * smoothstep(670600.0, 671700.0, en.y);
        col = pigmentWash(col, ochre, campTerr * 0.14 * ovKeep, tooth);

        // Subtle mossy valley fold around Howe Mire (crisp ink reeds carry the bog!)
        vec2 dmApron = (en - vec2(335980.0, 671460.0)) / vec2(960.0, 420.0);
        float mireApron = smoothstep(1.08, 0.32, length(dmApron) + (fbm(en * 0.0032) - 0.5) * 0.38);
        col = pigmentWash(col, mix(sage, peat, 0.22), mireApron * 0.19 * ovKeep, tooth);

        // Capillary pigment pooling at the wet advancing front during Step 1 bleed-in
        if (bleedRim > 0.01) {
          col = pigmentWash(col, mix(ochre, sage, 0.45), bleedRim * 0.14 * ovKeep, tooth);
        }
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
          float mireScale = paintKeep * mix(1.0, 0.52, effToday);
          col = pigmentWash(col, mix(sage, peat, 0.42), (mireEdge * 0.17 + mireRim * 0.11) * mireScale, tooth);
          float poolN = fbm(en * 0.0145 + vec2(1.4, 8.2));
          float waterPool = smoothstep(0.525, 0.545, poolN) * smoothstep(0.88, 0.76, mireD);
          float poolRim   = smoothstep(0.505, 0.530, poolN) * smoothstep(0.565, 0.530, poolN) * smoothstep(0.90, 0.78, mireD);
          col = pigmentWash(col, peat, poolRim * 0.24 * mireScale, tooth);
          col = mix(col, mix(barePaper, verdigris, 0.46), waterPool * 0.56 * mireScale);
        }
      }

      // 3. DYNAMIC SUN-VECTOR CHIAROSCURO & HILLSHADE (shifts across Fa'side Hill, Inveresk knoll & Esk valley!)
      float macroKeep = (1.0 - smoothstep(0.20, 0.78, closeZoom)) * paintKeep;
      if (macroKeep > 0.01) {
        // Warm heather-ochre upland tone on Fa'side Hill & Carberry ridge
        float browBody = smoothstep(38.0, 114.0, h) * (0.46 + 0.54 * tooth);
        vec3 heather = vec3(0.610, 0.475, 0.345);
        if (browBody > 0.005) {
          col = pigmentWash(col, mix(sienna, heather, 0.52), browBody * 0.24 * todayWashScale * macroKeep, tooth);
        }

        // Direct sunlight softens under overcast, cloud shadows, and smoke
        float directSunScale = (1.0 - effOvercast * 0.74) * (1.0 - cloudShadow * 0.72) * (1.0 - smokeGround * 0.75) * (1.0 - effDusk * 0.90);
        float reliefMask = smoothstep(16.0, 70.0, h) * 0.70 + smoothstep(0.09, 0.38, slope) * 0.36;
        float sunLit = smoothstep(0.46, 0.92, ndotl) * clamp(reliefMask, 0.0, 1.0) * (1.0 - shadow * 0.86) * directSunScale;

        vec3 highlightCol = mix(vec3(0.992, 0.976, 0.928), vec3(0.996, 0.946, 0.818), effDawn);
        float hiStrength = mix(0.24, 0.38, effDawn) * mix(1.0, 0.78, effToday);
        col = mix(col, highlightCol, sunLit * hiStrength * macroKeep);
        col = pigmentWash(col, ochre, sunLit * 0.16 * effDawn * macroKeep, tooth);

        // Sculpted directional hill shadows (cool Prussian-indigo at dawn, raw-umber/slate midday, soft AO in overcast)
        float spurMod = 0.64 + 0.36 * (
          0.50 * sin((en.x - 336200.0) * 0.0046 + (en.y - 670600.0) * 0.0031) +
          0.50 * cos((en.x - 337500.0) * 0.0080 - (en.y - 671100.0) * 0.0056)
        );
        float slopeMask = smoothstep(0.06, 0.34, slope) * smoothstep(14.0, 50.0, h);
        float awayShadow = smoothstep(0.66, 0.10, ndotl) * slopeMask * (0.62 + 0.38 * spurMod);
        float castOcc = shadow * smoothstep(10.0, 44.0, h) * mix(0.26, 0.36, effDawn) * (1.0 - effOvercast * 0.65);
        // Subtle ambient slope relief remains even under lowering overcast so Fa'side Hill stays sculpted
        float overcastAO = slopeMask * 0.24 * effOvercast;
        float hillShade = clamp(awayShadow * (0.90 - effOvercast * 0.42) + castOcc + overcastAO, 0.0, 0.68);
        if (hillShade > 0.005) {
          vec3 shadowPigment = mix(mix(umber, indigo, 0.36), mix(umber, indigo, 0.58), max(effDawn, effOvercast * 0.75));
          float shStrength = mix(0.42, 0.50, effDawn) * mix(1.0, 0.68, effToday);
          col = pigmentWash(col, shadowPigment, hillShade * shStrength * macroKeep, tooth);
        }

        // Sweeping directional dawn warmth across the sheet (present at dawn, gently fading by midday)
        if (effDawn > 0.01) {
          float dawnAmtSheet = effDawn * (1.0 - effOvercast * 0.80) * (1.0 - effToday) * (1.0 - effDusk);
          col = mix(col, vec3(0.992, 0.962, 0.884), sunSweep * 0.12 * dawnAmtSheet * macroKeep);
          col = mix(col, vec3(0.878, 0.886, 0.876), (1.0 - sunSweep) * 0.07 * dawnAmtSheet * macroKeep);
        }
      }

      // 4. AT CLOSE-UP ZOOM (250-500 m): PURE LUMINOUS LAID COTTON RAG PAPER + SUBTLE MINERAL WASHES
      if (closeZoom > 0.04 && paintKeep > 0.04) {
        float laidLines  = sin(px.y * 0.86 + sin(px.x * 0.03) * 0.6) * 0.5 + 0.5;
        float chainSin   = sin(px.x * 0.022);
        float chainLines = exp(-(chainSin * chainSin) * 60.0);
        float toothMicro = vnoise(px * 0.72 + vec2(2.1, 5.7));
        float toothMid   = vnoise(px * 0.22 + vec2(11.3, 4.2));
        float toothCU    = clamp(toothMicro * 0.48 + toothMid * 0.30 + laidLines * 0.12 + tooth * 0.10, 0.0, 1.0);
        float wMacro     = fbm(en * 0.008 + vec2(2.7, 6.4));
        float wMed       = fbm(en * 0.024 + vec2(8.2, 1.9));
        float wFine      = fbm(en * 0.090 + vec2(1.4, 5.2));
        float soilSpeck  = vnoise(en * 0.82 + vec2(5.1, 2.8));

        vec3 cuBasePaper = mix(barePaper * vec3(1.010, 1.004, 0.988), todayPaper, effToday);
        vec3 cuPaper = cuBasePaper + (toothCU - 0.5) * 0.076 - chainLines * 0.014;

        float isScotsArea = smoothstep(334000.0, 333000.0, en.x);
        float campTerrace = smoothstep(332465.0, 332355.0, en.x + (wMacro - 0.5) * 26.0);
        float swMireDir = (1.0 - isScotsArea) * smoothstep(337640.0, 337420.0, en.x + (en.y - 673120.0) * 0.85 + (wMed - 0.5) * 26.0);
        float seDryRise = (1.0 - isScotsArea) * smoothstep(337580.0, 337790.0, en.x + (673220.0 - en.y) * 0.65 + (wMed - 0.5) * 26.0);

        float ochreWash = mix(
          0.10 + wMacro * 0.08 + seDryRise * 0.12,
          mix(0.08 + wMacro * 0.07, 0.17 + wMacro * 0.08, campTerrace),
          isScotsArea
        ) * todayWashScale;
        float sageWash = mix(
          0.07 + wMed * 0.07 + swMireDir * 0.12,
          mix(0.11 + wMed * 0.08, 0.05 + wMed * 0.05, campTerrace),
          isScotsArea
        ) * todayWashScale;
        float umberWash = (smoothstep(0.56, 0.86, wFine) * 0.06 + seDryRise * 0.04) * todayWashScale;

        vec3 cuCol = pigmentWash(cuPaper, ochre, clamp(ochreWash, 0.0, 0.28) * paintKeep, toothCU);
        cuCol = pigmentWash(cuCol, sage, clamp(sageWash, 0.0, 0.24) * paintKeep, toothCU);
        cuCol = pigmentWash(cuCol, umber, clamp(umberWash, 0.0, 0.15) * paintKeep, toothCU);

        float fineGrit = smoothstep(0.64, 0.92, soilSpeck) * (0.40 + 0.60 * wFine);
        cuCol = mix(cuCol, ink, fineGrit * 0.055 * todayWashScale * paintKeep);

        // Directional raking sunlight across close-up pasture (warm gold at dawn, crisp ivory midday, muted in overcast/clouds)
        float cuSunKeep = (1.0 - effOvercast * 0.78) * (1.0 - cloudShadow * 0.75) * (1.0 - effDusk) * paintKeep;
        vec3 cuSunTint = mix(vec3(0.992, 0.986, 0.964), vec3(0.996, 0.970, 0.896), effDawn);
        cuCol = mix(cuCol, cuSunTint, sunSweep * mix(0.08, 0.14, effDawn) * cuSunKeep);

        col = mix(col, cuCol, closeZoom);
      }

      // 5. RIVER ESK WATER CHANNEL — translucent granulated verdigris seamlessly merging into Firth estuary
      float bankWob = (fbm(en * 0.0095) - 0.5) * 10.0;
      float dBridge = length(en - vec2(333994.0, 672471.0)) / 135.0;
      float dShoal  = length(en - vec2(334250.0, 672100.0)) / 240.0;
      float bridgePinch = exp(-(dBridge * dBridge));
      float shoalWiden  = exp(-(dShoal * dShoal));
      float mouthT = smoothstep(0.74, 1.0, rv.y);
      float halfW = mix(9.5, 28.0, smoothstep(0.05, 0.88, rv.y)) + bankWob - bridgePinch * 9.0 + shoalWiden * 9.0;
      halfW += mouthT * mouthT * 46.0;
      float inRiver = 0.0;
      float mouthBlend = 0.0;
      if (rv.x < halfW) {
        inRiver = 1.0;
        mouthBlend = smoothstep(-320.0, 0.0, seaDist);
        float shoal = smoothstep(0.62, 0.76, fbm(en * 0.017 + vec2(4.0, 1.0))) * smoothstep(0.18, 0.84, rv.y) * (1.0 - mouthBlend);
        // Exact match to seaDist=0 coastal Firth verdigris+indigo so ZERO seam appears at the Esk mouth
        vec3 firthExact = pigmentWash(paper, verdigris, 0.52 * todaySeaScale * paintKeep, tooth);
        firthExact = pigmentWash(firthExact, indigo, 0.0354 * todaySeaScale * paintKeep, tooth);
        float rivKnowHint = 0.05 * knowMix * inkStructureKeep;
        vec3 rivCol = pigmentWash(paper, verdigris, (0.44 + 0.10 * tooth) * todaySeaScale * paintKeep + rivKnowHint, tooth);
        rivCol = pigmentWash(rivCol, indigo, 0.045 * todaySeaScale * paintKeep, tooth);
        rivCol = mix(rivCol, firthExact, mouthBlend * paintKeep);
        col = mix(rivCol, mix(barePaper, ochre, 0.20), shoal * 0.48 * paintKeep);
      }

      // 6. DELICATE TRANSLUCENT DAWN RIVER MIST RIBBONS DRIFTING OFF THE ESK GORGE (Step 1-3 dawn only)
      if (effDawn > 0.01 && paintKeep > 0.01 && closeZoom < 0.5) {
        float eskMist = exp(-(rv.x * rv.x) / (260.0 * 260.0)) * smoothstep(90.0, 400.0, dCoast);
        float mistDrift = u_filmT * 0.018;
        float ribbon = smoothstep(0.48, 0.80, fbm(vec2(en.x * 0.0014 - 0.3 - mistDrift, en.y * 0.0036 + mistDrift * 0.4)))
                     * eskMist * (1.0 - closeZoom * 2.0);
        float mistAmt = clamp(ribbon * 0.42 * effDawn * (1.0 - effDusk) * (1.0 - effToday) * paintKeep, 0.0, 0.42);
        col = mix(col, vec3(0.980, 0.968, 0.935), mistAmt);
      }

      // 7. UNIFIED ATMOSPHERIC LIGHTING PASSES ON LAND (CLOUDS, LOWERING OVERCAST, BATTLE SMOKE, BLACK SATURDAY DUSK)
      // 7a. Drifting ink-wash cloud shadows (Steps 4-8)
      if (cloudShadow > 0.005) {
        col = pigmentWash(col, mix(indigo, umber, 0.42), cloudShadow * 0.26 * paintKeep, tooth);
      }

      // 7b. 11.30 am "Cloudy and lowering" (Step 7) — drains warm ochre/green saturation & cools sky bounce
      if (effOvercast > 0.005 && paintKeep > 0.01) {
        float lumaL = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 moodyParchment = vec3(lumaL) * vec3(0.958, 0.968, 0.992);
        col = mix(col, moodyParchment, effOvercast * 0.42 * paintKeep);
        col = mix(col, col * vec3(0.938, 0.952, 0.978), effOvercast * 0.48 * paintKeep);
      }

      // 7c. 12.30 pm heavy atmospheric under-smoke cast darkening over Howe Mire & battlefield (Steps 8-9)
      if (smokeGround > 0.005) {
        col = pigmentWash(col, vec3(0.24, 0.24, 0.27), smokeGround * 0.34 * paintKeep, tooth);
        col = mix(col, col * vec3(0.84, 0.84, 0.86), effSmoke * 0.34 * paintKeep);
      }

      // 7d. Black Saturday dusk twilight (#162030-#213044 on land, preserving hill contours, river & cotton tooth)
      if (duskAmt > 0.005) {
        float landLuma = clamp(dot(col, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
        // Subtle twilight hill relief so Fa'side Hill & Inveresk knoll read quietly beneath the 8,200 gold lights
        float hillLift = smoothstep(12.0, 118.0, h) * 0.52 + smoothstep(0.35, 0.95, ndotl) * smoothstep(12.0, 55.0, h) * 0.24;
        float duskTone = clamp(hillLift * 0.72 + (landLuma - 0.55) * 0.65 + 0.26, 0.0, 1.0);
        vec3 landDuskLow  = vec3(0.086, 0.125, 0.188); // #162030
        vec3 landDuskHigh = vec3(0.129, 0.188, 0.267); // #213044
        vec3 landDusk = mix(landDuskLow, landDuskHigh, duskTone)
                      + (tooth - 0.5) * 0.025
                      + (toothLrg - 0.5) * 0.009;
        // River Esk remains quietly darker slate-indigo & merges seamlessly into Firth estuary dusk
        if (inRiver > 0.5) {
          vec3 rivDusk = vec3(0.068, 0.106, 0.166) + (tooth - 0.5) * 0.018;
          vec3 mouthDusk = vec3(0.072, 0.112, 0.175) + (tooth - 0.5) * 0.018;
          landDusk = mix(rivDusk, mouthDusk, mouthBlend);
        }
        col = mix(col, landDusk, duskAmt);
      }

      // 8. OPTIONAL ENGRAVED CONTOURS (switches cleanly to quiet moonlit slate at dusk, dark ink by day & knowMix)
      if (u_contours > 0.05) {
        float slopeGate = smoothstep(0.14, 0.28, slope) * smoothstep(26.0, 44.0, h);
        if (slopeGate > 0.01) {
          float cPhase = h / 14.0;
          float cfw = max(0.018, fwidth(cPhase));
          float cLine = 1.0 - smoothstep(cfw * 0.40, cfw * 1.15, abs(fract(cPhase) - 0.5));
          float cBrk = smoothstep(0.14, 0.22, vnoise(en * 0.0045));
          vec3 contourCol = mix(ink, vec3(0.32, 0.41, 0.52), duskAmt);
          float contourAlpha = mix(0.44, 0.34, duskAmt) * smoothstep(0.0, 0.25, inkStructureKeep);
          col = mix(col, contourCol, cLine * cBrk * u_contours * contourAlpha * slopeGate);
        }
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
      // Gently smooth coastline sample vertices for silky copperplate waterlining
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

  function pickNum(a, b, fallback) {
    if (typeof a === "number" && Number.isFinite(a)) return a;
    if (typeof b === "number" && Number.isFinite(b)) return b;
    return fallback;
  }

  function parseSunDir(sd) {
    let x = 0.955, y = 0.275, z = 0.195;
    if (Array.isArray(sd) && sd.length >= 3) {
      if (Number.isFinite(sd[0]) && Number.isFinite(sd[1]) && Number.isFinite(sd[2])) {
        x = sd[0]; y = sd[1]; z = sd[2];
      }
    } else if (sd && typeof sd === "object") {
      const sx = pickNum(sd.x, sd.e, NaN);
      const sy = pickNum(sd.y, sd.n, NaN);
      const sz = pickNum(sd.z, sd.elev, NaN);
      if (Number.isFinite(sx) && Number.isFinite(sy) && Number.isFinite(sz)) {
        x = sx; y = sy; z = sz;
      }
    }
    const len = Math.hypot(x, y, z);
    if (len > 1e-5) return [x / len, y / len, z / len];
    return [0.955, 0.275, 0.195];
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
      bounds:       gl.getUniformLocation(prog, "u_bounds"),
      res:          gl.getUniformLocation(prog, "u_res"),
      plate:        gl.getUniformLocation(prog, "u_plate"),
      knowMix:      gl.getUniformLocation(prog, "u_knowMix"),
      contours:     gl.getUniformLocation(prog, "u_contours"),
      portrait:     gl.getUniformLocation(prog, "u_portrait"),
      dpr:          gl.getUniformLocation(prog, "u_dpr"),
      sunDir:       gl.getUniformLocation(prog, "u_sunDir"),
      time:         gl.getUniformLocation(prog, "u_time"),
      filmT:        gl.getUniformLocation(prog, "u_filmT"),
      dawnMix:      gl.getUniformLocation(prog, "u_dawnMix"),
      cloudCover:   gl.getUniformLocation(prog, "u_cloudCover"),
      overcastMix:  gl.getUniformLocation(prog, "u_overcastMix"),
      smokeLevel:   gl.getUniformLocation(prog, "u_smokeLevel"),
      duskMix:      gl.getUniformLocation(prog, "u_duskMix"),
      todayMix:     gl.getUniformLocation(prog, "u_todayMix"),
      pigmentBleed: gl.getUniformLocation(prog, "u_pigmentBleed"),
      splitX:       gl.getUniformLocation(prog, "u_splitX"),
      coast:        gl.getUniformLocation(prog, "u_coast"),
      river:        gl.getUniformLocation(prog, "u_river"),
      topo:         gl.getUniformLocation(prog, "u_topo"),
      seaSdf:       gl.getUniformLocation(prog, "u_seaSdf"),
    };

    return {
      draw(proj, fbW, fbH, opts) {
        const o = opts || {};
        const L = o.light || null;
        const dpr = o.dpr || Math.min(2, window.devicePixelRatio || 1);
        const cssW = fbW / dpr, cssH = fbH / dpr;
        const pl = S.getPlateRect(cssW, cssH);

        // Safe Step 3 dawn defaults when opts.light is absent
        const sun = parseSunDir(o.sunDir || (L && L.sunDir));
        const timeSec      = pickNum(o.wallTime, o.time, 0.0);
        const filmT        = pickNum(o.filmT, o.state ? o.state.T : undefined, timeSec);
        const dawnMix      = L ? pickNum(L.dawnMix, o.dawnMix, 0.0)           : pickNum(o.dawnMix, undefined, 1.0);
        const cloudCover   = L ? pickNum(L.cloudCover, o.cloudCover, 0.0)     : pickNum(o.cloudCover, undefined, 0.0);
        const overcastMix  = L ? pickNum(L.overcastMix, o.overcastMix, 0.0)   : pickNum(o.overcastMix, undefined, 0.0);
        const smokeLevel   = L ? pickNum(L.smokeLevel, o.smokeLevel, 0.0)     : pickNum(o.smokeLevel, undefined, 0.0);
        const duskMix      = L ? pickNum(L.duskMix, o.duskMix, 0.0)           : pickNum(o.duskMix, undefined, 0.0);
        const todayMix     = L ? pickNum(L.todayMix, o.todayMix, 0.0)         : pickNum(o.todayMix, undefined, 0.0);
        const pigmentBleed = L ? pickNum(L.pigmentBleed, o.pigmentBleed, 1.0) : pickNum(o.pigmentBleed, undefined, 1.0);
        const splitX       = pickNum(o.splitX, L && L.splitX, -1.0);

        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniform4f(u.bounds, proj.west, proj.south, proj.spanE, proj.spanN);
        gl.uniform2f(u.res, fbW, fbH);
        gl.uniform4f(u.plate, pl.left, pl.top, pl.right, pl.bottom);
        gl.uniform1f(u.knowMix, o.knowMix || 0);
        gl.uniform1f(u.contours, o.showContours ? 1.0 : 0.0);
        gl.uniform1f(u.portrait, o.isPortrait ? 1.0 : 0.0);
        gl.uniform1f(u.dpr, dpr);

        gl.uniform3f(u.sunDir, sun[0], sun[1], sun[2]);
        gl.uniform1f(u.time, timeSec);
        gl.uniform1f(u.filmT, filmT);
        gl.uniform1f(u.dawnMix, dawnMix);
        gl.uniform1f(u.cloudCover, cloudCover);
        gl.uniform1f(u.overcastMix, overcastMix);
        gl.uniform1f(u.smokeLevel, smokeLevel);
        gl.uniform1f(u.duskMix, duskMix);
        gl.uniform1f(u.todayMix, todayMix);
        gl.uniform1f(u.pigmentBleed, pigmentBleed);
        gl.uniform1f(u.splitX, splitX);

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

