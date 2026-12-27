(() => {
const { C, num } = MA, M = MA.math['m1-cosine-rule'], RAD = Math.PI / 180;
const T = s => M.tri(s.t, s.b, s.c), CA = C.accent, CB = C.main, CC = C.min, CX = C.max, n2 = v => num(v, 2);
const uni = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
/** ∠A の印 */
const angA = (g, r) => { const u = g.kx / g.u; g.angle(r.A, r.B, r.C, { color: CA, r: Math.min(30, r.b * u * .3, r.c * u * .3, r.b * r.c * Math.sin(r.t * RAD) / r.a * u * .8), w: 3, right: r.kind === 'right' }); };
/** 頂点の名前を、三角形の外（2辺の二等分線の反対）へ px だけ離して置く */
const vname = (g, V, P, Q, t, col, px, size = 1.1) => {
  const u = uni(V, P), v = uni(V, Q); let l = [-(u[0] + v[0]), -(u[1] + v[1])]; const L = Math.hypot(...l); l = L < 1e-6 ? [0, -1] : [l[0] / L, l[1] / L];
  g.text(V[0] + l[0] * px / g.kx, V[1] + l[1] * px / g.kx, t, { fixed: true, anchor: 'm', color: col, bold: true, size });
};
function drawSq(g, s) {
  const r = T(s), q = M.squares(r), f = g.fs;
  [['c', CC, .15], ['b', CB, .15], ['a', CX, .22]].forEach(([k, col, o]) => g.poly(q[k], { fill: col, fop: o, color: col, w: 2 }));
  g.poly([r.A, r.B, r.C], { fill: '#ffffff', fop: 1, color: 'none' });
  angA(g, r);
  g.seg(r.A, r.B, { color: CC, w: 5 }).seg(r.A, r.C, { color: CB, w: 5 }).seg(r.B, r.C, { color: CX, w: 5 });
  const lab = (k, v, col) => {
    const o = mid(q[k][0], q[k][2]), t = `${k}^{2}`, L = Math.sqrt(v) * g.kx;
    if (L > f * 1.8) g.text(...o, t, { fixed: true, anchor: 'm', color: col, bold: true, size: L > f * 4 ? 1.4 : 1 });
    else { const m = mid(q[k][0], q[k][1]), e = uni(m, o), d = L + f * (.7 + .4 * Math.abs(e[0])); g.text(m[0] + e[0] * d / g.kx, m[1] + e[1] * d / g.kx, t, { fixed: true, anchor: 'm', color: col, bold: true }); }
  };
  lab('b', s.b ** 2, CB); lab('c', s.c ** 2, CC); lab('a', r.a2, CX);
  const px = f * 1.05; // 角が開くと2つの正方形の間がせまくなるので、A の名前は c² の正方形の中へ移す
  if (r.t > 120) g.text(0, 0, 'A', { fixed: true, anchor: 'm', dx: f * .75, dy: f * .85, color: CA, bold: true }); else vname(g, r.A, r.B, r.C, 'A', CA, px);
  vname(g, r.B, r.A, r.C, 'B', C.ink, px); vname(g, r.C, r.A, r.B, 'C', C.ink, px);
  g.pt(...r.B, { r: 5 }).pt(...r.C, { r: 9, color: CA }).pt(...r.A, { r: 6 });
}
/** 下に置く寸法の線 */
const dim = (g, x1, x2, row, t, col) => {
  const y = -(g.fs * (2.1 + row * 2.05)) / g.ky, k = 5 * g.u / g.ky, w = g.fs * .29 * t.replace(/[_{}^]/g, '').length / g.kx, m = MA.clamp((x1 + x2) / 2, g.x0 + w, g.x1 - w);
  g.seg([x1, y], [x2, y], { color: col, w: 3 }).seg([x1, y - k], [x1, y + k], { color: col, w: 3 }).seg([x2, y - k], [x2, y + k], { color: col, w: 3 });
  g.text(m, y, t, { fixed: true, anchor: 'm', dy: g.fs * .95, color: col, bold: true });
};
function drawPerp(g, s) {
  const r = T(s), f = g.fs, x = r.C[0], onA = Math.abs(x) < 1e-9, onB = Math.abs(x - r.c) < 1e-9;
  if (x < 0) g.seg(r.H, r.A, { color: C.gray, w: 2, dash: true }); if (x > r.c) g.seg(r.B, r.H, { color: C.gray, w: 2, dash: true });
  g.poly([r.H, r.B, r.C], { fill: C.sub, fop: .16, color: 'none' }).poly([r.A, r.B, r.C], { fill: CX, fop: .07, color: 'none' });
  if (!onA && !onB) g.angle(r.H, r.C, x > r.c / 2 ? r.A : r.B, { right: true, color: C.gray, r: Math.min(16, r.h * g.ky / g.u * .4), w: 2 });
  if (!onA && !onB) g.seg(r.C, r.H, { color: C.sub, w: 3.5, dash: true });
  angA(g, r);
  g.seg(r.A, r.B, { color: CC, w: 5 }).seg(r.A, r.C, { color: CB, w: 5 }).seg(r.B, r.C, { color: CX, w: 5 });
  // 辺の名前は、垂線の足 H と反対の側に置く
  const nm = (P, Q, sgn, t, col, at = .5) => { const u = uni(P, Q), m = [P[0] + (Q[0] - P[0]) * at, P[1] + (Q[1] - P[1]) * at], n = [-u[1] * sgn, u[0] * sgn], k = f * (.95 + .27 * t.length * Math.abs(n[0])) / g.kx; g.text(m[0] + n[0] * k, m[1] + n[1] * k, t, { fixed: true, anchor: 'm', color: col, bold: true }); };
  nm(r.A, r.C, 1, 'b', CB); nm(r.B, r.C, -1, 'a', CX);
  g.text(...r.A, 'A', { fixed: true, anchor: 'm', dy: f * .95, dx: x < 0 ? f * .3 : -f * .5, color: CA, bold: true }).text(...r.B, 'B', { fixed: true, anchor: 'm', dy: f * .95, dx: x > r.c ? -f * .3 : f * .5, color: C.ink, bold: true });
  g.text(...r.C, 'C', { fixed: true, anchor: 'm', dy: -f * 1.05, color: C.ink, bold: true });
  if (!onA && !onB && Math.min(Math.abs(x), Math.abs(x - r.c)) * g.kx > f * 1.5) g.text(...r.H, 'H', { fixed: true, anchor: 'm', dy: f * .95, color: C.sub, bold: true });
  if (!onA) dim(g, Math.min(0, x), Math.max(0, x), 0, `AH=${x < 0 ? '-' : ''}b cos A`, CA);
  if (!onB) dim(g, Math.min(x, r.c), Math.max(x, r.c), 1, `HB=${x > r.c ? 'b cos A-c' : 'c-b cos A'}`, C.sub);
  g.pt(...r.H, { r: 5, color: C.sub }).pt(...r.A, { r: 6 }).pt(...r.B, { r: 6 }).pt(...r.C, { r: 9, color: CA });
}
function drawBars(g, s) {
  const r = T(s), f = g.fs, H = 1, y1 = 3, y2 = .95, b2 = s.b ** 2, c2 = s.c ** 2, lo = Math.min(r.a2, r.S), hi = Math.max(r.a2, r.S), px = v => v / g.kx;
  g.rect(0, y1, b2, H, { fill: CB, fop: .7, color: CB, w: 1.6 }).rect(b2, y1, c2, H, { fill: CC, fop: .7, color: CC, w: 1.6 });
  const nm = (x, y, t, o) => g.text(x, y + H / 2, t, { fixed: true, anchor: 'm', bold: true, size: 1.2, ...o });
  nm(b2 / 2, y1, 'b^{2}').text(b2 + c2 / 2, y1 + H / 2, 'c^{2}', { fixed: true, anchor: 'm', bold: true, size: 1.2 });
  g.rect(0, y2, lo, H, { fill: CX, fop: .75, color: CX, w: 1.6 });
  if (hi - lo > 1e-9) r.d > 0 ? g.rect(lo, y2, hi - lo, H, { fill: CA, fop: .08, color: CA, w: 2.4, dash: true }) : g.rect(lo, y2, hi - lo, H, { fill: CA, fop: .6, color: CA, w: 2 });
  g.seg([r.S, y1 + H], [r.S, y2 - .12], { color: C.ink, w: 2, dash: true }).seg([0, .75], [0, y1 + H + .1], { color: C.ink, w: 2 });
  if (px(1) && lo * g.kx > f * 1.8) nm(r.d < 0 ? lo / 2 : r.a2 / 2, y2, 'a^{2}'); else nm(0, y2, 'a^{2}', { anchor: 'l', dx: 4, dy: -H * g.ky / 2 - f * .8, color: CX });
  g.secret(() => {
    const t = r.kind === 'right' ? '差は 0' : r.d > 0 ? '2bc cos A だけ短い' : '-2bc cos A だけ長い', w = px(f * (r.kind === 'right' ? 2 : 5));
    g.text(MA.clamp((lo + hi) / 2, w, g.x1 - w), y2, t, { fixed: true, anchor: 'm', dy: f * .95, color: CA, bold: true });
  });
}
function drawGraph(g, s) {
  const r = T(s), f = t => r.S - 2 * s.b * s.c * Math.cos(t * RAD), m = (s.b + s.c) ** 2;
  g.axes({ x: 'A', y: '', xticks: [[90, '90°'], [180, '180°']], yticks: false });
  g.vline(90, { color: '#cbd5e1', w: 1.8 }).seg([0, r.S], [180, r.S], { color: C.ink, w: 2.4, dash: true });
  g.fn(f, { from: 0, to: 180, color: CX, w: 4 }).pt(0, f(0), { open: true, r: 5, color: CX }).pt(180, f(180), { open: true, r: 5, color: CX });
  g.text(178, r.S, 'b^{2}+c^{2}', { fixed: true, anchor: 'r', dy: g.fs * .95, color: C.ink, bold: true });
  if (r.kind !== 'right') g.seg([s.t, r.S], [s.t, r.a2], { color: CA, w: 5 });
  g.secret(() => {
    if (r.kind !== 'right') { const L = r.t < 40 || r.t > 90; g.text(s.t, (r.S + r.a2) / 2, `${r.t < 90 ? '' : '-'}2bc cos A`, { fixed: true, anchor: L ? 'l' : 'r', dx: (L ? 10 : -10) * g.u, dy: r.t < 40 ? -g.fs * .9 : 0, color: CA, bold: true }); }
    const L = r.t < 30 || (r.t >= 40 && r.t <= 90); g.text(s.t, r.a2, 'a^{2}', { fixed: true, anchor: L ? 'l' : 'r', dx: (L ? 12 : -12) * g.u, dy: r.t < 40 ? -g.fs : r.t <= 90 ? g.fs * .6 : -g.fs * .5, color: CX, bold: true });
  });
  g.pt(s.t, r.a2, { r: 9, color: CX });
}
const base = { t: 60, b: 5, c: 8, v: 'sq', w: 'bar' };
const move = s => { const r = T(s); return [{ x: r.C[0], y: r.C[1], name: 'C', move: (x, y) => ({ t: y < 0 ? (x < 0 ? 170 : 10) : Math.atan2(y, x) / RAD }) }]; };
MA.define({
  id: 'm1-cosine-rule', subject: '1', unit: '図形と計量',
  title: '余弦定理と三平方の定理',
  lead: '2辺 $b,\\ c$ の長さはそのままで、間の $\\angle\\mathrm{A}$ だけを開いたり閉じたりしよう。$a^2$ と $b^2+c^2$ の<b>ずれ</b>はどう変わるだろう。',
  problem: '$\\triangle\\mathrm{ABC}$ で $\\mathrm{BC}=a,\\ \\mathrm{CA}=b,\\ \\mathrm{AB}=c$ とする。$a^2$ を $b,\\ c,\\ A$ で表せ。また、$a^2$ と $b^2+c^2$ の大小を、$A$ の大きさで場合分けして答えよ。',
  vary: '角 $A$（$10^\\circ$〜$170^\\circ$）、2辺 $b,\\ c$（$3$〜$8$）',
  params: [
    { key: 't', label: '$A$', name: '角A', min: 10, max: 170, step: 5, init: 60, marks: [[60, '60°'], [90, '90°'], [120, '120°']], show: v => `${v}^\\circ` },
    { key: 'b', label: '$b$', name: 'b', min: 3, max: 8, step: 1, init: 5 },
    { key: 'c', label: '$c$', name: 'c', min: 3, max: 8, step: 1, init: 8 },
    { key: 'v', type: 'choice', label: '三角形の図', init: 'sq', options: [['sq', '辺の上の正方形'], ['perp', '垂線を下ろす']] },
    { key: 'w', type: 'choice', label: '面積の図', init: 'bar', options: [['bar', '棒で比べる'], ['graph', '$A$ と $a^2$ のグラフ']] }
  ],
  layout: 'row',
  plots: [
    { ratio: .76, when: s => s.v === 'sq', title: '3辺の上の正方形', view: s => { const f = M.frame(s.b, s.c), e = (s.b + s.c) * .03; return { x: [f.x[0] - e, f.x[1] + e], y: [f.y[0] - e, f.y[1] + e], equal: true, pad: [6, 6, 6, 6] }; }, draw: drawSq, handles: move },
    { ratio: .7, when: s => s.v === 'perp', title: '$\\mathrm{C}$ から直線 $\\mathrm{AB}$ に垂線 $\\mathrm{CH}$ を下ろす', view: s => { const m = Math.max(s.b, s.c), k = s.b + m; return { x: [-s.b - .04 * k, m + .04 * k], y: [-.42 * k, s.b + .12 * k], equal: true, pad: [6, 6, 6, 6] }; }, draw: drawPerp, handles: move },
    { ratio: .4, when: s => s.w === 'bar', title: '正方形の面積を棒で比べる', view: s => ({ x: [0, (s.b + s.c) ** 2], y: [0, 4.75], pad: [6, 10, 6, 10] }), draw: drawBars },
    { ratio: .45, when: s => s.w === 'graph', title: '横軸は $\\angle\\mathrm{A}$、縦軸は $a^2$', view: s => ({ x: [-14, 192], y: [-.11 * (s.b + s.c) ** 2, 1.1 * (s.b + s.c) ** 2] }), draw: drawGraph }
  ],
  readout: s => { const r = T(s), sh = { acute: '鋭角三角形', right: `直角三角形（$\\angle\\mathrm{${r.big}}$ が直角）`, obtuse: `鈍角三角形（$\\angle\\mathrm{${r.big}}$ が鈍角）` }[r.shape]; return [
    ['$b^2+c^2$', `$${s.b ** 2}+${s.c ** 2}=${r.S}$`, C.ink], ['$a^2$', `$${r.S}${r.d < 0 ? '+' : '-'}${n2(Math.abs(r.d))}=${n2(r.a2)}$`, CX], ['三角形', sh, CB]]; },
  cases: s => { const k = T(s).kind; return [
    { when: '$\\angle\\mathrm{A}$ が鋭角', then: '$\\cos A>0$ で $a^2<b^2+c^2$', on: k === 'acute' },
    { when: '$\\angle\\mathrm{A}$ が直角', then: '$\\cos A=0$ で $a^2=b^2+c^2$', on: k === 'right' },
    { when: '$\\angle\\mathrm{A}$ が鈍角', then: '$\\cos A<0$ で $a^2>b^2+c^2$', on: k === 'obtuse' }]; },
  points: [
    '余弦定理：$a^2=b^2+c^2-2bc\\cos A$（$A$ は2辺 $b,\\ c$ の<b>間の角</b>）',
    '$A=90^\\circ$ のとき $\\cos A=0$ で、<b>三平方の定理</b>になる。',
    '$A$ が鋭角なら $a^2<b^2+c^2$、鈍角なら $a^2>b^2+c^2$。逆も成り立つ。',
    '三角形の形は、<b>いちばん長い辺</b>の向かいの角で決まる。'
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
  thumb: { t: 60 }, thumbPlot: 0
});
})();
