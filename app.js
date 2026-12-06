// 2027년도 부산시 예산안 인터랙티브 데이터 (출처: 2027년_부산시_예산안_시각화_요약.pdf)

const REVENUE_DATA = [
  { id: 'grant', name: '국고보조금', amount: 77927, share: 40.3, rate: '+10.1%', color: '#E3236B' },
  { id: 'localTax', name: '지방세', amount: 53845, share: 27.8, rate: '+0.6%', color: '#5CB8F6' },
  { id: 'shareTax', name: '지방교부세', amount: 24137, share: 12.5, rate: '+28.2%', color: '#D4F33A' },
  { id: 'internal', name: '보전수입 등 내부거래', amount: 17769, share: 9.2, rate: '+10.6%', color: '#29B6A8' },
  { id: 'nonTax', name: '세외수입', amount: 11585, share: 6.0, rate: '△4.6%', color: '#111111' },
  { id: 'bond', name: '지방채 (기금 350억 별도)', amount: 8250, share: 4.2, rate: '+3.7%', color: '#9CA3AF' },
];

const ACCOUNT_DATA = [
  { name: '총계', y2027: '193,513 (100.0%)', y2026: '179,311 (100.0%)', rate: '+7.9%', up: true },
  { name: '일반회계', y2027: '155,276 (80.2%)', y2026: '144,046 (80.3%)', rate: '+7.8%', up: true },
  { name: '특별회계 계', y2027: '38,237 (19.8%)', y2026: '35,265 (19.7%)', rate: '+8.4%', up: true },
  { name: '└ 공기업', y2027: '8,941 (4.6%)', y2026: '9,214 (5.2%)', rate: '△3.0%', up: false },
  { name: '└ 기타', y2027: '29,296 (15.2%)', y2026: '26,051 (14.5%)', rate: '+12.5%', up: true },
];

