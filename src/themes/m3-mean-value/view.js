(() => {
const { C, num } = MA, M = MA.math['m3-mean-value'];
const FN = [
  ['cubic', '$\\frac13x^3-x$', '\\tfrac13x^3-x', 2, -.5, [-1, 0, 1, 2], { x: [-2.8, 3.2], y: [-1.9, 3.7] }, [-1.9, 6.4]],
  ['exp', '$e^x$', 'e^x', 1.5, -.2, [0, 1, 2], { x: [-1.7, 2.5], y: [-1.3, 8] }, [-1.3, 8]],
  ['log', '$\\log x$', '\\log x', 5, 1.6, [2, 3, 4, 5, 6, 7], { x: [-.7, 7.8], y: [-.75, 2.5] }, [-.2, 1.25]],
  ['sqrt', '$\\sqrt{x}$', '\\sqrt{x}', 4, 2.5, [1, 2, 3, 4, 5, 6], { x: [-.8, 6.8], y: [-.55, 3] }, [-.35, 1.9]],
  ['abs', '$|x|$', '|x|', 2.5, -1, [1, 2, 3], { x: [-2.7, 3.6], y: [-.65, 3.5] }, [-1.7, 1.7]]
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
const names = cs => cs.map((_, i) => cs.length > 1 ? `c_{${i + 1}}` : 'c_{0}');
const short = (g, x, y, m, k, o) => { const d = k / Math.hypot(g.kx, m * g.ky); g.seg([x - d, y - m * d], [x + d, y + m * d], o); };
MA.define({
  id: 'm3-mean-value', subject: '3', unit: '微分法の応用',
  title: '平均値の定理',
  lead: '曲線上の点 $\\mathrm{P}$ を動かして、接線が直線 $\\mathrm{AB}$ と<b>平行になる所</b>を探そう。いつでも見つかるだろうか。',
  problem: s => { const a = M.T[s.f].a; return `$f(x)=${D[s.f][2]},\\ a=${a},\\ b>${s.f === 'abs' ? 0 : a}$ とする。$\\dfrac{f(b)-f(a)}{b-a}=f'(c)\\ ({a<c<b})$ を満たす $c$ があれば求めよ。`; },
  vary: '$b$（点 $\\mathrm{B}$ の $x$ 座標）と、$c$（接点 $\\mathrm{P}$ の $x$ 座標）',
  params: [
    { key: 'f', type: 'choice', pick: true, label: '$f(x)$', init: 'cubic', options: FN.map(r => [r[0], r[1]]) },
    ...FN.map(r => ({ key: 'c_' + r[0], label: '$c$', name: 'c', min: MA.round(M.T[r[0]].a + M.STEP, 4), max: MA.round(M.T[r[0]].b1 - M.STEP, 4), step: M.STEP, init: r[4], when: s => s.f === r[0] })),
    ...FN.map(r => ({ key: 'b_' + r[0], label: '$b$', name: 'b', min: M.T[r[0]].b0, max: M.T[r[0]].b1, step: .1, init: r[3], marks: r[5], when: s => s.f === r[0] })),
    { key: 'g', type: 'choice', label: '2枚目の図', init: 'none', options: [['none', 'なし'], ['d', "$y=f'(x)$"], ['F', '曲線と直線の差']] },
    { key: 'all', type: 'toggle', label: '平行になる $c$ をすべて表示', init: false }
  ],
  normalize: s => { const k = 'c_' + s.f, m = MA.round(B(s) - M.STEP, 8); return s[k] > m ? { [k]: m } : {}; },
  layout: 'row',
  plots: [
    { ratio: .84, view: s => D[s.f][6],
      handles: s => { const r = S(s), c = X(s); return [{ x: r.b, y: r.fb, name: 'B', move: x => ({ ['b_' + s.f]: x }) }, { x: c, y: r.f(c), name: 'P', move: x => ({ ['c_' + s.f]: x }) }]; },
      draw(g, s) {
        const r = S(s), c = CX(r, s), y = r.f(c), k = r.df(c), h = M.hit(r.cs, c), from = s.f === 'sqrt' ? 0 : s.f === 'log' ? .05 : undefined;
        g.vband(r.a, r.b).axes({ xticks: ab(g, r), yticks: false, origin: false });
        g.fn(r.f, { from, color: '#93a4c3', w: 2, n: 500 });
        g.seg([r.a, r.fa], [r.b, r.fb], { color: C.sub, w: 4.5 });
        g.fn(r.f, { from: r.a, to: r.b, w: 4.5, n: 500 });
        if (s.all) names(r.cs).forEach((n, i) => { const x = r.cs[i]; short(g, x, r.f(x), r.m, g.w * .2, { color: C.max, w: 3 }); g.seg([x, r.f(x)], [x, 0], { color: C.max, w: 1.8, dash: true }).pt(x, r.f(x), { color: C.max, r: 6, open: true }); onAxis(g, r, x, r.f(x), n, C.max); });
        g.seg([c, y], [c, 0], { color: C.gray, w: 1.8, dash: true });
        if (k !== null) {
          if (h === null) short(g, c, y, r.m, g.w * .24, { color: C.sub, w: 2, dash: true });
          short(g, c, y, k, g.w * .3, { color: h !== null ? C.max : C.accent, w: h !== null ? 6 : 3.5 });
        }
        g.pt(r.a, r.fa, { color: C.sub, r: 7 }).pt(r.b, r.fb, { color: C.sub, r: 8, label: 'B', bold: true, gap: 20, dir: r.df(r.b) > 1e-9 ? 'se' : 'ne', keep: true });
        put(g, [g.X(r.a) + (s.f === 'cubic' ? .95 : -.95) * g.fs, g.Y(r.fa) + (s.f === 'exp' ? -.9 : .9) * g.fs], 'A', C.sub);
        // P の文字は、曲線がふくらんでいる側（直線 AB と反対の側）
        const up = s.f === 'exp' || s.f === 'cubic' && c > 1e-9 ? -1 : 1, col = h !== null ? C.max : C.accent;
        g.pt(c, y, { color: col, r: 9 }); const at = spot(g, c, y, k ?? 0, up, 20, up < 0 === y > 0); put(g, at, 'P', col);
        if (!s.all) onAxis(g, r, c, y, 'c', col, up < 0 && y > 0 ? Math.max(0, at[1] - g.Y(0) + .1 * g.fs) : 0); // 低い所では P の文字の下に置く
      } },
    { ratio: .7, when: s => s.g === 'd', title: "$y=f'(x)$（青）と、直線 $\\mathrm{AB}$ の傾き", view: s => ({ x: D[s.f][6].x, y: D[s.f][7] }), draw(g, s) {
      const r = S(s), c = CX(r, s), k = r.df(c), col = M.hit(r.cs, c) !== null ? C.max : C.accent, e = 1e-6;
      g.vband(r.a, r.b).axes({ xticks: ab(g, r), yticks: false }).hline(r.m, { color: C.sub, w: 3.5 });
      (r.corner === undefined ? [[r.a, r.b]] : [[r.a, r.corner], [r.corner, r.b]]).forEach(([p, q]) => { g.fn(r.df, { from: p + e, to: q - e, w: 4.5, n: 600 }); [p + e, q - e].forEach(x => { const y = r.df(x); if (y < g.y1) g.pt(x, y, { color: C.main, r: 5, open: true }); }); });
      if (s.all) names(r.cs).forEach((n, i) => g.seg([r.cs[i], r.m], [r.cs[i], 0], { color: C.max, w: 1.8, dash: true }).pt(r.cs[i], r.m, { color: C.max, r: 7, label: n, bold: true, dir: 'n' }));
      if (k !== null) { g.seg([c, k], [c, 0], { color: col, w: 1.8, dash: true }); if (k <= g.y1) g.pt(c, k, { color: col, r: 8 }); }
      const dn = s.f === 'exp' || (s.f === 'cubic' ? r.m > 0 && r.m * g.ky > g.fs * 3.4 : r.m < 0);
      g.text(g.x1, r.m, 'ABの傾き', { fixed: true, anchor: 'r', dx: -4, dy: (dn ? 1 : -1) * g.fs * (r.m < 0 && s.f === 'abs' ? 1.5 : .85), color: C.sub, bold: true });
    } },
    { ratio: .7, when: s => s.g === 'F', title: '差 $F(x)=f(x)-$（直線 $\\mathrm{AB}$ の高さ）', view: s => { const r = S(s), p = r.Fmax - r.Fmin; return { x: D[s.f][6].x, y: [r.Fmin - .28 * p, r.Fmax + .28 * p] }; }, draw(g, s) {
      const r = S(s), c = CX(r, s), k = r.df(c), h = M.hit(r.cs, c), col = h !== null ? C.max : C.accent;
      g.vband(r.a, r.b).axes({ y: '', xticks: false, yticks: false }).fn(r.F, { from: r.a, to: r.b, w: 4.5, n: 600 });
      g.pt(r.a, 0, { color: C.sub, r: 6, label: 'a', dir: 'nw', keep: true }).pt(r.b, 0, { color: C.sub, r: 6, label: 'b', dir: 'ne', keep: true });
      if (s.all) names(r.cs).forEach((n, i) => { const x = r.cs[i], y = r.F(x); g.seg([x, y], [x, 0], { color: C.max, w: 1.8, dash: true }); short(g, x, y, 0, g.w * .13, { color: C.max, w: 3 }); g.pt(x, y, { color: C.max, r: 7, label: n, bold: true, dir: y > 0 ? 'n' : 's' }); });
      if (k !== null) short(g, c, r.F(c), k - r.m, g.w * .14, { color: col, w: h !== null ? 5 : 3 });
      g.pt(c, r.F(c), { color: col, r: 8 });
    } }
  ],
  table: (s, on) => {
    const r = S(s), c = CX(r, s), k = r.df(c), h = M.hit(r.cs, c), v = z => { const t = num(z, 3); return `${Math.abs(z - MA.round(z, 3)) < 1e-9 ? '' : '約 '}$${t}$`; };
    return { rows: [['直線 $\\mathrm{AB}$ の傾き', { calc: 'm', label: '$\\dfrac{f(b)-f(a)}{b-a}$', value: v(r.m) }], ['接線の傾き', k === null ? '$c=0$ では接線が引けない' : { calc: 'k', label: "$f'(c)$", value: v(k) }]],
      note: on('m') && on('k') && k !== null ? h !== null ? '2つの傾きが<b>等しい</b>（平行）。' : '2つの傾きはちがう。' : '' };
  },
  readout: s => {
    const r = S(s), h = M.hit(r.cs, X(s));
    return [['求める $c$', s.all ? r.cs.length ? `${r.cs.length}個　` + names(r.cs).map((n, i) => `$${n}${q3(r.cs[i])}$`).join('、') : 'ない' : r.df(X(s)) === null ? '$x=0$ で微分できない' : h !== null ? `平行！　$c${q3(h)}$` : 'まだ平行でない', C.max]];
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
    { level: '標準', q: '自然数 $n$ について、$\\dfrac1{n+1}<\\log(n+1)-\\log n<\\dfrac1n$ を証明せよ。また、これを使って $\\log 101-\\log 100$ がどんな範囲にあるかを答えよ。', hint: '$f(x)=\\log x$ に、区間 $n\\leqq x\\leqq n+1$ で平均値の定理を使う。', show: state('log', 2, 1.45, { g: 'd', all: true }),
      a: '$f(x)=\\log x$ は $x>0$ で微分可能で $f\'(x)=\\dfrac1x$。平均値の定理より<br>$\\dfrac{\\log(n+1)-\\log n}{(n+1)-n}=\\dfrac1c,\\quad n<c<n+1$<br>となる $c$ がある。$0<n<c<n+1$ より $\\frac1{n+1}<\\frac1c<\\frac1n$ だから、不等式が成り立つ。<br>$n=100$ として $\\frac1{101}<\\log101-\\log100<\\frac1{100}$（約 $0.0099$ と $0.01$ の間）。' },
    { level: '標準', q: '次の関数で、$\\dfrac{f(3)-f(0)}{3-0}=f\'(c),\\ 0<c<3$ を満たす $c$ はあるか。あれば求めよ。<br>(1) $f(x)=|x-1|$　(2) $f(x)=|x^2-1|$', hint: 'どちらも $x=1$ で微分できない。$0<x<1$ と $1<x<3$ に分けて $f\'(x)$ を調べる。',
      a: '(1) 左辺は $\\dfrac{2-1}{3}=\\dfrac13$。$f\'(x)$ は $-1$ か $1$ なので、$c$ は<b>ない</b>。<br>(2) 左辺は $\\dfrac{8-1}{3}=\\dfrac73$。$0<x<1$ では $f\'(x)=-2x<0$ で合わない。$1<x<3$ では $2c=\\frac73$ より $c=\\frac76$（範囲に入る）。<br>条件を満たさないとき、定理は何も保証しない。ないことも、あることもある。' },
    { level: '発展', q: '平均値の定理を用いて、$\\displaystyle\\lim_{x\\to\\infty}x\\{\\log(2x+5)-\\log(2x+1)\\}$ を求めよ。', hint: '$f(t)=\\log t$ に、区間 $2x+1\\leqq t\\leqq 2x+5$ で定理を使い、$\\dfrac xc$ をはさみうちにする。',
      a: '$x>0$ のとき $\\log(2x+5)-\\log(2x+1)=\\dfrac4c,\\ 2x+1<c<2x+5$ となる $c$ がある。<br>よって $\\dfrac{4x}{2x+5}<\\dfrac{4x}{c}<\\dfrac{4x}{2x+1}$。<br>$x\\to\\infty$ で両端はどちらも $2$ に近づくから、はさみうちの原理より極限は $2$。' }
  ],
  thumb: state('cubic', 2, 1.15, { all: false, g: 'none' }), thumbPlot: 0
});
})();
