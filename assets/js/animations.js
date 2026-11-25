// =============================
// Hero 입장 애니메이션 (인트로 완료 후 호출)
// =============================
function initHeroEntrance() {
  gsap.from('.hero__box', {
    opacity: 0,
    scale: 0.96,
    duration: 1,
    ease: 'power3.out',
  });

  const header = document.querySelector('.header');
  const sparkleFxd = document.querySelector('.header__sparkle-fixed');
  if (sparkleFxd && header) {
    sparkleFxd.style.height = header.offsetHeight + 'px';
    syncSparklePosition();
    window.addEventListener('resize', () => {
      sparkleFxd.style.height = header.offsetHeight + 'px';
      syncSparklePosition();
    });
  }
}

// 헤더 nav가 비대칭 레이아웃(About/Works/토글)이라 sparkle의 실제 가로 위치가
// 뷰포트 중앙과 다름 — 인비저블 sparkle의 실측 위치를 fixed 트윈에 동기화
function syncSparklePosition() {
  const sparkle = document.querySelector('.header__sparkle');
  const sparkleFxd = document.querySelector('.header__sparkle-fixed');
  if (!sparkle || !sparkleFxd) return;
  const rect = sparkle.getBoundingClientRect();
  sparkleFxd.style.left = (rect.left + rect.width / 2) + 'px';
}

// =============================
// Header 입장 — 커튼 중간 지점(__onCurtainMid)에 맞춰 히어로 텍스트와 동일한 슬라이드+페이드
// =============================
let __headerRevealed = false;
function revealHeader() {
  if (__headerRevealed) return;
  __headerRevealed = true;

  const header = document.querySelector('.header');
  const sparkleFxd = document.querySelector('.header__sparkle-fixed');

  if (header) {
    gsap.fromTo([header, ...document.querySelectorAll('.header--accent')],
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power2.out' }
    );
  }
  if (sparkleFxd) {
    gsap.fromTo(sparkleFxd,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power2.out' }
    );
  }
  if (window.revealScrollbar) window.revealScrollbar();
}

// =============================
// About 가로 스크롤 마퀴
// =============================
function initAboutScroll() {
  const track = document.querySelector('.about__marquee-track');
  if (!track) return;

  gsap.to(track, {
    xPercent: -50,
    ease: 'none',
    scrollTrigger: {
      trigger: '.about',
      start: 'top top',
      end: '+=150%',
      scrub: 1,
      pin: true,
      anticipatePin: 1,
    },
  });
}

// =============================
// Works 타이틀 + 리스트 스크롤 리빌
// =============================
function initWorksReveal() {
  // 타이틀 글자 분리
  const label = document.querySelector('.works__label');
  if (label) {
    label.innerHTML = label.textContent.split('').map(ch =>
      `<span class="reveal-char"><span class="reveal-char__inner">${ch}</span></span>`
    ).join('');

    const chars = label.querySelectorAll('.reveal-char__inner');
    const titleTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.works',
        start: 'top 80%',
        end: 'top 40%',
        scrub: 1,
      }
    });
    chars.forEach((ch, i) => {
      titleTl.from(ch, { yPercent: 110, ease: 'none', duration: 1 }, i * 0.15);
    });
  }

  // 서브텍스트 클립마스크 우측 등장 (타이틀 완료 후)
  const sub = document.querySelector('.works__sub');
  if (sub) {
    gsap.from(sub, {
      x: -250,
      ease: 'none',
      scrollTrigger: {
        trigger: '.works',
        start: 'top 70%',
        end: 'top 40%',
        scrub: 1,
      }
    });
  }

  // 리스트 아이템 왼쪽 등장 (홈페이지 전용 — 서브페이지 .works__item과 분리)
  const items = document.querySelectorAll('#home-view .works__item');
  if (items.length) {
    const listTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#home-view .works__list',
        start: 'top 95%',
        end: 'center 60%',
        scrub: 1,
      }
    });
    items.forEach((item, i) => {
      listTl.from(item, { x: 150, ease: 'none', duration: 1, clearProps: 'transform' }, i * 0.12);
    });
  }
}