const PILLARS = [
  {
    id: 'ocean',
    badge: '① 해양수도',
    title: '① 세계를 연결하는 해양수도',
    y2026: 7716,
    y2027: 10089,
    y2027Label: '1조 89억 원',
    diff: 2373,
    rate: 30.7,
    color: '#E3236B',
    keywords: '해운기업 이전, 북극항로, K-해양 AI, 크루즈·마이스, 생활체육',
    tasks: [
      {
        name: '핵심 기반 구축',
        budget: '2,645억',
        items: [
          '이전 해운기업 직원·가족 이주정착금 (1인 200만 원 등 7개 항목, 20억)',
          '북항 복합형 돔 아레나 사업화전략 (4억)',
          '북극항로 시범운항 연료비 (5억) · 연관산업 생태계 조성 (5억)',
          '부울경 광역급행열차(TRX) 타당성 검토 (7억)',
          '방산혁신클러스터 함정 MRO 사업 (38억)',
        ],
      },
      {
        name: '해양 AI 대전환',
        budget: '1,040억',
        items: [
          'K-해양 AI벨트 실행계획 (5억)',
          '명지녹산 에코마린 AX 실증산단 (26억)',
          '엣지 AI 데이터센터 구축 (21억)',
          '중소기업·소상공인 AI 에이전트 보급 (10억)',
          '청년 AI 허브 조성 (8억)',
        ],
      },
      {
        name: '라이프스타일 관광',
        budget: '4,028억',
        items: [
          '관광수용태세 개선 (120억) · 노후 숙박시설 밸류업 (1,000억 대출 이차보전)',
          '크루즈 유치·편의 제공 (27억)',
          '벡스코 제3전시장 본공사 착공 (190억)',
          '세계항구도시협회 총회 (14억) · 부산 세계유산 포럼 (20억)',
        ],
      },
      {
        name: '모두의 스포츠 도시',
        budget: '2,376억',
        items: [
          '생활체육시설·동네체육센터 확충 (100억)',
          '반다비·엄궁 생활밀착형 체육센터 건립 (86억)',
          '양산~다대포·가덕도 에코로드 조성 (6억)',
          '전국(장애인) 생활체육대축전 개최 (93억)',
        ],
      },
    ],
  },
  {
    id: 'economy',
    badge: '② 혁신경제',
    title: '② 미래를 열어가는 혁신경제도시',
    y2026: 8030,
    y2027: 10032,
    y2027Label: '1조 32억 원',
    diff: 2002,
    rate: 24.9,
    color: '#D4F33A',
    keywords: '지역사랑상품권 1.5조, 소상공인 자금, 전력반도체·SMR, 청년 뉴딜',
    tasks: [
      {
        name: '민생경제 활력',
        budget: '3,858억',
        items: [
          '지역사랑상품권 1조 5천억 원 발행 (연중 10% 캐시백, 월 50만 원 한도 / 1,200억)',
          '1만 원 임대료 빈점포 다시채움 (5개 권역 50개 점포, 5억)',
          '소상공인·중소기업 정책자금 1조 3,220억 원 (이차보전 등)',
        ],
      },
      {
        name: '지역산업 생태계',
        budget: '1,343억',
        items: [
          '그린스타트업타운 (30억) · 글로벌 창업허브 (20억) 마무리',
          '해양수도 벤처펀드 조성 (50억)',
          '전력반도체 테스트베드 구축 (151억)',
          'SMR 보조기기 제작지원센터 (24억)',
        ],
      },
      {
        name: '인재·연구 혁신',
        budget: '3,742억',
        items: [
          '동남권 지역자율 R&D (15억) · 동남권 공유대학 (45억)',
          '탄성소재연구소 개소 (8억)',
          '중입자치료센터 개소 (2억)',
          '부산청년미래인재학교 (15억)',
        ],
      },
      {
        name: '청년 미래도시',
        budget: '1,089억',
        items: [
          '공공·민간형 첫경력 보장사업 (1,000명, 261억)',
          '중소기업 근속장려금 (2년간 최대 240만 원, 35억)',
          '청년 월세플러스 (월 20만 원, 25억)',
          '청년 자산형성 지원 (7천 명, 187억)',
        ],
      },
    ],
  },
  {
    id: 'balance',
    badge: '③ 균형성장',
    title: '③ 어디나 살기좋은 균형성장도시',
    y2026: 15534,
    y2027: 17519,
    y2027Label: '1조 7,519억 원',
    diff: 1985,
    rate: 12.8,
    color: '#5CB8F6',
    keywords: '수정산터널 무료화, 부산형 대중교통 통합패스, 전기차, 재난·안전',
    tasks: [
      {
        name: '도시공간 혁신',
        budget: '3,906억',
        items: [
          '중앙대로 확장 (558억) · 엄궁대교 (530억) · 승학터널 (286억)',
          "수정산터널 통행료 무료화 ('27.4월, 186억)",
          '2040 도시기본계획 수립 (5억)',
        ],
      },
      {
        name: '스마트 안전도시',
        budget: '2,009억',
        items: [
          '공장·창고 화재실태조사 (24억)',
          '특수구급차 21대·소방차량 16대 교체 (93억)',
          '자연재해위험지 16곳·풍수해 3곳·붕괴위험지 3곳 정비',
        ],
      },
      {
        name: '저탄소 그린·파크시티',
        budget: '4,570억',
        items: [
          '시민 기후보험 (진단비 10만·사망 300만, 8억)',
          '전기차 9,400대 구매지원 (903억)',
          '동천본류 비점오염 저감사업 (133억)',
        ],
      },
      {
        name: '시민교통 체계',
        budget: '7,034억',
        items: [
          "동백패스·K-패스 일원화 부산형 대중교통 통합패스 ('27.5월)",
          "도시철도 양산선 개통 지원 ('27.1월, 38억)",
        ],
      },
    ],
  },
  {
    id: 'happy',
    badge: '④ 시민행복',
    title: '④ 모두가 건강한 시민행복도시',
    y2026: 80946,
    y2027: 90540,
    y2027Label: '9조 540억 원',
    diff: 9594,
    rate: 11.9,
    color: '#29B6A8',
    keywords: '통합돌봄 확대, 기초연금 인상, 아이맞이·아동기본수당, 필수의료',
    tasks: [
      {
        name: '상생도시',
        budget: '4조 3,438억',
        items: [
          '부산형 통합돌봄 확대 (2만 명, 160억)',
          '우선드림긴급복지 (생계비 30만 원 선지급, 372억)',
          '장애인연금 (1,212억)',
          '전세피해 월세 지원 연장 (2→3년)',
        ],
      },
      {
        name: '행복도시',
        budget: '3조 332억',
        items: [
          '기초연금 인상 (34.9→38만 원, 2조 3,931억)',
          '노인요양 종사자 수당 (60세 이상, 29억)',
          '50+복합지원센터 (19억) · 보훈명예수당 인상 (월 6만 원)',
        ],
      },
      {
        name: '돌봄도시',
        budget: '1조 3,847억',
        items: [
          '혼인지원금 (100만 원, 118억)',
          '아이맞이지원금 (1천~1.5천만 원, 330억)',
          '아동수당 (만 10세 미만) · 아동기본수당 (월 20만 원, 133억)',
        ],
      },
      {
        name: '안심도시',
        budget: '2,923억',
        items: [
          '해돋이 어린이병원 2곳 (4억) · 부산 어린이병원 건립 (100억)',
          '응급환자 순차진료제 지원 (13억)',
          '계약형 지역필수의사제 지원 (26명, 13억)',
        ],
      },
    ],
  },
];

