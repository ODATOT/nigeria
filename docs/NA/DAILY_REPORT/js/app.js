/* =========================================================================
 * 일간 분석 리포트 대시보드 - 화면 구성 (한국어 / English)
 * 요약 / 1. 기본 분석 / 2. 복합 분석 / 3. 사회 분석 / 4. 인프라·비용
 *
 * 화면 문구:   L('한국어', 'English')
 * 데이터 용어: T('한국어 원문')  → js/i18n.js 사전에서 영어를 찾습니다.
 * ========================================================================= */
(function () {
  const D = window.SampleData, V = window.Viz;
  const TERMS = window.I18N_TERMS || {};
  const S = { i: D.dates.length - 1, range: 30, cmp: 'prev', tab: 'summary', lang: 'ko' };
  const L = (ko, en) => (S.lang === 'en' ? en : ko);
  const T = (ko) => (S.lang === 'en' && TERMS[ko] ? TERMS[ko] : ko);
  const PROD = Object.fromEntries(D.products.map((p) => [p.id, p]));
  const pname = (id) => T(PROD[id].name);
  const WD_KO = ['일', '월', '화', '수', '목', '금', '토'];
  const WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const wd = (k) => (S.lang === 'en' ? WD_EN[k] : WD_KO[k]);
  const COST_COLOR = { 컴퓨팅: '--s1', 데이터베이스: '--s2', 스토리지: '--s3', '네트워크·CDN': '--s4', '모니터링·로그': '--s5', '외부 API·SaaS': '--s6' };
  const CAT_COLOR = { 디지털: '--s1', 전자기기: '--s2', 패션: '--s3', 식품: '--s4', 기타: '--s5' };
  const INK = { '--s4': '#0b0b0b' };

  const TYPE_LABEL = () => ({
    market: L('시장·경쟁', 'Market'), policy: L('정책·규제', 'Policy'), life: L('생활·날씨', 'Lifestyle & weather'),
    infra: L('플랫폼·인프라', 'Platform & infra'), calendar: L('캘린더', 'Calendar'), self: L('자사', 'Our company'),
    incident: L('장애', 'Incident'), change: L('변경·배포', 'Change'), capacity: L('용량', 'Capacity')
  });
  const IMPACT = () => ({ pos: { icon: '▲', label: L('긍정', 'Positive') }, neg: { icon: '▼', label: L('부정', 'Negative') }, neu: { icon: '●', label: L('중립', 'Neutral') } });
  const STATUS = () => ({
    good: { icon: '✓', label: L('양호', 'Good') },
    warning: { icon: '!', label: L('주의', 'Watch') },
    serious: { icon: '!!', label: L('경계', 'Alert') },
    critical: { icon: '✕', label: L('위험', 'Critical') }
  });
  const AREA = () => ({
    pnl: L('손익', 'P&L'), pay: L('결제', 'Payments'), infra: L('인프라', 'Infra'), sentiment: L('여론', 'Sentiment'),
    comp: L('경쟁', 'Competition'), product: L('상품', 'Products'), refund: L('환불', 'Refunds'), reg: L('규제', 'Regulation'),
    cost: L('비용', 'Cost'), budget: L('예산', 'Budget'), mkt: L('마케팅', 'Marketing'), ops: L('운영', 'Operations')
  });

  // 화면 고정 문구 (index.html 의 data-i18n)
  const STATIC = {
    title: ['일간 분석 리포트', 'Daily Analytics Report'],
    service: ['샘플 인터넷 서비스', 'Sample internet service'],
    date: ['기준일', 'Report date'],
    range: ['추세 기간', 'Trend range'],
    d7: ['7일', '7 days'], d30: ['30일', '30 days'], d90: ['90일', '90 days'],
    cmp: ['비교 기준', 'Compare with'],
    cmpPrev: ['전일', 'Previous day'], cmpWeek: ['전주 같은 요일', 'Same day last week'],
    tabSummary: ['요약', 'Summary'], tabBasic: ['1. 기본 분석', '1. Basics'], tabComposite: ['2. 복합 분석', '2. Deep dive'],
    tabSocial: ['3. 사회 분석', '3. External'], tabInfra: ['4. 인프라·비용', '4. Infra & cost'],
    notice1: ['이 화면의 모든 수치, 회사명, 이벤트는 구조를 보여 주기 위한', 'All figures, company names and events on this page are'],
    notice2: ['가상 샘플 데이터', 'fictional sample data'],
    notice3: ['입니다.', ' used to show the report structure.'],
    footer: ['샘플 대시보드 · 데이터 원본: js/data.js (실데이터 연결 시 이 파일을 교체) · 번역 사전: js/i18n.js', 'Sample dashboard · Data source: js/data.js (replace it to connect real data) · Translations: js/i18n.js']
  };

  // ---- 포맷 -----------------------------------------------------------------
  const F = {
    krw(v) {
      const a = Math.abs(v), s = v < 0 ? '-' : '';
      if (S.lang === 'en') {
        if (a >= 1e9) return s + '₩' + (a / 1e9).toFixed(2) + 'B';
        if (a >= 1e6) return s + '₩' + (a / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M';
        if (a >= 1e3) return s + '₩' + Math.round(a / 1e3).toLocaleString('en-US') + 'K';
        return s + '₩' + Math.round(a);
      }
      if (a >= 1e8) return s + (a / 1e8).toFixed(2) + '억원';
      if (a >= 1e4) return s + Math.round(a / 1e4).toLocaleString('ko-KR') + '만원';
      return s + Math.round(a).toLocaleString('ko-KR') + '원';
    },
    krwAx(v) {
      const a = Math.abs(v);
      if (a === 0) return '0';
      if (S.lang === 'en') {
        if (a >= 1e9) return +(v / 1e9).toFixed(1) + 'B';
        if (a >= 1e6) return +(v / 1e6).toFixed(1) + 'M';
        if (a >= 1e3) return +(v / 1e3).toFixed(0) + 'K';
        return String(Math.round(v));
      }
      if (a >= 1e8) return +(v / 1e8).toFixed(1) + '억';
      if (a >= 1e4) return Math.round(v / 1e4).toLocaleString('ko-KR') + '만';
      return Math.round(v).toLocaleString('ko-KR');
    },
    int: (v) => Math.round(v).toLocaleString(S.lang === 'en' ? 'en-US' : 'ko-KR'),
    intAx(v) {
      const a = Math.abs(v);
      if (S.lang === 'en') return a >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : a >= 1e3 ? +(v / 1e3).toFixed(1) + 'K' : String(Math.round(v));
      return a >= 10000 ? +(v / 10000).toFixed(1) + '만' : Math.round(v).toLocaleString('ko-KR');
    },
    pct: (v, d = 1) => (v * 100).toFixed(d) + '%',
    won: (v) => (S.lang === 'en' ? '₩' + Math.round(v).toLocaleString('en-US') : Math.round(v).toLocaleString('ko-KR') + '원'),
    signPct: (r, d = 1) => (r >= 0 ? '+' : '') + (r * 100).toFixed(d) + '%',
    signPp: (r, d = 1) => (r >= 0 ? '+' : '') + (r * 100).toFixed(d) + L('%p', 'pp'),
    n: (v, ko, en) => (S.lang === 'en' ? `${F.int(v)} ${en}` : `${F.int(v)}${ko}`) // 단위 붙은 정수
  };
  const dateObj = (d) => new Date(d + 'T00:00:00Z');
  const dlabel = (d) => {
    const t = dateObj(d);
    return S.lang === 'en' ? `${WD_EN[t.getUTCDay()]}, ${MON_EN[t.getUTCMonth()]} ${t.getUTCDate()}` : `${t.getUTCMonth() + 1}월 ${t.getUTCDate()}일(${WD_KO[t.getUTCDay()]})`;
  };
  const dshort = (d) => { const t = dateObj(d); return `${t.getUTCMonth() + 1}/${t.getUTCDate()}`; };
  const hourL = (k) => L(k + '시', k + ':00');
  const monthL = (m) => L(m + '월', MON_EN[m - 1]);
  const chg = (a, b) => (b ? (a - b) / b : 0);
  const chgAbs = (a, b) => (b ? (a - b) / Math.abs(b) : 0); // 음수 기준값(적자)에도 방향이 맞는 변화율
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const mean = (arr) => sum(arr) / (arr.length || 1);

  // ---- 상태 ------------------------------------------------------------------
  const ci = () => Math.max(0, S.cmp === 'prev' ? S.i - 1 : S.i - 7);
  const cmpLabel = () => (S.cmp === 'prev' ? L('전일', 'prev. day') : L('전주 같은 요일', 'same day last week'));
  const vsCmp = () => L(`${cmpLabel()} 대비`, `vs ${cmpLabel()}`);
  const rangeStart = () => Math.max(0, S.i - S.range + 1);
  const lastNDays = () => L(`최근 ${S.range}일`, `Last ${S.range} days`);
  function slice(fn) { const out = []; for (let k = rangeStart(); k <= S.i; k++) out.push(fn(D.days[k], k)); return out; }
  const labels = () => slice((d) => d.date);

  // ---- 지표 정의 / 이상 탐지 ---------------------------------------------------------
  let METRICS = [], M = {};
  function buildMetrics() {
    METRICS = [
      { key: 'net', label: L('순매출', 'Net revenue'), get: (d) => d.net, fmt: F.krw, goodUp: true },
      { key: 'gross', label: L('총매출', 'Gross revenue'), get: (d) => d.gross, fmt: F.krw, goodUp: true },
      { key: 'payingUsers', label: L('결제 유저 수', 'Paying users'), get: (d) => d.payingUsers, fmt: F.int, goodUp: true },
      { key: 'arppu', label: 'ARPPU', get: (d) => d.arppu, fmt: F.won, goodUp: true },
      { key: 'dau', label: 'DAU', get: (d) => d.dau, fmt: F.int, goodUp: true },
      { key: 'conv', label: L('결제 전환율', 'Payment conversion'), get: (d) => d.conv, fmt: (v) => F.pct(v, 2), goodUp: true, pp: true },
      { key: 'newUsers', label: L('신규 가입자', 'New sign-ups'), get: (d) => d.newUsers, fmt: F.int, goodUp: true },
      { key: 'payDone', label: L('결제 완료율', 'Checkout completion'), get: (d) => d.orders / d.checkouts, fmt: (v) => F.pct(v, 1), goodUp: true, pp: true },
      { key: 'refundRate', label: L('환불률', 'Refund rate'), get: (d) => d.refundRate, fmt: (v) => F.pct(v, 2), goodUp: false, pp: true },
      { key: 'neg', label: L('SNS 부정 비율', 'Negative social share'), get: (d) => d.social.sentiment.neg, fmt: (v) => F.pct(v, 1), goodUp: false, pp: true },
      { key: 'vocPay', label: L('결제 문의 건수', 'Payment inquiries'), get: (d) => d.social.voc.pay, fmt: F.int, goodUp: false },
      { key: 'infraCost', label: L('인프라 비용', 'Infra cost'), get: (d) => d.infra.total, fmt: F.krw, goodUp: false },
      { key: 'costRatio', label: L('매출 대비 인프라 비용', 'Infra cost / revenue'), get: (d) => d.infra.total / d.net, fmt: (v) => F.pct(v, 2), goodUp: false, pp: true },
      { key: 'p95', label: L('p95 응답시간', 'p95 latency'), get: (d) => d.infra.p95, fmt: (v) => F.int(v) + 'ms', goodUp: false },
      { key: 'err', label: L('5xx 에러율', '5xx error rate'), get: (d) => d.infra.err / 100, fmt: (v) => F.pct(v, 2), goodUp: false, pp: true }
    ];
    M = Object.fromEntries(METRICS.map((m) => [m.key, m]));
  }
  function stats(m, i) {
    const vals = [];
    for (let k = Math.max(0, i - 14); k < i; k++) vals.push(m.get(D.days[k]));
    const mu = mean(vals);
    const sd = Math.sqrt(mean(vals.map((v) => (v - mu) * (v - mu))));
    const v = m.get(D.days[i]);
    return { v, mu, z: vals.length >= 5 && sd ? (v - mu) / sd : 0 };
  }
  function statusOf(m, z) {
    const az = Math.abs(z);
    if (az < 2) return 'normal';
    const bad = (z > 0 && !m.goodUp) || (z < 0 && m.goodUp);
    if (!bad) return 'good';
    return az >= 3 ? 'critical' : 'warning';
  }
  function anomalies(i) {
    return METRICS.map((m) => { const s = stats(m, i); return { m, ...s, status: statusOf(m, s.z) }; })
      .filter((a) => a.status !== 'normal')
      .sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
  }

  // 매출 = DAU × 결제 전환율 × ARPPU 로그 분해
  function decompose(a, b) {
    const dR = a.net - b.net, Lg = Math.log(a.net / b.net);
    return [
      { label: 'DAU', x1: a.dau, x0: b.dau, fmt: F.int },
      { label: L('결제 전환율', 'Conversion'), x1: a.conv, x0: b.conv, fmt: (v) => F.pct(v, 2) },
      { label: 'ARPPU', x1: a.arppu, x0: b.arppu, fmt: F.won }
    ].map((p) => ({ ...p, value: Lg ? (dR * Math.log(p.x1 / p.x0)) / Lg : 0, r: chg(p.x1, p.x0) }));
  }

  // ---- DOM 도우미 -------------------------------------------------------------
  function h(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function grid(parent) { const g = h('div', 'grid'); parent.appendChild(g); return g; }
  function sectionTitle(parent, title, desc) {
    const w = h('div', 'sec-head');
    w.appendChild(h('h2', null, title));
    if (desc) w.appendChild(h('p', null, desc));
    parent.appendChild(w);
  }
  function makeTable(headers, rows) {
    const wrap = h('div', 'tbl-wrap');
    const t = h('table');
    const thead = h('thead'), tr = h('tr');
    headers.forEach((x) => tr.appendChild(h('th', null, x)));
    thead.appendChild(tr);
    const tb = h('tbody');
    rows.forEach((r) => {
      const row = h('tr');
      r.forEach((c) => {
        const td = h('td');
        if (c instanceof Node) td.appendChild(c); else td.textContent = c;
        row.appendChild(td);
      });
      tb.appendChild(row);
    });
    t.append(thead, tb);
    wrap.appendChild(t);
    return wrap;
  }
  function card(parent, o) {
    const c = h('section', 'card span-' + (o.span || 6));
    const head = h('header', 'card-h');
    const tw = h('div');
    tw.appendChild(h('h3', null, o.title));
    if (o.sub) tw.appendChild(h('p', 'sub', o.sub));
    head.appendChild(tw);
    c.appendChild(head);
    const body = h('div', 'card-b');
    c.appendChild(body);
    const tbl = h('div', 'card-t');
    tbl.hidden = true;
    c.appendChild(tbl);
    parent.appendChild(c);
    return {
      el: c, body,
      table(headers, rows) {
        const btn = h('button', 'ghost', L('표 보기', 'Show table'));
        btn.type = 'button';
        btn.addEventListener('click', () => {
          const show = tbl.hidden;
          tbl.hidden = !show; body.hidden = show;
          btn.textContent = show ? L('차트 보기', 'Show chart') : L('표 보기', 'Show table');
        });
        head.appendChild(btn);
        tbl.appendChild(makeTable(headers, rows));
      }
    };
  }
  function delta(r, goodUp, pp, suffix) {
    const up = r >= 0;
    const s = h('span', 'delta ' + (Math.abs(r) < 0.0005 ? 'flat' : up === goodUp ? 'good' : 'bad'));
    s.textContent = (up ? '▲ ' : '▼ ') + Math.abs(r * 100).toFixed(1) + (pp ? L('%p', 'pp') : '%') + (suffix ? ' ' + suffix : '');
    return s;
  }
  function statusChip(level, text) {
    const st = STATUS()[level];
    const s = h('span', 'status ' + level);
    s.appendChild(h('b', null, st.icon));
    s.appendChild(document.createTextNode(text || st.label));
    return s;
  }
  function legendRow(items) {
    const lg = h('div', 'legend');
    items.forEach(([c, n]) => { const sp = h('span', 'lg-item'); const k = h('i', 'lg-box'); k.style.background = V.css(c); sp.append(k, h('span', null, n)); lg.appendChild(sp); });
    return lg;
  }
  function kvList(pairs) {
    const dl = h('dl', 'kv');
    pairs.forEach(([k, v]) => { dl.appendChild(h('dt', null, k)); dl.appendChild(h('dd', null, v)); });
    return dl;
  }
  function eventsBetween(a, b) { return D.events.filter((e) => e.date >= D.dates[a] && e.date <= D.dates[b]); }
  function infraEventsBetween(a, b) { return D.infraEvents.filter((e) => e.date >= D.dates[a] && e.date <= D.dates[b]); }

  // ---- 손익 도우미 ----------------------------------------------------------------
  const IDX = Object.fromEntries(D.dates.map((x, k) => [x, k]));
  function monthRange(i) {
    const m = D.dates[i].slice(0, 7);
    let s0 = i;
    while (s0 > 0 && D.dates[s0 - 1].slice(0, 7) === m) s0--;
    return [s0, i];
  }
  function mtdPnl(i) {
    const [a, b] = monthRange(i);
    const days = D.days.slice(a, b + 1);
    const rev = sum(days.map((x) => x.pnl.revenue));
    const cost = sum(days.map((x) => x.pnl.totalCost));
    const items = {};
    D.pnlItems.forEach((it) => (items[it.key] = sum(days.map((x) => x.pnl.items[it.key]))));
    return { rev, cost, op: rev - cost, margin: (rev - cost) / rev, items, n: days.length };
  }
  // 전월 같은 기간 (전월 1일부터 같은 날짜까지). 전월 데이터가 1일부터 없으면 null
  function prevMonthSame(i) {
    const d = D.dates[i];
    const y = +d.slice(0, 4), m = +d.slice(5, 7), dd = +d.slice(8, 10);
    const pm = m === 1 ? 12 : m - 1, py = m === 1 ? y - 1 : y;
    const first = `${py}-${String(pm).padStart(2, '0')}-01`;
    if (IDX[first] == null) return null;
    const pdim = new Date(Date.UTC(py, pm, 0)).getUTCDate();
    const last = `${py}-${String(pm).padStart(2, '0')}-${String(Math.min(dd, pdim)).padStart(2, '0')}`;
    return mtdPnl(IDX[last]);
  }
  // 이번 달 인프라 비용 누적·예상·예산
  function infraForecast() {
    const d = D.days[S.i];
    const month = +d.date.slice(5, 7);
    const md = D.days.filter((x) => +x.date.slice(5, 7) === month && x.date <= d.date);
    const mtd = sum(md.map((x) => x.infra.total));
    const dim = new Date(Date.UTC(2026, month, 0)).getUTCDate();
    const recent = mean(D.days.slice(Math.max(0, S.i - 6), S.i + 1).map((x) => x.infra.total));
    const left = dim - +d.date.slice(8, 10);
    return { mtd, proj: mtd + recent * left, budget: D.infraBudget[month], dim, month, md };
  }

  // ---- 요약 문장 / 액션 -----------------------------------------------------------
  function summaryLines() {
    const d = D.days[S.i], b = D.days[ci()], w = D.days[Math.max(0, S.i - 7)];
    const out = [];
    const r1 = F.signPct(chg(d.net, b.net)), rw = F.signPct(chg(d.net, w.net));
    const withWeek = S.cmp === 'prev' && S.i >= 7;
    out.push(L(
      `${dlabel(d.date)} 순매출은 ${F.krw(d.net)}으로 ${cmpLabel()} 대비 ${r1}${withWeek ? `, 전주 같은 요일 대비 ${rw}` : ''}입니다.`,
      `Net revenue on ${dlabel(d.date)} was ${F.krw(d.net)}, ${r1} vs ${cmpLabel()}${withWeek ? ` and ${rw} vs the same day last week` : ''}.`
    ));
    const pl = d.pnl, mt = mtdPnl(S.i);
    const topCost = D.pnlItems.map((it) => ({ it, diff: pl.items[it.key] - b.pnl.items[it.key] })).sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff))[0];
    const dm = F.signPp(pl.margin - b.pnl.margin), tc = `${topCost.diff >= 0 ? '+' : ''}${F.krw(topCost.diff)}`;
    out.push(L(
      `총비용 ${F.krw(pl.totalCost)}을 쓰고 ${pl.op >= 0 ? `영업이익 ${F.krw(pl.op)}을 남겼습니다` : `영업손실 ${F.krw(-pl.op)}이 났습니다`} (영업이익률 ${F.pct(pl.margin, 1)}, ${cmpLabel()} 대비 ${dm}). 비용 변화가 가장 큰 항목은 ${topCost.it.label}(${tc})이며, 이번 달 누적 영업이익률은 ${F.pct(mt.margin, 1)}입니다.`,
      `We spent ${F.krw(pl.totalCost)} in total and ${pl.op >= 0 ? `earned an operating profit of ${F.krw(pl.op)}` : `made an operating loss of ${F.krw(-pl.op)}`} (operating margin ${F.pct(pl.margin, 1)}, ${dm} vs ${cmpLabel()}). The cost line that moved most was ${T(topCost.it.label)} (${tc}); month-to-date operating margin is ${F.pct(mt.margin, 1)}.`
    ));
    const dec = decompose(d, b);
    const top = dec.slice().sort((x, y) => Math.abs(y.value) - Math.abs(x.value))[0];
    out.push(L(
      `매출 변동 ${F.krw(d.net - b.net)} 중 가장 큰 요인은 ${top.label}(${F.signPct(top.r)})이며, 이 요인만으로 ${F.krw(top.value)}의 영향이 있었습니다.`,
      `Of the ${F.krw(d.net - b.net)} revenue change, the biggest driver was ${top.label} (${F.signPct(top.r)}), worth ${F.krw(top.value)} on its own.`
    ));
    const pr = d.products.slice().sort((x, y) => y.revenue - x.revenue);
    const mv = d.products.map((p, k) => ({ p, r: chg(p.revenue, b.products[k].revenue) })).filter((x) => b.products.find((q) => q.id === x.p.id).revenue > 0).sort((x, y) => y.r - x.r)[0];
    out.push(L(
      `상품 매출 1위는 ${pname(pr[0].id)}(${F.krw(pr[0].revenue)})이고, ${cmpLabel()} 대비 ${mv.r >= 0 ? '가장 많이 늘어난' : '감소 폭이 가장 작은'} 상품은 ${pname(mv.p.id)}(${F.signPct(mv.r)})입니다.`,
      `The top-selling product was ${pname(pr[0].id)} (${F.krw(pr[0].revenue)}); the product that ${mv.r >= 0 ? 'grew most' : 'fell least'} vs ${cmpLabel()} was ${pname(mv.p.id)} (${F.signPct(mv.r)}).`
    ));
    const an = anomalies(S.i).filter((a) => a.status !== 'good');
    const anTxt = an.slice(0, 3).map((a) => `${a.m.label} ${a.m.fmt(a.v)}`).join(', ');
    out.push(an.length
      ? L(`평소 범위(최근 14일)를 벗어난 위험 신호: ${anTxt}.`, `Warning signs outside the usual range (last 14 days): ${anTxt}.`)
      : L('최근 14일 기준으로 평소 범위를 벗어난 위험 신호는 없습니다.', 'No warning signs outside the usual 14-day range.'));
    const ev = eventsBetween(S.i, S.i);
    out.push(ev.length
      ? L(`당일 외부 요인: ${ev.map((e) => e.title).join(', ')}.`, `External factors that day: ${ev.map((e) => T(e.title)).join(', ')}.`)
      : L('당일 주요 외부 이벤트는 없습니다.', 'No major external events that day.'));
    const inf = d.infra, bi = b.infra;
    out.push(L(
      `인프라 비용은 ${F.krw(inf.total)}(${cmpLabel()} 대비 ${F.signPct(chg(inf.total, bi.total))})로 순매출의 ${F.pct(inf.total / d.net, 2)}이며, 가용성 ${inf.avail.toFixed(2)}%, p95 응답시간 ${F.int(inf.p95)}ms입니다.`,
      `Infra cost was ${F.krw(inf.total)} (${F.signPct(chg(inf.total, bi.total))} vs ${cmpLabel()}), ${F.pct(inf.total / d.net, 2)} of net revenue; availability ${inf.avail.toFixed(2)}%, p95 latency ${F.int(inf.p95)}ms.`
    ));
    return out;
  }

  function actions() {
    const d = D.days[S.i], b0 = D.days[ci()];
    const out = [];
    const pay = stats(M.payDone, S.i), voc = stats(M.vocPay, S.i);
    if (pay.z <= -2 || voc.z >= 2) out.push({ level: 'critical', area: 'pay', text: L(
      `결제 완료율 ${F.pct(pay.v)} (평소 ${F.pct(pay.mu)}), 결제 문의 ${F.int(voc.v)}건. 결제대행사 장애 원인을 확인하고, 결제에 실패한 유저에게 재결제 안내를 보내세요.`,
      `Checkout completion ${F.pct(pay.v)} (usually ${F.pct(pay.mu)}), ${F.int(voc.v)} payment inquiries. Find the payment gateway issue and send retry instructions to users whose payment failed.`) });
    const neg = d.social.sentiment.neg;
    if (neg > 0.22) out.push({ level: 'serious', area: 'sentiment', text: L(
      `SNS 부정 비율 ${F.pct(neg)}. 공지·사과문 게시 여부를 검토하고 커뮤니티 대응을 강화하세요.`,
      `Negative social share is ${F.pct(neg)}. Consider posting a notice or apology and step up community responses.`) });
    eventsBetween(Math.max(0, S.i - 3), S.i).filter((e) => e.type === 'market' && e.impact === 'neg').forEach((e) => out.push({ level: 'warning', area: 'comp', text: L(
      `${e.title} (${dshort(e.date)}). 가격 비교 이탈을 막기 위한 타깃 쿠폰과 재방문 푸시를 검토하세요.`,
      `${T(e.title)} (${dshort(e.date)}). Consider targeted coupons and win-back pushes to stop price-comparison churn.`) }));
    const fashion = (k) => sum(D.days[k].products.filter((p) => PROD[p.id].cat === '패션').map((p) => p.revenue)) / D.days[k].gross;
    if (S.i >= 7 && fashion(S.i) - fashion(S.i - 7) > 0.02) out.push({ level: 'good', area: 'product', text: L(
      `패션 카테고리 비중이 1주 전보다 ${F.signPp(fashion(S.i) - fashion(S.i - 7))} 늘었습니다. 방한 상품 재고와 메인 노출을 늘리세요.`,
      `Fashion's revenue share is up ${F.signPp(fashion(S.i) - fashion(S.i - 7))} vs a week ago. Increase winter stock and home-page placement.`) });
    if (stats(M.refundRate, S.i).z >= 2) out.push({ level: 'warning', area: 'refund', text: L(
      `환불률 ${F.pct(d.refundRate, 2)}로 평소보다 높습니다. 환불률 상위 상품의 사유를 확인하세요.`,
      `Refund rate is ${F.pct(d.refundRate, 2)}, higher than usual. Check refund reasons for the top products.`) });
    eventsBetween(Math.max(0, S.i - 7), S.i).filter((e) => e.type === 'policy').forEach((e) => out.push({ level: 'warning', area: 'reg', text: L(
      `${e.title}. 광고 동의 절차와 개인정보 처리 흐름을 점검하세요.`,
      `${T(e.title)}. Review ad-consent flows and personal data handling.`) }));
    const pl = d.pnl;
    if (pl.op < 0) out.push({ level: 'critical', area: 'pnl', text: L(
      `영업손실 ${F.krw(-pl.op)} (영업이익률 ${F.pct(pl.margin, 1)}). 매출 감소 원인과 줄일 수 있는 변동비를 먼저 확인하세요.`,
      `Operating loss of ${F.krw(-pl.op)} (margin ${F.pct(pl.margin, 1)}). Check first why revenue fell and which variable costs can be cut.`) });
    else if (pl.margin - b0.pnl.margin <= -0.05) out.push({ level: 'serious', area: 'pnl', text: L(
      `영업이익률이 ${cmpLabel()} 대비 ${F.signPp(pl.margin - b0.pnl.margin)} 떨어졌습니다. 매출은 ${F.signPct(chg(pl.revenue, b0.pnl.revenue))}, 총비용은 ${F.signPct(chg(pl.totalCost, b0.pnl.totalCost))} 변했습니다.`,
      `Operating margin fell ${F.signPp(pl.margin - b0.pnl.margin)} vs ${cmpLabel()}. Revenue changed ${F.signPct(chg(pl.revenue, b0.pnl.revenue))} and total cost ${F.signPct(chg(pl.totalCost, b0.pnl.totalCost))}.`) });
    const inf = d.infra;
    if (inf.avail < 99.9 || stats(M.err, S.i).z >= 2) out.push({ level: inf.avail < 99.9 ? 'critical' : 'serious', area: 'infra', text: L(
      `가용성 ${inf.avail.toFixed(2)}%, 5xx 에러율 ${inf.err.toFixed(2)}%. 장애 원인과 재발 방지 조치를 정리하고 에러 예산 소진을 확인하세요.`,
      `Availability ${inf.avail.toFixed(2)}%, 5xx error rate ${inf.err.toFixed(2)}%. Write up the root cause and prevention steps, and check error budget burn.`) });
    const ic = stats(M.infraCost, S.i);
    if (ic.z >= 2) out.push({ level: 'warning', area: 'cost', text: L(
      `인프라 비용 ${F.krw(ic.v)}로 평소(${F.krw(ic.mu)})보다 높습니다. 인프라·비용 탭에서 늘어난 항목을 확인하세요.`,
      `Infra cost is ${F.krw(ic.v)}, above the usual ${F.krw(ic.mu)}. Check which lines grew in the Infra & cost tab.`) });
    if (inf.testCluster) out.push({ level: 'warning', area: 'cost', text: L(
      `사용하지 않는 부하 테스트 서버가 켜져 있습니다. 종료하면 하루 약 ${F.krw(inf.testCluster * 24 * 520)}을 아낄 수 있습니다.`,
      `Unused load-test servers are still running. Shutting them down saves about ${F.krw(inf.testCluster * 24 * 520)} a day.`) });
    const fc = infraForecast();
    if (fc.proj > fc.budget) out.push({ level: 'warning', area: 'budget', text: L(
      `이번 달 인프라 비용이 예산 ${F.krw(fc.budget)}을 ${F.krw(fc.proj - fc.budget)} 넘을 것으로 예상됩니다. 절감 항목을 검토하세요.`,
      `This month's infra cost is projected to exceed the ${F.krw(fc.budget)} budget by ${F.krw(fc.proj - fc.budget)}. Review the savings list.`) });
    if (out.length < 2) out.push({ level: 'good', area: 'mkt', text: L('최근 7일 ROAS가 높은 채널로 예산을 재배분할지 검토하세요.', 'Consider shifting budget to channels with the best 7-day ROAS.') });
    if (out.length < 2) out.push({ level: 'good', area: 'ops', text: L('다음 주 프로모션 일정과 경쟁사 캘린더를 점검하세요.', "Review next week's promotion schedule and competitor calendar.") });
    const rank = { critical: 0, serious: 1, warning: 2, good: 3 };
    const prio = { pnl: 0, pay: 1, infra: 2 };
    return out.map((a, k) => ({ ...a, k })).sort((a, b) => rank[a.level] - rank[b.level] || (prio[a.area] ?? 9) - (prio[b.area] ?? 9) || a.k - b.k).slice(0, 7);
  }

  // ---- 공통 위젯 -----------------------------------------------------------------
  function kpiRow(g, kpis) {
    const d = D.days[S.i], b = D.days[ci()];
    const kg = h('div', 'kpis span-12');
    g.appendChild(kg);
    const sparks = [];
    kpis.forEach((m) => {
      const t = h('div', 'kpi');
      t.appendChild(h('div', 'kpi-label', m.label));
      t.appendChild(h('div', 'kpi-value', m.fmt(m.get(d))));
      if (m.base) {
        const bb = m.base(S.i);
        if (bb == null) t.appendChild(h('span', 'delta flat', L('전월 비교 데이터 없음', 'No prior-month data')));
        else t.appendChild(delta(m.pp ? m.get(d) - bb.value : chgAbs(m.get(d), bb.value), m.goodUp, m.pp, 'vs ' + bb.label));
      } else {
        const r = m.pp ? m.get(d) - m.get(b) : chgAbs(m.get(d), m.get(b));
        t.appendChild(delta(r, m.goodUp, m.pp, 'vs ' + cmpLabel()));
      }
      const sp = h('div', 'kpi-spark');
      t.appendChild(sp);
      kg.appendChild(t);
      const vals = [];
      for (let k = Math.max(0, S.i - 13); k <= S.i; k++) vals.push(m.get(D.days[k]));
      sparks.push([sp, vals]);
    });
    sparks.forEach(([sp, vals]) => V.spark(sp, vals));
  }

  function eventList(evs, withEffect) {
    const ul = h('ul', 'events');
    const TL = TYPE_LABEL(), IM = IMPACT();
    evs.forEach((e) => {
      const li = h('li');
      const top = h('div', 'ev-top');
      top.appendChild(h('span', 'ev-date', dlabel(e.date)));
      top.appendChild(h('span', 'chip t-' + e.type, TL[e.type]));
      const imp = h('span', 'impact ' + e.impact);
      imp.appendChild(h('b', null, IM[e.impact].icon));
      imp.appendChild(document.createTextNode(IM[e.impact].label));
      top.appendChild(imp);
      if (withEffect) {
        const k = D.dates.indexOf(e.date);
        if (k >= 7) {
          const isInfra = typeof withEffect === 'function';
          const get = isInfra ? withEffect : (x) => x.net;
          const base = mean(D.days.slice(k - 7, k).map(get));
          const r = F.signPct(chg(get(D.days[k]), base));
          top.appendChild(h('span', 'ev-effect', isInfra
            ? L(`당일 인프라 비용 7일 평균 대비 ${r}`, `Infra cost that day ${r} vs 7-day avg`)
            : L(`당일 순매출 7일 평균 대비 ${r}`, `Net revenue that day ${r} vs 7-day avg`)));
        }
      }
      li.appendChild(top);
      li.appendChild(h('div', 'ev-title', T(e.title)));
      li.appendChild(h('div', 'ev-desc', T(e.desc)));
      ul.appendChild(li);
    });
    return ul;
  }

  // ======================================================================
  // 요약
  // ======================================================================
  function renderSummary(root) {
    const d = D.days[S.i], b = D.days[ci()];
    sectionTitle(root, L('요약', 'Summary'), L(`${dlabel(d.date)} 벌어들인 돈과 쓴 돈, 핵심 숫자와 변화 원인, 오늘 할 일`, `${dlabel(d.date)}: money in and out, key numbers, what changed and why, and today's actions`));
    const g = grid(root);

    // 손익 KPI
    const head = h('div', 'span-12 pl-head');
    head.appendChild(h('h3', null, L('손익 요약', 'Profit & loss')));
    head.appendChild(h('span', 'sub', L(
      '영업이익 = 순매출 − (상품 원가 + 물류 + 수수료 + 마케팅 + 인프라 + 인건비 + 고정비) · 원가·인건비·고정비는 가정값',
      'Operating profit = net revenue − (COGS + logistics + fees + marketing + infra + payroll + fixed costs) · COGS, payroll and fixed costs are assumptions')));
    g.appendChild(head);
    const mtdOf = (x) => mtdPnl(IDX[x.date]);
    const pmLabel = L('전월 같은 기간', 'last month');
    kpiRow(g, [
      { label: L('벌어들인 돈 (순매출)', 'Money in (net revenue)'), get: (x) => x.pnl.revenue, fmt: F.krw, goodUp: true },
      { label: L('사용한 돈 (총비용)', 'Money out (total cost)'), get: (x) => x.pnl.totalCost, fmt: F.krw, goodUp: false },
      { label: L('영업이익', 'Operating profit'), get: (x) => x.pnl.op, fmt: F.krw, goodUp: true },
      { label: L('영업이익률', 'Operating margin'), get: (x) => x.pnl.margin, fmt: (v) => F.pct(v, 1), goodUp: true, pp: true },
      { label: L('이번 달 누적 영업이익', 'Month-to-date profit'), get: (x) => mtdOf(x).op, fmt: F.krw, goodUp: true, base: (i) => { const p = prevMonthSame(i); return p ? { value: p.op, label: pmLabel } : null; } },
      { label: L('이번 달 누적 영업이익률', 'Month-to-date margin'), get: (x) => mtdOf(x).margin, fmt: (v) => F.pct(v, 1), goodUp: true, pp: true, base: (i) => { const p = prevMonthSame(i); return p ? { value: p.margin, label: pmLabel } : null; } }
    ]);

    const c1 = card(g, { title: L('한눈에 보는 어제', 'Yesterday at a glance'), sub: L(`비교 기준: ${cmpLabel()}`, `Compared with: ${cmpLabel()}`), span: 7 });
    const ul = h('ul', 'summary');
    summaryLines().forEach((t) => ul.appendChild(h('li', null, t)));
    c1.body.appendChild(ul);

    const c2 = card(g, { title: L('오늘 할 일', "Today's actions"), sub: L('지표와 외부 요인에서 자동으로 뽑은 액션', 'Generated automatically from metrics and external factors'), span: 5 });
    const al = h('ul', 'actions');
    const AR = AREA();
    actions().forEach((a) => {
      const li = h('li');
      li.appendChild(statusChip(a.level, AR[a.area]));
      li.appendChild(h('span', null, a.text));
      al.appendChild(li);
    });
    c2.body.appendChild(al);

    // 손익 구조 (워터폴)
    const pl = d.pnl;
    const c3 = card(g, { title: L('손익 구조', 'Profit bridge'), sub: L(`${dlabel(d.date)} · 순매출에서 비용을 차례로 빼면 영업이익`, `${dlabel(d.date)} · net revenue minus each cost leaves operating profit`), span: 7 });
    c3.body.appendChild(legendRow([['--div-pos', L('매출·이익', 'Revenue / profit')], ['--div-neg', L('비용 (차감)', 'Cost (deducted)')]]));
    const wfBox = h('div');
    c3.body.appendChild(wfBox);
    const wfItems = [{ label: L('순매출', 'Net revenue'), value: pl.revenue, kind: 'total' }]
      .concat(D.pnlItems.map((it) => ({ label: T(it.label), value: pl.items[it.key], kind: 'cost', extra: [{ label: L('매출 대비', 'Of revenue'), value: F.pct(pl.items[it.key] / pl.revenue, 1) }, { label: cmpLabel(), value: F.krw(b.pnl.items[it.key]) }] })))
      .concat([{ label: L('영업이익', 'Operating profit'), value: pl.op, kind: 'total', extra: [{ label: L('영업이익률', 'Margin'), value: F.pct(pl.margin, 1) }] }]);
    V.waterfall(wfBox, {
      items: wfItems,
      format: (s2) => (s2.kind === 'cost' ? '−' : '') + F.krw(s2.value),
      labelFormat: (s2) => `${s2.kind === 'cost' ? '−' : ''}${F.krw(s2.value)} (${F.pct(s2.value / pl.revenue, 1)})`,
      labelWidth: S.lang === 'en' ? 140 : 112, valueWidth: 150
    });

    // 손익표
    const mt = mtdPnl(S.i);
    const c4 = card(g, { title: L('손익표', 'P&L statement'), sub: L(`기준일 · ${cmpLabel()} · 이번 달 누적(${mt.n}일)`, `Report date · ${cmpLabel()} · month to date (${mt.n} days)`), span: 5 });
    const rows = [[L('순매출', 'Net revenue'), F.krw(pl.revenue), '100%', F.signPct(chg(pl.revenue, b.pnl.revenue)), F.krw(mt.rev), '100%']];
    D.pnlItems.forEach((it) => {
      const v = pl.items[it.key], v0 = b.pnl.items[it.key];
      rows.push([T(it.label), F.krw(v), F.pct(v / pl.revenue, 1), F.signPct(chg(v, v0)), F.krw(mt.items[it.key]), F.pct(mt.items[it.key] / mt.rev, 1)]);
    });
    rows.push([L('총비용', 'Total cost'), F.krw(pl.totalCost), F.pct(pl.totalCost / pl.revenue, 1), F.signPct(chg(pl.totalCost, b.pnl.totalCost)), F.krw(mt.cost), F.pct(mt.cost / mt.rev, 1)]);
    rows.push([L('영업이익', 'Operating profit'), F.krw(pl.op), F.pct(pl.margin, 1), F.signPct(chgAbs(pl.op, b.pnl.op)), F.krw(mt.op), F.pct(mt.margin, 1)]);
    const tw = makeTable([L('항목', 'Line'), L('기준일', 'Day'), L('매출 대비', '% of rev.'), vsCmp(), L('월 누적', 'MTD'), L('누적 비율', 'MTD %')], rows);
    const trs = tw.querySelectorAll('tbody tr');
    trs[0].className = 'head-row';
    trs[trs.length - 2].className = 'total';
    trs[trs.length - 1].className = 'total strong';
    c4.body.appendChild(tw);
    const vf = sum(D.pnlItems.filter((it) => it.kind === '변동비').map((it) => pl.items[it.key]));
    const fx = pl.items.personnel + pl.items.fixed;
    const be = fx / (1 - (vf + pl.items.marketing + pl.items.infra) / pl.revenue);
    c4.body.appendChild(h('p', 'note', L(
      `고정비(인건비·임대 등) ${F.krw(fx)}를 감당하려면 오늘 비용 구조 기준으로 하루 순매출 ${F.krw(be)} 이상이 필요합니다 (손익분기점).`,
      `To cover ${F.krw(fx)} of fixed costs (payroll, rent, etc.), today's cost structure needs at least ${F.krw(be)} of daily net revenue (break-even).`)));

    // 추이
    const lb = labels();
    const c5 = card(g, { title: L('매출 · 비용 · 영업이익 추이', 'Revenue, cost and profit'), sub: lastNDays(), span: 8 });
    V.line(c5.body, { labels: lb, series: [{ name: L('순매출', 'Net revenue'), color: '--s1', values: slice((x) => x.pnl.revenue) }, { name: L('총비용', 'Total cost'), color: '--s2', values: slice((x) => x.pnl.totalCost) }, { name: L('영업이익', 'Operating profit'), color: '--s3', values: slice((x) => x.pnl.op) }], yFormat: F.krwAx, valueFormat: F.krw, xFormat: dshort, tipTitle: dlabel, markIndex: lb.length - 1, height: 240 });
    c5.table([L('날짜', 'Date'), L('순매출', 'Net revenue'), L('총비용', 'Total cost'), L('영업이익', 'Op. profit'), L('영업이익률', 'Margin')], slice((x) => [x.date, F.krw(x.pnl.revenue), F.krw(x.pnl.totalCost), F.krw(x.pnl.op), F.pct(x.pnl.margin, 1)]).reverse());
    const c6 = card(g, { title: L('영업이익률 추이', 'Operating margin'), sub: L(`기준일 ${F.pct(pl.margin, 1)} · 이번 달 누적 ${F.pct(mt.margin, 1)}`, `Day ${F.pct(pl.margin, 1)} · MTD ${F.pct(mt.margin, 1)}`), span: 4 });
    V.line(c6.body, { labels: lb, series: [{ name: L('영업이익률', 'Operating margin'), color: '--s1', values: slice((x) => x.pnl.margin) }], yFormat: (v) => F.pct(v, 0), valueFormat: (v) => F.pct(v, 1), xFormat: dshort, tipTitle: dlabel, markIndex: lb.length - 1, height: 240, yWidth: 44 });

    // 서비스 지표
    const head2 = h('div', 'span-12 pl-head');
    head2.appendChild(h('h3', null, L('서비스 핵심 지표', 'Key service metrics')));
    g.appendChild(head2);
    kpiRow(g, ['gross', 'payingUsers', 'arppu', 'dau', 'conv', 'newUsers'].map((k) => M[k]));

    const c7 = card(g, { title: L('이상 신호', 'Anomalies'), sub: L('최근 14일 평균에서 표준편차 2배 이상 벗어난 지표', 'Metrics more than 2 standard deviations from the 14-day average'), span: 6 });
    const an = anomalies(S.i);
    if (!an.length) c7.body.appendChild(h('p', 'empty', L('평소 범위를 벗어난 지표가 없습니다.', 'No metrics outside the usual range.')));
    else c7.body.appendChild(makeTable([L('지표', 'Metric'), L('상태', 'Status'), L('당일', 'Day'), L('14일 평균', '14-day avg'), L('편차(z)', 'z')], an.map((a) => [a.m.label, statusChip(a.status === 'good' ? 'good' : a.status, a.status === 'good' ? L('좋은 방향', 'Favorable') : null), a.m.fmt(a.v), a.m.fmt(a.mu), (a.z >= 0 ? '+' : '') + a.z.toFixed(1)])));

    const c8 = card(g, { title: L('외부·인프라 이벤트', 'External & infra events'), sub: L('기준일 포함 최근 4일', 'Last 4 days including the report date'), span: 6 });
    const evs = eventsBetween(Math.max(0, S.i - 3), S.i).concat(infraEventsBetween(Math.max(0, S.i - 3), S.i)).sort((a, x) => (a.date < x.date ? 1 : a.date > x.date ? -1 : 0));
    if (!evs.length) c8.body.appendChild(h('p', 'empty', L('최근 4일 동안 등록된 이벤트가 없습니다.', 'No events in the last 4 days.')));
    c8.body.appendChild(eventList(evs, false));
  }

  // ======================================================================
  // 1. 기본 분석
  // ======================================================================
  function renderBasic(root) {
    const d = D.days[S.i], b = D.days[ci()];
    sectionTitle(root, L('1. 기본 분석', '1. Basics'), L('매출, 유저, 상품 지표를 매일 같은 형식으로 확인합니다.', 'Revenue, user and product metrics in the same format every day.'));
    const g = grid(root);
    const lb = labels();
    const mk = lb.length - 1;

    const c1 = card(g, { title: L('순매출과 7일 이동평균', 'Net revenue and 7-day average'), sub: L(`${lastNDays()} · 환불·취소 차감 기준`, `${lastNDays()} · after refunds and cancellations`), span: 8 });
    const ma = slice((x, k) => (k >= 6 ? mean(D.days.slice(k - 6, k + 1).map((y) => y.net)) : null));
    V.line(c1.body, { labels: lb, series: [{ name: L('순매출', 'Net revenue'), color: '--s1', values: slice((x) => x.net) }, { name: L('7일 이동평균', '7-day average'), color: '--muted', values: ma, noDot: true }], yFormat: F.krwAx, valueFormat: F.krw, xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 250 });
    c1.table([L('날짜', 'Date'), L('총매출', 'Gross'), L('환불', 'Refunds'), L('순매출', 'Net'), L('결제 건수', 'Orders'), L('객단가', 'AOV')], slice((x) => [x.date, F.krw(x.gross), F.krw(x.refunds), F.krw(x.net), F.int(x.orders), F.won(x.aov)]).reverse());

    const c2 = card(g, { title: L('월 누적 매출', 'Month-to-date revenue'), sub: L('목표 대비 달성률 (목표는 가상)', 'Progress against target (fictional target)'), span: 4 });
    const month = +d.date.slice(5, 7);
    const mdays = D.days.filter((x) => +x.date.slice(5, 7) === month && x.date <= d.date);
    const mtd = sum(mdays.map((x) => x.net));
    const dim = new Date(Date.UTC(2026, month, 0)).getUTCDate();
    const target = D.targets[month];
    const proj = (mtd / +d.date.slice(8, 10)) * dim;
    const big = h('div', 'hero');
    big.appendChild(h('div', 'hero-value', F.krw(mtd)));
    big.appendChild(h('div', 'hero-sub', L(`목표 ${F.krw(target)} · 달성률 ${F.pct(mtd / target)}`, `Target ${F.krw(target)} · ${F.pct(mtd / target)} achieved`)));
    c2.body.appendChild(big);
    const meter = h('div', 'meter');
    const fill = h('div', 'meter-fill');
    fill.style.width = Math.min(100, (mtd / target) * 100) + '%';
    const pm = h('div', 'meter-proj');
    pm.style.left = Math.min(100, (proj / target) * 100) + '%';
    pm.title = L('월말 예상', 'Month-end projection');
    meter.append(fill, pm);
    c2.body.appendChild(meter);
    const projLine = h('p', 'note');
    projLine.appendChild(document.createTextNode(L(`현재 속도라면 월말 예상 ${F.krw(proj)} (목표 대비 ${F.pct(proj / target)}). `, `At the current pace the month ends at ${F.krw(proj)} (${F.pct(proj / target)} of target). `)));
    projLine.appendChild(proj >= target ? statusChip('good', L('목표 달성 예상', 'On track')) : statusChip('warning', L('목표 미달 예상', 'Below target')));
    c2.body.appendChild(projLine);
    c2.body.appendChild(kvList([[L('총매출', 'Gross revenue'), F.krw(d.gross)], [L('환불·취소', 'Refunds / cancels'), F.krw(d.refunds) + ' (' + F.pct(d.refundRate, 2) + ')'], [L('결제 건수', 'Orders'), F.n(d.orders, '건', 'orders')], [L('객단가(AOV)', 'Avg. order value'), F.won(d.aov)], ['ARPU', F.won(d.net / d.dau)], [L('쿠폰 적용 매출 비중', 'Revenue with coupons'), F.pct(d.couponShare)]]));

    [['DAU', (x) => x.dau], [L('신규 가입자', 'New sign-ups'), (x) => x.newUsers], [L('결제 유저 수', 'Paying users'), (x) => x.payingUsers]].forEach(([name, fn]) => {
      const c = card(g, { title: name, sub: L(`${F.int(fn(d))}명 · ${cmpLabel()} 대비 ${F.signPct(chg(fn(d), fn(b)))}`, `${F.int(fn(d))} users · ${F.signPct(chg(fn(d), fn(b)))} vs ${cmpLabel()}`), span: 4 });
      V.line(c.body, { labels: lb, series: [{ name, color: '--s1', values: slice(fn) }], yFormat: F.intAx, valueFormat: (v) => F.n(v, '명', 'users'), xFormat: dshort, tipTitle: dlabel, markIndex: mk, zero: false, height: 150 });
    });

    const c3 = card(g, { title: L('플랫폼별 매출 비중', 'Revenue by platform'), sub: L(`기준일과 ${cmpLabel()} 비교`, `Report date vs ${cmpLabel()}`), span: 6 });
    const pc = { 웹: '--s1', iOS: '--s2', Android: '--s3' };
    [d, b].forEach((x) => V.segbar(c3.body, { title: dlabel(x.date), parts: Object.keys(x.platform).map((k) => ({ label: T(k), value: x.platform[k], color: pc[k], extra: { label: L('매출', 'Revenue'), value: F.krw(x.net * x.platform[k]) } })) }));
    const c4 = card(g, { title: L('결제 수단별 매출 비중', 'Revenue by payment method'), sub: L(`기준일과 ${cmpLabel()} 비교`, `Report date vs ${cmpLabel()}`), span: 6 });
    const payc = { 신용카드: '--s1', 간편결제: '--s2', 계좌이체: '--s3', 휴대폰결제: '--s4' };
    [d, b].forEach((x) => V.segbar(c4.body, { title: dlabel(x.date), parts: Object.keys(x.payment).map((k) => ({ label: T(k), value: x.payment[k], color: payc[k], ink: INK[payc[k]], extra: { label: L('매출', 'Revenue'), value: F.krw(x.net * x.payment[k]) } })) }));

    const c5 = card(g, { title: L('상품별 매출 순위', 'Revenue by product'), sub: L('기준일 총매출 기준 · 막대 색은 카테고리', 'Gross revenue on the report date · bar color = category'), span: 7 });
    c5.body.appendChild(legendRow(D.categories.map((cn) => [CAT_COLOR[cn], T(cn)])));
    const chartBox = h('div');
    c5.body.appendChild(chartBox);
    const pr = d.products.map((p, k) => ({ p, prev: b.products[k] })).sort((x, y) => y.p.revenue - x.p.revenue);
    const newL = L('신규', 'New');
    V.hbars(chartBox, {
      items: pr.map(({ p, prev }) => ({ label: pname(p.id), value: p.revenue, color: CAT_COLOR[PROD[p.id].cat], extra: [{ label: L('판매 수량', 'Units'), value: F.n(p.qty, '개', 'units') }, { label: vsCmp(), value: prev.revenue ? F.signPct(chg(p.revenue, prev.revenue)) : newL }, { label: L('환불률', 'Refund rate'), value: F.pct(p.refundRate) }] })),
      format: F.krw, labelFormat: (v) => F.krw(v), valueName: L('매출', 'Revenue'), labelWidth: S.lang === 'en' ? 170 : 150, valueWidth: 80
    });
    c5.table([L('순위', '#'), L('상품', 'Product'), L('카테고리', 'Category'), L('매출', 'Revenue'), L('수량', 'Units'), L('평균 판매가', 'Avg. price'), vsCmp(), L('환불률', 'Refund rate')], pr.map(({ p, prev }, k) => [String(k + 1), pname(p.id), T(PROD[p.id].cat), F.krw(p.revenue), F.int(p.qty), F.won(p.qty ? p.revenue / p.qty : 0), prev.revenue ? F.signPct(chg(p.revenue, prev.revenue)) : newL, F.pct(p.refundRate)]));

    const c6 = card(g, { title: L('카테고리 구성과 환불 주의 상품', 'Category mix and refund watchlist'), sub: L('기준일', 'Report date'), span: 5 });
    const catRev = {};
    d.products.forEach((p) => { const c = PROD[p.id].cat; catRev[c] = (catRev[c] || 0) + p.revenue; });
    V.segbar(c6.body, { title: L('카테고리별 매출 비중', 'Revenue share by category'), parts: D.categories.map((c) => ({ label: T(c), value: catRev[c] || 0, color: CAT_COLOR[c], ink: INK[CAT_COLOR[c]], extra: { label: L('매출', 'Revenue'), value: F.krw(catRev[c] || 0) } })) });
    c6.body.appendChild(h('div', 'segbar-title', L('환불률 상위 상품', 'Highest refund rates')));
    const rr = d.products.filter((p) => p.qty > 0).sort((x, y) => y.refundRate - x.refundRate).slice(0, 4);
    c6.body.appendChild(makeTable([L('상품', 'Product'), L('환불률', 'Refund rate'), L('상태', 'Status')], rr.map((p) => [pname(p.id), F.pct(p.refundRate), p.refundRate > 0.06 ? statusChip('serious') : p.refundRate > 0.04 ? statusChip('warning') : statusChip('good')])));
  }

  // ======================================================================
  // 2. 복합 분석
  // ======================================================================
  function renderComposite(root) {
    const d = D.days[S.i], b = D.days[ci()];
    sectionTitle(root, L('2. 복합 분석', '2. Deep dive'), L('여러 축을 교차해 숫자가 움직인 이유를 찾습니다.', 'Cross several dimensions to find out why the numbers moved.'));
    const g = grid(root);
    const lb = labels();
    const mk = lb.length - 1;

    const c1 = card(g, { title: L('매출 변동 요인 분해', 'Revenue change breakdown'), sub: L(`순매출 = DAU × 결제 전환율 × ARPPU · ${cmpLabel()} 대비`, `Net revenue = DAU × conversion × ARPPU · vs ${cmpLabel()}`), span: 5 });
    const dec = decompose(d, b);
    const hd = h('div', 'hero');
    hd.appendChild(h('div', 'hero-value', (d.net - b.net >= 0 ? '+' : '') + F.krw(d.net - b.net)));
    hd.appendChild(h('div', 'hero-sub', `${F.krw(b.net)} → ${F.krw(d.net)} (${F.signPct(chg(d.net, b.net))})`));
    c1.body.appendChild(hd);
    const db = h('div');
    c1.body.appendChild(db);
    V.diverging(db, { items: dec.map((x) => ({ label: x.label, value: x.value, extra: [{ label: L('변화', 'Change'), value: `${x.fmt(x.x0)} → ${x.fmt(x.x1)} (${F.signPct(x.r)})` }] })), format: (v) => (v >= 0 ? '+' : '') + F.krw(v), valueName: L('매출 기여', 'Revenue impact'), labelWidth: S.lang === 'en' ? 100 : 96 });
    c1.table([L('요인', 'Driver'), cmpLabel(), L('기준일', 'Report date'), L('변화율', 'Change'), L('매출 기여', 'Revenue impact')], dec.map((x) => [x.label, x.fmt(x.x0), x.fmt(x.x1), F.signPct(x.r), F.krw(x.value)]));

    const c2 = card(g, { title: L('유저 세그먼트별 매출', 'Revenue by user segment'), sub: L(`${lastNDays()} · 기존/신규/복귀 유저`, `${lastNDays()} · existing / new / returning users`), span: 7 });
    const seg = [[L('기존 유저', 'Existing'), 'existing', '--s1'], [L('신규 유저', 'New'), 'new', '--s2'], [L('복귀 유저', 'Returning'), 'returning', '--s3']];
    V.columns(c2.body, { labels: lb, series: seg.map(([n, k, c]) => ({ name: n, color: c, values: slice((x) => x.segments[k]) })), yFormat: F.krwAx, valueFormat: F.krw, xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 220 });
    const wh = h('div', 'mini-stats');
    [[L('상위 1% 유저 매출 비중', 'Top 1% users share'), d.whale1, b.whale1], [L('상위 10% 유저 매출 비중', 'Top 10% users share'), d.whale10, b.whale10], [L('신규 유저 매출 비중', 'New users share'), d.segments.new / d.net, b.segments.new / b.net]].forEach(([k, v, v0]) => {
      const s = h('div', 'mini');
      s.appendChild(h('span', 'mini-label', k));
      s.appendChild(h('strong', null, F.pct(v)));
      s.appendChild(delta(v - v0, true, true));
      wh.appendChild(s);
    });
    c2.body.appendChild(wh);
    c2.table([L('날짜', 'Date'), L('기존', 'Existing'), L('신규', 'New'), L('복귀', 'Returning'), L('상위 1% 비중', 'Top 1% share')], slice((x) => [x.date, F.krw(x.segments.existing), F.krw(x.segments.new), F.krw(x.segments.returning), F.pct(x.whale1)]).reverse());

    const c3 = card(g, { title: L('주간 가입 코호트 리텐션', 'Weekly sign-up cohort retention'), sub: L('가입 주차별 N주 뒤 재방문율 · 기준일까지 관측된 값만 표시', 'Share of each sign-up week returning N weeks later · observed values only'), span: 7 });
    const cs = D.cohorts.filter((c) => c.startIdx + 14 <= S.i + 1).slice(-8);
    const weeks = [1, 2, 3, 4, 5, 6, 7, 8];
    const cv = cs.map((c) => weeks.map((w) => (c.startIdx + 7 * (w + 1) <= S.i + 1 ? c.retention[w] : null)));
    V.heatmap(c3.body, { rows: cs.map((c) => L(dshort(c.start) + ' 주', 'Wk ' + dshort(c.start))), cols: weeks.map((w) => L(w + '주', 'W' + w)), values: cv, format: (v) => F.pct(v, 1), cellFormat: (v) => F.pct(v, 0), min: 0.15, max: 0.45, valueName: L('리텐션', 'Retention'), labelWidth: 70, tipTitle: (r, c) => L(`${r} 가입 코호트 · ${c} 후`, `${r} cohort · after ${c}`) });
    c3.table([L('가입 주', 'Sign-up week'), L('가입자', 'Users'), L('1주', 'W1'), L('4주', 'W4'), L('8주', 'W8'), L('4주 누적 LTV', '4-week LTV')], cs.map((c, k) => [c.start, F.int(c.size), cv[k][0] != null ? F.pct(cv[k][0]) : '–', cv[k][3] != null ? F.pct(cv[k][3]) : '–', cv[k][7] != null ? F.pct(cv[k][7]) : '–', cv[k][3] != null ? F.won(c.ltv[4]) : '–']));

    const c4 = card(g, { title: L('구매 퍼널', 'Purchase funnel'), sub: L(`방문 → 결제 · 단계 전환율과 ${cmpLabel()} 대비 변화`, `Visit → purchase · step conversion and change vs ${cmpLabel()}`), span: 5 });
    const steps = [[L('방문', 'Visits'), 'visits'], [L('상품 조회', 'Product views'), 'views'], [L('장바구니', 'Add to cart'), 'carts'], [L('결제 시작', 'Checkout'), 'checkouts'], [L('결제 완료', 'Purchase'), 'orders']];
    V.hbars(c4.body, {
      items: steps.map(([n, k], j) => {
        const conv = j ? d[k] / d[steps[j - 1][1]] : 1;
        const conv0 = j ? b[k] / b[steps[j - 1][1]] : 1;
        return { label: n, value: d[k], conv, conv0, extra: j ? [{ label: L('이전 단계 대비', 'From previous step'), value: F.pct(conv) }, { label: vsCmp(), value: F.signPp(conv - conv0) }] : [] };
      }),
      format: F.int, labelFormat: (v, it) => (it.conv < 1 ? `${F.intAx(v)} · ${F.pct(it.conv)}` : F.intAx(v)), valueName: L('건수', 'Count'), labelWidth: S.lang === 'en' ? 96 : 78, valueWidth: 110
    });
    const worst = steps.slice(1).map(([n, k], j) => ({ n, diff: d[k] / d[steps[j][1]] - b[k] / b[steps[j][1]] })).sort((x, y) => x.diff - y.diff)[0];
    const fn = h('p', 'note');
    fn.appendChild(worst.diff < -0.01 ? statusChip('warning', L('이탈 증가', 'More drop-off')) : statusChip('good', L('안정', 'Stable')));
    fn.appendChild(document.createTextNode(L(` 가장 많이 나빠진 단계: ${worst.n} (${F.signPp(worst.diff)})`, ` Weakest step: ${worst.n} (${F.signPp(worst.diff)})`)));
    c4.body.appendChild(fn);
    c4.table([L('단계', 'Step'), L('건수', 'Count'), L('단계 전환율', 'Step conversion'), L(`${cmpLabel()} 전환율`, `${cmpLabel()} conversion`)], steps.map(([n, k], j) => [n, F.int(d[k]), j ? F.pct(d[k] / d[steps[j - 1][1]]) : '–', j ? F.pct(b[k] / b[steps[j - 1][1]]) : '–']));

    const c5 = card(g, { title: L('요일 × 시간대 순매출 패턴', 'Net revenue by weekday × hour'), sub: L('기준일까지 최근 4주 평균', 'Average of the last 4 weeks up to the report date'), span: 7 });
    const order = [1, 2, 3, 4, 5, 6, 0];
    const acc = order.map(() => Array(24).fill(0)), cnt = order.map(() => 0);
    for (let k = Math.max(0, S.i - 27); k <= S.i; k++) {
      const r = order.indexOf(dateObj(D.dates[k]).getUTCDay());
      cnt[r]++;
      D.days[k].hourly.forEach((v, hh) => (acc[r][hh] += v));
    }
    const hv = acc.map((row, r) => row.map((v) => v / (cnt[r] || 1)));
    const dayName = (w) => L(WD_KO[w] + '요일', WD_EN[w]);
    V.heatmap(c5.body, { rows: order.map(dayName), cols: Array.from({ length: 24 }, (_, k) => String(k)), values: hv, format: F.krw, valueName: L('평균 순매출', 'Avg. net revenue'), labelWidth: 54, cellHeight: 24, tipTitle: (r, c) => `${r} ${hourL(c)}` });
    c5.table([L('요일', 'Day'), L('0~5시', '0–5h'), L('6~11시', '6–11h'), L('12~17시', '12–17h'), L('18~23시', '18–23h')], order.map((w, r) => [dayName(w)].concat([0, 6, 12, 18].map((s) => F.krw(sum(hv[r].slice(s, s + 6)))))));

    const c6 = card(g, { title: L('기준일 시간대별 매출', 'Hourly revenue on the report date'), sub: L('같은 요일 최근 4주 평균과 비교', 'Compared with the same weekday over the last 4 weeks'), span: 5 });
    const wdi = dateObj(d.date).getUTCDay();
    const same = [];
    for (let k = S.i - 7; k >= Math.max(0, S.i - 28); k -= 7) same.push(D.days[k].hourly);
    const avgH = Array.from({ length: 24 }, (_, hh) => mean(same.map((x) => x[hh])));
    V.line(c6.body, { labels: Array.from({ length: 24 }, (_, k) => hourL(k)), series: [{ name: dlabel(d.date), color: '--s1', values: d.hourly }, { name: L(`${WD_KO[wdi]}요일 4주 평균`, `4-week ${WD_EN[wdi]} avg`), color: '--muted', values: avgH, noDot: true }], yFormat: F.krwAx, valueFormat: F.krw, height: 220 });
    const dips = d.hourly.map((v, hh) => ({ hh, r: chg(v, avgH[hh]) })).sort((x, y) => x.r - y.r)[0];
    if (dips.r < -0.25) {
      const p = h('p', 'note');
      p.appendChild(statusChip('serious', L('급감 구간', 'Sharp drop')));
      p.appendChild(document.createTextNode(L(` ${dips.hh}시 매출이 평소보다 ${F.signPct(dips.r)} 낮습니다.`, ` Revenue at ${hourL(dips.hh)} was ${F.signPct(dips.r)} vs usual.`)));
      c6.body.appendChild(p);
    }
    c6.table([L('시간', 'Hour'), L('기준일', 'Report date'), L('4주 평균', '4-week avg'), L('차이', 'Diff')], d.hourly.map((v, hh) => [hourL(hh), F.krw(v), F.krw(avgH[hh]), F.signPct(chg(v, avgH[hh]))]));

    const c7 = card(g, { title: L('마케팅 채널 효율', 'Marketing channel efficiency'), sub: L('기준일까지 최근 7일 합계 · 마지막 클릭 기준 기여 매출', 'Last 7 days up to the report date · last-click attributed revenue'), span: 7 });
    const from = Math.max(0, S.i - 6);
    const chAgg = D.channels.map((c, k) => {
      const rows = D.days.slice(from, S.i + 1).map((x) => x.channels[k]);
      const spend = sum(rows.map((r) => r.spend)), nu = sum(rows.map((r) => r.newUsers)), rev = sum(rows.map((r) => r.revenue));
      return { name: T(c.name), spend, nu, rev, cac: spend ? spend / nu : null, roas: spend ? rev / spend : null };
    });
    const paid = chAgg.filter((c) => c.roas != null);
    const xTimes = (v) => v.toFixed(1) + L('배', 'x');
    V.hbars(c7.body, { items: paid.map((c) => ({ label: c.name, value: c.roas, extra: [{ label: L('광고비', 'Ad spend'), value: F.krw(c.spend) }, { label: L('기여 매출', 'Attributed revenue'), value: F.krw(c.rev) }] })), format: xTimes, valueName: 'ROAS', labelWidth: 120, color: '--s1' });
    c7.body.appendChild(makeTable([L('채널', 'Channel'), L('광고비', 'Ad spend'), L('신규 가입', 'Sign-ups'), 'CAC', L('기여 매출', 'Attributed rev.'), 'ROAS'], chAgg.map((c) => [c.name, c.spend ? F.krw(c.spend) : '–', F.int(c.nu), c.cac ? F.won(c.cac) : '–', F.krw(c.rev), c.roas ? xTimes(c.roas) : '–'])));

    const c8 = card(g, { title: L('함께 구매되는 상품', 'Frequently bought together'), sub: L('장바구니 분석 · 향상도(lift) 1 초과면 우연보다 자주 함께 구매', 'Basket analysis · lift above 1 means bought together more often than chance'), span: 5 });
    c8.body.appendChild(makeTable([L('상품 A', 'Product A'), L('상품 B', 'Product B'), L('동시 구매', 'Together'), L('향상도', 'Lift')], D.pairs.map((p) => [pname(p.a), pname(p.b), F.n(d.orders * p.share, '건', 'orders'), p.lift.toFixed(1)])));
    c8.body.appendChild(h('p', 'note', L(
      `제안: ${pname(D.pairs[0].a)} 구매 화면에 ${pname(D.pairs[0].b)}을 묶음으로 노출해 객단가를 높일 수 있습니다.`,
      `Idea: show ${pname(D.pairs[0].b)} as a bundle on the ${pname(D.pairs[0].a)} page to raise order value.`)));

    const c9 = card(g, { title: L('지표별 이상 탐지', 'Anomaly check by metric'), sub: L('최근 14일 평균·표준편차 기준 z-점수 (|z| ≥ 2 이면 이상)', 'z-score vs the 14-day mean and standard deviation (|z| ≥ 2 = anomaly)'), span: 12 });
    c9.body.appendChild(makeTable([L('지표', 'Metric'), L('당일', 'Day'), L('14일 평균', '14-day avg'), L('차이', 'Diff'), 'z', L('상태', 'Status')], METRICS.map((m) => {
      const s = stats(m, S.i), st = statusOf(m, s.z);
      return [m.label, m.fmt(s.v), m.fmt(s.mu), m.pp ? F.signPp(s.v - s.mu, 2) : F.signPct(chg(s.v, s.mu)), (s.z >= 0 ? '+' : '') + s.z.toFixed(1), st === 'normal' ? h('span', 'muted', L('정상 범위', 'Normal')) : statusChip(st, st === 'good' ? L('좋은 방향', 'Favorable') : null)];
    })));
  }

  // ======================================================================
  // 3. 사회 분석
  // ======================================================================
  function renderSocial(root) {
    const d = D.days[S.i], b = D.days[ci()];
    sectionTitle(root, L('3. 전방위 사회 분석', '3. External environment'), L('시장, 여론, 거시경제, 정책, 생활 환경 같은 외부 요인을 함께 봅니다.', 'Market, public sentiment, macro economy, policy and daily-life factors in one place.'));
    const g = grid(root);
    const lb = labels();
    const mk = lb.length - 1;
    const rankL = (v) => L(v + '위', '#' + v);

    const c0 = card(g, { title: L('외부 리스크 모니터', 'External risk monitor'), sub: L('기준일 기준 영역별 상태', 'Status by area on the report date'), span: 12 });
    const risks = [];
    const neg = d.social.sentiment.neg;
    risks.push({ area: L('브랜드 평판', 'Brand reputation'), level: neg < 0.18 ? 'good' : neg < 0.25 ? 'warning' : neg < 0.35 ? 'serious' : 'critical', text: L(`SNS 부정 비율 ${F.pct(neg)}, 앱 평점 ${d.social.rating.toFixed(2)}`, `Negative social share ${F.pct(neg)}, app rating ${d.social.rating.toFixed(2)}`) });
    const vs = stats(M.vocPay, S.i);
    const vr = vs.v / vs.mu;
    risks.push({ area: L('결제 인프라', 'Payment infrastructure'), level: vr < 1.3 ? 'good' : vr < 2 ? 'warning' : vr < 3 ? 'serious' : 'critical', text: L(`결제 문의 ${F.int(vs.v)}건 (평소의 ${vr.toFixed(1)}배)`, `${F.int(vs.v)} payment inquiries (${vr.toFixed(1)}x usual)`) });
    const comp = eventsBetween(Math.max(0, S.i - 7), S.i).filter((e) => e.type === 'market' && e.impact === 'neg');
    const bestComp = Math.min(d.social.rank['경쟁사 A'], d.social.rank['경쟁사 B']);
    risks.push({ area: L('경쟁 강도', 'Competitive pressure'), level: comp.length >= 2 ? 'serious' : comp.length === 1 ? 'warning' : 'good', text: L(`최근 7일 경쟁사 공세 ${comp.length}건, 앱 순위 자사 ${d.social.rank['자사']}위 / 경쟁사 최고 ${bestComp}위`, `${comp.length} competitor moves in 7 days; app rank: us #${d.social.rank['자사']}, best competitor #${bestComp}`) });
    const pol = eventsBetween(Math.max(0, S.i - 30), S.i).filter((e) => e.type === 'policy');
    risks.push({ area: L('정책·규제', 'Policy & regulation'), level: pol.length ? 'warning' : 'good', text: pol.length ? L(`최근 30일 ${pol[pol.length - 1].title}`, `Last 30 days: ${T(pol[pol.length - 1].title)}`) : L('최근 30일 주요 변화 없음', 'No major changes in 30 days') });
    const t = d.social.temp;
    risks.push({ area: L('생활·날씨', 'Lifestyle & weather'), level: t <= -3 || t >= 33 ? 'warning' : 'good', text: L(`서울 평균기온 ${t.toFixed(1)}℃${t <= -3 ? ' · 한파로 방한 수요 증가, 배송 지연 가능' : ''}`, `Seoul avg. temperature ${t.toFixed(1)}℃${t <= -3 ? ' · cold wave lifts winter demand; delivery delays possible' : ''}`) });
    const rg = h('div', 'risk-grid');
    risks.forEach((r) => {
      const it = h('div', 'risk');
      const top = h('div', 'risk-top');
      top.appendChild(h('strong', null, r.area));
      top.appendChild(statusChip(r.level));
      it.appendChild(top);
      it.appendChild(h('p', null, r.text));
      rg.appendChild(it);
    });
    c0.body.appendChild(rg);

    const c1 = card(g, { title: L('SNS·커뮤니티 언급량과 감성', 'Social mentions and sentiment'), sub: L(`${lastNDays()} · 자사 브랜드 언급 (가상)`, `${lastNDays()} · brand mentions (fictional)`), span: 8 });
    const sent = [[L('긍정', 'Positive'), 'pos', '--div-pos'], [L('중립', 'Neutral'), 'neu', '--div-mid'], [L('부정', 'Negative'), 'neg', '--div-neg']];
    V.columns(c1.body, { labels: lb, series: sent.map(([n, k, c]) => ({ name: n, color: c, values: slice((x) => x.social.mentions * x.social.sentiment[k]) })), yFormat: F.intAx, valueFormat: (v) => F.n(v, '건', 'mentions'), xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 230 });
    c1.table([L('날짜', 'Date'), L('언급량', 'Mentions'), L('긍정', 'Positive'), L('중립', 'Neutral'), L('부정', 'Negative')], slice((x) => [x.date, F.int(x.social.mentions), F.pct(x.social.sentiment.pos), F.pct(x.social.sentiment.neu), F.pct(x.social.sentiment.neg)]).reverse());

    const c2 = card(g, { title: L('급상승 키워드', 'Trending keywords'), sub: L('최근 3일 언급 증가율', 'Mention growth over the last 3 days'), span: 4 });
    const ol = h('ol', 'keywords');
    D.keywordsFor(S.i).forEach((k) => {
      const li = h('li');
      li.appendChild(h('span', 'kw', T(k.word)));
      if (k.hot) li.appendChild(h('span', 'badge', 'NEW'));
      li.appendChild(h('span', 'kw-chg ' + (k.change >= 0 ? 'up' : 'down'), (k.change >= 0 ? '▲ ' : '▼ ') + Math.abs(k.change) + '%'));
      ol.appendChild(li);
    });
    c2.body.appendChild(ol);
    V.segbar(c2.body, { title: L('기준일 감성 비중', 'Sentiment mix on the report date'), parts: sent.map(([n, k, c]) => ({ label: n, value: d.social.sentiment[k], color: c, ink: k === 'neu' ? 'var(--text-1)' : '#ffffff' })) });

    const c3 = card(g, { title: L('앱마켓 쇼핑 카테고리 순위', 'App store shopping rank'), sub: L(`${lastNDays()} · 위로 갈수록 상위`, `${lastNDays()} · higher is better`), span: 6 });
    const rk = [['자사', '--s1'], ['경쟁사 A', '--s2'], ['경쟁사 B', '--s3']];
    V.line(c3.body, { labels: lb, series: rk.map(([n, c]) => ({ name: T(n), color: c, values: slice((x) => x.social.rank[n]) })), invert: true, zero: false, min: 1, yFormat: (v) => (v < 1 ? '' : rankL(v)), valueFormat: rankL, xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 220, yWidth: 44 });
    const rs = h('div', 'mini-stats');
    [[L('자사 순위', 'Our rank'), rankL(d.social.rank['자사']), b.social.rank['자사'] - d.social.rank['자사'], 0, L('계단', ' places')], [L('앱 평점', 'App rating'), d.social.rating.toFixed(2), d.social.rating - b.social.rating, 2, L('점', ' pts')]].forEach(([k, v, dv, dp, unit]) => {
      const s = h('div', 'mini');
      s.appendChild(h('span', 'mini-label', k));
      s.appendChild(h('strong', null, v));
      s.appendChild(h('span', 'delta ' + (Math.abs(dv) < 0.005 ? 'flat' : dv > 0 ? 'good' : 'bad'), (dv >= 0 ? '▲ ' : '▼ ') + Math.abs(dv).toFixed(dp) + unit + ' vs ' + cmpLabel()));
      rs.appendChild(s);
    });
    c3.body.appendChild(rs);
    c3.table([L('날짜', 'Date'), T('자사'), T('경쟁사 A'), T('경쟁사 B'), L('자사 평점', 'Our rating')], slice((x) => [x.date, rankL(x.social.rank['자사']), rankL(x.social.rank['경쟁사 A']), rankL(x.social.rank['경쟁사 B']), x.social.rating.toFixed(2)]).reverse());

    const c4 = card(g, { title: L('고객 문의(VOC) 주제별 건수', 'Customer inquiries by topic'), sub: L(`기준일 · ${cmpLabel()} 대비 변화`, `Report date · change vs ${cmpLabel()}`), span: 6 });
    V.hbars(c4.body, {
      items: D.vocCats.map((c) => ({ label: T(c.label), value: d.social.voc[c.key], prev: b.social.voc[c.key], extra: [{ label: cmpLabel(), value: F.int(b.social.voc[c.key]) }] })).sort((x, y) => y.value - x.value),
      format: F.int, labelFormat: (v, it) => `${F.n(v, '건', '')} (${F.signPct(chg(v, it.prev), 0)})`.replace('  ', ' '), valueName: L('문의', 'Inquiries'), labelWidth: S.lang === 'en' ? 130 : 96, valueWidth: 110, color: '--s1'
    });
    c4.table([L('주제', 'Topic'), L('기준일', 'Report date'), cmpLabel(), L('변화', 'Change')], D.vocCats.map((c) => [T(c.label), F.int(d.social.voc[c.key]), F.int(b.social.voc[c.key]), F.signPct(chg(d.social.voc[c.key], b.social.voc[c.key]))]));

    [[L('원/달러 환율', 'USD/KRW exchange rate'), (x) => x.social.usd, (v) => L(v.toFixed(1) + '원', '₩' + v.toFixed(1)), (v) => v.toLocaleString('en-US'), L('해외 결제·수입 상품 가격에 영향', 'Affects overseas payments and imported goods'), null],
     [L('서울 평균기온', 'Seoul avg. temperature'), (x) => x.social.temp, (v) => v.toFixed(1) + '℃', (v) => v + '℃', L('계절 상품 수요와 배송에 영향', 'Affects seasonal demand and delivery'), null],
     [L('소비자심리지수', 'Consumer sentiment index'), (x) => x.social.ccsi, (v) => v.toFixed(1), (v) => String(v), L('월 단위 발표 · 100 미만이면 비관적', 'Monthly · below 100 means pessimistic'), [95, 105]]].forEach(([name, fn, vf, ax, note, mm]) => {
      const c = card(g, { title: name, sub: `${vf(fn(d))} · ${note}`, span: 4 });
      V.line(c.body, { labels: lb, series: [{ name, color: '--s1', values: slice(fn) }], zero: false, min: mm ? mm[0] : undefined, max: mm ? mm[1] : undefined, yFormat: ax, valueFormat: vf, xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 150, yWidth: 52 });
    });

    const c5 = card(g, { title: L('외부 이벤트 타임라인', 'External event timeline'), sub: L(`${lastNDays()} · 이벤트 당일 순매출을 직전 7일 평균과 비교`, `${lastNDays()} · net revenue on the event day vs the prior 7-day average`), span: 12 });
    const evs = eventsBetween(rangeStart(), S.i).reverse();
    if (!evs.length) c5.body.appendChild(h('p', 'empty', L('기간 내 등록된 이벤트가 없습니다.', 'No events in this period.')));
    c5.body.appendChild(eventList(evs, true));
  }

  // ======================================================================
  // 4. 인프라·비용
  // ======================================================================
  function renderInfra(root) {
    const d = D.days[S.i], b = D.days[ci()];
    const inf = d.infra, bi = b.infra;
    sectionTitle(root, L('4. 인프라·비용', '4. Infrastructure & cost'), L('서비스 상태와 자원 사용량을 확인하고, 사용량 × 단가로 나가는 돈을 계산합니다.', 'Check service health and resource usage, and calculate spend as usage × unit price.'));
    const g = grid(root);
    const lb = labels();
    const mk = lb.length - 1;
    const fc = infraForecast();
    const newL = L('신규', 'New');

    kpiRow(g, [
      { label: L('일 인프라 비용', 'Daily infra cost'), get: (x) => x.infra.total, fmt: F.krw, goodUp: false },
      { label: L('매출 대비 인프라 비용', 'Infra cost / revenue'), get: (x) => x.infra.total / x.net, fmt: (v) => F.pct(v, 2), goodUp: false, pp: true },
      { label: L('주문 1건당 인프라 비용', 'Infra cost per order'), get: (x) => x.infra.total / x.orders, fmt: F.won, goodUp: false },
      { label: L('가용성', 'Availability'), get: (x) => x.infra.avail / 100, fmt: (v) => (v * 100).toFixed(2) + '%', goodUp: true, pp: true },
      { label: L('p95 응답시간', 'p95 latency'), get: (x) => x.infra.p95, fmt: (v) => F.int(v) + 'ms', goodUp: false },
      { label: L('5xx 에러율', '5xx error rate'), get: (x) => x.infra.err / 100, fmt: (v) => F.pct(v, 2), goodUp: false, pp: true }
    ]);

    const c1 = card(g, { title: L('일별 인프라 비용', 'Daily infra cost'), sub: L(`${lastNDays()} · 항목군별 누적`, `${lastNDays()} · stacked by category`), span: 8 });
    V.columns(c1.body, { labels: lb, series: D.costCats.map((c) => ({ name: T(c), color: COST_COLOR[c], values: slice((x) => x.infra.byCat[c]) })), yFormat: F.krwAx, valueFormat: F.krw, xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 250 });
    c1.table([L('날짜', 'Date')].concat(D.costCats.map(T), [L('합계', 'Total')]), slice((x) => [x.date].concat(D.costCats.map((c) => F.krw(x.infra.byCat[c])), [F.krw(x.infra.total)])).reverse());

    const c2 = card(g, { title: L('이번 달 인프라 예산', "This month's infra budget"), sub: L(`${monthL(fc.month)} · 예산은 가상값`, `${monthL(fc.month)} · fictional budget`), span: 4 });
    const hero = h('div', 'hero');
    hero.appendChild(h('div', 'hero-value', F.krw(fc.mtd)));
    hero.appendChild(h('div', 'hero-sub', L(`예산 ${F.krw(fc.budget)} 중 ${F.pct(fc.mtd / fc.budget)} 사용`, `${F.pct(fc.mtd / fc.budget)} of the ${F.krw(fc.budget)} budget used`)));
    c2.body.appendChild(hero);
    const meter = h('div', 'meter');
    const fill = h('div', 'meter-fill');
    fill.style.width = Math.min(100, (fc.mtd / fc.budget) * 100) + '%';
    const pm = h('div', 'meter-proj');
    pm.style.left = Math.min(100, (fc.proj / fc.budget) * 100) + '%';
    pm.title = L('월말 예상', 'Month-end projection');
    meter.append(fill, pm);
    c2.body.appendChild(meter);
    const pn = h('p', 'note');
    pn.appendChild(document.createTextNode(L(`최근 7일 평균 속도라면 월말 ${F.krw(fc.proj)} (예산 대비 ${F.pct(fc.proj / fc.budget)}). `, `At the 7-day average pace, the month ends at ${F.krw(fc.proj)} (${F.pct(fc.proj / fc.budget)} of budget). `)));
    pn.appendChild(fc.proj > fc.budget ? statusChip('serious', L('예산 초과 예상', 'Over budget')) : statusChip('good', L('예산 내 예상', 'Within budget')));
    c2.body.appendChild(pn);
    const daysLeft = fc.dim - +d.date.slice(8, 10);
    c2.body.appendChild(kvList([[L('월 예산', 'Monthly budget'), F.krw(fc.budget)], [L('누적 사용', 'Spent so far'), F.krw(fc.mtd)], [L('월말 예상', 'Month-end projection'), F.krw(fc.proj)], [L('남은 예산', 'Remaining'), F.krw(fc.budget - fc.mtd)], [L('남은 일수', 'Days left'), L(daysLeft + '일', String(daysLeft))], [L('하루 허용 비용', 'Allowed per day'), daysLeft ? F.krw(Math.max(0, fc.budget - fc.mtd) / daysLeft) : '–']]));

    const c3 = card(g, { title: L('SLO 현황', 'SLO status'), sub: L(`${monthL(fc.month)} 누적 기준`, `${monthL(fc.month)} to date`), span: 4 });
    const mAvail = mean(fc.md.map((x) => x.infra.avail));
    const allowMin = 0.001 * fc.dim * 1440;
    const usedMin = sum(fc.md.map((x) => ((100 - x.infra.avail) / 100) * 1440));
    const budgetUsed = usedMin / allowMin;
    const mP95 = mean(fc.md.map((x) => x.infra.p95));
    const mErr = mean(fc.md.map((x) => x.infra.err));
    const inc = sum(fc.md.map((x) => x.infra.incidents));
    const lvl = (bad, warn) => (bad ? 'critical' : warn ? 'warning' : 'good');
    c3.body.appendChild(makeTable([L('지표', 'Metric'), L('목표', 'Target'), L('현재', 'Current'), L('상태', 'Status')], [
      [L('가용성', 'Availability'), '99.90%', mAvail.toFixed(3) + '%', statusChip(lvl(mAvail < 99.9, mAvail < 99.95))],
      [L('에러 예산 소진', 'Error budget used'), L('100% 이내', '≤ 100%'), F.pct(budgetUsed, 0) + ` (${usedMin.toFixed(0)}/${allowMin.toFixed(0)}${L('분', ' min')})`, statusChip(lvl(budgetUsed > 1, budgetUsed > 0.75))],
      [L('p95 응답시간', 'p95 latency'), L('300ms 이하', '≤ 300ms'), F.int(mP95) + 'ms', statusChip(lvl(mP95 > 400, mP95 > 300))],
      [L('5xx 에러율', '5xx error rate'), L('0.20% 이하', '≤ 0.20%'), mErr.toFixed(2) + '%', statusChip(lvl(mErr > 0.5, mErr > 0.2))],
      [L('장애 건수', 'Incidents'), '–', String(inc), inc ? statusChip('warning', L(inc + '건 발생', inc + ' this month')) : statusChip('good')]
    ]));

    const c4 = card(g, { title: L('p95 응답시간', 'p95 latency'), sub: L(`${F.int(inf.p95)}ms · p50 ${F.int(inf.p50)}ms · 목표 300ms`, `${F.int(inf.p95)}ms · p50 ${F.int(inf.p50)}ms · target 300ms`), span: 4 });
    V.line(c4.body, { labels: lb, series: [{ name: L('p95 응답시간', 'p95 latency'), color: '--s1', values: slice((x) => x.infra.p95) }], yFormat: (v) => F.int(v), valueFormat: (v) => F.int(v) + 'ms', xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 170, yWidth: 46 });
    const c5 = card(g, { title: L('5xx 에러율', '5xx error rate'), sub: L(`${inf.err.toFixed(2)}% · 목표 0.20% 이하`, `${inf.err.toFixed(2)}% · target ≤ 0.20%`), span: 4 });
    V.line(c5.body, { labels: lb, series: [{ name: L('5xx 에러율', '5xx error rate'), color: '--s1', values: slice((x) => x.infra.err) }], yFormat: (v) => v + '%', valueFormat: (v) => v.toFixed(2) + '%', xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 170, yWidth: 46 });

    const hrs = Array.from({ length: 24 }, (_, k) => hourL(k));
    const c6 = card(g, { title: L('기준일 시간대별 트래픽', 'Hourly traffic on the report date'), sub: L(`초당 요청 수(RPS) · 피크 ${F.int(inf.peakRps)} RPS · 하루 ${F.intAx(inf.requests)}건`, `Requests per second · peak ${F.int(inf.peakRps)} RPS · ${F.intAx(inf.requests)} requests/day`), span: 6 });
    const same = [];
    for (let k = S.i - 7; k >= Math.max(0, S.i - 28); k -= 7) same.push(D.days[k].infra.rps);
    const avgR = hrs.map((_, hh) => mean(same.map((x) => x[hh])));
    V.line(c6.body, { labels: hrs, series: [{ name: dlabel(d.date), color: '--s1', values: inf.rps }, { name: L('같은 요일 4주 평균', '4-week same-weekday avg'), color: '--muted', values: avgR, noDot: true }], yFormat: F.int, valueFormat: (v) => F.int(v) + ' RPS', height: 210, yWidth: 46 });
    const c7 = card(g, { title: L('시간대별 앱 서버 대수', 'App servers by hour'), sub: L(`오토스케일링 결과 · 서버 1대 시간당 ${F.won(520)}`, `Autoscaling result · ${F.won(520)} per server-hour`), span: 6 });
    const tc = inf.testCluster;
    const ser = [{ name: L('서비스 처리용', 'Serving traffic'), color: '--s1', values: inf.instances.map((n) => n - tc) }];
    if (tc) ser.push({ name: L('방치된 테스트 서버', 'Idle test servers'), color: '--s2', values: inf.instances.map(() => tc) });
    V.columns(c7.body, { labels: hrs, series: ser, yFormat: F.int, valueFormat: (v) => F.n(v, '대', 'servers'), height: 210, yWidth: 40 });
    const sn = h('p', 'note');
    sn.appendChild(document.createTextNode(L(`하루 ${F.int(inf.usage.app)} 대·시간 → ${F.krw(inf.cost.app)}`, `${F.int(inf.usage.app)} server-hours/day → ${F.krw(inf.cost.app)}`)));
    if (tc) { sn.appendChild(document.createTextNode(' · ')); sn.appendChild(statusChip('warning', L(`유휴 서버 비용 ${F.krw(tc * 24 * 520)}/일`, `Idle servers cost ${F.krw(tc * 24 * 520)}/day`))); }
    c7.body.appendChild(sn);

    const c8 = card(g, { title: L('자원 사용률', 'Resource utilization'), sub: L('기준일 평균 · 너무 낮아도 낭비, 너무 높아도 위험', 'Report-date average · too low wastes money, too high is risky'), span: 6 });
    const res = [
      [L('앱 서버 CPU', 'App server CPU'), inf.cpu / 100, '40~70%', inf.cpu < 30 ? ['warning', L('과다 할당', 'Over-provisioned')] : inf.cpu > 75 ? ['serious', L('증설 필요', 'Scale up')] : ['good']],
      ['DB CPU', inf.dbCpu / 100, L('60% 이하', '≤ 60%'), inf.dbCpu > 75 ? ['serious', L('증설 필요', 'Scale up')] : inf.dbCpu > 60 ? ['warning'] : ['good']],
      [L('앱 서버 메모리', 'App server memory'), inf.mem / 100, L('70% 이하', '≤ 70%'), inf.mem > 80 ? ['serious', L('메모리 부족', 'Low memory')] : inf.mem > 70 ? ['warning'] : ['good']],
      [L('GPU 사용률', 'GPU utilization'), inf.gpuUtil == null ? null : inf.gpuUtil / 100, '50~85%', inf.gpuUtil == null ? null : inf.gpuUtil < 45 ? ['warning', L('유휴 많음', 'Mostly idle')] : inf.gpuUtil > 85 ? ['warning', L('대기 발생', 'Queueing')] : ['good']],
      [L('DB 디스크', 'DB disk'), inf.dbDisk, L('70% 이하', '≤ 70%'), inf.dbDisk > 0.8 ? ['serious', L('확장 필요', 'Expand now')] : inf.dbDisk > 0.7 ? ['warning', L('확장 계획', 'Plan expansion')] : ['good']],
      [L('CDN 캐시 적중률', 'CDN cache hit rate'), inf.cacheHit, L('95% 이상', '≥ 95%'), inf.cacheHit < 0.9 ? ['serious', L('원본 부하', 'Origin load')] : inf.cacheHit < 0.95 ? ['warning', L('개선 여지', 'Room to improve')] : ['good']]
    ];
    c8.body.appendChild(makeTable([L('자원', 'Resource'), L('사용률', 'Utilization'), L('권장 범위', 'Target'), L('상태', 'Status')], res.map(([n, v, tgt, st]) => [n, v == null ? L('미사용', 'Not in use') : F.pct(v, 1), tgt, st ? statusChip(st[0], st[1]) : h('span', 'muted', '–')])));

    const c9 = card(g, { title: L('서비스별 인프라 비용', 'Infra cost by service'), sub: L(`기준일 · 공용 자원은 사용 비율로 나눔 · ${cmpLabel()} 대비`, `Report date · shared resources split by usage · vs ${cmpLabel()}`), span: 6 });
    const svc = D.services.map((s) => ({ s, v: inf.byService[s], p: bi.byService[s] })).sort((x, y) => y.v - x.v);
    V.hbars(c9.body, { items: svc.map((x) => ({ label: T(x.s), value: x.v, prev: x.p, extra: [{ label: L('비중', 'Share'), value: F.pct(x.v / inf.total) }, { label: vsCmp(), value: x.p ? F.signPct(chg(x.v, x.p)) : newL }] })), format: F.krw, labelFormat: (v) => `${F.krw(v)} (${F.pct(v / inf.total, 0)})`, valueName: L('비용', 'Cost'), labelWidth: S.lang === 'en' ? 120 : 100, valueWidth: 120, color: '--s1' });
    const p09 = d.products.find((p) => p.id === 'P09');
    if (p09.revenue > 0) {
      const ai = inf.byService['AI 사진 보정'];
      const an = h('p', 'note');
      an.appendChild(statusChip(ai / p09.revenue > 0.15 ? 'warning' : 'good', T('AI 사진 보정')));
      an.appendChild(document.createTextNode(L(` 상품 매출 ${F.krw(p09.revenue)} 대비 인프라 비용 ${F.krw(ai)} (${F.pct(ai / p09.revenue)})`, ` infra cost ${F.krw(ai)} vs product revenue ${F.krw(p09.revenue)} (${F.pct(ai / p09.revenue)})`)));
      c9.body.appendChild(an);
    }
    c9.table([L('서비스', 'Service'), L('기준일', 'Report date'), cmpLabel(), L('변화', 'Change'), L('비중', 'Share')], svc.map((x) => [T(x.s), F.krw(x.v), F.krw(x.p), x.p ? F.signPct(chg(x.v, x.p)) : newL, F.pct(x.v / inf.total)]));

    const c10 = card(g, { title: L('사용량 × 단가 비용 계산', 'Cost = usage × unit price'), sub: L(`기준일 사용량에 단가를 곱한 값 · 이번 달 누적은 ${monthL(fc.month)} 1일부터 기준일까지`, `Report-date usage times unit price · month to date runs from ${monthL(fc.month)} 1 to the report date`), span: 12 });
    const fmtUse = (it, v) => (it.unit === '1천 건' ? v.toFixed(1) : F.int(v));
    const fmtPrice = (p) => (S.lang === 'en' ? '₩' + (p < 10 ? p.toFixed(1) : F.int(p)) : (p < 10 ? p.toFixed(1) : F.int(p)) + '원');
    const rows = D.costItems.map((it) => {
      const c = inf.cost[it.key], c0 = bi.cost[it.key];
      const m = sum(fc.md.map((x) => x.infra.cost[it.key]));
      return [T(it.label), T(it.cat), fmtUse(it, inf.usage[it.key]), T(it.unit), fmtPrice(it.price), F.won(c), F.pct(c / inf.total), c0 ? F.signPct(chg(c, c0)) : (c ? newL : '–'), F.krw(m)];
    });
    rows.push([L('합계', 'Total'), '', '', '', '', F.won(inf.total), '100%', F.signPct(chg(inf.total, bi.total)), F.krw(fc.mtd)]);
    const tw = makeTable([L('항목', 'Item'), L('분류', 'Category'), L('사용량', 'Usage'), L('단위', 'Unit'), L('단가', 'Unit price'), L('일 비용', 'Daily cost'), L('비중', 'Share'), vsCmp(), L('이번 달 누적', 'Month to date')], rows);
    tw.querySelector('tbody tr:last-child').className = 'total';
    c10.body.appendChild(tw);

    const c11 = card(g, { title: L('매출 대비 인프라 비용 비율', 'Infra cost as % of revenue'), sub: L(`${lastNDays()} · 낮을수록 효율적`, `${lastNDays()} · lower is more efficient`), span: 6 });
    V.line(c11.body, { labels: lb, series: [{ name: L('매출 대비 인프라 비용', 'Infra cost / revenue'), color: '--s1', values: slice((x) => x.infra.total / x.net) }], yFormat: (v) => F.pct(v, 1), valueFormat: (v) => F.pct(v, 2), xFormat: dshort, tipTitle: dlabel, markIndex: mk, height: 190, yWidth: 46 });
    const ms = h('div', 'mini-stats');
    [[L('주문 1건당', 'Per order'), inf.total / d.orders, bi.total / b.orders, F.won], [L('DAU 1명당', 'Per DAU'), inf.total / d.dau, bi.total / b.dau, (v) => L(v.toFixed(1) + '원', '₩' + v.toFixed(1))], [L('요청 100만 건당', 'Per 1M requests'), inf.total / (inf.requests / 1e6), bi.total / (bi.requests / 1e6), F.won]].forEach(([k, v, v0, f]) => {
      const s = h('div', 'mini');
      s.appendChild(h('span', 'mini-label', k));
      s.appendChild(h('strong', null, f(v)));
      s.appendChild(delta(chg(v, v0), false, false));
      ms.appendChild(s);
    });
    c11.body.appendChild(ms);

    const c12 = card(g, { title: L('전체 비용 안에서 인프라 비중', 'Infra within total cost'), sub: L('기준일 · 요약 탭 손익과 같은 기준 (원가·인건비는 가정값)', 'Report date · same basis as the Summary P&L (COGS and payroll are assumptions)'), span: 6 });
    const pl = d.pnl;
    const costParts = D.pnlItems.map((it) => ({ label: T(it.label), value: pl.items[it.key], color: it.key === 'infra' ? '--s1' : '--div-mid', ink: it.key === 'infra' ? '#ffffff' : 'var(--text-1)', extra: { label: L('금액', 'Amount'), value: F.krw(pl.items[it.key]) } }));
    V.segbar(c12.body, { title: L(`총비용 ${F.krw(pl.totalCost)} 중 인프라 ${F.pct(pl.items.infra / pl.totalCost, 1)}`, `Infra is ${F.pct(pl.items.infra / pl.totalCost, 1)} of ${F.krw(pl.totalCost)} total cost`), parts: costParts, legend: false });
    c12.body.appendChild(makeTable([L('항목', 'Line'), L('금액', 'Amount'), L('순매출 대비', '% of revenue'), vsCmp()], [
      [L('순매출', 'Net revenue'), F.krw(pl.revenue), '100%', F.signPct(chg(pl.revenue, b.pnl.revenue))],
      [L('인프라 비용', 'Infra cost'), F.krw(pl.items.infra), F.pct(pl.items.infra / pl.revenue, 1), F.signPct(chg(pl.items.infra, b.pnl.items.infra))],
      [L('그 외 비용', 'Other costs'), F.krw(pl.totalCost - pl.items.infra), F.pct((pl.totalCost - pl.items.infra) / pl.revenue, 1), F.signPct(chg(pl.totalCost - pl.items.infra, b.pnl.totalCost - b.pnl.items.infra))],
      [L('영업이익', 'Operating profit'), F.krw(pl.op), F.pct(pl.margin, 1), F.signPct(chgAbs(pl.op, b.pnl.op))]
    ]));
    c12.body.appendChild(h('p', 'note', L(`인프라 비용을 10% 줄이면 영업이익률이 ${F.signPp((pl.items.infra * 0.1) / pl.revenue, 2)} 올라갑니다.`, `Cutting infra cost by 10% would raise operating margin by ${F.signPp((pl.items.infra * 0.1) / pl.revenue, 2)}.`)));

    const c13 = card(g, { title: L('비용 절감 기회', 'Savings opportunities'), sub: L('기준일 사용량을 30일로 환산한 월 절감 예상액', 'Estimated monthly savings, scaling report-date usage to 30 days'), span: 6 });
    const sv = [];
    if (tc) sv.push([L('방치된 부하 테스트 서버 종료', 'Shut down idle load-test servers'), L('대형 서버 12대가 하루 종일 켜져 있음', '12 large servers running all day'), tc * 24 * 520 * 30]);
    let base = Infinity;
    for (let k = Math.max(0, S.i - 6); k <= S.i; k++) base = Math.min(base, Math.min(...D.days[k].infra.instances) - D.days[k].infra.testCluster);
    sv.push([L('기본 앱 서버 약정 할인', 'Commit discount on baseline servers'), L(`항상 켜진 ${base}대를 1년 약정(35% 할인)으로 전환`, `Move the ${base} always-on servers to a 1-year commitment (35% off)`), base * 24 * 30 * 520 * 0.35]);
    if (inf.cacheHit < 0.95) sv.push([L('CDN 캐시 적중률 개선', 'Improve CDN cache hit rate'), L(`${F.pct(inf.cacheHit)} → 95%로 원본 전송량 감소`, `${F.pct(inf.cacheHit)} → 95% reduces origin egress`), inf.usage.cdn * (0.95 - inf.cacheHit) * 120 * 30]);
    sv.push([L('로그 샘플링·보관 기간 단축', 'Log sampling & shorter retention'), L('디버그·중복 로그 25% 감축', 'Cut debug and duplicate logs by 25%'), inf.cost.log * 0.25 * 30]);
    if (inf.cost.gpu) sv.push([L('GPU 야간 축소·스팟 전환', 'Scale GPUs down at night / use spot'), L(`GPU 사용률 ${F.pct(inf.gpuUtil / 100, 0)} · 비용 30% 감축`, `GPU utilization ${F.pct(inf.gpuUtil / 100, 0)} · 30% lower cost`), inf.cost.gpu * 0.3 * 30]);
    sv.push([L('오래된 원본 사진 저빈도 보관', 'Move old photos to cold storage'), L('90일 지난 파일을 저렴한 스토리지로 이동 (40%)', 'Move files older than 90 days to cheaper storage (40%)'), inf.cost.object * 0.4 * 30]);
    sv.sort((a, b2) => b2[2] - a[2]);
    const totalSave = sum(sv.map((x) => x[2]));
    const svRows = sv.map(([a, b2, c]) => [a, b2, F.krw(c)]);
    svRows.push([L('합계', 'Total'), L(`월말 예상 비용의 ${F.pct(totalSave / fc.proj, 0)}`, `${F.pct(totalSave / fc.proj, 0)} of projected monthly cost`), F.krw(totalSave)]);
    const st = makeTable([L('절감 항목', 'Opportunity'), L('근거', 'Basis'), L('월 절감 예상', 'Monthly savings')], svRows);
    st.querySelector('tbody tr:last-child').className = 'total';
    c13.body.appendChild(st);

    const c14 = card(g, { title: L('인프라 이벤트 기록', 'Infra event log'), sub: L(`${lastNDays()} · 장애, 변경·배포, 용량 조정`, `${lastNDays()} · incidents, changes and capacity`), span: 6 });
    const ie = infraEventsBetween(rangeStart(), S.i).reverse();
    if (!ie.length) c14.body.appendChild(h('p', 'empty', L('기간 내 기록된 인프라 이벤트가 없습니다.', 'No infra events in this period.')));
    c14.body.appendChild(eventList(ie, (x) => x.infra.total));
  }

  // ======================================================================
  // 컨트롤 / 렌더링
  // ======================================================================
  const view = document.getElementById('view');
  const dateInput = document.getElementById('date');
  const themeBtn = document.getElementById('theme');
  let theme = 'auto';

  function applyStatic() {
    document.documentElement.lang = S.lang;
    document.title = L('일간 분석 리포트 대시보드 (샘플)', 'Daily Analytics Report Dashboard (sample)');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = STATIC[el.dataset.i18n];
      if (v) el.textContent = S.lang === 'en' ? v[1] : v[0];
    });
    document.getElementById('prev').setAttribute('aria-label', L('전날', 'Previous day'));
    document.getElementById('next').setAttribute('aria-label', L('다음 날', 'Next day'));
    document.querySelector('.filters').setAttribute('aria-label', L('리포트 조건', 'Report filters'));
    document.querySelector('.tabs').setAttribute('aria-label', L('리포트 구성', 'Report sections'));
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    themeBtn.textContent = { auto: L('테마: 자동', 'Theme: auto'), light: L('테마: 라이트', 'Theme: light'), dark: L('테마: 다크', 'Theme: dark') }[theme];
    window.VIZ_TEXT = {
      total: L('합계', 'Total'), share: L('비중', 'Share'), value: L('값', 'Value'), contrib: L('기여', 'Impact'),
      amount: L('금액', 'Amount'), deduct: L('차감', 'Deducted'), trend: L('최근 14일 추이', 'Last 14 days')
    };
  }

  function render() {
    V.hideTip();
    buildMetrics();
    applyStatic();
    view.replaceChildren();
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === S.tab)));
    document.querySelectorAll('[data-range]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.range === S.range)));
    dateInput.value = D.dates[S.i];
    document.getElementById('prev').disabled = S.i <= 7;
    document.getElementById('next').disabled = S.i >= D.dates.length - 1;
    document.getElementById('report-date').textContent = L(dlabel(D.dates[S.i]) + ' 리포트', 'Report for ' + dlabel(D.dates[S.i]));
    ({ summary: renderSummary, basic: renderBasic, composite: renderComposite, social: renderSocial, infra: renderInfra })[S.tab](view);
  }

  dateInput.min = D.dates[7];
  dateInput.max = D.dates[D.dates.length - 1];
  dateInput.addEventListener('change', () => {
    const k = D.dates.indexOf(dateInput.value);
    if (k >= 7) S.i = k;
    render();
  });
  document.getElementById('prev').addEventListener('click', () => { if (S.i > 7) { S.i--; render(); } });
  document.getElementById('next').addEventListener('click', () => { if (S.i < D.dates.length - 1) { S.i++; render(); } });
  document.querySelectorAll('[data-range]').forEach((b) => b.addEventListener('click', () => { S.range = +b.dataset.range; render(); }));
  document.getElementById('cmp').addEventListener('change', (e) => { S.cmp = e.target.value; render(); });
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => { S.tab = t.dataset.tab; render(); window.scrollTo({ top: 0 }); }));

  // 언어: 주소의 ?lang=en|ko → 저장된 선택 → 기본 한국어
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const saved = localStorage.getItem('dr-lang');
    S.lang = q === 'en' || q === 'ko' ? q : saved === 'en' ? 'en' : 'ko';
  } catch (e) { /* 저장소 사용 불가 */ }
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    if (S.lang === b.dataset.lang) return;
    S.lang = b.dataset.lang;
    try {
      localStorage.setItem('dr-lang', S.lang);
      const u = new URL(location.href);
      u.searchParams.set('lang', S.lang);
      history.replaceState(null, '', u);
    } catch (e) { /* file:// 등에서 주소 변경이 막혀도 화면 전환은 계속 */ }
    render();
  }));

  // 테마
  const themes = ['auto', 'light', 'dark'];
  try { theme = localStorage.getItem('dr-theme') || 'auto'; } catch (e) { /* 저장소 사용 불가 */ }
  function applyTheme() {
    if (theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
  }
  themeBtn.addEventListener('click', () => {
    theme = themes[(themes.indexOf(theme) + 1) % themes.length];
    try { localStorage.setItem('dr-theme', theme); } catch (e) { /* 무시 */ }
    applyTheme(); render();
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (theme === 'auto') render(); });

  let rt;
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(rt);
    rt = setTimeout(render, 150);
  });

  applyTheme();
  render();
})();