// =============================
// Footer Big 텍스트 — 높이 기준 fit
// =============================
function initFooterBig() {
  const top = document.querySelector('.footer__top');
  const big = document.querySelector('.footer__big');
  const footer = document.querySelector('.footer');
  if (!top || !big || !footer) return;

  function fit() {
    // JS 오버라이드 초기화 → CSS 기본값(50vh)으로 리플로우
    document.documentElement.style.removeProperty('--footer-height');

    // 텍스트 제거 후 footer__top 순수 높이 측정
    big.style.display = 'none';
    const availH = top.clientHeight;
    big.style.display = '';

    // CSS vw 기반 너비 제약값 측정
    big.style.fontSize = '';
    const cssSize = parseFloat(getComputedStyle(big).fontSize);

    // 높이와 너비 중 작은 쪽으로 확정
    big.style.fontSize = Math.min(availH, cssSize) + 'px';

    // offsetHeight 읽기 자체가 동기 reflow 강제 → rAF 불필요
    document.documentElement.style.setProperty('--footer-height', footer.offsetHeight + 'px');
    ScrollTrigger.refresh();
    if (window.__lenis) window.__lenis.resize();
  }

  fit();

  let raf;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(fit);
  });
}

// =============================
// Footer Big 텍스트 — 마우스 거리별 굵기 모션 (hero-glass.js와 같은 원리, DOM 글자 단위)
// =============================
function initFooterWeight() {
  const big = document.querySelector('.footer__big');
  if (!big) return;
  if (matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const WMIN = 120, WMAX = 700;

  // 글자 단위로 분리 — 마지막 글자 span(스파클 포함)은 구조를 유지한 채 텍스트 노드만 감싼다
  const wrap = node => {
    const frag = document.createDocumentFragment();
    [...node.textContent].forEach(ch => {
      const s = document.createElement('span');
      s.className = 'footer__ch';
      s.textContent = ch;
      frag.appendChild(s);
    });
    node.replaceWith(frag);
  };
  [...big.childNodes].forEach(n => {
    if (n.nodeType === 3) wrap(n);
    else if (n.classList && n.classList.contains('footer__last-letter')) {
      [...n.childNodes].forEach(c => { if (c.nodeType === 3) wrap(c); });
    }
  });

  const letters = [...big.querySelectorAll('.footer__ch')].map(el => ({ el, cur: WMAX }));
  const mouse = { x: -9999, y: -9999 };
  let raf = 0, last = 0;

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const sigma = 0.17 * big.getBoundingClientRect().width;
    let moving = false;
    const rects = letters.map(L => L.el.getBoundingClientRect());
    letters.forEach((L, i) => {
      const b = rects[i];
      const d2 = (mouse.x - (b.left + b.width / 2)) ** 2 + (mouse.y - (b.top + b.height / 2)) ** 2;
      const tgt = WMAX - (WMAX - WMIN) * Math.exp(-d2 / (2 * sigma * sigma));   // 마우스에 가까울수록 가늘게
      const dv = tgt - L.cur;
      if (Math.abs(dv) > 0.4) moving = true;
      L.cur += dv * Math.min(1, dt * 9);
      L.w = Math.round(L.cur / 10) * 10;
    });
    letters.forEach(L => {
      if (L.w !== L.prev) { L.el.style.fontVariationSettings = `"wght" ${L.w}`; L.prev = L.w; }
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  }

  document.addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    // 푸터가 화면에 드러났을 때만 동작
    const st = document.querySelector('.statement');
    if (st && st.getBoundingClientRect().top > innerHeight) return;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
  document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } });
}