const NEW_PROJECTS = [
  {
    pillar: 'ocean',
    pillarLabel: '① 해양수도',
    name: '해운기업 이전 지원 / 북극항로 시범운항',
    budget: '20억 / 10억',
    desc: '직원·가족 이주정착금(1인 200만 원) 지원 및 북극항로 친환경 연료비·연관산업 육성',
  },
  {
    pillar: 'ocean',
    pillarLabel: '① 해양수도',
    name: '해양 AI 대전환 신규 6대 사업',
    budget: '63억',
    desc: 'K-해양 AI벨트(5억), 엣지 AI데이터센터(21억), 중기·소상공인 AI에이전트(10억), 청년 AI허브(8억) 등',
  },
  {
    pillar: 'ocean',
    pillarLabel: '① 해양수도',
    name: '국제행사 및 관광숙박업 전환 지원',
    budget: '68억',
    desc: '세계항구도시협회 총회(14억), 부산 세계유산 포럼(20억), 유라시아플랫폼 거점(18억), 숙박 리모델링(16억)',
  },
  {
    pillar: 'economy',
    pillarLabel: '② 혁신경제',
    name: '해양수도 벤처펀드 / 1만 원 빈점포',
    budget: '50억 / 5억',
    desc: '지역 창업·벤처 모펀드 조성(50억) 및 5개 권역 50개 빈점포 1만 원 임대료 지원',
  },
  {
    pillar: 'economy',
    pillarLabel: '② 혁신경제',
    name: '부산청년 첫경력 보장 / 월세 플러스',
    budget: '261억 / 25억',
    desc: '미취업 청년 1,000명 1년 일경험(공공 300·민간 700명) 및 중위소득 100~120% 월 20만 원 월세 지원',
  },
];

// Minimal 2px outline SVG icons
const OUTLINE_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`;

document.addEventListener('DOMContentLoaded', () => {
  initKpiCountUp();
  initVideoControls();
  initRevenueSection();
  initPillarsChart('amount');
  initPillarExplorer();
  initNewProjects('all');
});

function initKpiCountUp() {
  const els = document.querySelectorAll('[data-count-target]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.countTarget);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = `${prefix}${current.toLocaleString('ko-KR')}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.3 });

  els.forEach((el) => observer.observe(el));
}

function initVideoControls() {
  const video = document.getElementById('budgetVideo');
  const speedBtns = document.querySelectorAll('[data-video-speed]');
  const replayBtn = document.getElementById('btnReplayVideo');
  const playHeroBtn = document.getElementById('btnWatchVideoHero');

  if (!video) return;

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      speedBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      video.playbackRate = Number(btn.dataset.videoSpeed);
    });
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      video.currentTime = 0;
      video.play().catch(() => {});
    });
  }

  if (playHeroBtn) {
    playHeroBtn.addEventListener('click', () => {
      setTimeout(() => {
        video.play().catch(() => {});
      }, 450);
    });
  }
}

