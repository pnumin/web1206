// 2027년 달라지는 주요정책 엑셀 분석 대시보드 로직

const GUBUN_COLORS = {
  신규: '#E3236B',
  확대: '#5CB8F6',
  변경: '#D4F33A',
  계속: '#29B6A8',
  마무리: '#111111',
};

const PALETTE = ['#E3236B', '#5CB8F6', '#D4F33A', '#29B6A8', '#111111', '#8B5CF6', '#F59E0B'];

let allRows = [];
let workbookRef = null;
let state = {
  focus: 'ALL',
  task: 'ALL',
  gubun: 'ALL',
  search: '',
  donutMetric: 'count', // 'count' | 'budget'
  taskSort: 'b27',      // 'b27' | 'diff'
  tableSortKey: 'seq',
  tableSortAsc: true,
};

document.addEventListener('DOMContentLoaded', () => {
  bindUploader();
  bindFilters();
  bindToggles();

  if (Array.isArray(window.DEFAULT_BUDGET_ROWS) && window.DEFAULT_BUDGET_ROWS.length > 0) {
    loadRows(window.DEFAULT_BUDGET_ROWS, '2027년_달라지는_주요정책.xlsx (기본 샘플 · 세부사업_목록)');
  }
});

function bindUploader() {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('excelFileInput');
  const sheetSelect = document.getElementById('sheetSelect');
  const btnSample = document.getElementById('btnLoadSample');
  const btnExport = document.getElementById('btnExportCsv');

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleExcelFile(file);
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.add('is-dragover');
    });
  });

  ['dragleave', 'drop'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.remove('is-dragover');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file) handleExcelFile(file);
  });

  sheetSelect.addEventListener('change', () => {
    if (!workbookRef) return;
    parseSheet(workbookRef, sheetSelect.value, sheetSelect.dataset.fileName || '업로드 파일');
  });

  btnSample.addEventListener('click', () => {
    if (Array.isArray(window.DEFAULT_BUDGET_ROWS)) {
      workbookRef = null;
      sheetSelect.innerHTML = '<option value="default">세부사업_목록 (기본 샘플)</option>';
      sheetSelect.disabled = true;
      resetFilters(false);
      loadRows(window.DEFAULT_BUDGET_ROWS, '2027년_달라지는_주요정책.xlsx (기본 샘플 · 세부사업_목록)');
    }
  });

  btnExport.addEventListener('click', exportFilteredCsv);
}

function handleExcelFile(file) {
  if (typeof XLSX === 'undefined') {
    alert('엑셀 파서(SheetJS)가 로드되지 않았습니다.');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);
      const wb = XLSX.read(data, { type: 'array' });
      workbookRef = wb;

      const sheetSelect = document.getElementById('sheetSelect');
      sheetSelect.dataset.fileName = file.name;
      sheetSelect.innerHTML = wb.SheetNames.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
      sheetSelect.disabled = wb.SheetNames.length <= 1;

      // Auto-select sheet containing expected headers ('투자중점' + '주요사업명')
      let targetSheet = wb.SheetNames[0];
      for (const name of wb.SheetNames) {
        const aoa = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true });
        if (findHeaderRowIndex(aoa) !== -1) {
          targetSheet = name;
          break;
        }
      }
      sheetSelect.value = targetSheet;
      parseSheet(wb, targetSheet, file.name);
    } catch (err) {
      alert('엑셀 파일을 읽는 중 오류가 발생했습니다: ' + err.message);
    }
  };
  reader.readAsArrayBuffer(file);
}

function findHeaderRowIndex(aoa) {
  for (let i = 0; i < Math.min(aoa.length, 15); i++) {
    const row = (aoa[i] || []).map((c) => String(c || '').replace(/\s+/g, ''));
    if (row.some((c) => c.includes('투자중점')) && row.some((c) => c.includes('주요사업명'))) {
      return i;
    }
  }
  return -1;
}

