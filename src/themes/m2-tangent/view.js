(() => {
const { C, num, prog } = MA, M = MA.math['m2-tangent'];
const RED = t => `\\textcolor{${MA.C.max}}{${t}}`;
const T = { // 式の表示と図の範囲。v：縦の差、q：h で割った式（赤は h とともに 0 に近づく部分）、m：近づく先
  sq: { f: 'x^2', d: '2x', v: '(a+h)^2-a^2=2ah+h^2', q: `2a${RED('+h')}`, m: '2a', y: [-1.9, 7.3], dy: [-4.8, 4.8] },
  cap: { f: '-x^2+4', d: '-2x', v: '-(a+h)^2+a^2=-2ah-h^2', q: `-2a${RED('-h')}`, m: '-2a', y: [-3.1, 6.1], dy: [-4.8, 4.8] },
  cub: { f: 'x^3-3x', d: '3x^2-3', v: '3a^2h+3ah^2+h^3-3h', q: `3a^2-3${RED('+3ah+h^2')}`, m: '3a^2-3', y: [-9.4, 9.4], dy: [-4.6, 10.2] },
  half: { f: '\\frac12x^3', d: '\\frac32x^2', v: '\\dfrac12(3a^2h+3ah^2+h^3)', q: `\\dfrac32a^2${RED('+\\dfrac32ah+\\dfrac12h^2')}`, m: '\\dfrac32a^2', y: [-8.8, 8.8], dy: [-1.4, 7.2] }
};
const N1 = s => Math.ceil((s.st || 0) - 1e-6), st = s => s.st || 0;
/** いま図にかく h。段階3 で 0 へ近づける */
const now = s => N1(s) < 3 ? s.h : M.shrink(s.h, prog(st(s), 3, .1, 1));
const VX = [-3.1, 3.1], W = VX[1] - VX[0], R = .5;
const eq = v => (Math.abs(v - MA.round(v, 4)) < 1e-9 ? '=' : '\\fallingdotseq ') + num(v, 4);
const tan = s => N1(s) >= 4;   // 接線を見せているか
const lens = s => M.lens(s.fn, s.a, now(s), W, T[s.fn].y[1] - T[s.fn].y[0]);
/** 直線が枠から出る手前の点（文字を置く場所）。side: 1 右、-1 左 */
const edge = (m, y0, x0, V, side, k = .13) => {
  const dx = V.x[1] - V.x[0], dy = V.y[1] - V.y[0]; let x = side > 0 ? V.x[1] - k * dx : V.x[0] + k * dx; const y = y0 + m * (x - x0), lo = V.y[0] + (k > .13 ? .24 : .09) * dy, hi = V.y[1] - (k > .13 ? .24 : .09) * dy;
  if (y > hi && y0 < hi) x = x0 + (hi - y0) / m; else if (y < lo && y0 > lo) x = x0 + (lo - y0) / m; return [x, y0 + m * (x - x0)];
};
/** 傾き m の直線から垂直に離して文字を置く。up: 1 線の上側、-1 下側。wide: 文字の幅（字数） */
const beside = (g, p, m, up, t, o = {}) => { const k = m * g.ky / g.kx, L = Math.hypot(1, k), F = g.fs, w = (o.wide || .8) * F / 2, nx = -up * k / L, ny = -up / L, d = .5 * F + Math.abs(nx) * w + Math.abs(ny) * .45 * F; g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: nx * d, dy: ny * d, bold: true, color: o.color }); };
/** 接線・直線AB・横h縦の三角形・2点。元の図と虫めがねで共通 */
const lines = (g, s, V, big) => {
  const { fn, a } = s, h = now(s), n = N1(s), y = M.f(fn, a), t = M.tangent(fn, a), r = M.rate(fn, a, h), z = r === null, side = h < 0 ? -1 : 1, up = z || r * h >= 0 ? 1 : -1; // up: 三角形と反対の側
  const far = big || Math.abs(h) >= .3;
  g.fn(x => M.f(fn, x), { w: big ? 7.5 : 4.5, n: 300 });
  if (tan(s)) g.fn(x => t.m * x + t.b, { color: C.min, w: 3.4, op: prog(st(s), 4) });
  if (!z && n < 4) {
    const b = [a + h, M.f(fn, a + h)], c = [b[0], y];
    g.fn(x => y + r * (x - a), { color: C.max, w: 3, dash: true });
    if (n > 0) { const u = prog(st(s), 1); if (far) g.seg([a, y], [a + h * Math.min(1, 2 * u), y], { color: C.gold, w: 3.4 }).seg(c, [b[0], y + (b[1] - y) * Math.max(0, 2 * u - 1)], { color: C.gold, w: 3.4 });
    if (big && u === 1) {
      g.text(a + h / 2, y, 'h', { fixed: true, anchor: 'm', dy: up * .8 * g.fs, color: C.gold, bold: true });
      
      if (Math.abs(b[1] - y) * g.ky > 3.2 * g.fs) g.text(b[0], y + (b[1] - y) * .5, 'f(a+h)-f(a)', { fixed: true, anchor: side > 0 ? 'l' : 'r', dx: side * .5 * g.fs, color: C.gold, bold: true, size: .9 });
    } }
    g.pt(b[0], b[1], { color: C.max, r: 8 }); if (far) beside(g, b, r, up, 'B', { color: C.max });
    // 直線の名前は、曲線と反対の側・枠の端に置く
    if (big) { const p = edge(r, y, a, V, side); beside(g, p, r, M.f(fn, p[0]) > p[1] ? -1 : 1, '直線AB', { color: C.max, wide: 3.5 }); }
  }
  if (tan(s) && big && st(s) >= 4) beside(g, edge(t.m, y, a, V, -side), t.m, -up, '接線', { color: C.min, wide: 2 });
  g.pt(a, y, { color: C.accent, r: 9 }); beside(g, [a, y], z ? t.m : r, up, 'A', { color: C.accent });
};
const snap = x => MA.clamp(MA.round(Math.round(x * 10) / 10, 1), -1.5, 1.5);
const STEPS = s => { const { f, d, v, q, m } = T[s.fn], z = Math.abs(s.h) < 1e-9, no = '$h=0$ では $\\mathrm{B}$ が $\\mathrm{A}$ に重なり、傾きは $\\dfrac00$ の形で決まらない。$h$ を $0$ 以外にする。';
  return ['点 $\\mathrm{A}$ と $\\mathrm{B}$ を結ぶ直線の傾きを調べる。$\\mathrm{B}$ を $\\mathrm{A}$ に近づけると、傾きは決まった値に近づくか。',
    z ? no : '横の差は $h$、縦の差は $f(a+h)-f(a)$。傾きは $\\dfrac{f(a+h)-f(a)}{h}$（平均変化率）。',
    z ? no : `縦の差は $${v}$。$h$ で割ると、傾きは $${q}$`,
    `$h$ を $0$ に近づけると、$${q}$ の赤い部分は $0$ に近づく。だから傾きは $${m}$ に近づく。`,
    `近づいた先の直線が $\\mathrm{A}$ における接線で、傾きは $f'(a)=${m}$。拡大すると、曲線とほとんど重なる。`,
    `$a$ を動かして、接線の傾き $f'(a)$ を記録する。点をつなぐと導関数 $f'(x)=${d}$ のグラフ。`]; };
