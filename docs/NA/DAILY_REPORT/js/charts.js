/* =========================================================================
 * 경량 SVG 차트 모듈 (외부 라이브러리 없음)
 * line / columns(누적) / hbars / diverging / heatmap / segbar / spark
 * 모든 차트는 hover·키보드 포커스 시 툴팁을 보여 줍니다.
 * ========================================================================= */
window.Viz = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  // 차트 안 고정 문구 (app.js 가 언어에 맞게 window.VIZ_TEXT 를 채웁니다)
  const TX = (k, ko) => (window.VIZ_TEXT && window.VIZ_TEXT[k]) || ko;
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(parent, x, y, str, cls, anchor) {
    const t = svgEl('text', { x, y, class: cls || 'ax', 'text-anchor': anchor || 'start' }, parent);
    t.textContent = str;
    return t;
  }

  // ---- 툴팁 ----------------------------------------------------------------
  let tip;
  function showTip(cx, cy, title, rows) {
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'viz-tip';
      tip.setAttribute('role', 'status');
      document.body.appendChild(tip);
    }
    tip.replaceChildren();
    const h = document.createElement('div');
    h.className = 'tip-title';
    h.textContent = title;
    tip.appendChild(h);
    rows.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'tip-row';
      const k = document.createElement('span');
      k.className = 'tip-key' + (r.box ? ' box' : '');
      if (r.color) k.style.background = r.color;
      else k.style.visibility = 'hidden';
      const v = document.createElement('strong');
      v.textContent = r.value;
      const l = document.createElement('span');
      l.className = 'tip-label';
      l.textContent = r.label;
      row.append(k, v, l);
      tip.appendChild(row);
    });
    tip.style.display = 'block';
    const pad = 14, w = tip.offsetWidth, hh = tip.offsetHeight;
    let left = cx + pad, top = cy + pad;
    if (left + w > window.innerWidth - 8) left = cx - w - pad;
    if (top + hh > window.innerHeight - 8) top = cy - hh - pad;
    tip.style.left = Math.max(8, left) + 'px';
    tip.style.top = Math.max(8, top) + 'px';
  }
  function hideTip() { if (tip) tip.style.display = 'none'; }
  function centerOf(node) {
    const r = node.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  // ---- 눈금 ----------------------------------------------------------------
  function ticks(min, max, count) {
    if (max === min) max = min + 1;
    const raw = (max - min) / (count || 4);
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / p;
    const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
    const out = [];
    for (let v = lo; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }

  // ---- 범례 ----------------------------------------------------------------
  function legend(container, items, kind) {
    const lg = document.createElement('div');
    lg.className = 'legend';
    items.forEach((it) => {
      const s = document.createElement('span');
      s.className = 'lg-item';
      const k = document.createElement('i');
      k.className = kind === 'line' ? 'lg-line' : 'lg-box';
      k.style.background = css(it.color);
      const t = document.createElement('span');
      t.textContent = it.name;
      s.append(k, t);
      lg.appendChild(s);
    });
    container.appendChild(lg);
  }

  function makeSvg(container, W, H, aria) {
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': aria || '' });
    container.appendChild(svg);
    return svg;
  }

  // ---- 꺾은선 ---------------------------------------------------------------
  function line(container, o) {
    container.replaceChildren();
    if (o.series.length > 1) legend(container, o.series, 'line');
    const W = Math.max(260, container.clientWidth), H = o.height || 220;
    const m = { t: 12, r: 18, b: 26, l: o.yWidth || 52 };
    const svg = makeSvg(container, W, H, o.aria);
    const n = o.labels.length;
    const all = [];
    o.series.forEach((s) => s.values.forEach((v) => v != null && all.push(v)));
    let min = o.min != null ? o.min : Math.min(...all);
    const max = o.max != null ? o.max : Math.max(...all);
    if (o.zero !== false && o.min == null) min = Math.min(0, min);
    const tk = ticks(min, max, o.tickCount || 4);
    const y0 = tk[0], y1 = tk[tk.length - 1];
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const x = (i) => m.l + (n === 1 ? iw / 2 : (i * iw) / (n - 1));
    const y = (v) => (o.invert ? m.t + ((v - y0) / (y1 - y0)) * ih : m.t + ih - ((v - y0) / (y1 - y0)) * ih);
    tk.forEach((v) => {
      svgEl('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: css(v === 0 ? '--baseline' : '--grid'), 'stroke-width': 1 }, svg);
      text(svg, m.l - 8, y(v) + 4, o.yFormat ? o.yFormat(v) : v, 'ax num', 'end');
    });
    const every = Math.max(1, Math.ceil(n / Math.max(3, Math.floor(iw / 70))));
    for (let i = n - 1; i >= 0; i -= every) text(svg, x(i), H - 7, o.xFormat ? o.xFormat(o.labels[i]) : o.labels[i], i === o.markIndex ? 'ax strong' : 'ax', i === n - 1 ? 'end' : 'middle');
    if (o.markIndex != null && o.markIndex < n - 1) svgEl('line', { x1: x(o.markIndex), x2: x(o.markIndex), y1: m.t, y2: m.t + ih, stroke: css('--baseline'), 'stroke-width': 1 }, svg);

    o.series.forEach((s, si) => {
      const c = css(s.color);
      let d = '';
      let last = -1;
      s.values.forEach((v, i) => {
        if (v == null) return;
        d += (d ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1);
        last = i;
      });
      if (o.area && si === 0 && last >= 0) {
        const first = s.values.findIndex((v) => v != null);
        svgEl('path', { d: d + `L${x(last)},${m.t + ih}L${x(first)},${m.t + ih}Z`, fill: c, opacity: 0.1 }, svg);
      }
      svgEl('path', { d, fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
      if (last >= 0 && !s.noDot) svgEl('circle', { cx: x(last), cy: y(s.values[last]), r: 4, fill: c, stroke: css('--surface'), 'stroke-width': 2 }, svg);
    });

    // hover 레이어
    const cross = svgEl('line', { y1: m.t, y2: m.t + ih, stroke: css('--text-2'), 'stroke-width': 1, opacity: 0 }, svg);
    const dots = o.series.map((s) => svgEl('circle', { r: 4, fill: css(s.color), stroke: css('--surface'), 'stroke-width': 2, opacity: 0 }, svg));
    const hit = svgEl('rect', { x: m.l - 6, y: m.t, width: iw + 12, height: ih, fill: 'transparent', tabindex: 0, class: 'hit' }, svg);
    let cur = n - 1;
    function at(i, cx, cy) {
      cur = i;
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('opacity', 1);
      o.series.forEach((s, k) => {
        const v = s.values[i];
        if (v == null) { dots[k].setAttribute('opacity', 0); return; }
        dots[k].setAttribute('cx', x(i)); dots[k].setAttribute('cy', y(v)); dots[k].setAttribute('opacity', 1);
      });
      const rows = o.series.map((s) => ({ color: css(s.color), label: s.name, value: s.values[i] == null ? '–' : (s.format || o.valueFormat || o.yFormat || String)(s.values[i]) }));
      showTip(cx, cy, o.tipTitle ? o.tipTitle(o.labels[i]) : o.labels[i], rows);
    }
    function idxFromEvent(e) {
      const r = svg.getBoundingClientRect();
      const px = ((e.clientX - r.left) * W) / r.width;
      return Math.max(0, Math.min(n - 1, Math.round(((px - m.l) / iw) * (n - 1))));
    }
    function off() { cross.setAttribute('opacity', 0); dots.forEach((d) => d.setAttribute('opacity', 0)); hideTip(); }
    hit.addEventListener('pointermove', (e) => at(idxFromEvent(e), e.clientX, e.clientY));
    hit.addEventListener('pointerleave', off);
    hit.addEventListener('blur', off);
    hit.addEventListener('focus', () => { const [cx, cy] = centerOf(hit); at(cur, cx, cy); });
    hit.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const [cx, cy] = centerOf(hit);
      at(Math.max(0, Math.min(n - 1, cur + (e.key === 'ArrowRight' ? 1 : -1))), cx, cy);
    });
  }

  // 위쪽 모서리만 둥근 막대 경로
  function topRounded(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }
  function rightRounded(x, y, w, h, r) {
    r = Math.min(r, h / 2, w);
    return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
  }
  function leftRounded(x, y, w, h, r) {
    r = Math.min(r, h / 2, w);
    return `M${x + w},${y}H${x + r}Q${x},${y} ${x},${y + r}V${y + h - r}Q${x},${y + h} ${x + r},${y + h}H${x + w}Z`;
  }

  // ---- 누적 세로 막대 -----------------------------------------------------------
  function columns(container, o) {
    container.replaceChildren();
    if (o.series.length > 1) legend(container, o.series, 'box');
    const W = Math.max(260, container.clientWidth), H = o.height || 220;
    const m = { t: 12, r: 12, b: 26, l: o.yWidth || 52 };
    const svg = makeSvg(container, W, H, o.aria);
    const n = o.labels.length;
    const totals = o.labels.map((_, i) => o.series.reduce((a, s) => a + (s.values[i] || 0), 0));
    const tk = ticks(0, o.max != null ? o.max : Math.max(...totals), 4);
    const yMax = tk[tk.length - 1];
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const band = iw / n;
    const bw = Math.max(2, Math.min(24, band - Math.max(2, band * 0.3)));
    const y = (v) => m.t + ih - (v / yMax) * ih;
    tk.forEach((v) => {
      svgEl('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: css(v === 0 ? '--baseline' : '--grid'), 'stroke-width': 1 }, svg);
      text(svg, m.l - 8, y(v) + 4, o.yFormat ? o.yFormat(v) : v, 'ax num', 'end');
    });
    const every = Math.max(1, Math.ceil(n / Math.max(3, Math.floor(iw / 70))));
    for (let i = n - 1; i >= 0; i -= every) text(svg, m.l + band * (i + 0.5), H - 7, o.xFormat ? o.xFormat(o.labels[i]) : o.labels[i], i === o.markIndex ? 'ax strong' : 'ax', i === n - 1 ? 'end' : 'middle');
    const groups = [];
    for (let i = 0; i < n; i++) {
      const gEl = svgEl('g', { class: 'col' + (o.markIndex != null && i !== o.markIndex && o.dimOthers ? ' dim' : '') }, svg);
      const bx = m.l + band * i + (band - bw) / 2;
      let cum = 0;
      const nonzero = o.series.map((s, k) => k).filter((k) => (o.series[k].values[i] || 0) > 0);
      const topK = nonzero[nonzero.length - 1];
      o.series.forEach((s, k) => {
        const v = s.values[i] || 0;
        if (v <= 0) return;
        const yTop = y(cum + v), yBot = y(cum);
        const gap = cum > 0 ? 2 : 0;
        const h = Math.max(0.5, yBot - yTop - gap);
        if (k === topK) svgEl('path', { d: topRounded(bx, yTop, bw, h, 4), fill: css(s.color) }, gEl);
        else svgEl('rect', { x: bx, y: yTop, width: bw, height: h, fill: css(s.color) }, gEl);
        cum += v;
      });
      const hit = svgEl('rect', { x: m.l + band * i, y: m.t, width: band, height: ih, fill: 'transparent', tabindex: 0, class: 'hit' }, gEl);
      const show = (cx, cy) => {
        groups.forEach((gg) => gg.classList.remove('hover'));
        gEl.classList.add('hover');
        const rows = o.series.map((s) => ({ color: css(s.color), box: true, label: s.name, value: (o.valueFormat || o.yFormat || String)(s.values[i] || 0) }));
        if (o.series.length > 1 && o.showTotal !== false) rows.push({ label: TX('total', '합계'), value: (o.valueFormat || o.yFormat || String)(totals[i]) });
        showTip(cx, cy, o.tipTitle ? o.tipTitle(o.labels[i]) : o.labels[i], rows);
      };
      hit.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
      hit.addEventListener('focus', () => { const [cx, cy] = centerOf(hit); show(cx, cy); });
      hit.addEventListener('pointerleave', () => { gEl.classList.remove('hover'); hideTip(); });
      hit.addEventListener('blur', () => { gEl.classList.remove('hover'); hideTip(); });
      groups.push(gEl);
    }
  }

  // ---- 가로 막대 --------------------------------------------------------------
  function hbars(container, o) {
    container.replaceChildren();
    const W = Math.max(260, container.clientWidth);
    const rowH = o.rowHeight || 30;
    const labelW = o.labelWidth || 130;
    const valueW = o.valueWidth || 86;
    const H = o.items.length * rowH + 6;
    const svg = makeSvg(container, W, H, o.aria);
    const max = o.max || Math.max(...o.items.map((d) => d.value));
    const iw = W - labelW - valueW;
    const bh = Math.min(o.barHeight || 16, rowH - 8);
    o.items.forEach((d, i) => {
      const cy = i * rowH + rowH / 2 + 2;
      const gEl = svgEl('g', { class: 'bar' }, svg);
      text(gEl, labelW - 10, cy + 4, d.label, 'lbl', 'end');
      const w = Math.max(2, (d.value / max) * iw);
      svgEl('path', { d: rightRounded(labelW, cy - bh / 2, w, bh, 4), fill: css(d.color || o.color || '--s1') }, gEl);
      text(gEl, labelW + w + 6, cy + 4, (o.labelFormat || o.format)(d.value, d), 'val', 'start');
      const hit = svgEl('rect', { x: 0, y: i * rowH, width: W, height: rowH, fill: 'transparent', tabindex: 0, class: 'hit' }, gEl);
      const show = (cx, cy2) => {
        gEl.classList.add('hover');
        const rows = [{ color: css(d.color || o.color || '--s1'), box: true, label: o.valueName || TX('value', '값'), value: o.format(d.value, d) }];
        (d.extra || []).forEach((x) => rows.push({ label: x.label, value: x.value }));
        showTip(cx, cy2, d.label, rows);
      };
      hit.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
      hit.addEventListener('focus', () => { const [cx, cy2] = centerOf(hit); show(cx, cy2); });
      hit.addEventListener('pointerleave', () => { gEl.classList.remove('hover'); hideTip(); });
      hit.addEventListener('blur', () => { gEl.classList.remove('hover'); hideTip(); });
    });
  }

  // ---- 양방향 막대 (기여도 등) -------------------------------------------------------
  function diverging(container, o) {
    container.replaceChildren();
    const W = Math.max(260, container.clientWidth);
    const rowH = 40, labelW = o.labelWidth || 96, pad = 70;
    const H = o.items.length * rowH + 24;
    const svg = makeSvg(container, W, H, o.aria);
    const max = Math.max(...o.items.map((d) => Math.abs(d.value))) || 1;
    const iw = W - labelW - pad * 2;
    const cx0 = labelW + pad + iw / 2;
    svgEl('line', { x1: cx0, x2: cx0, y1: 4, y2: H - 18, stroke: css('--baseline'), 'stroke-width': 1 }, svg);
    text(svg, cx0, H - 4, '0', 'ax', 'middle');
    o.items.forEach((d, i) => {
      const cy = i * rowH + rowH / 2 + 4;
      const gEl = svgEl('g', { class: 'bar' }, svg);
      text(gEl, labelW - 10, cy + 4, d.label, 'lbl', 'end');
      const w = Math.max(2, (Math.abs(d.value) / max) * (iw / 2));
      const pos = d.value >= 0;
      const color = css(pos ? '--div-pos' : '--div-neg');
      svgEl('path', { d: pos ? rightRounded(cx0, cy - 9, w, 18, 4) : leftRounded(cx0 - w, cy - 9, w, 18, 4), fill: color }, gEl);
      text(gEl, pos ? cx0 + w + 6 : cx0 - w - 6, cy + 4, o.format(d.value), 'val', pos ? 'start' : 'end');
      const hit = svgEl('rect', { x: 0, y: i * rowH, width: W, height: rowH, fill: 'transparent', tabindex: 0, class: 'hit' }, gEl);
      const show = (x, y) => {
        gEl.classList.add('hover');
        showTip(x, y, d.label, [{ color, box: true, label: o.valueName || TX('contrib', '기여'), value: o.format(d.value) }].concat((d.extra || []).map((e) => ({ label: e.label, value: e.value }))));
      };
      hit.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
      hit.addEventListener('focus', () => { const [x, y] = centerOf(hit); show(x, y); });
      hit.addEventListener('pointerleave', () => { gEl.classList.remove('hover'); hideTip(); });
      hit.addEventListener('blur', () => { gEl.classList.remove('hover'); hideTip(); });
    });
  }

  // ---- 히트맵 -----------------------------------------------------------------
  function hexToRgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rampColor(t) {
    const steps = [0, 1, 2, 3, 4, 5, 6].map((k) => hexToRgb(css('--seq-' + k)));
    t = Math.max(0, Math.min(1, t)) * (steps.length - 1);
    const a = Math.floor(t), b = Math.min(steps.length - 1, a + 1), f = t - a;
    const c = steps[a].map((v, k) => Math.round(v + (steps[b][k] - v) * f));
    return { rgb: `rgb(${c[0]},${c[1]},${c[2]})`, lum: (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 };
  }
  function heatmap(container, o) {
    container.replaceChildren();
    const W = Math.max(260, container.clientWidth);
    const labelW = o.labelWidth || 70;
    const topH = 22;
    const cols = o.cols.length;
    const cw = (W - labelW) / cols;
    const ch = o.cellHeight || 26;
    const H = topH + o.rows.length * ch + 4;
    const svg = makeSvg(container, W, H, o.aria);
    const vals = [];
    o.values.forEach((r) => r.forEach((v) => v != null && vals.push(v)));
    const min = o.min != null ? o.min : Math.min(...vals), max = o.max != null ? o.max : Math.max(...vals);
    const everyCol = Math.max(1, Math.ceil(cols / Math.floor((W - labelW) / 34)));
    o.cols.forEach((c, j) => { if (j % everyCol === 0) text(svg, labelW + cw * j + cw / 2, 14, c, 'ax', 'middle'); });
    o.rows.forEach((r, i) => {
      text(svg, labelW - 8, topH + i * ch + ch / 2 + 4, r, 'ax', 'end');
      o.values[i].forEach((v, j) => {
        if (v == null) return;
        const col = rampColor((v - min) / (max - min || 1));
        const gEl = svgEl('g', { class: 'cell' }, svg);
        svgEl('rect', { x: labelW + cw * j + 1, y: topH + i * ch + 1, width: cw - 2, height: ch - 2, rx: 2, fill: col.rgb }, gEl);
        const label = o.cellFormat ? o.cellFormat(v) : null;
        if (label && cw >= label.length * 7 + 8) {
          const t = text(gEl, labelW + cw * j + cw / 2, topH + i * ch + ch / 2 + 4, label, 'cell-lbl', 'middle');
          t.setAttribute('fill', col.lum > 0.55 ? '#0b0b0b' : '#ffffff');
        }
        const hit = svgEl('rect', { x: labelW + cw * j, y: topH + i * ch, width: cw, height: ch, fill: 'transparent', tabindex: 0, class: 'hit' }, gEl);
        const show = (x, y) => {
          gEl.classList.add('hover');
          showTip(x, y, (o.tipTitle ? o.tipTitle(r, o.cols[j]) : r + ' · ' + o.cols[j]), [{ color: col.rgb, box: true, label: o.valueName || TX('value', '값'), value: o.format(v) }]);
        };
        hit.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
        hit.addEventListener('focus', () => { const [x, y] = centerOf(hit); show(x, y); });
        hit.addEventListener('pointerleave', () => { gEl.classList.remove('hover'); hideTip(); });
        hit.addEventListener('blur', () => { gEl.classList.remove('hover'); hideTip(); });
      });
    });
    // 색상 범례
    const lg = document.createElement('div');
    lg.className = 'ramp-legend';
    const a = document.createElement('span'); a.textContent = o.format(min);
    const bar = document.createElement('i');
    bar.style.background = `linear-gradient(90deg, ${[0, 1, 2, 3, 4, 5, 6].map((k) => css('--seq-' + k)).join(',')})`;
    const b = document.createElement('span'); b.textContent = o.format(max);
    lg.append(a, bar, b);
    container.appendChild(lg);
  }

  // ---- 구성비 막대 (하나의 전체를 나눈 비중) ----------------------------------------------
  function segbar(container, o) {
    const wrap = document.createElement('div');
    wrap.className = 'segbar';
    if (o.title) {
      const t = document.createElement('div');
      t.className = 'segbar-title';
      t.textContent = o.title;
      wrap.appendChild(t);
    }
    container.appendChild(wrap);
    const W = Math.max(200, wrap.clientWidth || container.clientWidth);
    const H = o.height || 22;
    const svg = makeSvg(wrap, W, H, o.aria);
    const total = o.parts.reduce((a, p) => a + p.value, 0);
    const gapTotal = 2 * (o.parts.length - 1);
    let x = 0;
    o.parts.forEach((p, k) => {
      const w = Math.max(1, (p.value / total) * (W - gapTotal));
      const gEl = svgEl('g', { class: 'bar' }, svg);
      const first = k === 0, last = k === o.parts.length - 1;
      let d;
      if (first && last) d = `M0,0H${w}V${H}H0Z`;
      else if (first) d = leftRounded(x, 0, w, H, 4);
      else if (last) d = rightRounded(x, 0, w, H, 4);
      else d = `M${x},0H${x + w}V${H}H${x}Z`;
      svgEl('path', { d, fill: css(p.color) }, gEl);
      const lbl = (p.value / total * 100).toFixed(0) + '%';
      if (w > lbl.length * 7 + 12) {
        const t = text(gEl, x + w / 2, H / 2 + 4, lbl, 'cell-lbl', 'middle');
        t.style.fill = p.ink || '#ffffff';
      }
      const hit = svgEl('rect', { x, y: 0, width: w + 2, height: H, fill: 'transparent', tabindex: 0, class: 'hit' }, gEl);
      const show = (cx, cy) => {
        gEl.classList.add('hover');
        showTip(cx, cy, p.label, [{ color: css(p.color), box: true, label: TX('share', '비중'), value: (p.value / total * 100).toFixed(1) + '%' }].concat(p.extra ? [{ label: p.extra.label, value: p.extra.value }] : []));
      };
      hit.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
      hit.addEventListener('focus', () => { const [cx, cy] = centerOf(hit); show(cx, cy); });
      hit.addEventListener('pointerleave', () => { gEl.classList.remove('hover'); hideTip(); });
      hit.addEventListener('blur', () => { gEl.classList.remove('hover'); hideTip(); });
      x += w + 2;
    });
    if (o.legend !== false) {
      const lg = document.createElement('div');
      lg.className = 'legend';
      o.parts.forEach((p) => {
        const s = document.createElement('span');
        s.className = 'lg-item';
        const k = document.createElement('i');
        k.className = 'lg-box';
        k.style.background = css(p.color);
        const t = document.createElement('span');
        t.textContent = p.label + ' ' + (p.value / total * 100).toFixed(1) + '%';
        s.append(k, t);
        lg.appendChild(s);
      });
      wrap.appendChild(lg);
    }
  }

  // ---- 가로 워터폴 (매출 → 비용 차감 → 이익) ----------------------------------------
  // items: [{label, value, kind:'total'|'cost', extra:[]}] · cost는 양수로 넣으면 차감됩니다.
  function waterfall(container, o) {
    container.replaceChildren();
    const W = Math.max(300, container.clientWidth);
    const rowH = o.rowHeight || 30, labelW = o.labelWidth || 112, valueW = o.valueWidth || 150;
    const H = o.items.length * rowH + 8;
    const svg = makeSvg(container, W, H, o.aria);
    let run = 0;
    const segs = o.items.map((it) => {
      let a, b;
      if (it.kind === 'total') { a = 0; b = it.value; run = it.value; }
      else { a = run - it.value; b = run; run = a; }
      return { ...it, lo: Math.min(a, b), hi: Math.max(a, b), end: it.kind === 'total' ? it.value : a };
    });
    const minV = Math.min(0, ...segs.map((s) => s.lo)), maxV = Math.max(...segs.map((s) => s.hi));
    const iw = W - labelW - valueW;
    const x = (v) => labelW + ((v - minV) / (maxV - minV || 1)) * iw;
    const bh = Math.min(18, rowH - 10);
    svgEl('line', { x1: x(0), x2: x(0), y1: 2, y2: H - 4, stroke: css('--baseline'), 'stroke-width': 1 }, svg);
    segs.forEach((s, i) => {
      const cy = i * rowH + rowH / 2 + 2;
      if (i < segs.length - 1) {
        const nx = x(s.end);
        svgEl('line', { x1: nx, x2: nx, y1: cy + bh / 2, y2: cy + rowH - bh / 2, stroke: css('--baseline'), 'stroke-width': 1 }, svg);
      }
      const gEl = svgEl('g', { class: 'bar' }, svg);
      text(gEl, labelW - 10, cy + 4, s.label, s.kind === 'total' ? 'lbl strong' : 'lbl', 'end');
      const neg = s.kind === 'total' && s.value < 0;
      const color = css(s.kind === 'total' && !neg ? '--div-pos' : '--div-neg');
      const w = Math.max(2, x(s.hi) - x(s.lo));
      svgEl('rect', { x: x(s.lo), y: cy - bh / 2, width: w, height: bh, rx: 3, fill: color }, gEl);
      text(gEl, x(s.hi) + 8, cy + 4, (o.labelFormat || o.format)(s), 'val', 'start');
      const hit = svgEl('rect', { x: 0, y: i * rowH, width: W, height: rowH, fill: 'transparent', tabindex: 0, class: 'hit' }, gEl);
      const show = (cx, cy2) => {
        gEl.classList.add('hover');
        showTip(cx, cy2, s.label, [{ color, box: true, label: s.kind === 'total' ? TX('amount', '금액') : TX('deduct', '차감'), value: o.format(s) }].concat((s.extra || []).map((e) => ({ label: e.label, value: e.value }))));
      };
      hit.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
      hit.addEventListener('focus', () => { const [cx, cy2] = centerOf(hit); show(cx, cy2); });
      hit.addEventListener('pointerleave', () => { gEl.classList.remove('hover'); hideTip(); });
      hit.addEventListener('blur', () => { gEl.classList.remove('hover'); hideTip(); });
    });
  }

  // ---- 스파크라인 --------------------------------------------------------------
  function spark(container, values) {
    const W = Math.max(80, container.clientWidth), H = 32;
    const svg = makeSvg(container, W, H, TX('trend', '최근 14일 추이'));
    const min = Math.min(...values), max = Math.max(...values);
    const x = (i) => 4 + (i * (W - 8)) / (values.length - 1);
    const y = (v) => H - 5 - ((v - min) / (max - min || 1)) * (H - 10);
    const d = values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1)).join('');
    svgEl('path', { d, fill: 'none', stroke: css('--spark'), 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    const l = values.length - 1;
    svgEl('circle', { cx: x(l), cy: y(values[l]), r: 4, fill: css('--s1'), stroke: css('--surface'), 'stroke-width': 2 }, svg);
  }

  return { line, columns, hbars, diverging, heatmap, segbar, waterfall, spark, css, hideTip };
})();
