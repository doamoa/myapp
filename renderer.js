/* ── 전역 상태 ─────────────────────────────────────────── */
let appData = { equipment: [], vehicles: [], facilities: [], consumables: [], workOrders: [], categories: {} };
let currentPage = 'dashboard';
let editingItem = null;
let editingType = null;
let confirmCallback = null;

// 4가지 데이터 타입
const DATA_TYPES = ['equipment', 'vehicles', 'facilities', 'consumables'];

/* ── 차량 점검/보수 항목 (토글 방식) ───────────────────── */
const VEHICLE_MAINT_ITEMS = [
  { key: 'inspectionDue',  label: '정기검사 만료일',  type: 'date',   icon: '🔍' },
  { key: 'insuranceDue',   label: '보험 만료일',      type: 'date',   icon: '🛡️' },
  { key: 'oilChangeDate',  label: '엔진오일 교환일',  type: 'date',   icon: '🛢️' },
  { key: 'tireChangeDate', label: '타이어 교체일',     type: 'date',   icon: '⚙️' },
  { key: 'brakeCheckDate', label: '브레이크 점검일',   type: 'date',   icon: '🔧' },
  { key: 'batteryDate',    label: '배터리 교체/점검일',type: 'date',   icon: '🔋' },
  { key: 'filterDate',     label: '필터 교환일',       type: 'date',   icon: '🌀' },
  { key: 'coolantDate',    label: '냉각수 교환일',     type: 'date',   icon: '💧' },
  { key: 'beltDate',       label: '벨트류 교체일',     type: 'date',   icon: '🔗' },
  { key: 'alignDate',      label: '얼라인먼트 점검일', type: 'date',   icon: '📐' },
  { key: 'bodyRepairDate', label: '차체/적재함 보수일', type: 'date',   icon: '🚛' },
  { key: 'lastServiceDate',label: '최근 종합정비일',   type: 'date',   icon: '🏭' },
  { key: 'tireStatus',     label: '타이어 상태',       type: 'text',   icon: '🛞', placeholder: '예) 양호 / 교체 필요' },
  { key: 'batteryStatus',  label: '배터리 상태',       type: 'text',   icon: '🔋', placeholder: '예) 양호' },
  { key: 'maintMemo',      label: '점검 메모',         type: 'textarea', icon: '📝', placeholder: '추가 점검 사항...' },
];

/* ── 시설/소모품 템플릿 시스템 ──────────────────────────── */
// 카테고리 → 템플릿 매핑 (시설)
const FACILITY_TEMPLATE_MAP = {
  '야외화장실': 'toilet',
  '건축/구조': 'facility_structure',
  '급수/배수': 'facility_water',
  '전기/조명': 'facility_electric',
};

// 카테고리 → 템플릿 매핑 (차량)
const VEHICLE_TEMPLATE_MAP = {
  '포터/트럭': 'porter',
  '살수차': 'water_truck',
};

// 카테고리 → 템플릿 매핑 (소모품)
const CONSUMABLE_TEMPLATE_MAP = {
  '도장-페인트': 'paint',
};

const UNIT_OPTIONS = ['mm', 'cm', 'm', '자', 'inch', 'L', '톤', 'kg', 'HP'];

const TEMPLATE_FIELDS = {
  toilet: [
    { key: 'toiletType', label: '구분', type: 'select-static', options: ['남성', '여성', '공용'] },
    { key: 'widthValue', label: '가로', type: 'number', placeholder: '예) 1800' },
    { key: 'depthValue', label: '세로', type: 'number', placeholder: '예) 2200' },
    { key: 'heightValue', label: '높이', type: 'number', placeholder: '예) 2500' },
    { key: 'sizeUnit', label: '치수 단위', type: 'unit-select', options: ['mm', 'cm', 'm', '자'] },
    { key: 'material', label: '재질', type: 'text', placeholder: '예) 판넬, FRP, 갈바' },
    { key: 'doorCount', label: '문 수량', type: 'number', placeholder: '예) 2' },
    { key: 'toiletCount', label: '변기 수량', type: 'number', placeholder: '예) 2' },
    { key: 'sinkCount', label: '세면대 수량', type: 'number', placeholder: '예) 1' },
    { key: 'waterMethod', label: '급수 방식', type: 'text', placeholder: '예) 상수도 직결' },
    { key: 'drainMethod', label: '배수 방식', type: 'text', placeholder: '예) 오수관 연결' },
    { key: 'ventilation', label: '환기', type: 'select-static', options: ['있음', '없음'] },
    { key: 'powerSupply', label: '전기', type: 'select-static', options: ['있음', '없음'] },
    { key: 'inspectionCycle', label: '점검 주기', type: 'text', placeholder: '예) 월 1회' },
    { key: 'memo', label: '상세 메모', type: 'textarea', placeholder: '보수 필요사항, 악취, 누수, 침하 등' }
  ],
  porter: [
    { key: 'vehicleNumber', label: '차량번호', type: 'text', required: true, placeholder: '예) 12가3456' },
    { key: 'vehicleType', label: '차종', type: 'text', placeholder: '예) 현대 포터2' },
    { key: 'yearModel', label: '연식', type: 'text', placeholder: '예) 2022' },
    { key: 'fuelType', label: '연료', type: 'select-static', options: ['디젤', '가솔린', 'LPG', '전기'] },
    { key: 'displacement', label: '배기량', type: 'text', placeholder: '예) 2,497cc' },
    { key: 'payload', label: '적재중량', type: 'text', placeholder: '예) 1톤' },
    { key: 'mileage', label: '주행거리', type: 'text', placeholder: '예) 45,000km' },
    { key: 'manager', label: '담당자', type: 'text', placeholder: '예) 홍길동' },
    { key: 'memo', label: '상세 메모', type: 'textarea', placeholder: '차량 특이사항 등' }
  ],
  water_truck: [
    { key: 'vehicleNumber', label: '차량번호', type: 'text', required: true, placeholder: '예) 98나1234' },
    { key: 'yearModel', label: '연식', type: 'text', placeholder: '예) 2021' },
    { key: 'tankValue', label: '물탱크 용량', type: 'number', placeholder: '예) 3000' },
    { key: 'tankUnit', label: '탱크 단위', type: 'unit-select', options: ['L', '톤'] },
    { key: 'pumpSpec', label: '펌프 사양', type: 'text', placeholder: '예) 5HP 고압펌프' },
    { key: 'hoseLength', label: '호스 길이', type: 'text', placeholder: '예) 20m' },
    { key: 'nozzleType', label: '노즐 방식', type: 'text', placeholder: '예) 직사/분무 겸용' },
    { key: 'sprayRange', label: '분사거리', type: 'text', placeholder: '예) 8m' },
    { key: 'ptoYn', label: 'PTO 여부', type: 'select-static', options: ['있음', '없음'] },
    { key: 'winterCare', label: '동절기 관리', type: 'text', placeholder: '예) 배수 후 보관' },
    { key: 'leakCheck', label: '누수 여부', type: 'select-static', options: ['없음', '있음'] },
    { key: 'manager', label: '담당자', type: 'text', placeholder: '예) 홍길동' },
    { key: 'memo', label: '상세 메모', type: 'textarea', placeholder: '분사 상태, 탱크 상태, 펌프 이상 유무 등' }
  ],
  paint: [
    { key: 'maker', label: '제조사', type: 'text', placeholder: '예) 노루페인트' },
    { key: 'productName', label: '제품명', type: 'text', placeholder: '예) 외부용 수성페인트' },
    { key: 'color', label: '색상', type: 'text', placeholder: '예) 녹색' },
    { key: 'colorCode', label: '색번호', type: 'text', placeholder: '예) N-45' },
    { key: 'gloss', label: '광택', type: 'select-static', options: ['무광', '반광', '유광'] },
    { key: 'paintType', label: '도료 종류', type: 'select-static', options: ['수성', '유성', '에폭시', '우레탄'] },
    { key: 'capacityValue', label: '용량', type: 'number', placeholder: '예) 18' },
    { key: 'capacityUnit', label: '용량 단위', type: 'unit-select', options: ['L', 'kg'] },
    { key: 'coverage', label: '도장면적', type: 'text', placeholder: '예) 90㎡/1회' },
    { key: 'dryTime', label: '건조시간', type: 'text', placeholder: '예) 2시간' },
    { key: 'dilution', label: '희석비', type: 'text', placeholder: '예) 5~10%' },
    { key: 'targetSurface', label: '적용부위', type: 'text', placeholder: '예) 철재 난간, 외벽' },
    { key: 'storageMethod', label: '보관방법', type: 'text', placeholder: '예) 직사광선 피해서 실내보관' },
    { key: 'memo', label: '상세 메모', type: 'textarea', placeholder: 'MSDS 여부, 개봉일, 잔량 등' }
  ],
  facility_structure: [],
  facility_water: [],
  facility_electric: [],
};

/* ── 페이지 설정 ────────────────────────────────────────── */
const PAGE_CONFIG = {
  equipment: {
    label: '장비',
    icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    fields: [
      { key: 'name',     label: '장비명',    type: 'text',     required: true,  placeholder: '예) 앵글 그라인더 4인치' },
      { key: 'category', label: '분류',      type: 'select',   required: true,  source: 'equipment' },
      { key: 'model',    label: '모델명',    type: 'text',     required: false, placeholder: '예) AG40C-900' },
      { key: 'maker',    label: '제조사',    type: 'text',     required: false, placeholder: '예) 마끼다' },
      { key: 'spec',     label: '규격/제원', type: 'text',     required: false, placeholder: '예) 무부하 11,000rpm / 900W' },
      { key: 'price',    label: '평균가격(2026)', type: 'text', required: false, placeholder: '예) 52,000' },
      { key: 'quantity', label: '수량',      type: 'number',   required: false, placeholder: '0' },
      { key: 'unit',     label: '단위',      type: 'text',     required: false, placeholder: '예) 대, 개' },
      { key: 'location', label: '보관위치',  type: 'text',     required: false, placeholder: '예) A-01 선반' },
      { key: 'condition',label: '상태',      type: 'badge-select', required: false,
        options: [{ value: '정상', color: 'green' }, { value: '점검필요', color: 'yellow' }, { value: '수리중', color: 'orange' }, { value: '폐기', color: 'red' }]
      },
      { key: 'note',     label: '비고',      type: 'textarea', required: false, placeholder: '추가 메모...' },
    ],
    columns: ['name', 'category', 'model', 'maker', 'spec', 'price', 'quantity', 'condition'],
    colLabels: { name: '장비명', category: '분류', model: '모델명', maker: '제조사', spec: '규격/제원', price: '평균가격', quantity: '수량', condition: '상태' }
  },
  vehicles: {
    label: '차량',
    icon: '<path d="M5 17h14M5 17a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l2-3h8l2 3h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2M5 17a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M15 17a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    fields: [
      { key: 'name',         label: '차량명',      type: 'text',     required: true,  placeholder: '예) 포터2 1호차' },
      { key: 'category',     label: '분류',        type: 'select',   required: true,  source: 'vehicles' },
      { key: 'templateType', label: '템플릿',      type: 'text',     required: false, hidden: true },
      { key: 'location',     label: '주차위치',    type: 'text',     required: false, placeholder: '예) 주차장 A구역' },
      { key: 'standard',     label: '적용규격',    type: 'text',     required: false, placeholder: '예) 자동차관리법' },
      { key: 'usage',        label: '주용도',      type: 'text',     required: false, placeholder: '예) 현장운반' },
      { key: 'memo',         label: '공통 메모',   type: 'textarea', required: false, placeholder: '차량 특이사항' },
    ],
    columns: ['name', 'category', 'vehicleNumber', 'vehicleType', 'yearModel', 'manager'],
    colLabels: { name: '차량명', category: '분류', vehicleNumber: '차량번호', vehicleType: '차종', yearModel: '연식', manager: '담당자' }
  },
  facilities: {
    label: '시설',
    icon: '<path d="M3 21h18M5 21V7l8-4v18M13 21V3l6 3v15M9 8h1M9 12h1M9 16h1M16 8h1M16 12h1M16 16h1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    fields: [
      { key: 'name',         label: '시설명',      type: 'text',     required: true,  placeholder: '예) 야외화장실 A동' },
      { key: 'category',     label: '분류',        type: 'select',   required: true,  source: 'facilities' },
      { key: 'templateType', label: '템플릿',      type: 'text',     required: false, hidden: true },
      { key: 'location',     label: '위치',        type: 'text',     required: false, placeholder: '예) 제2묘역 입구' },
      { key: 'standard',     label: '적용규격',    type: 'text',     required: false, placeholder: '예) KS, 건축법' },
      { key: 'usage',        label: '주용도',      type: 'text',     required: false, placeholder: '예) 시설관리' },
      { key: 'drawingRef',   label: '도면 참조',   type: 'text',     required: false, placeholder: '예) 구조도 S-01' },
      { key: 'memo',         label: '공통 메모',   type: 'textarea', required: false, placeholder: '공통 특이사항' },
    ],
    columns: ['name', 'category', 'location', 'standard', 'usage'],
    colLabels: { name: '시설명', category: '분류', location: '위치', standard: '적용규격', usage: '주용도' }
  },
  consumables: {
    label: '소모품',
    icon: '<path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 3H8L6 7h12l-2-4z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    fields: [
      { key: 'name',     label: '품명',      type: 'text',     required: true,  placeholder: '예) M12 육각볼트' },
      { key: 'category', label: '분류',      type: 'select',   required: true,  source: 'consumables' },
      { key: 'templateType', label: '템플릿', type: 'text',    required: false, hidden: true },
      { key: 'spec',     label: '규격',      type: 'text',     required: false, placeholder: '예) M12×50, SS400' },
      { key: 'standard', label: '기준규격',  type: 'text',     required: false, placeholder: '예) KS B 1002' },
      { key: 'quantity', label: '재고수량',  type: 'number',   required: false, placeholder: '0' },
      { key: 'unit',     label: '단위',      type: 'text',     required: false, placeholder: '예) 개, EA, m, kg' },
      { key: 'minQty',   label: '최소재고',  type: 'number',   required: false, placeholder: '재고부족 알림 기준' },
      { key: 'location', label: '보관위치',  type: 'text',     required: false, placeholder: '예) B-03 선반' },
      { key: 'supplier', label: '공급업체',  type: 'text',     required: false, placeholder: '업체명' },
      { key: 'note',     label: '비고',      type: 'textarea', required: false, placeholder: '추가 메모...' },
    ],
    columns: ['name', 'category', 'spec', 'standard', 'quantity', 'unit', 'location'],
    colLabels: { name: '품명', category: '분류', spec: '규격', standard: '기준규격', quantity: '재고수량', unit: '단위', location: '보관위치' }
  }
};

