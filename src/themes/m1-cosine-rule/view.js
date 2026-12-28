(() => {
const { C, num } = MA, M = MA.math['m1-cosine-rule'];
const bc = s => ({ b: +s.k[0], c: +s.k[1] }), T = s => M.tri(s.t, +s.k[0], +s.k[1]), COL = { b: C.main, c: C.min }, CX = C.max, CA = C.accent;
const cos = r => r.kind === 'obtuse' ? '-bc cos A' : 'bc cos A', EMPTY = '#94a3b8';
const uni = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
const cen = q => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
const orange = (g, q) => g.poly(q, { fill: CX, fop: .55, color: CX, w: 2.4 });
/** 頂点の名前を、三角形の外（2辺の二等分線の反対）に置く */
const vname = (g, V, P, Q, t, col, px) => { const u = uni(V, P), v = uni(V, Q), l = uni([0, 0], [-(u[0] + v[0]), -(u[1] + v[1])]); g.text(V[0] + l[0] * px / g.kx, V[1] + l[1] * px / g.kx, t, { fixed: true, anchor: 'm', color: col, bold: true, size: 1.1 }); };
function drawTri(g, s) {
  const r = T(s), m = M.steps(s.m), f = g.fs, acute = r.kind === 'acute';
  g.poly(M.square(r, 'a'), { color: C.ink, w: 2.4 }).seg(r.D, [0, -r.a], { color: EMPTY, w: 1.8, dash: true });
  for (const k of 'cb') { const q = M.rest(r, k); g.poly(M.square(r, k), { color: COL[k], w: 2 }); if (q && (acute || m[k] === 1)) orange(g, q); }
  g.poly([r.A, r.B, r.C], { fill: '#f1f5f9', fop: 1, color: 'none' });
  g.seg(r.A, r.D, { color: EMPTY, w: 1.8, dash: true }); if (acute) g.seg(r.C, r.F, { color: EMPTY, w: 1.8, dash: true }).seg(r.B, r.E, { color: EMPTY, w: 1.8, dash: true });
  for (const k of 'cb') g.poly(M.moved(r, k, m[k]), { fill: COL[k], fop: .42, color: COL[k], w: 2.4 });
  g.angle(r.A, r.B, r.C, { color: CA, r: 24, w: 3, right: r.kind === 'right' });
  g.seg(r.A, r.B, { color: COL.c, w: 5 }).seg(r.A, r.C, { color: COL.b, w: 5 }).seg(r.B, r.C, { color: C.ink, w: 5 });
  g.side(r.A, r.B, 'c', { from: r.C, at: .7, color: COL.c, bold: true, size: 1.1 }).side(r.A, r.C, 'b', { from: r.B, at: .7, color: COL.b, bold: true, size: 1.1 }).side(r.B, r.C, 'a', { from: r.A, at: r.c >= r.b ? .25 : .75, color: C.ink, bold: true, size: 1.1 });
  vname(g, r.A, r.B, r.C, 'A', CA, f * 1.55); vname(g, r.B, r.A, r.C, 'B', C.ink, f * 1.1); vname(g, r.C, r.A, r.B, 'C', C.ink, f * 1.1);
  g.pt(...r.B, { r: 5 }).pt(...r.C, { r: 5 }).pt(...r.A, { r: 9, color: CA });
}
/** 取り出して並べる図の置き方。縦長の枠では2段、横長の枠では1段 */
const place = (s0, w, h) => {
  const s = bc(s0);
  const A = Math.sqrt(M.tri(125, s.b, s.c).a2), up = Math.max(s.b, s.c) * .574, tall = w < h * 1.4;
  if (tall) { const y = 1.6, W = s.b + s.c + 1.4; return { tall, b: [0, y], c: [s.b + 1.4, y], a: [Math.max(0, (W - A) / 2), 0], view: { x: [-2.7, Math.max(W, A) + 2.7], y: [-A - .2, y + Math.max(s.b, s.c) + up + .2] } }; }
  return { tall, b: [0, 0], c: [s.b + 1.2, 0], a: [s.b + s.c + 3.2, null], view: { x: [-.2, s.b + s.c + 3.4 + A], y: [-1.7, Math.max(A, Math.max(s.b, s.c) + up) + .2] } };
};
function drawOut(g, s) {
  const r = T(s), m = M.steps(s.m), P = place(s, g.w, g.h), nm = (x, y, t, o) => g.text(x, y, t, { fixed: true, anchor: 'm', bold: true, size: 1.2, ...o });
  for (const k of 'bc') { // 幅 k、高さ k の正方形。上の帯が注目の長方形（鈍角なら上へはみ出す）
    const [x, y] = P[k], L = r[k], q = M.part(r, k), H = q.k * (1 - m[k]), o = Math.abs(r.r) / L;
    if (H > 1e-9) g.rect(x, y, L, H, { fill: COL[k], fop: .42, color: 'none' });
    if (o > 1e-9) {
      r.r > 0 ? orange(g, [[x, y + q.k], [x + L, y + q.k], [x + L, y + L], [x, y + L]]) : g.rect(x, y + L, L, o, { fill: CX, fop: .12, color: CX, w: 2.4, dash: true });
      const yc = y + (r.r > 0 ? L - o / 2 : L + o / 2); if (o * g.ky > g.fs * 1.15) nm(x + L / 2, yc, cos(r), { size: 1, color: C.ink });
      if (P.tall && o * g.ky > g.fs * .5) g.text(k === 'b' ? x : x + L, yc, `${r.r > 0 ? '' : '-'}${k === 'b' ? 'c' : 'b'} cos A`, { fixed: true, anchor: k === 'b' ? 'r' : 'l', dx: (k === 'b' ? -7 : 7) * g.u, color: CX, size: .9 });
    }
    g.rect(x, y, L, L, { color: COL[k], w: 2.6 }); nm(x + L / 2, y, `${k}^{2}`, { color: COL[k], dy: g.fs * .95 });
  }
  if (!P.tall) nm(r.b + .6, r.b / 2, '+', { color: C.ink });
  const [x, y0] = P.a, top = y0 ?? r.a, cut = x + r.BD;
  for (const [k, x0, w] of [['c', x, r.BD], ['b', cut, r.DC]]) {
    const q = M.part(r, k), full = r.a * q.k / q.W, H = full * m[k]; if (H > 1e-9) g.rect(x0, top - H, w, H, { fill: COL[k], fop: .42, color: COL[k], w: 1.6 });
    if (r.kind === 'obtuse' && m[k] === 1) { orange(g, [[x0, top - r.a], [x0 + w, top - r.a], [x0 + w, top - full], [x0, top - full]]); if ((r.a - full) * g.ky > g.fs * 1.15 && w * g.kx > g.fs * 4.4) nm(x0 + w / 2, top - (r.a + full) / 2, '-bc cos A', { size: 1, color: C.ink }); }
  }
  g.seg([cut, top], [cut, top - r.a], { color: EMPTY, w: 1.8, dash: true }).rect(x, top - r.a, r.a, r.a, { color: C.ink, w: 2.6 });
  P.tall ? nm(x, top, 'a^{2}', { anchor: 'r', dx: -8 * g.u, dy: g.fs * .8 }) : nm(x + r.a / 2, 0, 'a^{2}', { dy: g.fs * .95 });
}
const val = v => Number.isInteger(MA.round(v, 9)) ? `$${num(v)}$` : `約 $${num(v)}$`;
const move = s => { const r = T(s); return [{ x: r.A[0], y: r.A[1], name: 'A', move: (x, y) => ({ t: M.angleOf(y, r.b, r.c) }) }]; };
MA.define({
  id: 'm1-cosine-rule', subject: '1', unit: '図形と計量',
  title: '余弦定理と三平方の定理',
  lead: '$b^2$ と $c^2$ の正方形を切って $a^2$ の正方形へ移すと、面積 $bc\\cos A$ の長方形がちょうど2つ残る。角 $A$ が $90^\\circ$ なら残りは消える。',
  problem: '$\\mathrm{BC}=a,\\ \\mathrm{CA}=b,\\ \\mathrm{AB}=c$ の $\\triangle\\mathrm{ABC}$ で、$a^2$ を $b,\\ c,\\ A$ で表せ。また、$a^2$ と $b^2+c^2$ の大小を $A$ の大きさで場合分けせよ。',
  vary: '角 $A$（$55^\\circ$〜$125^\\circ$）、2辺 $b,\\ c$ の組、$a^2$ に移した面積',
  params: [
    { key: 't', label: '$A$', name: '角A', min: 55, max: 125, step: 5, init: 60, marks: [[60, '60°'], [90, '90°'], [120, '120°']], show: v => `${v}^\\circ` },
    { key: 'm', label: '移した面積', name: '移した面積', min: 0, max: 2, step: .02, init: 0, marks: [[0, 'はじめ'], [1, 'c²まで'], [2, 'b²も']], show: (v, s) => { const o = s.t < 90; return v === 0 ? '0' : v % 1 ? '\\cdots' : v < 2 ? (o ? 'ca\\cos B' : 'c^2') : o ? 'a^2' : 'b^2+c^2'; } },
    { key: 'k', type: 'choice', label: '$b,\\ c$', init: '56', options: ['56', '65', '55', '45'].map(k => [k, `$${k[0]},\\ ${k[1]}$`]) }
  ],
  layout: 'row',
  plots: [
    { ratio: .74, title: '3辺の上の正方形', view: s => { const f = M.frame(+s.k[0], +s.k[1]); return { x: [f.x[0] - .2, f.x[1] + .2], y: [f.y[0] - .2, f.y[1] + .2], equal: true, pad: [6, 6, 6, 6] }; }, draw: drawTri, handles: move },
    { ratio: .46, title: '正方形を取り出して並べる', view: (s, w, h) => ({ ...place(s, w, h).view, equal: true, pad: [6, 6, 6, 6] }), draw: drawOut }
  ],
  table: (s, on) => { const r = T(s); return {
    rows: [['$b^2+c^2$', `$${r.b ** 2}+${r.c ** 2}=${r.S}$`], ['$a^2$', val(r.a2)],
      ['', { calc: 'diff', label: '$(b^2+c^2)-a^2$', value: val(r.S - r.a2) }], [{ acute: '残り2つ', right: '残りなし', obtuse: '不足2つ' }[r.kind], { calc: 'rect', label: '$2bc\\cos A$', value: val(r.d) }]],
    note: on('diff') && on('rect') ? '$b^2+c^2-a^2=2bc\\cos A$' : '' }; },
  cases: s => { const k = T(s).kind; return [
    { when: '$A$ が鋭角', then: '$\\cos A>0$ で $a^2<b^2+c^2$', on: k === 'acute' },
    { when: '$A$ が直角', then: '$\\cos A=0$ で $a^2=b^2+c^2$', on: k === 'right' },
    { when: '$A$ が鈍角', then: '$\\cos A<0$ で $a^2>b^2+c^2$', on: k === 'obtuse' }]; },
  points: [
    '余弦定理：$a^2=b^2+c^2-2bc\\cos A$（$A$ は2辺 $b,\\ c$ の<b>間の角</b>）',
    '$A=90^\\circ$ のとき $\\cos A=0$ で、<b>三平方の定理</b>になる。',
    '$A$ が鋭角なら $a^2<b^2+c^2$、鈍角なら $a^2>b^2+c^2$。逆も成り立つ。'
  ],
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ で ${b=3},\\ {c=2\\sqrt2},\\ {A=45^\\circ}$ のとき、$a$ を求めよ。', hint: '間の角が分かっているので、$a^2$ の式にそのまま代入する。',
      a: '<p>$a^2=3^2+(2\\sqrt2)^2-2\\cdot3\\cdot2\\sqrt2\\cdot\\dfrac{\\sqrt2}{2}=9+8-12=5$</p><p>$a>0$ だから $a=\\sqrt5$。</p>' },
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ で ${a=\\sqrt{19}},\\ {b=2},\\ {c=3}$ のとき、$A$ を求めよ。', hint: '$19$ と $2^2+3^2$ を比べると、鋭角か鈍角かが先に分かる。',
      a: '<p>$\\cos A=\\dfrac{b^2+c^2-a^2}{2bc}=\\dfrac{4+9-19}{2\\cdot2\\cdot3}=-\\dfrac12$</p><p>よって $A=120^\\circ$。$19>13$ なので鈍角になることとも合う。</p>' },
    { level: '標準', q: '3辺の長さが $4,\\ 6,\\ x$ の三角形が<b>鈍角三角形</b>になるような、$x$ の値の範囲を求めよ。', hint: 'まず三角形ができる条件。次に、最大の辺が $6$ のときと $x$ のときに分ける。',
      a: '<p>三角形ができる条件は $6-4<x<6+4$、つまり $2<x<10$。</p><p>最大の辺が $6$（$x\\leqq 6$）のとき：$6^2>4^2+x^2$ から $x^2<20$。よって $2<x<2\\sqrt5$。</p><p>最大の辺が $x$（$x>6$）のとき：$x^2>4^2+6^2=52$。よって $2\\sqrt{13}<x<10$。</p><p>答え：$2<x<2\\sqrt5,\\ 2\\sqrt{13}<x<10$</p>' },
    { level: '標準', q: '$\\mathrm{AB}=7,\\ \\mathrm{BC}=8,\\ \\mathrm{CA}=5$ の $\\triangle\\mathrm{ABC}$ で、辺 $\\mathrm{BC}$ の中点を $\\mathrm{M}$ とする。$\\cos B$ と線分 $\\mathrm{AM}$ の長さを求めよ。', hint: '$\\angle\\mathrm{B}$ は $\\triangle\\mathrm{ABC}$ と $\\triangle\\mathrm{ABM}$ に共通。',
      a: '<p>$\\triangle\\mathrm{ABC}$ で $\\cos B=\\dfrac{7^2+8^2-5^2}{2\\cdot7\\cdot8}=\\dfrac{88}{112}=\\dfrac{11}{14}$</p><p>$\\triangle\\mathrm{ABM}$ で $\\mathrm{BM}=4$ だから</p><p>$\\mathrm{AM}^2=7^2+4^2-2\\cdot7\\cdot4\\cdot\\dfrac{11}{14}=65-44=21$</p><p>よって $\\mathrm{AM}=\\sqrt{21}$。</p>' },
    { level: '発展', q: '円に内接する四角形 $\\mathrm{ABCD}$ で $\\mathrm{AB}=5,\\ \\mathrm{BC}=6,\\ \\mathrm{CD}=5,\\ \\mathrm{DA}=1$ のとき、$\\angle\\mathrm{B}$ の大きさと対角線 $\\mathrm{AC}$ の長さを求めよ。', hint: '$\\angle\\mathrm{D}=180^\\circ-\\angle\\mathrm{B}$。$\\mathrm{AC}^2$ を2通りに表す。',
      a: '<p>$\\triangle\\mathrm{ABC}$ で $\\mathrm{AC}^2=25+36-60\\cos B=61-60\\cos B$</p><p>$\\triangle\\mathrm{ACD}$ で $\\cos D=\\cos(180^\\circ-B)=-\\cos B$ だから $\\mathrm{AC}^2=25+1+10\\cos B=26+10\\cos B$</p><p>等しいとおくと $70\\cos B=35$、$\\cos B=\\dfrac12$。よって $\\angle\\mathrm{B}=60^\\circ$。</p><p>$\\mathrm{AC}^2=61-30=31$ から $\\mathrm{AC}=\\sqrt{31}$。</p>' }
  ],
  thumb: { t: 60, m: 2 }, thumbPlot: 0
});
})();
