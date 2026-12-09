const NF_GLSL = `
  uniform float uTime;
  uniform vec3 uColBg;
  uniform vec3 uColGlow;
  uniform float uAspect;
  uniform vec2 uCenter;
  vec3 nfBase(vec2 uv) {
    return uColBg;
  }
`;

async function initNotFoundGlass(root) {
  const code = root.querySelector('.nf__code');
  const zero = root.querySelector('.nf__digit--zero');
  const fours = [...root.querySelectorAll('.nf__digit:not(.nf__digit--zero)')];
  if (!code || !zero || !window.WebGLRenderingContext) return false;

  let THREE, RoomEnvironment;
  try {
    THREE = await import('three');
    ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
    await Promise.race([document.fonts.load('400 100px Anton'), new Promise(r => setTimeout(r, 2500))]);
  } catch (e) { return false; }
  if (!root.isConnected) return false;

  const cv = document.createElement('canvas');
  cv.className = 'nf__glass';
  cv.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { return false; }
  root.prepend(cv);
  root.classList.add('nf--gl');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 768;
  const dpr = Math.min(devicePixelRatio, small ? 1 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);

  const U = {
    uBg:    { value: null },
    uRes:   { value: new THREE.Vector2(1, 1) },
    uTime:  { value: 0 },
    uColBg: { value: new THREE.Color() },
    uColFg: { value: new THREE.Color() },
    uColGlow: { value: new THREE.Color() },
    uAspect: { value: 1 },
    uCenter: { value: new THREE.Vector2(0.5, 0.5) },
    uFade:  { value: 0 },
  };

  const toColor = (ctx, str, fallback) => {
    ctx.fillStyle = '#000'; ctx.fillStyle = str || fallback;
    return new THREE.Color(ctx.fillStyle);
  };
  const cctx = document.createElement('canvas').getContext('2d');
  function readColors() {
    const cs = getComputedStyle(root);
    U.uColBg.value.copy(toColor(cctx, cs.getPropertyValue('--subpage-bg').trim(), '#1C1A17'));
    U.uColFg.value.copy(toColor(cctx, cs.getPropertyValue('--subpage-accent').trim(), '#ff6a2b'));
    U.uColGlow.value.copy(toColor(cctx, cs.getPropertyValue('--subpage-accent').trim(), '#ff6a2b'));
  }
  readColors();

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D uBg;
        uniform vec3 uColFg;
        uniform float uFade;
        ${NF_GLSL}
        void main() {
          vec3 base = nfBase(vUv);
          float a = texture2D(uBg, vUv).a * uFade;
          gl_FragColor = vec4(mix(base, uColFg, a), 1.0);
          #include <colorspace_fragment>
        }`,
    })
  );
  scene.add(plane);

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x000000, metalness: 0, roughness: 0.04, ior: 1.45,
    clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.8,
  });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uBg;
        uniform vec2 uRes;
        uniform vec3 uColFg;
        uniform float uFade;
        ${NF_GLSL}`)
      .replace('#include <opaque_fragment>', `
        {
          vec3 vdir = vec3(0.0, 0.0, 1.0);
          vec2 suv = gl_FragCoord.xy / uRes;
          vec3 rr = refract(-vdir, normal, 1.0 / 1.45);
          vec2 off = rr.xy * 0.3 * vec2(uRes.y / uRes.x, 1.0);
          vec3 base = nfBase(suv + off);
          vec3 tcol = vec3(
            mix(base.r, uColFg.r, texture2D(uBg, suv + off * 1.06).a * uFade),
            mix(base.g, uColFg.g, texture2D(uBg, suv + off).a * uFade),
            mix(base.b, uColFg.b, texture2D(uBg, suv + off * 0.94).a * uFade));
          float fr = pow(1.0 - clamp(dot(normal, vdir), 0.0, 1.0), 3.0);
          outgoingLight += tcol * (1.0 - clamp(0.1 + fr * 0.85, 0.0, 1.0));
        }
        #include <opaque_fragment>`);
  };

  const NU = 256, NV = 128, dirs = [];
  dirs.push([0, 0, -1]);
  for (let j = 1; j < NV; j++) {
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
  const donut = new THREE.Mesh(geo, mat);
  const holder = new THREE.Group();
  holder.add(donut);
  scene.add(holder);

  let W = 1, H = 1, tex, donutScale = 1;
  const intro = { s: 0 };
  function layout() {
    const r = root.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    const fs = parseFloat(getComputedStyle(code).fontSize);
    const font = `400 ${fs}px Anton, "Pretendard Variable", sans-serif`;

    const c = document.createElement('canvas');
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.font = font;
    const capH = g.measureText('4').actualBoundingBoxAscent;
    const dia = capH;
    zero.style.width = `${dia * 0.52}px`;

    const cr = code.getBoundingClientRect();
    const cy = cr.top - r.top + cr.height / 2;
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    fours.forEach(el => {
      const b = el.getBoundingClientRect();
      g.fillText('4', b.left - r.left + b.width / 2, cy + capH / 2);
    });
    if (tex) tex.dispose();
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.NoColorSpace;
    U.uBg.value = tex;

    const zb = zero.getBoundingClientRect();
    const zx = zb.left - r.left + zb.width / 2;
    holder.position.set(zx, H - cy, 0);
    donutScale = dia / 2 * 1.35;
    holder.scale.setScalar(donutScale * Math.max(0.0001, intro.s));
    plane.position.set(W / 2, H / 2, -dia);
    plane.scale.set(W, H, 1);
    U.uCenter.value.set(zx / W, 1 - cy / H);
    U.uAspect.value = W / H;

    camera.left = 0; camera.right = W; camera.top = H; camera.bottom = 0;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H, false);
    renderer.getDrawingBufferSize(U.uRes.value);
  }
  layout();

  let rz;
  const ro = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(layout, 100); });
  ro.observe(root);

  const mouse = { tx: 0, ty: 0 };
  const sp = { px: 0, py: 0, vx: 0, vy: 0 };
  const onMove = e => {
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  gsap.to(U.uFade, { value: 1, duration: 1, delay: 0.2, ease: 'power2.out' });
  gsap.to(intro, { s: 1, duration: 1.4, delay: 0.35, ease: 'back.out(1.5)' });

  let t = 0, last = performance.now(), colorAt = 0, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(root);

  function frame(now) {
    if (!root.isConnected) {
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      if (tex) tex.dispose();
      renderer.dispose();
      return;
    }
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (!reduce) t += dt;
    U.uTime.value = t;
    if (now - colorAt > 400) { colorAt = now; readColors(); }

    const K = 60, C = 6.5;
    const gx = mouse.ty * 0.3 + (reduce ? 0 : Math.sin(t * 0.7) * 0.06);
    const gy = mouse.tx * 0.4 + (reduce ? 0 : Math.sin(t * 0.5 + 1) * 0.09);
    sp.vx += ((gx - sp.px) * K - sp.vx * C) * dt; sp.vy += ((gy - sp.py) * K - sp.vy * C) * dt;
    sp.px += sp.vx * dt; sp.py += sp.vy * dt;
    holder.scale.setScalar(donutScale * Math.max(0.0001, intro.s));
    holder.rotation.set(sp.px, sp.py, 0);
    donut.rotation.z = t * 0.07;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return true;
}

const PageNotFound = {
  meta() {
    return { title: '404', description: '찾으시는 페이지가 없습니다.' };
  },

  render(path) {
    const safe = String(path).replace(/[<>&"]/g, '');
    return `
      <div class="subpage nf-page">
        <section class="nf">
          <p class="nf__label">PAGE NOT FOUND</p>
          <h1 class="nf__code" aria-label="404">
            <span class="nf__digit">4</span><span class="nf__digit nf__digit--zero">0</span><span class="nf__digit">4</span>
          </h1>
          <p class="nf__msg">길을 잘못 들었어요.<br>이 주소에는 아무것도 없습니다.</p>
          <p class="nf__path">${safe}</p>
        </section>
      </div>
    `;
  },

  init() {
    const root = document.querySelector('.nf');
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.nf__label', { y: 20, opacity: 0, duration: 0.6 })
      .from('.nf__msg, .nf__path', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 }, '-=0.1');

    initNotFoundGlass(root).then(ok => {
      if (ok) return;
      gsap.from('.nf__digit', { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' });
      gsap.to('.nf__digit--zero', { rotation: 360, duration: 14, ease: 'none', repeat: -1 });
    });
  },
};