/* ── 초기화 ─────────────────────────────────────────────── */
async function init() {
  appData = await window.api.loadData();
  if (!appData.workOrders) appData.workOrders = [];
  updateDataInfo();
  setupNav();
  setupTitlebar();
  renderPage('dashboard');
  /* 목록·분류·작업지시서·AI 페이지는 navigateTo에서 지연 생성 — 초기 부하/렉 완화 */
  setupModal();
  setupConfirm();
}

/* ── 타이틀바 ────────────────────────────────────────────── */
function setupTitlebar() {
  document.getElementById('btn-minimize').addEventListener('click', () => window.api.windowMinimize());
  document.getElementById('btn-maximize').addEventListener('click', () => window.api.windowMaximize());
  document.getElementById('btn-close').addEventListener('click', () => window.api.windowClose());
}

/* ── 네비게이션 ──────────────────────────────────────────── */
function setupNav() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });
  document.querySelectorAll('.stat-card[data-page]').forEach(card => {
    card.addEventListener('click', () => navigateTo(card.dataset.page));
  });
}

function navigateTo(page) {
  ensurePageShell(page);

  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === `page-${page}`));

  if (page === 'dashboard') renderDashboard();
}

/** 메뉴 진입 시에만 해당 페이지 DOM 생성·갱신 (기동 시 한꺼번에 그리지 않음) */
function ensurePageShell(page) {
  if (DATA_TYPES.includes(page)) {
    if (document.getElementById(`table-${page}`)) {
      refreshTable(page, currentSearchTerm(page), currentCategoryFilter(page));
      renderCategoryTree(page);
    } else {
      renderListPage(page);
    }
    return;
  }
  if (page === 'categories') {
    renderCategoryPage();
    return;
  }
  if (page === 'work-orders') {
    if (document.getElementById('wo-list-section')) {
      refreshWorkOrderListSection();
    } else {
      renderWorkOrdersPage();
    }
    return;
  }
  if (page === 'ai-settings') {
    if (document.getElementById('ai-api-key')) {
      window.api.loadAiConfig().then(config => {
        if (config?.apiKey) document.getElementById('ai-api-key').value = config.apiKey;
        if (config?.model) document.getElementById('ai-model').value = config.model;
      });
    } else {
      renderAiSettingsPage();
    }
  }
}

/* ── 데이터 정보 ─────────────────────────────────────────── */
function updateDataInfo() {
  const el = document.getElementById('data-info');
  const total = DATA_TYPES.reduce((sum, t) => sum + (appData[t]?.length || 0), 0);
  el.textContent = `총 ${total}개 항목`;
}

/* ── 대시보드 렌더 ───────────────────────────────────────── */
function renderDashboard() {
  document.getElementById('stat-equipment').textContent = appData.equipment?.length || 0;
  document.getElementById('stat-vehicles').textContent = appData.vehicles?.length || 0;
  document.getElementById('stat-facilities').textContent = appData.facilities?.length || 0;
  document.getElementById('stat-consumables').textContent = appData.consumables?.length || 0;

  // 최근 항목 (최신 8개)
  const all = [];
  for (const type of DATA_TYPES) {
    for (const item of (appData[type] || [])) {
      all.push({ ...item, _type: type });
    }
  }
  all.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  const recent = all.slice(0, 8);

  const container = document.getElementById('recent-list');
  if (recent.length === 0) {
    container.innerHTML = '<div class="empty-state small"><span>등록된 항목이 없습니다</span></div>';
    return;
  }
  container.innerHTML = recent.map(item => {
    const cfg = PAGE_CONFIG[item._type];
    const badge = item.condition ? `<span class="badge badge-${conditionColor(item.condition)}">${item.condition}</span>` : '';
    const sub = item.spec || item.size || item.capacity || item.model || item.vehicleNumber || '';
    return `
      <div class="recent-item" data-type="${item._type}" data-id="${item.id}">
        <div class="recent-type-badge ${item._type}">${cfg.label}</div>
        <div class="recent-info">
          <span class="recent-name">${escHtml(item.name)}</span>
          ${sub ? `<span class="recent-sub">${escHtml(sub)}</span>` : ''}
        </div>
        <div class="recent-meta">
          ${item.category ? `<span class="tag">${escHtml(item.category)}</span>` : ''}
          ${badge}
        </div>
        <div class="recent-date">${formatDate(item.updatedAt)}</div>
      </div>`;
  }).join('');

  container.querySelectorAll('.recent-item').forEach(el => {
    el.addEventListener('click', () => {
      navigateTo(el.dataset.type);
      setTimeout(() => highlightRow(el.dataset.id), 100);
    });
  });

  renderChecklist();
}

/* ── 개선 체크리스트 ─────────────────────────────────────── */
const IMPROVEMENT_CHECKLIST = [
  { id: 'chk-01', group: '데이터 구조', text: '장비 기본 데이터 카테고리와 실제 카테고리 매칭 확인', priority: 'high' },
  { id: 'chk-02', group: '데이터 구조', text: '소모품 기본 데이터 수량/단가 정보 입력', priority: 'high' },
  { id: 'chk-03', group: '데이터 구조', text: '시설 템플릿 미지원 카테고리 필드 추가 (건축/구조, 급수/배수 등)', priority: 'mid' },
  { id: 'chk-04', group: '데이터 구조', text: '차량 정보 실제 보유 차량 데이터로 교체', priority: 'mid' },
  { id: 'chk-05', group: 'UI/UX', text: '모달에서 카테고리 선택 시 대-중 구조 드롭다운으로 개선', priority: 'mid' },
  { id: 'chk-06', group: 'UI/UX', text: '테이블 컬럼 정렬(오름차순/내림차순) 기능', priority: 'low' },
  { id: 'chk-07', group: 'UI/UX', text: '테이블 행 클릭 시 상세 보기 패널 (우측 패널)', priority: 'low' },
  { id: 'chk-08', group: 'UI/UX', text: '페이지네이션 또는 무한 스크롤 (100건 이상 시)', priority: 'low' },
  { id: 'chk-09', group: '기능', text: '점검 이력 관리 (차량/시설별 정비 기록)', priority: 'high' },
  { id: 'chk-10', group: '기능', text: '재고 부족 알림 (소모품 최소수량 미달 시 대시보드 경고)', priority: 'mid' },
  { id: 'chk-11', group: '기능', text: '사진 첨부 기능 (장비/시설 사진 보관)', priority: 'mid' },
  { id: 'chk-12', group: '기능', text: '데이터 백업/복원 기능', priority: 'mid' },
  { id: 'chk-13', group: '기능', text: '인쇄용 보고서 출력 (장비목록, 재고현황)', priority: 'low' },
  { id: 'chk-14', group: '기능', text: '차량 검사/보험 만료일 D-day 알림', priority: 'high' },
  { id: 'chk-15', group: '분류 관리', text: '카테고리 관리 페이지에서 순서 드래그 정렬', priority: 'low' },
  { id: 'chk-16', group: '분류 관리', text: '카테고리 삭제 시 소속 아이템 일괄 이동 기능', priority: 'mid' },
];

function renderChecklist() {
  const wrap = document.getElementById('checklist-wrap');
  const progressEl = document.getElementById('checklist-progress');
  if (!wrap) return;

  const checked = appData._checklist || {};
  const total = IMPROVEMENT_CHECKLIST.length;
  const doneCount = Object.values(checked).filter(Boolean).length;
  if (progressEl) progressEl.textContent = `${doneCount}/${total} 완료`;

  const groups = {};
  IMPROVEMENT_CHECKLIST.forEach(item => {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push(item);
  });

  const priorityBadge = (p) => {
    const map = { high: ['높음', 'red'], mid: ['보통', 'yellow'], low: ['낮음', 'gray'] };
    const [label, color] = map[p] || ['', 'gray'];
    return `<span class="badge badge-${color}" style="font-size:10px;padding:2px 6px">${label}</span>`;
  };

  wrap.innerHTML = Object.entries(groups).map(([group, items]) => `
    <div class="chk-group">
      <div class="chk-group-title">${escHtml(group)}</div>
      ${items.map(item => `
        <label class="chk-item ${checked[item.id] ? 'done' : ''}">
          <input type="checkbox" class="chk-input" data-chk="${item.id}" ${checked[item.id] ? 'checked' : ''} />
          <span class="chk-text">${escHtml(item.text)}</span>
          ${priorityBadge(item.priority)}
        </label>
      `).join('')}
    </div>
  `).join('');

  wrap.querySelectorAll('.chk-input').forEach(input => {
    input.addEventListener('change', async () => {
      if (!appData._checklist) appData._checklist = {};
      appData._checklist[input.dataset.chk] = input.checked;
      input.closest('.chk-item').classList.toggle('done', input.checked);
      await window.api.saveItem('_checklist_update', { _checklist: appData._checklist });
      renderChecklist();
    });
  });
}

function conditionColor(val) {
  return { '정상': 'green', '점검필요': 'yellow', '수리중': 'orange', '폐기': 'red' }[val] || 'gray';
}

/* ── 목록 페이지 렌더 ────────────────────────────────────── */
function renderListPage(type) {
  const cfg = PAGE_CONFIG[type];
  const container = document.getElementById(`page-${type}`);
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${cfg.label} 관리</h1>
        <p class="page-subtitle" id="subtitle-${type}">총 0개 항목</p>
      </div>
      <div class="header-actions">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="1.8"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          <input type="text" class="search-input" id="search-${type}" placeholder="${cfg.label} 검색..." />
        </div>
        <button class="btn btn-ghost" id="export-${type}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7 10 12 15 17 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          내보내기
        </button>
        <button class="btn btn-primary" id="add-${type}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          ${cfg.label} 추가
        </button>
      </div>
    </div>
    <div class="list-layout">
      <div class="cat-tree-panel" id="cat-tree-${type}"></div>
      <div class="list-content">
        <div class="table-wrap">
          <table class="data-table" id="table-${type}">
            <thead>
              <tr>
                ${cfg.columns.map(col => `<th data-col="${col}">${cfg.colLabels[col] || col}</th>`).join('')}
                <th class="col-actions">작업</th>
              </tr>
            </thead>
            <tbody id="tbody-${type}"></tbody>
          </table>
          <div class="empty-state" id="empty-${type}" style="display:none">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" opacity=".3"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" stroke="currentColor" stroke-width="1.5"/></svg>
            <p>등록된 ${cfg.label}이 없습니다</p>
            <button class="btn btn-primary sm" data-add="${type}">첫 항목 추가</button>
          </div>
        </div>
      </div>
    </div>`;

  document.getElementById(`add-${type}`).addEventListener('click', () => openModal(type, null));
  document.getElementById(`export-${type}`).addEventListener('click', () => exportData(type));
  document.getElementById(`search-${type}`).addEventListener('input', e => filterTable(type, e.target.value));
  const emptyAddBtn = container.querySelector(`[data-add="${type}"]`);
  if (emptyAddBtn) emptyAddBtn.addEventListener('click', () => openModal(type, null));

  refreshTable(type);
  renderCategoryTree(type);
}

/* ── 테이블 갱신 ─────────────────────────────────────────── */
function refreshTable(type, searchTerm = '', categoryFilter = '') {
  const cfg = PAGE_CONFIG[type];
  const items = appData[type] || [];
  const subtitle = document.getElementById(`subtitle-${type}`);
  const tbody = document.getElementById(`tbody-${type}`);
  const empty = document.getElementById(`empty-${type}`);
  if (!tbody || !subtitle || !empty) return;

  // 대카테고리 활성 상태 확인
  const activeMajor = document.querySelector(`#cat-tree-${type} .ct-major.active`);
  if (activeMajor) {
    const major = activeMajor.dataset.major;
    const cats = appData.categories?.[type] || [];
    const matchingCats = cats.filter(c => c.startsWith(major + '-'));
    refreshTableByMultiCategory(type, searchTerm, matchingCats);
    return;
  }

  let filtered = items;
  if (searchTerm) {
    const q = searchTerm.toLowerCase();
    filtered = filtered.filter(item =>
      cfg.columns.some(col => String(item[col] ?? '').toLowerCase().includes(q))
    );
  }
  if (categoryFilter) {
    filtered = filtered.filter(item => item.category === categoryFilter);
  }

  subtitle.textContent = `총 ${items.length}개 항목${filtered.length !== items.length ? ` (${filtered.length}개 표시)` : ''}`;

  if (items.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'flex';
    document.getElementById(`table-${type}`).style.display = 'none';
    return;
  }
  empty.style.display = 'none';
  document.getElementById(`table-${type}`).style.display = 'table';

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${cfg.columns.length + 1}" class="no-result">검색 결과가 없습니다</td></tr>`;
    return;
  }

  renderTableBody(type, filtered);
}

