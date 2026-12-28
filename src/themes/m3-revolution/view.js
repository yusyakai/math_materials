(() => {
const { C, num } = MA, M = MA.math['m3-revolution'], PI = Math.PI;
const X = s => s.f === 'root' ? s.x : s.f === 'sin' ? s.k * PI / 24 : s.p;
const pifrac = k => { if (k === 0) return '0'; const d = [24, 12, 8, 6, 4, 3, 2, 1].find(q => k % q === 0), a = k / d, b = 24 / d; return b === 1 ? '\\pi' : `\\frac{${a === 1 ? '' : a}\\pi}{${b}}`; };
const T = {
  root: { p: '曲線 $y=\\sqrt{x}$、$x$ 軸、直線 $x=4$', r: '\\sqrt{x}', y: 'y=\\sqrt{x}', at: [3.1, 0], S: '\\pi(\\sqrt{x})^2=\\pi x', V: '\\dfrac{\\pi}{2}x^2', W: '8\\pi', end: '4' },
  sq: { p: '曲線 $y=x^2$、$x$ 軸、直線 $x=1$', r: 'x^{2}', y: 'y=x^{2}', at: [.72, 0], S: '\\pi(x^2)^2=\\pi x^4', V: '\\dfrac{\\pi}{5}x^5', W: '\\dfrac{\\pi}{5}', end: '1' },
  sin: { p: '曲線 $y=\\sin x\\ ({0\\leqq x\\leqq\\pi})$ と $x$ 軸', r: 'sin x', y: 'y=sin x', at: [PI * .72, 0], S: '\\pi\\sin^2x', V: '\\pi\\Bigl(\\dfrac{x}{2}-\\dfrac{\\sin 2x}{4}\\Bigr)', W: '\\dfrac{\\pi^2}{2}', end: '\\pi' },
  two: { p: '直線 $y=x$ と曲線 $y=x^2$', y: 'y=x', S: '\\pi\\{x^2-(x^2)^2\\}=\\pi(x^2-x^4)', V: '\\pi\\Bigl(\\dfrac{x^3}{3}-\\dfrac{x^5}{5}\\Bigr)', W: '\\dfrac{2\\pi}{15}', end: '1' }
};
const P = (s, i, a, b) => MA.prog(s.st, i, a, b), th = s => 2 * PI * P(s, 1), N = 8, // 段階1で1回転。段階4の円板は8枚
  /** 段階4・5の円板の枚数（段階5で細かくなる） */
  count = s => Math.round(N * 6 ** P(s, 5));
/** x 軸の目盛：範囲の右端だけ */
const ticks = k => k === 'root' ? [[4, '4']] : k === 'sin' ? [[PI, 'π']] : [[1, '1']];
/** 曲線 y=f(x) の上側に、曲線と垂直な向きで文字を置く。動かしても反対側へ飛ばない */
const above = (g, f, x, a, b, t, o) => { const e = (b - a) * 1e-3, p = Math.max(a, x - e), q = Math.min(b, x + e), m = (f(q) - f(p)) / (q - p), h = (b - a) * .05; g.side([x - h, f(x) - m * h], [x + h, f(x) + m * h], t, { bold: true, ...o, from: [x, f(x) - (g.y1 - g.y0)] }); };
const foot = (g, x) => g.text(x, 0, 'x', { color: C.accent, bold: true, dir: 's', gap: 8 });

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
const HALF = (a, x, r) => steps(a - PI / 2, a + PI / 2, 24).map(p => pt(x, r, p)), FULL = (x, r) => steps(0, 2 * PI, 48).map(p => pt(x, r, p)), FRONT = M.rim(0, 2 * PI)[0][1] + PI / 2;
/** 円板（穴があれば輪）1枚：x0 から x1 まで、外の半径 R、内の半径 r。側面 → 穴の内側 → 手前の面 の順にかく */
const disk = (g, x0, x1, R, r, o) => {
  if (R < 1e-6) return; const wall = (a, rr, c) => g.poly([...HALF(a, x0, rr), ...HALF(a, x1, rr).reverse()], { fill: c, fop: 1, color: o.line, w: o.w });
  if (x1 - x0 > 1e-9) { wall(FRONT, R, o.side); if (r > 1e-6) wall(FRONT + PI, r, '#8fcfc8'); }
  g.poly(r > 1e-6 ? [...FULL(x1, R), ...FULL(x1, r).reverse()] : FULL(x1, R), { fill: o.cap, fop: 1, color: 'none' }).poly(FULL(x1, R), { color: o.line, w: o.w }); if (r > 1e-6) g.poly(FULL(x1, r), { color: o.line, w: o.w });
};
/** 段階4・5：同じ厚さの円板を左から順に並べる。x のある1枚は橙 */
const drawStack = (g, s) => {
  const k = s.f, q = M.F[k], n = count(s), m = P(s, 4), L = q.b, on = M.index(k, n, X(s)), w = n > 20 ? .8 : 1.5;
  skin(g, q.f, q.df, 0, L, 2 * PI, false, { fill: C.main, fop: .06 }); g.seg(pt(-.1 * L, 0, 0), pt(0, 0, 0), { color: C.ink, w: 1.8 });
  M.disks(k, n).forEach((d, i) => { if (i + 1 > n * m + 1e-9) return; const hot = i + 1 === on; disk(g, d.x0, d.x1, d.R, d.r, hot ? { side: '#ee9a72', cap: '#f7b08c', line: C.max, w: 2.4 } : { side: '#9db6f5', cap: '#cfdcfb', line: '#3f63c4', w }); });
  if (m < 1) { edge(g, q.f, q.df, 0, L, 2 * PI, { color: '#8aa3d8', w: 1.6 }); if (k !== 'sin') ring(g, q.f, q.df, L, 2 * PI, true, { color: '#8aa3d8', w: 1.4 }); }
  g.arrow(pt(k === 'sin' || m === 1 ? L : 0, 0, 0), pt(AX[k] * L, 0, 0), { color: C.ink, w: 1.8, head: 7 }).text(...pt(AX[k] * L, 0, 0), 'x', { dir: 's', gap: 8 });
};
const drawSolid = (g, s) => {
  if (s.st > 3) return drawStack(g, s);
  const k = s.f, q = M.F[k], x = X(s), t = th(s), full = s.st >= 1, slim = P(s, 3), spin = s.st > 0, L = q.b, nr = k === 'root' ? 8 : 6;
  g.seg(pt(-.1 * L, 0, 0), pt(x, 0, 0), { color: C.ink, w: 1.8 });
  const rs = steps(0, L, nr).slice(1), pale = '#8aa3d8';
  if (q.ring) rs.pop(); if (k === 'sin') rs.pop();
  const wire = (r, d, xs, front, o) => xs.forEach(v => ring(g, r, d, v, t, front, o));
  const inB = rs.filter(v => v < x - .03 * L), outB = rs.filter(v => v > x + .03 * L);
  // 積み終わった部分（0 から x まで）
  skin(g, q.f, q.df, 0, x, t, false, { fill: '#7f9ff0', fop: .75 });
  if (!q.ring) wire(q.f, q.df, inB, false, { color: '#5f7fcf', w: 1.1 });
  if (q.ring) { skin(g, q.g, q.dg, 0, x, t, false, { fill: '#5eb8b0', fop: .7 }); skin(g, q.g, q.dg, 0, x, t, true, { fill: '#a7dcd6', fop: .7 }); }
  if (!full) { sheet(g, q, 0, x, 0, { fill: C.main, fop: .38, color: C.main, w: 2 }); if (spin) sheet(g, q, 0, x, t, { fill: C.main, fop: .38, color: C.main, w: 2 }); }
  skin(g, q.f, q.df, 0, x, t, true, { fill: '#bdd0fb', fop: .72 });
  wire(q.f, q.df, inB, true, { color: '#3f63c4', w: 1.8 });
  edge(g, q.f, q.df, 0, x, t, { color: C.main, w: 3 });
  // 断面（円板・ドーナツ形・回す途中は扇形）
  const R = q.f(x), r = q.g(x), a1 = t, slab = Math.min(q.b / N, x) * slim;
  if (slab && R > 1e-6) disk(g, x - slab, x, R, r, { side: '#ee9a72', cap: '#f7b08c', line: C.max, w: 3 });
  else if (spin && R > 1e-6) {
    const o = steps(0, a1, 72).map(p => pt(x, R, p)), i = steps(0, a1, 72).map(p => pt(x, r, p)).reverse();
    g.poly(full && r < 1e-9 ? o : [...o, ...i], { fill: '#f7b08c', fop: .88, color: 'none' });
    g.poly(o, { close: false, color: C.max, w: 3.6 }); if (r > 1e-6) g.poly(i, { close: false, color: C.max, w: 3 });
    if (!full) g.seg(pt(x, r, t), pt(x, R, t), { color: C.max, w: 3 });
  }
  // これから積む部分（x から右）はうすく
  skin(g, q.f, q.df, x, L, t, false, { fill: C.main, fop: .05 });
  wire(q.f, q.df, outB, false, { color: pale, w: .9, op: .6 });
  if (q.ring) skin(g, q.g, q.dg, x, L, t, false, { fill: C.min, fop: .08 });
  if (!full) { sheet(g, q, x, L, 0, { fill: C.main, fop: .1, color: C.main, w: 1.6 }); if (spin) sheet(g, q, x, L, t, { fill: C.main, fop: .1, color: C.main, w: 1.6 }); }
  if (k !== 'sin' && x < L - .03 * L) { ring(g, q.f, q.df, L, t, false, { color: pale, w: 1.6 }); ring(g, q.f, q.df, L, t, true, { color: pale, w: 1.6 }); }
  skin(g, q.f, q.df, x, L, t, true, { fill: C.main, fop: .07 });
  wire(q.f, q.df, outB, true, { color: pale, w: 1.4 });
  edge(g, q.f, q.df, x, L, t, { color: pale, w: 1.8 });
  // 平面の図の縦線と同じ線分
  g.arrow(pt(x, 0, 0), pt(AX[k] * L, 0, 0), { color: C.ink, w: 1.8, head: 7 });
  if (R - r > 1e-6) g.seg(pt(x, r, 0), pt(x, R, 0), { color: C.accent, w: 5 });
  g.pt(...pt(x, 0, 0), { r: 4.5, color: C.ink });
  g.text(...pt(AX[k] * L, 0, 0), 'x', { dir: 's', gap: 8 });
  if (slim === 1 && R > .25 * q.top) { const f = g.fs; g.seg(pt(x - slab, R, PI), pt(x, R, PI), { color: C.gold, w: 6 }).text(...pt(x - slab / 2, R, PI), 'Δx', { fixed: true, anchor: 'm', dy: f * 1.1, color: C.gold, bold: true }); if (r < 1e-6 && R * g.ky > f * 3) g.text(...pt(x, R * .5, PI), 'S(x)', { fixed: true, anchor: 'm', color: C.max, bold: true }); }
  if (s.st > 1.6 && s.st < 2.5 && R > .12 * q.top && R - r > .01) { // 断面の上に、輪郭と垂直な向きで
    const e = 1e-3 * L, A = pt(Math.max(0, x - e), q.f(Math.max(0, x - e)), 0), B = pt(Math.min(L, x + e), q.f(Math.min(L, x + e)), 0), P = pt(x, R, 0), n = .05 * L / Math.hypot(B[0] - A[0], B[1] - A[1]), D = [(B[0] - A[0]) * n, (B[1] - A[1]) * n];
    g.side([P[0] - D[0], P[1] - D[1]], [P[0] + D[0], P[1] + D[1]], '断面', { from: pt(x, -R, 0), color: C.max, bold: true, gap: 6 * g.u }); }
};

/* ---------- 左の図 ---------- */
const plane = (g, s) => {
  const k = s.f, q = M.F[k], x = X(s), R = q.f(x), r = q.g(x);
  g.axes({ xticks: ticks(k), yticks: false });
  g.area(q.f, q.g, 0, q.b, { fop: .1 }).area(q.f, q.g, 0, x, { fop: .32 });
  if (k !== 'sin') g.seg([q.b, q.g(q.b)], [q.b, q.f(q.b)], { color: C.main, w: 2 });
  g.fn(q.f, { from: 0, to: q.b, w: 4.5, n: 240 }); if (q.ring) g.fn(q.g, { from: 0, to: q.b, w: 4, color: C.min });
  if (q.ring) { above(g, q.f, .42, 0, q.b, 'y=x', { color: C.main, gap: 24 * g.u }); g.text(.96, .7, 'y=x^{2}', { fixed: true, anchor: 'l', color: C.min, bold: true }); if (r > 1e-6) g.seg([x, 0], [x, r], { color: C.min, w: 2.4, dash: true }); }
  else above(g, q.f, T[k].at[0], 0, q.b, T[k].y, { color: C.main, gap: 24 * g.u });
  if (R - r > 1e-6) g.seg([x, r], [x, R], { color: C.accent, w: 6 });
  g.pt(x, 0, { color: C.accent, r: 5 }); g.pt(x, R, { color: C.accent, r: 8 }); if (x > .1 * q.b && x < .93 * q.b) foot(g, x);
  if (q.ring && x > .08 && x < .995) g.pt(x, r, { color: C.min, r: 6 });
};
const front = (g, s) => { // 断面を x 軸の正の向きの側から見た本当の形
  const q = M.F[s.f], x = X(s), R = q.f(x), r = q.g(x), t = 2 * PI * P(s, 2, 0, .8), full = s.st >= 2;
  // 右の見取り図の「奥」が左に来る向き（正の側から見る）
  const Q = (a, p) => [-a * Math.sin(p), a * Math.cos(p)];
  if (R > 1e-6 && t) { const o = steps(0, t, 90).map(p => Q(R, p)), i = steps(0, t, 90).map(p => Q(r, p)).reverse(); g.poly(full && r < 1e-9 ? o : [...o, ...i], { fill: C.max, fop: .35, color: 'none' }).poly(o, { close: false, color: C.max, w: 4 }); if (r > 1e-6) g.poly(i, { close: false, color: C.max, w: 3.4 }); if (!full) g.seg(Q(r, t), Q(R, t), { color: C.max, w: 3 }); }
  if (R - r > 1e-6) g.seg([0, r], [0, R], { color: C.accent, w: 6 });
  const big = v => v * g.ky > g.fs * 2.4; // 文字が入る長さがあるときだけ書く
  if (q.ring && r > 1e-6 && full) { g.seg([0, 0], Q(r, 5 * PI / 4), { color: C.min, w: 4 }).seg([0, 0], Q(R, 7 * PI / 4), { color: C.main, w: 4 }); if (big(r)) g.side([0, 0], Q(r, 5 * PI / 4), 'x^{2}', { from: [1, 0], color: C.min, bold: true, gap: 4 }); if (big(R)) g.text(...Q(R, 7 * PI / 4), 'x', { color: C.main, bold: true, dir: 'ne', keep: true, gap: 8 }); }
  if (!q.ring && big(R)) g.side([0, 0], [0, R], T[s.f].r, { from: [-1, 0], color: C.accent, bold: true, gap: 8 * g.u });
  if (!q.ring && full && big(R * .8)) g.text(0, -R / 2, 'S(x)', { fixed: true, anchor: 'm', color: C.max, bold: true });
  g.pt(0, 0, { r: 4.5 });
};
const graph = (g, s) => { // S(x) のグラフ。長方形1本（縦 S(x)、横 Δx）が円板1枚の体積
  const k = s.f, q = M.F[k], S = v => M.S(k, v), x = X(s), n = count(s), m = P(s, 4), D = M.disks(k, n), on = M.index(k, n, x), d = D[on - 1], fine = P(s, 5), f = g.fs;
  g.axes({ y: '', xticks: ticks(k), yticks: false });
  if (fine < 1) D.forEach((e, i) => { if (i + 1 > n * m + 1e-9) return; const hot = i + 1 === on; g.rect(e.x0, 0, e.x1 - e.x0, S(e.x1), { fill: hot ? C.max : C.main, fop: hot ? .55 : .25, color: hot ? C.max : C.main, w: n > 20 ? .8 : hot ? 2.6 : 1.6 }); });
  else g.area(S, null, 0, q.b, { fop: .3 }).seg([x, 0], [x, S(x)], { color: C.max, w: 4 });
  g.fn(S, { from: 0, to: q.b, w: 4.5, n: 240 });
  if (fine === 1) { g.pt(x, S(x), { color: C.max, r: 8 }); above(g, S, x, 0, q.b, 'S(x)', { color: C.max, gap: 12 * g.u }); if (x > .1 * q.b && x < .93 * q.b) foot(g, x); const c = { root: [3.3, 2.1], sin: [PI / 2 + .55, PI / 2 - .55], sq: [.86, .86], two: [.8, .42] }[k]; g.text(c[Math.abs(c[0] - x) < q.b * .2 ? 1 : 0], 0, '面積＝V', { fixed: true, anchor: 'm', dy: -f * 1.5, color: C.main, bold: true, size: 1.1 }); }
  else if (fine === 0 && on <= n * m) { g.pt(d.x1, S(d.x1), { color: C.max, r: 7 }); above(g, S, d.x1, 0, q.b, 'S(x)', { color: C.max, gap: 12 * g.u }); g.seg([d.x0, 0], [d.x1, 0], { color: C.gold, w: 6 }).text((d.x0 + d.x1) / 2, 0, 'Δx', { fixed: true, anchor: 'm', dy: f * .95, color: C.gold, bold: true }); }
};
const gview = s => { const q = M.F[s.f], m = { root: 4 * PI, sq: PI, sin: PI, two: PI / 4 }[s.f]; return { x: [-.13 * q.b, 1.12 * q.b], y: [-.13 * m, 1.18 * m] }; };
const pview = s => ({ root: { x: [-.45, 4.5], y: [-.55, 2.65] }, sin: { x: [-.4, 3.6], y: [-.4, 1.5] } }[s.f] || { x: [-.16, 1.25], y: [-.16, 1.2] });

const STEPS = s => { const t = T[s.f], two = s.f === 'two', R = { root: '\\sqrt{x}', sq: 'x^2', sin: '\\sin x' }[s.f], d = two ? '穴のあいた円板' : '円板';
  return [two ? '$x$ の所で、軸と垂直な線分をとる。線分は $y=x^2$ から $y=x$ まで。' : `$x$ の所で、軸と垂直な線分をとる。長さは $y=${R}$`,
    two ? '$x$ 軸のまわりに1回転。線分は軸からはなれて回るので、穴のあいた円をえがく。' : '$x$ 軸のまわりに1回転。線分は、$x$ 軸上の点を中心に回って円をえがく。',
    two ? '断面を正面から見る。半径 $x$ の円から、半径 $x^2$ の円をのぞいた形。$S(x)=\\pi x^2-\\pi(x^2)^2$' : `断面を正面から見ると、半径 $${R}$ の円。断面積は $S(x)=${t.S}$`,
    `断面にうすい厚さ $\\Delta x$ をつけると${d}になる。体積は 底面積×高さ で、$S(x)\\,\\Delta x$`,
    `${d}を左から並べる。1枚の体積は、グラフの長方形1本の面積（縦 $S(x)$、横 $\\Delta x$）と同じ。`,
    `$\\Delta x\\to0$ で段がなくなり、もとの立体になる。体積の合計は $\\displaystyle\\int_0^{${t.end}}S(x)\\,dx=${t.W}$`]; };

MA.define({
  id: 'm3-revolution', subject: '3', unit: '積分法の応用',
  title: '回転体の体積',
  lead: '$x$ の位置を動かして、平面の図の<b>縦の線分</b>が、立体の中でどんな<b>断面</b>になるかを見よう。',
  problem: s => `${T[s.f].p.replace(/\$$/, '$ ')}で囲まれた部分を、$x$ 軸のまわりに1回転してできる立体の体積 $V$ を求めよ。`,
  vary: '$x$（立体を切る位置）',
  params: [
    { key: 'f', type: 'choice', pick: true, label: '図形', init: 'root', options: [['root', '$\\sqrt{x}$'], ['sq', '$x^2$'], ['sin', '$\\sin x$'], ['two', '$x$ と $x^2$ の間']] },
    { key: 'x', label: '位置 $x$', name: 'x', min: 0, max: 4, step: .1, init: 2.5, marks: [0, 1, 2, 3, 4], when: s => s.f === 'root' },
    { key: 'p', label: '位置 $x$', name: 'x', min: 0, max: 1, step: .01, init: .6, marks: [0, .5, 1], when: s => s.f === 'sq' || s.f === 'two' },
    { key: 'k', label: '位置 $x$', name: 'x', min: 0, max: 24, step: 1, init: 9, marks: [[0, '0'], [12, 'π/2'], [24, 'π']], show: pifrac, when: s => s.f === 'sin' },
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEPS }
  ],
  layout: 'row',
  plots: [
    { ratio: .5, title: '回す前の図形', when: s => s.st <= 1, view: s => ({ ...pview(s), equal: true }), draw: plane, handles: s => [{ x: X(s), y: M.F[s.f].f(X(s)), name: '位置 x', move: x => s.f === 'root' ? { x } : s.f === 'sin' ? { k: x * 24 / PI } : { p: x } }] },
    { ratio: .5, title: '断面を正面から見た形', when: s => s.st > 1 && s.st <= 3, view: s => { const c = M.F[s.f].top * 1.14; return { x: [-c, c], y: [-c, c], equal: true }; }, draw: front },
    { ratio: .5, title: '縦が断面積 $S(x)$、横が厚さの長方形', when: s => s.st > 3, view: gview, draw: graph },
    { ratio: .54, title: '立体', view: solidView, draw: drawSolid }
  ],
  thumb: { f: 'root', x: 2.5, st: 2 }, thumbPlot: 3,
  // 穴のある断面：正しい面積と、線分をそのまま半径にした面積をくらべる
  table: (s, on) => { if (s.f !== 'two' || s.st < 2) return null; const x = X(s), v = w => { const c = w / PI; return `$${Math.abs(c - MA.round(c, 4)) < 1e-11 ? num(c, 4) : `${(Math.trunc(c * 1e4 + 1e-7) / 1e4).toFixed(4)}\\cdots`}${Math.abs(c) < 1e-12 ? '' : '\\,\\pi'}$`; };
    return { title: `$x=${num(x)}$ での断面`, rows: [['ドーナツ形', { calc: 'ok', label: '$\\pi x^2-\\pi(x^2)^2$', value: v(M.S('two', x)) }], ['線分が半径', { calc: 'ng', label: '$\\pi(x-x^2)^2$', value: v(M.solid('two', x)) }]],
      note: on('ok') && on('ng') ? (x < 1e-9 || x > 1 - 1e-9 ? 'ここでは線分の長さが $0$ で、断面がない。' : '断面に穴があるので、面積は同じにならない。') : '' }; },
  readout: s => { const t = T[s.f]; return [
    ...(s.st >= 2 ? [['断面積 $S(x)$', `$${t.S}$`, C.max]] : []), ...(s.st >= 5 ? [['求める体積 $V$', `$\\displaystyle\\int_0^{${t.end}} S(x)\\,dx=${t.W}$`, C.main]] : [])]; },
  points: [
    '断面積 $S(x)=\\pi\\{f(x)\\}^2$ を積み上げて $V=\\pi\\displaystyle\\int_a^b\\{f(x)\\}^2dx$',
    '2曲線の間（$f(x)\\geqq g(x)\\geqq0$）：$V=\\pi\\displaystyle\\int_a^b\\left(\\{f(x)\\}^2-\\{g(x)\\}^2\\right)dx$',
    '$\\{f(x)-g(x)\\}^2$ を積分するのは誤り（断面に穴がなくなる）。'
  ],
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
