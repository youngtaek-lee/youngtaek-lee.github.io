// =============================
// 프로젝트 데이터
// =============================
const works = [
  {
    id: 'portfolio', title: '2026 Portfolio', name: '이영택 포트폴리오', category: 'Portfolio Site', year: 2026,
    contribution: { Design: 100, Publishing: 100 },
    main: 'assets/images/works/portfolio-summer.webp',
    url: 'https://youngtaek-lee.github.io/',
    subtitle: '직접 기획하고 구현한 웹 퍼블리셔 포트폴리오 사이트',
    overview: '웹 퍼블리셔 이영택의 포트폴리오 사이트입니다. 기획부터 디자인, 퍼블리싱, 인터랙션 구현까지 직접 진행했습니다.',
    gallery: [
      'assets/images/works/portfolio-summer-anim.webp',
      'assets/images/works/portfolio-summer-about.webp',
      'assets/images/works/portfolio-summer-works.webp',
    ],
    onSummer: {
      main: 'assets/images/works/portfolio.webp',
      gallery: [
        'assets/images/works/portfolio-anim.webp',
        'assets/images/works/portfolio-about.webp',
        'assets/images/works/portfolio-works.webp',
      ],
    },
  },
  {
    id: 'sase', title: 'Sase', name: '사세', category: 'Food & Beverage', year: 2021,
    logo: 'assets/images/clients/sase.svg',
    main: 'assets/images/works/사세 메인캡쳐.webp',
    url: 'https://www.sase.co.kr/html/index/',
    subtitle: '냉동식품 브랜드의 품질과 신뢰를 시각적으로 풀어낸 웹사이트',
    overview: '글로벌 냉동식품 기업 사세의 웹사이트 퍼블리싱 및 유지보수 작업을 진행했습니다. 제품의 품질감과 브랜드 신뢰를 시각적으로 전달하기 위해 비주얼 중심의 레이아웃을 구현하였습니다.',
    gallery: [
      'assets/images/works/sase-fullpage.webp',
      'assets/images/works/sase-product.webp',
      'assets/images/works/sase-about.webp',
      'assets/images/works/sase-capacity.webp',
    ],
  },
  {
    id: 'bexel', title: 'Bexel', name: '벡셀', category: 'Electronics', year: 2021,
    logo: 'assets/images/clients/bexel.svg',
    main: 'assets/images/works/벡셀 메인.webp',
    url: 'https://www.bexel.co.kr/html/index/index.php',
    subtitle: '다크 톤과 오렌지 포인트로 완성한 배터리 브랜드의 신뢰감',
    overview: '국내 배터리·전자제품 브랜드 벡셀의 웹사이트 퍼블리싱 및 유지보수 작업을 진행했습니다. 다크 톤 비주얼과 오렌지 포인트 컬러를 활용해 브랜드 신뢰감과 제품 라인업을 효과적으로 전달하는 레이아웃을 구현하였습니다.',
    gallery: [
      'assets/images/works/bexel-fullpage.webp',
      'assets/images/works/bexel-product.webp',
      'assets/images/works/bexel-acc.webp',
    ],
  },
  {
    id: 'marusys', title: 'Marusys', name: '마르시스', category: 'IT · Embedded', year: 2022,
    main: 'assets/images/works/마르시스 메인.webp',
    url: 'https://www.marusys.com/html/index/index.php',
    subtitle: '다크 톤 모던 비주얼로 전달한 IT·임베디드 기업의 기술력',
    overview: 'IT·임베디드 솔루션 기업 마르시스의 웹사이트 퍼블리싱 및 유지보수 작업을 진행했습니다. 다크 톤의 모던한 레이아웃과 브랜드 아이덴티티를 살린 비주얼 구성으로 기업 신뢰감과 기술력을 효과적으로 전달하였습니다.',
    gallery: [
      'assets/images/works/marusys-fullpage.webp',
      'assets/images/works/marusys-iptv.webp',
      'assets/images/works/marusys-more.webp',
      'assets/images/works/marusys-about.webp',
    ],
  },
  {
    id: 'raymats', title: 'Raymats', name: '레이머티리얼즈', category: 'Materials', year: 2021,
    main: 'assets/images/works/레이머터리얼즈 메인.webp',
    url: 'https://raymats.com/html/index/',
    subtitle: '소재의 혁신성을 담아낸 깔끔하고 비주얼 중심의 웹사이트',
    overview: '첨단 소재 전문 기업 레이머티리얼즈의 웹사이트 퍼블리싱 및 유지보수 작업을 진행했습니다. 소재의 혁신성과 기술 신뢰를 전달하기 위해 깔끔한 레이아웃과 비주얼 중심의 콘텐츠 구성을 구현하였습니다.',
    gallery: [
      'assets/images/works/raymats-fullpage.webp',
      'assets/images/works/raymats-tech.webp',
      'assets/images/works/raymats-about.webp',
      'assets/images/works/raymats-sports.webp',
    ],
  },
  {
    id: 'optimedi', title: 'Optimedi', name: '옵티메디', category: 'Medical Device', year: 2021,
    main: 'assets/images/works/옵티메디 메인.webp',
    url: 'https://www.optimedi.kr/',
    subtitle: '신뢰와 전문성을 전달하는 의료기기 기업의 정보 구조',
    overview: '의료기기 전문 기업 옵티메디의 웹사이트 퍼블리싱 및 유지보수 작업을 진행했습니다. 의료 분야 특유의 신뢰감과 전문성을 전달하기 위해 간결하고 안정적인 레이아웃과 명확한 정보 구조를 구현하였습니다.',
    gallery: [
      'assets/images/works/optimedi-fullpage.webp',
      'assets/images/works/optimedi-greeting.webp',
      'assets/images/works/optimedi-quality.webp',
    ],
  },
  {
    id: 'ghi', title: 'GHI', name: '기획인애드', category: 'Advertising', year: 2022,
    main: 'assets/images/works/기획인애드 메인.webp',
    url: 'http://ghi.co.kr/html/index/',
    subtitle: '브랜드 아이덴티티를 직관적으로 담아낸 광고 기업 웹사이트',
    overview: '광고·마케팅 전문 기업 기획인애드의 웹사이트 퍼블리싱 및 유지보수 작업을 진행했습니다. 브랜드 아이덴티티를 직관적으로 전달하기 위해 깔끔한 구성과 시각적 완성도를 중심으로 레이아웃을 구현하였습니다.',
    gallery: [
      'assets/images/works/ghi-fullpage.webp',
      'assets/images/works/ghi-ci.webp',
      'assets/images/works/ghi-recruit.webp',
      'assets/images/works/ghi-contact.webp',
    ],
  },
];

