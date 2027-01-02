// Raw WebGL2 Battle Effects & Black Saturday Lights Engine (Shared glFigures Context)
// Renders cleanly OVER gl-figures.js inside the engraved copperplate plate rect, obeying knowMix & splitX:
// 1. Parabolic galley/cannon/ship/hackbut shot arcs, ground shadow traces, warm gold #FFC867 muzzle flashes,
//    and hand-etched earth clod / water ring impact splashes (Steps 5 & 8)
// 2. Hundreds of dark iron-gall arrows rising in parabolic sheets with racing ground shadows (Step 8)
// 3. Pure-clock volumetric advected ink-wash smoke born at all 15 Fa'side Hill guns, offshore warships,
//    and hackbutters — turbulent fbm with hard-ish wet-edge ink silhouette, reversible on backward scrub!
// 4. All 8,200 Black Saturday gold lights (#FFC867) uploaded once from PinkieState.LIGHTS_8200 with
//    0.45s ignition bloom, organic candle breathing, crisp selection halo, and Step 11 daylight/split persistence.

(function () {
  const S = window.PinkieState;
  const ORIGIN_E = 335000.0;
  const ORIGIN_N = 672000.0;
  const LIGHT_COUNT = 8200;
  const MAX_SHOT_QUADS = 768;
  const MAX_ARROW_VOLLEYS = 12;
  const ARROWS_PER_VOLLEY = 220;

  // ===========================================================================
  // 1. Deterministic Pure-Clock Smoke Puff Table (Born at All 15 Hill Guns, Ships & Hackbuts)
  // ===========================================================================
  function buildSmokePuffData() {
    const rng = S.mulberry32(15470822);
    const puffs = [];

    function pushPuff(e, n, birthT, lifeDur, windE, windN, baseRad, kind) {
      const seed = rng() * 0.999;
      puffs.push([
        e - ORIGIN_E,
        n - ORIGIN_N,
        birthT,
        lifeDur,
        windE,
        windN,
        baseRad,
        kind + seed,
      ]);
    }

    // A. Step 5: Galley muzzle smoke off Musselburgh shore (T = 136.8..154)
    const galley0 = S.FLEET_65.find((s) => s.id === 0) || S.FLEET_65[0];
    const galley1 = S.FLEET_65.find((s) => s.id === 1) || S.FLEET_65[1];
    const galleySalvos = [
      [136.8, galley0], [137.35, galley1],
      [141.0, galley0], [141.6, galley1],
      [145.6, galley0],
    ];
    for (const [t0, sh] of galleySalvos) {
      for (let k = 0; k < 10; k++) {
        const dt = k * 0.24 + rng() * 0.14;
        pushPuff(
          sh.e + (rng() - 0.5) * 32,
          sh.n + (rng() - 0.5) * 26,
          t0 + dt,
          7.5 + rng() * 4.5,
          -34.0 - rng() * 20.0,
          -14.0 - rng() * 14.0,
          56.0 + rng() * 42.0,
          2.0
        );
      }
    }

    // B. Step 8: ALL 15 Fa'side Hill cannon (S.HILL_GUNS_15) opening sequentially 226.2..267.0
    const guns = S.HILL_GUNS_15 || [];
    for (let gi = 0; gi < guns.length; gi++) {
      const gun = guns[gi];
      for (let t = gun.openT; t <= 267.2; t += gun.cadence) {
        // Muzzle blast + sleek wind-drifted WSW plume streaming toward Howe Mire
        for (let k = 0; k < 4; k++) {
          const dt = k * 0.46 + rng() * 0.22;
          const life = 16.0 + rng() * 8.5;
          const windE = -48.0 - rng() * 24.0;
          const windN = -12.0 + (rng() - 0.5) * 14.0;
          const rad = (k === 0 ? 44.0 : 68.0) + rng() * 48.0;
          pushPuff(
            gun.e + (rng() - 0.5) * 26,
            gun.n + (rng() - 0.5) * 22,
            t + dt,
            life,
            windE,
            windN,
            rad,
            0.0
          );
        }
      }
    }

    // C. Step 8: Inshore English warships firing inland toward Huntly's northern flank
    const inshore = S.FLEET_65.filter((s) => s.id < 6);
    const broadsides = [238.5, 246.2, 253.5, 261.0];
    for (let bi = 0; bi < broadsides.length; bi++) {
      const bt = broadsides[bi];
      for (let k = 0; k < Math.min(3, inshore.length); k++) {
        const sh = inshore[(bi + k) % inshore.length];
        for (let p = 0; p < 5; p++) {
          pushPuff(
            sh.e + (rng() - 0.5) * 32,
            sh.n + (rng() - 0.5) * 28,
            bt + k * 0.32 + p * 0.38,
            15.0 + rng() * 7.0,
            -40.0 - rng() * 20.0,
            -20.0 - rng() * 14.0,
            62.0 + rng() * 44.0,
            2.0
          );
        }
      }
    }

    // D. Step 8: Hackbut line (600 foot + 200 Gamboa mounted gunners) right at Howe Mire ditch edge!
    const hackTimes = [232.0, 235.5, 239.8, 245.5, 251.2, 255.8, 259.8, 264.5];
    const hackOrigins = [
      [336209, 671372],
      [336209, 671260],
      [336072, 671489],
    ];
    for (let vi = 0; vi < hackTimes.length; vi++) {
      const vt = hackTimes[vi];
      for (let h = 0; h < hackOrigins.length; h++) {
        const [he, hn] = hackOrigins[h];
        for (let p = 0; p < 4; p++) {
          pushPuff(
            he + (rng() - 0.5) * 44,
            hn + (rng() - 0.5) * 78,
            vt + h * 0.24 + p * 0.32,
            14.5 + rng() * 7.5,
            -34.0 - rng() * 18.0,
            -10.0 + (rng() - 0.5) * 12.0,
            54.0 + rng() * 42.0,
            1.0
          );
        }
      }
    }

    // E. Wind-drifted Step 8 translucent ink-wash veil over Howe Mire & Scots pike divisions
    //    Controlled puff density & WSW drift so stacked opacity stays ~0.46-0.56 and indigo squares remain legible!
    for (let c = 0; c < 98; c++) {
      const birthT = 232.5 + (c / 98.0) * 35.0 + (rng() - 0.5) * 1.4;
      const seBias = rng();
      const be = 336120 + (rng() - 0.42) * 1120;
      const bn = 671480 + (seBias - 0.44) * 740;
      const life = 17.5 + rng() * 8.5;
      const windE = -40.0 - rng() * 22.0;
      const windN = -13.0 + (rng() - 0.5) * 14.0;
      const rad = 88.0 + rng() * 76.0;
      pushPuff(be, bn, birthT, life, windE, windN, rad, 3.0);
    }

    // Sort chronologically so newer muzzle plumes layer naturally over older downwind smoke
    puffs.sort((a, b) => a[2] - b[2]);

    const data = new Float32Array(puffs.length * 8);
    for (let i = 0; i < puffs.length; i++) data.set(puffs[i], i * 8);
    return { data, count: puffs.length };
  }

  // ===========================================================================
  // 2. Deterministic Arrow Seed Table (12 Volleys x 220 Arrows = 2,640 Instances)
  // ===========================================================================
  function buildArrowSeedData() {
    const rng = S.mulberry32(15470888);
    const total = MAX_ARROW_VOLLEYS * ARROWS_PER_VOLLEY;
    const data = new Float32Array(total * 8);
    let o = 0;
    for (let vi = 0; vi < MAX_ARROW_VOLLEYS; vi++) {
      for (let ai = 0; ai < ARROWS_PER_VOLLEY; ai++) {
        // Box-Muller-ish bell spread so arrow sheets are denser at center and feathered at edges
        const latOff = ((rng() + rng() + rng()) / 3.0 - 0.5) * 2.2;
        const lonOff = ((rng() + rng()) * 0.5 - 0.5) * 1.4;
        const delayOff = rng() * 0.24; // staggered loose across the archers' volley
        const arcScale = 0.84 + rng() * 0.34;
        const angleJit = (rng() - 0.5) * 0.08;
        const lenJit = 0.82 + rng() * 0.38;
        const seed = rng();

        data[o + 0] = vi;
        data[o + 1] = latOff;
        data[o + 2] = lonOff;
        data[o + 3] = delayOff;
        data[o + 4] = arcScale;
        data[o + 5] = angleJit;
        data[o + 6] = lenJit;
        data[o + 7] = seed;
        o += 8;
      }
    }
    return { data, count: total };
  }

  // ===========================================================================
  // 3. Static Relative-Coordinate Copy of All 8,200 Black Saturday Lights
  // ===========================================================================
  function buildLightsRelBuffer() {
    const src = S.LIGHTS_8200;
    const count = Math.min(LIGHT_COUNT, Math.floor(src.length / 5));
    const dst = new Float32Array(count * 5);
    for (let i = 0; i < count; i++) {
      const o = i * 5;
      dst[o + 0] = src[o + 0] - ORIGIN_E;
      dst[o + 1] = src[o + 1] - ORIGIN_N;
      dst[o + 2] = src[o + 2]; // litT
      dst[o + 3] = src[o + 3]; // branch (0..4)
      dst[o + 4] = src[o + 4]; // seed
    }
    return { data: dst, count };
  }

  // ===========================================================================
  // 4. Shaders
  // ===========================================================================

  // --- 4A. Volumetric Advected Ink-Wash Smoke Shader ---
  const SMOKE_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec2 a_quad;   // [0..1]
  layout(location = 1) in vec4 a_birth;  // birthRelE, birthRelN, birthT, lifeDur
  layout(location = 2) in vec4 a_motion; // windE, windN, baseRad, kind + seed

  uniform vec4 u_bounds;
  uniform float u_filmT;
  uniform float u_smokeLevel;

  out vec2 v_uv;
  out float v_u;
  out float v_age;
  out float v_seed;
  out float v_kind;
  out float v_alpha;

  void main() {
    float age = u_filmT - a_birth.z;
    float life = a_birth.w;
    if (age < 0.0 || age > life) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    float kind = floor(a_motion.w);
    float seed = fract(a_motion.w);
    float u = age / life;

    // Step 5 galley smoke (kind==2 & T<160) shows even though smokeLevel is 0!
    // Step 8-9 battlefield smoke scales cleanly with smokeLevel (plus young muzzle bursts stay vivid!)
    float envAlpha = 1.0;
    if (u_filmT > 200.0) {
      float muzzleKeep = smoothstep(4.0, 0.0, age) * 0.85;
      float clearOut = 1.0 - smoothstep(286.0, 298.0, u_filmT);
      envAlpha = max(u_smokeLevel, muzzleKeep) * clearOut;
    } else {
      envAlpha = 1.0 - smoothstep(149.0, 155.0, u_filmT);
    }

    if (envAlpha < 0.01) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    // Pure-clock advected downwind roll + swirling curl drift (100% reversible when scrubbing backwards!)
    float driftEase = age * (1.0 - 0.16 * u);
    vec2 curl = vec2(
      sin(age * 0.28 + seed * 19.0) * 26.0,
      cos(age * 0.24 + seed * 27.0) * 22.0
    ) * smoothstep(0.0, 0.4, u);
    vec2 center = a_birth.xy + a_motion.xy * driftEase + curl;

    float startScale = (kind < 2.5) ? 0.22 : 0.34;
    float uSafe = max(1e-4, u);
    float rad = a_motion.z * (startScale + (1.42 - startScale) * pow(uSafe, 0.56));
    if (center.x < u_bounds.x - rad * 2.2 || center.x > u_bounds.x + u_bounds.z + rad * 2.2 ||
        center.y < u_bounds.y - rad * 2.2 || center.y > u_bounds.y + u_bounds.w + rad * 2.2) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    // Align elongated plume along the downwind vector (~1.75x wider downwind WSW than tall) with subtle organic rotation
    vec2 windDir = normalize(a_motion.xy + vec2(-1e-3, 0.0));
    float windAng = atan(windDir.y, windDir.x);
    float organicRot = windAng + (seed - 0.5) * 0.34 + sin(age * 0.18 + seed * 12.0) * 0.07;
    float c = cos(organicRot), s = sin(organicRot);
    float stretchX = mix(1.48, 1.96, pow(uSafe, 0.58));
    float stretchY = mix(0.84, 0.98, pow(uSafe, 0.50));
    vec2 local = (a_quad - 0.5) * 2.0 * vec2(rad * stretchX, rad * stretchY);
    vec2 worldRel = center + vec2(local.x * c - local.y * s, local.x * s + local.y * c);

    vec2 ndc = ((worldRel - u_bounds.xy) / u_bounds.zw) * 2.0 - 1.0;
    gl_Position = vec4(ndc, 0.0, 1.0);

    float fadeIn = smoothstep(0.0, 0.07, u);
    float fadeOut = 1.0 - smoothstep(0.55, 1.0, u);
    v_uv = a_quad;
    v_u = u;
    v_age = age;
    v_seed = seed;
    v_kind = kind;
    v_alpha = fadeIn * fadeOut * envAlpha;
  }`;

  const SMOKE_FRAG = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in float v_u;
  in float v_age;
  in float v_seed;
  in float v_kind;
  in float v_alpha;

  uniform float u_knowMix;
  uniform vec2 u_res;
  uniform vec4 u_plate;
  uniform float u_dpr;
  uniform float u_splitX;

  out vec4 outColor;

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
      p = m * p * 2.04 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (v_alpha < 0.01) discard;
    float paintKeep = 1.0 - smoothstep(0.05, 0.85, u_knowMix);
    if (paintKeep < 0.02) discard;

    float dpr = max(1.0, u_dpr);
    vec2 cssXY = vec2(gl_FragCoord.x / dpr, (u_res.y - gl_FragCoord.y) / dpr);
    if (cssXY.x < u_plate.x || cssXY.x > u_plate.z || cssXY.y < u_plate.y || cssXY.y > u_plate.w) discard;
    if (u_splitX >= 0.0 && cssXY.x > u_splitX) discard;

    // Local coordinates: +X points downwind along the wind vector, Y is crosswind
    vec2 p = v_uv * 2.0 - 1.0;
    // Asymmetric wind-drifted envelope: fuller upwind head (-x), tapering frayed tail downwind (+x)
    vec2 envP = vec2(p.x * 0.94 - 0.08, p.y * (1.02 + 0.22 * smoothstep(-0.3, 0.9, p.x)));
    float r = length(envP);
    if (r > 1.02) discard;

    // Wind-sheared multi-octave domain-warped fbm for delicate tattered ink-wash wisps (ZERO circular rings!)
    vec2 flow = vec2(-v_age * 0.11, v_age * 0.022) + vec2(v_seed * 19.3, v_seed * 11.7);
    vec2 sp = vec2(p.x * 1.45, p.y * 2.45);
    float n1 = fbm(sp + flow);
    float n2 = fbm(sp * 2.05 - flow * 0.65 + vec2(n1 * 1.35, -n1 * 0.95));
    float wispFine = fbm(sp * 3.7 + vec2(n2 * 1.15, n1 * 0.85) + flow * 0.30);
    float tooth = vnoise(gl_FragCoord.xy * 0.38);

    float envFade = smoothstep(1.02, 0.14, r);
    // Feathered tattered wisp density — breaks into organic trailing ink ribbons downwind
    float rawDensity = envFade * (0.42 + 0.88 * n1) * (0.52 + 0.70 * n2);
    float thresh = mix(0.22, 0.36, v_u) + (wispFine - 0.5) * 0.20 + smoothstep(0.1, 0.95, p.x) * 0.08;
    float wispMask = smoothstep(thresh, thresh + 0.30, rawDensity);
    if (wispMask < 0.015) discard;

    // Subtle painterly wet-edge wash tint ONLY along organic wisp filaments (NO heavy dark circular ring!)
    float wetEdge = smoothstep(0.06, 0.34, wispMask) * smoothstep(0.76, 0.28, wispMask) * (0.55 + 0.45 * wispFine);

    // Warm-cool gunsmoke ash palette: #4F4B45 (deep wash) -> #6F6A62 (mid ash) -> sunlit parchment-ash wisps
    float crest = clamp(0.42 + 0.42 * n1 + 0.24 * n2 - 0.18 * p.y, 0.0, 1.0);
    vec3 washDeep = vec3(0.310, 0.294, 0.271); // #4F4B45 warm-cool gunsmoke ink wash
    vec3 washMid  = vec3(0.435, 0.416, 0.384); // #6F6A62 translucent gunsmoke ash
    vec3 washPale = vec3(0.615, 0.592, 0.552); // pale parchment-ash highlight wisp
    vec3 col = mix(washDeep, washMid, smoothstep(0.18, 0.65, crest));
    col = mix(col, washPale, smoothstep(0.56, 0.94, crest) * 0.55);

    // Delicate wet-edge ink-wash pooling tint (gentle #4F4B45 shift, never black charcoal!)
    col = mix(col, vec3(0.285, 0.270, 0.248), wetEdge * 0.28);

    // Brief warm #FFC867 muzzle light bounce only in ultra-fresh gunsmoke (< 0.45s old)
    float flashBounce = smoothstep(0.45, 0.0, v_age) * smoothstep(0.55, 0.0, length(p + vec2(0.25, 0.0))) * (v_kind < 2.5 ? 1.0 : 0.0);
    col = mix(col, vec3(1.0, 0.784, 0.404), flashBounce * 0.58);

    // Subtle copperplate paper tooth granulation
    col += (tooth - 0.5) * 0.036;

    // Disciplined translucent veil opacity: caps effective stacked alpha over Howe Mire ~0.46-0.56
    // so the Scottish indigo pike squares and St Andrew banners stay hauntingly legible through the smoke!
    float kindOp = (v_kind > 2.5) ? 0.094 : (v_kind > 1.5 ? 0.185 : (v_kind > 0.5 ? 0.135 : 0.125));
    float ageThin = mix(1.0, 0.64, v_u);
    float granOp = 0.86 + 0.24 * tooth;
    float alpha = wispMask * kindOp * ageThin * granOp * v_alpha * paintKeep;
    outColor = vec4(col, clamp(alpha, 0.0, 0.34));
  }`;

  // --- 4B. Shot Arcs, Ground Traces, Muzzle Flashes & Impact Splashes Shader ---
  const SHOT_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec2 a_quad;   // [0..1]
  layout(location = 1) in vec4 a_p0p1;   // p0RelE, p0RelN, p1RelE, p1RelN
  layout(location = 2) in vec4 a_params; // widthM, radiusM, rotRad, extra
  layout(location = 3) in vec4 a_meta;   // kindCode (0=flash,1=arcSeg,2=shadowSeg,3=earth,4=water), intensity, seed, segU

  uniform vec4 u_bounds;
  uniform vec2 u_res;
  uniform float u_dpr;

  out vec2 v_uv;
  out float v_kind;
  out float v_int;
  out float v_seed;
  out float v_segU;

  void main() {
    float kind = a_meta.x;
    float inten = a_meta.y;
    if (inten < 0.01) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_int = 0.0;
      return;
    }

    float dpr = max(1.0, u_dpr);
    float cssPxPerM = (u_res.x / dpr) / max(1.0, u_bounds.z);
    vec2 worldRel;

    if (kind > 0.5 && kind < 2.5) {
      // Oriented segment quad (1 = airborne shot streak, 2 = ground shadow trace)
      vec2 p0 = a_p0p1.xy;
      vec2 p1 = a_p0p1.zw;
      vec2 seg = p1 - p0;
      float segLen = max(0.5, length(seg));
      vec2 dir = seg / segLen;
      vec2 nrm = vec2(-dir.y, dir.x);
      float minWorldW = 1.6 / max(0.06, cssPxPerM);
      float w = max(a_params.x, minWorldW);
      worldRel = mix(p0, p1, a_quad.x) + nrm * ((a_quad.y - 0.5) * w * 2.0);
    } else if (kind < 0.5) {
      // TYPE 0: Tight, punchy directional muzzle flash (55-75m world / capped 14-22 CSS px max!)
      vec2 center = a_p0p1.xy;
      float cssHalf = clamp(a_params.y * cssPxPerM, 6.8, 11.0);
      float rad = cssHalf / max(0.05, cssPxPerM);
      float c = cos(a_params.z), s = sin(a_params.z);
      // Anchor breech near (0.24, 0.5) so jagged flame tongues jet forward along firing vector (+X)
      vec2 loc = vec2((a_quad.x - 0.24) * 2.0 * rad, (a_quad.y - 0.5) * 1.46 * rad);
      worldRel = center + vec2(loc.x * c - loc.y * s, loc.x * s + loc.y * c);
    } else {
      // Centered rotated quad (3 = earth clod splash, 4 = water splash)
      vec2 center = a_p0p1.xy;
      float minR = 14.0 / max(0.08, cssPxPerM);
      float rad = max(a_params.y, minR);
      float c = cos(a_params.z), s = sin(a_params.z);
      vec2 loc = (a_quad - 0.5) * 2.0 * rad;
      worldRel = center + vec2(loc.x * c - loc.y * s, loc.x * s + loc.y * c);
    }

    vec2 ndc = ((worldRel - u_bounds.xy) / u_bounds.zw) * 2.0 - 1.0;
    gl_Position = vec4(ndc, 0.0, 1.0);
    v_uv = a_quad;
    v_kind = kind;
    v_int = inten;
    v_seed = a_meta.z;
    v_segU = a_meta.w;
  }`;

  const SHOT_FRAG = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in float v_kind;
  in float v_int;
  in float v_seed;
  in float v_segU;

  uniform float u_knowMix;
  uniform vec2 u_res;
  uniform vec4 u_plate;
  uniform float u_dpr;
  uniform float u_splitX;

  out vec4 outColor;

  void main() {
    if (v_int < 0.01) discard;
    float paintKeep = 1.0 - smoothstep(0.05, 0.85, u_knowMix);
    if (paintKeep < 0.02) discard;

    float dpr = max(1.0, u_dpr);
    vec2 cssXY = vec2(gl_FragCoord.x / dpr, (u_res.y - gl_FragCoord.y) / dpr);
    if (cssXY.x < u_plate.x || cssXY.x > u_plate.z || cssXY.y < u_plate.y || cssXY.y > u_plate.w) discard;
    if (u_splitX >= 0.0 && cssXY.x > u_splitX) discard;

    if (v_kind < 0.5) {
      // TYPE 0: Sharp, directional, jagged hand-etched #FFC867 gunpowder flash (ZERO fuzzy airbrush blobs!)
      // p = (0,0) at cannon muzzle; +X jets forward along firing vector (W/NW)
      vec2 p = vec2((v_uv.x - 0.24) / 0.76, (v_uv.y - 0.5) * 1.92);
      float r = length(p);
      float ang = atan(p.y, p.x);

      // Directional spiky flame tongues: main forward lance + oblique splaying side tongues + jagged etched teeth
      float fwdCone = max(1e-4, cos(ang));
      float mainJet = pow(fwdCone, 4.2) * 0.64;
      float sideTongues = pow(max(1e-4, cos((abs(ang) - 0.62) * 3.8)), 2.8) * 0.36 * smoothstep(-0.1, 0.25, cos(ang));
      float teeth = pow(max(1e-4, abs(sin(ang * 7.5 + v_seed * 19.3))), 1.7) * 0.22 * smoothstep(-0.35, 0.35, cos(ang));
      float breechStar = 0.14 + 0.09 * pow(max(1e-4, abs(cos(ang * 4.0 + v_seed * 9.7))), 2.0);
      float flameReach = (breechStar + mainJet + sideTongues + teeth) * smoothstep(-0.28, 0.06, p.x + 0.16);

      // Razor-crisp hand-etched flame silhouette + fine inked outer contour
      float sdf = r - flameReach;
      float bodyMask = smoothstep(0.045, -0.025, sdf);
      float inkOutline = smoothstep(0.085, 0.025, sdf) * smoothstep(-0.030, 0.022, sdf);
      float hotCore = smoothstep(0.03, -0.14, r - flameReach * 0.54) * smoothstep(-0.16, 0.08, p.x);

      // Tiny darting hot needle-sparks flying forward ahead of the flame tongues
      float sparks = 0.0;
      float burstAge = 1.0 - clamp(v_int, 0.0, 1.0);
      for (int si = 0; si < 6; si++) {
        float fi = float(si);
        float h1 = fract(sin(fi * 43.17 + v_seed * 91.3) * 43758.5453);
        float h2 = fract(sin(fi * 19.73 + v_seed * 57.1) * 28461.7131);
        float sAng = (h1 - 0.5) * 1.38;
        float sDist = 0.44 + h2 * 0.42 + burstAge * 0.20;
        vec2 sDir = vec2(cos(sAng), sin(sAng));
        vec2 d = p - sDir * sDist;
        float along = abs(dot(d, sDir));
        float across = abs(dot(d, vec2(-sDir.y, sDir.x)));
        float spk = smoothstep(0.072, 0.015, along) * smoothstep(0.026, 0.006, across);
        sparks = max(sparks, spk);
      }

      float shape = clamp(max(max(bodyMask, inkOutline * 0.82), sparks), 0.0, 1.0);
      if (shape < 0.03) discard;

      float bright = pow(clamp(v_int, 0.0, 1.0), 0.52);
      vec3 inkEdge   = vec3(0.240, 0.145, 0.075); // fine hand-etched copperplate flare contour
      vec3 amberRim  = vec3(0.920, 0.560, 0.165); // warm burnt-amber tongue rim
      vec3 goldFlame = vec3(1.000, 0.784, 0.404); // #FFC867 signature warm gold flame
      vec3 goldWhite = vec3(1.000, 0.976, 0.865); // brilliant gold-white muzzle heart

      vec3 col = mix(amberRim, goldFlame, smoothstep(-0.02, 0.42, -sdf));
      col = mix(col, goldWhite, smoothstep(0.08, 0.85, hotCore));
      col = mix(col, inkEdge, inkOutline * (1.0 - bodyMask * 0.75) * 0.82);
      col = mix(col, mix(goldFlame, goldWhite, 0.55), sparks * (1.0 - bodyMask));

      float a = clamp(shape * (0.90 + 0.10 * hotCore) * bright * paintKeep, 0.0, 1.0);
      outColor = vec4(col, a);
      return;
    }

    if (v_kind < 1.5) {
      // TYPE 1: Crisp inked parabolic shot streak + leading iron shot tip
      float across = abs(v_uv.y - 0.5) * 2.0;
      float along = mix(v_segU - 0.16, v_segU, v_uv.x);
      float taper = clamp(along, 0.05, 1.0);
      float stroke = smoothstep(0.75 * taper, 0.15 * taper, across);
      // Dark roundshot bead at very head of trajectory (v_segU > 0.95)
      float isHead = step(0.92, v_segU) * smoothstep(0.28, 0.06, length(vec2((v_uv.x - 0.88) * 2.4, across)));
      float m = max(stroke * (0.28 + 0.72 * taper), isHead);
      if (m < 0.02) discard;
      vec3 inkCol = mix(vec3(0.16, 0.14, 0.12), vec3(0.08, 0.07, 0.06), isHead);
      outColor = vec4(inkCol, m * 0.76 * v_int * paintKeep);
      return;
    }

    if (v_kind < 2.5) {
      // TYPE 2: Ground shadow trace racing beneath shot
      float across = abs(v_uv.y - 0.5) * 2.0;
      float m = smoothstep(0.78, 0.15, across) * clamp(v_segU, 0.1, 1.0);
      if (m < 0.02) discard;
      outColor = vec4(vec3(0.14, 0.16, 0.20), m * 0.28 * v_int * paintKeep);
      return;
    }

    if (v_kind < 3.5) {
      // TYPE 3: Earth clods & inked dirt-spray impact burst on land
      vec2 p = v_uv * 2.0 - 1.0;
      float r = length(p);
      float ang = atan(p.y, p.x);
      // Expanding shock ink ring on ground
      float ringR = 0.28 + (1.0 - v_int) * 0.55;
      float ring = smoothstep(0.09, 0.01, abs(r - ringR)) * 0.52;
      // Radiating etched earth clod streaks
      float rays = pow(abs(sin(ang * 7.0 + v_seed * 19.0)), 6.0) * smoothstep(0.95, 0.12, r) * smoothstep(0.08, 0.22, r);
      float core = smoothstep(0.42, 0.05, r) * 0.78;
      float m = clamp(max(ring, max(rays * 0.92, core)), 0.0, 1.0);
      if (m < 0.02) discard;
      vec3 earthDark = vec3(0.16, 0.12, 0.09);
      vec3 earthMid  = vec3(0.38, 0.28, 0.18);
      vec3 col = mix(earthMid, earthDark, smoothstep(0.2, 0.85, core + rays * 0.6));
      outColor = vec4(col, m * 0.86 * v_int * paintKeep);
      return;
    }

    // TYPE 4: Engraved concentric water splash rings + foam spray plume
    vec2 p = v_uv * 2.0 - 1.0;
    float r = length(p);
    float ang = atan(p.y, p.x);
    float expand = 1.0 - v_int * 0.65;
    float ring1 = smoothstep(0.075, 0.01, abs(r - (0.35 + expand * 0.45)));
    float ring2 = smoothstep(0.065, 0.01, abs(r - (0.18 + expand * 0.32))) * 0.75;
    float spray = pow(abs(sin(ang * 6.0 + v_seed * 14.0)), 5.0) * smoothstep(0.68, 0.06, r);
    float m = clamp(max(max(ring1, ring2), spray), 0.0, 1.0);
    if (m < 0.02) discard;
    vec3 foamCol = vec3(0.94, 0.92, 0.86);
    vec3 inkSea  = vec3(0.20, 0.32, 0.34);
    vec3 col = mix(inkSea, foamCol, smoothstep(0.25, 0.80, spray + ring2 * 0.7));
    outColor = vec4(col, m * 0.88 * v_int * paintKeep);
  }`;

  // --- 4C. Arrow Sheets with Racing Ground Shadows Shader (Step 8) ---
  const ARROW_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec2 a_quad;  // [0..1] along arrow, [0..1] across
  layout(location = 1) in vec4 a_seed1; // volleyIdx, latOff, lonOff, delayOff
  layout(location = 2) in vec4 a_seed2; // arcScale, angleJitter, lenJitter, seed

  uniform vec4 u_bounds;
  uniform vec2 u_res;
  uniform float u_dpr;
  uniform float u_pass; // 0.0 = racing ground shadow sheet, 1.0 = airborne dark iron-gall arrow sheet
  uniform vec2 u_shadowVec;
  uniform vec4 u_vEnd[12];  // fromRelE, fromRelN, toRelE, toRelN
  uniform vec4 u_vMeta[12]; // u, spread, seed, active

  out vec2 v_uv;
  out float v_alpha;
  out float v_heightU;

  void main() {
    int vi = clamp(int(a_seed1.x + 0.5), 0, 11);
    vec4 vm = u_vMeta[vi];
    if (vm.w < 0.5) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    // Individual staggered arrow flight progress au in [0..1]
    float au = (vm.x - a_seed1.w) / max(0.15, 1.0 - a_seed1.w);
    if (au <= 0.0 || au >= 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    vec4 ep = u_vEnd[vi];
    vec2 pFrom = ep.xy;
    vec2 pTo   = ep.zw;
    vec2 delta = pTo - pFrom;
    float dist = max(10.0, length(delta));
    vec2 dir = delta / dist;
    vec2 perp = vec2(-dir.y, dir.x);

    float spread = vm.y;
    vec2 lateral = perp * (a_seed1.y * spread * (0.45 + 0.65 * au));
    vec2 longit  = dir  * (a_seed1.z * spread * 0.48);

    vec2 groundPos = mix(pFrom, pTo, au) + lateral + longit;
    float peakH = (75.0 + dist * 0.16) * a_seed2.x;
    float lift = 4.0 * au * (1.0 - au) * peakH;
    float dLiftDu = 4.0 * (1.0 - 2.0 * au) * peakH;

    float dpr = max(1.0, u_dpr);
    float cssPxPerM = (u_res.x / dpr) / max(1.0, u_bounds.z);
    float lenM = max(11.0 / max(0.08, cssPxPerM), 12.5) * a_seed2.z;
    float widM = max(1.35 / max(0.08, cssPxPerM), 1.4);

    vec2 center, flyDir;
    if (u_pass < 0.5) {
      // Racing ground shadow sheet displaced cleanly by sun shadow vector!
      center = groundPos + u_shadowVec * (lift * 0.28);
      flyDir = normalize(dir + perp * a_seed2.y);
      lenM *= 0.92;
      widM *= 1.35;
    } else {
      // Airborne parabolic arrow sheet: rotated tangent to projected 2D climb & dive!
      center = groundPos + vec2(0.0, lift);
      vec2 tang = delta + vec2(0.0, dLiftDu);
      flyDir = normalize(tang + vec2(1e-4, 0.0));
    }

    if (center.x < u_bounds.x - lenM * 2.0 || center.x > u_bounds.x + u_bounds.z + lenM * 2.0 ||
        center.y < u_bounds.y - lenM * 2.0 || center.y > u_bounds.y + u_bounds.w + lenM * 2.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_alpha = 0.0;
      return;
    }

    vec2 nrm = vec2(-flyDir.y, flyDir.x);
    vec2 worldRel = center + flyDir * ((a_quad.x - 0.5) * lenM) + nrm * ((a_quad.y - 0.5) * widM * 2.0);
    vec2 ndc = ((worldRel - u_bounds.xy) / u_bounds.zw) * 2.0 - 1.0;
    gl_Position = vec4(ndc, 0.0, 1.0);

    float env = smoothstep(0.0, 0.08, au) * (1.0 - smoothstep(0.90, 1.0, au));
    v_uv = a_quad;
    v_alpha = env;
    v_heightU = clamp(lift / max(1.0, peakH), 0.0, 1.0);
  }`;

  const ARROW_FRAG = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in float v_alpha;
  in float v_heightU;

  uniform float u_pass;
  uniform float u_knowMix;
  uniform vec2 u_res;
  uniform vec4 u_plate;
  uniform float u_dpr;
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

    float across = abs(v_uv.y - 0.5) * 2.0;

    if (u_pass < 0.5) {
      // Racing ground shadow stroke
      float sh = smoothstep(0.75, 0.12, across) * smoothstep(0.0, 0.12, v_uv.x) * smoothstep(1.0, 0.85, v_uv.x);
      if (sh < 0.02) discard;
      float a = sh * (0.34 + 0.16 * (1.0 - v_heightU)) * v_alpha * paintKeep;
      outColor = vec4(vec3(0.11, 0.13, 0.17), a);
      return;
    }

    // Crisp dark iron-gall arrow shaft + pale goose-feather fletching at tail (x < 0.22) + bodkin tip
    float isFletch = smoothstep(0.24, 0.06, v_uv.x);
    float halfW = mix(0.28, 0.72, isFletch);
    float tipTaper = smoothstep(1.0, 0.84, v_uv.x);
    float m = smoothstep(halfW + 0.12, halfW * 0.35, across) * mix(1.0, tipTaper, step(0.84, v_uv.x));
    if (m < 0.04) discard;

    vec3 inkShaft = vec3(0.11, 0.098, 0.086); // #1C1916
    vec3 fletch   = vec3(0.82, 0.78, 0.69);
    vec3 col = mix(inkShaft, fletch, isFletch * 0.68 * smoothstep(0.22, 0.58, across));
    outColor = vec4(col, m * 0.90 * v_alpha * paintKeep);
  }`;

  // --- 4D. All 8,200 Black Saturday Gold Lights Shader (Steps 10 & 11) ---
  const LIGHT_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec2 a_quad; // [0..1]
  layout(location = 1) in vec4 a_posLitBranch; // relE, relN, litT, branch
  layout(location = 2) in float a_seed;

  uniform vec4 u_bounds;
  uniform vec2 u_res;
  uniform float u_dpr;
  uniform float u_portrait;
  uniform float u_filmT;
  uniform float u_wallTime;
  uniform float u_lightsOpacity;
  uniform float u_todayMix;
  uniform float u_reducedMotion;
  uniform float u_selectedIdx;

  out vec2 v_uv;
  out float v_ignite;
  out float v_flare;
  out float v_shimmer;
  out float v_selected;
  out float v_seed;
  out float v_dense;

  void main() {
    float age = u_filmT - a_posLitBranch.z;
    if (age < 0.0 || u_lightsOpacity < 0.004) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_ignite = 0.0;
      return;
    }

    vec2 pos = a_posLitBranch.xy;
    float dpr = max(1.0, u_dpr);
    float cssPxPerM = (u_res.x / dpr) / max(1.0, u_bounds.z);
    float closeZoom = smoothstep(0.22, 1.8, cssPxPerM);
    float denseField = max(u_portrait, smoothstep(0.11, 0.055, cssPxPerM));

    bool isSel = (u_selectedIdx >= -0.5) && (abs(float(gl_InstanceID) - u_selectedIdx) < 0.4);

    // Smooth 0.45s individual ignition bloom!
    float uIg = clamp(age / 0.45, 0.0, 1.0);
    float igSmooth = uIg * uIg * (3.0 - 2.0 * uIg);
    float birthFlare = sin(uIg * 3.14159265) * (1.0 - uIg) * 0.92;

    // Subtle organic candle-like breathing shimmer (disabled when reducedMotion)
    float breathe = 0.86 + 0.14 * sin(u_wallTime * (1.5 + a_seed * 2.1) + a_seed * 62.8318)
                                * cos(u_wallTime * 0.65 + a_posLitBranch.w * 2.3);
    float shimmer = mix(breathe, 1.0, u_reducedMotion);

    // First 15 solitary opening lights get a quiet, poignant extra presence while alone on the dark field
    float soloBoost = (gl_InstanceID < 15) ? (1.0 + 0.30 * (1.0 - smoothstep(327.0, 332.0, u_filmT))) : 1.0;

    float desktopRad = mix(3.6, 6.8, closeZoom) * (0.80 + 0.38 * a_seed) * soloBoost * (1.0 + birthFlare * 0.55);
    // On phone portrait or tight pxPerM, tune into the golden ember sweet spot (~0.62x, clamped 1.85..3.35 CSS px)
    float compactRad = clamp(desktopRad * 0.62, 1.85, mix(3.35, 5.2, closeZoom));
    float cssRad = mix(desktopRad, compactRad, denseField);
    if (isSel) {
      cssRad = max(cssRad * 2.6, mix(18.0, 12.5, u_portrait));
    }
    float worldRad = cssRad / max(0.04, cssPxPerM);

    if (pos.x < u_bounds.x - worldRad * 1.5 || pos.x > u_bounds.x + u_bounds.z + worldRad * 1.5 ||
        pos.y < u_bounds.y - worldRad * 1.5 || pos.y > u_bounds.y + u_bounds.w + worldRad * 1.5) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_ignite = 0.0;
      return;
    }

    vec2 worldRel = pos + (a_quad - 0.5) * 2.0 * worldRad;
    vec2 ndc = ((worldRel - u_bounds.xy) / u_bounds.zw) * 2.0 - 1.0;
    gl_Position = vec4(ndc, 0.0, 1.0);

    v_uv = a_quad;
    v_ignite = igSmooth;
    v_flare = birthFlare;
    v_shimmer = shimmer;
    v_selected = isSel ? 1.0 : 0.0;
    v_seed = a_seed;
    v_dense = denseField;
  }`;

  const LIGHT_FRAG = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  in float v_ignite;
  in float v_flare;
  in float v_shimmer;
  in float v_selected;
  in float v_seed;
  in float v_dense;

  uniform float u_knowMix;
  uniform vec2 u_res;
  uniform vec4 u_plate;
  uniform float u_dpr;
  uniform float u_lightsOpacity;
  uniform float u_todayMix;
  uniform float u_splitX;
  uniform float u_wallTime;
  uniform float u_reducedMotion;

  out vec4 outColor;

  void main() {
    if (v_ignite < 0.005 || u_lightsOpacity < 0.004) discard;
    float paintKeep = 1.0 - smoothstep(0.08, 0.90, u_knowMix);
    if (paintKeep < 0.02) discard;

    float dpr = max(1.0, u_dpr);
    vec2 cssXY = vec2(gl_FragCoord.x / dpr, (u_res.y - gl_FragCoord.y) / dpr);
    if (cssXY.x < u_plate.x || cssXY.x > u_plate.z || cssXY.y < u_plate.y || cssXY.y > u_plate.w) discard;

    // Step 11 splitX: keep lights glowing cleanly on the 1547 left side, softly fading on the Today right side
    float splitKeep = 1.0;
    if (u_splitX >= 0.0) {
      splitKeep = 1.0 - smoothstep(u_splitX - 2.0, u_splitX + 86.0, cssXY.x);
      if (splitKeep < 0.01) discard;
    }

    vec2 p = v_uv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Warm gold #FFC867 + crisp luminous warm-gold #FFF5D6 ember heart
    vec3 goldWarm  = vec3(1.000, 0.784, 0.404); // #FFC867
    vec3 goldCore  = vec3(1.000, 0.961, 0.839); // #FFF5D6
    vec3 goldAmber = vec3(0.840, 0.560, 0.195); // deeper warm gold for Step 11 daylight legibility

    if (v_selected > 0.5) {
      // Selected "One light" in Step 10: luminous center star + crisp golden ring halo!
      float pulse = mix(1.0 + 0.05 * sin(u_wallTime * 3.0), 1.0, u_reducedMotion);
      float starCore = smoothstep(0.20, 0.03, r);
      float starGlow = smoothstep(0.38, 0.08, r) * 0.65;
      float ringOuter = smoothstep(0.055, 0.012, abs(r - 0.82 * pulse));
      float ringInner = smoothstep(0.038, 0.008, abs(r - 0.62 * pulse)) * 0.55;
      float m = clamp(max(max(starCore, starGlow), max(ringOuter, ringInner)), 0.0, 1.0);
      if (m < 0.02) discard;
      vec3 col = mix(goldWarm, goldCore, starCore);
      outColor = vec4(col, m * u_lightsOpacity * splitKeep * paintKeep);
      return;
    }

    // Jewel-like crisp luminous golden ember (clearly legible on phone portrait without highlighter bleed!)
    float core = smoothstep(mix(0.26, 0.28, v_dense), 0.04, r);
    float jewel = smoothstep(mix(0.56, 0.50, v_dense), 0.10, r);
    // Subtle tight 4-point star glimmer (stronger during 0.45s ignition bloom!)
    float glintAxes = exp(-abs(p.x) * 14.0) * exp(-abs(p.y) * 2.6) + exp(-abs(p.y) * 14.0) * exp(-abs(p.x) * 2.6);
    float glint = glintAxes * (0.14 + 0.52 * v_flare) * smoothstep(0.95, 0.15, r) * mix(1.0, 0.55, v_dense);
    float outerHalo = exp(-r * r * mix(6.5, 9.2, v_dense)) * mix(0.34, 0.20, v_dense);

    float m = clamp(core + jewel * mix(0.58, 0.46, v_dense) + outerHalo + glint, 0.0, 1.0);
    if (m < 0.015) discard;

    // In Step 11 daylight, slightly deepen the rim toward warm amber-gold so lights read cleanly over pale paper
    vec3 rimCol = mix(goldWarm, goldAmber, u_todayMix * 0.65);
    vec3 col = mix(rimCol, goldCore, smoothstep(0.16, 0.82, core + v_flare * 0.35));

    float alpha = m * v_ignite * v_shimmer * u_lightsOpacity * splitKeep * paintKeep;
    // Keep dense clusters (Howe Mire / Inveresk / phone portrait) luminous golden embers without highlighter pipes
    alpha *= mix(0.92, 0.84, u_todayMix * 0.5) * mix(1.0, 0.84, v_dense);
    outColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error("Effects shader error: " + gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  function linkProgram(gl, vsSrc, fsSrc) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error("Effects link error: " + gl.getProgramInfoLog(prog));
    }
    return prog;
  }

  let cachedSmoke = null;
  let cachedArrows = null;
  let cachedLights = null;

  function createEffectsRenderer(gl) {
    const smokeProg = linkProgram(gl, SMOKE_VERT, SMOKE_FRAG);
    const shotProg  = linkProgram(gl, SHOT_VERT, SHOT_FRAG);
    const arrowProg = linkProgram(gl, ARROW_VERT, ARROW_FRAG);
    const lightProg = linkProgram(gl, LIGHT_VERT, LIGHT_FRAG);

    if (!cachedSmoke)  cachedSmoke  = buildSmokePuffData();
    if (!cachedArrows) cachedArrows = buildArrowSeedData();
    if (!cachedLights) cachedLights = buildLightsRelBuffer();

    const quadVerts = new Float32Array([
      0, 0,  1, 0,  0, 1,
      0, 1,  1, 0,  1, 1,
    ]);
    const quadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);

    // 1. Smoke VAO (static puff table)
    const smokeVao = gl.createVertexArray();
    gl.bindVertexArray(smokeVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const smokeIbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, smokeIbo);
    gl.bufferData(gl.ARRAY_BUFFER, cachedSmoke.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
    gl.vertexAttribDivisor(2, 1);

    // 2. Shots / Flashes / Splashes VAO (dynamic zero-GC Float32Array)
    const shotBuf = new Float32Array(MAX_SHOT_QUADS * 12);
    const shotVao = gl.createVertexArray();
    gl.bindVertexArray(shotVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const shotIbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, shotIbo);
    gl.bufferData(gl.ARRAY_BUFFER, shotBuf.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 48, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 16);
    gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 48, 32);
    gl.vertexAttribDivisor(3, 1);

    // 3. Arrow Sheets VAO (static 12 x 220 seed table)
    const arrowVao = gl.createVertexArray();
    gl.bindVertexArray(arrowVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const arrowIbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, arrowIbo);
    gl.bufferData(gl.ARRAY_BUFFER, cachedArrows.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
    gl.vertexAttribDivisor(2, 1);

    // 4. 8,200 Gold Lights VAO (uploaded ONCE from S.LIGHTS_8200!)
    const lightVao = gl.createVertexArray();
    gl.bindVertexArray(lightVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const lightIbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, lightIbo);
    gl.bufferData(gl.ARRAY_BUFFER, cachedLights.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
    gl.vertexAttribDivisor(2, 1);

    gl.bindVertexArray(null);

    // Uniform locations
    const uSm = {
      bounds:     gl.getUniformLocation(smokeProg, "u_bounds"),
      res:        gl.getUniformLocation(smokeProg, "u_res"),
      plate:      gl.getUniformLocation(smokeProg, "u_plate"),
      dpr:        gl.getUniformLocation(smokeProg, "u_dpr"),
      filmT:      gl.getUniformLocation(smokeProg, "u_filmT"),
      smokeLevel: gl.getUniformLocation(smokeProg, "u_smokeLevel"),
      knowMix:    gl.getUniformLocation(smokeProg, "u_knowMix"),
      splitX:     gl.getUniformLocation(smokeProg, "u_splitX"),
    };

    const uSh = {
      bounds:  gl.getUniformLocation(shotProg, "u_bounds"),
      res:     gl.getUniformLocation(shotProg, "u_res"),
      plate:   gl.getUniformLocation(shotProg, "u_plate"),
      dpr:     gl.getUniformLocation(shotProg, "u_dpr"),
      knowMix: gl.getUniformLocation(shotProg, "u_knowMix"),
      splitX:  gl.getUniformLocation(shotProg, "u_splitX"),
    };

    const uAr = {
      bounds:    gl.getUniformLocation(arrowProg, "u_bounds"),
      res:       gl.getUniformLocation(arrowProg, "u_res"),
      plate:     gl.getUniformLocation(arrowProg, "u_plate"),
      dpr:       gl.getUniformLocation(arrowProg, "u_dpr"),
      pass:      gl.getUniformLocation(arrowProg, "u_pass"),
      shadowVec: gl.getUniformLocation(arrowProg, "u_shadowVec"),
      knowMix:   gl.getUniformLocation(arrowProg, "u_knowMix"),
      splitX:    gl.getUniformLocation(arrowProg, "u_splitX"),
      vEnd:      gl.getUniformLocation(arrowProg, "u_vEnd"),
      vMeta:     gl.getUniformLocation(arrowProg, "u_vMeta"),
    };

    const uLi = {
      bounds:        gl.getUniformLocation(lightProg, "u_bounds"),
      res:           gl.getUniformLocation(lightProg, "u_res"),
      plate:         gl.getUniformLocation(lightProg, "u_plate"),
      dpr:           gl.getUniformLocation(lightProg, "u_dpr"),
      portrait:      gl.getUniformLocation(lightProg, "u_portrait"),
      filmT:         gl.getUniformLocation(lightProg, "u_filmT"),
      wallTime:      gl.getUniformLocation(lightProg, "u_wallTime"),
      lightsOpacity: gl.getUniformLocation(lightProg, "u_lightsOpacity"),
      todayMix:      gl.getUniformLocation(lightProg, "u_todayMix"),
      reducedMotion: gl.getUniformLocation(lightProg, "u_reducedMotion"),
      selectedIdx:   gl.getUniformLocation(lightProg, "u_selectedIdx"),
      knowMix:       gl.getUniformLocation(lightProg, "u_knowMix"),
      splitX:        gl.getUniformLocation(lightProg, "u_splitX"),
    };

    // Reusable typed arrays for arrow uniform uploads (zero GC)
    const vEndArr  = new Float32Array(MAX_ARROW_VOLLEYS * 4);
    const vMetaArr = new Float32Array(MAX_ARROW_VOLLEYS * 4);

    const STEP8_HACK_STATIONS = [
      [336209, 671372, 335960, 671385],
      [336209, 671260, 335960, 671285],
      [336072, 671489, 335945, 671425],
    ];
    const STEP8_INSHORE_SHIPS = (S.FLEET_65 || []).filter((sh) => sh.id < 6);

    function packShots(shots, filmT) {
      let qCount = 0;
      let arrowVolleyCount = 0;
      vMetaArr.fill(0);

      const flashedGunIds = new Set();
      let hasHackbutFlash = false;
      let hasShipFlash = false;
      let distinctFlashCount = 0;

      function pushQuad(p0e, p0n, p1e, p1n, wM, rM, rot, extra, kind, inten, seed, segU) {
        if (qCount >= MAX_SHOT_QUADS) return;
        const o = qCount * 12;
        shotBuf[o + 0]  = p0e;
        shotBuf[o + 1]  = p0n;
        shotBuf[o + 2]  = p1e;
        shotBuf[o + 3]  = p1n;
        shotBuf[o + 4]  = wM;
        shotBuf[o + 5]  = rM;
        shotBuf[o + 6]  = rot;
        shotBuf[o + 7]  = extra;
        shotBuf[o + 8]  = kind;
        shotBuf[o + 9]  = inten;
        shotBuf[o + 10] = seed;
        shotBuf[o + 11] = segU;
        qCount++;
      }

      for (let i = 0; i < shots.length; i++) {
        const s = shots[i];
        const k = s.kind;
        const fe = s.fromE - ORIGIN_E;
        const fn = s.fromN - ORIGIN_N;
        const te = s.toE - ORIGIN_E;
        const tn = s.toN - ORIGIN_N;

        if (k === "arrow" || k === "arrows") {
          if (arrowVolleyCount < MAX_ARROW_VOLLEYS) {
            const o = arrowVolleyCount * 4;
            vEndArr[o + 0]  = fe;
            vEndArr[o + 1]  = fn;
            vEndArr[o + 2]  = te;
            vEndArr[o + 3]  = tn;
            vMetaArr[o + 0] = s.u;
            vMetaArr[o + 1] = s.spread || 130.0;
            vMetaArr[o + 2] = s.seed || 0.5;
            vMetaArr[o + 3] = 1.0;
            arrowVolleyCount++;
          }
          continue;
        }

        const isCannon = (k === "galley" || k === "hillgun" || k === "cannon" || k === "ship");
        const isHackbut = (k === "hackbut");
        if (!isCannon && !isHackbut) continue;

        const dirAng = Math.atan2(tn - fn, te - fe);
        const dist = Math.hypot(te - fe, tn - fn);
        const shotAge = (typeof s.t0 === "number") ? (filmT - s.t0) : (s.u * (s.duration || 1.0));

        if (isHackbut) {
          // Staccato volley of crisp hand-etched #FFC867 muzzle flashes + flat tracer streaks
          const spread = s.spread || 60.0;
          const nSub = 5;
          const hackWin = 0.62;
          let volleyFlashed = false;
          for (let j = 0; j < nSub; j++) {
            const f = (j / (nSub - 1) - 0.5) * spread;
            const subSeed = ((s.seed * 7.31 + j * 0.37) % 1 + 1) % 1;
            const offE = -Math.sin(dirAng) * f;
            const offN =  Math.cos(dirAng) * f;
            const subAge = shotAge - j * 0.055;
            const extFlash = (subAge >= 0 && subAge < hackWin)
              ? Math.pow(1.0 - subAge / hackWin, 1.35)
              : 0.0;
            const fInt = Math.max(s.flash || 0, extFlash);
            if (fInt > 0.01) {
              pushQuad(fe + offE, fn + offN, 0, 0, 0, (22.0 + subSeed * 7.0) * (0.85 + 0.25 * fInt), dirAng, 0, 0.0, fInt, subSeed, 0);
              volleyFlashed = true;
            }
            if (s.u > 0.01 && s.u < 0.99) {
              const u0 = Math.max(0.0, s.u - 0.38);
              const u1 = s.u;
              const a0e = fe + offE + (te - fe) * u0;
              const a0n = fn + offN + (tn - fn) * u0 + 4.0 * u0 * (1.0 - u0) * 16.0;
              const a1e = fe + offE + (te - fe) * u1;
              const a1n = fn + offN + (tn - fn) * u1 + 4.0 * u1 * (1.0 - u1) * 16.0;
              pushQuad(a0e, a0n, a1e, a1n, 1.8, 0, 0, 0, 1.0, 0.72, subSeed, 1.0);
            }
          }
          if (volleyFlashed) {
            hasHackbutFlash = true;
            distinctFlashCount++;
          }
          continue;
        }

        // Cannon / Galley / Ship: tight, punchy hand-etched #FFC867 flame burst (55-75m world full span)
        const bloomWin = (k === "galley" || k === "ship") ? 0.76 : 0.70;
        const extFlash = (shotAge >= 0 && shotAge < bloomWin)
          ? Math.pow(1.0 - shotAge / bloomWin, 1.32)
          : 0.0;
        const flashInt = Math.max(s.flash || 0, extFlash);
        if (flashInt > 0.01) {
          const flashHalfM = (k === "galley" || k === "ship") ? 36.0 : 32.5;
          pushQuad(fe, fn, 0, 0, 0, flashHalfM * (0.84 + 0.24 * flashInt), dirAng, 0, 0.0, flashInt, s.seed, 0);
          if (s.gunId >= 0) flashedGunIds.add(s.gunId);
          if (k === "ship") hasShipFlash = true;
          distinctFlashCount++;
        }

        // Curved parabolic inked shot arc (5 connected chord segments) + racing ground shadow trace
        if (s.u > 0.01 && s.u < 1.0) {
          const peakH = Math.min(210.0, 68.0 + dist * 0.11);
          const uTail = Math.max(0.0, s.u - 0.34);
          const segs = 5;
          for (let si = 0; si < segs; si++) {
            const f0 = si / segs;
            const f1 = (si + 1) / segs;
            const ua = uTail + (s.u - uTail) * f0;
            const ub = uTail + (s.u - uTail) * f1;
            const g0e = fe + (te - fe) * ua, g0n = fn + (tn - fn) * ua;
            const g1e = fe + (te - fe) * ub, g1n = fn + (tn - fn) * ub;
            const h0 = 4.0 * ua * (1.0 - ua) * peakH;
            const h1 = 4.0 * ub * (1.0 - ub) * peakH;
            // Ground shadow trace
            pushQuad(g0e, g0n, g1e, g1n, 2.6, 0, 0, 0, 2.0, 0.75, s.seed, f1);
            // Airborne inked parabolic trajectory + roundshot tip on final segment
            pushQuad(g0e, g0n + h0, g1e, g1n + h1, 3.0, 0, 0, 0, 1.0, 0.95, s.seed, f1);
          }
        }

        // Earth clod burst (land) or concentric water ring splash (shore/water) on impact!
        if (s.impact > 0.01) {
          const coastN = S.coastNorthAt ? S.coastNorthAt(s.toE) : 673200.0;
          const isWater = (s.toN > coastN - 42.0) || (k === "galley" && s.seed > 0.62);
          const splashRad = (k === "galley" ? 64.0 : 52.0) * (0.65 + 0.55 * (1.0 - s.impact * 0.4));
          pushQuad(te, tn, 0, 0, 0, splashRad, s.seed * 6.28318, 0, isWater ? 4.0 : 3.0, s.impact, s.seed, 0);
        }
      }

      // Deterministic rolling Step 8 cannonade flashes (T = 227.0..268.8) so 2-4 crisp #FFC867 flashes
      // visibly ignite across the 15 hill guns, hackbut line, and ships at every instant!
      if (filmT >= 227.0 && filmT <= 268.8) {
        const guns = S.HILL_GUNS_15 || [];
        // 1) Staggered hill-gun battery flashes (skip any barrel already flashing from st.shots)
        for (let gi = 0; gi < guns.length && distinctFlashCount < 4; gi++) {
          const gun = guns[gi];
          if (filmT < gun.openT || flashedGunIds.has(gun.id)) continue;
          const period = 4.65 + (gi % 5) * 0.37;
          const phase = ((filmT - gun.openT - 1.45 - gi * 0.93) % period + period) % period;
          const win = 0.60;
          if (phase < win) {
            const fInt = Math.pow(1.0 - phase / win, 1.32);
            const gAng = Math.atan2(gun.aimN - gun.n, gun.aimE - gun.e);
            const fSeed = ((gi * 0.37 + Math.floor((filmT - gun.openT) / period) * 0.19) % 1 + 1) % 1;
            pushQuad(
              gun.e - ORIGIN_E,
              gun.n - ORIGIN_N,
              0, 0, 0,
              32.0 * (0.84 + 0.24 * fInt),
              gAng,
              0,
              0.0,
              fInt,
              fSeed,
              0
            );
            flashedGunIds.add(gun.id);
            distinctFlashCount++;
          }
        }

        // 2) Rolling staccato hackbut/Gamboa flashes along the ditch edge (T = 231.0..268.0)
        if (!hasHackbutFlash && filmT >= 231.0 && filmT <= 268.0) {
          for (let hi = 0; hi < STEP8_HACK_STATIONS.length && distinctFlashCount < 5; hi++) {
            const [he, hn, te, tn] = STEP8_HACK_STATIONS[hi];
            const period = 2.15 + hi * 0.41;
            const phase = ((filmT - 231.0 - hi * 0.72) % period + period) % period;
            const win = 0.58;
            if (phase < win) {
              const fInt = Math.pow(1.0 - phase / win, 1.28);
              const hAng = Math.atan2(tn - hn, te - he);
              const cycle = Math.floor((filmT - 231.0) / period);
              for (let j = 0; j < 2; j++) {
                const subSeed = ((cycle * 0.43 + hi * 0.29 + j * 0.37) % 1 + 1) % 1;
                const spreadOff = (subSeed - 0.5) * 68.0;
                const offE = -Math.sin(hAng) * spreadOff;
                const offN =  Math.cos(hAng) * spreadOff;
                pushQuad(
                  he - ORIGIN_E + offE,
                  hn - ORIGIN_N + offN,
                  0, 0, 0,
                  (23.0 + subSeed * 6.0) * (0.85 + 0.24 * fInt),
                  hAng,
                  0,
                  0.0,
                  fInt,
                  subSeed,
                  0
                );
              }
              hasHackbutFlash = true;
              distinctFlashCount++;
              break;
            }
          }
        }

        // 3) Periodic offshore ship broadside flash if none active from st.shots (T = 238.0..266.5)
        if (!hasShipFlash && filmT >= 238.0 && filmT <= 266.5 && distinctFlashCount < 4) {
          for (let si = 0; si < STEP8_INSHORE_SHIPS.length; si++) {
            const sh = STEP8_INSHORE_SHIPS[si];
            const period = 6.2 + si * 0.85;
            const phase = ((filmT - 238.0 - si * 1.35) % period + period) % period;
            const win = 0.62;
            if (phase < win) {
              const fInt = Math.pow(1.0 - phase / win, 1.30);
              const sAng = Math.atan2(671680 - sh.n, 335790 - sh.e);
              const sSeed = ((si * 0.31 + Math.floor(filmT / period) * 0.17) % 1 + 1) % 1;
              pushQuad(
                sh.e - ORIGIN_E,
                sh.n - ORIGIN_N,
                0, 0, 0,
                35.5 * (0.84 + 0.24 * fInt),
                sAng,
                0,
                0.0,
                fInt,
                sSeed,
                0
              );
              hasShipFlash = true;
              distinctFlashCount++;
              break;
            }
          }
        }

        // 4) Guarantee at least 2 distinct crisp flashes on Fa'side brow during peak cannonade (228..268)
        if (distinctFlashCount < 2 && guns.length > 0) {
          const baseIdx = Math.floor(filmT * 1.35) % guns.length;
          for (let k = 0; k < guns.length && distinctFlashCount < 2; k++) {
            const gi = (baseIdx + k * 5) % guns.length;
            const gun = guns[gi];
            if (filmT < gun.openT || flashedGunIds.has(gun.id)) continue;
            const subFrac = ((filmT * 1.35 + k * 0.47) % 1 + 1) % 1;
            const fInt = 0.62 + 0.38 * Math.sin(subFrac * Math.PI);
            const gAng = Math.atan2(gun.aimN - gun.n, gun.aimE - gun.e);
            pushQuad(
              gun.e - ORIGIN_E,
              gun.n - ORIGIN_N,
              0, 0, 0,
              31.5 * (0.85 + 0.24 * fInt),
              gAng,
              0,
              0.0,
              fInt,
              ((gi * 0.23 + k * 0.41) % 1),
              0
            );
            flashedGunIds.add(gun.id);
            distinctFlashCount++;
          }
        }
      }

      return { qCount, arrowVolleyCount };
    }

    return {
      lightCount: cachedLights.count,
      smokeCount: cachedSmoke.count,
      draw(proj, fbW, fbH, state, opts) {
        const o = opts || {};
        const dpr = o.dpr || Math.min(2, window.devicePixelRatio || 1);
        const cssW = fbW / dpr, cssH = fbH / dpr;
        const isPortrait = (o.isPortrait !== undefined ? o.isPortrait : (cssH > cssW * 1.05)) ? 1.0 : 0.0;
        const st = state || S.stateAt(62.0, cssW, cssH);
        const L = st.light || {};
        const T = st.T || 0.0;

        const knowMix = o.knowMix || 0.0;
        if (knowMix > 0.94) return;

        const pl = (o.noPlateClip || (cssW <= 300 && cssH <= 300))
          ? { left: 0, top: 0, right: cssW, bottom: cssH }
          : S.getPlateRect(cssW, cssH);

        const splitX = typeof o.splitX === "number" ? o.splitX : -1.0;
        const reducedMotion = o.reducedMotion ? 1.0 : 0.0;
        const wallTime = reducedMotion > 0.5 ? 0.0 : (o.wallTime || 0.0);
        const shVec = st.shadowVecWorld || [-1.0, -0.28];

        const relWest  = proj.west - ORIGIN_E;
        const relSouth = proj.south - ORIGIN_N;

        const shots = st.shots || [];
        const hasStep8Flashes = (T >= 227.0 && T <= 268.8);
        const hasSmokeWindow = (T >= 136.5 && T <= 156.0) || (T >= 225.8 && T <= 299.0);
        const lightsOpacity = L.lightsOpacity || 0.0;
        const hasLights = (T >= 317.0 && lightsOpacity > 0.004);

        if (!shots.length && !hasStep8Flashes && !hasSmokeWindow && !hasLights) return;

        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        let qCount = 0;
        let arrowVolleyCount = 0;
        if (shots.length > 0 || hasStep8Flashes) {
          const packed = packShots(shots, T);
          qCount = packed.qCount;
          arrowVolleyCount = packed.arrowVolleyCount;
        }

        // 1. Arrow Ground Shadow Sheet (races across Howe Mire UNDER smoke & airborne arrows!)
        if (arrowVolleyCount > 0) {
          gl.useProgram(arrowProg);
          gl.bindVertexArray(arrowVao);
          gl.uniform4f(uAr.bounds, relWest, relSouth, proj.spanE, proj.spanN);
          gl.uniform2f(uAr.res, fbW, fbH);
          gl.uniform4f(uAr.plate, pl.left, pl.top, pl.right, pl.bottom);
          gl.uniform1f(uAr.dpr, dpr);
          gl.uniform2f(uAr.shadowVec, shVec[0], shVec[1]);
          gl.uniform1f(uAr.knowMix, knowMix);
          gl.uniform1f(uAr.splitX, splitX);
          gl.uniform4fv(uAr.vEnd, vEndArr);
          gl.uniform4fv(uAr.vMeta, vMetaArr);

          gl.uniform1f(uAr.pass, 0.0);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, arrowVolleyCount * ARROWS_PER_VOLLEY);
        }

        // 2. Pure-Clock Volumetric Advected Ink-Wash Smoke (15 hill guns, ships, hackbuts & Howe Mire canopy)
        if (hasSmokeWindow) {
          gl.useProgram(smokeProg);
          gl.bindVertexArray(smokeVao);
          gl.uniform4f(uSm.bounds, relWest, relSouth, proj.spanE, proj.spanN);
          gl.uniform2f(uSm.res, fbW, fbH);
          gl.uniform4f(uSm.plate, pl.left, pl.top, pl.right, pl.bottom);
          gl.uniform1f(uSm.dpr, dpr);
          gl.uniform1f(uSm.filmT, T);
          gl.uniform1f(uSm.smokeLevel, L.smokeLevel || 0.0);
          gl.uniform1f(uSm.knowMix, knowMix);
          gl.uniform1f(uSm.splitX, splitX);

          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, cachedSmoke.count);
        }

        // 3. Parabolic Shot Arcs, Ground Traces, Earth/Water Splashes & #FFC867 Muzzle Flashes (pierce smoke!)
        if (qCount > 0) {
          gl.useProgram(shotProg);
          gl.bindVertexArray(shotVao);
          gl.bindBuffer(gl.ARRAY_BUFFER, shotIbo);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, shotBuf.subarray(0, qCount * 12));

          gl.uniform4f(uSh.bounds, relWest, relSouth, proj.spanE, proj.spanN);
          gl.uniform2f(uSh.res, fbW, fbH);
          gl.uniform4f(uSh.plate, pl.left, pl.top, pl.right, pl.bottom);
          gl.uniform1f(uSh.dpr, dpr);
          gl.uniform1f(uSh.knowMix, knowMix);
          gl.uniform1f(uSh.splitX, splitX);

          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, qCount);
        }

        // 4. Airborne Parabolic Arrow Sheets (high over the smoke & shadows!)
        if (arrowVolleyCount > 0) {
          gl.useProgram(arrowProg);
          gl.bindVertexArray(arrowVao);
          gl.uniform1f(uAr.pass, 1.0);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, arrowVolleyCount * ARROWS_PER_VOLLEY);
        }

        // 5. All 8,200 Black Saturday Gold Lights (Steps 10 & 11 emotional climax!)
        if (hasLights) {
          const selIdx = (typeof o.selectedLightIdx === "number" && o.selectedLightIdx >= 0)
            ? o.selectedLightIdx
            : -1.0;

          gl.useProgram(lightProg);
          gl.bindVertexArray(lightVao);
          gl.uniform4f(uLi.bounds, relWest, relSouth, proj.spanE, proj.spanN);
          gl.uniform2f(uLi.res, fbW, fbH);
          gl.uniform4f(uLi.plate, pl.left, pl.top, pl.right, pl.bottom);
          gl.uniform1f(uLi.dpr, dpr);
          gl.uniform1f(uLi.portrait, isPortrait);
          gl.uniform1f(uLi.filmT, T);
          gl.uniform1f(uLi.wallTime, wallTime);
          gl.uniform1f(uLi.lightsOpacity, lightsOpacity);
          gl.uniform1f(uLi.todayMix, L.todayMix || 0.0);
          gl.uniform1f(uLi.reducedMotion, reducedMotion);
          gl.uniform1f(uLi.selectedIdx, selIdx);
          gl.uniform1f(uLi.knowMix, knowMix);
          gl.uniform1f(uLi.splitX, splitX);

          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, cachedLights.count);
        }

        // Cleanly restore VAO & blend state so gl-figures.js is never disturbed
        gl.bindVertexArray(null);
      },
    };
  }

  window.PinkieGLEffects = { createEffectsRenderer };
})();