function parseNum(val) {
  if (val === null || val === undefined || val === '' || val === '-') return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const cleaned = String(val).replace(/[,+\s억원]/g, '').replace('△', '-');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function parseSheet(wb, sheetName, fileName) {
  const aoa = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, raw: true, defval: '' });
  const hIdx = findHeaderRowIndex(aoa);
  if (hIdx === -1) {
    alert(`"${sheetName}" 시트에서 '투자중점', '주요사업명' 헤더를 찾지 못했습니다.`);
    return;
  }

  const headers = aoa[hIdx].map((h) => String(h || '').replace(/\s+/g, ''));
  const colOf = (keywords, fallbackIdx) => {
    const idx = headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));
    return idx !== -1 ? idx : fallbackIdx;
  };

  const idxSeq = colOf(['연번'], 0);
  const idxFocus = colOf(['투자중점'], 1);
  const idxTask = colOf(['중점추진과제', '중점추진'], 2);
  const idxName = colOf(['주요사업명', '사업명'], 3);
  const idxGubun = colOf(['구분'], 4);
  const idxB26 = colOf(["'26", '2026', '26년'], 5);
  const idxB27 = colOf(["'27", '2027', '27년'], 6);
  const idxDetail = colOf(['주요내용', '세부내용'], 9);
  const idxSource = colOf(['출처'], 10);

  const parsed = [];
  for (let r = hIdx + 1; r < aoa.length; r++) {
    const row = aoa[r] || [];
    const rawSeq = String(row[idxSeq] ?? '').trim();
    const name = String(row[idxName] ?? '').trim();
    if (!name || rawSeq === '합계' || name === '합계') continue;

    const b26 = parseNum(row[idxB26]);
    const b27 = parseNum(row[idxB27]);
    const diff = b27 - b26;
    const rate = b26 === 0 ? null : Math.round((diff / b26) * 1000) / 10;

    parsed.push({
      seq: Number(rawSeq) || parsed.length + 1,
      focus: String(row[idxFocus] ?? '').trim(),
      task: String(row[idxTask] ?? '').trim(),
      name,
      gubun: String(row[idxGubun] ?? '').trim() || '기타',
      b26,
      b27,
      diff,
      rate,
      detail: String(row[idxDetail] ?? '').trim(),
      source: String(row[idxSource] ?? '').trim(),
    });
  }

  if (parsed.length === 0) {
    alert('파싱된 사업 행이 없습니다.');
    return;
  }

  resetFilters(false);
  loadRows(parsed, `${fileName} · ${sheetName}`);
}

function loadRows(rows, sourceLabel) {
  allRows = rows;
  document.getElementById('dataSourceLabel').textContent = `${sourceLabel} (${rows.length}건)`;
  populateFilterControls();
  renderAll();
}

function bindFilters() {
  const selFocus = document.getElementById('filterFocus');
  const selTask = document.getElementById('filterTask');
  const inputSearch = document.getElementById('filterSearch');
  const btnReset = document.getElementById('btnResetFilters');

  selFocus.addEventListener('change', () => {
    state.focus = selFocus.value;
    state.task = 'ALL';
    populateTaskOptions();
    renderAll();
  });

  selTask.addEventListener('change', () => {
    state.task = selTask.value;
    renderAll();
  });

  inputSearch.addEventListener('input', () => {
    state.search = inputSearch.value.trim().toLowerCase();
    renderAll();
  });

  btnReset.addEventListener('click', () => {
    resetFilters(true);
  });

  document.querySelectorAll('th[data-sort-key]').forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.sortKey;
      if (state.tableSortKey === key) {
        state.tableSortAsc = !state.tableSortAsc;
      } else {
        state.tableSortKey = key;
        state.tableSortAsc = key === 'seq';
      }
      renderTable(getFilteredRows());
    });
  });
}