function workImages(w) {
  const summer = document.documentElement.getAttribute('data-theme') === 'summer';
  return summer && w.onSummer ? { ...w, ...w.onSummer } : w;
}

// 자투리 프로젝트 — 이름 + 외부링크만
const worksExtra = [
  { name: '플레이윈터', year: 2021,              url: 'https://playwinter.com/kr/html/index/' },
  { name: '영음예술기획', year: 2022,            url: 'http://www.iyoungeum.com/html/index/' },
  { name: '하남시환경교육센터', year: 2021,       url: 'http://www.heec.co.kr/html/index/' },
  { name: '인터메타', year: 2022,                url: 'https://www.intermeta.co.kr/html/index/' },
  { name: '오산대학교', year: 2021,              url: 'https://www.osan.ac.kr/?menuno=127' },
  { name: '전문대학평생직업교육발전협의', year: 2021, url: 'https://www.colive.kr/html/index/' },
  { name: '세경대학교', year: 2021,              url: 'https://www.saekyung.ac.kr/intro/intro.php' },
  { name: '성공회대 첨단융합디자인센터', year: 2021, url: 'https://skhuacdc2.gabia.io/html/index/index.php' },
  { name: '세종직업능력개발원', year: 2023,       url: 'https://www.sjacademy.co.kr/_html/index.php' },
  { name: '부산국제주류&와인박람회', year: 2023,  url: 'https://busan.siwse.com/' },
  { name: '중앙직업전문학교 리뉴얼', year: 2023,  url: 'https://www.pbi.or.kr/html/index/' },
  { name: '총신대학교 교수학습지원센터', year: 2023, url: 'https://cctl.csu.ac.kr/html/index/' },
  { name: '비영리조직평가원 KINE', year: 2023,    url: 'https://www.kine1004.org/html/index/index.php' },
  { name: '충남공공디자인센터', year: 2022,       url: 'https://www.cpdc.re.kr/html/index/' },
  { name: '한국학점은행평생교육협의회', year: 2022, url: 'http://cacb.kr/html/index/' },
  { name: '트리니티 디아이비', year: 2021,        url: 'http://triniti.kr/html/index/' },
  { name: '삼성이앤씨', year: 2021,              url: 'http://www.samseongenc.com/html/index/' },
  { name: '슈가엔 쇼핑몰', year: 2021,           url: 'http://www.sugaren.co.kr/html/index.php' },
  { name: '멘토스쿨', year: 2021,                url: 'http://mentor-school.co.kr/html/' },
  { name: '사단법인 하희', year: 2022,           url: 'http://www.hahee.or.kr/html/index/index.php' },
  { name: '굿씨상담센터', year: 2022,            url: 'http://www.goodseed.or.kr/html/index/' },
  { name: '교농', year: 2022,                    url: 'http://www.kyonong.com/html/index/index.php' },
  { name: '팍스농', year: 2022,                  url: 'http://paxnong.com/' },
  { name: '남원시조합공동사업', year: 2022,       url: 'http://namwonunion.co.kr/html/index/' },
  { name: '재단법인 지역활성화네트워크', year: 2021, url: 'http://www.kistock.co.kr/html/index/' },
  { name: '쌍용직업전문학교', year: 2021,         url: 'http://syhrd.kr/new/html/index/' },
  { name: '하남시민에너지협동조합', year: 2022,   url: 'http://ghi.co.kr/html/index/' },
  { name: '에스앤씨건설', year: 2022 },
  { name: '2021 장애학생 페스티벌', year: 2021 },
  { name: '제이와이이노센트', year: 2021 },
  { name: '축산박람회', year: 2021 },
  { name: '트리니티 딥러닝 플랫폼', year: 2022 },
  { name: '올댓스포츠 브레이킹 선수권', year: 2022 },
  { name: '원퍼시스컨설팅 비모션', year: 2022 },
];

