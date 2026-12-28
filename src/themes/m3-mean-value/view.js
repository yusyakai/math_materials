(() => {
const { C, num } = MA, M = MA.math['m3-mean-value'];
const FN = [
  ['cubic', '$\\frac13x^3-x$', '\\tfrac13x^3-x', 2, -.5, [-1, 0, 1, 2], { x: [-2.8, 3.2], y: [-1.9, 3.7] }],
  ['exp', '$e^x$', 'e^x', 1.5, -.2, [0, 1, 2], { x: [-1.7, 2.5], y: [-1.3, 8] }],
  ['log', '$\\log x$', '\\log x', 5, 1.6, [2, 3, 4, 5, 6, 7], { x: [-.7, 7.8], y: [-.75, 2.5] }],
  ['sqrt', '$\\sqrt{x}$', '\\sqrt{x}', 4, 2.5, [1, 2, 3, 4, 5, 6], { x: [-.8, 6.8], y: [-.55, 3] }],
  ['abs', '$|x|$', '|x|', 2.5, -1, [1, 2, 3], { x: [-2.7, 3.6], y: [-.65, 3.5] }]
];
const D = Object.fromEntries(FN.map(r => [r[0], r])), B = s => s['b_' + s.f], X = s => s['c_' + s.f], S = s => M.solve(s.f, B(s));
/** x 軸の目盛は a と b だけ（原点の O と重なる所では書かない） */
const ab = (g, r) => [[r.a, 'a'], [r.b, 'b']].filter(([x]) => x * g.kx < -1.6 * g.fs || x * g.kx > .4 * g.fs);
const state = (f, b, c, o = {}) => ({ f, ['b_' + f]: b, ['c_' + f]: c, ...o });
const q3 = v => { const z = num(v, 3); return Math.abs(v - MA.round(v, 3)) < 1e-9 ? `=${z}` : `\\fallingdotseq ${z}`; };
/** スライダーの値がいちばん近い目盛りのときは、平行になる c そのものに合わせる */
const CX = (r, s) => M.hit(r.cs, X(s)) ?? X(s);
/** 点の文字の置き場所：曲線の傾き m に垂直な向き（up=1 上側 / -1 下側）。side を渡すと、縦の破線をよけて横へずらす */
const spot = (g, x, y, m, up, gap, dash) => { const k = -m * g.ky / g.kx, L = Math.hypot(k, 1), d = gap + g.fs * .5, e = .36 * g.fs + 5 * g.u; let dx = up * k / L * d; if (dash && Math.abs(dx) < e || Math.abs(g.X(x) + dx - g.X(0)) < e && !m) dx = up * k < 0 ? -e : e; return [g.X(x) + dx, g.Y(y) - up * d / L]; };
const put = (g, [px, py], t, color) => g.text(g.ux(px), g.uy(py), t, { fixed: true, anchor: 'm', bold: true, color });
/** x 軸の c の文字。点と反対の側に置き、a・b の文字とは重ねない */
const onAxis = (g, r, x, y, t, color, low = 0) => { const e = 1.1 * g.fs, X0 = g.X(r.a) + e, X1 = g.X(r.b) - e, below = y >= 0; put(g, [below && X1 > X0 ? MA.clamp(g.X(x), X0, X1) : g.X(x), g.Y(0) + (below ? .9 : -.8) * g.fs + (below ? Math.max(0, 11 * g.u - y * g.ky) * .6 : 0) + low], t, color); };
const names = cs => cs.map((_, i) => cs.length > 1 ? `c_{${i + 1}}` : 'c');
const short = (g, x, y, m, k, o) => { const d = k / Math.hypot(g.kx, m * g.ky); g.seg([x - d, y - m * d], [x + d, y + m * d], o); };
const P = (s, i, a, b) => MA.prog(s.st, i, a, b), DF = { cubic: 'c^2-1', exp: 'e^c', log: '\\dfrac1c', sqrt: '\\dfrac{1}{2\\sqrt c}' };
/** 直線 AB をずらしていって、曲線と最後にふれる点の x（角のある |x| では角の点） */
const last = r => r.cs.length ? r.cs : r.corner === undefined ? [] : [r.corner];
const STEPS = s => { const r = S(s), n = r.cs.length, dn = last(r).map(x => r.F(x) > 0 ? '上' : '下').join('と'), abs = s.f === 'abs';
  return ['接点 P を動かして、接線が直線 AB と平行になる所をさがす。',
    '左辺 $\\dfrac{f(b)-f(a)}{b-a}$ は、横 $b-a$、縦 $f(b)-f(a)$ の直角三角形の斜辺、つまり直線 AB の傾き。',
    `直線 AB を、傾きを変えずに${dn}へずらす。曲線の AB 間の部分と、はなれる直前で止める。`,
    abs ? '最後にふれるのは角の点。$f(x)$ は $x=0$ で微分できず、接線が引けない。' : '最後にふれる点では、ずらした直線が曲線の接線になる。だから、そこで $f\'(c)$ は直線 AB の傾きと等しい。',
    abs ? "$f'(x)$ は $-1$ か $1$ だけで、直線 AB の傾きにはならない。$c$ はない。" : `$f'(c)=${DF[s.f]}$ が直線 AB の傾きに等しいとおいて解く。$a<c<b$ に入る $c$ が答えで、${n}個。`]; };
MA.define({
  id: 'm3-mean-value', subject: '3', unit: '微分法の応用',
  title: '平均値の定理',
  lead: '曲線上の点 $\\mathrm{P}$ を動かして、接線が直線 $\\mathrm{AB}$ と<b>平行になる所</b>を探そう。いつでも見つかるだろうか。',
  problem: s => { const a = M.T[s.f].a; return `$f(x)=${D[s.f][2]},\\ a=${a},\\ b>${s.f === 'abs' ? 0 : a}$ とする。$\\dfrac{f(b)-f(a)}{b-a}=f'(c)\\ ({a<c<b})$ を満たす $c$ があれば求めよ。`; },
  vary: s => `$b$（点 $\\mathrm{B}$ の $x$ 座標）${s.st < 1 ? 'と、$c$（接点 $\\mathrm{P}$ の $x$ 座標）' : ''}`,
  params: [
    { key: 'f', type: 'choice', pick: true, label: '$f(x)$', init: 'cubic', options: FN.map(r => [r[0], r[1]]) },
    ...FN.map(r => ({ key: 'c_' + r[0], label: '$c$', name: 'c', min: MA.round(M.T[r[0]].a + M.STEP, 4), max: MA.round(M.T[r[0]].b1 - M.STEP, 4), step: M.STEP, init: r[4], when: s => s.f === r[0] && s.st < 1 })),
    ...FN.map(r => ({ key: 'b_' + r[0], label: '$b$', name: 'b', min: M.T[r[0]].b0, max: M.T[r[0]].b1, step: .1, init: r[3], marks: r[5], when: s => s.f === r[0] })),
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS }
  ],
  normalize: s => { const k = 'c_' + s.f, m = MA.round(B(s) - M.STEP, 8); return s[k] > m ? { [k]: m } : {}; },
  plots: [
    { ratio: .84, view: s => D[s.f][6],
      handles: s => { const r = S(s), c = X(s); return [{ x: r.b, y: r.fb, name: 'B', move: x => ({ ['b_' + s.f]: x }) }, ...(s.st > 0 ? [] : [{ x: c, y: r.f(c), name: 'P', move: x => ({ ['c_' + s.f]: x }) }])]; },
      draw(g, s) {
        const r = S(s), c = CX(r, s), y = r.f(c), k = r.df(c), h = M.hit(r.cs, c), from = s.f === 'sqrt' ? 0 : s.f === 'log' ? .05 : undefined;
        g.vband(r.a, r.b).axes({ xticks: ab(g, r), yticks: false, origin: false });
        g.fn(r.f, { from, color: '#93a4c3', w: 2, n: 500 });
        g.seg([r.a, r.fa], [r.b, r.fb], { color: C.sub, w: 4.5 });
        g.fn(r.f, { from: r.a, to: r.b, w: 4.5, n: 500 });
        const [p1, p2, p3] = [1, 2, 3].map(i => P(s, i)), fs = g.fs, tri = p1 * (1 - p2);
        if (tri) { const q = [r.b, r.fa], mx = (r.a + r.b) / 2, w = (r.b - r.a) * g.kx, h = Math.abs(r.fb - r.fa) * g.ky, up = r.fb >= r.fa; g.poly([[r.a, r.fa], q, [r.b, r.fb]], { fill: C.gold, fop: .3 * tri, color: 'none' }).seg([r.a, r.fa], q, { color: C.gold, w: 4, op: tri }).seg(q, [r.b, r.fb], { color: C.gold, w: 4, op: tri });
          if (tri > .6) { if (w > fs * 3) g.text(mx, r.fa, 'b-a', { fixed: true, anchor: 'm', dx: Math.abs(mx) * g.kx < fs * 1.6 ? fs * 1.9 - mx * g.kx : 0, dy: (up ? 1 : -1) * fs * .9, color: C.gold, bold: true }); if (h > fs * .9) g.text(r.b, r.fa + (r.fb - r.fa) * .3, 'f(b)-f(a)', { fixed: true, anchor: 'l', dx: fs * .5, dy: s.f === 'abs' ? fs * .9 : 0, color: C.gold, bold: true }); } }
        if (p2) last(r).forEach((x, i) => { // 直線 AB を平行にずらす。もとの直線は残す
          const F = r.F(x), e = (r.b - r.a) * .12, l = v => r.line(v) + F * p2; g.seg([r.a - e, l(r.a - e)], [r.b + e, l(r.b + e)], { color: C.max, w: 4.5, dash: r.cs.length ? undefined : true });
          if (p2 === 1 && Math.abs(F) * g.ky > fs * 1.4 && !p3) g.arrow([x, r.line(x)], [x, r.f(x)], { color: C.gray, w: 2.2 });
          if (p3) { g.seg([x, r.f(x)], [x, r.f(x) * (1 - p3)], { color: C.max, w: 1.8, dash: true }); if (p3 > .6 && r.cs.length) onAxis(g, r, x, r.f(x), names(r.cs)[i], C.max); }
          if (p2 > .9) g.pt(x, r.f(x), { color: C.max, r: 9, open: !r.cs.length }); });
        const go = s.st < 1; if (go) g.seg([c, y], [c, 0], { color: C.gray, w: 1.8, dash: true });
        if (go && k !== null) {
          if (h === null) short(g, c, y, r.m, g.w * .24, { color: C.sub, w: 2, dash: true });
          short(g, c, y, k, g.w * .3, { color: h !== null ? C.max : C.accent, w: h !== null ? 6 : 3.5 });
        }
        g.pt(r.a, r.fa, { color: C.sub, r: 7 }).pt(r.b, r.fb, { color: C.sub, r: 8, label: 'B', bold: true, gap: 20, dir: r.df(r.b) > 1e-9 ? 'se' : 'ne', keep: true });
        put(g, [g.X(r.a) + (s.f === 'cubic' ? .95 : -.95) * g.fs, g.Y(r.fa) + (s.f === 'exp' ? -.9 : .9) * g.fs], 'A', C.sub);
        if (!go) return;
        // P の文字は、曲線がふくらんでいる側（直線 AB と反対の側）
        const up = s.f === 'exp' || s.f === 'cubic' && c > 1e-9 ? -1 : 1, col = h !== null ? C.max : C.accent;
        g.pt(c, y, { color: col, r: 9 }); const at = spot(g, c, y, k ?? 0, up, 20, up < 0 === y > 0); put(g, at, 'P', col);
        onAxis(g, r, c, y, 'c', col, up < 0 && y > 0 ? Math.max(0, at[1] - g.Y(0) + .1 * g.fs) : 0); // 低い所では P の文字の下に置く
      } }
  ],
  table: (s, on) => {
    if (s.st > 0 && s.st < 3) return null; const go = s.st < 1;
    const r = S(s), c = CX(r, s), k = r.df(c), h = M.hit(r.cs, c), v = z => { const t = num(z, 3); return `${Math.abs(z - MA.round(z, 3)) < 1e-9 ? '' : '約 '}$${t}$`; }, ab = ['直線 $\\mathrm{AB}$ の傾き', { calc: 'm', label: '$\\dfrac{f(b)-f(a)}{b-a}$', value: v(r.m) }];
    if (!go) return { rows: [ab, ...(r.cs.length ? r.cs.map((x, i) => ['接線の傾き', { calc: 'k' + i, label: `$f'(${names(r.cs)[i]})$`, value: v(r.df(x)) }]) : [['接線の傾き', '$x<0$ で $-1$、$x>0$ で $1$']])], note: r.cs.length && on('m') && r.cs.every((_, i) => on('k' + i)) ? '傾きが<b>等しい</b>（平行）。' : '' };
    return { rows: [ab, ['接線の傾き', k === null ? '$c=0$ では接線が引けない' : { calc: 'k', label: "$f'(c)$", value: v(k) }]],
      note: on('m') && on('k') && k !== null ? h !== null ? '2つの傾きが<b>等しい</b>（平行）。' : '2つの傾きはちがう。' : '' };
  },
  readout: s => {
    const r = S(s), h = M.hit(r.cs, X(s)); if (s.st > 0 && s.st < 4) return [];
    if (s.st >= 4) return [['求める $c$', r.cs.length ? names(r.cs).map((n, i) => `$${n}${q3(r.cs[i])}$`).join('、') : 'ない', C.max]];
    return [['接線と直線 $\\mathrm{AB}$', r.df(X(s)) === null ? '$x=0$ で微分できない' : h !== null ? '平行！' : 'まだ平行でない', C.max]];
  },
  points: [
    '$a\\leqq x\\leqq b$ で連続、$a<x<b$ で微分可能なら、$\\dfrac{f(b)-f(a)}{b-a}=f\'(c)$ となる $c$ が間に必ずある。',
    '図では：直線 $\\mathrm{AB}$ と平行な接線が、$\\mathrm{A}$ と $\\mathrm{B}$ の間で引ける。',
    '解いた $c$ が $a<c<b$ に入るかを確かめる（端は含まない）。',
    '間に微分できない点があると、$c$ がないこともある（例：$|x|$）。'
  ],
  exercises: [
    { level: '基本', q: '$f(x)=x^3-2x\\ (-1\\leqq x\\leqq 2)$ について、平均値の定理の式を満たす $c$ の値を求めよ。', hint: '$f(-1)=1,\\ f(2)=4$。求めた $c$ が $-1<c<2$ に入るか。',
      a: '$\\dfrac{4-1}{2-(-1)}=1$、$f\'(c)=3c^2-2$ より $3c^2-2=1$、$c=\\pm1$。<br>$-1<c<2$ に入るのは $c=1$（$c=-1$ は端なので除く）。' },
    { level: '基本', q: '$f(x)=\\dfrac1x\\ (2\\leqq x\\leqq 8)$ について、平均値の定理の式を満たす $c$ の値を求めよ。', hint: '$f\'(x)=-\\dfrac1{x^2}$。',
      a: '$\\dfrac{\\frac18-\\frac12}{8-2}=-\\dfrac1{16}$ より $-\\dfrac1{c^2}=-\\dfrac1{16}$。$2<c<8$ だから $c=4$。<br>（$c$ は中央の $5$ ではない。）' },
    { level: '標準', q: '自然数 $n$ について、$\\dfrac1{n+1}<\\log(n+1)-\\log n<\\dfrac1n$ を証明せよ。また、これを使って $\\log 101-\\log 100$ がどんな範囲にあるかを答えよ。', hint: '$f(x)=\\log x$ に、区間 $n\\leqq x\\leqq n+1$ で平均値の定理を使う。', show: state('log', 2, 1.45, { st: 3 }),
      a: '$f(x)=\\log x$ は $x>0$ で微分可能で $f\'(x)=\\dfrac1x$。平均値の定理より<br>$\\dfrac{\\log(n+1)-\\log n}{(n+1)-n}=\\dfrac1c,\\quad n<c<n+1$<br>となる $c$ がある。$0<n<c<n+1$ より $\\frac1{n+1}<\\frac1c<\\frac1n$ だから、不等式が成り立つ。<br>$n=100$ として $\\frac1{101}<\\log101-\\log100<\\frac1{100}$（約 $0.0099$ と $0.01$ の間）。' },
    { level: '標準', q: '次の関数で、$\\dfrac{f(3)-f(0)}{3-0}=f\'(c),\\ 0<c<3$ を満たす $c$ はあるか。あれば求めよ。<br>(1) $f(x)=|x-1|$　(2) $f(x)=|x^2-1|$', hint: 'どちらも $x=1$ で微分できない。$0<x<1$ と $1<x<3$ に分けて $f\'(x)$ を調べる。',
      a: '(1) 左辺は $\\dfrac{2-1}{3}=\\dfrac13$。$f\'(x)$ は $-1$ か $1$ なので、$c$ は<b>ない</b>。<br>(2) 左辺は $\\dfrac{8-1}{3}=\\dfrac73$。$0<x<1$ では $f\'(x)=-2x<0$ で合わない。$1<x<3$ では $2c=\\frac73$ より $c=\\frac76$（範囲に入る）。<br>条件を満たさないとき、定理は何も保証しない。ないことも、あることもある。' },
    { level: '発展', q: '平均値の定理を用いて、$\\displaystyle\\lim_{x\\to\\infty}x\\{\\log(2x+5)-\\log(2x+1)\\}$ を求めよ。', hint: '$f(t)=\\log t$ に、区間 $2x+1\\leqq t\\leqq 2x+5$ で定理を使い、$\\dfrac xc$ をはさみうちにする。',
      a: '$x>0$ のとき $\\log(2x+5)-\\log(2x+1)=\\dfrac4c,\\ 2x+1<c<2x+5$ となる $c$ がある。<br>よって $\\dfrac{4x}{2x+5}<\\dfrac{4x}{c}<\\dfrac{4x}{2x+1}$。<br>$x\\to\\infty$ で両端はどちらも $2$ に近づくから、はさみうちの原理より極限は $2$。' }
  ],
  thumb: state('cubic', 2, 1.15, { st: 3 }), thumbPlot: 0
});
})();