function bindToggles() {
  document.querySelectorAll('[data-donut-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-donut-metric]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.donutMetric = btn.dataset.donutMetric;
      renderGubunDonut(getFilteredRows());
    });
  });

  document.querySelectorAll('[data-task-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-task-sort]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.taskSort = btn.dataset.taskSort;
      renderTaskRanking(getFilteredRows());
    });
  });
}

function resetFilters(shouldRender) {
  state.focus = 'ALL';
  state.task = 'ALL';
  state.gubun = 'ALL';
  state.search = '';
  const selFocus = document.getElementById('filterFocus');
  const selTask = document.getElementById('filterTask');
  const inputSearch = document.getElementById('filterSearch');
  if (selFocus) selFocus.value = 'ALL';
  if (selTask) selTask.value = 'ALL';
  if (inputSearch) inputSearch.value = '';
  if (shouldRender) {
    populateFilterControls();
    renderAll();
  }
}

function populateFilterControls() {
  const selFocus = document.getElementById('filterFocus');
  const focuses = [...new Set(allRows.map((r) => r.focus).filter(Boolean))];
  selFocus.innerHTML = `<option value="ALL">전체 투자중점 (${focuses.length})</option>` +
    focuses.map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join('');
  selFocus.value = state.focus;

  populateTaskOptions();
  renderGubunChips();
}

function populateTaskOptions() {
  const selTask = document.getElementById('filterTask');
  const pool = state.focus === 'ALL' ? allRows : allRows.filter((r) => r.focus === state.focus);
  const tasks = [...new Set(pool.map((r) => r.task).filter(Boolean))];
  selTask.innerHTML = `<option value="ALL">전체 중점추진과제 (${tasks.length})</option>` +
    tasks.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
  selTask.value = tasks.includes(state.task) ? state.task : 'ALL';
  state.task = selTask.value;
}

function renderGubunChips() {
  const wrap = document.getElementById('gubunFilterChips');
  const counts = {};
  allRows.forEach((r) => {
    counts[r.gubun] = (counts[r.gubun] || 0) + 1;
  });
  const gubuns = Object.keys(counts);

  wrap.innerHTML = `
    <button type="button" class="chip-btn ${state.gubun === 'ALL' ? 'is-active' : ''}" data-gubun-chip="ALL">
      전체 (${allRows.length})
    </button>
  ` + gubuns.map((g) => `
    <button type="button" class="chip-btn ${state.gubun === g ? 'is-active' : ''}" data-gubun-chip="${escapeHtml(g)}">
      <span class="dot" style="background:${GUBUN_COLORS[g] || '#666'}"></span>
      ${escapeHtml(g)} (${counts[g]})
    </button>
  `).join('');

  wrap.querySelectorAll('[data-gubun-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gubun = btn.dataset.gubunChip;
      wrap.querySelectorAll('[data-gubun-chip]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderAll();
    });
  });
}

function getFilteredRows() {
  return allRows.filter((r) => {
    if (state.focus !== 'ALL' && r.focus !== state.focus) return false;
    if (state.task !== 'ALL' && r.task !== state.task) return false;
    if (state.gubun !== 'ALL' && r.gubun !== state.gubun) return false;
    if (state.search) {
      const hay = `${r.name} ${r.detail} ${r.task} ${r.focus} ${r.source}`.toLowerCase();
      if (!hay.includes(state.search)) return false;
    }
    return true;
  });
}

function renderAll() {
  const rows = getFilteredRows();
  renderFilterStatus(rows);
  renderKpis(rows);
  renderFocusBarChart(rows);
  renderGubunDonut(rows);
  renderTaskRanking(rows);
  renderDivergingChart(rows);
  renderScatterPlot(rows);
  renderHeatmap(rows);
  renderTopShareBar(rows);
  renderTable(rows);
}