function renderTableBody(type, filtered) {
  const cfg = PAGE_CONFIG[type];
  const tbody = document.getElementById(`tbody-${type}`);
  if (!tbody) return;

  tbody.innerHTML = filtered.map(item => `
    <tr data-id="${item.id}">
      ${cfg.columns.map(col => {
        if (col === 'condition') {
          return `<td><span class="badge badge-${conditionColor(item[col])}">${escHtml(item[col] || '-')}</span></td>`;
        }
        if (col === 'quantity') {
          const isLow = type === 'consumables' && item.minQty && Number(item.quantity) < Number(item.minQty);
          return `<td class="${isLow ? 'qty-low' : ''}">${escHtml(String(item[col] ?? '-'))}${isLow ? ' ⚠' : ''}</td>`;
        }
        if (col === 'price') {
          const v = item[col];
          return `<td class="col-price">${v ? '₩' + escHtml(String(v)) : '-'}</td>`;
        }
        return `<td>${escHtml(String(item[col] ?? '-'))}</td>`;
      }).join('')}
      <td class="col-actions">
        <button class="icon-btn edit" data-id="${item.id}" title="수정">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="icon-btn delete" data-id="${item.id}" title="삭제">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 11v6M14 11v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </td>
    </tr>`).join('');

  // 행 클릭 → 수정 모달
  tbody.querySelectorAll('tr[data-id]').forEach(row => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.icon-btn')) return;
      const item = (appData[type] || []).find(i => i.id === row.dataset.id);
      if (item) openModal(type, item);
    });
  });
  tbody.querySelectorAll('.icon-btn.edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = (appData[type] || []).find(i => i.id === btn.dataset.id);
      if (item) openModal(type, item);
    });
  });
  tbody.querySelectorAll('.icon-btn.delete').forEach(btn => {
    btn.addEventListener('click', () => showConfirm(`이 항목을 삭제하시겠습니까?`, async () => {
      await window.api.deleteItem(type, btn.dataset.id);
      appData = await window.api.loadData();
      refreshTable(type, currentSearchTerm(type), currentCategoryFilter(type));
      renderDashboard();
      updateDataInfo();
      showToast('삭제되었습니다', 'success');
    }));
  });
}

function currentSearchTerm(type) {
  return document.getElementById(`search-${type}`)?.value || '';
}
function currentCategoryFilter(type) {
  return document.querySelector(`#cat-tree-${type} .ct-node.active`)?.dataset.cat || '';
}

function filterTable(type, term) {
  refreshTable(type, term, currentCategoryFilter(type));
}

/* ── 카테고리 트리 패널 ──────────────────────────────────── */
function buildCategoryTree(categories) {
  const tree = new Map();
  const standalone = [];
  for (const cat of categories) {
    const dashIdx = cat.indexOf('-');
    if (dashIdx > 0) {
      const major = cat.substring(0, dashIdx);
      const sub = cat.substring(dashIdx + 1);
      if (!tree.has(major)) tree.set(major, []);
      tree.get(major).push({ full: cat, sub });
    } else {
      standalone.push(cat);
    }
  }
  return { tree, standalone };
}

function renderCategoryTree(type) {
  const panel = document.getElementById(`cat-tree-${type}`);
  if (!panel) return;
  const cats = appData.categories?.[type] || [];
  const { tree, standalone } = buildCategoryTree(cats);
  const items = appData[type] || [];

  const countByCat = (cat) => items.filter(i => i.category === cat).length;
  const countByMajor = (major) => {
    const subs = tree.get(major) || [];
    return subs.reduce((sum, s) => sum + countByCat(s.full), 0);
  };

  let html = `
    <div class="ct-header">분류 필터</div>
    <div class="ct-node active" data-cat="" data-major="">
      <span class="ct-label">전체</span>
      <span class="ct-count">${items.length}</span>
    </div>`;

  // 대카테고리 그룹
  for (const [major, subs] of tree) {
    const majorCount = countByMajor(major);
    html += `
      <div class="ct-group" data-major="${escHtml(major)}">
        <div class="ct-major" data-major="${escHtml(major)}">
          <span class="ct-toggle">▶</span>
          <span class="ct-label">${escHtml(major)}</span>
          <span class="ct-count">${majorCount}</span>
        </div>
        <div class="ct-children" style="display:none">
          ${subs.map(s => `
            <div class="ct-node ct-sub" data-cat="${escHtml(s.full)}" data-major="${escHtml(major)}">
              <span class="ct-branch">└</span>
              <span class="ct-label">${escHtml(s.sub)}</span>
              <span class="ct-count">${countByCat(s.full)}</span>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  // 독립 카테고리
  for (const cat of standalone) {
    html += `
      <div class="ct-node" data-cat="${escHtml(cat)}" data-major="">
        <span class="ct-leaf">•</span>
        <span class="ct-label">${escHtml(cat)}</span>
        <span class="ct-count">${countByCat(cat)}</span>
      </div>`;
  }

  panel.innerHTML = html;

  // 대카테고리 접기/펼치기
  panel.querySelectorAll('.ct-major').forEach(majorEl => {
    majorEl.addEventListener('click', () => {
      const group = majorEl.closest('.ct-group');
      const children = group.querySelector('.ct-children');
      const toggle = majorEl.querySelector('.ct-toggle');
      const isOpen = children.style.display !== 'none';
      children.style.display = isOpen ? 'none' : 'block';
      toggle.textContent = isOpen ? '▶' : '▼';

      panel.querySelectorAll('.ct-node').forEach(n => n.classList.remove('active'));
      panel.querySelectorAll('.ct-major').forEach(m => m.classList.remove('active'));
      majorEl.classList.add('active');
      filterByMajorCategory(type, majorEl.dataset.major);
    });
  });

  // 중카테고리 및 독립 카테고리 클릭
  panel.querySelectorAll('.ct-node').forEach(node => {
    node.addEventListener('click', (e) => {
      e.stopPropagation();
      panel.querySelectorAll('.ct-node').forEach(n => n.classList.remove('active'));
      panel.querySelectorAll('.ct-major').forEach(m => m.classList.remove('active'));
      node.classList.add('active');
      filterTable(type, currentSearchTerm(type));
    });
  });
}

function filterByMajorCategory(type, major) {
  const cats = appData.categories?.[type] || [];
  const matchingCats = cats.filter(c => c.startsWith(major + '-'));
  refreshTableByMultiCategory(type, currentSearchTerm(type), matchingCats);
}

function refreshTableByMultiCategory(type, searchTerm, categoryList) {
  const cfg = PAGE_CONFIG[type];
  const items = appData[type] || [];
  const subtitle = document.getElementById(`subtitle-${type}`);
  const tbody = document.getElementById(`tbody-${type}`);
  const empty = document.getElementById(`empty-${type}`);
  if (!tbody || !subtitle || !empty) return;

  let filtered = items;
  if (searchTerm) {
    const q = searchTerm.toLowerCase();
    filtered = filtered.filter(item =>
      cfg.columns.some(col => String(item[col] ?? '').toLowerCase().includes(q))
    );
  }
  if (categoryList && categoryList.length > 0) {
    filtered = filtered.filter(item => categoryList.includes(item.category));
  }

  subtitle.textContent = `총 ${items.length}개 항목${filtered.length !== items.length ? ` (${filtered.length}개 표시)` : ''}`;

  if (items.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'flex';
    document.getElementById(`table-${type}`).style.display = 'none';
    return;
  }
  empty.style.display = 'none';
  document.getElementById(`table-${type}`).style.display = 'table';

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${cfg.columns.length + 1}" class="no-result">검색 결과가 없습니다</td></tr>`;
    return;
  }

  renderTableBody(type, filtered);
}

function renderCategoryFilter(type) {
  renderCategoryTree(type);
}

/* ── 모달 ────────────────────────────────────────────────── */
function setupModal() {
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.getElementById('modal-save').addEventListener('click', saveModalItem);
}

function openModal(type, item) {
  editingType = type;
  editingItem = item;
  const cfg = PAGE_CONFIG[type];
  const isEdit = !!item;

  const defaults = !isEdit ? { category: currentCategoryFilter(type) } : null;

  document.getElementById('modal-title').textContent = isEdit ? `${cfg.label} 수정` : `${cfg.label} 추가`;
  renderModalForm(type, item, defaults);
  document.getElementById('modal-overlay').classList.add('active');
  setTimeout(() => document.getElementById('modal-body').querySelector('.form-input')?.focus(), 80);
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.getElementById('modal').classList.remove('modal-wide');
  editingItem = null;
  editingType = null;
}

/* ── 모달 헬퍼 ───────────────────────────────────────────── */
function renderField(f, item, defaults) {
  const val = item?.[f.key] ?? defaults?.[f.key] ?? '';
  let input = '';
  if (f.type === 'textarea') {
    input = `<textarea class="form-input" id="field-${f.key}" rows="3" placeholder="${f.placeholder || ''}">${escHtml(String(val))}</textarea>`;
  } else if (f.type === 'select') {
    const opts = (appData.categories?.[f.source] || []).map(c =>
      `<option value="${escHtml(c)}" ${c === val ? 'selected' : ''}>${escHtml(c)}</option>`
    ).join('');
    input = `<select class="form-input" id="field-${f.key}"><option value="">선택...</option>${opts}</select>`;
  } else if (f.type === 'select-static') {
    const opts = f.options.map(o =>
      `<option value="${escHtml(o)}" ${o === val ? 'selected' : ''}>${escHtml(o)}</option>`
    ).join('');
    input = `<select class="form-input" id="field-${f.key}"><option value="">선택...</option>${opts}</select>`;
  } else if (f.type === 'badge-select') {
    input = `<div class="badge-select" id="field-${f.key}">
      ${f.options.map(o => `<button type="button" class="badge-opt badge-${o.color} ${val === o.value ? 'selected' : ''}" data-val="${o.value}">${o.value}</button>`).join('')}
    </div>`;
  } else if (f.type === 'unit-select') {
    const opts = (f.options || UNIT_OPTIONS).map(u =>
      `<option value="${escHtml(u)}" ${u === val ? 'selected' : ''}>${escHtml(u)}</option>`
    ).join('');
    input = `<select class="form-input" id="field-${f.key}"><option value="">단위...</option>${opts}</select>`;
  } else {
    input = `<input type="${f.type}" class="form-input" id="field-${f.key}" value="${escHtml(String(val))}" placeholder="${f.placeholder || ''}" ${f.type === 'number' ? 'min="0"' : ''} />`;
  }
  return `
    <div class="form-group ${f.type === 'textarea' ? 'full-width' : ''}">
      <label class="form-label">${f.label}${f.required ? '<span class="req">*</span>' : ''}</label>
      ${input}
    </div>`;
}

function getTemplateMap(type) {
  if (type === 'vehicles') return VEHICLE_TEMPLATE_MAP;
  if (type === 'facilities') return FACILITY_TEMPLATE_MAP;
  if (type === 'consumables') return CONSUMABLE_TEMPLATE_MAP;
  return {};
}

function getTemplateType(type, category) {
  return getTemplateMap(type)[category] || '';
}

function getTemplateFields(tmplType) {
  return TEMPLATE_FIELDS[tmplType] || [];
}

function getTemplateName(tmplType) {
  const names = {
    toilet: '화장실', porter: '차량(포터/트럭)', water_truck: '살수차', paint: '도장/페인트',
    facility_structure: '건축/구조', facility_water: '급수/배수', facility_electric: '전기/조명',
  };
  return names[tmplType] || '상세';
}

function bindBadgeSelects(container) {
  container.querySelectorAll('.badge-select').forEach(wrap => {
    wrap.querySelectorAll('.badge-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('.badge-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.toggle('selected', true);
      });
    });
  });
}

function isVehicleType(type) {
  return type === 'vehicles';
}