// =============================
// About 텍스트 스크롤 spotlight
// =============================
function initAboutTextScroll() {
  // 타이틀 글자 분리 (works__label과 동일)
  const label = document.querySelector('.about-text__label');
  if (label) {
    label.innerHTML = label.textContent.split('').map(ch =>
      `<span class="reveal-char"><span class="reveal-char__inner">${ch}</span></span>`
    ).join('');

    const chars = label.querySelectorAll('.reveal-char__inner');
    const titleTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.about-text',
        start: 'top 80%',
        end: 'top 40%',
        scrub: 1,
      }
    });
    chars.forEach((ch, i) => {
      titleTl.from(ch, { yPercent: 110, ease: 'none', duration: 1 }, i * 0.15);
    });
  }

  const words = document.querySelectorAll('.about__word');
  if (!words.length) return;

  const total = words.length;

  ScrollTrigger.create({
    trigger: '.about-text',
    start: 'top 75%',
    end: '+=120%',
    scrub: 0.3,
    onUpdate: (self) => {
      const activePos = self.progress * (total + 6) - 4;
      words.forEach((word, i) => {
        const dist = Math.abs(i - activePos);
        const opacity = Math.max(0.15, Math.exp(-dist * dist * 0.7));
        gsap.set(word, { opacity });
      });
    },
  });
}

// =============================
// Hero 타이틀 스크롤 마스킹
// =============================
function initHeroTaglineScroll() {
  const title   = document.querySelector('.hero__title');
  const tagline = document.querySelector('.hero__tagline');
  if (!title || !tagline) return;

  function fitFontSize() {
    const cs    = getComputedStyle(tagline);
    const padH  = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const range = document.createRange();
    range.selectNodeContents(tagline);
    const textW  = range.getBoundingClientRect().width;
    const availW = title.clientWidth - padH;
    const curPx  = parseFloat(cs.fontSize);
    tagline.style.fontSize = ((curPx * availW / textW) / window.innerWidth * 100).toFixed(3) + 'vw';

    const titleH    = title.offsetHeight;
    const taglineH  = tagline.offsetHeight;
    const maxTaglineH = titleH - 40;
    if (taglineH > maxTaglineH && maxTaglineH > 0) {
      const newFontPx = parseFloat(getComputedStyle(tagline).fontSize) * (maxTaglineH / taglineH);
      tagline.style.fontSize = (newFontPx / window.innerWidth * 100).toFixed(3) + 'vw';
    }

  }

  document.fonts.ready.then(() => {
    fitFontSize();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(fitFontSize, 150);
    });
  });

  window.__heroTaglineRebuild = fitFontSize;
}

// =============================
// Footer Scale Reveal
// =============================
function initFooterScale() {
  const footer = document.querySelector('.footer');
  const statement = document.querySelector('.statement');
  if (!footer || !statement) return;

  const sparkle = document.querySelector('.footer__sparkle');
  let sparkleShown = false;
  if (sparkle) gsap.set(sparkle, { opacity: 0, scale: 0, rotation: -180 });

  gsap.fromTo(footer,
    { scale: 0.92, transformOrigin: 'center bottom' },
    {
      scale: 1,
      transformOrigin: 'center bottom',
      ease: 'none',
      scrollTrigger: {
        trigger: '.statement',
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          if (!sparkle) return;
          if (self.progress >= 0.85 && !sparkleShown) {
            sparkleShown = true;
            gsap.to(sparkle, { opacity: 1, scale: 1, rotation: 45, duration: 0.5, ease: 'back.out(2)' });
          } else if (self.progress < 0.85 && sparkleShown) {
            sparkleShown = false;
            gsap.to(sparkle, { opacity: 0, scale: 0, rotation: -180, duration: 0.3, ease: 'power2.in' });
          }
        },
      }
    }
  );
}