// =============================
// Works 리스트 스파클 마크
// =============================
function initWorksSparkle() {
  const SPARKLE_SVG = `<svg class="works__sparkle" viewBox="-1.1 -1.1 2.2 2.2" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M0,-1 L0.092,-0.092 L1,0 L0.092,0.092 L0,1 L-0.092,0.092 L-1,0 L-0.092,-0.092 Z" fill="currentColor"/></svg>`;
  document.querySelectorAll('.works__item:not(.works__item--chip) .works__item__link').forEach(link => {
    link.insertAdjacentHTML('beforeend', SPARKLE_SVG);
  });
}

// =============================
// Works 썸네일 hover (정적 HTML용)
// =============================
function initWorksThumb() {
  const thumb = document.getElementById('works-thumb');
  if (!thumb) return;

  document.querySelectorAll('.works__item').forEach(li => {
    const href = li.querySelector('a')?.getAttribute('href') || '';
    const id = href.split('/').pop();
    const work = works.find(w => w.id === id);
    if (!work) return;

    li.addEventListener('mouseenter', () => {
      thumb.src = work.main;
      thumb.classList.add('is-visible');
    });
    li.addEventListener('mouseleave', () => {
      thumb.classList.remove('is-visible');
    });
  });

  document.addEventListener('mousemove', (e) => {
    gsap.to(thumb, {
      left: e.clientX,
      top: e.clientY,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  });
}

// =============================
// Works 렌더링 — 라인 리스트
// =============================
function renderWorks() {
  const list  = document.getElementById('works-list');
  const thumb = document.getElementById('works-thumb');
  if (!list) return;

  works.forEach((work, i) => {
    const li = document.createElement('li');
    li.className = 'works__item';
    li.innerHTML = `
      <a href="/works/${work.id}" class="works__item__link">
        <span class="works__item__num">${String(i + 1).padStart(2, '0')}</span>
        <span class="works__item__title">${work.title}</span>
        <span class="works__item__category">${work.category}</span>
        <span class="works__item__year">${work.year}</span>
      </a>
    `;

    if (thumb) {
      li.addEventListener('mouseenter', () => {
        thumb.src = work.main;
        thumb.classList.add('is-visible');
      });
      li.addEventListener('mouseleave', () => {
        thumb.classList.remove('is-visible');
      });
    }

    list.appendChild(li);
  });

  // 썸네일 커서 따라다니기
  if (thumb) {
    document.addEventListener('mousemove', (e) => {
      gsap.to(thumb, {
        left: e.clientX,
        top: e.clientY,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  }
}