function renderMaintPanel(item) {
  const enabledKeys = item?.maintEnabled || [];
  return `
    <div class="maint-panel" id="maint-panel">
      <div class="maint-panel-head">
        <span class="maint-panel-title">🔧 점검/보수 관리</span>
        <span class="maint-panel-desc">필요 항목만 ON</span>
      </div>
      <div class="maint-list">
        ${VEHICLE_MAINT_ITEMS.map(m => {
          const enabled = enabledKeys.includes(m.key);
          const val = item?.[m.key] ?? '';
          let fieldHtml = '';
          if (m.type === 'date') {
            fieldHtml = `<input type="date" class="form-input maint-input" id="maint-${m.key}" value="${escHtml(String(val))}" ${enabled ? '' : 'disabled'} />`;
          } else if (m.type === 'textarea') {
            fieldHtml = `<textarea class="form-input maint-input" id="maint-${m.key}" placeholder="${m.placeholder || ''}" rows="2" ${enabled ? '' : 'disabled'}>${escHtml(String(val))}</textarea>`;
          } else {
            fieldHtml = `<input type="text" class="form-input maint-input" id="maint-${m.key}" value="${escHtml(String(val))}" placeholder="${m.placeholder || ''}" ${enabled ? '' : 'disabled'} />`;
          }
          return `
            <div class="maint-row ${enabled ? 'on' : ''}" data-key="${m.key}">
              <div class="maint-row-header">
                <span class="maint-icon">${m.icon}</span>
                <span class="maint-label">${m.label}</span>
                <button type="button" class="maint-toggle ${enabled ? 'active' : ''}" data-key="${m.key}">
                  <span class="maint-toggle-knob"></span>
                </button>
              </div>
              <div class="maint-field" ${enabled ? '' : 'style="display:none"'}>
                ${fieldHtml}
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

function bindMaintToggles() {
  document.querySelectorAll('.maint-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      const row = btn.closest('.maint-row');
      const field = row.querySelector('.maint-field');
      const input = row.querySelector('.maint-input');
      const isActive = btn.classList.toggle('active');
      row.classList.toggle('on', isActive);
      if (isActive) {
        field.style.display = '';
        input.disabled = false;
        input.focus();
      } else {
        field.style.display = 'none';
        input.disabled = true;
      }
    });
  });
}

function renderModalForm(type, item, defaults) {
  const cfg = PAGE_CONFIG[type];
  const body = document.getElementById('modal-body');
  const modal = document.getElementById('modal');
  const baseHtml = cfg.fields.filter(f => !f.hidden).map(f => renderField(f, item, defaults)).join('');

  const isVehicle = isVehicleType(type);

  // 템플릿 판단
  let tmplType = '';
  if (type === 'vehicles' || type === 'facilities' || type === 'consumables') {
    const cat = item?.category || defaults?.category || '';
    tmplType = getTemplateType(type, cat);
  }

  // 모달 너비 조정 (차량은 항상 wide)
  modal.classList.toggle('modal-wide', isVehicle);

  let templateHtml = '';
  if (!isVehicle && tmplType) {
    const extraFields = getTemplateFields(tmplType);
    if (extraFields.length > 0) {
      templateHtml = `
        <div class="template-fields-block" id="template-fields-block">
          <div class="template-fields-head">
            <span class="template-fields-title">${getTemplateName(tmplType)} 상세 항목</span>
            <span class="template-fields-desc">${extraFields.length}개 항목</span>
          </div>
          <div class="form-grid form-grid-wide">
            ${extraFields.map(f => renderField(f, item)).join('')}
          </div>
        </div>`;
    }
  }

  if (isVehicle) {
    // 차량: 좌/우 2컬럼 레이아웃 (항상)
    const extraFields = getTemplateFields(tmplType);
    const leftHtml = `
      <div class="modal-split-left">
        <div class="form-grid form-grid-wide">${baseHtml}</div>
        ${extraFields.length > 0 ? `
          <div class="template-fields-block" id="template-fields-block">
            <div class="template-fields-head">
              <span class="template-fields-title">${getTemplateName(tmplType)} 상세 항목</span>
              <span class="template-fields-desc">${extraFields.length}개 항목</span>
            </div>
            <div class="form-grid form-grid-wide">
              ${extraFields.map(f => renderField(f, item)).join('')}
            </div>
          </div>` : ''}
      </div>`;
    const rightHtml = `<div class="modal-split-right">${renderMaintPanel(item)}</div>`;
    body.innerHTML = `<div class="modal-split">${leftHtml}${rightHtml}</div>`;
    bindBadgeSelects(body);
    bindMaintToggles();
  } else {
    const isWideForm = (type === 'facilities' || type === 'consumables');
    body.innerHTML = `<div class="form-grid${isWideForm ? ' form-grid-wide' : ''}">${baseHtml}</div>${templateHtml}`;
    bindBadgeSelects(body);
  }

  // 카테고리 변경 시 템플릿 교체 (vehicles/facilities/consumables)
  if (type === 'vehicles' || type === 'facilities' || type === 'consumables') {
    const catSelect = document.getElementById('field-category');
    if (catSelect) {
      catSelect.addEventListener('change', () => {
        const newCat = catSelect.value;
        const newTmplType = getTemplateType(type, newCat);

        if (isVehicle) {
          // 차량 간 템플릿 전환 (porter↔water_truck)
          const block = document.getElementById('template-fields-block');
          if (block) block.remove();
          const extraFields = getTemplateFields(newTmplType);
          if (extraFields.length > 0) {
            const left = document.querySelector('.modal-split-left');
            if (left) {
              const div = document.createElement('div');
              div.className = 'template-fields-block';
              div.id = 'template-fields-block';
              div.innerHTML = `
                <div class="template-fields-head">
                  <span class="template-fields-title">${getTemplateName(newTmplType)} 상세 항목</span>
                  <span class="template-fields-desc">${extraFields.length}개 항목</span>
                </div>
                <div class="form-grid form-grid-wide">
                  ${extraFields.map(f => renderField(f, item)).join('')}
                </div>`;
              left.appendChild(div);
              bindBadgeSelects(div);
            }
          }
        } else {
          // 비차량: 템플릿 블록 교체
          const block = document.getElementById('template-fields-block');
          if (block) block.remove();
          const extraFields = getTemplateFields(newTmplType);
          if (extraFields.length > 0) {
            const div = document.createElement('div');
            div.className = 'template-fields-block';
            div.id = 'template-fields-block';
            div.innerHTML = `
              <div class="template-fields-head">
                <span class="template-fields-title">${getTemplateName(newTmplType)} 상세 항목</span>
                <span class="template-fields-desc">${extraFields.length}개 항목</span>
              </div>
              <div class="form-grid form-grid-wide">
                ${extraFields.map(f => renderField(f, item)).join('')}
              </div>`;
            body.appendChild(div);
            bindBadgeSelects(div);
          }
        }

        const tmplField = document.getElementById('field-templateType');
        if (tmplField) tmplField.value = newTmplType;
      });
    }
  }
}

async function saveModalItem() {
  const type = editingType;
  const cfg = PAGE_CONFIG[type];
  const item = editingItem ? { ...editingItem } : {};

  const allFields = [...cfg.fields];

  // 템플릿 추가 필드 수집
  if (type === 'vehicles' || type === 'facilities' || type === 'consumables') {
    const cat = document.getElementById('field-category')?.value || item.category || '';
    const tmplType = getTemplateType(type, cat);
    const extra = getTemplateFields(tmplType);
    allFields.push(...extra);
    item.templateType = tmplType;

    // 차량: 점검/보수 토글 항목 수집
    if (isVehicleType(type)) {
      const enabledKeys = [];
      VEHICLE_MAINT_ITEMS.forEach(m => {
        const toggle = document.querySelector(`.maint-toggle[data-key="${m.key}"]`);
        if (toggle && toggle.classList.contains('active')) {
          enabledKeys.push(m.key);
          const el = document.getElementById(`maint-${m.key}`);
          if (el) item[m.key] = el.value.trim();
        }
      });
      item.maintEnabled = enabledKeys;
    }
  }

  for (const f of allFields) {
    if (f.hidden) continue;
    if (f.type === 'badge-select') {
      const selected = document.querySelector(`#field-${f.key} .badge-opt.selected`);
      item[f.key] = selected?.dataset.val || '';
    } else {
      const el = document.getElementById(`field-${f.key}`);
      if (!el) continue;
      item[f.key] = el.value.trim();
    }
    if (f.required && !item[f.key]) {
      showToast(`"${f.label}" 항목을 입력해주세요`, 'error');
      document.getElementById(`field-${f.key}`)?.focus();
      return;
    }
  }

  // 자동 조합: 치수 (가로×세로×높이 + 단위)
  if (item.widthValue && item.depthValue && item.heightValue) {
    const u = item.sizeUnit || 'mm';
    item.size = `${item.widthValue}×${item.depthValue}×${item.heightValue}${u}`;
  }
  // 자동 조합: 용량
  if (item.capacityValue && item.capacityUnit) {
    item.capacity = `${item.capacityValue}${item.capacityUnit}`;
  }
  // 자동 조합: 탱크 용량
  if (item.tankValue && item.tankUnit) {
    item.capacity = `${item.tankValue}${item.tankUnit}`;
  }

  const res = await window.api.saveItem(type, item);
  if (res.success) {
    appData = await window.api.loadData();
    refreshTable(type, currentSearchTerm(type), currentCategoryFilter(type));
    renderCategoryTree(type);
    renderDashboard();
    updateDataInfo();
    closeModal();
    showToast(editingItem ? '수정되었습니다' : '추가되었습니다', 'success');
  } else {
    showToast('저장 중 오류가 발생했습니다', 'error');
  }
}

/* ── 확인 다이얼로그 ─────────────────────────────────────── */
function setupConfirm() {
  document.getElementById('confirm-cancel').addEventListener('click', () => {
    document.getElementById('confirm-overlay').classList.remove('active');
    confirmCallback = null;
  });
  document.getElementById('confirm-ok').addEventListener('click', () => {
    document.getElementById('confirm-overlay').classList.remove('active');
    if (confirmCallback) confirmCallback();
    confirmCallback = null;
  });
  document.getElementById('confirm-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      document.getElementById('confirm-overlay').classList.remove('active');
      confirmCallback = null;
    }
  });
}

function showConfirm(message, cb) {
  document.getElementById('confirm-message').textContent = message;
  confirmCallback = cb;
  document.getElementById('confirm-overlay').classList.add('active');
}

/* ── 내보내기 ────────────────────────────────────────────── */
async function exportData(type) {
  const items = appData[type] || [];
  const res = await window.api.exportData(type, items);
  if (res.success) showToast('파일이 저장되었습니다', 'success');
}

/* ── 토스트 ──────────────────────────────────────────────── */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

/* ── 행 하이라이트 ───────────────────────────────────────── */
function highlightRow(id) {
  const row = document.querySelector(`tr[data-id="${id}"]`);
  if (row) {
    row.classList.add('highlight');
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => row.classList.remove('highlight'), 2000);
  }
}

/* ── 페이지 렌더 진입점 (초기 기동: 대시보드만) ───────────── */
function renderPage(page) {
  if (page === 'dashboard') renderDashboard();
}

/* ── 유틸 ────────────────────────────────────────────────── */
function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

/* ── 카테고리 관리 페이지 ────────────────────────────── */
const CAT_TYPE_INFO = {
  equipment:   { label: '장비',   icon: '🛠️', desc: '전동공구 · 측량 · 안전장비 분류' },
  vehicles:    { label: '차량',   icon: '🚛', desc: '포터 · 살수차 · 중장비 분류' },
  facilities:  { label: '시설',   icon: '🏗️', desc: '화장실 · 건축 · 급배수 · 전기 분류' },
  consumables: { label: '소모품', icon: '📦', desc: '철물 · 도장 · 배관 · 전기 자재 분류' },
};

