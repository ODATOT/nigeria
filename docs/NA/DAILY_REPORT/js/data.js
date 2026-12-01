/* =========================================================================
 * 샘플 데이터 생성기
 * - 모든 수치는 고정 시드 난수로 만든 "가상 데이터"입니다.
 * - 실제 데이터로 바꿀 때는 window.SampleData 와 같은 구조로 채워 넣으면 됩니다.
 * ========================================================================= */
window.SampleData = (function () {
  // ---- 시드 난수 ---------------------------------------------------------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261201);
  const g = () => {
    let u = 0, v = 0;
    while (!u) u = rnd();
    while (!v) v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---- 날짜 --------------------------------------------------------------
  const N = 120;
  const DAY = 86400000;
  const END = Date.UTC(2026, 10, 30); // 2026-11-30
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const dates = [];
  for (let i = 0; i < N; i++) dates.push(iso(END - (N - 1 - i) * DAY));
  const dow = (d) => new Date(d + 'T00:00:00Z').getUTCDay();
  const dom = (d) => +d.slice(8, 10);

  // ---- 외부 이벤트 (가상) --------------------------------------------------
  // type: market(시장·경쟁) policy(정책·규제) life(생활·날씨) infra(플랫폼·인프라) calendar(캘린더) self(자사)
  const events = [
    { date: '2026-08-15', type: 'calendar', impact: 'neu', title: '광복절 공휴일', desc: '휴일 효과로 낮 시간 트래픽이 늘고 출퇴근 시간대 이용은 줄어듭니다.' },
    { date: '2026-09-01', type: 'policy', impact: 'neg', title: '앱마켓 결제 수수료 정책 변경 시행', desc: '인앱 결제 수수료 구조가 바뀌어 모바일 디지털 상품의 마진이 줄어듭니다.' },
    { date: '2026-09-24', type: 'calendar', impact: 'neg', title: '추석 연휴 시작 (9/24~9/26)', desc: '귀성·여행으로 트래픽이 줄고, 연휴 직후 반등이 예상됩니다.' },
    { date: '2026-10-03', type: 'calendar', impact: 'pos', title: '개천절 공휴일', desc: '휴일 효과로 오후 시간대 이용이 늘어납니다.' },
    { date: '2026-10-09', type: 'calendar', impact: 'pos', title: '한글날 공휴일', desc: '휴일 효과로 오후 시간대 이용이 늘어납니다.' },
    { date: '2026-10-15', type: 'self', impact: 'pos', title: '신상품 "AI 사진 보정 팩" 출시', desc: '디지털 카테고리 신상품 출시로 SNS 언급이 늘었습니다.' },
    { date: '2026-10-28', type: 'market', impact: 'neg', title: '경쟁사 A 신규 멤버십 출시', desc: '무료 배송과 적립을 묶은 멤버십으로 충성 고객 이탈 위험이 있습니다.' },
    { date: '2026-11-05', type: 'infra', impact: 'neg', title: '자사 서버 장애 (약 2시간)', desc: '결제·로그인 오류가 발생해 전환율이 크게 떨어지고 부정 여론이 늘었습니다.' },
    { date: '2026-11-11', type: 'market', impact: 'pos', title: '11.11 쇼핑 페스티벌', desc: '업계 공동 할인 행사로 트래픽과 구매 전환이 함께 올랐습니다.' },
    { date: '2026-11-19', type: 'calendar', impact: 'neu', title: '대학수학능력시험', desc: '10대 이용자의 낮 시간 이용이 줄고 저녁 이후 늘어납니다.' },
    { date: '2026-11-20', type: 'market', impact: 'neg', title: '경쟁사 B 블랙위크 선할인 시작', desc: '경쟁사의 조기 할인으로 자사 유입이 일시적으로 줄었습니다.' },
    { date: '2026-11-24', type: 'policy', impact: 'neu', title: '개인정보 처리 가이드라인 개정안 발표', desc: '맞춤형 광고 동의 절차가 강화될 예정이라 광고 효율 변화에 대비해야 합니다.' },
    { date: '2026-11-27', type: 'market', impact: 'pos', title: '블랙프라이데이', desc: '연중 최대 할인 시즌으로 트래픽, 전환율, 객단가가 모두 올랐습니다.' },
    { date: '2026-11-29', type: 'life', impact: 'pos', title: '첫 한파 특보', desc: '기온이 급락하며 방한 의류 수요와 실내 온라인 이용이 늘었습니다.' },
    { date: '2026-11-30', type: 'infra', impact: 'neg', title: 'PG사 결제 지연 (14~16시)', desc: '외부 결제대행사 지연으로 결제 완료율이 떨어지고 결제 관련 문의가 급증했습니다.' },
    { date: '2026-11-30', type: 'market', impact: 'neg', title: '경쟁사 A 연말 프로모션 시작', desc: '최대 40% 할인 쿠폰을 배포해 가격 비교 이탈이 늘 수 있습니다.' }
  ];
  // 급여일(매월 25일)은 캘린더 이벤트로 추가
  dates.forEach((d) => {
    if (dom(d) === 25) events.push({ date: d, type: 'calendar', impact: 'pos', title: '급여일', desc: '급여일 전후로 결제 전환율과 객단가가 소폭 오릅니다.' });
  });
  events.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  // ---- 날짜별 효과 계수 ----------------------------------------------------
  const FX = {
    '2026-08-15': { traffic: 1.08 },
    '2026-09-24': { traffic: 0.86, conv: 0.95 },
    '2026-09-25': { traffic: 0.82, conv: 0.93 },
    '2026-09-26': { traffic: 0.88, conv: 0.96 },
    '2026-09-27': { traffic: 1.06 },
    '2026-10-03': { traffic: 1.08 },
    '2026-10-09': { traffic: 1.08 },
    '2026-10-15': { traffic: 1.12, buzz: 1.6, pos: 0.5, mkt: 1.3 },
    '2026-10-16': { traffic: 1.05, buzz: 1.25 },
    '2026-10-28': { traffic: 0.97 },
    '2026-11-05': { conv: 0.72, pay: 0.9, buzz: 2.1, neg: 0.42, rating: 3.85, rank: 7, voc: { app: 6, login: 2.2, pay: 1.8 } },
    '2026-11-06': { conv: 0.95, buzz: 1.3, neg: 0.24 },
    '2026-11-11': { traffic: 1.35, conv: 1.22, aov: 1.04, buzz: 1.8, pos: 0.5, mkt: 1.5, coupon: 0.36, rank: -4, voc: { prod: 1.4 } },
    '2026-11-12': { traffic: 1.08, voc: { ship: 1.3 } },
    '2026-11-19': { traffic: 0.95 },
    '2026-11-20': { traffic: 0.86, conv: 0.97, rank: 3 },
    '2026-11-21': { traffic: 0.9, rank: 2 },
    '2026-11-25': { conv: 1.06, aov: 1.02 },
    '2026-11-27': { traffic: 1.62, conv: 1.34, aov: 1.09, buzz: 2.4, pos: 0.55, mkt: 1.8, coupon: 0.41, rank: -7, voc: { ship: 1.8, prod: 1.6 } },
    '2026-11-28': { traffic: 1.32, conv: 1.15, aov: 1.04, buzz: 1.6, pos: 0.47, mkt: 1.4, coupon: 0.33, rank: -5, voc: { ship: 1.7 } },
    '2026-11-29': { traffic: 1.24, conv: 1.1, aov: 1.03, buzz: 1.3, coupon: 0.28, rank: -4, voc: { ship: 1.6 } },
    '2026-11-30': { traffic: 1.12, conv: 1.02, pay: 0.84, buzz: 1.55, neg: 0.31, rating: 4.12, coupon: 0.24, rank: -2, voc: { pay: 3.2, refund: 1.4 } }
  };
  function fx(d) {
    const e = FX[d] || {};
    return {
      traffic: e.traffic || 1, conv: e.conv || 1, pay: e.pay || 1, aov: e.aov || 1, mkt: e.mkt || 1,
      buzz: e.buzz || 1, pos: e.pos, neg: e.neg, rating: e.rating, coupon: e.coupon, rank: e.rank || 0, voc: e.voc || {}
    };
  }

  // ---- 상품 ---------------------------------------------------------------
  const categories = ['디지털', '전자기기', '패션', '식품', '기타'];
  const products = [
    { id: 'P01', name: '프리미엄 구독 (월간)', cat: '디지털', price: 9900, w: 0.1, refund: 0.02 },
    { id: 'P02', name: '프리미엄 구독 (연간)', cat: '디지털', price: 99000, w: 0.06, refund: 0.012 },
    { id: 'P03', name: '무선 이어폰', cat: '전자기기', price: 59000, w: 0.16, refund: 0.062 },
    { id: 'P04', name: '스마트워치 밴드', cat: '전자기기', price: 19000, w: 0.07, refund: 0.041 },
    { id: 'P05', name: '경량 패딩 조끼', cat: '패션', price: 49000, w: 0.1, refund: 0.055 },
    { id: 'P06', name: '니트 머플러', cat: '패션', price: 25000, w: 0.07, refund: 0.034 },
    { id: 'P07', name: '홈카페 원두 1kg', cat: '식품', price: 32000, w: 0.11, refund: 0.018 },
    { id: 'P08', name: '단백질 바 12입', cat: '식품', price: 18000, w: 0.08, refund: 0.015 },
    { id: 'P09', name: 'AI 사진 보정 팩', cat: '디지털', price: 4900, w: 0, refund: 0.01, launch: '2026-10-15' },
    { id: 'P10', name: '기프트카드 3만원권', cat: '기타', price: 30000, w: 0.08, refund: 0.0 }
  ];

  // ---- 채널 ---------------------------------------------------------------
  const channels = [
    { name: '검색광고', newShare: 0.28, revShare: 0.24, spend: 12000000 },
    { name: 'SNS광고', newShare: 0.24, revShare: 0.19, spend: 10000000 },
    { name: '제휴·어필리에이트', newShare: 0.12, revShare: 0.13, spend: 4200000 },
    { name: '자연유입', newShare: 0.26, revShare: 0.32, spend: 0 },
    { name: '추천·바이럴', newShare: 0.1, revShare: 0.12, spend: 0 }
  ];

  // ---- 시간대 프로필 --------------------------------------------------------
  const hourBase = [0.014, 0.009, 0.006, 0.004, 0.004, 0.006, 0.012, 0.022, 0.031, 0.038, 0.043, 0.049, 0.057, 0.051, 0.047, 0.046, 0.046, 0.05, 0.056, 0.063, 0.071, 0.076, 0.07, 0.052];
  const hourWeekend = [0.018, 0.012, 0.008, 0.005, 0.004, 0.004, 0.007, 0.012, 0.02, 0.03, 0.042, 0.052, 0.058, 0.058, 0.057, 0.055, 0.053, 0.054, 0.056, 0.061, 0.067, 0.071, 0.065, 0.05];

  // ---- VOC 카테고리 ----------------------------------------------------------
  const vocCats = [
    { key: 'pay', label: '결제', base: 120 },
    { key: 'ship', label: '배송', base: 175 },
    { key: 'login', label: '계정·로그인', base: 60 },
    { key: 'prod', label: '상품 문의', base: 150 },
    { key: 'refund', label: '환불·취소', base: 90 },
    { key: 'app', label: '앱 오류', base: 40 }
  ];

  // ---- 일별 데이터 생성 ------------------------------------------------------
  let usd = 1386;
  const days = dates.map((d, i) => {
    const e = fx(d);
    const w = dow(d);
    const season = w === 0 || w === 6 ? 1.12 : w === 5 ? 1.04 : 1.0;
    const trend = 1 + 0.0018 * i;

    const dau = Math.round(82000 * trend * season * e.traffic * (1 + 0.022 * g()));
    const visits = Math.round(dau * (1.38 + 0.03 * g()));
    const views = Math.round(dau * (0.62 + 0.012 * g()));
    const carts = Math.round(views * (0.27 + 0.008 * g()) * Math.sqrt(e.conv));
    const checkouts = Math.round(carts * (0.56 + 0.012 * g()) * Math.sqrt(e.conv));
    const orders = Math.round(checkouts * (0.8 + 0.012 * g()) * e.pay);
    const payingUsers = Math.round(orders * (0.91 + 0.01 * g()));
    const winter = 1 + Math.max(0, i - 70) / 50 * 0.06;
    const aov = 38500 * e.aov * winter * (1 + 0.0006 * i) * (1 + 0.025 * g());
    const gross = orders * aov;
    const refundRate = clamp((0.031 + 0.0025 * g()) * (d === '2026-11-05' ? 1.6 : d === '2026-11-30' ? 1.35 : 1), 0.015, 0.08);
    const refunds = gross * refundRate;
    const net = gross - refunds;
    const newUsers = Math.round(dau * (0.043 + 0.0025 * g()) * e.mkt);
    const couponShare = clamp(e.coupon != null ? e.coupon + 0.01 * g() : 0.18 + 0.015 * g(), 0.08, 0.5);

    // 세그먼트
    const sNew = clamp(0.11 * Math.sqrt(e.mkt) + 0.008 * g(), 0.06, 0.25);
    const sRet = clamp(0.13 + 0.008 * g(), 0.08, 0.2);
    const segments = { new: net * sNew, existing: net * (1 - sNew - sRet), returning: net * sRet };
    const whale1 = clamp(0.27 + 0.012 * g() - (e.traffic > 1.2 ? 0.03 : 0), 0.18, 0.35);
    const whale10 = clamp(0.58 + 0.015 * g() - (e.traffic > 1.2 ? 0.04 : 0), 0.45, 0.68);

    // 플랫폼·결제수단 매출 비중
    const web = clamp(0.33 - 0.0003 * i + 0.01 * g(), 0.2, 0.4);
    const ios = clamp(0.29 + 0.0001 * i + 0.008 * g(), 0.2, 0.4);
    const platform = { 웹: web, iOS: ios, Android: 1 - web - ios };
    const card = clamp(0.51 - 0.0005 * i + 0.01 * g(), 0.35, 0.6);
    const easy = clamp(0.33 + 0.0006 * i + 0.01 * g(), 0.25, 0.48);
    const bank = clamp(0.11 + 0.006 * g(), 0.06, 0.15);
    const payment = { 신용카드: card, 간편결제: easy, 계좌이체: bank, 휴대폰결제: Math.max(0.01, 1 - card - easy - bank) };

    // 시간대별 순매출
    const prof = (w === 0 || w === 6 ? hourWeekend : hourBase).map((v, h) => {
      let x = v * (1 + 0.07 * g());
      if (d === '2026-11-30' && (h === 14 || h === 15)) x *= 0.5;
      if (d === '2026-11-05' && (h === 10 || h === 11)) x *= 0.25;
      if (d === '2026-11-19' && h >= 8 && h <= 17) x *= 0.9;
      return Math.max(0.0005, x);
    });
    const ps = prof.reduce((a, b) => a + b, 0);
    const hourly = prof.map((v) => (v / ps) * net);

    // 상품별
    const pw = products.map((p) => {
      let wt = p.w;
      if (p.launch) wt = d < p.launch ? 0 : 0.03 + Math.min(0.03, (i - dates.indexOf(p.launch)) * 0.0006);
      if (p.cat === '패션') wt *= 1 + Math.max(0, i - 60) / 60 * 0.9;
      if (p.id === 'P03' && (d === '2026-11-27' || d === '2026-11-28')) wt *= 1.8;
      if (p.id === 'P10' && d >= '2026-11-27') wt *= 1.4;
      if (p.id === 'P05' && d >= '2026-11-29') wt *= 1.35;
      if (p.id === 'P01' && d === '2026-11-30') wt *= 0.8; // 인앱 결제 지연 영향
      return wt * Math.exp(0.08 * g());
    });
    const pws = pw.reduce((a, b) => a + b, 0);
    const prod = products.map((p, k) => {
      const rev = (gross * pw[k]) / pws;
      return { id: p.id, revenue: rev, qty: Math.round(rev / p.price), refundRate: clamp(p.refund * (1 + 0.2 * g()), 0, 0.12) };
    });

    // 채널
    const ch = channels.map((c) => {
      const spend = c.spend * (c.spend ? e.mkt * (1 + 0.05 * g()) : 0);
      const nu = Math.round(newUsers * c.newShare * (1 + 0.06 * g()));
      return { name: c.name, spend, newUsers: nu, revenue: net * c.revShare * (1 + 0.06 * g()) };
    });

    // ---- 외부·사회 지표 ----
    const mentions = Math.round(1400 * (1 + 0.0015 * i) * e.buzz * (1 + 0.07 * g()));
    const neg = clamp(e.neg != null ? e.neg : 0.14 + 0.015 * g(), 0.05, 0.6);
    const pos = clamp(e.pos != null ? e.pos : 0.38 + 0.02 * g(), 0.2, 0.7);
    const sentiment = { pos: pos, neu: 1 - pos - neg, neg: neg };
    const rating = e.rating || clamp(4.42 + 0.03 * g(), 4.25, 4.55);
    const rankSelf = clamp(Math.round(13 - i * 0.04 + e.rank + 1.2 * g()), 1, 40);
    const rankA = clamp(Math.round(7 - (d >= '2026-10-28' ? 2 : 0) - (d >= '2026-11-30' ? 2 : 0) + 1.1 * g()), 1, 40);
    const rankB = clamp(Math.round(10 - (d >= '2026-11-20' && d <= '2026-11-29' ? 6 : 0) + 1.3 * g()), 1, 40);
    const voc = {};
    vocCats.forEach((c) => { voc[c.key] = Math.round(c.base * (dau / 82000) * (e.voc[c.key] || 1) * (1 + 0.09 * g())); });
    usd = usd + 1.2 * g() + (i > 80 ? 0.35 : 0.05);
    const doy = (Date.parse(d + 'T00:00:00Z') - Date.UTC(2026, 0, 1)) / DAY;
    let temp = 13.5 + 13 * Math.cos((2 * Math.PI * (doy - 208)) / 365) + 2.2 * g();
    if (d === '2026-11-29') temp = -6.2;
    if (d === '2026-11-30') temp = -4.8;
    const month = +d.slice(5, 7);
    const ccsi = { 8: 101.2, 9: 100.4, 10: 99.1, 11: 97.8 }[month];

    return {
      date: d, dau, visits, views, carts, checkouts, orders, payingUsers, aov, gross, refunds, refundRate, net, newUsers,
      couponShare, segments, whale1, whale10, platform, payment, hourly, products: prod, channels: ch,
      arppu: net / payingUsers, conv: payingUsers / dau,
      social: { mentions, sentiment, rating, rank: { 자사: rankSelf, '경쟁사 A': rankA, '경쟁사 B': rankB }, voc, usd: Math.round(usd * 10) / 10, temp: Math.round(temp * 10) / 10, ccsi }
    };
  });

  // ---- 주간 코호트 (월요일 시작) -----------------------------------------------
  const curve = [1, 0.41, 0.32, 0.27, 0.24, 0.22, 0.205, 0.195, 0.185];
  const cohorts = [];
  for (let i = 0; i < N; i++) {
    if (dow(dates[i]) !== 1 || i + 7 > N) continue;
    const size = days.slice(i, i + 7).reduce((a, x) => a + x.newUsers, 0);
    const q = 1 + 0.05 * g() + (dates[i] >= '2026-11-23' ? 0.06 : 0) - (dates[i] >= '2026-09-21' && dates[i] < '2026-09-28' ? 0.07 : 0);
    const ret = curve.map((c, w) => (w === 0 ? 1 : clamp(c * q * (1 + 0.03 * g()), 0.05, 0.6)));
    let ltv = 0;
    const ltvW = ret.map((r) => (ltv += r * 0.105 * 41000 * (1 + 0.04 * g())));
    cohorts.push({ start: dates[i], startIdx: i, size, retention: ret, ltv: ltvW });
  }

  // ---- 함께 구매되는 상품 조합 ---------------------------------------------------
  const pairs = [
    { a: 'P03', b: 'P04', share: 0.041, lift: 3.4 },
    { a: 'P07', b: 'P08', share: 0.033, lift: 2.6 },
    { a: 'P05', b: 'P06', share: 0.029, lift: 2.9 },
    { a: 'P01', b: 'P09', share: 0.022, lift: 2.2 },
    { a: 'P10', b: 'P07', share: 0.012, lift: 1.5 },
    { a: 'P03', b: 'P10', share: 0.01, lift: 1.3 }
  ];

  // ---- 키워드 ----------------------------------------------------------------
  const baseKeywords = ['무료배송', '할인쿠폰', '리뷰 이벤트', '앱 업데이트', '배송 지연', '포인트 적립', '신상품', '고객센터'];
  const eventKeywords = {
    '2026-10-15': ['AI 사진 보정', '신상품 출시'],
    '2026-10-28': ['경쟁사 A 멤버십'],
    '2026-11-05': ['서버 장애', '결제 오류', '로그인 안됨'],
    '2026-11-11': ['11.11 할인', '타임딜'],
    '2026-11-20': ['경쟁사 B 할인', '블랙위크'],
    '2026-11-27': ['블프', '무선 이어폰 특가', '품절'],
    '2026-11-28': ['블프 연장', '배송 지연'],
    '2026-11-29': ['한파', '패딩 조끼'],
    '2026-11-30': ['결제 지연', '결제 실패', '경쟁사 A 쿠폰', '패딩 조끼']
  };
  function keywordsFor(idx) {
    const r = mulberry32(7000 + idx);
    const out = [];
    for (let k = Math.max(0, idx - 2); k <= idx; k++) {
      (eventKeywords[dates[k]] || []).forEach((w) => {
        if (!out.find((o) => o.word === w)) out.push({ word: w, change: k === idx ? 180 + Math.round(r() * 420) : 40 + Math.round(r() * 90), hot: k === idx });
      });
    }
    baseKeywords.forEach((w) => {
      if (out.length < 10 && !out.find((o) => o.word === w)) out.push({ word: w, change: Math.round((r() - 0.4) * 60), hot: false });
    });
    return out.sort((a, b) => b.change - a.change).slice(0, 10);
  }

  // ---- 월 목표 (가상) -----------------------------------------------------------
  const targets = {};
  [8, 9, 10, 11].forEach((m) => {
    const md = days.filter((x) => +x.date.slice(5, 7) === m);
    const avg = md.reduce((a, x) => a + x.net, 0) / md.length;
    const dim = new Date(Date.UTC(2026, m, 0)).getUTCDate();
    const factor = { 8: 0.97, 9: 1.02, 10: 0.99, 11: 1.03 }[m];
    targets[m] = Math.round((avg * dim * factor) / 1e8) * 1e8;
  });

  // =======================================================================
  // 인프라 사용량 · 성능 · 비용 (가상)
  // 비용 = 사용량 × 단가. 단가는 클라우드 공개 요금을 원화로 단순화한 가정값입니다.
  // =======================================================================
  const r2 = mulberry32(4242);
  const g2 = () => {
    let u = 0, v = 0;
    while (!u) u = r2();
    while (!v) v = r2();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  const costCats = ['컴퓨팅', '데이터베이스', '스토리지', '네트워크·CDN', '모니터링·로그', '외부 API·SaaS'];
  const costItems = [
    { key: 'app', label: '앱 서버 (8 vCPU)', cat: '컴퓨팅', unit: '대·시간', price: 520 },
    { key: 'gpu', label: 'GPU 서버 (AI 보정)', cat: '컴퓨팅', unit: '대·시간', price: 4800 },
    { key: 'db', label: '관리형 DB 노드', cat: '데이터베이스', unit: '노드·시간', price: 3900 },
    { key: 'dbStorage', label: 'DB 스토리지', cat: '데이터베이스', unit: 'GB·일', price: 6.5 },
    { key: 'object', label: '오브젝트 스토리지', cat: '스토리지', unit: 'GB·일', price: 1.0 },
    { key: 'cdn', label: 'CDN 전송량', cat: '네트워크·CDN', unit: 'GB', price: 95 },
    { key: 'egress', label: '원본 서버 아웃바운드', cat: '네트워크·CDN', unit: 'GB', price: 120 },
    { key: 'log', label: '로그·트레이스 수집', cat: '모니터링·로그', unit: 'GB', price: 650 },
    { key: 'notify', label: '알림톡·SMS 발송', cat: '외부 API·SaaS', unit: '건', price: 9 },
    { key: 'aiApi', label: '외부 AI API 호출', cat: '외부 API·SaaS', unit: '1천 건', price: 1800 }
  ];
  // 항목별 비용을 서비스(조직)에 나누는 비율
  const services = ['웹·API', '결제', '검색·추천', 'AI 사진 보정', '데이터 분석', '공통·기타'];
  const serviceShare = {
    app: { '웹·API': 0.7, 결제: 0.08, '검색·추천': 0.12, '데이터 분석': 0.1 },
    gpu: { 'AI 사진 보정': 1 },
    db: { '웹·API': 0.4, 결제: 0.2, '검색·추천': 0.15, '데이터 분석': 0.25 },
    dbStorage: { '공통·기타': 1 },
    object: { 'AI 사진 보정': 0.55, '데이터 분석': 0.3, '공통·기타': 0.15 },
    cdn: { '웹·API': 0.6, 'AI 사진 보정': 0.25, '공통·기타': 0.15 },
    egress: { '웹·API': 0.6, '공통·기타': 0.4 },
    log: { '웹·API': 0.5, 결제: 0.1, '검색·추천': 0.15, '데이터 분석': 0.25 },
    notify: { 결제: 0.4, '공통·기타': 0.6 },
    aiApi: { '검색·추천': 0.5, 'AI 사진 보정': 0.5 }
  };

  // 인프라 내부 이벤트 (장애, 변경, 용량)
  const infraEvents = [
    { date: '2026-08-20', type: 'change', impact: 'neu', title: 'API 서버 오토스케일링 정책 변경', desc: '최소 20대, CPU 60% 기준으로 증설하도록 정책을 바꿨습니다.' },
    { date: '2026-10-15', type: 'capacity', impact: 'neg', title: 'GPU 서버 도입 (AI 사진 보정)', desc: '신상품 출시와 함께 GPU 서버를 운영하기 시작해 컴퓨팅 비용이 늘었습니다.' },
    { date: '2026-10-22', type: 'incident', impact: 'neg', title: 'DB 느린 쿼리 (Sev3, 25분)', desc: '주문 조회 쿼리 인덱스 누락으로 p95 응답시간이 일시적으로 올랐습니다.' },
    { date: '2026-11-05', type: 'incident', impact: 'neg', title: '서버 장애 (Sev1, 약 2시간)', desc: '배포 후 인증 서버 메모리 누수로 로그인·결제 오류가 발생했습니다. 긴급 증설과 디버그 로그로 비용도 늘었습니다.' },
    { date: '2026-11-16', type: 'change', impact: 'neg', title: '성능 테스트 클러스터 생성', desc: '블랙프라이데이 대비 부하 테스트용 대형 서버 12대(32 vCPU)를 띄웠으나 테스트 후 끄지 않았습니다.' },
    { date: '2026-11-23', type: 'change', impact: 'pos', title: '유휴 테스트 클러스터 정리', desc: '비용 이상 알림으로 방치된 서버 12대를 찾아 종료했습니다.' },
    { date: '2026-11-26', type: 'capacity', impact: 'neu', title: '블랙프라이데이 사전 증설', desc: 'DB 읽기 전용 복제본 2대와 최소 서버 수를 늘려 트래픽에 대비했습니다 (11/26~11/29).' },
    { date: '2026-11-30', type: 'incident', impact: 'neg', title: '외부 PG 결제 지연 (Sev2, 14~16시)', desc: '자사 인프라는 정상이었으나 결제 API 타임아웃으로 5xx 비율이 올랐고, 결제 실패 안내 알림 발송이 늘었습니다.' }
  ];

  let dbStorage = 1650, objStorage = 262000;
  days.forEach((d, i) => {
    const date = d.date;
    const p09 = d.products.find((p) => p.id === 'P09').qty;
    const requests = d.dau * 210 * (1 + 0.03 * g2());
    // 시간대별 초당 요청(RPS): 매출 곡선보다 평평한 트래픽 곡선
    const rps = d.hourly.map((v) => (requests * (0.55 * (v / d.net) + 0.45 / 24)) / 3600);
    // 방치된 부하 테스트 서버 12대 (32 vCPU급 = 앱 서버 4대분)
    const testCluster = date >= '2026-11-16' && date < '2026-11-23' ? 48 : 0;
    const bfPrep = date >= '2026-11-26' && date <= '2026-11-29';
    const minInst = bfPrep ? 32 : 20;
    const instances = rps.map((r, hh) => {
      let n = Math.max(minInst, Math.ceil(r / 5.2));
      if (date === '2026-11-05' && (hh === 10 || hh === 11 || hh === 12)) n = Math.round(n * 1.9);
      return n + testCluster;
    });
    const appHours = instances.reduce((a, b) => a + b, 0);
    const gpuHours = date < '2026-10-15' ? 0 : Math.round(24 * (2 + p09 / 1500) * (1 + 0.04 * g2()));
    const dbNodes = bfPrep ? 5 : 3;
    dbStorage += 3 + 0.6 * g2();
    objStorage += date >= '2026-10-15' ? 1500 + 200 * g2() : 900 + 120 * g2();
    const cacheHit = clamp(0.921 + 0.006 * g2() - (date === '2026-11-27' ? 0.025 : 0), 0.85, 0.96);
    const cdnGB = d.dau * 0.42 * (1 + 0.03 * g2()) + (date >= '2026-10-15' ? p09 * 1.6 : 0);
    const egressGB = cdnGB * (1 - cacheHit) + requests * 0.000025;
    const logMul = date === '2026-11-05' ? 3.1 : date === '2026-11-06' ? 2.2 : date === '2026-11-30' ? 1.4 : 1;
    const logGB = (requests / 1e6) * 60 * logMul * (1 + 0.04 * g2());
    const notify = Math.round(d.orders * 2.2 + d.dau * 0.24 + (date === '2026-11-30' ? 16000 : 0) + (date === '2026-11-05' ? 9000 : 0));
    const aiApi = (p09 * 6 + d.dau * 1.2) / 1000;

    const usage = { app: appHours, gpu: gpuHours, db: dbNodes * 24, dbStorage, object: objStorage, cdn: cdnGB, egress: egressGB, log: logGB, notify, aiApi };
    const cost = {};
    costItems.forEach((it) => { cost[it.key] = usage[it.key] * it.price; });
    const byCat = {};
    costCats.forEach((c) => (byCat[c] = 0));
    costItems.forEach((it) => (byCat[it.cat] += cost[it.key]));
    const byService = {};
    services.forEach((s) => (byService[s] = 0));
    Object.keys(serviceShare).forEach((k) => Object.keys(serviceShare[k]).forEach((s) => (byService[s] += cost[k] * serviceShare[k][s])));
    const total = Object.values(cost).reduce((a, b) => a + b, 0);

    // 성능 지표
    const load = d.dau / 82000 - 1;
    let avail = clamp(99.985 + 0.01 * g2(), 99.94, 100);
    let p95 = 178 + load * 110 + 7 * g2();
    let err = clamp(0.075 + 0.012 * g2(), 0.03, 0.2);
    let incidents = 0;
    if (date === '2026-10-22') { p95 += 160; avail = 99.96; incidents = 1; }
    if (date === '2026-11-05') { avail = 99.31; p95 = 1240; err = 2.4; incidents = 1; }
    if (date === '2026-11-06') { p95 += 40; err = 0.14; }
    if (date === '2026-11-27') { p95 += 60; err = 0.21; }
    if (date === '2026-11-30') { avail = 99.95; p95 += 70; err = 0.36; incidents = 1; }
    const peakRps = Math.max(...rps);
    const cpu = clamp(46 + load * 35 + 3 * g2() - testCluster * 0.25, 25, 92);
    const dbCpu = clamp(40 + load * 55 * (bfPrep ? 0.7 : 1) + 3 * g2() + (date === '2026-10-22' ? 30 : 0), 20, 95);
    const mem = clamp(61 + 2 * g2() + (date === '2026-11-05' ? 24 : 0), 40, 95);
    const gpuUtil = gpuHours ? clamp(48 + p09 / 260 + 4 * g2(), 20, 95) : null;

    d.infra = {
      requests, rps, instances, peakRps, usage, cost, byCat, byService, total,
      avail, p95: Math.round(p95), p50: Math.round(p95 * 0.38), err, incidents,
      cpu, dbCpu, mem, gpuUtil, cacheHit, dbDisk: dbStorage / 2500, testCluster
    };
  });

  // 월 인프라 예산 (가상)
  const infraBudget = {};
  [8, 9, 10, 11].forEach((m) => {
    const md = days.filter((x) => +x.date.slice(5, 7) === m);
    const avg = md.reduce((a, x) => a + x.infra.total, 0) / md.length;
    const dim = new Date(Date.UTC(2026, m, 0)).getUTCDate();
    const factor = { 8: 1.06, 9: 1.04, 10: 1.02, 11: 0.95 }[m];
    infraBudget[m] = Math.round((avg * dim * factor) / 1e6) * 1e6;
  });

  // =======================================================================
  // 손익 (P&L) - 비용 가정값
  // 영업이익 = 순매출 - (상품 원가 + 물류 + 결제 수수료 + 앱마켓 수수료 + 마케팅 + 인프라 + 인건비 + 고정비)
  // =======================================================================
  const costModel = {
    cogsRate: { P01: 0.12, P02: 0.12, P03: 0.64, P04: 0.55, P05: 0.5, P06: 0.46, P07: 0.52, P08: 0.58, P09: 0.1, P10: 0.95 },
    physical: ['P03', 'P04', 'P05', 'P06', 'P07', 'P08'],
    logisticsPerUnit: 2800,          // 실물 상품 1개당 포장·배송비
    pgFee: 0.024,                    // 결제대행 수수료율
    digital: ['P01', 'P02', 'P09'],  // 모바일 인앱 결제 대상
    appStoreRate: (date) => (date >= '2026-09-01' ? 0.15 : 0.11),
    personnelMonthly: 1500000000,    // 인건비 월 15억 → 일할 계산
    fixedMonthly: 250000000          // 임대·업무 SaaS·기타 고정비 월 2.5억 → 일할 계산
  };
  const pnlItems = [
    { key: 'cogs', label: '상품 원가', kind: '변동비' },
    { key: 'logistics', label: '물류·배송', kind: '변동비' },
    { key: 'pgFee', label: '결제 수수료', kind: '변동비' },
    { key: 'appStore', label: '앱마켓 수수료', kind: '변동비' },
    { key: 'marketing', label: '마케팅 광고비', kind: '마케팅' },
    { key: 'infra', label: '인프라', kind: '운영비' },
    { key: 'personnel', label: '인건비', kind: '고정비' },
    { key: 'fixed', label: '임대·기타 고정비', kind: '고정비' }
  ];
  days.forEach((d) => {
    const dim = new Date(Date.UTC(2026, +d.date.slice(5, 7), 0)).getUTCDate();
    const pm = Object.fromEntries(d.products.map((p) => [p.id, p]));
    const mobile = d.platform.iOS + d.platform.Android;
    const items = {
      cogs: d.products.reduce((a, p) => a + p.revenue * (1 - p.refundRate) * costModel.cogsRate[p.id], 0),
      logistics: costModel.physical.reduce((a, id) => a + pm[id].qty * costModel.logisticsPerUnit, 0),
      pgFee: d.gross * costModel.pgFee,
      appStore: costModel.digital.reduce((a, id) => a + pm[id].revenue * mobile * costModel.appStoreRate(d.date), 0),
      marketing: d.channels.reduce((a, c) => a + c.spend, 0),
      infra: d.infra.total,
      personnel: costModel.personnelMonthly / dim,
      fixed: costModel.fixedMonthly / dim
    };
    const totalCost = Object.values(items).reduce((a, b) => a + b, 0);
    const op = d.net - totalCost;
    d.pnl = { revenue: d.net, items, totalCost, op, margin: op / d.net };
  });

  return { dates, days, events, products, categories, channels, vocCats, cohorts, pairs, keywordsFor, targets, costCats, costItems, services, infraEvents, infraBudget, costModel, pnlItems };
})();
