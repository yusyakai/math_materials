(() => {
const { C, num } = MA, M = MA.math['m3-e-tangent'];
const P = (s, i, a, b) => MA.prog(s.st, i, a, b), mix = (a, b, u) => a + (b - a) * u, touch = s => s.mode === 'touch';
const V = { base: { x: [-1.7, 2.3], y: [-.55, 3.7], equal: true }, touch: { x: [-3.4, 2.4], y: [-.75, 4.85], equal: true } };
/** 点の文字を、点から決まった向き（文字の大きさの何倍か）へ置く。clear なら y 軸に重なるとき右へよける */
const lab = (g, x, y, t, dx, dy, color, clear) => { let X = g.X(x) + dx * (g.fs + 4 * g.u); const h = g.fs * .38 + 4 * g.u, ax = g.X(0); if (clear && Math.abs(X - ax) < h) X = ax + h; g.text(g.ux(X), g.uy(g.Y(y) + dy * (g.fs + 4 * g.u)), t, { fixed: true, anchor: 'm', color, bold: true }); };
const NS = [10, 100, 1000, 10000], HS = [.1, .01, .001], ET = 'e=2.71828\\cdots';
const STEPS = s => {
  if (touch(s)) return ['接点 P を動かすと T も H も動く。線分 TH の長さはどうなるか。', "$(e^x)'=e^x$ だから、P での接線の傾きは $e^t$", '直角三角形 PTH で見ると、接線の傾きは $\\dfrac{\\mathrm{PH}}{\\mathrm{TH}}$', 'PH は P の $y$ 座標 $e^t$。傾きも $e^t$ だから $\\dfrac{e^t}{\\mathrm{TH}}=e^t$。よって TH $=1$'];
  const z = Math.abs(s.h) < 1e-9 ? 'Q が A に重なると、曲線が1つに決まらない。$h$ を $0$ 以外にする。' : '';
  return ['A を通る傾き $1$ の直線に、A で接する曲線 $y=a^x$ をさがす。', z || '直線の上に点 Q$(h,\\ 1+h)$ をとり、A と Q の両方を通る曲線 $y=a^x$ をかく。',
    z || 'Q の高さは、曲線で $a^h$、直線で $1+h$。$a^h=1+h$ だから $a=(1+h)^{\\frac1h}$', 'Q を直線にそって A に近づける（$h\\to0$）。直線 AQ の傾きはずっと $1$ なので、A での接線の傾きも $1$ になる。',
    `このときの $a$ が $e$。$\\displaystyle e=\\lim_{h\\to0}(1+h)^{\\frac1h}$。$h=\\dfrac1n$ として値を計算する。`,
    `曲線 $y=e^x$ で、直線 AB の傾きは $\\dfrac{e^h-1}{h}$。$h\\to0$ で、接線の傾き $1$ に近づく。`]; };
/* 底 e：直線 y=x+1 と、A・Q を通る曲線 */
const drawBase = (g, s) => {
  const f = g.fs, st = s.st, [p1, p2, p3, p5] = [1, 2, 3, 5].map(i => P(s, i)), near0 = Math.abs(s.h) < 1e-9, h = st > 2 && st <= 4 ? s.h * (1 - p3) : s.h, a = st > 4 ? M.E : M.through(h), y = x => M.f(a, x), Q = [h, 1 + h], right = s.h > 0;
  g.axes({ xticks: false, yticks: false });
  if (p2 && st <= 3 && !near0) { const o = 1 - p3; g.seg([h, 0], [h, (1 + h) * p2], { color: C.gold, w: 5, op: o }); }
  if (st > 4 && !near0) { const B = [h, y(h)]; g.poly([[0, 1], [h, 1], B], { fill: C.gold, fop: .25 * p5, color: 'none' }).line([0, 1], B, { color: C.gold, w: 3, op: p5 }).seg([0, 1], [h, 1], { color: C.gold, w: 4, op: p5 }).seg([h, 1], B, { color: C.gold, w: 4, op: p5 }); }
  g.fn(x => x + 1, { color: C.sub, w: p3 === 1 && st <= 4 ? 5 : 3.5 });
  if (st > 2 && st < 5 && !near0) for (const k of [1, .6, .3]) if (k > 1 - p3 + 1e-9) g.fn(x => M.f(M.through(s.h * k), x), { color: '#93a4c3', w: 1.6, n: 200, op: 1 - p5 }); // 通ってきた曲線
  if (p1 && (!near0 || st > 2)) g.fn(y, { w: 5, n: 400, op: p1 });
  g.text(-1.35, -.35, 'y=x+1', { color: C.sub, bold: true, fixed: true, anchor: 'r', dx: -f * .5 });
  if (p1 > .6 && (!near0 || st > 2)) g.text(-1.55, y(-1.55), p3 === 1 ? 'y=e^{x}' : 'y=a^{x}', { color: C.main, bold: true, fixed: true, anchor: 'm', dy: -f * 1.05 });
  if (st <= 4 && !near0 && p1 > .3 && p3 < 1) { g.pt(...Q, { color: C.min, r: 8 }); if (Math.abs(h) * g.kx > f) right ? g.text(...Q, 'Q', { fixed: true, anchor: 'm', dx: -f * .9, dy: -f * .85, color: C.min, bold: true }) : lab(g, ...Q, 'Q', -.65, -.75, C.min); }
  if (p1 > .6 && p2 < .6 && st <= 2 && !near0) g.drop(...Q, { y: false }).text(h, 0, 'h', { fixed: true, anchor: 'm', dy: f * .85, color: C.min, bold: true });
  if (p2 > .6 && p3 < .3 && !near0) g.text(right ? h : 0, (1 + h) / 2, 'a^{h}=1+h', { fixed: true, anchor: 'l', dx: f * .5, color: C.gold, bold: true }).text(h, 0, 'h', { fixed: true, anchor: 'm', dy: f * .85, color: C.min, bold: true });
  if (p5 > .6 && !near0) { const B = [h, y(h)], big = Math.abs(h) * g.kx > f * 1.8; g.pt(...B, { color: C.gold, r: 8 }); if (Math.abs(h) * g.kx > f) lab(g, ...B, 'B', right ? -.7 : .75, right ? -.75 : .8, C.gold);
    if (big) { g.text(h / 2, 1, 'h', { fixed: true, anchor: 'm', dy: right ? f * .8 : -f * .8, color: C.gold, bold: true }); if (Math.abs(y(h) - 1) * g.ky > f * 1.3) g.text(h, (1 + y(h)) / 2, right ? 'e^{h}-1' : '1-e^{h}', { fixed: true, anchor: right ? 'l' : 'r', dx: (right ? 1 : -1) * f * .5, color: C.gold, bold: true }); } }
  g.pt(0, 1, { color: C.accent, r: 9 }); lab(g, 0, 1, 'A', .8, .75, C.accent);
};
/* 接線と x 軸 */
const drawTouch = (g, s) => {
  const r = M.touch(s.t), k = s.t, Pt = [k, r.y], T = [r.foot, 0], F = [k, 0], [p1, p2, p3] = [1, 2, 3].map(i => P(s, i)), f = g.fs, tall = r.y * g.ky > 1.6 * f;
  g.axes({ xticks: false, yticks: false, origin: false });
  if (p2) g.poly([T, F, Pt], { fill: C.gold, fop: .22 * p2, color: 'none' }).angle(F, T, Pt, { right: true, color: C.gold });
  g.fn(x => Math.exp(x), { w: 5 }).fn(x => r.m * x + r.b, { color: C.max, w: 3.5 }).seg(F, Pt, { color: C.gray, w: 2, dash: true });
  if (p2) g.seg(T, [mix(T[0], F[0], p2), 0], { color: C.sub, w: 6 }).seg(F, [k, r.y * p2], { color: C.gold, w: 6 });
  if (p1 > .6 && s.st < 3) { const y = Math.min(r.y + 1.1, 4.3), x = (y - r.b) / r.m; g.text(x, y, '傾き e^{t}', { fixed: true, anchor: 'l', dx: f * .7, color: C.max, bold: true }); }
  if (p3 > .6) { if (tall) g.side(F, Pt, 'e^{t}', { from: T, color: C.gold, bold: true }); g.text(k - .5, 0, '1', { fixed: true, anchor: 'm', dx: Math.abs(k - .5) * g.kx < f * .7 ? f * .7 - (k - .5) * g.kx : 0, dy: f * .9, color: C.sub, bold: true, size: 1.15 }); }
  g.text(-2.75, Math.exp(-2.75), 'y=e^{x}', { color: C.main, bold: true, fixed: true, anchor: 'm', dy: -f * 1.1 });
  g.pt(...F, { color: C.gray, r: 5 }).pt(...T, { color: C.max, r: 7 }).pt(...Pt, { color: C.accent, r: 9 });
  lab(g, ...T, 'T', .6, .75, C.max, true); lab(g, ...F, 'H', .6, .75, C.ink, true); lab(g, ...Pt, 'P', -1.1, -1.05, C.accent, true);
};
MA.define({
  id: 'm3-e-tangent', subject: '3', unit: '微分法',
  title: '指数関数の接線と e',
  lead: '点 $(0,\\ 1)$ で傾き $1$ の直線に接する指数関数をさがすと、底が $e=2.718\\cdots$ に決まる。',
  problem: s => touch(s) ? '曲線 $y=e^x$ 上の点 $\\mathrm{P}(t,\\ e^t)$ での接線と $x$ 軸の交点を $\\mathrm{T}$、$\\mathrm{P}$ から $x$ 軸に下ろした垂線を $\\mathrm{PH}$ とする。線分 $\\mathrm{TH}$ の長さを求めよ。'
    : '曲線 $y=a^x$ が点 $\\mathrm{A}(0,\\ 1)$ で直線 $y=x+1$ に接するような底 $a$ を、極限の式で表せ。',
  vary: s => touch(s) ? '$t$（接点 $\\mathrm{P}$ の $x$ 座標）を $-2$ から $1.5$ まで' : '$h$（直線や曲線の上にとる、もう1つの点の $x$ 座標）を $-0.5$ から $1$ まで',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '問い', init: 'base', options: [['base', '底 $e$'], ['touch', '接線と $x$ 軸']] },
    { key: 'h', label: '$h$', name: 'h', min: -.5, max: 1, step: .05, init: 1, marks: [-.5, 0, .5, 1], when: s => !touch(s) && (s.st > 0 && s.st < 3 || s.st > 4) },
    { key: 't', label: '$t$', name: 't', min: -2, max: 1.5, step: .05, init: .5, marks: [-1, 0, 1], when: touch },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS }
  ],
  plots: [{ ratio: .84, view: s => V[s.mode], draw: (g, s) => touch(s) ? drawTouch(g, s) : drawBase(g, s),
    handles: s => { const near = v => MA.round(Math.round(v * 20) / 20, 2); return touch(s) ? [{ x: s.t, y: Math.exp(s.t), name: '接点P', move: x => ({ t: MA.clamp(near(x), -2, 1.5) }) }]
      : s.st >= 1 && s.st <= 2 || s.st >= 5 ? [{ x: s.h, y: s.st >= 5 ? Math.exp(s.h) : 1 + s.h, name: '点を動かす', move: x => ({ h: MA.clamp(near(x), -.5, 1) }) }] : []; } }],
  table: (s, on) => {
    if (touch(s)) { if (s.st < 3) return null; const r = M.touch(s.t); return { rows: [['$\\mathrm{T}$ の $x$ 座標', `$${num(r.foot)}$`], ['$\\mathrm{H}$ の $x$ 座標', `$${num(s.t)}$`], ['線分 $\\mathrm{TH}$', { calc: 'TH', label: '$\\mathrm{TH}$', value: `$${num(s.t - r.foot)}$` }]], note: on('TH') ? '$t$ を動かしても、$\\mathrm{TH}$ は変わらない。' : '' }; }
    if (s.st >= 5) return { title: '直線 $\\mathrm{AB}$ の傾き', rows: HS.map(h => [`$h=${num(h, 3)}$`, { calc: 'h' + h, label: `$\\dfrac{e^{${num(h, 3)}}-1}{${num(h, 3)}}$`, value: `約 $${M.rate(M.E, h).toFixed(4)}$` }]), note: HS.every(h => on('h' + h)) ? '$h\\to0$ のとき $1$ に近づく。' : '' };
    if (s.st >= 4) return { title: '底 $a=(1+h)^{\\frac1h}$', rows: NS.map(n => [`$h=\\frac{1}{${n}}$`, { calc: 'n' + n, label: `$\\left(1+\\frac{1}{${n}}\\right)^{${n}}$`, value: `約 $${M.through(1 / n).toFixed(4)}$` }]), note: NS.every(n => on('n' + n)) ? `$n\\to\\infty$ のとき $${ET}$ に近づく。` : '' };
    return null;
  },
  points: [
    `$e$ は、$y=a^x$ の点 $(0,1)$ での接線の傾きが $1$ になる底。$\\displaystyle\\lim_{h\\to0}\\frac{e^h-1}{h}=1$`,
    `$(e^x)'=e^x$：接線の傾きは<b>接点の高さ</b>に等しい。底が $a$ なら $(a^x)'=a^x\\log a$`,
    `$\\displaystyle\\lim_{h\\to0}(1+h)^{\\frac1h}=\\lim_{n\\to\\infty}\\left(1+\\frac1n\\right)^n=e$`
  ],
  exercises: [
    { level: '基本', q: '曲線 $y=e^x$ 上の $x=2$ の点における接線の方程式と、その接線が $x$ 軸と交わる点の座標を求めよ。', hint: '傾きは接点の高さと同じ。',
      a: '接点は $(2,\\ e^2)$、傾きは $e^2$。$y-e^2=e^2(x-2)$ より $y=e^2x-e^2$。$y=0$ とすると $x=1$ なので、交点は $(1,0)$。接点の1つ左になっている。', show: { mode: 'touch', t: 1.5, st: 3 } },
    { level: '基本', q: '次の極限を求めよ。<br>(1) $\\displaystyle\\lim_{h\\to0}\\frac{e^{3h}-1}{h}$　(2) $\\displaystyle\\lim_{n\\to\\infty}\\left(1+\\frac2n\\right)^n$', hint: '(1) $3h=k$、(2) $\\dfrac2n=k$ とおき、知っている形を作る。',
      a: '(1) $3h=k$ とおくと $\\displaystyle 3\\cdot\\lim_{k\\to0}\\frac{e^k-1}{k}=3$。<br>(2) $\\dfrac2n=k$ とおくと $n=\\dfrac2k$ で、$\\displaystyle\\lim_{k\\to+0}\\left\\{(1+k)^{\\frac1k}\\right\\}^2=e^2$。' },
    { level: '標準', q: '原点から曲線 $y=e^x$ にひいた接線の方程式と、接点の座標を求めよ。', hint: '接点の $x$ 座標を $t$ とおく。$x$ 軸との交点が原点になるのはいつか。',
      a: '接線 $y-e^t=e^t(x-t)$ が $(0,0)$ を通るので $-e^t=-te^t$。$e^t\\ne0$ だから $t=1$。接線は $y=ex$、接点は $(1,\\ e)$。', show: { mode: 'touch', t: 1, st: 3 } },
    { level: '標準', q: '曲線 $y=2^x$ 上の $x=t$ の点における接線が、$x$ 軸と交わる点の $x$ 座標を $s$ とする。$t-s$ は $t$ によらず一定であることを示し、その値を求めよ。', hint: '$(2^x)\'=2^x\\log2$。',
      a: '接線は $y-2^t=2^t\\log2\\,(x-t)$。$y=0$ とし、$2^t\\ne0$ で割ると $-1=\\log2\\,(s-t)$。よって $t-s=\\dfrac{1}{\\log2}$（約 $1.44$）で一定。底が $e$ なら $\\log e=1$ なので、この差が $1$ になる。' },
    { level: '発展', q: 'すべての実数 $x$ について $e^x\\geqq kx$ が成り立つような、定数 $k$ の値の範囲を求めよ。', hint: '$y=kx$ は原点を通る直線。曲線に接するときの傾きと比べる。$k<0$ のときも調べる。',
      a: '$k<0$ のとき：$x=\\dfrac1k<0$ とすると、$e^x<1=kx$ となり成り立たない。<br>$k=0$ のとき：$e^x>0$ で成り立つ。<br>$k>0$ のとき：$f(x)=e^x-kx$ は $f\'(x)=e^x-k$ より $x=\\log k$ で最小値 $k(1-\\log k)$ をとる。これが $0$ 以上になるのは $\\log k\\leqq1$、すなわち $0<k\\leqq e$。<br>まとめて $0\\leqq k\\leqq e$。$k=e$ が、原点を通る接線 $y=ex$ の場合。' }
  ],
  thumb: { mode: 'base', h: 1, st: 1 }
});
})();