function renderCategoryPage() {
  const container = document.getElementById('page-categories');
  if (!container) return;

  const types = DATA_TYPES; // 장비 → 차량 → 시설 → 소모품 고정 순서
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">분류 관리</h1>
        <p class="page-subtitle">4가지 분류 체계로 카테고리를 관리합니다</p>
      </div>
    </div>
    <div class="cmg-sections">
      ${types.map(type => renderCatMgmtSection(type)).join('')}
    </div>`;

  types.forEach(type => bindCatMgmtEvents(type));
}

function renderCatMgmtSection(type) {
  const info = CAT_TYPE_INFO[type];
  const cats = appData.categories?.[type] || [];
  const { tree, standalone } = buildCategoryTree(cats);

  let groupsHtml = '';
  for (const [major, subs] of tree) {
    const majorItemCount = subs.reduce((sum, s) => sum + countItemsByCategory(type, s.full), 0);
    groupsHtml += `
      <div class="cmg-group" data-type="${type}" data-major="${escHtml(major)}">
        <div class="cmg-major-row">
          <span class="cmg-toggle" title="접기/펼치기">▼</span>
          <span class="cmg-major-label">${escHtml(major)}</span>
          <span class="cmg-major-meta">${subs.length}개 중분류 · ${majorItemCount}건</span>
          <div class="cmg-actions">
            <button class="cmg-btn cmg-rename-major" title="대분류 이름 변경">✏️</button>
            <button class="cmg-btn cmg-delete-major" title="대분류 삭제">✖</button>
          </div>
        </div>
        <div class="cmg-subs">
          ${subs.map(s => `
            <div class="cmg-sub-row" data-full="${escHtml(s.full)}">
              <span class="cmg-sub-marker">└</span>
              <span class="cmg-sub-label">${escHtml(s.sub)}</span>
              <span class="cmg-sub-count">${countItemsByCategory(type, s.full)}건</span>
              <div class="cmg-actions">
                <button class="cmg-btn cmg-rename-sub" title="이름 변경">✏️</button>
                <button class="cmg-btn cmg-delete-sub" title="삭제">✖</button>
              </div>
            </div>
          `).join('')}
          <div class="cmg-add-sub-row">
            <input type="text" class="cmg-add-input" placeholder="중분류 이름..." />
            <button class="cmg-add-btn">추가</button>
          </div>
        </div>
      </div>`;
  }

  // 독립 카테고리 (대-중 형식이 아닌 것)
  if (standalone.length > 0) {
    const standaloneCount = standalone.reduce((sum, cat) => sum + countItemsByCategory(type, cat), 0);
    groupsHtml += `
      <div class="cmg-group cmg-standalone" data-type="${type}">
        <div class="cmg-major-row">
          <span class="cmg-major-label cmg-standalone-label">독립 카테고리</span>
          <span class="cmg-major-meta">${standalone.length}개 · ${standaloneCount}건</span>
        </div>
        <div class="cmg-subs">
          ${standalone.map(cat => `
            <div class="cmg-sub-row" data-full="${escHtml(cat)}">
              <span class="cmg-sub-marker cmg-sub-marker-leaf">•</span>
              <span class="cmg-sub-label">${escHtml(cat)}</span>
              <span class="cmg-sub-count">${countItemsByCategory(type, cat)}건</span>
              <div class="cmg-actions">
                <button class="cmg-btn cmg-promote-sub" title="대분류로 승격 (대-중 구조로 전환)">⬆️</button>
                <button class="cmg-btn cmg-rename-sub" title="이름 변경">✏️</button>
                <button class="cmg-btn cmg-delete-sub" title="삭제">✖</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  return `
    <div class="cmg-section" id="cmg-section-${type}">
      <div class="cmg-section-header">
        <div class="cmg-section-title">
          <span class="cmg-section-icon">${info.icon}</span>
          <span>${info.label} 분류</span>
          <span class="cmg-section-count">${cats.length}개</span>
        </div>
        <p class="cmg-section-desc">${info.desc}</p>
      </div>
      <div class="cmg-tree">
        ${groupsHtml}
      </div>
      <div class="cmg-add-major-row">
        <input type="text" class="cmg-add-major-input" id="cmg-major-input-${type}" placeholder="새 대분류 이름 (예: 철물, 배관, 전기...)" />
        <button class="btn btn-primary btn-sm cmg-add-major-btn" id="cmg-major-btn-${type}">대분류 추가</button>
      </div>
    </div>`;
}

function bindCatMgmtEvents(type) {
  const section = document.getElementById(`cmg-section-${type}`);
  if (!section) return;

  // 그룹 내부 접기/펼치기
  section.querySelectorAll('.cmg-toggle').forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const group = toggle.closest('.cmg-group');
      const subs = group.querySelector('.cmg-subs');
      const isOpen = subs.style.display !== 'none';
      subs.style.display = isOpen ? 'none' : '';
      toggle.textContent = isOpen ? '▶' : '▼';
    });
  });

  // 중분류 추가
  section.querySelectorAll('.cmg-add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.cmg-group');
      const major = group.dataset.major;
      const input = group.querySelector('.cmg-add-input');
      if (input.value.trim()) addSubCategoryAction(type, major, input.value.trim());
    });
  });
  section.querySelectorAll('.cmg-add-input').forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const group = input.closest('.cmg-group');
      const major = group.dataset.major;
      if (input.value.trim()) addSubCategoryAction(type, major, input.value.trim());
    });
  });

  // 중분류 이름변경/삭제
  section.querySelectorAll('.cmg-rename-sub').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cmg-sub-row');
      renameSubCategoryAction(type, row.dataset.full);
    });
  });
  section.querySelectorAll('.cmg-delete-sub').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cmg-sub-row');
      deleteSubCategoryAction(type, row.dataset.full);
    });
  });

  // 독립 카테고리 → 대분류 승격
  section.querySelectorAll('.cmg-promote-sub').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cmg-sub-row');
      promoteToMajorAction(type, row.dataset.full);
    });
  });

  // 대분류 이름변경/삭제
  section.querySelectorAll('.cmg-rename-major').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.cmg-group');
      renameMajorCategoryAction(type, group.dataset.major);
    });
  });
  section.querySelectorAll('.cmg-delete-major').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.cmg-group');
      deleteMajorCategoryAction(type, group.dataset.major);
    });
  });

  // 대분류 추가
  const majorBtn = document.getElementById(`cmg-major-btn-${type}`);
  const majorInput = document.getElementById(`cmg-major-input-${type}`);
  if (majorBtn && majorInput) {
    majorBtn.addEventListener('click', () => addMajorCategoryAction(type));
    majorInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') addMajorCategoryAction(type);
    });
  }
}

function countItemsByCategory(type, category) {
  return (appData[type] || []).filter(i => i.category === category).length;
}

async function addSubCategoryAction(type, major, subName) {
  const fullName = `${major}-${subName}`;
  const existing = appData.categories?.[type] || [];
  if (existing.includes(fullName)) { showToast('이미 존재하는 카테고리입니다', 'error'); return; }
  const res = await window.api.addCategory(type, fullName);
  if (res.success) {
    appData = await window.api.loadData();
    renderCategoryPage();
    renderCategoryFilter(type);
    showToast(`"${fullName}" 추가됨`, 'success');
  }
}

async function addMajorCategoryAction(type) {
  const input = document.getElementById(`cmg-major-input-${type}`);
  const majorName = input.value.trim();
  if (!majorName) { showToast('대분류 이름을 입력해주세요', 'error'); return; }
  const cats = appData.categories?.[type] || [];

  // 독립 카테고리인 경우 (대-중 구조 안 쓰는 타입: equipment, vehicles, facilities)
  // 소모품만 대-중 구조를 사용
  if (type === 'consumables') {
    if (cats.some(c => c.startsWith(majorName + '-'))) {
      showToast(`"${majorName}" 대분류가 이미 존재합니다`, 'error');
      return;
    }
    const fullName = `${majorName}-기타`;
    const res = await window.api.addCategory(type, fullName);
    if (res.success) {
      appData = await window.api.loadData();
      renderCategoryPage();
      renderCategoryFilter(type);
      showToast(`"${majorName}" 대분류 추가됨`, 'success');
      input.value = '';
    }
  } else {
    // 장비/차량/시설 — 독립 카테고리 추가
    if (cats.includes(majorName)) {
      showToast(`"${majorName}" 카테고리가 이미 존재합니다`, 'error');
      return;
    }
    const res = await window.api.addCategory(type, majorName);
    if (res.success) {
      appData = await window.api.loadData();
      renderCategoryPage();
      renderCategoryFilter(type);
      showToast(`"${majorName}" 카테고리 추가됨`, 'success');
      input.value = '';
    }
  }
}

async function renameSubCategoryAction(type, oldFull) {
  const dashIdx = oldFull.indexOf('-');
  const hasMajor = dashIdx > 0;
  const currentSub = hasMajor ? oldFull.substring(dashIdx + 1) : oldFull;
  const major = hasMajor ? oldFull.substring(0, dashIdx) : '';

  const newSub = prompt(`카테고리 이름 변경\n현재: ${currentSub}`, currentSub);
  if (!newSub?.trim() || newSub.trim() === currentSub) return;

  const newFull = hasMajor ? `${major}-${newSub.trim()}` : newSub.trim();
  const existing = appData.categories?.[type] || [];
  if (existing.includes(newFull)) { showToast('이미 존재하는 이름입니다', 'error'); return; }

  const res = await window.api.renameCategory(type, oldFull, newFull);
  if (res.success) {
    appData = await window.api.loadData();
    renderCategoryPage();
    renderCategoryFilter(type);
    refreshTable(type, currentSearchTerm(type), currentCategoryFilter(type));
    showToast(`"${oldFull}" → "${newFull}" 변경됨`, 'success');
  }
}

async function renameMajorCategoryAction(type, oldMajor) {
  const newMajor = prompt(`대분류 이름 변경\n현재: ${oldMajor}`, oldMajor);
  if (!newMajor?.trim() || newMajor.trim() === oldMajor) return;
  const trimmed = newMajor.trim();

  const cats = appData.categories?.[type] || [];
  if (cats.some(c => c.startsWith(trimmed + '-'))) { showToast(`"${trimmed}" 대분류가 이미 존재합니다`, 'error'); return; }

  const subsToRename = cats.filter(c => c.startsWith(oldMajor + '-'));
  for (const oldFull of subsToRename) {
    const sub = oldFull.substring(oldMajor.length + 1);
    await window.api.renameCategory(type, oldFull, `${trimmed}-${sub}`);
  }

  appData = await window.api.loadData();
  renderCategoryPage();
  renderCategoryFilter(type);
  refreshTable(type, currentSearchTerm(type), currentCategoryFilter(type));
  showToast(`대분류 "${oldMajor}" → "${trimmed}" 변경됨 (${subsToRename.length}개 중분류)`, 'success');
}

async function deleteMajorCategoryAction(type, major) {
  const cats = appData.categories?.[type] || [];
  const subs = cats.filter(c => c.startsWith(major + '-'));
  const totalItems = subs.reduce((sum, c) => sum + countItemsByCategory(type, c), 0);

  let msg = `대분류 "${major}"를 삭제하시겠습니까?\n${subs.length}개 중분류가 모두 삭제됩니다.`;
  if (totalItems > 0) {
    msg += `\n\n⚠️ 총 ${totalItems}개 항목이 이 분류에 속해 있습니다.`;
  }
  showConfirm(msg, async () => {
    for (const fullName of subs) {
      await window.api.removeCategory(type, fullName);
    }
    appData = await window.api.loadData();
    renderCategoryPage();
    renderCategoryFilter(type);
    showToast(`"${major}" 대분류 삭제됨`, 'success');
  });
}

async function deleteSubCategoryAction(type, fullName) {
  const itemCount = countItemsByCategory(type, fullName);
  let msg = `"${fullName}" 카테고리를 삭제하시겠습니까?`;
  if (itemCount > 0) {
    msg += `\n\n⚠️ ${itemCount}개 항목이 이 분류에 속해 있습니다.`;
  }
  showConfirm(msg, async () => {
    const res = await window.api.removeCategory(type, fullName);
    if (res.success) {
      appData = await window.api.loadData();
      renderCategoryPage();
      renderCategoryFilter(type);
      showToast(`"${fullName}" 삭제됨`, 'success');
    }
  });
}

async function promoteToMajorAction(type, catName) {
  // 독립 카테고리 → 대-중 구조로 승격 (예: "전동공구" → "전동공구-기타")
  const newFull = `${catName}-기타`;
  const existing = appData.categories?.[type] || [];
  if (existing.includes(newFull)) {
    showToast(`"${newFull}" 이 이미 존재합니다`, 'error');
    return;
  }
  showConfirm(`"${catName}"을(를) 대분류로 승격하시겠습니까?\n\n"${catName}" → "${newFull}"로 변환되며,\n소속 항목의 분류도 함께 변경됩니다.`, async () => {
    const res = await window.api.renameCategory(type, catName, newFull);
    if (res.success) {
      appData = await window.api.loadData();
      renderCategoryPage();
      renderCategoryFilter(type);
      refreshTable(type, currentSearchTerm(type), currentCategoryFilter(type));
      showToast(`"${catName}" → 대분류 "${catName}" 승격 완료`, 'success');
    }
  });
}

/* ── 페이지 가시성 변경 시 대시보드 갱신 ────────────────── */
/* ── 작업지시서 상태 ───────────────────────────────────── */
let woCurrentImage = null;
let woEditingId = null;
let woSearchTerm = '';
let woSourceFilter = 'all';
const WO_TEAM_OPTIONS = ['석물팀', '1팀', '3팀', '5팀', '보수팀'];

function splitWoTeamTokens(text) {
  return String(text || '')
    .split(/[\n,\/|]/)
    .map(token => token.trim())
    .filter(Boolean);
}

function mergeWoTeamTokens(selectedTeams, manualTokens) {
  const merged = [];
  [...selectedTeams, ...manualTokens].forEach((token) => {
    if (token && !merged.includes(token)) merged.push(token);
  });
  return merged;
}

function getSelectedWoTeams() {
  return Array.from(document.querySelectorAll('input[name="wo-team-option"]:checked')).map(el => el.value);
}

function syncWoTeamCheckboxesFromInput() {
  const tokens = splitWoTeamTokens(getWoField('wo-team'));
  WO_TEAM_OPTIONS.forEach((team, idx) => {
    const checkbox = document.getElementById(`wo-team-check-${idx}`);
    if (checkbox) checkbox.checked = tokens.includes(team);
  });
}

function syncWoTeamInputFromCheckboxes() {
  const selectedTeams = getSelectedWoTeams();
  const manualTokens = splitWoTeamTokens(getWoField('wo-team')).filter(token => !WO_TEAM_OPTIONS.includes(token));
  const merged = mergeWoTeamTokens(selectedTeams, manualTokens);
  setWoField('wo-team', merged.join(', '));
}

function applyWoTeamSelections(teamSelections) {
  WO_TEAM_OPTIONS.forEach((team, idx) => {
    const checkbox = document.getElementById(`wo-team-check-${idx}`);
    if (checkbox) checkbox.checked = (teamSelections || []).includes(team);
  });
}

function getWoPlaceholderMarkup(source) {
  if (source?.kind === 'document') {
    return `<svg width="40" height="40" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 2v6h6" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 13h8M8 17h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><p><strong>${escHtml(source.fileName || '문서 선택됨')}</strong><br>HWP/HWPX 텍스트를 추출해 분석합니다</p>`;
  }
  return '<svg width="40" height="40" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><p>이미지 또는 HWP/HWPX 문서를<br>클릭하여 선택</p>';
}

function getWoSourceType(wo) {
  if (wo?.sourceText) return 'document';
  if (wo?.imageDataUri) return 'image';
  return 'manual';
}

function getFilteredWorkOrders(workOrders) {
  let filtered = [...workOrders];
  if (woSourceFilter !== 'all') {
    filtered = filtered.filter(wo => getWoSourceType(wo) === woSourceFilter);
  }
  const q = woSearchTerm.trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(wo => {
      const serializedForm = wo.formData ? JSON.stringify(wo.formData) : '';
      const hay = [
        wo.date,
        wo.taskTeam,
        wo.totalMembers,
        wo.workMembers,
        wo.teamLeader,
        wo.workSummary,
        wo.workType,
        wo.location,
        wo.workers,
        wo.description,
        wo.materials,
        wo.notes,
        wo.airWork,
        wo.burialWork,
        wo.grassWork,
        wo.otherWork,
        wo.sourceName,
        serializedForm,
      ].map(v => String(v || '').toLowerCase()).join(' ');
      return hay.includes(q);
    });
  }
  return filtered;
}