// =============================
// Footer — Hobby Popcorn
// =============================
function initHobbyPopcorn() {
  const btn = document.getElementById('hobbyBtn');
  const container = document.getElementById('hobbyPopcorn');
  if (!btn || !container || typeof Matter === 'undefined') return;

  const { Engine, Runner, Bodies, Body, World, Events } = Matter;

  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1;
  const runner = Runner.create();
  Runner.run(runner, engine);

  const isMobile = window.innerWidth <= 768;
  const S = isMobile ? 0.6 : 1;
  const ICONS = [
    `<img src="assets/images/netflix-icon.png" height="${Math.round(54*S)}" style="display:block;width:auto;">`,
    `<img src="assets/images/pepsi-icon.png" width="${Math.round(54*S)}" height="${Math.round(54*S)}" style="display:block;">`,
    `<img src="assets/images/hanwha-icon.svg" height="${Math.round(54*S)}" style="display:block;width:auto;">`,
    `<img src="assets/images/claude-icon.svg" width="${Math.round(54*S)}" height="${Math.round(54*S)}" style="display:block;">`,
    `<img src="assets/images/github-icon.png" width="${Math.round(54*S)}" height="${Math.round(54*S)}" style="display:block;">`,
    `<img src="assets/images/vscode-icon.svg" width="${Math.round(54*S)}" height="${Math.round(54*S)}" style="display:block;">`,
    `<img src="assets/images/chimchakman-icon.svg" width="${Math.round(44*S)}" height="${Math.round(44*S)}" style="display:block;">`,
    `<img src="assets/images/slack-icon.svg" width="${Math.round(44*S)}" height="${Math.round(44*S)}" style="display:block;">`,
    `<img src="assets/images/monster-icon.png" width="${Math.round(58*S)}" height="${Math.round(57*S)}" style="display:block;">`,
    `<img src="assets/images/notion-icon.svg" width="${Math.round(46*S)}" height="${Math.round(46*S)}" style="display:block;">`,
    `<img src="assets/images/youtube-icon.svg" height="${Math.round(32*S)}" style="display:block;width:auto;">`,
    `<img src="assets/images/obsidian-icon.svg" width="${Math.round(44*S)}" height="${Math.round(44*S)}" style="display:block;">`,
  ];
  const active = [];
  let statics = null;
  let floor = null;
  let floorOpen = false;
  const FLOOR_BURST_LIMIT = 40;

  function initStatics() {
    if (statics) return;
    const W = container.offsetWidth;
    const H = container.offsetHeight;
    const T = 80;
    floor = Bodies.rectangle(W / 2, H - 30 + T / 2, W + 200, T, { isStatic: true, friction: 0.7, restitution: 0.2 });
    statics = [
      floor,
      Bodies.rectangle(-T / 2, H / 2, T, H * 10, { isStatic: true }),
      Bodies.rectangle(W + T / 2, H / 2, T, H * 10, { isStatic: true }),
    ];
    World.add(engine.world, statics);
  }

  Events.on(engine, 'afterUpdate', () => {
    const limit = container.offsetHeight + 300;

    const now = performance.now();
    const POP_MS = 220;

    if (!floorOpen && active.length >= FLOOR_BURST_LIMIT) {
      floorOpen = true;
      World.remove(engine.world, floor);
      for (const { body } of active) {
        Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 8,
          y: -(2 + Math.random() * 3),
        });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.3);
      }
    } else if (floorOpen && active.length === 0) {
      floorOpen = false;
      World.add(engine.world, floor);
    }

    for (let i = active.length - 1; i >= 0; i--) {
      const { body, el, born } = active[i];
      if (body.position.y > limit) {
        World.remove(engine.world, body);
        el.remove();
        active.splice(i, 1);
        continue;
      }
      const age = now - born;
      const t = Math.min(age / POP_MS, 1);
      const scale = t >= 1 ? 1 : 0.3 + 0.7 * (1 - Math.pow(1 - t, 3));
      el.style.left = body.position.x + 'px';
      el.style.top = body.position.y + 'px';
      el.style.transform = `translate(-50%, -50%) scale(${scale}) rotate(${body.angle}rad)`;
    }
  });

  function spawnIcons() {
    initStatics();
    const count = Math.floor(Math.random() * 2) + 2;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const bx = bRect.left - cRect.left + bRect.width / 2;
    const by = bRect.top - cRect.top + bRect.height / 2;

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const body = Bodies.circle(bx, by, Math.round(27 * S), {
          restitution: 0.4,
          friction: 0.5,
          frictionAir: 0.008,
          density: 0.004,
        });
        Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 10,
          y: -(5 + Math.random() * 5),
        });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.25);
        World.add(engine.world, body);

        const el = document.createElement('div');
        el.innerHTML = ICONS[Math.floor(Math.random() * ICONS.length)];
        el.style.cssText = `position:absolute;pointer-events:none;user-select:none;will-change:transform,opacity;left:${bx}px;top:${by}px;transform:translate(-50%,-50%) scale(0.3);opacity:0;transition:opacity 0.25s ease-out;`;
        container.appendChild(el);
        requestAnimationFrame(() => { el.style.opacity = '1'; });
        active.push({ body, el, born: performance.now() });
      }, i * 65);
    }
  }

  // 처음부터 바닥에 살짝 쌓여 있는 상태 — 물리를 미리 돌려 안정시킨 뒤 보여준다
  let seeded = false;
  function seedPile() {
    if (seeded || !container.offsetWidth) return;
    seeded = true;
    initStatics();
    const W = container.offsetWidth;
    const H = container.offsetHeight;
    const r = Math.round(27 * S);
    const count = Math.min(FLOOR_BURST_LIMIT - 1, Math.round(W / (r * 2) * 1.4));

    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) / count * W + (Math.random() - 0.5) * r;
      const y = H - 30 - r - (i % 3) * r * 2.2 - Math.random() * r;
      const body = Bodies.circle(x, y, r, { restitution: 0.2, friction: 0.6, frictionAir: 0.01, density: 0.004 });
      Body.setAngle(body, Math.random() * Math.PI * 2);
      World.add(engine.world, body);

      const el = document.createElement('div');
      el.innerHTML = ICONS[Math.floor(Math.random() * ICONS.length)];
      el.style.cssText = `position:absolute;pointer-events:none;user-select:none;will-change:transform;left:${x}px;top:${y}px;`;
      container.appendChild(el);
      active.push({ body, el, born: 0 });
    }
    for (let i = 0; i < 300; i++) Engine.update(engine, 1000 / 60);
  }

  // 버튼은 숨김 상태 — 위치만 유지
  function centerBtn() {
    const cW = container.offsetWidth;
    const cH = container.offsetHeight;
    btn.style.left = (cW / 2 - btn.offsetWidth / 2) + 'px';
    btn.style.top  = (cH / 2 - btn.offsetHeight / 2) + 'px';
    seedPile();
  }
  centerBtn();
  window.addEventListener('resize', centerBtn);
  window.__centerHobbyBtn = centerBtn;

  // 드래그 + 쉐이크 감지
  let isDragging = false;
  let offsetX = 0, offsetY = 0;
  let lastX = 0;
  let lastDir = 0;
  let dirChanges = 0;
  let lastDirChangeTime = 0;

  function getClient(e) {
    return e.touches
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
      : { x: e.clientX, y: e.clientY };
  }

  btn.addEventListener('click', spawnIcons);
  btn.addEventListener('mousedown', startDrag);

  function startDrag(e) {
    isDragging = true;
    const { x, y } = getClient(e);
    const bRect = btn.getBoundingClientRect();
    offsetX = x - bRect.left;
    offsetY = y - bRect.top;
    lastX = x;
    lastDir = 0;
    dirChanges = 0;
    btn.style.transition = 'none';
    btn.style.cursor = 'grabbing';
    document.addEventListener('mousemove', onDrag);
    document.addEventListener('mouseup', endDrag);
  }

  function onDrag(e) {
    if (!isDragging) return;
    const { x, y } = getClient(e);
    const cRect = container.getBoundingClientRect();
    const dx = x - lastX;
    lastX = x;

    // 컨테이너 내 위치 이동 (경계 클램프)
    const newLeft = Math.min(Math.max(x - cRect.left - offsetX, 0), cRect.width  - btn.offsetWidth);
    const newTop  = Math.min(Math.max(y - cRect.top  - offsetY, 0), cRect.height - btn.offsetHeight);
    btn.style.left = newLeft + 'px';
    btn.style.top  = newTop  + 'px';

    // 쉐이크 감지
    if (Math.abs(dx) > 4) {
      const dir = dx > 0 ? 1 : -1;
      const now = Date.now();
      if (lastDir !== 0 && dir !== lastDir && now - lastDirChangeTime < 300) {
        dirChanges++;
        if (dirChanges >= 2) {
          spawnIcons();
          dirChanges = 0;
        }
      }
      lastDir = dir;
      lastDirChangeTime = now;
    }
  }

  function endDrag() {
    isDragging = false;
    btn.style.cursor = 'pointer';
    document.removeEventListener('mousemove', onDrag);
    document.removeEventListener('mouseup', endDrag);
  }
}