function initRevenueSection() {
  const svg = document.getElementById('revenueDonut');
  const legend = document.getElementById('revenueLegend');
  const centerTitle = document.getElementById('donutCenterTitle');
  const centerValue = document.getElementById('donutCenterValue');
  const tableBody = document.getElementById('financeTableBody');
  const tableHead = document.getElementById('financeTableHead');
  const tabBtns = document.querySelectorAll('[data-finance-tab]');

  if (!svg || !legend) return;

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  REVENUE_DATA.forEach((item, idx) => {
    const segLen = (item.share / 100) * circumference;
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '130');
    circle.setAttribute('cy', '130');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', item.color);
    circle.setAttribute('stroke-width', '38');
    circle.setAttribute('stroke-dasharray', `${segLen} ${circumference - segLen}`);
    circle.setAttribute('stroke-dashoffset', String(-offset));
    circle.classList.add('donut-segment');
    circle.dataset.revId = item.id;
    circle.addEventListener('mouseenter', () => selectRevenue(item.id));
    circle.addEventListener('click', () => selectRevenue(item.id));
    svg.appendChild(circle);
    offset += segLen;

    const legItem = document.createElement('button');
    legItem.type = 'button';
    legItem.className = 'legend-item';
    legItem.dataset.revId = item.id;
    legItem.innerHTML = `
      <span class="legend-swatch" style="background:${item.color}"></span>
      <span><strong>${item.name}</strong> ${item.share}%</span>
    `;
    legItem.addEventListener('click', () => selectRevenue(item.id));
    legend.appendChild(legItem);

    if (idx === 0) selectRevenue(item.id);
  });

  function selectRevenue(id) {
    const item = REVENUE_DATA.find((d) => d.id === id);
    if (!item) return;
    centerTitle.textContent = item.name;
    centerValue.textContent = `${item.amount.toLocaleString('ko-KR')}억 (${item.share}%)`;

    document.querySelectorAll('.donut-segment, .legend-item').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.revId === id);
    });
    document.querySelectorAll('#financeTableBody tr[data-rev-id]').forEach((tr) => {
      tr.classList.toggle('is-highlight', tr.dataset.revId === id);
    });
  }

  function renderFinanceTable(mode) {
    if (mode === 'revenue') {
      tableHead.innerHTML = `
        <tr>
          <th>재원 구분</th>
          <th class="num">2027년(안)</th>
          <th class="num">비중</th>
          <th class="num">증감률</th>
        </tr>`;
      tableBody.innerHTML = REVENUE_DATA.map((r) => `
        <tr data-rev-id="${r.id}">
          <td><strong>${r.name}</strong></td>
          <td class="num">${r.amount.toLocaleString('ko-KR')}억</td>
          <td class="num">${r.share}%</td>
          <td class="num ${r.rate.startsWith('△') ? 'rate-down' : 'rate-up'}">${r.rate}</td>
        </tr>
      `).join('');
      tableBody.querySelectorAll('tr').forEach((tr) => {
        tr.addEventListener('mouseenter', () => selectRevenue(tr.dataset.revId));
      });
    } else {
      tableHead.innerHTML = `
        <tr>
          <th>회계 구분</th>
          <th class="num">2027년(안)</th>
          <th class="num">2026년 당초</th>
          <th class="num">증감률</th>
        </tr>`;
      tableBody.innerHTML = ACCOUNT_DATA.map((a) => `
        <tr>
          <td><strong>${a.name}</strong></td>
          <td class="num">${a.y2027}</td>
          <td class="num">${a.y2026}</td>
          <td class="num ${a.up ? 'rate-up' : 'rate-down'}">${a.rate}</td>
        </tr>
      `).join('');
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderFinanceTable(btn.dataset.financeTab);
    });
  });

  renderFinanceTable('revenue');
}