function renderWoEmptyState(message) {
  return `
    <div class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none"><rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M9 7h6M9 11h6M9 15h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      <p>${escHtml(message)}</p>
    </div>`;
}

/* ── 작업지시서 페이지 ─────────────────────────────────── */
function renderWorkOrdersPage() {
  const container = document.getElementById('page-work-orders');
  if (!container) return;
  const workOrders = appData.workOrders || [];
  const docCount = workOrders.filter(wo => getWoSourceType(wo) === 'document').length;
  const imageCount = workOrders.filter(wo => getWoSourceType(wo) === 'image').length;
  const manualCount = workOrders.filter(wo => getWoSourceType(wo) === 'manual').length;
  const hasSearch = !!woSearchTerm.trim();
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">작업지시서</h1>
        <p class="page-subtitle">작업 내용을 기록하고 AI로 자동 추출합니다</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" id="wo-new-btn">+ 새 작업지시서</button>
      </div>
    </div>
    <div class="wo-editor" id="wo-editor" style="display:none">
      <div class="wo-editor-header">
        <span class="wo-editor-title" id="wo-editor-title">새 작업지시서</span>
        <div class="wo-editor-actions">
          <button class="btn btn-ghost btn-sm" id="wo-cancel-btn">취소</button>
          <button class="btn btn-primary btn-sm" id="wo-save-btn">저장</button>
        </div>
      </div>
      <div class="wo-editor-body">
        <div class="wo-image-panel">
          <div class="wo-image-drop" id="wo-image-drop">
            <div class="wo-image-placeholder" id="wo-image-placeholder">
              ${getWoPlaceholderMarkup()}
            </div>
            <img class="wo-image-preview" id="wo-image-preview" style="display:none" alt="작업지시서" />
          </div>
          <div class="wo-image-actions">
            <button class="btn btn-ghost btn-sm" id="wo-select-image-btn">📎 문서/이미지 선택</button>
            <button class="btn btn-ghost btn-sm" id="wo-clear-image-btn" style="display:none">✕ 제거</button>
            <button class="btn btn-ghost btn-sm" id="wo-preview-full-btn" style="display:none">전체화면</button>
          </div>
          <button class="wo-analyze-btn" id="wo-analyze-btn" disabled>🤖 AI 자동 추출</button>
          <div class="wo-analyze-status" id="wo-analyze-status"></div>
        </div>
        <div class="wo-form">
          <div class="wo-sheet-form">
            <div class="wo-meta-grid">
              <div class="form-group">
                <label class="form-label">날짜<span class="req">*</span></label>
              <div class="form-group">
                <label class="form-label">팀</label>
                <input type="text" class="form-input" id="wo-team" placeholder="예) 석물팀, 1팀" />
              </div>
              <div class="form-group">
                <label class="form-label">팀장</label>
                <input type="text" class="form-input" id="wo-team-leader" placeholder="예) 장가인" />
              </div>
                <input type="date" class="form-input" id="wo-date" />
              </div>
              <div class="form-group">
                <label class="form-label">총 팀원수</label>
                <input type="text" class="form-input" id="wo-total-members" placeholder="예) 7" />
              </div>
              <div class="form-group">
                <label class="form-label">작업 팀원수</label>
                <input type="text" class="form-input" id="wo-work-members" placeholder="예) 3" />
              </div>
              <div class="form-group">
                <label class="form-label">팀</label>
                <input type="text" class="form-input" id="wo-work-summary" placeholder="예) 예초, 식재, 개장" />
              </div>
              <div class="form-group full-width wo-team-options-wrap">
                <label class="form-label">팀 빠른선택</label>
                <div class="wo-team-options">
                  ${WO_TEAM_OPTIONS.map((team, i) => `
                    <label class="wo-team-option">
                      <input type="checkbox" id="wo-team-check-${i}" name="wo-team-option" value="${team}" />
                      <span>${team}</span>
                    </label>`).join('')}
                </div>
              </div>
            </div>

            <div class="wo-section-block">
              <div class="wo-section-title">광중작업 (사전작업)</div>
              <div class="wo-table-header wo-air-grid">
                <span>묘지번호(회차)</span><span>작업방법</span><span>관리자</span><span>식물종류</span><span>진행량</span>
              </div>
              ${Array.from({ length: 4 }).map((_, i) => `
                <div class="wo-table-row wo-air-grid">
                  <input class="form-input" id="wo-air-grave-${i}" placeholder="예) 24-3 (1차)" />
                  <input class="form-input" id="wo-air-method-${i}" placeholder="예) 식재" />
                  <input class="form-input" id="wo-air-manager-${i}" placeholder="관리자" />
                  <input class="form-input" id="wo-air-plant-${i}" placeholder="식물종류" />
                  <input class="form-input" id="wo-air-progress-${i}" placeholder="예) 50%" />
                </div>`).join('')}
            </div>

            <div class="wo-section-block">
              <div class="wo-section-title">매장/납골 (개장포함)</div>
              <div class="wo-table-header wo-burial-grid">
                <span>묘지번호(회차)</span><span>작업방법</span><span>관리자</span><span>도착시간</span><span>삼우제</span>
              </div>
              ${Array.from({ length: 4 }).map((_, i) => `
                <div class="wo-table-row wo-burial-grid">
                  <input class="form-input" id="wo-burial-grave-${i}" placeholder="예) 24-1 (1차)" />
                  <input class="form-input" id="wo-burial-method-${i}" placeholder="예) 납골" />
                  <input class="form-input" id="wo-burial-manager-${i}" placeholder="관리자" />
                  <input class="form-input" id="wo-burial-arrival-${i}" placeholder="예) 10:30" />
                  <select class="form-input" id="wo-burial-resident-${i}">
                    <option value="">선택</option>
                    <option value="Y">Y</option>
                    <option value="N">N</option>
                  </select>
                </div>`).join('')}
            </div>

            <div class="wo-section-block">
              <div class="wo-section-title">잔디식재</div>
              <div class="wo-table-header wo-grass-grid">
                <span>묘지번호</span><span>개수</span><span>신청종류</span><span>사진전송</span>
              </div>
              ${Array.from({ length: 6 }).map((_, i) => `
                <div class="wo-table-row wo-grass-grid">
                  <input class="form-input" id="wo-grass-grave-${i}" placeholder="예) 11-4-5" />
                  <input class="form-input" id="wo-grass-count-${i}" placeholder="개수" />
                  <input class="form-input" id="wo-grass-request-${i}" placeholder="예) 동절기/일반/A.S" />
                  <select class="form-input" id="wo-grass-photo-${i}">
                    <option value="">선택</option>
                    <option value="Y">Y</option>
                    <option value="N">N</option>
                  </select>
                </div>`).join('')}
            </div>

            <div class="wo-section-block">
              <div class="wo-section-title">기타작업</div>
              <div class="wo-table-header wo-other-grid">
                <span>작업명</span><span>묘지번호</span><span>작업내역</span><span>비고</span>
              </div>
              ${Array.from({ length: 4 }).map((_, i) => `
                <div class="wo-table-row wo-other-grid">
                  <input class="form-input" id="wo-other-name-${i}" placeholder="작업명" />
                  <input class="form-input" id="wo-other-grave-${i}" placeholder="묘지번호" />
                  <input class="form-input" id="wo-other-detail-${i}" placeholder="작업내역" />
                  <input class="form-input" id="wo-other-note-${i}" placeholder="비고" />
                </div>`).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="wo-preview-overlay" id="wo-preview-overlay" style="display:none">
      <button class="wo-preview-close" id="wo-preview-close" type="button">닫기</button>
      <img class="wo-preview-full-image" id="wo-preview-full-image" alt="작업지시서 전체화면" />
    </div>
    <div class="wo-list-toolbar">
      <div class="wo-search-wrap">
        <input type="text" id="wo-search-input" class="form-input wo-search-input" placeholder="작업팀, 위치, 내용, 자재 검색" value="${escHtml(woSearchTerm)}" />
        <button class="wo-search-clear" id="wo-search-clear" style="display:${hasSearch ? '' : 'none'}">지우기</button>
      </div>
      <div class="wo-chip-group">
        <button class="wo-chip ${woSourceFilter === 'all' ? 'active' : ''}" data-wo-filter="all">전체 ${workOrders.length}</button>
        <button class="wo-chip ${woSourceFilter === 'document' ? 'active' : ''}" data-wo-filter="document">문서 ${docCount}</button>
        <button class="wo-chip ${woSourceFilter === 'image' ? 'active' : ''}" data-wo-filter="image">이미지 ${imageCount}</button>
        <button class="wo-chip ${woSourceFilter === 'manual' ? 'active' : ''}" data-wo-filter="manual">수기 ${manualCount}</button>
      </div>
      <div class="wo-list-meta" id="wo-list-meta"></div>
    </div>
    <div class="wo-list-section" id="wo-list-section"></div>`;
  bindWorkOrderEvents();
  refreshWorkOrderListSection();
}

function refreshWorkOrderToolbarChips() {
  if (!document.querySelector('.wo-chip[data-wo-filter]')) return;
  const workOrders = appData.workOrders || [];
  const docCount = workOrders.filter(wo => getWoSourceType(wo) === 'document').length;
  const imageCount = workOrders.filter(wo => getWoSourceType(wo) === 'image').length;
  const manualCount = workOrders.filter(wo => getWoSourceType(wo) === 'manual').length;
  const labels = {
    all: `전체 ${workOrders.length}`,
    document: `문서 ${docCount}`,
    image: `이미지 ${imageCount}`,
    manual: `수기 ${manualCount}`,
  };
  document.querySelectorAll('.wo-chip[data-wo-filter]').forEach(chip => {
    const f = chip.dataset.woFilter;
    if (labels[f]) chip.textContent = labels[f];
  });
}

function refreshWorkOrderListSection() {
  const workOrders = appData.workOrders || [];
  const filtered = getFilteredWorkOrders(workOrders);
  const listSection = document.getElementById('wo-list-section');
  const metaEl = document.getElementById('wo-list-meta');
  if (!listSection) return;

  if (metaEl) {
    metaEl.textContent = `표시 ${filtered.length} / 전체 ${workOrders.length}`;
  }

  if (workOrders.length === 0) {
    listSection.innerHTML = renderWoEmptyState('등록된 작업지시서가 없습니다');
    refreshWorkOrderToolbarChips();
    return;
  }

  if (filtered.length === 0) {
    listSection.innerHTML = renderWoEmptyState('검색/필터 조건에 맞는 작업지시서가 없습니다');
    refreshWorkOrderToolbarChips();
    return;
  }

  listSection.innerHTML = renderWorkOrderList(filtered);
  bindWorkOrderRowEvents();
  refreshWorkOrderToolbarChips();
}

function renderWorkOrderList(workOrders) {
  const sorted = [...workOrders].sort((a, b) =>
    (b.date || b.createdAt || '').localeCompare(a.date || a.createdAt || ''));
  const groups = {};
  for (const wo of sorted) {
    const key = wo.date || wo.createdAt?.substring(0, 10) || '날짜 없음';
    if (!groups[key]) groups[key] = [];
    groups[key].push(wo);
  }
  return Object.entries(groups).map(([date, orders]) => `
    <div class="wo-date-group">
      <div class="wo-date-header">${date} <span class="wo-date-count">${orders.length}건</span></div>
      ${orders.map(wo => `
        <div class="wo-row" data-id="${wo.id}">
          <span class="wo-row-icon">${wo.sourceText ? '📝' : wo.imageDataUri ? '📷' : '📋'}</span>
          <span class="wo-row-team">${escHtml(wo.taskTeam || '')}</span>
          <span class="wo-row-source source-${getWoSourceType(wo)}">${getWoSourceType(wo) === 'document' ? '문서' : getWoSourceType(wo) === 'image' ? '이미지' : '수기'}</span>
          <span class="wo-row-type">${escHtml(wo.workSummary || wo.workType || '')}</span>
          <span class="wo-row-location">${escHtml(wo.teamLeader || wo.location || '')}</span>
          <span class="wo-row-workers">${escHtml(wo.workMembers || wo.workers || '')}</span>
          <span class="wo-row-desc">${escHtml((wo.description || '').substring(0, 60))}${(wo.description || '').length > 60 ? '…' : ''}</span>
          <div class="wo-row-actions">
            <button class="cmg-btn wo-edit-btn" data-id="${wo.id}" title="수정">✏️</button>
            <button class="cmg-btn wo-delete-btn" data-id="${wo.id}" title="삭제">✖</button>
          </div>
        </div>`).join('')}
    </div>`).join('');
}

function setWoField(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = value || '';
}

function getWoField(id) {
  const el = document.getElementById(id);
  return (el?.value || '').trim();
}

function readWoRows(prefix, count, fields) {
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const row = {};
    let hasValue = false;
    fields.forEach((field) => {
      const value = getWoField(`${prefix}-${field}-${i}`);
      row[field] = value;
      if (value) hasValue = true;
    });
    if (hasValue) rows.push(row);
  }
  return rows;
}

function fillWoRows(prefix, count, fields, rows) {
  for (let i = 0; i < count; i += 1) {
    const row = rows?.[i] || {};
    fields.forEach((field) => {
      setWoField(`${prefix}-${field}-${i}`, row[field] || '');
    });
  }
}

function clearWoRows(prefix, count = 6) {
  for (let i = 0; i < count; i += 1) {
    // 동적으로 모든 필드에 대해 시도
    const fieldIds = document.querySelectorAll(`[id^="${prefix}-"][id$="-${i}"]`);
    fieldIds.forEach(el => el.value = '');
  }
}

function readWoSectionText(rows, fields) {
  return (rows || [])
    .map(row => fields.map(field => row[field] || '').filter(Boolean).join(' / '))
    .filter(Boolean)
    .join('\n');
}

function applySectionTextToFirstRow(prefix, targetField, text) {
  if (!text) return;
  const firstFieldId = `${prefix}-${targetField}-0`;
  if (!getWoField(firstFieldId)) {
    setWoField(firstFieldId, String(text).trim());
  }
}

function normalizeAiRows(rows, fields) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    const normalized = {};
    fields.forEach((field) => {
      normalized[field] = String(row?.[field] || '').trim();
    });
    return normalized;
  }).filter(row => fields.some(field => row[field]));
}

function bindWorkOrderRowEvents() {
  document.querySelectorAll('.wo-edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const wo = (appData.workOrders || []).find(w => w.id === btn.dataset.id);
      if (wo) openWoEditor(wo);
    });
  });
  document.querySelectorAll('.wo-delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteWorkOrder(btn.dataset.id);
    });
  });
  document.querySelectorAll('.wo-row').forEach(row => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.wo-row-actions')) return;
      const wo = (appData.workOrders || []).find(w => w.id === row.dataset.id);
      if (wo) openWoEditor(wo);
    });
  });
}

function bindWorkOrderEvents() {
  document.getElementById('wo-new-btn')?.addEventListener('click', () => openWoEditor(null));
  document.getElementById('wo-cancel-btn')?.addEventListener('click', closeWoEditor);
  document.getElementById('wo-save-btn')?.addEventListener('click', saveWorkOrder);
  document.getElementById('wo-select-image-btn')?.addEventListener('click', selectWoImage);
  document.getElementById('wo-preview-full-btn')?.addEventListener('click', openWoImagePreviewFullscreen);
  document.getElementById('wo-image-drop')?.addEventListener('click', (e) => {
    if (woCurrentImage?.kind === 'image' && e.target.closest('#wo-image-preview')) {
      openWoImagePreviewFullscreen();
      return;
    }
    if (!e.target.closest('#wo-select-image-btn') && !e.target.closest('#wo-clear-image-btn') && !e.target.closest('#wo-preview-full-btn')) selectWoImage();
  });
  document.getElementById('wo-clear-image-btn')?.addEventListener('click', clearWoImage);
  document.getElementById('wo-analyze-btn')?.addEventListener('click', analyzeWoImage);
  document.getElementById('wo-preview-overlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeWoImagePreviewFullscreen();
  });
  document.getElementById('wo-preview-close')?.addEventListener('click', closeWoImagePreviewFullscreen);
  document.getElementById('wo-team')?.addEventListener('input', syncWoTeamCheckboxesFromInput);
  document.querySelectorAll('input[name="wo-team-option"]').forEach(checkbox => {
    checkbox.addEventListener('change', syncWoTeamInputFromCheckboxes);
  });

  const searchInput = document.getElementById('wo-search-input');
  const searchClear = document.getElementById('wo-search-clear');
  searchInput?.addEventListener('input', () => {
    woSearchTerm = searchInput.value;
    if (searchClear) searchClear.style.display = woSearchTerm.trim() ? '' : 'none';
    refreshWorkOrderListSection();
  });
  searchClear?.addEventListener('click', () => {
    woSearchTerm = '';
    if (searchInput) searchInput.value = '';
    searchClear.style.display = 'none';
    refreshWorkOrderListSection();
    searchInput?.focus();
  });

  document.querySelectorAll('.wo-chip[data-wo-filter]').forEach(chip => {
    chip.addEventListener('click', () => {
      woSourceFilter = chip.dataset.woFilter;
      document.querySelectorAll('.wo-chip[data-wo-filter]').forEach(c => c.classList.toggle('active', c.dataset.woFilter === woSourceFilter));
      refreshWorkOrderListSection();
    });
  });

  bindWorkOrderRowEvents();
}

function openWoEditor(wo) {
  const editor = document.getElementById('wo-editor');
  if (!editor) return;
  woEditingId = wo?.id || null;
  woCurrentImage = wo?.sourceText
    ? { kind: 'document', sourceType: wo.sourceType || 'document', extractedText: wo.sourceText || '', fileName: wo.sourceName || '문서' }
    : wo?.imageDataUri
      ? { kind: 'image', dataUri: wo.imageDataUri, fileName: wo.sourceName || '' }
      : null;
  document.getElementById('wo-editor-title').textContent = wo ? '작업지시서 수정' : '새 작업지시서';
  updateWoImageDisplay();
  const formData = wo?.formData || {};
  // 새 작업지시서 생성 시 날짜는 오늘, 기타 필드는 초기화
  document.getElementById('wo-date').value = wo?.date || new Date().toISOString().substring(0, 10);
  if (!wo) {
    // 신규: 팀, 멤버, 팀장, 요약 초기화
    setWoField('wo-team', '');
    setWoField('wo-total-members', '');
    setWoField('wo-work-members', '');
    setWoField('wo-team-leader', '');
    setWoField('wo-work-summary', '');
    // 모든 행 초기화
    clearWoRows('wo-air');
    clearWoRows('wo-burial');
    clearWoRows('wo-grass');
    clearWoRows('wo-other');
    // 팀 체크박스 초기화
    document.querySelectorAll('#wo-team-options input[type="checkbox"]').forEach(cb => cb.checked = false);
  } else {
    // 기존 데이터 로드
    setWoField('wo-team', wo?.taskTeam || '');
    if (Array.isArray(formData.teamSelections) && formData.teamSelections.length) {
      applyWoTeamSelections(formData.teamSelections);
      syncWoTeamInputFromCheckboxes();
    } else {
      syncWoTeamCheckboxesFromInput();
    }
    setWoField('wo-total-members', wo?.totalMembers || '');
    setWoField('wo-work-members', wo?.workMembers || '');
    setWoField('wo-team-leader', wo?.teamLeader || '');
    setWoField('wo-work-summary', wo?.workSummary || wo?.description || '');

    fillWoRows('wo-air', 4, ['grave', 'method', 'manager', 'plant', 'progress'], formData.airRows);
    fillWoRows('wo-burial', 4, ['grave', 'method', 'manager', 'arrival', 'resident'], formData.burialRows);
    fillWoRows('wo-grass', 6, ['grave', 'count', 'request', 'photo'], formData.grassRows);
    fillWoRows('wo-other', 4, ['name', 'grave', 'detail', 'note'], formData.otherRows);

    if (!formData.airRows?.length && wo?.airWork) applySectionTextToFirstRow('wo-air', 'method', wo.airWork);
    if (!formData.burialRows?.length && wo?.burialWork) applySectionTextToFirstRow('wo-burial', 'method', wo.burialWork);
    if (!formData.grassRows?.length && wo?.grassWork) applySectionTextToFirstRow('wo-grass', 'request', wo.grassWork);
    if (!formData.otherRows?.length && wo?.otherWork) applySectionTextToFirstRow('wo-other', 'detail', wo.otherWork);
  }

  editor.style.display = '';
  editor.scrollIntoView({ behavior: 'smooth' });
  document.getElementById('wo-team')?.focus();
}

function closeWoEditor() {
  const editor = document.getElementById('wo-editor');
  if (editor) editor.style.display = 'none';
  woEditingId = null;
  woCurrentImage = null;
  closeWoImagePreviewFullscreen();
}

function openWoImagePreviewFullscreen() {
  if (woCurrentImage?.kind !== 'image' || !woCurrentImage?.dataUri) return;
  const overlay = document.getElementById('wo-preview-overlay');
  const image = document.getElementById('wo-preview-full-image');
  if (!overlay || !image) return;
  image.src = woCurrentImage.dataUri;
  overlay.style.display = 'flex';
}

function closeWoImagePreviewFullscreen() {
  const overlay = document.getElementById('wo-preview-overlay');
  const image = document.getElementById('wo-preview-full-image');
  if (overlay) overlay.style.display = 'none';
  if (image) image.src = '';
}

function updateWoImageDisplay() {
  const placeholder = document.getElementById('wo-image-placeholder');
  const preview = document.getElementById('wo-image-preview');
  const drop = document.getElementById('wo-image-drop');
  const clearBtn = document.getElementById('wo-clear-image-btn');
  const analyzeBtn = document.getElementById('wo-analyze-btn');
  const previewFullBtn = document.getElementById('wo-preview-full-btn');
  if (woCurrentImage?.kind === 'image' && woCurrentImage?.dataUri) {
    if (preview) { preview.src = woCurrentImage.dataUri; preview.style.display = ''; }
    if (placeholder) placeholder.style.display = 'none';
    if (drop) drop.classList.remove('has-document');
    if (clearBtn) clearBtn.style.display = '';
    if (previewFullBtn) previewFullBtn.style.display = '';
    if (analyzeBtn) analyzeBtn.disabled = false;
  } else if (woCurrentImage?.kind === 'document' && woCurrentImage?.extractedText) {
    if (preview) { preview.src = ''; preview.style.display = 'none'; }
    if (placeholder) {
      placeholder.innerHTML = getWoPlaceholderMarkup(woCurrentImage);
      placeholder.style.display = '';
    }
    if (drop) drop.classList.add('has-document');
    if (clearBtn) clearBtn.style.display = '';
    if (previewFullBtn) previewFullBtn.style.display = 'none';
    if (analyzeBtn) analyzeBtn.disabled = false;
  } else {
    if (preview) { preview.src = ''; preview.style.display = 'none'; }
    if (placeholder) {
      placeholder.innerHTML = getWoPlaceholderMarkup();
      placeholder.style.display = '';
    }
    if (drop) drop.classList.remove('has-document');
    if (clearBtn) clearBtn.style.display = 'none';
    if (previewFullBtn) previewFullBtn.style.display = 'none';
    if (analyzeBtn) analyzeBtn.disabled = true;
  }
}

async function selectWoImage() {
  let result;
  try {
    result = await window.api.openImageDialog();
  } catch (e) {
    showToast(`파일 선택 중 오류: ${e.message || e}`, 'error');
    console.error('selectWoImage error:', e);
    return;
  }
  if (result?.canceled) {
    // 사용자가 선택 취소 - 무시
    return;
  }
  if (result?.error) {
    showToast(`파일 처리 실패: ${result.error}`, 'error');
    console.error('selectWoImage file error:', result.error);
    return;
  }
  if (!result || (!result.dataUri && !result.extractedText)) {
    showToast('선택한 파일을 읽지 못했습니다. 다시 시도해주세요.', 'error');
    console.error('selectWoImage: no data', result);
    return;
  }
  try {
    if (result.kind === 'document') {
      if (!result.extractedText) {
        showToast('문서에서 텍스트를 추출하지 못했습니다', 'error');
        return;
      }
      woCurrentImage = {
        kind: 'document',
        sourceType: result.sourceType,
        extractedText: result.extractedText,
        fileName: result.fileName,
        filePath: result.filePath,
      };
    } else if (result.kind === 'image') {
      if (!result.dataUri) {
        showToast('이미지를 로드하지 못했습니다', 'error');
        return;
      }
      woCurrentImage = {
        kind: 'image',
        dataUri: result.dataUri,
        fileName: result.fileName,
        filePath: result.filePath,
      };
    } else {
      showToast('지원하지 않는 파일 형식입니다', 'error');
      return;
    }
    updateWoImageDisplay();
  } catch (e) {
    showToast(`파일 처리 중 예기치 않은 오류: ${e.message}`, 'error');
    console.error('selectWoImage processing error:', e);
  }
}

function clearWoImage() {
  woCurrentImage = null;
  updateWoImageDisplay();
}

async function analyzeWoImage() {
  if (!woCurrentImage?.dataUri && !woCurrentImage?.extractedText) {
    showToast('분석할 이미지 또는 문서를 선택해주세요', 'error');
    return;
  }
  const statusEl = document.getElementById('wo-analyze-status');
  const btn = document.getElementById('wo-analyze-btn');
  const isDocument = woCurrentImage?.kind === 'document';
  
  if (!btn) {
    showToast('분석 버튼을 찾지 못했습니다', 'error');
    return;
  }
  
  btn.disabled = true;
  btn.textContent = '🤖 분석 중...';
  if (statusEl) {
    statusEl.textContent = isDocument ? 'HWP/HWPX 텍스트를 분석 중...' : 'GPT-4o Vision으로 분석 중...';
    statusEl.className = 'wo-analyze-status analyzing';
  }
  
  let result;
  try {
    result = await window.api.analyzeImage({ dataUri: woCurrentImage.dataUri, extractedText: woCurrentImage.extractedText });
  } catch (e) {
    result = { success: false, error: e.message || String(e) };
    console.error('analyzeWoImage error:', e);
  }
  
  if (!result) {
    if (statusEl) { statusEl.textContent = '❌ 응답 없음'; statusEl.className = 'wo-analyze-status error'; }
    btn.disabled = false;
    btn.textContent = '🤖 AI 자동 추출';
    return;
  }

  if (result.success && result.result) {
    try {
      const d = result.result;
      if (d.workDate) setWoField('wo-date', d.workDate);
      if (d.taskTeam) {
        setWoField('wo-team', d.taskTeam);
        syncWoTeamCheckboxesFromInput();
      }
      if (d.totalMembers) setWoField('wo-total-members', d.totalMembers);
      if (d.workMembers) setWoField('wo-work-members', d.workMembers);
      if (d.teamLeader) setWoField('wo-team-leader', d.teamLeader);
      if (d.description) setWoField('wo-work-summary', d.description);
      if (d.workType && !getWoField('wo-work-summary')) setWoField('wo-work-summary', d.workType);

      const aiAirRows = normalizeAiRows(d.airRows, ['grave', 'method', 'manager', 'plant', 'progress']);
      const aiBurialRows = normalizeAiRows(d.burialRows, ['grave', 'method', 'manager', 'arrival', 'resident']);
      const aiGrassRows = normalizeAiRows(d.grassRows, ['grave', 'count', 'request', 'photo']);
      const aiOtherRows = normalizeAiRows(d.otherRows, ['name', 'grave', 'detail', 'note']);

      if (aiAirRows.length) fillWoRows('wo-air', 4, ['grave', 'method', 'manager', 'plant', 'progress'], aiAirRows);
      if (aiBurialRows.length) fillWoRows('wo-burial', 4, ['grave', 'method', 'manager', 'arrival', 'resident'], aiBurialRows);
      if (aiGrassRows.length) fillWoRows('wo-grass', 6, ['grave', 'count', 'request', 'photo'], aiGrassRows);
      if (aiOtherRows.length) fillWoRows('wo-other', 4, ['name', 'grave', 'detail', 'note'], aiOtherRows);

      if (!aiAirRows.length && d.airWork) applySectionTextToFirstRow('wo-air', 'method', d.airWork);
      if (!aiBurialRows.length && d.burialWork) applySectionTextToFirstRow('wo-burial', 'method', d.burialWork);
      if (!aiGrassRows.length && d.grassWork) applySectionTextToFirstRow('wo-grass', 'request', d.grassWork);
      if (!aiOtherRows.length && d.otherWork) applySectionTextToFirstRow('wo-other', 'detail', d.otherWork);

      if (!getWoField('wo-work-summary')) {
        const sectionSummary = [d.airWork, d.burialWork, d.grassWork, d.otherWork].filter(Boolean).join(' | ');
        if (sectionSummary) setWoField('wo-work-summary', sectionSummary);
      }
      
      if (statusEl) { 
        statusEl.textContent = '✅ AI 추출 완료! 내용을 확인 후 저장하세요.'; 
        statusEl.className = 'wo-analyze-status success'; 
      }
      showToast('AI 분석이 완료되었습니다. 필드를 확인하세요.', 'success');
    } catch (e) {
      if (statusEl) { statusEl.textContent = `❌ 데이터 처리 오류: ${e.message}`; statusEl.className = 'wo-analyze-status error'; }
      console.error('analyzeWoImage data processing error:', e);
    }
  } else {
    const errorMsg = result.error || '알 수 없는 오류';
    if (statusEl) { statusEl.textContent = `❌ 오류: ${errorMsg}`; statusEl.className = 'wo-analyze-status error'; }
    showToast(`AI 분석 실패: ${errorMsg}`, 'error');
    console.error('analyzeWoImage api error:', errorMsg);
  }
  
  btn.disabled = false;
  btn.textContent = '🤖 AI 자동 추출';
}

async function saveWorkOrder() {
  const date = getWoField('wo-date');
  if (!date) { showToast('작업일자를 입력해주세요', 'error'); return; }

  // 날짜 형식 검증 (YYYY-MM-DD)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    showToast('올바른 날짜 형식이 아닙니다 (YYYY-MM-DD)', 'error');
    return;
  }

  // 필수 필드: 팀장 또는 팀 중 하나 필수
  const team = getWoField('wo-team');
  const teamLeader = getWoField('wo-team-leader');
  const workMembers = getWoField('wo-work-members');
  
  if (!team && !teamLeader) { 
    showToast('작업 팀 또는 팀장을 입력해주세요', 'error'); 
    return; 
  }

  const airRows = readWoRows('wo-air', 4, ['grave', 'method', 'manager', 'plant', 'progress']);
  const burialRows = readWoRows('wo-burial', 4, ['grave', 'method', 'manager', 'arrival', 'resident']);
  const grassRows = readWoRows('wo-grass', 6, ['grave', 'count', 'request', 'photo']);
  const otherRows = readWoRows('wo-other', 4, ['name', 'grave', 'detail', 'note']);

  const airWork = readWoSectionText(airRows, ['grave', 'method', 'manager', 'plant', 'progress']);
  const burialWork = readWoSectionText(burialRows, ['grave', 'method', 'manager', 'arrival', 'resident']);
  const grassWork = readWoSectionText(grassRows, ['grave', 'count', 'request', 'photo']);
  const otherWork = readWoSectionText(otherRows, ['name', 'grave', 'detail', 'note']);

  const workSummary = getWoField('wo-work-summary');
  const description = workSummary || [airWork, burialWork, grassWork, otherWork].filter(Boolean).join(' | ');
  
  // 최소 하나의 작업 정보 필수
  if (!description && !workSummary) {
    showToast('작업 내용을 입력해주세요', 'error');
    return;
  }

  const selectedTeams = getSelectedWoTeams();
  const manualTeams = splitWoTeamTokens(getWoField('wo-team')).filter(token => !WO_TEAM_OPTIONS.includes(token));
  const mergedTeams = mergeWoTeamTokens(selectedTeams, manualTeams);
  const taskTeam = mergedTeams.join(', ');

  // 팀 정보 최종 검증 (팀 또는 팀장 중 하나 필수)
  if (!taskTeam && !teamLeader) {
    showToast('작업 팀 또는 팀장 정보가 필요합니다', 'error');
    return;
  }

  const workOrder = {
    id: woEditingId || null,
    date,
    taskTeam: taskTeam || '미지정',
    totalMembers: getWoField('wo-total-members'),
    workMembers: workMembers || '',
    teamLeader: teamLeader || '',
    workSummary,
    workType: workSummary,
    location: '',
    workers: workMembers || '',
    description,
    materials: '',
    notes: '',
    airWork,
    burialWork,
    grassWork,
    otherWork,
    formData: {
      teamSelections: selectedTeams,
      airRows,
      burialRows,
      grassRows,
      otherRows,
    },
    imageDataUri: woCurrentImage?.kind === 'image' ? woCurrentImage.dataUri || null : null,
    sourceType: woCurrentImage?.kind === 'document' ? (woCurrentImage.sourceType || 'document') : woCurrentImage?.kind === 'image' ? 'image' : '',
    sourceName: woCurrentImage?.fileName || '',
    sourceText: woCurrentImage?.kind === 'document' ? woCurrentImage.extractedText || '' : '',
  };

  try {
    const res = await window.api.saveWorkOrder(workOrder);
    if (res.success) {
      appData = await window.api.loadData();
      if (!appData.workOrders) appData.workOrders = [];
      closeWoEditor();
      if (document.getElementById('wo-list-section')) refreshWorkOrderListSection();
      else renderWorkOrdersPage();
      showToast(woEditingId ? '수정되었습니다' : '저장되었습니다', 'success');
    } else {
      showToast(`저장 실패: ${res.error || '임시 문제 발생'}`, 'error');
    }
  } catch (e) {
    showToast(`저장 중 오류가 발생했습니다: ${e.message || e}`, 'error');
    console.error('saveWorkOrder error:', e);
  }
}

async function deleteWorkOrder(id) {
  showConfirm('이 작업지시서를 삭제하시겠습니까?', async () => {
    const res = await window.api.deleteWorkOrder(id);
    if (res.success) {
      appData = await window.api.loadData();
      if (!appData.workOrders) appData.workOrders = [];
      if (document.getElementById('wo-list-section')) refreshWorkOrderListSection();
      else renderWorkOrdersPage();
      showToast('삭제되었습니다', 'success');
    }
  });
}

/* ── AI 설정 페이지 ─────────────────────────────────────── */
function renderAiSettingsPage() {
  const container = document.getElementById('page-ai-settings');
  if (!container) return;
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">AI 설정</h1>
        <p class="page-subtitle">OpenAI GPT-4o Vision API 연결을 설정합니다</p>
      </div>
    </div>
    <div class="ai-settings-wrap">
      <div class="ai-settings-card">
        <h3 class="ai-settings-title">🔑 OpenAI API 설정</h3>
        <div class="form-group">
          <label class="form-label">API Key</label>
          <input type="password" class="form-input" id="ai-api-key" placeholder="sk-..." autocomplete="off" />
        </div>
        <div class="form-group">
          <label class="form-label">모델</label>
          <select class="form-input" id="ai-model">
            <option value="gpt-4o">GPT-4o (권장)</option>
            <option value="gpt-4o-mini">GPT-4o mini (빠름/저렴)</option>
            <option value="gpt-4-turbo">GPT-4 Turbo</option>
          </select>
        </div>
        <div class="ai-settings-actions">
          <button class="btn btn-ghost" id="ai-test-btn">🔗 연결 테스트</button>
          <button class="btn btn-primary" id="ai-save-btn">저장</button>
        </div>
        <div class="ai-test-result" id="ai-test-result"></div>
      </div>
      <div class="ai-settings-info">
        <h4>📋 사용 방법</h4>
        <ol>
          <li>OpenAI 계정 (platform.openai.com)에서 API 키를 발급받습니다</li>
          <li>위 입력란에 API 키를 입력하고 저장합니다</li>
          <li>작업지시서 페이지에서 이미지 또는 HWP/HWPX 문서를 첨부한 뒤 "🤖 AI 자동 추출"을 클릭합니다</li>
          <li>추출된 내용을 검토 후 저장합니다</li>
        </ol>
        <p class="ai-note">📌 API 키는 이 컴퓨터의 로컬 설정 파일에만 저장됩니다</p>
      </div>
    </div>`;
  window.api.loadAiConfig().then(config => {
    if (config?.apiKey) document.getElementById('ai-api-key').value = config.apiKey;
    if (config?.model) document.getElementById('ai-model').value = config.model;
  });
  document.getElementById('ai-save-btn').addEventListener('click', async () => {
    const apiKey = document.getElementById('ai-api-key').value.trim();
    const model = document.getElementById('ai-model').value;
    
    if (!apiKey) {
      showToast('API 키를 입력해주세요', 'error');
      return;
    }
    
    // API 키 형식 검증 (OpenAI keys usually start with sk-)
    if (!apiKey.startsWith('sk-')) {
      showToast('올바른 OpenAI API 키 형식이 아닙니다 (sk-로 시작해야 함)', 'warning');
    }
    
    try {
      const res = await window.api.saveAiConfig({ apiKey, model });
      if (res.success) {
        showToast('AI 설정이 저장되었습니다', 'success');
      } else {
        showToast(`저장 실패: ${res.error || '임시 오류 발생'}`, 'error');
      }
    } catch (e) {
      showToast(`저장 중 오류: ${e.message}`, 'error');
      console.error('saveAiConfig error:', e);
    }
  });
  document.getElementById('ai-test-btn').addEventListener('click', async () => {
    const apiKey = document.getElementById('ai-api-key').value.trim();
    if (!apiKey) { 
      showToast('API 키를 입력해주세요', 'error'); 
      return; 
    }
    
    if (!apiKey.startsWith('sk-')) {
      showToast('올바른 OpenAI API 키 형식이 아닙니다 (sk-로 시작해야 함)', 'warning');
      return;
    }
    
    const resultEl = document.getElementById('ai-test-result');
    resultEl.textContent = '연결 테스트 중...';
    resultEl.className = 'ai-test-result testing';
    
    try {
      const res = await window.api.testAiConnection(apiKey);
      if (res.success) {
        resultEl.textContent = '✅ API 키가 유효합니다';
        resultEl.className = 'ai-test-result success';
        showToast('연결되었습니다', 'success');
      } else {
        resultEl.textContent = `❌ ${res.error || '연결 실패'}`;
        resultEl.className = 'ai-test-result error';
        showToast(`연결 실패: ${res.error || '알 수 없는 오류'}`, 'error');
      }
    } catch (e) {
      resultEl.textContent = `❌ 오류: ${e.message}`;
      resultEl.className = 'ai-test-result error';
      console.error('testAiConnection error:', e);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const observer = new MutationObserver(() => {
    if (document.getElementById('page-dashboard').classList.contains('active')) {
      renderDashboard();
    }
  });
  observer.observe(document.getElementById('page-dashboard'), { attributes: true, attributeFilter: ['class'] });
});

/* ── 키보드 단축키 ───────────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.getElementById('wo-preview-overlay')?.style.display === 'flex') closeWoImagePreviewFullscreen();
    if (document.getElementById('modal-overlay').classList.contains('active')) closeModal();
    if (document.getElementById('confirm-overlay').classList.contains('active')) {
      document.getElementById('confirm-overlay').classList.remove('active');
      confirmCallback = null;
    }
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (document.getElementById('modal-overlay').classList.contains('active')) saveModalItem();
  }
});

init();
