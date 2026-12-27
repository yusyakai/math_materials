(() => {
const { C, num } = MA, M = MA.math['m3-mean-value'];
const FN = [
  ['cubic', '$\\frac13x^3-x$', '\\dfrac13x^3-x', 2, -.5, [-1, 0, 1, 2], { x: [-2.8, 3.2], y: [-1.9, 3.7] }, [-1.9, 6.4]],
  ['exp', '$e^x$', 'e^x', 1.5, -.2, [0, 1, 2], { x: [-1.7, 2.5], y: [-1.3, 8] }, [-1.3, 8]],
  ['log', '$\\log x$', '\\log x', 5, 1.6, [2, 3, 4, 5, 6, 7], { x: [-.7, 7.8], y: [-.75, 2.5] }, [-.2, 1.25]],
  ['sqrt', '$\\sqrt{x}$', '\\sqrt{x}', 4, 2.5, [1, 2, 3, 4, 5, 6], { x: [-.8, 6.8], y: [-.55, 3] }, [-.35, 1.9]],
  ['abs', '$|x|$', '|x|', 2.5, -1, [1, 2, 3], { x: [-2.7, 3.6], y: [-.65, 3.5] }, [-1.7, 1.7]]
];
const D = Object.fromEntries(FN.map(r => [r[0], r])), B = s => s['b_' + s.f], X = s => s['c_' + s.f], S = s => M.solve(s.f, B(s));
const state = (f, b, c, o = {}) => ({ f, ['b_' + f]: b, ['c_' + f]: c, ...o });
const q3 = v => { const z = num(v, 3); return Math.abs(v - MA.round(v, 3)) < 1e-9 ? `=${z}` : `\\fallingdotseq ${z}`; };
const names = cs => cs.map((_, i) => cs.length > 1 ? `c_{${i + 1}}` : 'c_{0}');
const short = (g, x, y, m, k, o) => { const d = k / Math.hypot(g.kx, m * g.ky); g.seg([x - d, y - m * d], [x + d, y + m * d], o); };
MA.define({
  id: 'm3-mean-value', subject: '3', unit: '微分法の応用',
  title: '平均値の定理',
  lead: '曲線上の点 $\\mathrm{P}$ を動かして、接線が直線 $\\mathrm{AB}$ と<b>平行になる所</b>を探そう。いつでも見つかるだろうか。',
  params: [
    { key: 'f', type: 'choice', label: '$f(x)$', init: 'cubic', options: FN.map(r => [r[0], r[1]]) },
    ...FN.map(r => ({ key: 'c_' + r[0], label: '$c$（点 $\\mathrm{P}$ の $x$ 座標）', name: 'c', min: MA.round(M.T[r[0]].a + M.STEP, 4), max: MA.round(M.T[r[0]].b1 - M.STEP, 4), step: M.STEP, init: r[4], when: s => s.f === r[0] })),
    ...FN.map(r => ({ key: 'b_' + r[0], label: '$b$（点 $\\mathrm{B}$ の $x$ 座標）', name: 'b', min: M.T[r[0]].b0, max: M.T[r[0]].b1, step: .1, init: r[3], marks: r[5], when: s => s.f === r[0] })),
    { key: 'g', type: 'choice', label: '2枚目の図', init: 'none', options: [['none', 'なし'], ['d', "$y=f'(x)$"], ['F', '曲線と直線の差']] },
    { key: 'all', type: 'toggle', label: '平行になる $c$ をすべて表示', init: false }
  ],
  normalize: s => { const k = 'c_' + s.f, m = MA.round(B(s) - M.STEP, 8); return s[k] > m ? { [k]: m } : {}; },
  layout: 'row',
  plots: [
    { ratio: .84, view: s => D[s.f][6],
      handles: s => { const r = S(s), c = X(s); return [{ x: r.b, y: r.fb, name: 'B', move: x => ({ ['b_' + s.f]: x }) }, { x: c, y: r.f(c), name: 'P', move: x => ({ ['c_' + s.f]: x }) }]; },
      draw(g, s) {
        const r = S(s), c = X(s), y = r.f(c), k = r.df(c), h = M.hit(r.cs, c), from = s.f === 'sqrt' ? 0 : s.f === 'log' ? .05 : undefined;
        g.vband(r.a, r.b).grid().axes(s.f === 'log' || s.f === 'sqrt' ? {} : { xticks: MA.range(Math.ceil(g.x0), Math.floor(g.x1)).filter(v => v).map(v => [v, num(v)]) });
        g.fn(r.f, { from, color: '#93a4c3', w: 2, n: 500 });
        g.line([r.a, r.fa], [r.b, r.fb], { color: C.sub, w: 1.6, dash: true }).seg([r.a, r.fa], [r.b, r.fb], { color: C.sub, w: 4.5 });
        g.fn(r.f, { from: r.a, to: r.b, w: 4.5, n: 500 });
        if (s.all) names(r.cs).forEach((n, i) => { const x = r.cs[i]; short(g, x, r.f(x), r.m, g.w * .2, { color: C.max, w: 3 }); g.seg([x, r.f(x)], [x, 0], { color: C.max, w: 1.8, dash: true }).pt(x, r.f(x), { color: C.max, r: 6, open: true }).text(x, 0, n, { color: C.max, bold: true, dir: r.f(x) >= 0 ? 's' : 'n', gap: r.f(x) >= 0 ? g.fs * 1.15 : 5 }); });
        g.seg([c, y], [c, 0], { color: C.gray, w: 1.8, dash: true });
        if (k !== null) {
          if (h === null) short(g, c, y, r.m, g.w * .24, { color: C.sub, w: 2, dash: true });
          short(g, c, y, k, g.w * .3, { color: h !== null ? C.max : C.accent, w: h !== null ? 6 : 3.5 });
        }
        g.pt(r.a, r.fa, { color: C.sub, r: 7, label: 'A', bold: true, dir: 'nw' }).pt(r.b, r.fb, { color: C.sub, r: 8, label: 'B', bold: true, dir: 'se' });
        g.pt(c, y, { color: h !== null ? C.max : C.accent, r: 9, label: k === null ? 'P 接線が引けない' : h !== null ? 'P 平行！' : 'P', bold: true, dir: s.f === 'exp' ? 'se' : 'n' });
        if (!s.all) g.text(c, 0, 'c', { color: h !== null ? C.max : C.accent, bold: true, dir: y >= 0 ? 's' : 'n', gap: y >= 0 ? g.fs * 1.15 : 5 });
      } },
    { ratio: .7, when: s => s.g === 'd', title: "$y=f'(x)$（青）と、高さが<b>直線ABの傾き</b>の水平線", view: s => ({ x: D[s.f][6].x, y: D[s.f][7] }), draw(g, s) {
      const r = S(s), c = X(s), k = r.df(c), col = M.hit(r.cs, c) !== null ? C.max : C.accent, e = 1e-6;
      g.vband(r.a, r.b).grid().axes().hline(r.m, { color: C.sub, w: 3.5 });
      (r.corner === undefined ? [[r.a, r.b]] : [[r.a, r.corner], [r.corner, r.b]]).forEach(([p, q]) => { g.fn(r.df, { from: p + e, to: q - e, w: 4.5, n: 600 }); [p + e, q - e].forEach(x => { const y = r.df(x); if (y < g.y1) g.pt(x, y, { color: C.main, r: 5, open: true }); }); });
      if (s.all) names(r.cs).forEach((n, i) => g.seg([r.cs[i], r.m], [r.cs[i], 0], { color: C.max, w: 1.8, dash: true }).pt(r.cs[i], r.m, { color: C.max, r: 7, label: n, bold: true, dir: 'n' }));
      if (k !== null) { g.seg([c, k], [c, 0], { color: col, w: 1.8, dash: true }); if (k <= g.y1) g.pt(c, k, { color: col, r: 8 }); }
      const dn = s.f === 'exp' || (s.f === 'cubic' ? r.m > 0 && r.m * g.ky > g.fs * 3.4 : r.m < 0);
      g.text(g.x1, r.m, 'ABの傾き', { fixed: true, anchor: 'r', dx: -4, dy: (dn ? 1 : -1) * g.fs * (r.m < 0 && s.f === 'abs' ? 1.5 : .85), color: C.sub, bold: true });
    } },
    { ratio: .7, when: s => s.g === 'F', title: '差 $F(x)=f(x)-$（直線 $\\mathrm{AB}$ の高さ）', view: s => { const r = S(s), p = r.Fmax - r.Fmin; return { x: D[s.f][6].x, y: [r.Fmin - .28 * p, r.Fmax + .28 * p] }; }, draw(g, s) {
      const r = S(s), c = X(s), k = r.df(c), h = M.hit(r.cs, c), col = h !== null ? C.max : C.accent;
      g.vband(r.a, r.b).axes({ y: '', yticks: false }).fn(r.F, { from: r.a, to: r.b, w: 4.5, n: 600 });
      g.pt(r.a, 0, { color: C.sub, r: 6, label: 'a', dir: 'nw' }).pt(r.b, 0, { color: C.sub, r: 6, label: 'b', dir: 'ne' });
      if (s.all) names(r.cs).forEach((n, i) => { const x = r.cs[i], y = r.F(x); g.seg([x, y], [x, 0], { color: C.max, w: 1.8, dash: true }); short(g, x, y, 0, g.w * .13, { color: C.max, w: 3 }); g.pt(x, y, { color: C.max, r: 7, label: n, bold: true, dir: y > 0 ? 'n' : 's' }); });
      if (k !== null) short(g, c, r.F(c), k - r.m, g.w * .14, { color: col, w: h !== null ? 5 : 3 });
      g.pt(c, r.F(c), { color: col, r: 8 });
    } }
  ],
  formula: s => { const a = M.T[s.f].a; return `$f(x)=${D[s.f][2]}\\quad(${a}\\leqq x\\leqq ${num(B(s))})$`; },
  readout: s => {
    const r = S(s), c = X(s), k = r.df(c), h = M.hit(r.cs, c);
    const out = [['直線 $\\mathrm{AB}$ の傾き', `$\\dfrac{f(b)-f(a)}{b-a}${q3(r.m)}$`, C.sub],
      [`接線の傾き $f'(c)$`, k === null ? `$c=0$ では微分できない` : `$f'(${num(c)})${q3(k)}$`, C.accent],
      ['見くらべると', k === null ? '接線が引けない' : h !== null ? Math.abs(h - c) < 1e-9 ? '<b>ぴったり平行！</b>' : `<b>ほぼ平行！</b>　ぴったりは $c${q3(h)}$` : k > r.m ? '接線の傾きのほうが大きい' : '接線の傾きのほうが小さい', h !== null ? C.max : C.gray]];
    if (s.all) out.push(['平行になる $c$', r.cs.length ? `${r.cs.length}個　` + names(r.cs).map((n, i) => `$${n}${q3(r.cs[i])}$`).join('、') : '$a<c<b$ の範囲にない', C.max]);
    return out;
  },
  questions: [
    { q: '接線が直線 $\\mathrm{AB}$ と平行になる点は、$\\mathrm{A}$ と $\\mathrm{B}$ の間にいくつあるだろう。図を見て予想してから、$c$ を動かして探そう。', set: state('cubic', 2, -.5, { g: 'none', all: false }),
      a: '2個。$\\mathrm{AB}$ の傾きは $\\dfrac13$ なので、$c^2-1=\\dfrac13$ から $c=\\pm\\dfrac{2}{\\sqrt3}$（約 $\\pm1.155$）。曲線が直線 $\\mathrm{AB}$ から<b>上へ最も離れる所</b>と<b>下へ最も離れる所</b>になっている。', show: state('cubic', 2, -.5, { g: 'none', all: true }) },
    { q: 'そこから点 $\\mathrm{B}$ を左へ動かすと、平行になる点の個数が変わる。変わる瞬間の直線 $\\mathrm{AB}$ は、曲線とどんな関係にあるだろう。', set: state('cubic', 2, 1.15, { g: 'none', all: false }),
      a: '$b=1$ のとき、直線 $\\mathrm{AB}$ が<b>点 $\\mathrm{B}$ で曲線に接する</b>。右側の $c$ が $\\mathrm{B}$ に追いつかれ、$b\\leqq1$ では $a<c<b$ の外に出るので、残るのは左側の1個。それでも0個にはならない。', show: state('cubic', 1, -.5, { g: 'none', all: true }) },
    { q: '$f(x)=|x|$ では平行になる点が見つからない。一方 $\\sqrt x$ は、$x=0$ で微分できないのに見つかる。この違いはどこから来るのだろう。', set: state('abs', 2.5, -1, { g: 'none', all: false }),
      a: '$|x|$ の接線の傾きは $-1$ か $1$ だけで、角 $x=0$ で<b>その間の値をとばす</b>。$\\mathrm{AB}$ の傾きはその間にあるので一致しない。微分できない点が $\\mathrm{A}$ と $\\mathrm{B}$ の<b>間</b>にあることが問題になる。$\\sqrt x$ で微分できないのは<b>端</b>の $x=0$ だけで、間ではすべて微分でき、端でも連続なので、$c$ がある。', show: state('abs', 2.5, -1, { g: 'd', all: true }) },
    { q: '2枚目の図を「曲線と直線の差」にする。点 $\\mathrm{P}$ が平行になる点に来たとき、差のグラフのどんな場所にいるだろう。そのことから、$c$ が必ずあるわけを説明しよう。', set: state('exp', 1.5, -.2, { g: 'F', all: false }),
      a: '<b>山の頂上か谷の底</b>（接線が水平な所）。差は $\\mathrm{A}$ と $\\mathrm{B}$ の両方で $0$ だから、途中で $0$ から離れれば、戻ってくるまでに最大か最小になる所が間にできる。微分できる関数なら、そこで傾きは $0$（差がずっと $0$ なら、どこでも傾きは $0$）。つまり $f\'(c)-(\\mathrm{AB}\\,の傾き)=0$ となる。', show: state('exp', 1.5, .5, { g: 'F', all: false }) }
  ],
  explain: `<h3>平均値の定理</h3><p>関数 $f(x)$ が $a\\leqq x\\leqq b$ で<b>連続</b>、$a<x<b$ で<b>微分可能</b>ならば</p><p>$$\\frac{f(b)-f(a)}{b-a}=f'(c),\\quad a<c<b$$</p><p>を満たす $c$ が<b>少なくとも1つ</b>ある。左辺は直線 $\\mathrm{AB}$ の傾き（平均変化率）、右辺は接線の傾き。</p>
<h3>なぜ必ずあるのか</h3><p>曲線と直線 $\\mathrm{AB}$ の差を $F(x)=f(x)-\\{f(a)+m(x-a)\\}$（$m$ は $\\mathrm{AB}$ の傾き）とおくと、$F(a)=F(b)=0$。両端の値が等しいので、$F'(c)=0$ となる $c$ が間にある（<b>ロルの定理</b>）。$F'(x)=f'(x)-m$ だから、$f'(c)=m$。</p>
<h3>不等式の証明に使う</h3><p>「$f(b)-f(a)$」の形を見たら、差を $(b-a)f'(c)$ に書きかえる。$c$ の値は分からなくても、<b>$a<c<b$ から $f'(c)$ の範囲が分かる</b>ことが役に立つ。</p><p>例：$0<a<b$、$f(x)=\\log x$ とすると $\\dfrac{\\log b-\\log a}{b-a}=\\dfrac1c$。$a<c<b$ より $\\dfrac1b<\\dfrac1c<\\dfrac1a$ なので</p><p>$$\\frac{b-a}{b}<\\log b-\\log a<\\frac{b-a}{a}$$</p>
<h3>つまずきやすい所</h3><ul><li>定理がいうのは「ある」ことだけ。$c$ の値も個数も教えてくれない。$a$ と $b$ の真ん中とも限らない。</li><li>$c$ は端を含まない（$a<c<b$）。$f'(c)=m$ を解いたあと、範囲に入るかを確かめる。</li><li>条件を満たさないときは「ないこともある」。角があっても、たまたま $c$ が見つかる関数もある（練習4）。</li></ul>`,
  exercises: [
    { level: '基本', q: '$f(x)=x^3-2x\\ (-1\\leqq x\\leqq 2)$ について、平均値の定理の式を満たす $c$ の値を求めよ。', hint: '$f(-1)=1,\\ f(2)=4$。求めた $c$ が $-1<c<2$ に入るか。',
      a: '$\\dfrac{4-1}{2-(-1)}=1$、$f\'(c)=3c^2-2$ より $3c^2-2=1$、$c=\\pm1$。<br>$-1<c<2$ に入るのは $c=1$（$c=-1$ は端なので除く）。' },
    { level: '基本', q: '$f(x)=\\dfrac1x\\ (2\\leqq x\\leqq 8)$ について、平均値の定理の式を満たす $c$ の値を求めよ。', hint: '$f\'(x)=-\\dfrac1{x^2}$。',
      a: '$\\dfrac{\\frac18-\\frac12}{8-2}=-\\dfrac1{16}$ より $-\\dfrac1{c^2}=-\\dfrac1{16}$。$2<c<8$ だから $c=4$。<br>（$c$ は中央の $5$ ではない。）' },
    { level: '標準', q: '自然数 $n$ について、$\\dfrac1{n+1}<\\log(n+1)-\\log n<\\dfrac1n$ を証明せよ。また、これを使って $\\log 101-\\log 100$ がどんな範囲にあるかを答えよ。', hint: '$f(x)=\\log x$ に、区間 $n\\leqq x\\leqq n+1$ で平均値の定理を使う。', show: state('log', 2, 1.45, { g: 'd', all: true }),
      a: '$f(x)=\\log x$ は $x>0$ で微分可能で $f\'(x)=\\dfrac1x$。平均値の定理より<br>$\\dfrac{\\log(n+1)-\\log n}{(n+1)-n}=\\dfrac1c,\\quad n<c<n+1$<br>となる $c$ がある。$0<n<c<n+1$ より $\\frac1{n+1}<\\frac1c<\\frac1n$ だから、不等式が成り立つ。<br>$n=100$ として $\\frac1{101}<\\log101-\\log100<\\frac1{100}$（約 $0.0099$ と $0.01$ の間）。' },
    { level: '標準', q: '次の関数で、$\\dfrac{f(3)-f(0)}{3-0}=f\'(c),\\ 0<c<3$ を満たす $c$ はあるか。あれば求めよ。<br>(1) $f(x)=|x-1|$　(2) $f(x)=|x^2-1|$', hint: 'どちらも $x=1$ で微分できない。$0<x<1$ と $1<x<3$ に分けて $f\'(x)$ を調べる。',
      a: '(1) 左辺は $(2-1)\\div3=\\frac13$。$f\'(x)$ は $-1$ か $1$ なので、$c$ は<b>ない</b>。<br>(2) 左辺は $(8-1)\\div3=\\frac73$。$0<x<1$ では $f\'(x)=-2x<0$ で合わない。$1<x<3$ では $2c=\\frac73$ より $c=\\frac76$（範囲に入る）。<br>条件を満たさないとき、定理は何も保証しない。ないことも、あることもある。' },
    { level: '発展', q: '平均値の定理を用いて、$\\displaystyle\\lim_{x\\to\\infty}x\\{\\log(2x+5)-\\log(2x+1)\\}$ を求めよ。', hint: '$f(t)=\\log t$ に、区間 $2x+1\\leqq t\\leqq 2x+5$ で定理を使い、$\\dfrac xc$ をはさみうちにする。',
      a: '$x>0$ のとき $\\log(2x+5)-\\log(2x+1)=\\dfrac4c,\\ 2x+1<c<2x+5$ となる $c$ がある。<br>よって $\\dfrac{4x}{2x+5}<\\dfrac{4x}{c}<\\dfrac{4x}{2x+1}$。<br>$x\\to\\infty$ で両端はどちらも $2$ に近づくから、はさみうちの原理より極限は $2$。' }
  ],
  thumb: state('cubic', 2, 1.15, { all: false, g: 'none' }), thumbPlot: 0
});
})();