function renderFilterStatus(rows) {
  const el = document.getElementById('filterStatusText');
  const parts = [];
  if (state.focus !== 'ALL') parts.push(`투자중점: ${state.focus}`);
  if (state.task !== 'ALL') parts.push(`과제: ${state.task}`);
  if (state.gubun !== 'ALL') parts.push(`구분: ${state.gubun}`);
  if (state.search) parts.push(`검색: "${state.search}"`);
  el.textContent = parts.length
    ? `필터 적용됨 (${parts.join(' · ')}) → ${rows.length}개 사업`
    : `전체 ${rows.length}개 세부사업 표시 중`;
}

function renderKpis(rows) {
  const sum26 = rows.reduce((acc, r) => acc + r.b26, 0);
  const sum27 = rows.reduce((acc, r) => acc + r.b27, 0);
  const diff = sum27 - sum26;
  const rate = sum26 > 0 ? ((diff / sum26) * 100).toFixed(1) : '0.0';
  const newCount = rows.filter((r) => r.gubun === '신규').length;
  const newPct = rows.length ? ((newCount / rows.length) * 100).toFixed(1) : '0.0';

  document.getElementById('kpiCount').textContent = `${rows.length.toLocaleString()}건`;
  document.getElementById('kpiCountSub').textContent = `전체 ${allRows.length}건 중 ${allRows.length ? ((rows.length / allRows.length) * 100).toFixed(1) : 0}%`;

  document.getElementById('kpiB26').textContent = `${Math.round(sum26).toLocaleString()}억`;
  document.getElementById('kpiB27').textContent = `${Math.round(sum27).toLocaleString()}억`;
  document.getElementById('kpiDiff').textContent = `${diff >= 0 ? '+' : ''}${Math.round(diff).toLocaleString()}억`;
  document.getElementById('kpiRate').textContent = `전년 대비 ${diff >= 0 ? '+' : ''}${rate}%`;
  document.getElementById('kpiNew').textContent = `${newCount}건`;
  document.getElementById('kpiNewSub').textContent = `필터 결과의 ${newPct}%`;
}

// 1. Focus Group Bar Chart
function renderFocusBarChart(rows) {
  const wrap = document.getElementById('focusBarChart');
  const map = new Map();
  rows.forEach((r) => {
    const k = r.focus || '미분류';
    if (!map.has(k)) map.set(k, { name: k, b26: 0, b27: 0, count: 0 });
    const item = map.get(k);
    item.b26 += r.b26;
    item.b27 += r.b27;
    item.count += 1;
  });
  const list = [...map.values()];
  if (!list.length) {
    wrap.innerHTML = '<div class="empty-msg">표시할 데이터가 없습니다.</div>';
    return;
  }
  const maxVal = Math.max(1, ...list.map((d) => Math.max(d.b26, d.b27)));

  wrap.innerHTML = `<div class="vbar-grid" style="grid-template-columns:repeat(${list.length}, minmax(0,1fr));">` +
    list.map((d, idx) => {
      const h26 = Math.max(6, Math.round((d.b26 / maxVal) * 150));
      const h27 = Math.max(8, Math.round((d.b27 / maxVal) * 150));
      const color = PALETTE[idx % PALETTE.length];
      const shortName = d.name.replace(/^\d+\.\s*/, '');
      return `
        <div class="vbar-col" data-click-focus="${escapeHtml(d.name)}" title="클릭하여 '${escapeHtml(d.name)}' 필터">
          <div class="vbar-val">${Math.round(d.b27).toLocaleString()}억</div>
          <div class="vbar-pair">
            <div class="vbar-rect prev" style="height:${h26}px" title="'26년: ${Math.round(d.b26).toLocaleString()}억"></div>
            <div class="vbar-rect" style="height:${h27}px; background:${color}" title="'27년: ${Math.round(d.b27).toLocaleString()}억"></div>
          </div>
          <div class="vbar-label">${escapeHtml(shortName)}<br><small>(${d.count}건)</small></div>
        </div>
      `;
    }).join('') + '</div>';

  wrap.querySelectorAll('[data-click-focus]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = el.dataset.clickFocus;
      state.focus = state.focus === target ? 'ALL' : target;
      state.task = 'ALL';
      document.getElementById('filterFocus').value = state.focus;
      populateTaskOptions();
      renderAll();
    });
  });
}

