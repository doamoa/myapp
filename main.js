const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');

let mainWindow;
let dataFilePath;
let aiConfigPath;

// 단일 인스턴스 잠금 — 중복 실행 방지
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

// 초기 데이터 구조 — 4분할: 장비 / 차량 / 시설 / 소모품 + 작업일지
const now = new Date().toISOString();
const defaultData = {
  workOrders: [],
  equipment: [
    // ── 전동공구 ──
    { id: 'eq-001', category: '전동공구', name: '4인치 디스크 그라인더', model: 'ACT-100SN', maker: '계양전기', spec: '720W, 11,000rpm, 디스크 100mm', price: '52,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-002', category: '전동공구', name: '열풍기 (산업용)', model: 'GHG 20-63', maker: '보쉬 (BOSCH)', spec: '2,000W, 50~630℃, 풍량 150~500ℓ/min', price: '110,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-003', category: '전동공구', name: '전기 해머드릴', model: 'GBH 2-26 DRE', maker: '보쉬 (BOSCH)', spec: '800W, 0~900rpm, 충격에너지 2.7J', price: '195,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-004', category: '전동공구', name: '전동 직소', model: 'GST 8000E', maker: '보쉬 (BOSCH)', spec: '710W, 커팅 깊이 80mm(목재)', price: '89,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-005', category: '전동공구', name: '핸드 원형톱', model: 'GKS 190', maker: '보쉬 (BOSCH)', spec: '1,400W, 날 190mm, 절단깊이 70mm', price: '135,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-006', category: '전동공구', name: '충전 임팩트 드라이버', model: 'DTD172Z', maker: '마끼다 (Makita)', spec: '18V, 180N·m, 무부하 0~3,800rpm', price: '159,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-007', category: '전동공구', name: '충전 전동 드릴드라이버', model: 'DDF487Z', maker: '마끼다 (Makita)', spec: '18V, 40N·m, 무부하 0~1,900rpm', price: '120,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-008', category: '전동공구', name: '콤프레샤 (오일식)', model: 'NCE-30', maker: '나까다 (Nakada)', spec: '3HP, 30L, 최대압력 8kgf/cm²', price: '285,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-009', category: '전동공구', name: '벤치 그라인더', model: 'GBG-200', maker: '계양전기', spec: '375W, 200mm, 2,850rpm', price: '145,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-010', category: '전동공구', name: '전동 타카 (핀네일)', model: 'AF505N', maker: '마끼다 (Makita)', spec: '에어 핀네일 15~50mm, 100개 장전', price: '78,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-040', category: '전동공구', name: '4인치 절단석 (SUS)', model: 'ST/SUS절단석', maker: '나비엠알오', spec: '105×1.0×16mm, SUS/일반강 겸용', price: '700', quantity: 50, unit: '장', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-041', category: '전동공구', name: '디스크 휠페이퍼 (연마)', model: '파워 휠페이퍼', maker: '나비엠알오', spec: '100mm, #40~#120, 10매/팩', price: '5,900', quantity: 5, unit: '팩', condition: '정상', createdAt: now, updatedAt: now },
    // ── 측량장비 ──
    { id: 'eq-020', category: '측량장비', name: '레이저 거리측정기', model: 'GLM 50-27 CG', maker: '보쉬 (BOSCH)', spec: '측정거리 50m, 정밀도 ±1.5mm', price: '179,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-021', category: '측량장비', name: '회전 레이저 레벨기', model: 'GRL 300 HV', maker: '보쉬 (BOSCH)', spec: '자동보정, 수평/수직, 반경 300m', price: '1,280,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-022', category: '측량장비', name: '크로스 레이저 레벨기', model: 'GLL 3-80 CG', maker: '보쉬 (BOSCH)', spec: '3×360° 라인, 녹색 레이저, 30m', price: '580,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-023', category: '측량장비', name: '디지털 각도기', model: 'GAM 220MF', maker: '보쉬 (BOSCH)', spec: '측정범위 0~220°, 정밀도 ±0.1°', price: '210,000', quantity: 1, unit: '대', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-024', category: '측량장비', name: '줄자 (산업용)', model: 'FATMAX 8m', maker: '스탠리 (Stanley)', spec: '8m×32mm, 양면눈금, 자석후크', price: '28,000', quantity: 2, unit: '개', condition: '정상', createdAt: now, updatedAt: now },
    // ── 안전장비 ──
    { id: 'eq-030', category: '안전장비', name: '투구형 자동 안전모', model: 'NAVI안전모', maker: '나비엠알오', spec: 'ABS, 자동조절 머리띠, KCs 인증', price: '4,000', quantity: 5, unit: '개', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-031', category: '안전장비', name: '안전화 (6인치)', model: 'RF-60', maker: '나비엠알오', spec: '발가락보호, 미끄럼방지, 250~290mm', price: '32,000', quantity: 3, unit: '켤레', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-032', category: '안전장비', name: '1급 방진 마스크', model: '8822', maker: '3M', spec: 'FFP2 등급, 배기밸브, 10개/박스', price: '12,500', quantity: 10, unit: '개', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-033', category: '안전장비', name: 'NBR 폼 코팅장갑', model: 'Super Grip 200', maker: '3M', spec: '나일론 기반, 내유성, M/L/XL', price: '1,900', quantity: 20, unit: '켤레', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-034', category: '안전장비', name: '보안면체 (용접/연마)', model: 'F-62A', maker: '오토스 (OTOS)', spec: '투명 PC렌즈, 머리고정밴드', price: '4,500', quantity: 2, unit: '개', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-035', category: '안전장비', name: '방독 마스크 (반면형)', model: '6200', maker: '3M', spec: '반면형, 유기가스/증기, 필터별매', price: '18,000', quantity: 2, unit: '개', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-036', category: '안전장비', name: '원피스 작업복', model: 'NAVI작업복', maker: '나비엠알오', spec: '면혼방, S~3XL, 회색/남색', price: '2,000', quantity: 5, unit: '벌', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-037', category: '안전장비', name: '안전 손전등 (충전식)', model: 'NAVI161-01', maker: '나비엠알오', spec: 'LED 충전식, 1,198루멘, C타입 충전', price: '15,000', quantity: 2, unit: '개', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-038', category: '안전장비', name: '귀마개 (소음방지)', model: 'NAVI귀마개', maker: '나비엠알오', spec: '폴리우레탄, NRR 33dB, 200쌍/통', price: '350', quantity: 50, unit: '쌍', condition: '정상', createdAt: now, updatedAt: now },
    { id: 'eq-039', category: '안전장비', name: '쿨토시 (여름용)', model: 'NAVI쿨토시', maker: '나비엠알오', spec: '자외선 차단, 신축성, 8색 택1', price: '1,900', quantity: 10, unit: '켤레', condition: '정상', createdAt: now, updatedAt: now },
    // ── 일반장비 (구 specs → equipment 이동) ──
    { id: 'sp-013', category: '일반장비', name: '발전기 (이동식)', model: '', maker: '', spec: '디젤 5kVA, 연료탱크 25L', price: '', quantity: 1, unit: '대', condition: '정상', location: '장비창고 A-1', createdAt: now, updatedAt: now },
    { id: 'sp-014', category: '일반장비', name: '고압세척기', model: '', maker: '', spec: '150bar, 호스 10m', price: '', quantity: 1, unit: '대', condition: '정상', location: '장비창고 A-2', createdAt: now, updatedAt: now },
    // ── 조경장비 (구 specs → equipment 이동) ──
    { id: 'sp-015', category: '조경장비', name: '예초기 (견착식)', model: '', maker: '', spec: '2행정 25.4cc, 나일론 커터', price: '', quantity: 1, unit: '대', condition: '정상', location: '장비창고 B-1', createdAt: now, updatedAt: now },
    { id: 'sp-016', category: '조경장비', name: '승용 잔디깎기', model: '', maker: '', spec: '20HP, 폭 1.2m, 자주식', price: '', quantity: 1, unit: '대', condition: '정상', location: '장비창고 B-2', createdAt: now, updatedAt: now },
  ],
  vehicles: [
    // ── 포터/트럭 (구 specs → vehicles 이동) ──
    { id: 'sp-009', category: '포터/트럭', name: '포터2 1호차', location: '주차장 A구역', standard: '자동차관리법', usage: '현장운반', memo: '주 운반차량', templateType: 'porter', vehicleNumber: '12가3456', vehicleType: '현대 포터2', yearModel: '2022', fuelType: '디젤', displacement: '2,497cc', payload: '1톤', mileage: '45,000km', manager: '김기사', createdAt: now, updatedAt: now },
    { id: 'sp-010', category: '포터/트럭', name: '포터2 2호차', location: '주차장 A구역', standard: '자동차관리법', usage: '자재운반', memo: '카고 적재함', templateType: 'porter', vehicleNumber: '34나5678', vehicleType: '현대 포터2', yearModel: '2020', fuelType: '디젤', displacement: '2,497cc', payload: '1톤', mileage: '68,000km', manager: '박기사', createdAt: now, updatedAt: now },
    // ── 살수차 (구 specs → vehicles 이동) ──
    { id: 'sp-011', category: '살수차', name: '살수차 1호', location: '주차장 B구역', standard: '자동차관리법', usage: '도로 살수/먼지 저감', memo: '하절기 주 2회 운행', templateType: 'water_truck', vehicleNumber: '98나1234', yearModel: '2021', tankValue: '3000', tankUnit: 'L', capacity: '3000L', pumpSpec: '5HP 고압펌프', hoseLength: '20m', nozzleType: '직사/분무 겸용', sprayRange: '8m', ptoYn: '있음', winterCare: '배수 후 보관', leakCheck: '없음', manager: '홍길동', createdAt: now, updatedAt: now },
    { id: 'sp-012', category: '살수차', name: '살수차 2호 (소형)', location: '주차장 B구역', standard: '자동차관리법', usage: '묘역 내 살수', memo: '소형 경로용', templateType: 'water_truck', vehicleNumber: '56다7890', yearModel: '2023', tankValue: '1500', tankUnit: 'L', capacity: '1500L', pumpSpec: '3HP 저압펌프', hoseLength: '15m', nozzleType: '분무형', sprayRange: '5m', ptoYn: '없음', winterCare: '배수 후 보관', leakCheck: '없음', manager: '이기사', createdAt: now, updatedAt: now },
  ],
  facilities: [
    // ── 야외화장실 (구 specs → facilities 이동) ──
    { id: 'sp-001', category: '야외화장실', name: '야외화장실 A동 (남)', location: '제1묘역 입구', standard: 'KS', usage: '시설관리', drawingRef: '구조도 S-01', memo: '2023년 신설', templateType: 'toilet', toiletType: '남성', widthValue: '1800', depthValue: '2200', heightValue: '2500', sizeUnit: 'mm', size: '1800×2200×2500mm', material: 'FRP', doorCount: '2', toiletCount: '2', sinkCount: '1', waterMethod: '상수도 직결', drainMethod: '오수관 연결', ventilation: '있음', powerSupply: '있음', inspectionCycle: '월 1회', createdAt: now, updatedAt: now },
    { id: 'sp-002', category: '야외화장실', name: '야외화장실 B동 (여)', location: '제2묘역 주차장', standard: 'KS', usage: '시설관리', drawingRef: '구조도 S-02', memo: '2022년 설치, 내부 수선 필요', templateType: 'toilet', toiletType: '여성', widthValue: '2000', depthValue: '2400', heightValue: '2500', sizeUnit: 'mm', size: '2000×2400×2500mm', material: '판넬', doorCount: '3', toiletCount: '3', sinkCount: '2', waterMethod: '상수도 직결', drainMethod: '정화조 연결', ventilation: '있음', powerSupply: '있음', inspectionCycle: '월 1회', createdAt: now, updatedAt: now },
    // ── 건축/구조 ──
    { id: 'sp-003', category: '건축/구조', name: '관리사무소 본관', location: '정문 입구 좌측', standard: '건축법 시행령', usage: '사무/관리', drawingRef: '건축도 A-01', memo: '2020년 준공, 철근콘크리트조', templateType: 'facility_structure', createdAt: now, updatedAt: now },
    { id: 'sp-004', category: '건축/구조', name: '장비창고 (가동)', location: '후문 주차장 옆', standard: '사내기준', usage: '장비 보관', drawingRef: '건축도 A-05', memo: '경량철골조, 지붕 도장 필요', templateType: 'facility_structure', createdAt: now, updatedAt: now },
    // ── 급수/배수 ──
    { id: 'sp-005', category: '급수/배수', name: '급수 메인배관 (PE)', location: '정문~제3묘역 구간', standard: 'KS M 3408', usage: '급수 공급', drawingRef: '배관도 P-01', memo: 'PE 75mm, 매설깊이 1.2m', templateType: 'facility_water', createdAt: now, updatedAt: now },
    { id: 'sp-006', category: '급수/배수', name: '우수 배수로 (U형)', location: '중앙 진입로 양측', standard: 'KS F 4010', usage: '우수 배수', drawingRef: '배관도 P-03', memo: 'U형 300×300, L=120m', templateType: 'facility_water', createdAt: now, updatedAt: now },
    // ── 전기/조명 ──
    { id: 'sp-007', category: '전기/조명', name: '외등 (LED 가로등)', location: '중앙 진입도로', standard: 'KS C 7651', usage: '야간 조명', drawingRef: '전기도 E-02', memo: 'LED 100W, 높이 6m, 간격 20m', templateType: 'facility_electric', createdAt: now, updatedAt: now },
    { id: 'sp-008', category: '전기/조명', name: '수전설비 (분전반)', location: '관리사무소 1F', standard: 'KS C IEC 61439', usage: '전력 분배', drawingRef: '전기도 E-01', memo: '3상 380V, 차단기 200A', templateType: 'facility_electric', createdAt: now, updatedAt: now },
  ],
  consumables: [
    // ── 철물 ──
    { id: 'sup-001', category: '철물-볼트/너트', name: '스터드 볼트', spec: 'M16×150, SS400', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    { id: 'sup-002', category: '철물-볼트/너트', name: '육각너트', spec: 'M16, SS400', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    { id: 'sup-003', category: '철물-볼트/너트', name: '평와셔', spec: 'M16, 아연도금', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    { id: 'sup-004', category: '철물-볼트/너트', name: '스프링와셔', spec: 'M16', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    // ── 접착 ──
    { id: 'sup-010', category: '접착-실런트/실리콘', name: '에폭시 접착제 (2액형)', spec: '500ml 세트, 24시간 경화', quantity: 0, unit: '세트', createdAt: now, updatedAt: now },
    { id: 'sup-011', category: '접착-실런트/실리콘', name: '우레탄 실런트', spec: '600ml, 실내용', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    { id: 'sup-012', category: '접착-실런트/실리콘', name: '실리콘 실런트', spec: '600ml, 투명, 내수성', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    // ── 배관 ──
    { id: 'sup-020', category: '배관-파이프/관', name: 'PVC 파이프', spec: '25mm (1인치), 벽두께 2.0mm', quantity: 0, unit: 'm', createdAt: now, updatedAt: now },
    { id: 'sup-021', category: '배관-파이프/관', name: 'PVC 파이프', spec: '40mm (1.5인치), 벽두께 2.4mm', quantity: 0, unit: 'm', createdAt: now, updatedAt: now },
    { id: 'sup-022', category: '배관-파이프/관', name: 'PVC 플랜지', spec: '25mm 슬립타입', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    // ── 소모품 ──
    { id: 'sup-030', category: '소모품-테이프/포장', name: '우드락 (스티로폼 보드)', spec: '50×1000×2000mm, 밀도 15kg/㎥', quantity: 0, unit: '장', createdAt: now, updatedAt: now },
    { id: 'sup-031', category: '소모품-테이프/포장', name: '마분지 (크라프트)', spec: 'A4, 100gsm, 백색', quantity: 0, unit: '묶음', createdAt: now, updatedAt: now },
    { id: 'sup-032', category: '소모품-테이프/포장', name: '박스 테이프 (건설용)', spec: '48mm×50m, 투명', quantity: 0, unit: '개', createdAt: now, updatedAt: now },
    { id: 'sup-033', category: '소모품-테이프/포장', name: '운송장 라벨', spec: '100×150mm, 500매/권', quantity: 0, unit: '권', createdAt: now, updatedAt: now },
    // ── 도장 (구 specs → consumables 이동) ──
    { id: 'sp-017', category: '도장-페인트', name: '외부용 수성페인트 (녹색)', spec: '18L, 노루페인트', quantity: 1, unit: '통', location: '자재창고 C-1', templateType: 'paint', maker: '노루페인트', productName: '외부용 수성페인트', color: '녹색', colorCode: 'N-45', gloss: '반광', paintType: '수성', capacityValue: '18', capacityUnit: 'L', capacity: '18L', coverage: '90㎡/1회', dryTime: '2시간', dilution: '5~10%', createdAt: now, updatedAt: now },
    { id: 'sp-018', category: '도장-페인트', name: '바닥용 에폭시 (회색)', spec: '2액형, 4L 세트', quantity: 1, unit: '세트', location: '자재창고 C-1', templateType: 'paint', maker: 'KCC', productName: '바닥용 에폭시', color: '회색', colorCode: 'G-10', gloss: '반광', paintType: '에폭시', capacityValue: '4', capacityUnit: 'L', capacity: '4L', coverage: '30㎡/1회', dryTime: '24시간', dilution: '전용 희석제 10%', createdAt: now, updatedAt: now },
    { id: 'sp-019', category: '도장-방수/보수재', name: '우레탄 방수재', spec: '1액형, 18kg 드럼', quantity: 1, unit: '통', location: '자재창고 C-2', createdAt: now, updatedAt: now },
    { id: 'sp-020', category: '도장-방수/보수재', name: '균열보수재 (에폭시)', spec: '2액형, 주입형, 1kg 세트', quantity: 1, unit: '세트', location: '자재창고 C-2', createdAt: now, updatedAt: now },
    // ── 배관자재 (구 specs → consumables 이동) ──
    { id: 'sp-021', category: '배관-파이프/관', name: 'PE 수도관 75mm', spec: 'SDR11, 10bar', quantity: 1, unit: '본', location: '자재창고 D-1', createdAt: now, updatedAt: now },
    { id: 'sp-022', category: '배관-부속/밸브', name: 'PVC 급수밸브 50mm', spec: '게이트밸브, 10K', quantity: 1, unit: '개', location: '자재창고 D-1', createdAt: now, updatedAt: now },
    // ── 전기자재 (구 specs → consumables 이동) ──
    { id: 'sp-023', category: '전기-조명', name: 'LED 투광등 100W', spec: '방수 IP65, 주광색', quantity: 1, unit: '개', location: '자재창고 D-2', createdAt: now, updatedAt: now },
    { id: 'sp-024', category: '전기-조명', name: 'LED 벽부등 20W', spec: '방수 IP44, 전구색', quantity: 1, unit: '개', location: '자재창고 D-2', createdAt: now, updatedAt: now },
    // ── 석재 (구 specs → consumables 이동) ──
    { id: 'sp-025', category: '건축-석재/묘역', name: '화강석 상석 (표준형)', spec: '국내산 화강석, 900×600×200mm', quantity: 1, unit: '개', location: '석재 야적장', createdAt: now, updatedAt: now },
    { id: 'sp-026', category: '건축-석재/묘역', name: '경계석 (인도용)', spec: '화강석 150×150×1000mm', quantity: 1, unit: '개', location: '석재 야적장', createdAt: now, updatedAt: now },
    // ── 조경 (구 specs → consumables 이동) ──
    { id: 'sp-027', category: '조경-비료/잔디/흙', name: '조경수 (소나무)', spec: 'H3.0×R10, 분달이', quantity: 1, unit: '주', location: '묘역 외곽 식재지', createdAt: now, updatedAt: now },
    { id: 'sp-028', category: '조경-비료/잔디/흙', name: '잔디 (한국잔디)', spec: '평떼 30×30cm, 팔레트 단위', quantity: 1, unit: '팔레트', location: '묘역 전체', createdAt: now, updatedAt: now },
    // ── 기타 (구 specs → consumables 이동) ──
    { id: 'sp-029', category: '소모품-기타', name: '비상 발전기 연료 (경유)', spec: '200L 드럼, 월 1회 보충', quantity: 1, unit: '드럼', location: '유류보관소', createdAt: now, updatedAt: now },
    { id: 'sp-030', category: '소모품-기타', name: '소화기 (ABC분말)', spec: '3.3kg, 연 1회 점검', quantity: 1, unit: '개', location: '각 건물 입구', createdAt: now, updatedAt: now },
  ],
  categories: {
    equipment: [
      '전동공구', '측량장비', '안전장비', '일반장비',
      '조경장비', '발전기', '양수기/펌프', '고압세척기',
      '청소/환경관리장비', '기타'
    ],
    vehicles: [
      '포터/트럭', '살수차', '굴삭기/지게차', '기타'
    ],
    facilities: [
      '야외화장실', '관리동/사무실', '창고',
      '급수/배수', '전기/조명',
      '울타리/난간', '안내판/사인물', '건축/구조', '기타'
    ],
    consumables: [
      '철물-볼트/너트', '철물-나사/피스', '철물-기타',
      '배관-파이프/관', '배관-부속/밸브',
      '전기-전선/케이블', '전기-스위치/콘센트', '전기-조명',
      '목재-합판/각재', '목재-기타',
      '도장-페인트', '도장-프라이머', '도장-방수/보수재',
      '접착-실런트/실리콘', '접착-에폭시/본드',
      '건축-석재/묘역', '건축-콘크리트/보수',
      '조경-비료/잔디/흙', '조경-기타',
      '위생-청소용품', '위생-기타',
      '소모품-테이프/포장', '소모품-기타'
    ]
  }
};

// ── 구조 마이그레이션: 3타입(equipment/supplies/specs) → 4타입 ──
// specs 아이템을 새 타입으로 분배하는 카테고리 매핑
const SPECS_TO_TYPE_MAP = {
  // specs 카테고리 → { type, newCategory }
  '시설-야외화장실': { type: 'facilities', cat: '야외화장실' },
  '시설-건축/구조':  { type: 'facilities', cat: '건축/구조' },
  '시설-급수/배수':  { type: 'facilities', cat: '급수/배수' },
  '시설-전기/조명':  { type: 'facilities', cat: '전기/조명' },
  '차량-포터/트럭':  { type: 'vehicles',   cat: '포터/트럭' },
  '차량-살수차':     { type: 'vehicles',   cat: '살수차' },
  '장비-일반장비':   { type: 'equipment',  cat: '일반장비' },
  '장비-조경장비':   { type: 'equipment',  cat: '조경장비' },
  '도장-페인트':     { type: 'consumables', cat: '도장-페인트' },
  '도장-방수/보수':  { type: 'consumables', cat: '도장-방수/보수재' },
  '배관-급수':       { type: 'consumables', cat: '배관-파이프/관' },
  '전기-조명':       { type: 'consumables', cat: '전기-조명' },
  '석재-묘역':       { type: 'consumables', cat: '건축-석재/묘역' },
  '조경-환경':       { type: 'consumables', cat: '조경-비료/잔디/흙' },
  '기타':            { type: 'consumables', cat: '소모품-기타' },
};

// 구 equipment 카테고리 → 새 타입+카테고리 매핑
const OLD_EQUIP_CAT_MAP = {
  '차량-포터/트럭':     { type: 'vehicles',   cat: '포터/트럭' },
  '차량-살수차':        { type: 'vehicles',   cat: '살수차' },
  '차량-굴삭기/지게차': { type: 'vehicles',   cat: '굴삭기/지게차' },
  '차량-기타':          { type: 'vehicles',   cat: '기타' },
  '시설-야외화장실':    { type: 'facilities',  cat: '야외화장실' },
  '시설-관리동/사무실': { type: 'facilities',  cat: '관리동/사무실' },
  '시설-창고':          { type: 'facilities',  cat: '창고' },
  '시설-급수시설':      { type: 'facilities',  cat: '급수/배수' },
  '시설-배수시설':      { type: 'facilities',  cat: '급수/배수' },
  '시설-전기/조명시설': { type: 'facilities',  cat: '전기/조명' },
  '시설-울타리/난간':   { type: 'facilities',  cat: '울타리/난간' },
  '시설-안내판/사인물': { type: 'facilities',  cat: '안내판/사인물' },
  '시설-기타':          { type: 'facilities',  cat: '기타' },
  '장비-전동공구':      { type: 'equipment',  cat: '전동공구' },
  '장비-측량장비':      { type: 'equipment',  cat: '측량장비' },
  '장비-예초기/조경장비':{ type: 'equipment', cat: '조경장비' },
  '장비-발전기':        { type: 'equipment',  cat: '발전기' },
  '장비-양수기/펌프':   { type: 'equipment',  cat: '양수기/펌프' },
  '장비-고압세척기':    { type: 'equipment',  cat: '고압세척기' },
  '장비-청소/환경관리장비':{ type: 'equipment', cat: '청소/환경관리장비' },
  '장비-안전장비':      { type: 'equipment',  cat: '안전장비' },
  '장비-기타':          { type: 'equipment',  cat: '기타' },
};

// 이전 비품(supplies) → 소모품(consumables) 카테고리 매핑
const OLD_SUPPLY_CAT_MAP = {
  '철물(볼트/너트)': '철물-볼트/너트',
  '접착제류': '접착-실런트/실리콘',
  '접착제/실런트/실리콘': '접착-실런트/실리콘',
  '배관자재': '배관-파이프/관',
  '전기자재': '전기-전선/케이블',
  '목재/합판': '목재-합판/각재',
  '석재/묘역자재': '건축-석재/묘역',
  '콘크리트/보수자재': '건축-콘크리트/보수',
  '조경자재(비료/잔디/흙)': '조경-비료/잔디/흙',
  '청소/위생용품': '위생-청소용품',
  '소모품(테이프/라벨/포장)': '소모품-테이프/포장',
  '주방/소모품': '소모품-테이프/포장',
  '도장자재-페인트': '도장-페인트',
  '도장자재-프라이머': '도장-프라이머',
  '도장자재-방수/보수재': '도장-방수/보수재',
};

// 이전 장비 아이템 카테고리 직접 매핑 (단일레벨 → 단일레벨)
const OLD_EQUIP_ITEM_CAT = {
  '전동공구': '전동공구',
  '측량장비': '측량장비',
  '안전장비': '안전장비',
};

function migrateToFourTypes(data) {
  let changed = false;

  // 1. specs 배열이 있으면 → 각 타입으로 분산
  if (data.specs && data.specs.length > 0) {
    if (!data.vehicles) data.vehicles = [];
    if (!data.facilities) data.facilities = [];
    if (!data.consumables) data.consumables = [];

    for (const item of data.specs) {
      const mapping = SPECS_TO_TYPE_MAP[item.category];
      if (mapping) {
        item.category = mapping.cat;
        data[mapping.type].push(item);
      } else {
        // 매핑 안 되면 소모품 기타로
        item.category = '소모품-기타';
        data.consumables.push(item);
      }
    }
    delete data.specs;
    changed = true;
  }

  // 2. supplies → consumables 이름 변경
  if (data.supplies && !data.consumables) {
    data.consumables = data.supplies;
    delete data.supplies;
    changed = true;
  } else if (data.supplies && data.consumables) {
    // supplies 항목이 남아있으면 consumables로 합치기
    data.consumables.push(...data.supplies);
    delete data.supplies;
    changed = true;
  }

  // 3. equipment 아이템 중 차량/시설 카테고리를 가진 것을 이동
  if (data.equipment) {
    if (!data.vehicles) data.vehicles = [];
    if (!data.facilities) data.facilities = [];
    const keepInEquip = [];
    for (const item of data.equipment) {
      const mapping = OLD_EQUIP_CAT_MAP[item.category];
      if (mapping) {
        item.category = mapping.cat;
        data[mapping.type].push(item);
        changed = true;
      } else {
        // 구 단일레벨 카테고리 매핑
        if (OLD_EQUIP_ITEM_CAT[item.category]) {
          item.category = OLD_EQUIP_ITEM_CAT[item.category];
        }
        keepInEquip.push(item);
      }
    }
    data.equipment = keepInEquip;
  }

  // 4. consumables 아이템 카테고리 매핑
  if (data.consumables) {
    for (const item of data.consumables) {
      if (OLD_SUPPLY_CAT_MAP[item.category]) {
        item.category = OLD_SUPPLY_CAT_MAP[item.category];
        changed = true;
      }
    }
  }

  // 5. categories 구조 마이그레이션
  if (data.categories) {
    // 구 specs/supplies 카테고리 제거, 새 타입 카테고리 확보
    if (data.categories.specs) {
      delete data.categories.specs;
      changed = true;
    }
    if (data.categories.supplies && !data.categories.consumables) {
      data.categories.consumables = data.categories.supplies;
      delete data.categories.supplies;
      changed = true;
    } else if (data.categories.supplies) {
      delete data.categories.supplies;
      changed = true;
    }

    // 구 equipment 카테고리에서 차량/시설 분리
    if (data.categories.equipment) {
      const newEquipCats = [];
      if (!data.categories.vehicles) data.categories.vehicles = [];
      if (!data.categories.facilities) data.categories.facilities = [];

      for (const cat of data.categories.equipment) {
        const mapping = OLD_EQUIP_CAT_MAP[cat];
        if (mapping) {
          if (!data.categories[mapping.type].includes(mapping.cat)) {
            data.categories[mapping.type].push(mapping.cat);
          }
          changed = true;
        } else {
          // 구 장비-XX 형식 → XX로 변환
          const stripped = cat.replace(/^장비-/, '');
          if (!newEquipCats.includes(stripped)) {
            newEquipCats.push(stripped);
          }
        }
      }
      if (changed || newEquipCats.length !== data.categories.equipment.length) {
        data.categories.equipment = newEquipCats;
        changed = true;
      }
    }

    // consumables 카테고리 매핑
    if (data.categories.consumables) {
      data.categories.consumables = data.categories.consumables.map(cat => {
        return OLD_SUPPLY_CAT_MAP[cat] || cat;
      });
      data.categories.consumables = [...new Set(data.categories.consumables)];
    }
  }

  // 6. 기본 카테고리 확보
  const dataTypes = ['equipment', 'vehicles', 'facilities', 'consumables'];
  for (const t of dataTypes) {
    if (!data[t]) data[t] = [];
    if (!data.categories) data.categories = {};
    if (!data.categories[t] || data.categories[t].length === 0) {
      data.categories[t] = [...defaultData.categories[t]];
      changed = true;
    }
  }

  // 7. 중복 아이템 ID 제거 (분산 시 중복 방지)
  for (const t of dataTypes) {
    const seen = new Set();
    data[t] = (data[t] || []).filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }

  if (changed) saveData(data);
  return data;
}

// 데이터 로드
function loadData() {
  try {
    if (fs.existsSync(dataFilePath)) {
      const raw = fs.readFileSync(dataFilePath, 'utf-8');
      const loaded = JSON.parse(raw);

      // 구조 마이그레이션 (3타입 → 4타입)
      const migrated = migrateToFourTypes(loaded);

      // 카테고리 기본값 보장
      if (!migrated.categories) migrated.categories = {};
      for (const key of Object.keys(defaultData.categories)) {
        if (!migrated.categories[key] || migrated.categories[key].length === 0) {
          migrated.categories[key] = [...defaultData.categories[key]];
        }
      }

      // 빈 배열이면 기본 데이터로 채우기
      const dataTypes = ['equipment', 'vehicles', 'facilities', 'consumables'];
      for (const t of dataTypes) {
        if (!migrated[t] || migrated[t].length === 0) {
          migrated[t] = JSON.parse(JSON.stringify(defaultData[t]));
        }
      }

      return migrated;
    }
  } catch (e) {
    console.error('데이터 로드 오류:', e);
  }
  return JSON.parse(JSON.stringify(defaultData));
}

// 데이터 저장
function saveData(data) {
  try {
    if (!dataFilePath) return false;
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('데이터 저장 오류:', e);
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1000,
    minWidth: 1400,
    minHeight: 800,
    frame: false,
    backgroundColor: '#f5f6fa',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.webContents.on('did-fail-load', (_, errCode, errDesc) => {
    console.error('[did-fail-load]', errCode, errDesc);
  });

  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  dataFilePath = path.join(app.getPath('userData'), 'warehouse-data.json');
  aiConfigPath = path.join(app.getPath('userData'), 'ai-config.json');
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

const WORK_ORDER_JSON_PROMPT = `다음 팀 작업지시서 양식을 분석하여 JSON으로 추출해주세요.

반환 형식:
{
  "workDate": "YYYY-MM-DD",
  "taskTeam": "작업팀/부서",
  "totalMembers": "총 팀원수",
  "workMembers": "작업 팀원수",
  "teamLeader": "팀장",
  "workType": "작업구분",
  "description": "요약 작업내용",
  "airRows": [
    { "grave": "묘지번호(회차)", "method": "작업방법", "manager": "관리자", "plant": "식물종류", "progress": "진행량" }
  ],
  "burialRows": [
    { "grave": "묘지번호(회차)", "method": "작업방법", "manager": "관리자", "arrival": "도착시간", "resident": "삼우제(Y/N)" }
  ],
  "grassRows": [
    { "grave": "묘지번호", "count": "개수", "request": "신청종류", "photo": "사진전송(Y/N)" }
  ],
  "otherRows": [
    { "name": "작업명", "grave": "묘지번호", "detail": "작업내역", "note": "비고" }
  ],
  "airWork": "(호환용) 광중작업 텍스트",
  "burialWork": "(호환용) 매장/납골 텍스트",
  "grassWork": "(호환용) 잔디식재 텍스트",
  "otherWork": "(호환용) 기타작업 텍스트"
}

규칙:
- 반드시 JSON만 반환
- 확인 불가한 항목은 빈 문자열
- 날짜는 YYYY-MM-DD로 정규화
- 핵심: 각 칸의 글자는 해당 칸 key에만 넣을 것 (섹션 전체 문장을 한 칸에 넣지 말 것)
- 행이 비어 있으면 배열에서 제외
- resident/photo는 가능하면 Y 또는 N만 반환`;
let kordocParsePromise = null;

function getKordocParse() {
  if (!kordocParsePromise) {
    kordocParsePromise = import('kordoc').then(mod => mod.parse);
  }
  return kordocParsePromise;
}

function requestOpenAI(apiKey, payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const options = {
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) { reject(new Error(parsed.error.message)); return; }
          const content = parsed.choices?.[0]?.message?.content;
          if (!content) { reject(new Error('응답 없음')); return; }
          resolve(JSON.parse(content));
        } catch (e) { reject(new Error('응답 파싱 오류: ' + e.message)); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function callOpenAIForImage(apiKey, dataUri, model) {
  return requestOpenAI(apiKey, {
    model: model || 'gpt-4o',
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: WORK_ORDER_JSON_PROMPT },
        { type: 'image_url', image_url: { url: dataUri, detail: 'high' } }
      ]
    }],
    max_tokens: 1000,
    response_format: { type: 'json_object' }
  });
}

function callOpenAIForText(apiKey, sourceText, model) {
  const safeText = String(sourceText || '').trim().slice(0, 15000);
  return requestOpenAI(apiKey, {
    model: model || 'gpt-4o',
    messages: [{
      role: 'user',
      content: `${WORK_ORDER_JSON_PROMPT}\n\n다음은 작업지시서 원문입니다. 표/줄바꿈이 깨졌을 수 있으니 문맥으로 판단하세요.\n\n${safeText}`
    }],
    max_tokens: 1000,
    response_format: { type: 'json_object' }
  });
}

// ── IPC 핸들러 ──────────────────────────────────────────────

ipcMain.handle('data:load', () => {
  return loadData();
});

ipcMain.handle('data:save-item', (_, { type, item }) => {
  const data = loadData();

  if (type === '_checklist_update') {
    data._checklist = item._checklist || {};
    return { success: saveData(data) };
  }

  if (!data[type]) return { success: false, error: '잘못된 타입' };

  const now = new Date().toISOString();
  if (item.id) {
    const idx = data[type].findIndex(i => i.id === item.id);
    if (idx !== -1) {
      data[type][idx] = { ...item, updatedAt: now };
    }
  } else {
    item.id = `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    item.createdAt = now;
    item.updatedAt = now;
    data[type].push(item);
  }
  return { success: saveData(data), id: item.id };
});

ipcMain.handle('data:delete-item', (_, { type, id }) => {
  const data = loadData();
  if (!data[type]) return { success: false };
  data[type] = data[type].filter(i => i.id !== id);
  return { success: saveData(data) };
});

ipcMain.handle('data:add-category', (_, { type, name }) => {
  const data = loadData();
  if (!data.categories[type]) data.categories[type] = [];
  if (!data.categories[type].includes(name)) {
    data.categories[type].push(name);
  }
  return { success: saveData(data) };
});

ipcMain.handle('data:remove-category', (_, { type, name }) => {
  const data = loadData();
  if (!data.categories[type]) return { success: false };
  data.categories[type] = data.categories[type].filter(c => c !== name);
  return { success: saveData(data) };
});

ipcMain.handle('data:rename-category', (_, { type, oldName, newName }) => {
  const data = loadData();
  if (!data.categories[type]) return { success: false };
  const idx = data.categories[type].indexOf(oldName);
  if (idx === -1) return { success: false };
  data.categories[type][idx] = newName;
  if (data[type]) {
    data[type].forEach(item => {
      if (item.category === oldName) item.category = newName;
    });
  }
  return { success: saveData(data) };
});

ipcMain.handle('data:reorder-categories', (_, { type, categories }) => {
  const data = loadData();
  if (!data.categories[type]) return { success: false };
  data.categories[type] = categories;
  return { success: saveData(data) };
});

ipcMain.handle('data:export', async (_, { type, items }) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: '내보내기',
    defaultPath: `${type}-${new Date().toLocaleDateString('ko-KR').replace(/\./g, '').replace(/ /g, '')}.csv`,
    filters: [{ name: 'CSV', extensions: ['csv'] }]
  });
  if (result.canceled) return { success: false };
  try {
    if (items.length === 0) {
      fs.writeFileSync(result.filePath, 'BOM,데이터없음\n', 'utf-8');
      return { success: true };
    }
    const headers = Object.keys(items[0]).filter(k => !['id', 'createdAt', 'updatedAt'].includes(k));
    const headerRow = headers.join(',');
    const rows = items.map(item =>
      headers.map(h => `"${String(item[h] ?? '').replace(/"/g, '""')}"`).join(',')
    );
    const csv = '\uFEFF' + [headerRow, ...rows].join('\n');
    fs.writeFileSync(result.filePath, csv, 'utf-8');
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// 창 컨트롤
ipcMain.on('window:minimize', () => mainWindow.minimize());
ipcMain.on('window:maximize', () => {
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.on('window:close', () => mainWindow.close());
ipcMain.handle('window:is-maximized', () => mainWindow.isMaximized());

// 작업지시서 파일 선택 대화상자
ipcMain.handle('dialog:open-image', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '작업지시서 파일 선택',
    filters: [{ name: '작업지시서 파일', extensions: ['jpg', 'jpeg', 'png', 'bmp', 'webp', 'hwp', 'hwpx'] }],
    properties: ['openFile']
  });
  if (result.canceled || result.filePaths.length === 0) return { canceled: true };
  const filePath = result.filePaths[0];
  try {
    const ext = path.extname(filePath).toLowerCase().replace('.', '');
    const fileName = path.basename(filePath);
    if (ext === 'hwp' || ext === 'hwpx') {
      const parse = await getKordocParse();
      const parsed = await parse(filePath);
      if (!parsed.success) {
        return { canceled: false, error: parsed.error || '문서 분석에 실패했습니다.' };
      }
      const extractedText = String(parsed.markdown || '').trim();
      if (!extractedText) {
        return { canceled: false, error: '문서에서 읽을 수 있는 텍스트를 찾지 못했습니다.' };
      }
      return { canceled: false, kind: 'document', sourceType: ext, extractedText, fileName, filePath };
    }

    const buffer = fs.readFileSync(filePath);
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    const dataUri = `data:${mime};base64,${buffer.toString('base64')}`;
    return { canceled: false, kind: 'image', dataUri, fileName, filePath };
  } catch (e) {
    return { canceled: false, error: e.message };
  }
});

// AI 작업지시서 분석
ipcMain.handle('ai:analyze-image', async (_, payload = {}) => {
  const normalized = typeof payload === 'string' ? { dataUri: payload } : (payload || {});
  let aiConfig = { apiKey: '', model: 'gpt-4o' };
  try {
    if (aiConfigPath && fs.existsSync(aiConfigPath)) {
      aiConfig = JSON.parse(fs.readFileSync(aiConfigPath, 'utf-8'));
    }
  } catch (e) {}
  if (!aiConfig.apiKey) return { success: false, error: 'API 키가 설정되지 않았습니다. AI 설정 페이지에서 키를 입력해주세요.' };
  try {
    let result;
    if (normalized.extractedText) {
      result = await callOpenAIForText(aiConfig.apiKey, normalized.extractedText, aiConfig.model || 'gpt-4o');
    } else if (normalized.dataUri) {
      result = await callOpenAIForImage(aiConfig.apiKey, normalized.dataUri, aiConfig.model || 'gpt-4o');
    } else {
      return { success: false, error: '분석할 작업지시서 파일이 없습니다.' };
    }
    return { success: true, result };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// AI 연결 테스트
ipcMain.handle('ai:test-connection', (_, { apiKey }) => {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.openai.com',
      path: '/v1/models',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${apiKey}` }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) resolve({ success: false, error: parsed.error.message });
          else resolve({ success: true });
        } catch (e) { resolve({ success: false, error: '응답 파싱 오류' }); }
      });
    });
    req.on('error', (e) => resolve({ success: false, error: e.message }));
    req.end();
  });
});

// AI 설정 로드/저장
ipcMain.handle('config:load-ai', () => {
  try {
    if (aiConfigPath && fs.existsSync(aiConfigPath)) {
      return JSON.parse(fs.readFileSync(aiConfigPath, 'utf-8'));
    }
  } catch (e) {}
  return { apiKey: '', model: 'gpt-4o' };
});

ipcMain.handle('config:save-ai', (_, config) => {
  try {
    fs.writeFileSync(aiConfigPath, JSON.stringify(config, null, 2), 'utf-8');
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// 작업지시서 저장/삭제
ipcMain.handle('data:save-work-order', (_, { workOrder }) => {
  try {
    if (!workOrder) {
      return { success: false, error: '작업지시서 데이터가 없습니다' };
    }

    // 필수 필드 검증
    if (!workOrder.date) {
      return { success: false, error: '작업일자가 필수입니다' };
    }

    const data = loadData();
    if (!data.workOrders) data.workOrders = [];
    const now = new Date().toISOString();

    if (workOrder.id) {
      const idx = data.workOrders.findIndex(w => w.id === workOrder.id);
      if (idx !== -1) {
        data.workOrders[idx] = { ...workOrder, updatedAt: now };
      } else {
        data.workOrders.push({ ...workOrder, updatedAt: now });
      }
    } else {
      workOrder.id = `wo-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      workOrder.createdAt = now;
      workOrder.updatedAt = now;
      data.workOrders.push(workOrder);
    }

    const saved = saveData(data);
    if (!saved) {
      return { success: false, error: '데이터 저장 실패' };
    }

    return { success: true, id: workOrder.id };
  } catch (e) {
    console.error('save-work-order error:', e);
    return { success: false, error: e.message || '작업지시서 저장 중 오류 발생' };
  }
});

ipcMain.handle('data:delete-work-order', (_, { id }) => {
  try {
    if (!id) {
      return { success: false, error: '삭제할 ID가 없습니다' };
    }

    const data = loadData();
    if (!data.workOrders) return { success: false, error: '작업지시서가 없습니다' };

    const originalCount = data.workOrders.length;
    data.workOrders = data.workOrders.filter(w => w.id !== id);

    if (data.workOrders.length === originalCount) {
      return { success: false, error: '해당 ID를 찾을 수 없습니다' };
    }

    const saved = saveData(data);
    return { success: saved, error: saved ? '' : '삭제 중 저장 실패' };
  } catch (e) {
    console.error('delete-work-order error:', e);
    return { success: false, error: e.message || '삭제 중 오류 발생' };
  }
});
