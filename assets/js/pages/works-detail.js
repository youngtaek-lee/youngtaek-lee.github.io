const PageWorksDetail = {
  meta(path) {
    const id   = path.replace('/works/', '');
    const list = typeof works !== 'undefined' ? works : [];
    const work = list.find(w => w.id === id);
    if (!work) return null;
    return {
      title: work.title,
      description: work.subtitle || `${work.category} — ${work.year}`,
    };
  },

  render(path) {
    const id    = path.replace('/works/', '');
    const list  = typeof works !== 'undefined' ? works : [];
    const idx   = list.findIndex(w => w.id === id);
    const base  = idx !== -1 ? list[idx] : null;

    if (!base) return `<div class="subpage"><p style="padding:120px 40px">프로젝트를 찾을 수 없습니다.</p></div>`;
    const work  = workImages(base);

    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];

    return `
      <div class="subpage works-detail-page" data-id="${work.id}">

        <section class="subpage__hero wd-hero">
          <div class="wd-hero__main">
            <h1 class="subpage__title">${work.title}</h1>
            <p class="wd-meta">${work.category} — ${work.year}</p>
          </div>
          <ul class="wd-contrib" aria-label="기여도">
            ${Object.entries(work.contribution || { Publishing: 100 }).map(([label, v]) => `
            <li class="wd-contrib__item">
              <span class="wd-contrib__label">${label}</span>
              <span class="wd-contrib__bar"><i style="--w:${v}%"></i></span>
              <span class="wd-contrib__val">${v}%</span>
            </li>`).join('')}
          </ul>
        </section>

        <section class="wd-main-img">
          <img src="${work.main}" alt="${work.title}">
        </section>

        <section class="wd-info">
          <p class="wd-overview">${work.overview || ''}</p>
        </section>

        ${work.gallery?.length ? (() => {
          const col1 = work.gallery.filter((_, i) => i % 2 === 0);
          const col2 = work.gallery.filter((_, i) => i % 2 === 1);
          return `
        <section class="wd-gallery">
          <div class="wd-gallery__col">
            ${col1.map(img => `<img src="${img}" alt="${work.title} 갤러리" loading="lazy" decoding="async">`).join('')}
          </div>
          <div class="wd-gallery__col">
            ${col2.map(img => `<img src="${img}" alt="${work.title} 갤러리" loading="lazy" decoding="async">`).join('')}
            ${work.url ? `
            <a href="${work.url}" target="_blank" rel="noopener" class="wd-gallery__next">
              <span class="wd-gallery__next-title">VIEW SITE</span>
              <svg class="wd-gallery__next-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
            </a>` : ''}
          </div>
        </section>`;
        })() : ''}

        <nav class="wd-nav">
          ${prev ? `<a href="/works/${prev.id}" class="wd-nav__item wd-nav__item--prev">
            <span class="wd-nav__label">Prev</span>
            <div class="wd-nav__bottom">
              <div class="wd-nav__arrow">
                <svg class="wd-nav__arrow-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m7-7-7 7 7 7"/></svg>
              </div>
              <span class="wd-nav__title">${prev.title}</span>
            </div>
          </a>` : ''}
          ${next ? `<a href="/works/${next.id}" class="wd-nav__item wd-nav__item--next">
            <span class="wd-nav__label">Next</span>
            <div class="wd-nav__bottom">
              <span class="wd-nav__title">${next.title}</span>
              <div class="wd-nav__arrow">
                <svg class="wd-nav__arrow-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </div>
            </div>
          </a>` : ''}
        </nav>

      </div>
    `;
  },

  init(path) {
    const id   = path.replace('/works/', '');
    const work = typeof works !== 'undefined' ? works.find(w => w.id === id) : null;

    PageWorksDetail._themeObs?.disconnect();
    if (work?.onSummer) {
      const swap = () => {
        const w = workImages(work);
        const mainImg = document.querySelector('.wd-main-img img');
        if (mainImg) mainImg.src = w.main;
        const g = w.gallery || [];
        const order = [...g.filter((_, i) => i % 2 === 0), ...g.filter((_, i) => i % 2 === 1)];
        document.querySelectorAll('.wd-gallery__col img').forEach((im, i) => { if (order[i]) im.src = order[i]; });
      };
      PageWorksDetail._themeObs = new MutationObserver(swap);
      PageWorksDetail._themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // bottom-nav 교체
    const links = document.querySelector('.bottom-nav__links');
    if (links && work?.url) {
      Router._originalBottomLinks = links.innerHTML;
      links.innerHTML = `<a href="mailto:koriiscat@gmail.com" class="bottom-nav__link bottom-nav__link--cta" style="background:var(--color-bg);color:var(--color-text);font-family:'Anton',sans-serif;font-weight:400">CONTACT</a><a href="${work.url}" target="_blank" rel="noopener" class="bottom-nav__link bottom-nav__link--cta" style="background:var(--color-accent);color:var(--color-bg);font-family:'Anton',sans-serif;font-weight:400">VIEW SITE</a>`;
    }
    document.querySelector('.bottom-nav')?.classList.add('is-detail');

    const titleEl = document.querySelector('.subpage__title');

    if (titleEl) {
      titleEl.innerHTML = titleEl.textContent.trim().split(/\s+/).map(w =>
        `<span class="reveal-word"><span class="reveal-word__inner">${w}</span></span>`
      ).join(' ');
      gsap.set(titleEl.querySelectorAll('.reveal-word__inner'), { yPercent: 120 });
    }
    gsap.set('.wd-meta', { y: 12, opacity: 0 });
    gsap.set('.wd-main-img', { y: 60, opacity: 0 });
    gsap.set('.wd-overview', { y: 20, opacity: 0 });
    gsap.set('.wd-nav', { y: 30, opacity: 0 });

    const revealOnScroll = (target, trigger, start, vars, seqDelay) => {
      const inView = document.querySelector(trigger).getBoundingClientRect().top < window.innerHeight * start;
      gsap.to(target, {
        y: 0, opacity: 1, ...vars,
        delay: inView ? seqDelay : 0.1,
        scrollTrigger: { trigger, start: `top ${start * 100}%` },
      });
    };

    const doHeroReveal = () => {
      revealOnScroll('.wd-overview', '.wd-info', 0.85, { duration: 0.6, ease: 'power2.out' }, 0.9);
      revealOnScroll('.wd-nav', '.wd-nav', 0.9, { duration: 0.7, ease: 'power2.out' }, 1.1);
      gsap.to('.wd-main-img', { y: 0, opacity: 1, duration: 1.0, delay: 0.45, ease: 'power3.out' });
      if (titleEl) gsap.to(titleEl.querySelectorAll('.reveal-word__inner'), {
        yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08, delay: 0.1,
      });
      gsap.to('.wd-meta', { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', delay: 0.35 });
    };

    if (document.getElementById('intro') || gsap.isTweening(document.querySelector('.page-transition'))) {
      window.__onCurtainMid = doHeroReveal;
    } else {
      doHeroReveal();
    }

    // 이미지 로드 후 next 카드 짧은 칼럼으로 이동 + 높이 재계산
    const imgs = document.querySelectorAll('.works-detail-page img');
    let loaded = 0;
    const onLoad = () => {
      loaded++;
      if (loaded === imgs.length) {
        const cols = document.querySelectorAll('.wd-gallery__col');
        const nextCard = document.querySelector('.wd-gallery__next');
        // 갤러리 이미지 ScrollTrigger — 이미지 로드 후 레이아웃 확정된 시점에 등록
        document.querySelectorAll('.wd-gallery img').forEach(img => {
          gsap.from(img, {
            y: 40, opacity: 0, duration: 0.8, ease: 'power2.out',
            scrollTrigger: { trigger: img, start: 'top 90%' },
          });
        });

        if (cols.length === 2 && nextCard) {
          const shorterIdx = cols[0].offsetHeight <= cols[1].offsetHeight ? 0 : 1;
          cols[shorterIdx].appendChild(nextCard);
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const diff = cols[1 - shorterIdx].getBoundingClientRect().height
                       - cols[shorterIdx].getBoundingClientRect().height;
            if (diff > 0) nextCard.style.height = `${nextCard.getBoundingClientRect().height + diff}px`;
            ScrollTrigger.refresh();
            window.__lenis?.resize();
          }));
        }
      }
    };
    imgs.forEach(img => {
      if (img.complete) onLoad();
      else img.addEventListener('load', onLoad);
    });
  },
};