// 2. Gubun Donut Chart
function renderGubunDonut(rows) {
  const svg = document.getElementById('gubunDonutSvg');
  const legend = document.getElementById('gubunDonutLegend');
  const map = new Map();
  rows.forEach((r) => {
    if (!map.has(r.gubun)) map.set(r.gubun, { name: r.gubun, count: 0, b27: 0 });
    const item = map.get(r.gubun);
    item.count += 1;
    item.b27 += r.b27;
  });

  const list = [...map.values()];
  const total = list.reduce((a, d) => a + (state.donutMetric === 'count' ? d.count : d.b27), 0);

  svg.querySelectorAll('.donut-seg').forEach((n) => n.remove());
  if (!total) {
    document.getElementById('donutCenterVal').textContent = '0';
    legend.innerHTML = '';
    return;
  }

  const radius = 84;
  const circ = 2 * Math.PI * radius;
  let offset = 0;

  list.forEach((d) => {
    const val = state.donutMetric === 'count' ? d.count : d.b27;
    const segLen = (val / total) * circ;
    const color = GUBUN_COLORS[d.name] || '#9CA3AF';
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', '115');
    c.setAttribute('cy', '115');
    c.setAttribute('r', String(radius));
    c.setAttribute('fill', 'none');
    c.setAttribute('stroke', color);
    c.setAttribute('stroke-width', '34');
    c.setAttribute('stroke-dasharray', `${segLen} ${circ - segLen}`);
    c.setAttribute('stroke-dashoffset', String(-offset));
    c.classList.add('donut-seg');
    c.style.cursor = 'pointer';
    c.addEventListener('click', () => toggleGubunFilter(d.name));
    svg.appendChild(c);
    offset += segLen;
  });

  document.getElementById('donutCenterLabel').textContent = state.donutMetric === 'count' ? '총 사업수' : "'27년 합계";
  document.getElementById('donutCenterVal').textContent = state.donutMetric === 'count'
    ? `${rows.length}건`
    : `${Math.round(total).toLocaleString()}억`;

  legend.innerHTML = list.map((d) => {
    const val = state.donutMetric === 'count' ? d.count : d.b27;
    const pct = ((val / total) * 100).toFixed(1);
    const valStr = state.donutMetric === 'count' ? `${d.count}건` : `${Math.round(d.b27).toLocaleString()}억`;
    return `
      <button type="button" class="mini-legend-btn" data-click-gubun="${escapeHtml(d.name)}">
        <span class="dot" style="background:${GUBUN_COLORS[d.name] || '#9CA3AF'}"></span>
        <span><strong>${escapeHtml(d.name)}</strong> ${valStr} (${pct}%)</span>
      </button>
    `;
  }).join('');

  legend.querySelectorAll('[data-click-gubun]').forEach((btn) => {
    btn.addEventListener('click', () => toggleGubunFilter(btn.dataset.clickGubun));
  });
}

function toggleGubunFilter(gubun) {
  state.gubun = state.gubun === gubun ? 'ALL' : gubun;
  renderGubunChips();
  renderAll();
}

