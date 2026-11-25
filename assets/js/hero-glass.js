// =============================
// Hero — 글라스 스파클 + 마우스 거리별 굵기 모션 텍스트
// Three.js는 import()로 지연 로드. 실패하면 기존 DOM 텍스트(.hero__tagline)를 그대로 보여줌
// =============================
async function initHeroGlass() {
  const hero    = document.querySelector('.hero');
  const title   = document.querySelector('.hero__title');
  const tagline = document.querySelector('.hero__tagline');
  if (!hero || !title || !tagline || !window.WebGLRenderingContext) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WMIN = 120, WMAX = 700;                       // 가변 폰트(Antonio, Anton 계열) 굵기 범위
  const FONT = (w, px) => `${Math.round(w / 10) * 10} ${px.toFixed(1)}px Antonio, Anton, "Arial Narrow", sans-serif`;
  let CAP = 0.73;                                     // 대문자 높이 비율 (폰트 로드 후 실측)
  const WEIGHT_MOTION = !matchMedia('(hover: none)').matches;   // 마우스 굵기 모션 (터치 기기에서는 끔)
  const PARALLAX_SPARKLE = 0.3, PARALLAX_TEXT = 0.12;   // 스크롤 한 화면당 이동량(화면 높이 대비). 클수록 속도 차이가 커짐
  const SPARKLE_ON = true;
  const LOW_SCALE = 1;

  let THREE, RoomEnvironment;
  try {
    THREE = await import('three');
    ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
    await Promise.race([document.fonts.load(FONT(WMAX, 100)), new Promise(r => setTimeout(r, 3000))]);
    const mg = document.createElement('canvas').getContext('2d');
    mg.font = FONT(WMAX, 100);
    const asc = mg.measureText('H').actualBoundingBoxAscent;
    if (asc > 30 && asc < 120) CAP = asc / 100;       // 실제 글자 높이로 줄 간격 계산
  } catch (e) { return; }

  const cv = document.createElement('canvas');
  cv.className = 'hero__glass';
  cv.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  } catch (e) { return; }
  hero.prepend(cv);                                   // 헤더 뒤까지 빛이 깔리도록 히어로 전체를 덮음
  hero.classList.add('hero--glass');

  const isSmall = () => innerWidth < 768;
  // 품질 단계(0 기본 → 3 최저): 프레임이 느리면 frame()이 자동으로 한 단계씩 낮춤
  let tier = 0;
  const pixelRatio = () => Math.min(devicePixelRatio, tier >= 1 || isSmall() ? 1 : 1.25);
  renderer.setPixelRatio(pixelRatio());
  renderer.toneMapping = THREE.NoToneMapping;         // 굴절된 배경과 직접 보이는 배경 색이 어긋나지 않게

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);       // 패럴랙스로 글자 평면이 움직여도 가장자리가 비지 않게 (배경색은 frame()에서 갱신)
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const FOV = 32, DIST = 6;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, DIST);

  // ── 글자 평면: 2D 캔버스에 직접 그려 텍스처로 쓰고 유리가 굴절시킴 ──
  // 배경의 빛 덩어리는 셰이더에서 계산하고, 글자는 캔버스의 알파(coverage)만 텍스처로 써서 색을 입힘.
  // 스파클의 굴절 샘플링도 같은 함수(BG_GLSL)를 써서, 빛과 글자가 함께 굴절되어 보임.
  const bgUniform    = { value: null };                      // 글자 coverage 텍스처(알파)
  const resUniform   = { value: new THREE.Vector2(1, 1) };
  const optUniform   = { value: new THREE.Vector3(0.1, 0.06, 1.45) };   // x: 굴절 세기, y: 색수차, z: ior
  const shiftUniform = { value: new THREE.Vector2() };                // 글자 평면이 패럴랙스로 움직인 만큼 샘플링 위치 보정
  const timeUniform  = { value: 0 };
  const mouseUniform = { value: new THREE.Vector2(0.5, 0.5) };        // 0~1, y는 위쪽이 1
  const colBg = { value: new THREE.Color() }, colFg = { value: new THREE.Color() }, colGlow = { value: new THREE.Color() };
  const GLOW_SIZE = 2.0, GLOW_MIX = 0.0, GLOW_CORE = 0.0;   // 라이트 끔 (다시 켜려면 0.26 / 0.1 정도로)                // 빛 크기(최대) / 포인트 컬러가 배경에 섞이는 최대 비율
  // 빛 덩어리는 1/4 해상도 렌더 타깃에 따로 그려 두고(부드러운 그라데이션이라 해상도 차이가 안 보임),
  // 글자 평면과 스파클 굴절은 그 텍스처를 샘플링만 함 → 풀스크린 연산량이 약 1/16
  const GLOW_ON = GLOW_MIX > 0 || GLOW_CORE > 0;
  const aspectUniform = { value: 1 };
  const glowUniform = { value: null };
  const BG_GLSL = `
    uniform sampler2D uBg;
    uniform sampler2D uGlow;
    uniform vec2 uRes;
    uniform vec3 uColFg;
    uniform vec3 uColBg;
    vec3 hgBase(vec2 uv) { return ${GLOW_ON ? 'texture2D(uGlow, uv).rgb' : 'uColBg'}; }`;
  const glowMat = new THREE.ShaderMaterial({
    uniforms: { uTime: timeUniform, uMouse: mouseUniform, uColBg: colBg, uColGlow: colGlow, uAspect: aspectUniform },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform vec3 uColBg;
      uniform vec3 uColGlow;
      uniform float uAspect;
      void main() {
        vec2 p = vUv;
        float t = uTime * 0.25;
        vec2 c1 = vec2(0.72 + 0.10 * sin(t * 1.1),       0.62 + 0.12 * cos(t * 0.9));
        vec2 c2 = vec2(0.28 + 0.12 * cos(t * 0.8 + 1.3), 0.48 + 0.10 * sin(t * 1.2 + 0.4));
        vec2 c3 = vec2(0.52 + 0.16 * sin(t * 0.6 + 2.1), 0.30 + 0.08 * cos(t * 1.0 + 1.0));
        float s = 0.045 * ${GLOW_SIZE.toFixed(2)};
        vec2 a = (p - c1) * vec2(uAspect, 1.0);
        float g = exp(-dot(a, a) / s) * 0.85;
        a = (p - c2) * vec2(uAspect, 1.0); g += exp(-dot(a, a) / (s * 0.9)) * 0.55;
        a = (p - c3) * vec2(uAspect, 1.0); g += exp(-dot(a, a) / (s * 1.3)) * 0.45;
        a = (p - uMouse) * vec2(uAspect, 1.0); g += exp(-dot(a, a) / (0.03 * ${GLOW_SIZE.toFixed(2)})) * 1.1;
        vec3 c = mix(uColBg, uColGlow, clamp(g, 0.0, 1.0) * ${GLOW_MIX.toFixed(2)});
        c += uColGlow * pow(clamp(g - 0.6, 0.0, 1.0), 2.0) * ${GLOW_CORE.toFixed(2)};
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  const glowRT = new THREE.WebGLRenderTarget(64, 36, {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
    type: (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'))
      ? THREE.HalfFloatType : THREE.UnsignedByteType,   // 어두운 그라데이션 띠 방지
  });
  glowUniform.value = glowRT.texture;
  const glowScene = new THREE.Scene();
  const glowQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat);
  glowQuad.frustumCulled = false;
  glowScene.add(glowQuad);
  const glowCam = new THREE.Camera();
  const textMat = new THREE.ShaderMaterial({
    uniforms: { uBg: bgUniform, uGlow: glowUniform, uRes: resUniform, uColFg: colFg, uColBg: colBg },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv;\n${BG_GLSL}
      void main() {
        float a = texture2D(uBg, vUv).a;
        gl_FragColor = vec4(mix(hgBase(vUv), uColFg, a), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), textMat);
  plane.position.z = -1;
  scene.add(plane);
  let viewH = 1;                                      // 글자 평면 깊이에서의 화면 높이(월드 단위)

  const NAME = [tagline.textContent.trim().replace(/\s+/g, ' ')];   // 이름 전체를 한 줄로
  const letters = [];
  NAME.forEach((line, li) => [...line].forEach(ch => letters.push({ ch, li, cur: WMAX, tgt: WMAX, x: 0, w: 0, cy: 0 })));

  let atlas = null, textRT = null, TW = 0, TH = 0, fs = 100, bases = [], pad = 30;
  let colors = { bg: '', fg: '', accent: '' }, dirty = true, lastColorRead = 0;
  const bgEls = [document.querySelector('main'), document.body, document.documentElement];

  // 스크롤 색상 리빌(GSAP)이 main 배경과 tagline 글자색을 바꾸므로 매 프레임 읽어서 따라감
  function readColors() {
    let bg = '#000';
    for (const el of bgEls) {
      const c = el && getComputedStyle(el).backgroundColor;
      if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) { bg = c; break; }
    }
    return {
      bg,
      fg: getComputedStyle(tagline).color,
      accent: getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || bg,
    };
  }

  const FONT1 = (w, px) => `${Math.round(w)} ${px.toFixed(1)}px Antonio, Anton, "Arial Narrow", sans-serif`;
  const LEVELS = WEIGHT_MOTION ? 15 : 2;
  const wAt = k => WMIN + (WMAX - WMIN) * k / (LEVELS - 1);
  const mctx = document.createElement('canvas').getContext('2d');
  const glyphChars = [...new Set(NAME.join(''))];
  const drawChars = glyphChars.filter(c => c.trim());
  const rowOf = Object.fromEntries(drawChars.map((c, i) => [c, i]));
  const vis = letters.filter(L => L.ch.trim());

  const igeo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  igeo.index = quad.index;
  igeo.setAttribute('position', quad.getAttribute('position'));
  const mkAttr = n => new THREE.InstancedBufferAttribute(new Float32Array(vis.length * n), n).setUsage(THREE.DynamicDrawUsage);
  const aRect = mkAttr(4), aLo = mkAttr(4), aHi = mkAttr(4), aF = mkAttr(1);
  igeo.setAttribute('aRect', aRect); igeo.setAttribute('aLo', aLo); igeo.setAttribute('aHi', aHi); igeo.setAttribute('aF', aF);
  igeo.instanceCount = vis.length;
  const glyphMat = new THREE.ShaderMaterial({
    uniforms: { uAtlas: { value: null }, uView: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `
      attribute vec4 aRect;
      attribute vec4 aLo;
      attribute vec4 aHi;
      attribute float aF;
      uniform vec2 uView;
      varying vec2 vLo;
      varying vec2 vHi;
      varying float vF;
      void main() {
        vec2 t = position.xy + 0.5;
        vec2 p = aRect.xy + t * aRect.zw;
        gl_Position = vec4(p / uView * 2.0 - 1.0, 0.0, 1.0);
        vLo = aLo.xy + t * aLo.zw;
        vHi = aHi.xy + t * aHi.zw;
        vF = aF;
      }`,
    fragmentShader: `
      uniform sampler2D uAtlas;
      varying vec2 vLo;
      varying vec2 vHi;
      varying float vF;
      void main() {
        float a = mix(texture2D(uAtlas, vLo).a, texture2D(uAtlas, vHi).a, vF);
        gl_FragColor = vec4(1.0, 1.0, 1.0, a);
      }`,
    transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  });
  const glyphMesh = new THREE.Mesh(igeo, glyphMat);
  glyphMesh.frustumCulled = false;
  const glyphScene = new THREE.Scene();
  glyphScene.add(glyphMesh);
  const glyphCam = new THREE.Camera();

  function buildAtlas(fsA) {
    const maxTex = renderer.capabilities.maxTextureSize;
    let gs = LOW_SCALE, gpx, ap, adv, ascent, descent, cellW, cellH, AW, AH;
    for (let tries = 0; tries < 8; tries++) {
      gpx = fsA * gs;
      ap = Math.ceil(gpx * 0.05) + 1;
      adv = {};
      let maxAdv = 0;
      glyphChars.forEach(ch => {
        adv[ch] = [];
        for (let k = 0; k < LEVELS; k++) {
          mctx.font = FONT1(wAt(k), gpx);
          const a = mctx.measureText(ch).width;
          adv[ch].push(a);
          if (a > maxAdv) maxAdv = a;
        }
      });
      mctx.font = FONT1(WMAX, gpx);
      const mt = mctx.measureText('Hg');
      ascent = Math.ceil(mt.fontBoundingBoxAscent || gpx * 0.95);
      descent = Math.ceil(mt.fontBoundingBoxDescent || gpx * 0.3);
      cellW = Math.ceil(maxAdv) + ap * 2;
      cellH = ascent + descent + 4;
      AW = cellW * LEVELS; AH = cellH * Math.max(1, drawChars.length);
      if (AW <= maxTex && AH <= maxTex) break;
      gs *= 0.85;
    }
    const c = document.createElement('canvas');
    c.width = AW; c.height = AH;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    drawChars.forEach((ch, r) => {
      for (let k = 0; k < LEVELS; k++) {
        g.font = FONT1(wAt(k), gpx);
        g.fillText(ch, k * cellW + ap, r * cellH + 2 + ascent);
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
    return { tex, adv, ap, ascent, cellW, cellH, AW, AH, gs, fsA };
  }

  function setupText() {
    TW = hero.clientWidth; TH = hero.clientHeight;
    if (!TW || !TH) return false;
    textRT && textRT.dispose();
    textRT = new THREE.WebGLRenderTarget(Math.max(1, Math.round(TW * LOW_SCALE)), Math.max(1, Math.round(TH * LOW_SCALE)), {
      depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    });
    bgUniform.value = textRT.texture;
    glyphMat.uniforms.uView.value.set(TW, TH);

    pad = isSmall() ? 20 : 30;
    mctx.font = FONT(WMAX, 100);
    const longest = Math.max(...NAME.map(l => [...l].reduce((a, c) => a + mctx.measureText(c).width, 0)));
    fs = (TW - pad * 2) / longest * 100;
    const n = NAME.length, gap = () => fs * 0.07;
    const total = () => n * CAP * fs + (n - 1) * gap();
    if (total() > TH * 0.84) fs *= (TH * 0.84) / total();
    const top = (TH - total()) / 2;
    bases = NAME.map((_, i) => top + CAP * fs + i * (CAP * fs + gap()));

    const fsA = Math.max(16, Math.round(fs));
    if (!atlas || atlas.fsA !== fsA) {
      atlas && atlas.tex.dispose();
      atlas = buildAtlas(fsA);
      glyphMat.uniforms.uAtlas.value = atlas.tex;
    }
    dirty = true;
    return true;
  }

  const mouse = { x: -9999, y: -9999 }, m = { x: 0, y: 0 };
  const sigmaK = 0.17;

  function updateLetters(dt) {
    if (!WEIGHT_MOTION) return;
    const sigma = sigmaK * TW;
    let changed = false;
    letters.forEach(L => {
      const d2 = (mouse.x - (L.x + L.w / 2)) ** 2 + (mouse.y - L.cy) ** 2;
      L.tgt = WMAX - (WMAX - WMIN) * Math.exp(-d2 / (2 * sigma * sigma));
      L.cur += (L.tgt - L.cur) * Math.min(1, dt * 9);
      if (L.drawn === undefined || Math.abs(L.cur - L.drawn) > 0.3) changed = true;
    });
    if (changed) dirty = true;
  }

  function levelOf(w) {
    const t = Math.min(LEVELS - 1, Math.max(0, (w - WMIN) / (WMAX - WMIN) * (LEVELS - 1)));
    const k0 = Math.min(LEVELS - 2, Math.floor(t));
    return [k0, Math.min(1, Math.max(0, t - k0))];
  }

  function drawText() {
    const A = atlas;
    const u = fs / (A.fsA * A.gs);
    NAME.forEach((_, li) => {
      const row = letters.filter(L => L.li === li);
      row.forEach(L => {
        const [k0, f] = levelOf(L.cur);
        const a = A.adv[L.ch];
        L.w = (a[k0] * (1 - f) + a[k0 + 1] * f) * u - fs * 0.03;
      });
      const total = row.reduce((s, L) => s + L.w, 0);
      let x = NAME.length === 1 ? (TW - total) / 2
            : li % 2 === 0 ? pad : TW - pad - total;
      row.forEach(L => {
        L.x = x; L.cy = bases[li] - CAP * fs / 2;
        x += L.w;
      });
    });
    vis.forEach((L, i) => {
      const [k0, f] = levelOf(L.cur);
      const r = rowOf[L.ch];
      const cellTop = bases[L.li] - (2 + A.ascent) * u;
      aRect.setXYZW(i, L.x - A.ap * u, TH - (cellTop + A.cellH * u), A.cellW * u, A.cellH * u);
      const v0 = 1 - (r + 1) * A.cellH / A.AH, dv = A.cellH / A.AH, du = A.cellW / A.AW;
      aLo.setXYZW(i, k0 * du, v0, du, dv);
      aHi.setXYZW(i, (k0 + 1) * du, v0, du, dv);
      aF.setX(i, f);
      L.drawn = L.cur;
    });
    aRect.needsUpdate = aLo.needsUpdate = aHi.needsUpdate = aF.needsUpdate = true;
    renderer.setRenderTarget(textRT);
    renderer.setClearColor(0x000000, 0);
    renderer.render(glyphScene, glyphCam);
    renderer.setRenderTarget(null);
  }

  // ── 4각 스파클 (글라스) ──
  // transmission(장면을 한 번 더 그리는 진짜 투과)은 너무 무거워서, 글자 텍스처를 표면 법선으로 비틀어 샘플링하는 가짜 굴절로 대체.
  // 표면 자체는 색을 검게 두고 반사(env·clearcoat)만 PBR로 계산, 굴절된 글자 색을 프레넬 비율로 더함.
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x000000, metalness: 0, roughness: 0.04, ior: 1.45,
    clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.8,
  });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {
      uBg: bgUniform, uGlow: glowUniform, uRes: resUniform, uOpt: optUniform, uShift: shiftUniform, uColFg: colFg, uColBg: colBg,
    });
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + BG_GLSL + '\nuniform vec3 uOpt;\nuniform vec2 uShift;')
      .replace('#include <opaque_fragment>', `
        {
          vec3 vdir = normalize(vViewPosition);
          vec2 suv = gl_FragCoord.xy / uRes - uShift;
          vec3 rr = refract(-vdir, normal, 1.0 / uOpt.z);
          vec2 off = rr.xy * uOpt.x * vec2(uRes.y / uRes.x, 1.0);
          vec3 base = hgBase(suv + off);                       // 굴절된 위치의 빛 덩어리 색
          vec3 tcol = vec3(
            mix(base.r, uColFg.r, texture2D(uBg, suv + off * (1.0 + uOpt.y)).a),
            mix(base.g, uColFg.g, texture2D(uBg, suv + off).a),
            mix(base.b, uColFg.b, texture2D(uBg, suv + off * (1.0 - uOpt.y)).a));
          float fr = pow(1.0 - clamp(dot(normal, vdir), 0.0, 1.0), 3.0);
          outgoingLight += tcol * (1.0 - clamp(0.1 + fr * 0.85, 0.0, 1.0));
        }
        #include <opaque_fragment>`);
  };
  const NU = 256, NV = 128, dirs = [];
  dirs.push([0, 0, -1]);
  for (let j = 1; j < NV; j++) {                       // 축 근처에 정점을 몰아서 끝이 매끈하게
    const sv = (j / NV) * 2 - 1;
    const e = (Math.PI / 2) * (0.14 * sv + 0.86 * sv * sv * sv) * 0.999;
    for (let i = 0; i < NU; i++) {
      const psi = (i / NU) * Math.PI * 2, phi = psi - (0.86 / 4) * Math.sin(4 * psi);
      dirs.push([Math.cos(e) * Math.cos(phi), Math.cos(e) * Math.sin(phi), Math.sin(e)]);
    }
  }
  dirs.push([0, 0, 1]);
  const NP = dirs.length, pos = new Float32Array(NP * 3), idx = [];
  const ring = j => 1 + (j - 1) * NU;
  for (let i = 0; i < NU; i++) {
    const n = (i + 1) % NU;
    idx.push(0, ring(1) + n, ring(1) + i);
    for (let j = 1; j < NV - 1; j++) {
      const a = ring(j) + i, b = ring(j) + n, c = ring(j + 1) + i, d = ring(j + 1) + n;
      idx.push(a, b, c, b, d, c);
    }
    idx.push(NP - 1, ring(NV - 1) + i, ring(NV - 1) + n);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  // 반경 r = (Σ soft(|d_i|)^a)^(-1/a): a<1 이면 옆면이 안쪽으로 휘고, soft-abs 로 끝이 둥글어짐
  (function shape(a, t, bl) {
    const e = 0.004 + 0.22 * bl * bl;
    const soft = u => Math.pow(u * u + e * e, a / 2) - Math.pow(e, a);
    const rad = (x, y, z) => Math.pow(soft(Math.abs(x)) + soft(Math.abs(y)) + soft(Math.abs(z) / t), -1 / a);
    const norm = 1 / rad(1, 0, 0);
    for (let k = 0; k < NP; k++) {
      const [x, y, z] = dirs[k], r = rad(x, y, z) * norm;
      pos[k * 3] = x * r; pos[k * 3 + 1] = y * r; pos[k * 3 + 2] = z * r;
    }
    geo.computeVertexNormals(); geo.computeBoundingSphere();
  })(0.6, 0.34, 0.65);
  const sparkle = new THREE.Mesh(geo, mat);
  const holder = new THREE.Group(); holder.add(sparkle); holder.visible = SPARKLE_ON; scene.add(holder);   // 중앙 고정

  function resize() {
    if (!setupText()) return;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(TW, TH, false);
    renderer.getDrawingBufferSize(resUniform.value);
    glowRT.setSize(Math.max(32, Math.ceil(TW / 4)), Math.max(18, Math.ceil(TH / 4)));
    aspectUniform.value = TW / TH;
    camera.aspect = TW / TH; camera.updateProjectionMatrix();
    viewH = 2 * (DIST + 1) * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    plane.scale.set(viewH * camera.aspect, viewH, 1);
  }
  let rzTimer;
  new ResizeObserver(() => { clearTimeout(rzTimer); rzTimer = setTimeout(resize, 100); }).observe(hero);

  // ── 입력: 마우스 위치(글자 굵기)와 기울기 ──
  const clearPointer = () => { mouse.x = mouse.y = -9999; m.x = m.y = 0; dirty = true; };
  window.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) return clearPointer();
    mouse.x = x; mouse.y = y;
    m.x = (x / r.width) * 2 - 1; m.y = -((y / r.height) * 2 - 1);
  }, { passive: true });
  document.addEventListener('pointerleave', clearPointer);
  window.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') clearPointer(); });

  const perf = { avg: 0.016, checkAt: performance.now() + 4000 };   // 시작 직후 로딩 구간은 측정에서 제외
  function setTier(n) {
    tier = n;
    if (n >= 1) { renderer.setPixelRatio(pixelRatio()); renderer.setSize(TW, TH, false); renderer.getDrawingBufferSize(resUniform.value); }   // 해상도 1배
    if (n >= 2) optUniform.value.y = 0;                                                        // 색수차 끔
    // 3단계는 frame()의 20fps 제한
  }

  if (isSmall()) { tier = 3; optUniform.value.y = 0; }   // 모바일은 처음부터 최저 단계(30fps, 색수차 끔, 해상도 1배)

  const s = { px: 0, py: 0, vx: 0, vy: 0 };
  let visible = false, last = performance.now(), t = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || !atlas) { last = now; return; }
    const raw = (now - last) / 1000;
    if (tier >= 3 && raw < 0.046) return;               // 최저 단계: 20fps로 제한
    last = now;
    const dt = Math.min(tier >= 3 ? 0.06 : 0.033, raw);
    if (!reduce) t += dt;

    // 적응형 품질: 평균 프레임이 20ms(50fps)보다 느리면 한 단계씩 낮춤 (모니터 주사율이 높으면 영향 없음)
    if (raw < 0.25) perf.avg += (raw - perf.avg) * 0.05;
    if (tier < 3 && now > perf.checkAt) {
      perf.checkAt = now + 1500;
      if (perf.avg > 0.02) { setTier(tier + 1); perf.avg = 0.016; perf.checkAt = now + 2500; }
    }

    if (now - lastColorRead > 80) {                       // getComputedStyle은 80ms마다만 (매 프레임 읽기 방지)
      lastColorRead = now;
      const c = readColors();
      if (c.bg !== colors.bg || c.fg !== colors.fg || c.accent !== colors.accent) {
        colors = c;
        scene.background.set(c.bg);
        colBg.value.set(c.bg); colFg.value.set(c.fg); colGlow.value.set(c.accent);   // 색은 uniform으로만 바꿈(글자 재그리기 불필요)
      }
    }
    timeUniform.value = t;
    mouseUniform.value.x += ((m.x + 1) / 2 - mouseUniform.value.x) * Math.min(1, dt * 4);   // 빛이 마우스를 부드럽게 따라옴
    mouseUniform.value.y += ((m.y + 1) / 2 - mouseUniform.value.y) * Math.min(1, dt * 4);
    updateLetters(dt);

    if (dirty) { drawText(); dirty = false; }

    // 스파클: 위치는 고정, 마우스 방향으로 기울어지는 각도만 스프링(놓으면 출렁)
    const K = 60, C = 6.5;
    const gx = -m.y * 0.2 + (reduce ? 0 : Math.sin(t * 0.7) * 0.05);
    const gy = m.x * 0.25 + (reduce ? 0 : Math.sin(t * 0.5 + 1) * 0.07);
    s.vx += ((gx - s.px) * K - s.vx * C) * dt; s.vy += ((gy - s.py) * K - s.vy * C) * dt;
    s.px += s.vx * dt; s.py += s.vy * dt;
    holder.rotation.set(s.px, s.py, 0);
    sparkle.rotation.z = t * 0.07;
    // 패럴랙스: 스크롤하면 스파클은 페이지보다 빨리 위로 올라가며 살짝 작아지고, 글자는 페이지보다 느리게 따라옴
    const p = reduce ? 0 : Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    plane.position.y = -p * viewH * PARALLAX_TEXT;
    shiftUniform.value.set(0, plane.position.y / viewH);
    holder.position.y = p * viewH * PARALLAX_SPARKLE;
    holder.scale.setScalar(1.15 * Math.min(1, camera.aspect * 0.9 + 0.35) * (1 - 0.18 * p));

    if (GLOW_ON) {
      renderer.setRenderTarget(glowRT);
      renderer.render(glowScene, glowCam);
      renderer.setRenderTarget(null);
    }
    renderer.render(scene, camera);
  }

  resize();
  requestAnimationFrame(frame);
}