MA.define({
  id: 'm2-tangent', subject: '2', unit: '微分法と積分法',
  title: '平均変化率から接線へ',
  lead: '傾きの式を計算すると、$h$ を $0$ に近づけたときに消える部分が見える。残った数が接線の傾き $f\'(a)$。',
  problem: s => `関数 $f(x)=${T[s.fn].f}$ のグラフ上の2点 $\{\\mathrm{A}(a,\\ f(a))}$、$\{\\mathrm{B}(a+h,\\ f(a+h))}$ を結ぶ直線の傾きは、$h$ が $0$ に近づくとき何に近づくか。`,
  vary: s => N1(s) < 3 ? '$h$（$\\mathrm{AB}$ の横の差）と $a$（$\\mathrm{A}$ の $x$ 座標）' : '$a$（$\\mathrm{A}$ の $x$ 座標）',
  params: [
    { key: 'h', label: '$h$（ABの横の差）', name: 'h', min: -1, max: 1, step: .01, init: 1, marks: [-1, 0, 1], when: s => N1(s) < 3 },
    { key: 'a', label: '$a$（Aの $x$ 座標）', name: 'a', min: -1.5, max: 1.5, step: .1, init: .5, marks: [-1, 0, 1] },
    { key: 'fn', type: 'choice', pick: true, label: '$f(x)$', init: 'sq', options: [['sq', '$x^2$'], ['cap', '$-x^2+4$'], ['cub', '$x^3-3x$'], ['half', '$\\frac12x^3$']] },
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEPS }
  ],
  layout: 'row',
  plots: [
    { ratio: R, view: s => ({ x: VX, y: T[s.fn].y }), draw(g, s) {
      const V = { x: VX, y: T[s.fn].y };
      const h = now(s), wide = Math.abs(h) >= .6 && N1(s) < 4, foots = [s.a, ...(wide ? [s.a + h] : [])];
      g.axes({ xticks: false, yticks: false, origin: !foots.some(x => x > -.7 && x < .35) });
      // 問題文の a と a+h を x 軸の上に示す
      const foot = (x, t, color) => { g.seg([x, 0], [x, M.f(s.fn, x)], { color: C.gray, w: 1.6, dash: true }).pt(x, 0, { r: 4, color, label: t, bold: true, keep: true, dir: M.f(s.fn, x) < 0 ? 'n' : 's' }); };
      foot(s.a, 'a', C.accent); if (wide) foot(s.a + h, 'a+h', C.max);
      if (N1(s) < 5) { const l = lens(s); g.rect(l.x[0], l.y[0], l.x[1] - l.x[0], l.y[1] - l.y[0], { color: C.gray, w: 2, fill: C.gold, fop: .1 }); }
      lines(g, s, V, false); // 直線の名前は拡大図にだけ書く（色は結果の欄と同じ）
    },
    handles: s => [
      { x: s.a, y: M.f(s.fn, s.a), name: '点A', move: x => ({ a: snap(x) }) },
      ...(Math.abs(s.h) >= .12 && N1(s) < 3 ? [{ x: s.a + s.h, y: M.f(s.fn, s.a + s.h), name: '点B', move: (x, y, q) => ({ h: MA.clamp(MA.round(x - q.a, 2), -1, 1) }) }] : [])] },
    { ratio: R, when: s => N1(s) < 5, title: 'うすい四角の中を拡大', view: s => { const l = lens(s); return { x: l.x, y: l.y }; }, draw(g, s) {
      const l = lens(s); lines(g, s, l, true);
    } },
    { ratio: R, when: s => N1(s) >= 5, title: '横軸は $a$：<b style="color:#0b7a75">接線の傾き</b>を点で記録', view: s => ({ x: VX, y: T[s.fn].dy }), draw(g, s) {
      const { fn, a } = s, m = M.df(fn, a), u = prog(st(s), 5), end = -1.5 + (a + 1.5) * Math.min(1, u * 1.6);
      g.axes({ x: 'a', y: '', xticks: fn === 'cub' ? [[-1, '-1'], [1, '1']] : false, yticks: false, origin: a > .3 || a < -1.3 || Math.abs(m) > 2.9 });
      if (u > .6) g.fn(x => M.df(fn, x), { color: C.main, w: 3, op: (u - .6) / .4 });
      MA.range(-1.5, a, .1).forEach(x => { if (x <= end + 1e-9) g.pt(x, M.df(fn, x), { color: C.min, r: 5 }); });
      if (u < 1) return;
      // 記録した点は左に並ぶので、文字は右。右上がりなら下、右下がりなら上へよせる
      const k = (M.df(fn, a + .01) - m) / .01; g.pt(a, m, { color: C.min, r: 9 }).text(a, m, "f '(a)", { fixed: true, anchor: 'l', dx: .8 * g.fs, dy: MA.clamp(k, -1, 1) * .6 * g.fs, color: C.min, bold: true });
      const x = fn === 'cub' || fn === 'half' ? -1.9 : -2.1; g.text(x, M.df(fn, x), "f '(x)", { color: C.main, bold: true, dir: fn === 'cap' ? 'e' : 'w', gap: 10 });
    } }
  ],
  // h を 0 に近づけたときの傾き。右から（h>0）と左から（h<0）が同じ値に近づくのを、押して確かめる
  table: (s, on) => {
    const { fn, a } = s, H = [1, .1, .01], cell = (h, k) => ({ calc: k, label: '傾き', value: `$${num(M.rate(fn, a, h), 4)}$` });
    return { head: ['$h$', '$h>0$', '$h<0$'], rows: H.map((h, i) => [`$\\pm${h}$`, cell(h, 'p' + i), cell(-h, 'n' + i)]),
      note: ['p1', 'p2', 'n1', 'n2'].every(on) ? `右からも左からも <b>$f'(${num(a)})=${num(M.df(fn, a), 4)}$</b> に近づく。` : '' };
  },
  readout: s => {
    const { fn, a } = s, r = M.rate(fn, a, now(s)), t = M.tangent(fn, a);
    return tan(s) ? [["接線の傾き $f'(a)$", `$f'(${num(a)})${eq(t.m)}$`, C.min]] : [['直線 $\\mathrm{AB}$ の傾き', r === null ? '$\\dfrac{0}{0}$ の形で、決まらない' : `$\\dfrac{f(a+h)-f(a)}{h}${eq(r)}$`, C.max]];
  },
  points: [
    '平均変化率 $\\frac{f(a+h)-f(a)}{h}$（$h\\neq0$）は、直線 $\\mathrm{AB}$ の傾き。',
    '微分係数 $f\'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}$ は、$\\mathrm{A}$ における接線の傾き。',
    '接線の方程式は $y-f(a)=f\'(a)(x-a)$。',
    '$a$ に $f\'(a)$ を対応させる関数が導関数 $f\'(x)$。'
  ],
  exercises: [
    { level: '基本', q: '$f(x)=x^2+2x$ について、次を求めよ。<br>(1) $x$ が $1$ から $4$ まで変わるときの平均変化率<br>(2) $x=1$ における微分係数', hint: '(1) は $\\dfrac{f(4)-f(1)}{4-1}$。(2) は $f\'(x)$ に $x=1$ を代入。',
      a: '(1) $f(4)=24,\\ f(1)=3$ から $\\dfrac{24-3}{3}=7$<br>(2) $f\'(x)=2x+2$ から $f\'(1)=4$' },
    { level: '基本', q: '$f(x)=3x^2$ の $x=2$ における微分係数を、<b>定義にしたがって</b>（極限の計算で）求めよ。', hint: '$f(2+h)=3(2+h)^2$ を展開し、$h$ で約分してから $h$ を $0$ に近づける。',
      a: '$\\dfrac{3(2+h)^2-12}{h}=\\dfrac{12h+3h^2}{h}=12+3h$。<br>$h$ を $0$ に近づけると $12$ に近づくから、$f\'(2)=12$。' },
    { level: '標準', q: '曲線 $y=x^3-4x+1$ について、次を求めよ。<br>(1) 曲線上の点 $(2,\\ 1)$ における接線の方程式<br>(2) (1)の接線に平行な、もう1本の接線の方程式', hint: '平行な直線は傾きが等しい。$f\'(x)$ が(1)の傾きと同じになる $x$ をさがす。',
      a: '(1) $f\'(x)=3x^2-4$、$f\'(2)=8$。$y-1=8(x-2)$ から $y=8x-15$<br>(2) $3x^2-4=8$ から $x=\\pm2$。もう一方の接点は $(-2,\\ 1)$ で、$y-1=8(x+2)$ から $y=8x+17$' },
    { level: '発展', q: '点 $(1,\\ -1)$ から曲線 $y=x^2-2x+4$ に引いた接線の方程式をすべて求めよ。', hint: '点 $(1,-1)$ は曲線上にない。接点の $x$ 座標を $t$ とおいて接線の式を作り、$(1,-1)$ を通る条件を考える。',
      a: '接点を $(t,\\ t^2-2t+4)$ とおくと、接線は $y=(2t-2)(x-t)+t^2-2t+4=(2t-2)x-t^2+4$。<br>$(1,-1)$ を通るから $-1=2t-2-t^2+4$、すなわち $t^2-2t-3=0$ で $t=-1,\\ 3$。<br>$t=-1$ のとき $y=-4x+3$、$t=3$ のとき $y=4x-5$' },
    { level: '発展', q: '$f(x)=x^2$ のとき、$x$ が $a$ から $a+h$ まで変わるときの平均変化率は、2点の<b>真ん中</b> $x=a+\\dfrac h2$ における微分係数に等しいことを示せ。$f(x)=x^3$ でも成り立つか。', hint: '$f\'\\Bigl(a+\\dfrac h2\\Bigr)$ を $a$ と $h$ の式で表して比べる。',
      a: '$f(x)=x^2$：平均変化率は $2a+h$、$f\'\\Bigl(a+\\dfrac h2\\Bigr)=2\\Bigl(a+\\dfrac h2\\Bigr)=2a+h$ で等しい。<br>$f(x)=x^3$：平均変化率は $3a^2+3ah+h^2$、$f\'\\Bigl(a+\\dfrac h2\\Bigr)=3\\Bigl(a+\\dfrac h2\\Bigr)^2=3a^2+3ah+\\dfrac34h^2$。差は $\\dfrac14h^2$ で、$h\\neq0$ だから等しくならない。' }
  ],
  thumb: { a: .5, h: 1, st: 1 }
});
})();
