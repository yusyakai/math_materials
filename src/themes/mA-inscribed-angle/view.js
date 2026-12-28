(() => {
const { C, num } = MA, M = MA.math['mA-inscribed-angle'];
const S = s => s.mode === 'on' ? M.on(s.c, s.p) : M.off(s.e, s.f, s.k), RAD = Math.PI / 180;
const deg = v => `$${num(v, 1)}^\\circ$`, HALF = '\\frac{θ}{2}', CA = C.accent, CB = C.min, CC = C.main;
/** 頂点V、向きdを中心線とする角の印。大きさ a（度）が0〜360でもかける。文字は中に入る距離まで離す */
function wedge(g, V, mid, a, col, o = {}) {
  const r = (o.r || 34) * g.u / g.kx, t0 = mid - a * RAD / 2, t1 = mid + a * RAD / 2, pt = t => [V[0] + r * Math.cos(t), V[1] + r * Math.sin(t)], ps = [V];
  for (let i = 0; i <= 40; i++) ps.push(pt(t0 + (t1 - t0) * i / 40));
  g.poly(ps, { fill: col, fop: o.fop ?? .28, color: 'none' });
  if (Math.abs(a - 90) < 1e-9 && !o.noRight) { const k = r * .55, A = [Math.cos(t0) * k, Math.sin(t0) * k], B = [Math.cos(t1) * k, Math.sin(t1) * k]; g.poly([[V[0] + A[0], V[1] + A[1]], [V[0] + A[0] + B[0], V[1] + A[1] + B[1]], [V[0] + B[0], V[1] + B[1]]], { close: false, color: col, w: 2.4 }); }
  else g.arc(V, r, t0, t1, { color: col, w: 2.8 });
  if (!o.label) return;
  const w = g.fs * (o.size || 1) * (o.label === HALF ? 1.2 : .95), need = a < 170 ? w / Math.tan(a * RAD / 2) + w * .3 : 0, d = Math.min(Math.max(r * g.kx + w, need), 5.2 * g.fs) / g.kx;
  g.text(V[0] + d * Math.cos(mid), V[1] + d * Math.sin(mid), o.label, { fixed: true, anchor: 'm', color: col, bold: true, size: o.size, secret: o.secret });
}
const bis = (u, v) => Math.atan2(u[1] + v[1], u[0] + v[0]), dir = (a, b) => { const d = M.sub(b, a), L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
/** 円の外側に点の名前を置く */
const name = (g, t, th, col, r = M.R) => { const e = g.fs * (1.15 + (t.length > 1 ? 1.1 * Math.abs(Math.cos(th * RAD)) : 0)) / g.kx; g.text((r + e) * Math.cos(th * RAD), (r + e) * Math.sin(th * RAD), t, { fixed: true, anchor: 'm', color: col, bold: true, size: 1.1 }); };
/** 候補の場所を決まった順に見て、線（segs。点は同じ点を2つ）にもほかの文字にも当たらない最初の場所に文字を置く。全部だめなら、いちばん当たりの少ない場所 */
function free(g, t, spots, segs, o = {}) {
  const f = g.fs * (o.size || 1), hw = (o.wide || .72) * f / 2 + 3 * g.u, hh = f * .42 + 3 * g.u; let best = null;
  for (const [x, y] of spots) { let c = 0; const px = g.X(x), py = g.Y(y);
    for (const [p, q] of segs) { const a = [g.X(p[0]), g.Y(p[1])], b = [g.X(q[0]), g.Y(q[1])], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3) + 1; for (let i = 0; i <= n; i++) if (Math.abs(a[0] + (b[0] - a[0]) * i / n - px) < hw && Math.abs(a[1] + (b[1] - a[1]) * i / n - py) < hh) c++; }
    for (const l of g.fixedLab || []) if (Math.abs(l.px - px) < hw + f * .4 && Math.abs(l.py - py) < hh + f * .45) c += 40;
    if (px < hw || px > g.w - hw || py < hh || py > g.h - hh) c += 40;
    if (!best || c < best.c) best = { c, x, y }; if (!c) break; }
  g.text(best.x, best.y, t, { fixed: true, anchor: 'm', bold: true, ...o }); return best;
}
/** 点Vから、向き（度）ds の順に距離 px だけ離れた場所 */
const around = (g, V, px, ds) => ds.map(d => [V[0] + px / g.kx * Math.cos(d * Math.PI / 180), V[1] + px / g.kx * Math.sin(d * Math.PI / 180)]);
const ring = (g, r, center) => { g.circle([0, 0], M.R, { color: '#64748b', w: 2.6 }).arc([0, 0], M.R, r.tA * RAD, r.tB * RAD, { color: C.gold, w: 7 });
  if (center) g.seg([0, 0], r.A, { color: CC, w: 2.4 }).seg([0, 0], r.B, { color: CC, w: 2.4 }); if (center) wedge(g, [0, 0], -Math.PI / 2, r.c, CC, { r: 25, fop: .16, noRight: true }); };

function drawOn(g, s) {
  const r = S(s), { A, B, P, Q, w } = r;
  const po = s.h && w === 'up'; if (po) { g.poly([[0, 0], P, A], { fill: C.sub, fop: .13, color: 'none' }).poly([[0, 0], P, B], { fill: CB, fop: .13, color: 'none' }); g.seg(P, [-P[0], -P[1]], { color: C.sub, w: 2.6, dash: true }).pt(-P[0], -P[1], { r: 4.5, color: C.sub }); if (Math.min(...[A, B].map(X => Math.hypot(X[0] + P[0], X[1] + P[1]))) * g.kx > g.fs * 2) name(g, 'D', r.tP + 180, C.sub); }
  ring(g, r, true);
  if (w === 'arc') { g.seg(Q, A, { color: C.sub, w: 2.4 }).seg(Q, B, { color: C.sub, w: 2.4 }); wedge(g, Q, -Math.PI / 2, r.half, CA, { r: 30, label: HALF, secret: true }); }
  const T = [P[0] + r.u[0], P[1] + r.u[1]], V = [P[0] + r.v[0], P[1] + r.v[1]];
  // 主役の角の2辺をふくむ直線。Pが A（B）に近いほど、直線PA（PB）は接線に近づく
  const la = w === 'A' || (w !== 'B' && !(r.nearB)), lt = (p, q, hot) => g.line(p, q, { color: hot ? CA : C.gray, w: hot ? 3 : 1.4, dash: !hot });
  if (w === 'A' || w === 'B') { lt(P, w === 'A' ? T : V, true); g.seg(A, B, { color: C.ink, w: 4.5 }); g.angle(P, [0, 0], w === 'A' ? T : V, { right: true, color: CC, r: 20, w: 1.8 });
    const d = w === 'A' ? r.u : r.v; g.text(P[0] - d[0] * 1.5, P[1] - d[1] * 1.5, '接線', { color: CA, bold: true, dir: w === 'A' ? 'nw' : 'ne', gap: 6 * g.u }); }
  else { if (w === 'arc' || Math.min(Math.abs(r.p), Math.abs(((r.p + r.c) % 360 + 540) % 360 - 180)) <= 45) la ? lt(P, A, true) : lt(P, B, true); g.seg(P, A, { color: C.ink, w: 4.5 }).seg(P, B, { color: C.ink, w: 4.5 }); }
  if (w === 'arc') { wedge(g, P, bis(dir(P, A), dir(P, B)), r.apb, CB, { r: 24 }); }
  wedge(g, P, bis(r.u, r.v), r.half, CA, { r: 40, label: w === 'arc' ? '' : HALF, secret: true }); // 弧の上では、同じ色の∠AQBにだけ文字
  // 名前：近いときは円周にそってずらす
  const p = r.p, back = ((p + r.c) % 360 + 540) % 360 - 180, G = 15; let tn = r.tP; if (Math.abs(p) < G) tn = r.tA - Math.sign(p) * G; else if (Math.abs(back) < G) tn = r.tB - Math.sign(back) * G;
  if (w === 'A') name(g, 'P=A', r.tA, CA); else name(g, 'A', r.tA, C.ink); if (w === 'B') name(g, 'P=B', r.tB, CA); else name(g, 'B', r.tB, C.ink);
  if (w === 'arc') { name(g, 'Q', 90, C.sub); g.pt(...Q, { r: 5, color: C.sub }); }
  g.pt(...A, { r: 5.5 }).pt(...B, { r: 5.5 }).pt(0, 0, { r: 5, color: CC }).pt(...P, { r: 9.5, color: CA });
  if (w === 'up' || w === 'arc') name(g, 'P', tn, CA);
  const Z = [0, 0], segs = [[Z, Z], [Z, A], [Z, B], ...(w === 'A' || w === 'B' ? [[A, B]] : [[P, A], [P, B]]), ...(w === 'arc' ? [[Q, A], [Q, B]] : []), ...(po ? [[P, [-P[0], -P[1]]]] : [])], th = Math.min(r.half - 12, 32);
  free(g, 'θ', around(g, Z, 25 * g.u + g.fs * (r.c < 60 ? 1.5 : .85), [-90, -90 - th, -90 + th]), segs, { color: CC, wide: .5 });
  free(g, 'O', [...around(g, Z, 7 * g.u + g.fs * .75, [90, 45, 135, 0, 180]), ...around(g, Z, 7 * g.u + g.fs * 1.2, [62, 118])], segs, { color: CC });
}
function drawOff(g, s) {
  const r = S(s), { A, B, P, Q, w } = r; ring(g, r);
  g.seg(A, B, { color: C.gray, w: 1.6 });
  if (w !== 'on') { g.poly(w === 'in' ? [A, Q, B, P] : [A, P, B, Q], { fill: C.sub, fop: .12, color: 'none' }); g.seg(Q, A, { color: C.sub, w: 2.4, dash: true }).seg(Q, B, { color: C.sub, w: 2.4, dash: true }); }
  g.seg(P, A, { color: C.ink, w: 4.5 }).seg(P, B, { color: C.ink, w: 4.5 });
  const bp = bis(dir(P, A), dir(P, B)), bq = bis(dir(Q, A), dir(Q, B)), col = w === 'on' ? CA : w === 'in' ? C.max : CB, tQ = Math.atan2(Q[1], Q[0]) / RAD;
  if (w !== 'on') wedge(g, Q, bq, r.half, CA, { r: w === 'out' ? 24 : 28 });
  wedge(g, P, bp, r.apb, col, { r: 36 });
  // 文字：円の外へ出せる点は円の外、あとは角の印の先（A,B の側）。線に当たるときだけ別の側
  const segs = [[A, B], [P, A], [P, B], [Q, A], [Q, B], [P, P], [Q, Q]], o = { size: 1.1 }, tip = (V, d, k) => around(g, V, k * g.u + g.fs * 1.05, [d / RAD])[0], ds = [90, s.f > 90 ? 180 : 0, s.f > 90 ? 0 : 180];
  if (w === 'on') name(g, 'P=Q', tQ, CA);
  else if (w === 'in') { name(g, 'Q', tQ, CA); free(g, 'P', [tip(P, bp, 36), ...around(g, P, 10 * g.u + g.fs * .95, ds)], segs, { ...o, color: col }); }
  else { g.text(...around(g, P, 10 * g.u + g.fs * .95, [Math.atan2(P[1], P[0]) / RAD])[0], 'P', { ...o, fixed: true, anchor: 'm', bold: true, color: col }); free(g, 'Q', [tip(Q, bq, 24), ...around(g, Q, g.fs * 1.7, ds.slice(1))], segs, { ...o, color: CA }); }
  name(g, 'A', r.tA, C.ink); name(g, 'B', r.tB, C.ink);
  g.pt(...A, { r: 5.5 }).pt(...B, { r: 5.5 }).pt(...Q, { r: 5.5, color: CA }).pt(...P, { r: 9.5, color: col });
}
MA.define({
  id: 'mA-inscribed-angle', subject: 'A', unit: '図形の性質',
  title: '円周角と内接四角形・接弦定理',
  lead: '点 $\\mathrm{P}$ を円周にそって動かし、$\\mathrm{A}$ を<b>通り越して</b>みよう。変わる角と、変わらない角はどれだろう。',
  problem: s => s.mode === 'on' ? '円 $\\mathrm{O}$ の弧 $\\mathrm{AB}$ の中心角を $\\theta$ とする。$\\mathrm{A},\\ \\mathrm{B}$ 以外の円周上の点 $\\mathrm{P}$ が、この弧の上にないときとあるときの $\\angle\\mathrm{APB}$ を $\\theta$ で表せ。'
    : '円周上に3点 $\\mathrm{A},\\ \\mathrm{B},\\ \\mathrm{Q}$ がある。直線 $\\mathrm{AB}$ について $\\mathrm{Q}$ と同じ側に点 $\\mathrm{P}$ をとるとき、$\\angle\\mathrm{APB}$ と $\\angle\\mathrm{AQB}$ の大小を調べよ。',
  vary: s => s.mode === 'on' ? '$\\mathrm{P}$ の位置と、$\\theta$（太い弧 $\\mathrm{AB}$ の中心角）' : '$\\mathrm{P}$ の位置（遠さと方向）と、弧 $\\mathrm{AB}$ の中心角',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '点 $\\mathrm{P}$', init: 'on', options: [['on', '円周上'], ['off', '円の内と外']] },
    { key: 'p', label: '$\\mathrm{P}$ の位置', name: 'Pの位置', min: -180, max: 180, step: 1, init: 85, marks: [[0, 'A']], show: v => `${v}^\\circ`, when: s => s.mode === 'on' },
    { key: 'c', label: '$\\theta$', name: '中心角', min: 40, max: 320, step: 10, init: 110, marks: [[180, '半円']], show: v => `${v}^\\circ`, when: s => s.mode === 'on' },
    { key: 'k', label: '$\\mathrm{P}$ の遠さ', name: '遠さ', min: .4, max: 1.3, step: .05, init: .7, marks: [[1, '円周']], when: s => s.mode === 'off' },
    { key: 'f', label: '$\\mathrm{P}$ の方向', name: 'Pの方向', min: 40, max: 140, step: 5, init: 75, marks: [[90, '真上']], show: v => `${v}^\\circ`, when: s => s.mode === 'off' },
    { key: 'e', label: '弧 $\\mathrm{AB}$ の中心角', name: '中心角', min: 40, max: 220, step: 10, init: 110, marks: [[180, '半円']], show: v => `${v}^\\circ`, when: s => s.mode === 'off' },
    { key: 'h', type: 'toggle', label: '直線 $\\mathrm{PO}$ を引く', init: false, when: s => s.mode === 'on' && S(s).w === 'up' },
    { key: 'g', type: 'toggle', label: '角の大きさをグラフにする', init: false, when: s => s.mode === 'off' }
  ],
  layout: 'row',
  plots: [
    { ratio: .92, view: s => s.mode === 'on' ? { x: [-3.7, 3.7], y: [-3.75, 3.75], equal: true } : { x: [-3.8, 3.8], y: [-3.7, 5.3], equal: true },
      draw(g, s) { (s.mode === 'on' ? drawOn : drawOff)(g, s); },
      handles: s => { const r = S(s); return [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y) => {
        if (s.mode === 'on') { if (Math.hypot(x, y) < .2) return {}; let p = Math.round(r.tA - Math.atan2(y, x) / RAD); p = ((p + 180) % 360 + 360) % 360 - 180; const b = r.c > 180 ? 360 - r.c : -r.c; if (Math.abs(p) <= 2) p = 0; if (Math.abs(p - b) <= 2) p = b; return { p }; }
        const dx = x - r.M[0], dy = y - r.M[1], f = MA.clamp(Math.atan2(Math.max(dy, .01), dx) / RAD, 40, 140), F = Math.round(f / 5) * 5; return { f: F, k: MA.clamp(Math.hypot(dx, dy) / M.off(s.e, F, 1).L, .4, 1.3) }; } }]; } },
    { ratio: .6, when: s => s.g && s.mode === 'off', title: '縦軸は $\\angle\\mathrm{APB}$ の大きさ',
      view: { x: [.3, 1.36], y: [-22, 200], pad: [14, 16, 12, 10] }, draw(g, s) {
        const r = S(s), tx = (x, y, t, col, d) => g.text(x, y, t, { color: col, bold: true, dir: d });
        g.axes({ x: '', y: '', origin: false, xticks: [[1, '円周']], yticks: false }).seg([.36, r.half], [1.34, r.half], { color: CA, w: 2.6, dash: true });
        const F = k => M.off(s.e, s.f, k).apb; g.fn(F, { from: .4, to: 1, color: C.max, w: 5 }).fn(F, { from: 1, to: 1.3, color: CB, w: 5 }).seg([1, 0], [1, 180], { color: C.gray, w: 1.2, dash: true });
        g.text(.42, r.half, '∠AQB', { color: CA, bold: true, dir: 'se' });
        const col = r.w === 'on' ? CA : r.w === 'in' ? C.max : CB; g.seg([s.k, 0], [s.k, r.apb], { color: col, w: 2, dash: true }).pt(s.k, r.apb, { r: 9, color: col }); if (r.w !== 'on') tx(s.k, r.apb, '∠APB', col, 'ne');
    } }
  ],
  readout: s => { const r = S(s);
    if (s.mode === 'off') return [['$\\angle\\mathrm{APB}$', deg(r.apb), r.w === 'on' ? CA : r.w === 'in' ? C.max : CB], ['$\\angle\\mathrm{AQB}$', deg(r.half), CA]];
    return [['$\\angle\\mathrm{APB}$', r.apb === null ? '決まらない（$\\mathrm{P}$ が重なる）' : deg(r.apb), r.w === 'arc' ? CB : CA], ...(r.w === 'up' ? [] : [[r.w === 'arc' ? '$\\angle\\mathrm{AQB}$' : '接線と弦 $\\mathrm{AB}$ の角', deg(r.half), CA]])]; },
  cases: s => { const w = S(s).w, P = '$\\angle\\mathrm{APB}', Q = '\\angle\\mathrm{AQB}$', T = '\\theta/2$';
    return s.mode === 'off' ? [{ when: '$\\mathrm{P}$ が円の内部', then: P + '>' + Q, on: w === 'in' }, { when: '$\\mathrm{P}$ が円周上', then: P + '=' + Q, on: w === 'on' }, { when: '$\\mathrm{P}$ が円の外部', then: P + '<' + Q, on: w === 'out' }]
      : [{ when: '弧 $\\mathrm{AB}$ の上にない', then: P + '=' + T, on: w === 'up' }, { when: '$\\mathrm{A}$ か $\\mathrm{B}$ に一致', then: '接線と弦の角 $=' + T, on: w === 'A' || w === 'B' }, { when: '弧 $\\mathrm{AB}$ の上', then: P + '=180^\\circ-' + T, on: w === 'arc' }]; },
  points: [
    '<b>円周角の定理</b>：円周角は、同じ弧に対する中心角の半分。',
    '<b>内接四角形</b>：対角の和は $180^\\circ$。外角は、それと隣り合う内角の対角に等しい。',
    '<b>接弦定理</b>：接線と弦の角は、その角の内部にある弧に対する円周角に等しい。',
    '<b>円周角の定理の逆</b>：同じ側にあって角が等しければ、4点は1つの円周上。'
  ],
  exercises: [
    { level: '基本', q: '中心 $\\mathrm{O}$ の円周上に2点 $\\mathrm{A},\\mathrm{B}$ があり、$\\angle\\mathrm{AOB}=146^\\circ$ である。長いほうの弧 $\\mathrm{AB}$ の上に点 $\\mathrm{P}$、短いほうの弧 $\\mathrm{AB}$ の上に点 $\\mathrm{Q}$ をとる。$\\angle\\mathrm{APB}$ と $\\angle\\mathrm{AQB}$ を求めよ。', hint: 'それぞれ、自分を含まないほうの弧を見る。',
      a: '$\\angle\\mathrm{APB}=\\dfrac{146^\\circ}{2}=73^\\circ$。<br>$\\mathrm{Q}$ が見る弧の中心角は $360^\\circ-146^\\circ=214^\\circ$ なので $\\angle\\mathrm{AQB}=\\dfrac{214^\\circ}{2}=107^\\circ$（$73^\\circ+107^\\circ=180^\\circ$ で確かめられる）。' },
    { level: '基本', q: '円に内接する四角形 $\\mathrm{ABCD}$ で、$\\angle\\mathrm{A}=(3x+10)^\\circ$、$\\angle\\mathrm{B}=(x+35)^\\circ$、$\\angle\\mathrm{C}=(2x+20)^\\circ$ である。$x$ の値と $\\angle\\mathrm{D}$ を求めよ。', hint: '向かい合う角は $\\mathrm{A}$ と $\\mathrm{C}$、$\\mathrm{B}$ と $\\mathrm{D}$。',
      a: '$(3x+10)+(2x+20)=180$ から $x=30$。<br>$\\angle\\mathrm{B}=65^\\circ$ なので $\\angle\\mathrm{D}=180^\\circ-65^\\circ=115^\\circ$。' },
    { level: '標準', q: '$\\mathrm{AB}=\\mathrm{AC}$ の三角形 $\\mathrm{ABC}$ が円に内接している。$\\mathrm{A}$ における接線と弦 $\\mathrm{AB}$ のつくる鋭角が $52^\\circ$ のとき、$\\angle\\mathrm{BAC}$ を求めよ。また、この接線が辺 $\\mathrm{BC}$ と平行であることを示せ。', hint: '接弦定理で $52^\\circ$ と等しい角を探す。',
      a: '接弦定理から $\\angle\\mathrm{ACB}=52^\\circ$。$\\mathrm{AB}=\\mathrm{AC}$ より $\\angle\\mathrm{ABC}=52^\\circ$。よって $\\angle\\mathrm{BAC}=180^\\circ-2\\times52^\\circ=76^\\circ$。<br>接線と $\\mathrm{AB}$ の角と $\\angle\\mathrm{ABC}$ は錯角の位置にあり、どちらも $52^\\circ$ で等しいから、接線と $\\mathrm{BC}$ は平行。' },
    { level: '標準', q: '四角形 $\\mathrm{ABCD}$ で、$\\angle\\mathrm{BAC}=\\angle\\mathrm{BDC}=41^\\circ$、$\\angle\\mathrm{CAD}=28^\\circ$ である。$\\angle\\mathrm{BCD}$ を求めよ。', hint: '$\\mathrm{A}$ と $\\mathrm{D}$ は直線 $\\mathrm{BC}$ の同じ側にある。',
      a: '$\\mathrm{A},\\mathrm{D}$ は直線 $\\mathrm{BC}$ の同じ側にあり $\\angle\\mathrm{BAC}=\\angle\\mathrm{BDC}$ だから、円周角の定理の逆より4点 $\\mathrm{A},\\mathrm{B},\\mathrm{C},\\mathrm{D}$ は1つの円周上にある。<br>対角の和から $\\angle\\mathrm{BCD}=180^\\circ-\\angle\\mathrm{BAD}=180^\\circ-(41^\\circ+28^\\circ)=111^\\circ$。' },
    { level: '発展', q: '座標平面に $\\mathrm{A}(2,0)$、$\\mathrm{B}(8,0)$ がある。点 $\\mathrm{P}$ が $y$ 軸の $y>0$ の部分を動くとき、$\\angle\\mathrm{APB}$ が最大になる $\\mathrm{P}$ の座標を求めよ。', hint: '$\\mathrm{A},\\mathrm{B}$ を通り $y$ 軸に接する円をかく。接点以外の $y$ 軸上の点は、円の内側か外側か。',
      a: '$\\mathrm{A},\\mathrm{B}$ を通る円の中心は直線 $x=5$ の上にある。$y$ 軸に接するとき半径は $5$ なので、中心を $(5,t)$（$t>0$）とすると $3^2+t^2=5^2$ から $t=4$。接点は $(0,4)$。<br>$y$ 軸の $y>0$ の部分にあるほかの点はすべてこの円の外側にあるから、$\\angle\\mathrm{APB}$ は接点での円周角より小さい。よって $\\mathrm{P}(0,4)$。' }
  ]
});
})();