// 3. Task Horizontal Ranking
function renderTaskRanking(rows) {
  const wrap = document.getElementById('taskRankingChart');
  const map = new Map();
  rows.forEach((r) => {
    const k = r.task || '기타';
    if (!map.has(k)) map.set(k, { name: k, b27: 0, diff: 0, count: 0 });
    const item = map.get(k);
    item.b27 += r.b27;
    item.diff += r.diff;
    item.count += 1;
  });

  const sorted = [...map.values()].sort((a, b) => b[state.taskSort] - a[state.taskSort]);
  if (!sorted.length) {
    wrap.innerHTML = '<div class="empty-msg">표시할 과제가 없습니다.</div>';
    return;
  }
  const maxVal = Math.max(1, ...sorted.map((d) => Math.abs(d[state.taskSort])));

  wrap.innerHTML = sorted.map((d, i) => {
    const val = d[state.taskSort];
    const pct = Math.max(4, Math.round((Math.abs(val) / maxVal) * 100));
    const color = PALETTE[i % PALETTE.length];
    return `
      <div class="hbar-row" data-click-task="${escapeHtml(d.name)}">
        <div class="hbar-label" title="${escapeHtml(d.name)}">${escapeHtml(d.name)} <small>(${d.count})</small></div>
        <div class="hbar-track">
          <div class="hbar-fill" style="width:${pct}%; background:${color};"></div>
        </div>
        <div class="hbar-num">${val >= 0 && state.taskSort === 'diff' ? '+' : ''}${Math.round(val).toLocaleString()}억</div>
      </div>
    `;
  }).join('');

  wrap.querySelectorAll('[data-click-task]').forEach((el) => {
    el.addEventListener('click', () => {
      const t = el.dataset.clickTask;
      state.task = state.task === t ? 'ALL' : t;
      document.getElementById('filterTask').value = state.task;
      renderAll();
    });
  });
}

// 4. Diverging Bar Chart (Top Increases & Decreases)
function renderDivergingChart(rows) {
  const wrap = document.getElementById('divergingChart');
  const topInc = [...rows].filter((r) => r.diff > 0).sort((a, b) => b.diff - a.diff).slice(0, 6);
  const topDec = [...rows].filter((r) => r.diff < 0).sort((a, b) => a.diff - b.diff).slice(0, 4);
  const combined = [...topInc, ...topDec];

  if (!combined.length) {
    wrap.innerHTML = '<div class="empty-msg">증감 변동 사업이 없습니다.</div>';
    return;
  }
  const maxAbs = Math.max(1, ...combined.map((r) => Math.abs(r.diff)));

  wrap.innerHTML = combined.map((r) => {
    const w = Math.max(5, Math.round((Math.abs(r.diff) / maxAbs) * 100));
    const isPos = r.diff >= 0;
    return `
      <div class="div-row">
        <div class="div-name" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</div>
        <div class="div-bar-area">
          <div class="div-side left">
            ${!isPos ? `<div class="div-fill neg" style="width:${w}%"></div>` : ''}
          </div>
          <div class="div-axis"></div>
          <div class="div-side right">
            ${isPos ? `<div class="div-fill pos" style="width:${w}%"></div>` : ''}
          </div>
        </div>
        <div class="div-val ${isPos ? 'up' : 'down'}">${isPos ? '+' : ''}${Math.round(r.diff).toLocaleString()}억</div>
      </div>
    `;
  }).join('');
}

