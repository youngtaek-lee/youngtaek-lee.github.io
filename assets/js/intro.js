// =============================
// Intro — 스파클 → 인트로 UP + 메인 딸려올라옴
// =============================
function initIntro() {
  const intro  = document.getElementById('intro');
  const wrap   = document.getElementById('introSparkle');
  const gray   = intro ? intro.querySelector('.intro__sparkle--gray')   : null;
  const orange = intro ? intro.querySelector('.intro__sparkle--orange') : null;
  if (!intro || !wrap || !gray || !orange) {
    initHeroEntrance();
    revealHeader();
    return;
  }

  document.documentElement.style.overflowY = 'hidden';

  // 오렌지 트레일 레이어 — 인트로 바로 뒤에서 살짝 늦게 따라올라감
  const trail = document.createElement('div');
  trail.style.cssText = 'position:fixed;inset:0;background:var(--intro-trail-bg);z-index:99989;pointer-events:none;';
  document.body.appendChild(trail);

  // hero-wrap은 ScrollTrigger trigger라 건드리지 않고, 내부 .hero(section)만 이동
  // intro가 fixed로 덮여있어 클립 없어도 됨
  const heroSection = document.querySelector('.hero');
  if (heroSection) gsap.set(heroSection, { y: 160, opacity: 0 });

  // main을 하단 띠 높이만큼 내려 띠를 가려뒀다가, Hero와 같이 올리며 띠(.statement/footer)를 드러냄
  const mainEl = document.querySelector('main');
  const MAIN_PROPS = 'transform,borderBottomLeftRadius,borderBottomRightRadius';
  const footerPeek = mainEl ? Math.max(0, window.innerHeight - mainEl.getBoundingClientRect().bottom) : 0;
  if (mainEl) gsap.set(mainEl, { y: footerPeek, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 });

  // 탭 비활성 중 인트로가 멈춘 채 복귀하면 즉시 스킵
  const skipIntro = () => {
    document.removeEventListener('visibilitychange', onVisible);
    tl.kill();
    intro.isConnected && intro.remove();
    trail.isConnected && trail.remove();
    document.documentElement.style.overflowY = '';
    if (heroSection) gsap.set(heroSection, { clearProps: 'transform,opacity' });
    if (mainEl) gsap.set(mainEl, { clearProps: MAIN_PROPS });
    window.__onCurtainMid?.();
    window.__onCurtainMid = null;
    initHeroEntrance();
    revealHeader();
  };
  const onVisible = () => { if (!document.hidden && intro.isConnected) skipIntro(); };
  document.addEventListener('visibilitychange', onVisible);

  const tl = gsap.timeline();
  tl.to(gray,   { opacity: 1, duration: 0.5, ease: 'power2.inOut' })
    .to(orange,  { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'power2.inOut' }, '+=0.15')
    .to(intro,   { y: '-100%', duration: 1.2, ease: 'power3.inOut',
        onComplete: () => intro.remove() }, '+=0.2')
    .to(trail,   { y: '-100%', duration: 1.2, ease: 'power3.inOut',
        onComplete: () => trail.remove() }, '<+=0.15')
    .call(() => { window.__onCurtainMid?.(); window.__onCurtainMid = null; }, null, 3.05)
    .call(() => revealHeader(), null, 3.85);

  if (heroSection) tl.to(heroSection, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.inOut' }, 2.9);
  if (mainEl) tl.to(mainEl, { y: 0, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, duration: 1.2, ease: 'power3.inOut',
      onComplete: () => {
        gsap.set(mainEl, { clearProps: MAIN_PROPS });
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      } }, 2.9);

  tl.call(() => {
    document.removeEventListener('visibilitychange', onVisible);
    document.documentElement.style.overflowY = '';
    initHeroEntrance();
  });
}
