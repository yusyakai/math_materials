(() => {
const { C, num } = MA, M = MA.math['m3-revolution'], PI = Math.PI;
const X = s => s.f === 'root' ? s.x : s.f === 'sin' ? s.k * PI / 24 : s.p;
const pifrac = k => { if (k === 0) return '0'; const d = [24, 12, 8, 6, 4, 3, 2, 1].find(q => k % q === 0), a = k / d, b = 24 / d; return b === 1 ? '\\pi' : `\\frac{${a === 1 ? '' : a}\\pi}{${b}}`; };
const xt = s => s.f === 'sin' ? pifrac(s.k) : num(X(s));
const T = {
  root: { y: 'y=\\sqrt{x}', at: [3.1, 0], S: '\\pi(\\sqrt{x})^2=\\pi x', V: '\\dfrac{\\pi}{2}x^2', W: '8\\pi', end: '4' },
  sq: { y: 'y=x^{2}', at: [.72, 0], S: '\\pi(x^2)^2=\\pi x^4', V: '\\dfrac{\\pi}{5}x^5', W: '\\dfrac{\\pi}{5}', end: '1' },
  sin: { y: 'y=sin x', at: [PI * .72, 0], S: '\\pi\\sin^2x', V: '\\pi\\Bigl(\\dfrac{x}{2}-\\dfrac{\\sin 2x}{4}\\Bigr)', W: '\\dfrac{\\pi^2}{2}', end: '\\pi' },
  two: { y: 'y=x', S: '\\pi\\{x^2-(x^2)^2\\}', V: '\\pi\\Bigl(\\dfrac{x^3}{3}-\\dfrac{x^5}{5}\\Bigr)', W: '\\dfrac{2\\pi}{15}', end: '1' }
};
const val = v => num(v, 3), eq = v => (Math.abs(v - MA.round(v, 3)) < 1e-10 ? '=' : '\\fallingdotseq ') + val(v), // 丸めた値は ≒
  th = s => s.t * PI / 180;
const ticks = (k, y) => k === 'root' ? (y ? [[1, '1'], [2, '2']] : [[1, '1'], [2, '2'], [3, '3'], [4, '4']]) : k === 'sin' && !y ? [[PI / 2, '\\frac{π}{2}'], [PI, 'π']] : [[.5, '0.5'], [1, '1']];

/* ---------- 立体 ---------- */
const AX = { root: 1.4, sq: 1.8, sin: 1.2, two: 1.8 }; // 見取り図の x 軸の長さ（範囲の何倍か）
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const fine = (a, b) => steps(0, 1, 40).map(u => a + (b - a) * (a < 1e-9 ? u * u : u));
/** x の刻み。輪郭が現れる・消える境目を二分法で求め、その近くを細かくする */
const cut = (a, b, d) => {
  const has = x => M.rim(d(x), 2 * PI).length > 0, xs = fine(a, b), out = [xs[0]];
  for (let i = 1; i < xs.length; i++) { const p = xs[i - 1], q = xs[i];
    if (has(p) !== has(q)) { const up = has(q); let l = p, h = q; for (let j = 0; j < 40; j++) { const m = (l + h) / 2; if (has(m) === up) h = m; else l = m; }
      for (let j = 0; j < 7; j++) out.push(up ? h + (q - h) * (j / 7) ** 2 : l + (p - l) * (1 - (j + 1) / 7) ** 2); }
    out.push(q); }
  return out;
};
const pt = (x, r, p) => M.at(x, r, p).slice(0, 2);
/** 曲線 r=r(x) を回した面の a≦x≦b の部分を、手前か奥の片方だけ塗る */
const skin = (g, r, d, a, b, t, front, o) => {
  if (b - a < 1e-9 || t < 1e-9) return; const xs = cut(a, b, d);
  for (const k of [-1, 0, 1]) { let run = [];
    const flush = () => { if (run.length > 1) { const arc = (x, p, q) => steps(p, q, 60).map(w => pt(x, r(x), w)), z = run[run.length - 1], h = run[0];
      g.poly([...run.map(q => pt(q[0], r(q[0]), q[1])), ...arc(z[0], z[1], z[2]), ...run.slice().reverse().map(q => pt(q[0], r(q[0]), q[2])), ...arc(h[0], h[2], h[1])], { color: 'none', ...o }); } run = []; };
    for (const x of xs) { const q = M.spans(d(x), t, front).find(q => q[0] === k); if (q) run.push([x, q[1], q[2]]); else flush(); } flush(); }
};
/** x の所の円の輪郭。手前は太く、奥は細く薄く */
const ring = (g, r, d, x, t, front, o) => { if (r(x) > 1e-6) for (const [, p, q] of M.spans(d(x), t, front)) g.param(w => pt(x, r(x), w), { from: p, to: q, n: 72, ...o }); };
const edge = (g, r, d, a, b, t, o) => { if (b - a < 1e-9) return; for (const i of [0, 1]) { let run = []; const flush = () => { if (run.length > 1) g.poly(run, { close: false, ...o }); run = []; }; for (const x of cut(a, b, d)) { const q = M.rim(d(x), t).find(q => q[0] === i); if (q) run.push(pt(x, r(x), q[1])); else flush(); } flush(); } };
/** 回す前の図形を角 p に置いたもの */
const sheet = (g, q, a, b, p, o) => { if (b - a < 1e-9) return; const xs = fine(a, b); g.poly([...xs.map(x => pt(x, q.f(x), p)), ...xs.slice().reverse().map(x => pt(x, q.g(x), p))], o); };
const solidView = (s, w, h) => { const q = M.F[s.f]; let a = 9, b = -9, c = 9, d = -9; const add = ([u, v]) => { a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); };
  for (const x of steps(0, q.b, 16)) for (const p of steps(0, 2 * PI, 24)) add(pt(x, q.f(x), p)); add(pt(q.b * AX[s.f], 0, 0)); add(pt(-q.b * .1, 0, 0)); const m = (b - a) * .025; return { x: [a - m, b + m], y: [c - m, d + m], equal: true }; };
const drawSolid = (g, s) => {
  const k = s.f, q = M.F[k], x = X(s), t = th(s), full = s.t === 360, L = q.b, nr = k === 'root' ? 8 : 6;
  g.seg(pt(-.1 * L, 0, 0), pt(x, 0, 0), { color: C.ink, w: 1.8 });
  const rs = steps(0, L, nr).slice(1), pale = '#8aa3d8';
  if (q.ring) rs.pop(); if (k === 'sin') rs.pop();
  const wire = (r, d, xs, front, o) => xs.forEach(v => ring(g, r, d, v, t, front, o));
  const inB = rs.filter(v => v < x - .03 * L), outB = rs.filter(v => v > x + .03 * L);
  // 積み終わった部分（0 から x まで）
  skin(g, q.f, q.df, 0, x, t, false, { fill: '#7f9ff0', fop: .75 });
  if (!q.ring) wire(q.f, q.df, inB, false, { color: '#5f7fcf', w: 1.1 });
  if (q.ring) { skin(g, q.g, q.dg, 0, x, t, false, { fill: '#5eb8b0', fop: .7 }); skin(g, q.g, q.dg, 0, x, t, true, { fill: '#a7dcd6', fop: .7 }); }
  if (!full) { sheet(g, q, 0, x, 0, { fill: C.main, fop: .38, color: C.main, w: 2 }); if (s.t) sheet(g, q, 0, x, t, { fill: C.main, fop: .38, color: C.main, w: 2 }); }
  skin(g, q.f, q.df, 0, x, t, true, { fill: '#bdd0fb', fop: .72 });
  wire(q.f, q.df, inB, true, { color: '#3f63c4', w: 1.8 });
  edge(g, q.f, q.df, 0, x, t, { color: C.main, w: 3 });
  // 断面（円板・ドーナツ形・回す途中は扇形）
  const R = q.f(x), r = q.g(x), a1 = t, slab = s.v === 'g' && x > 1e-9 ? Math.min(q.dx, x) : 0;
  if (slab && s.t) { skin(g, q.f, q.df, x - slab, x, t, true, { fill: C.max, fop: .75 }); ring(g, q.f, q.df, x - slab, t, true, { color: C.max, w: 2 }); }
  if (s.t && R > 1e-6) {
    const o = steps(0, a1, 72).map(p => pt(x, R, p)), i = steps(0, a1, 72).map(p => pt(x, r, p)).reverse();
    g.poly(full && r < 1e-9 ? o : [...o, ...i], { fill: '#f7b08c', fop: .88, color: 'none' });
    g.poly(o, { close: false, color: C.max, w: 3.6 }); if (r > 1e-6) g.poly(i, { close: false, color: C.max, w: 3 });
    if (!full) g.seg(pt(x, r, t), pt(x, R, t), { color: C.max, w: 3 });
  }
  // これから積む部分（x から右）はうすく
  skin(g, q.f, q.df, x, L, t, false, { fill: C.main, fop: .05 });
  wire(q.f, q.df, outB, false, { color: pale, w: .9, op: .6 });
  if (q.ring) skin(g, q.g, q.dg, x, L, t, false, { fill: C.min, fop: .08 });
  if (!full) { sheet(g, q, x, L, 0, { fill: C.main, fop: .1, color: C.main, w: 1.6 }); if (s.t) sheet(g, q, x, L, t, { fill: C.main, fop: .1, color: C.main, w: 1.6 }); }
  if (k !== 'sin' && x < L - .03 * L) { ring(g, q.f, q.df, L, t, false, { color: pale, w: 1.6 }); ring(g, q.f, q.df, L, t, true, { color: pale, w: 1.6 }); }
  skin(g, q.f, q.df, x, L, t, true, { fill: C.main, fop: .07 });
  wire(q.f, q.df, outB, true, { color: pale, w: 1.4 });
  edge(g, q.f, q.df, x, L, t, { color: pale, w: 1.8 });
  // 平面の図の縦線と同じ線分
  g.arrow(pt(x, 0, 0), pt(AX[k] * L, 0, 0), { color: C.ink, w: 1.8, head: 7 });
  if (R - r > 1e-6) g.seg(pt(x, r, 0), pt(x, R, 0), { color: C.accent, w: 5 });
  g.pt(...pt(x, 0, 0), { r: 4.5, color: C.ink });
  g.text(...pt(AX[k] * L, 0, 0), 'x', { dir: 's', gap: 8 });
  if (R > .12 * q.top && R - r > .01) g.text(...pt(x, R, 0), '断面', { color: C.max, bold: true, dir: 'ne', gap: 8 });
};

/* ---------- 左の図 ---------- */
const plane = (g, s) => {
  const k = s.f, q = M.F[k], x = X(s), R = q.f(x), r = q.g(x);
  g.grid({ step: k === 'root' ? [1, 1] : k === 'sin' ? [PI / 6, .5] : [.25, .25] }).axes({ xticks: ticks(k), yticks: ticks(k, true) });
  // 下に余白がある形では、回したときに反対側に来る位置を破線でかく
  if (!q.ring && g.y0 < -(k === 'sin' ? 1.6 : 1.05) * q.top) { g.fn(v => -q.f(v), { from: 0, to: q.b, color: C.gray, w: 2, dash: true, n: 240 }); if (k !== 'sin') g.seg([q.b, 0], [q.b, -q.top], { color: C.gray, w: 2, dash: true }); g.text(q.b / 2, -q.top * (k === 'sin' ? 1.3 : .4), '半回転した位置', { color: C.gray, fixed: true, anchor: 'm' }); }
  g.area(q.f, q.g, 0, q.b, { fop: .1 }).area(q.f, q.g, 0, x, { fop: .32 });
  if (k !== 'sin') g.seg([q.b, q.g(q.b)], [q.b, q.f(q.b)], { color: C.main, w: 2 });
  g.fn(q.f, { from: 0, to: q.b, w: 4.5, n: 240 }); if (q.ring) g.fn(q.g, { from: 0, to: q.b, w: 4, color: C.min });
  if (q.ring) { g.text(.3, .3, 'y=x', { color: C.main, bold: true, dir: 'nw', gap: 10 }).text(...(x > .6 ? [.42, .1764] : [.86, .74]), 'y=x^{2}', { color: C.min, bold: true, dir: 'se', gap: 12 }); if (r > 1e-6) g.seg([x, 0], [x, r], { color: C.min, w: 2.4, dash: true }); }
  else { const c = T[k].at[0]; g.text(c, q.f(c), T[k].y, { color: C.main, bold: true, dir: k === 'sin' ? 'ne' : 'nw', gap: 14 }); }
  if (R - r > 1e-6) g.seg([x, r], [x, R], { color: C.accent, w: 6 });
  g.pt(x, 0, { color: C.accent, r: 5 }); g.pt(x, R, { color: C.accent, r: 8, label: R > .02 ? `${val(R)}` : '', bold: true, dir: 'ne' });
  if (q.ring && x > .08 && x < .995) g.pt(x, r, { color: C.min, r: 6, label: val(r), bold: true, dir: 'se' });
};
const front = (g, s) => { // 断面を x 軸の正の向きの側から見た本当の形
  const q = M.F[s.f], x = X(s), R = q.f(x), r = q.g(x), c = q.top, t = th(s), full = s.t === 360;
  g.axes({ x: '', y: '', xticks: false, yticks: ticks(s.f, true), origin: false });
  // 右の見取り図の「奥」が左に来る向き（正の側から見る）
  const P = (a, p) => [-a * Math.sin(p), a * Math.cos(p)];
  g.circle([0, 0], c, { color: C.light, w: 1.4 });
  if (R > 1e-6 && s.t) { const o = steps(0, t, 90).map(p => P(R, p)), i = steps(0, t, 90).map(p => P(r, p)).reverse(); g.poly(full && r < 1e-9 ? o : [...o, ...i], { fill: C.max, fop: .35, color: 'none' }).poly(o, { close: false, color: C.max, w: 4 }); if (r > 1e-6) g.poly(i, { close: false, color: C.max, w: 3.4 }); if (!full) g.seg(P(r, t), P(R, t), { color: C.max, w: 3 }); }
  if (R - r > 1e-6) g.seg([0, r], [0, R], { color: C.accent, w: 6 });
  if (q.ring && R - r > .02 && full) g.circle([0, 0], R - r, { color: C.sub, w: 2.4, dash: true });
  if (q.ring && r > 1e-6 && full) { g.seg([0, 0], P(r, 5 * PI / 4), { color: C.min, w: 4 }).seg([0, 0], P(R, 7 * PI / 4), { color: C.main, w: 4 }); if (r > .1) g.text(...P(r / 2, 5 * PI / 4), `x^{2}=${val(r)}`, { color: C.min, bold: true, dir: 'se', gap: 8 }); g.text(...P(R, 7 * PI / 4), `x=${val(R)}`, { color: C.main, bold: true, dir: 'ne', gap: 8 }); }
  if (!q.ring && R > .1 * c) g.text(0, R, `半径 ${val(R)}`, { color: C.accent, bold: true, dir: 'ne', gap: 10 });
  g.pt(0, 0, { r: 4.5 });
};
const graph = (g, s) => { // S(x) のグラフ。下の面積が V(x)
  const q = M.F[s.f], S = v => M.S(s.f, v), x = X(s), d = Math.min(q.dx, x), y = S(x);
  g.grid({ step: [s.f === 'root' ? 1 : s.f === 'sin' ? PI / 6 : .25, null] }).axes({ y: 'S', xticks: ticks(s.f) });
  g.area(S, null, 0, x, { fop: .28 }).fn(S, { from: 0, to: q.b, w: 4.5, n: 240 });
  if (d > 1e-9) { g.rect(x - d, 0, d, y, { fill: C.max, fop: .6, color: C.max, w: 1.8 }); }
  g.pt(x, y, { color: C.max, r: 8, label: `S(x)=${val(y)}`, bold: true, dir: 'nw' });
  if (S(x * .72) > .3 * S(q.b === PI ? PI / 2 : q.b * .8) && x > .4 * q.b) g.text(x - d, S(x * .7) * .36, '面積が V(x)', { fixed: true, anchor: 'r', dx: -6, color: C.main, bold: true });
};
const gview = s => { const q = M.F[s.f], m = { root: 4 * PI, sq: PI, sin: PI, two: PI / 4 }[s.f]; return { x: [-.13 * q.b, 1.12 * q.b], y: [-.13 * m, 1.18 * m] }; };
const pview = s => ({ root: { x: [-.45, 4.5], y: [-.55, 2.65] }, sin: { x: [-.4, 3.6], y: [-.4, 1.5] } }[s.f] || { x: [-.16, 1.25], y: [-.16, 1.2] });

MA.define({
  id: 'm3-revolution', subject: '3', unit: '積分法の応用',
  title: '回転体の体積',
  lead: '$x$ の位置を動かして、平面の図の<b>縦の線分</b>が、立体の中でどんな<b>断面</b>になるかを見よう。',
  params: [
    { key: 'f', type: 'choice', label: '回す図形', init: 'root', options: [['root', '$\\sqrt{x}$'], ['sq', '$x^2$'], ['sin', '$\\sin x$'], ['two', '$x$ と $x^2$ の間']] },
    { key: 'x', label: '位置 $x$', name: 'x', min: 0, max: 4, step: .1, init: 2.5, marks: [0, 1, 2, 3, 4], when: s => s.f === 'root' },
    { key: 'p', label: '位置 $x$', name: 'x', min: 0, max: 1, step: .01, init: .6, marks: [0, .5, 1], when: s => s.f === 'sq' || s.f === 'two' },
    { key: 'k', label: '位置 $x$', name: 'x', min: 0, max: 24, step: 1, init: 9, marks: [[0, '0'], [12, 'π/2'], [24, 'π']], show: pifrac, when: s => s.f === 'sin' },
    { key: 't', label: '回した角度', name: '角度', min: 0, max: 360, step: 5, init: 360, marks: [0, 90, 180, 270, 360], show: v => `${v}^{\\circ}` },
    { key: 'v', type: 'choice', label: '左の図', init: 'p', options: [['p', '回す前の図形'], ['c', '断面を正面から'], ['g', '断面積のグラフ']] }
  ],
  layout: 'row',
  plots: [
    { ratio: .6, title: '回す前の図形', when: s => s.v === 'p', view: s => ({ ...pview(s), equal: true }), draw: plane, handles: s => [{ x: X(s), y: M.F[s.f].f(X(s)), name: '位置 x', move: x => s.f === 'root' ? { x } : s.f === 'sin' ? { k: x * 24 / PI } : { p: x } }] },
    { ratio: .6, title: '断面を正面から見た形', when: s => s.v === 'c', view: s => { const c = M.F[s.f].top * 1.14; return { x: [-c, c], y: [-c, c], equal: true }; }, draw: front },
    { ratio: .6, title: '横軸 $x$、縦軸は断面積 $S(x)$', when: s => s.v === 'g', view: gview, draw: graph },
    { ratio: .66, title: '$x$ 軸のまわりに回した立体', view: solidView, draw: drawSolid }
  ],
  thumb: { f: 'root', x: 2.5, t: 360 }, thumbPlot: 3,
  formula: s => `$S(x)=${T[s.f].S}$<br>$V(x)=\\displaystyle\\int_0^x S(t)\\,dt=${T[s.f].V}$`,
  readout: s => { const q = M.F[s.f], x = X(s), S = M.S(s.f, x), V = M.V(s.f, x), d = Math.min(q.dx, x), rows = [
    [q.ring ? '外・内の半径' : '半径', q.ring ? `外 $x${eq(q.f(x))}$、内 $x^2${eq(q.g(x))}$` : `$f\\left(${xt(s)}\\right)${eq(q.f(x))}$`, C.accent],
    ['断面積', `$S(x)${S ? eq(q.s(x)) + "\\,\\pi" : "=0"}${S ? `\\fallingdotseq ${val(S)}` : ''}$`, C.max],
    ['$0$ から $x$ までの体積', `$V(x)${V ? eq(q.v(x)) + "\\,\\pi" : "=0"}${V ? `\\fallingdotseq ${val(V)}` : ''}$`, C.main],
    ['全体の体積', `$V(${T[s.f].end})=${T[s.f].W}\\fallingdotseq ${val(M.V(s.f, q.b))}$`]];
    if (s.v === 'c' && q.ring) rows.splice(2, 0, ['破線の円', `半径 $x-x^2${eq(q.f(x) - q.g(x))}$、面積 約 $${val(PI * (q.f(x) - q.g(x)) ** 2)}$`, C.sub]);
    if (s.v === 'g') rows.push(['最後の薄い1枚', `$S(x)\\varDelta x${eq(S * d)}$、体積の増え方 約 $${val(V - M.V(s.f, x - d))}$`, C.max]);
    return rows; },
  questions: [
    { q: '$y=\\sqrt{x}\\ (0\\leqq x\\leqq 4)$ を回した立体を、ちょうど中央の $x=2$ で切る。左側の体積は全体の何分のいくつだろう。「結果をかくす」を押してから、動かす前に予想しよう。', set: { f: 'root', x: .8, v: 'p', t: 360 },
      a: '半分ではなく $\\dfrac14$。断面積は $S(x)=\\pi x$ で、$x$ に比例して大きくなる。積み上げた体積は $V(x)=\\dfrac{\\pi}{2}x^2$ となり、$V(2)=2\\pi$、$V(4)=8\\pi$。', show: { f: 'root', x: 2, v: 'g', t: 360 } },
    { q: '$y=\\sin x$ で $x$ を一定の速さで動かす。体積 $V(x)$ の増え方がいちばん速いのは、どこを通るときだろう。それはなぜか、薄い円板を1枚足すことをもとに説明しよう。', set: { f: 'sin', k: 4, v: 'p', t: 360 },
      a: '$x=\\dfrac{\\pi}{2}$ のとき。幅 $\\varDelta x$ だけ進むと、体積はおよそ $S(x)\\varDelta x$ 増える。増え方の速さは断面積そのもので、$V\'(x)=S(x)$。断面がいちばん広い所で最も速い。', show: { f: 'sin', k: 12, v: 'g', t: 360 } },
    { q: '2曲線 $y=x$ と $y=x^2$ の間を回す。縦の線分がいちばん長い $x$ で、断面積もいちばん大きくなるだろうか。', set: { f: 'two', p: .5, v: 'p', t: 360 },
      a: 'ならない。線分の長さ $x-x^2$ は $x=\\dfrac12$ で最大だが、断面積 $\\pi(x^2-x^4)$ は $x=\\dfrac{1}{\\sqrt2}\\fallingdotseq 0.71$ で最大。同じ長さの線分でも、軸から遠いほど大きく回って広い所を通る。', show: { f: 'two', p: .71, v: 'g', t: 360 } },
    { q: '「2曲線の間の体積は $\\displaystyle\\pi\\int_0^1(x-x^2)^2dx$ だ」という人がいる。この式が表すのは、どんな立体の体積だろう。いまの立体と断面の形を比べよう。', set: { f: 'two', p: .6, v: 'p', t: 270 },
      a: '縦の線分を $x$ 軸まで<b>おろしてから</b>回した立体、つまり $y=x-x^2$ と $x$ 軸の間を回したもの。断面は穴のない円（「断面を正面から」の破線の円）になる。正しい断面はドーナツ形で、面積は（外の円）−（内の円）$=\\pi\\{x^2-(x^2)^2\\}$。体積は $\\dfrac{2\\pi}{15}$ と $\\dfrac{\\pi}{30}$ で、4倍もちがう。', show: { f: 'two', p: .6, v: 'c', t: 360 } }
  ],
  explain: `<h3>縦の線分が円をえがく</h3><p>$x$ 軸のまわりに回すと、位置 $x$ にある長さ $f(x)$ の線分は、半径 $f(x)$ の円になる。だから、軸に垂直な平面で切った断面の面積は $S(x)=\\pi\\{f(x)\\}^2$。</p>
<h3>断面積を積み上げると体積</h3><p>厚さ $\\varDelta x$ の薄い円板の体積は、およそ $S(x)\\varDelta x$。これを左から順に足し、厚さを $0$ に近づけると</p><p>$$V=\\int_a^b S(x)\\,dx=\\pi\\int_a^b\\{f(x)\\}^2dx$$</p>
<p>$x$ を少し進めたときに増える体積が $S(x)\\varDelta x$ だから、増える割合は $V'(x)=S(x)$。「断面積のグラフ」では、体積は曲線の下の面積として見える。単位は「面積」だが、縦が断面積なので表すものは体積になる。</p>
<h3>2曲線の間を回すとき</h3><p>$f(x)\\geqq g(x)\\geqq 0$ なら、断面は半径 $f(x)$ の円から半径 $g(x)$ の円をくりぬいた形。</p><p>$$V=\\pi\\int_a^b\\left(\\{f(x)\\}^2-\\{g(x)\\}^2\\right)dx$$</p>
<h3>つまずきやすい所</h3><ul><li>$\\{f(x)\\}^2-\\{g(x)\\}^2$ と $\\{f(x)-g(x)\\}^2$ は別のもの。差は $2g(x)\\{f(x)-g(x)\\}$ で、穴が大きいほど開く。</li><li>$\\{f(x)\\}^2$ を先に展開・変形してから積分する。$\\sin^2x$ は $\\dfrac{1-\\cos2x}{2}$ に直す。</li><li>図形が $x$ 軸をまたぐときは、下の部分を軸の上に折り返し、重なりを見てから外側と内側を決める。</li><li>$\\pi$ のつけ忘れに注意。積分する前に「断面積はいくつか」を書くと防げる。</li></ul>`,
  exercises: [
    { level: '基本', q: '曲線 $y=x^2+1\\ (0\\leqq x\\leqq 1)$ と $x$ 軸、$y$ 軸、直線 $x=1$ で囲まれた部分を、$x$ 軸のまわりに1回転してできる立体の体積を求めよ。', hint: '断面は半径 $x^2+1$ の円。',
      a: '$S(x)=\\pi(x^2+1)^2=\\pi(x^4+2x^2+1)$ だから<br>$V=\\pi\\left[\\dfrac{x^5}{5}+\\dfrac{2x^3}{3}+x\\right]_0^1=\\pi\\left(\\dfrac15+\\dfrac23+1\\right)=\\dfrac{28}{15}\\pi$' },
    { level: '基本', q: '曲線 $y=e^x\\ (0\\leqq x\\leqq 1)$ と両軸、直線 $x=1$ で囲まれた部分を、$x$ 軸のまわりに1回転してできる立体の体積を求めよ。', hint: '$(e^x)^2=e^{2x}$',
      a: '$V=\\pi\\displaystyle\\int_0^1e^{2x}dx=\\pi\\left[\\dfrac{e^{2x}}{2}\\right]_0^1=\\dfrac{\\pi}{2}(e^2-1)$' },
    { level: '標準', q: '2曲線 $y=\\sqrt{x}$ と $y=x^2$ で囲まれた部分を、$x$ 軸のまわりに1回転してできる立体の体積を求めよ。', hint: '交点は $x=0,\\ 1$。その間でどちらが外側か。',
      a: '$0\\leqq x\\leqq 1$ で $\\sqrt{x}\\geqq x^2$。断面は外の半径 $\\sqrt{x}$、内の半径 $x^2$ のドーナツ形。<br>$V=\\pi\\displaystyle\\int_0^1(x-x^4)dx=\\pi\\left(\\dfrac12-\\dfrac15\\right)=\\dfrac{3}{10}\\pi$' },
    { level: '標準', q: '円 $x^2+(y-2)^2=1$ の内部を、$x$ 軸のまわりに1回転してできる立体の体積を求めよ。', hint: '$y=2\\pm\\sqrt{1-x^2}$。差の形 $A^2-B^2=(A+B)(A-B)$ を使う。',
      a: '外の半径 $2+\\sqrt{1-x^2}$、内の半径 $2-\\sqrt{1-x^2}$ だから、$S(x)=\\pi\\cdot4\\cdot2\\sqrt{1-x^2}=8\\pi\\sqrt{1-x^2}$。<br>$\\displaystyle\\int_{-1}^{1}\\sqrt{1-x^2}\\,dx$ は半径 $1$ の半円の面積 $\\dfrac{\\pi}{2}$ なので、$V=8\\pi\\cdot\\dfrac{\\pi}{2}=4\\pi^2$' },
    { level: '発展', q: '放物線 $y=x^2-2x$ と直線 $y=x$ で囲まれた部分を、$x$ 軸のまわりに1回転してできる立体の体積を求めよ。', hint: '$0<x<2$ では図形が $x$ 軸をまたぐ。放物線の下の部分を折り返した $y=2x-x^2$ と $y=x$ の大小を比べる。',
      a: '交点は $x=0,\\ 3$。折り返すと、断面の半径は<br>$0\\leqq x\\leqq 1$：外 $2x-x^2$、穴なし<br>$1\\leqq x\\leqq 2$：外 $x$、穴なし<br>$2\\leqq x\\leqq 3$：外 $x$、内 $x^2-2x$<br>$V=\\pi\\displaystyle\\int_0^1(2x-x^2)^2dx+\\pi\\int_1^3x^2dx-\\pi\\int_2^3(x^2-2x)^2dx=\\pi\\left(\\dfrac{8}{15}+\\dfrac{26}{3}-\\dfrac{38}{15}\\right)=\\dfrac{20}{3}\\pi$' }
  ]
});
})();