// 5. Scatter Plot (Budget vs Growth Rate %)
function renderScatterPlot(rows) {
  const svg = document.getElementById('scatterSvg');
  const tooltip = document.getElementById('scatterTooltip');
  const pts = rows.filter((r) => r.rate !== null && r.b27 > 0);
  svg.innerHTML = '';

  const W = 540, H = 260, pad = 42;
  // Axes
  svg.innerHTML += `
    <line x1="${pad}" y1="${H - pad}" x2="${W - 16}" y2="${H - pad}" stroke="#111" stroke-width="1.5"/>
    <line x1="${pad}" y1="16" x2="${pad}" y2="${H - pad}" stroke="#111" stroke-width="1.5"/>
    <text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#666">'27년 예산 규모 (로그 스케일, 억원)</text>
    <text x="14" y="${H / 2}" text-anchor="middle" font-size="11" fill="#666" transform="rotate(-90 14 ${H / 2})">증감률 (%)</text>
  `;

  if (!pts.length) return;

  const maxLog = Math.max(1, ...pts.map((r) => Math.log10(r.b27 + 1)));
  const rates = pts.map((r) => Math.max(-100, Math.min(400, r.rate)));
  const minR = Math.min(0, ...rates);
  const maxR = Math.max(100, ...rates);

  // Zero line
  const zeroY = (H - pad) - ((0 - minR) / (maxR - minR || 1)) * (H - pad - 24);
  svg.innerHTML += `<line x1="${pad}" y1="${zeroY}" x2="${W - 16}" y2="${zeroY}" stroke="#CBD5E1" stroke-dasharray="4 4"/>`;

  pts.forEach((r) => {
    const x = pad + (Math.log10(r.b27 + 1) / maxLog) * (W - pad - 28);
    const clampedR = Math.max(-100, Math.min(400, r.rate));
    const y = (H - pad) - ((clampedR - minR) / (maxR - minR || 1)) * (H - pad - 24);
    const color = GUBUN_COLORS[r.gubun] || '#5CB8F6';
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', x.toFixed(1));
    circle.setAttribute('cy', y.toFixed(1));
    circle.setAttribute('r', '6');
    circle.setAttribute('fill', color);
    circle.setAttribute('fill-opacity', '0.82');
    circle.setAttribute('stroke', '#111');
    circle.setAttribute('stroke-width', '1');
    circle.style.cursor = 'pointer';

    circle.addEventListener('mouseenter', () => {
      tooltip.style.display = 'block';
      tooltip.innerHTML = `<strong>${escapeHtml(r.name)}</strong><br/>'27년: ${r.b27.toLocaleString()}억 · 증감률: ${r.rate}% (${escapeHtml(r.gubun)})`;
    });
    circle.addEventListener('mouseleave', () => {
      tooltip.style.display = 'none';
    });
    svg.appendChild(circle);
  });
}