function initPillarsChart(initialMode) {
  const container = document.getElementById('pillarsBarChart');
  const modeBtns = document.querySelectorAll('[data-chart-mode]');
  if (!container) return;

  function render(mode) {
    const maxVal = mode === 'amount'
      ? Math.max(...PILLARS.map((p) => p.y2027))
      : mode === 'rate'
        ? Math.max(...PILLARS.map((p) => p.rate))
        : Math.max(...PILLARS.map((p) => p.diff));

    container.innerHTML = PILLARS.map((p) => {
      if (mode === 'amount') {
        const h26 = Math.max(12, Math.round((p.y2026 / maxVal) * 150));
        const h27 = Math.max(16, Math.round((p.y2027 / maxVal) * 150));
        return `
          <div class="bar-col" data-jump-pillar="${p.id}">
            <div class="bar-val">${p.y2027Label}</div>
            <div class="bar-pair">
              <div class="bar-rect bar-rect--prev" style="height:${h26}px" title="2026년: ${p.y2026.toLocaleString()}억"></div>
              <div class="bar-rect" style="height:${h27}px; background:${p.color}" title="2027년: ${p.y2027.toLocaleString()}억"></div>
            </div>
            <div class="bar-label">${p.badge}</div>
          </div>
        `;
      }
      const val = mode === 'rate' ? p.rate : p.diff;
      const h = Math.max(24, Math.round((val / maxVal) * 150));
      const label = mode === 'rate' ? `+${p.rate}%` : `+${p.diff.toLocaleString()}억`;
      return `
        <div class="bar-col" data-jump-pillar="${p.id}">
          <div class="bar-val">${label}</div>
          <div class="bar-pair">
            <div class="bar-rect" style="height:${h}px; width:54px; background:${p.color}"></div>
          </div>
          <div class="bar-label">${p.badge}</div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-jump-pillar]').forEach((col) => {
      col.addEventListener('click', () => {
        const tab = document.querySelector(`.pillar-tab[data-pillar="${col.dataset.jumpPillar}"]`);
        if (tab) tab.click();
      });
    });
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      render(btn.dataset.chartMode);
    });
  });

  render(initialMode);
}

function initPillarExplorer() {
  const tabsWrap = document.getElementById('pillarTabs');
  const grid = document.getElementById('taskGrid');
  const summary = document.getElementById('pillarSummary');
  const searchInput = document.getElementById('taskSearch');
  if (!tabsWrap || !grid) return;

  let activeId = PILLARS[0].id;
  let query = '';

  tabsWrap.innerHTML = PILLARS.map((p, i) => `
    <button type="button" class="pillar-tab ${i === 0 ? 'is-active' : ''}" data-pillar="${p.id}">
      ${p.badge} (+${p.rate}%)
    </button>
  `).join('');

  tabsWrap.querySelectorAll('.pillar-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      tabsWrap.querySelectorAll('.pillar-tab').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeId = btn.dataset.pillar;
      renderTasks();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value.trim().toLowerCase();
      renderTasks();
    });
  }

  function renderTasks() {
    const p = PILLARS.find((item) => item.id === activeId);
    if (!p) return;

    summary.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
        <div>
          <span class="pill-badge" style="background:${p.color}; color:${p.id === 'economy' || p.id === 'balance' ? '#111' : '#fff'}; margin-bottom:6px;">
            2027년 ${p.y2027Label} (+${p.rate}%)
          </span>
          <h3 style="font-size:1.35rem;">${p.title}</h3>
        </div>
        <div style="font-size:0.9rem; color:#666;">핵심 키워드: <strong>${p.keywords}</strong></div>
      </div>
    `;

    const filteredTasks = query
      ? PILLARS.flatMap((pl) =>
          pl.tasks
            .filter((t) =>
              t.name.toLowerCase().includes(query) ||
              t.items.some((it) => it.toLowerCase().includes(query))
            )
            .map((t) => ({ ...t, pillarColor: pl.color, pillarBadge: pl.badge }))
        )
      : p.tasks.map((t) => ({ ...t, pillarColor: p.color, pillarBadge: p.badge }));

    if (filteredTasks.length === 0) {
      grid.innerHTML = `<div class="card-box" style="grid-column:1/-1; text-align:center;">검색어 "<strong>${query}</strong>"에 해당하는 사업이 없습니다.</div>`;
      return;
    }

    grid.innerHTML = filteredTasks.map((t) => `
      <article class="task-card">
        <div class="task-card__head">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="task-card__icon" style="background:${t.pillarColor}22;">${OUTLINE_ICON}</span>
            <div>
              <div style="font-size:0.78rem; font-weight:700; color:#666;">${t.pillarBadge}</div>
              <h4 style="font-size:1.1rem;">${t.name}</h4>
            </div>
          </div>
          <span class="task-card__budget">${t.budget}</span>
        </div>
        <ul class="task-card__list">
          ${t.items.map((it) => `<li>${it}</li>`).join('')}
        </ul>
      </article>
    `).join('');
  }

  renderTasks();
}

function initNewProjects(initialFilter) {
  const tbody = document.getElementById('newProjectsBody');
  const btns = document.querySelectorAll('[data-new-filter]');
  if (!tbody) return;

  function render(filter) {
    const rows = filter === 'all'
      ? NEW_PROJECTS
      : NEW_PROJECTS.filter((item) => item.pillar === filter);

    tbody.innerHTML = rows.map((r) => `
      <tr>
        <td><span class="pill-badge" style="background:${r.pillar === 'ocean' ? '#E3236B' : '#D4F33A'}; color:${r.pillar === 'ocean' ? '#fff' : '#111'};">${r.pillarLabel}</span></td>
        <td><strong>${r.name}</strong></td>
        <td class="num"><strong>${r.budget}</strong></td>
        <td>${r.desc}</td>
      </tr>
    `).join('');
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      render(btn.dataset.newFilter);
    });
  });

  render(initialFilter);
}