// 6. Cross-tab Heatmap Matrix (Focus x Gubun)
function renderHeatmap(rows) {
  const wrap = document.getElementById('heatmapMatrix');
  const focuses = [...new Set(rows.map((r) => r.focus).filter(Boolean))];
  const gubuns = [...new Set(allRows.map((r) => r.gubun).filter(Boolean))];

  if (!focuses.length) {
    wrap.innerHTML = '<div class="empty-msg">교차 분석 데이터가 없습니다.</div>';
    return;
  }

  let maxCnt = 1;
  const grid = {};
  rows.forEach((r) => {
    const key = `${r.focus}__${r.gubun}`;
    if (!grid[key]) grid[key] = { count: 0, b27: 0 };
    grid[key].count += 1;
    grid[key].b27 += r.b27;
    if (grid[key].count > maxCnt) maxCnt = grid[key].count;
  });

  wrap.innerHTML = `
    <table class="heatmap-table">
      <thead>
        <tr>
          <th>투자중점 \\ 구분</th>
          ${gubuns.map((g) => `<th>${escapeHtml(g)}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${focuses.map((f) => `
          <tr>
            <td class="hm-row-title">${escapeHtml(f.replace(/^\d+\.\s*/, ''))}</td>
            ${gubuns.map((g) => {
              const cell = grid[`${f}__${g}`] || { count: 0, b27: 0 };
              const alpha = cell.count ? (0.15 + (cell.count / maxCnt) * 0.75).toFixed(2) : 0.04;
              const bg = cell.count ? `rgba(227, 35, 107, ${alpha})` : '#F4F5F7';
              const color = cell.count / maxCnt > 0.55 ? '#FFFFFF' : '#111111';
              return `<td style="background:${bg}; color:${color};">
                <strong>${cell.count}건</strong><br/><small>${Math.round(cell.b27).toLocaleString()}억</small>
              </td>`;
            }).join('')}
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// 7. Top 10 Share Stacked Bar
function renderTopShareBar(rows) {
  const wrap = document.getElementById('topShareWrap');
  const total = rows.reduce((a, r) => a + r.b27, 0);
  const top = [...rows].sort((a, b) => b.b27 - a.b27).slice(0, 8);
  if (!total || !top.length) {
    wrap.innerHTML = '<div class="empty-msg">표시할 항목이 없습니다.</div>';
    return;
  }
  const topSum = top.reduce((a, r) => a + r.b27, 0);
  const rest = Math.max(0, total - topSum);

  const segments = [
    ...top.map((r, i) => ({ name: r.name, val: r.b27, color: PALETTE[i % PALETTE.length] })),
    ...(rest > 0 ? [{ name: '기타 사업 합계', val: rest, color: '#CBD5E1' }] : []),
  ];

  wrap.innerHTML = `
    <div class="stack-bar">
      ${segments.map((s) => `<div style="width:${(s.val / total) * 100}%; background:${s.color};" title="${escapeHtml(s.name)}: ${Math.round(s.val).toLocaleString()}억 (${((s.val / total) * 100).toFixed(1)}%)"></div>`).join('')}
    </div>
    <div class="stack-legend">
      ${segments.map((s) => `<span><i class="dot" style="background:${s.color}"></i> ${escapeHtml(s.name)} (${((s.val / total) * 100).toFixed(1)}%)</span>`).join('')}
    </div>
  `;
}

function renderTable(rows) {
  const tbody = document.getElementById('detailTableBody');
  const sorted = [...rows].sort((a, b) => {
    const k = state.tableSortKey;
    let va = a[k] ?? -999999;
    let vb = b[k] ?? -999999;
    if (typeof va === 'string') return state.tableSortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
    return state.tableSortAsc ? va - vb : vb - va;
  });

  if (!sorted.length) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center; padding:28px;">조건에 맞는 세부사업이 없습니다.</td></tr>';
    return;
  }

  tbody.innerHTML = sorted.map((r) => {
    const gColor = GUBUN_COLORS[r.gubun] || '#9CA3AF';
    const gText = (r.gubun === '변경' || r.gubun === '확대') ? '#111111' : '#FFFFFF';
    const rateStr = r.rate === null ? '신규' : `${r.rate > 0 ? '+' : ''}${r.rate}%`;
    const diffStr = `${r.diff > 0 ? '+' : ''}${Math.round(r.diff).toLocaleString()}`;
    return `
      <tr>
        <td class="num">${r.seq}</td>
        <td>${escapeHtml(r.focus)}</td>
        <td>${escapeHtml(r.task)}</td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td><span class="pill-badge" style="background:${gColor}; color:${gText}; font-size:0.75rem; padding:3px 10px;">${escapeHtml(r.gubun)}</span></td>
        <td class="num">${r.b26 === 0 ? '-' : Math.round(r.b26).toLocaleString()}</td>
        <td class="num"><strong>${Math.round(r.b27).toLocaleString()}</strong></td>
        <td class="num ${r.diff >= 0 ? 'rate-up' : 'rate-down'}">${diffStr}</td>
        <td class="num">${rateStr}</td>
        <td>${escapeHtml(r.detail)} <small style="color:#666;">${escapeHtml(r.source)}</small></td>
      </tr>
    `;
  }).join('');
}

function exportFilteredCsv() {
  const rows = getFilteredRows();
  const header = ['연번', '투자중점', '중점추진과제', '주요사업명', '구분', "'26년 당초(억원)", "'27년 변경(억원)", '증감액(억원)', '증감률(%)', '주요 내용', '출처'];
  const lines = [
    header.join(','),
    ...rows.map((r) => [
      r.seq,
      csvCell(r.focus),
      csvCell(r.task),
      csvCell(r.name),
      csvCell(r.gubun),
      r.b26,
      r.b27,
      r.diff,
      r.rate === null ? '신규' : `${r.rate}%`,
      csvCell(r.detail),
      csvCell(r.source),
    ].join(',')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '필터_세부사업_결과.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function csvCell(v) {
  const s = String(v || '').replace(/"/g, '""');
  return `"${s}"`;
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
