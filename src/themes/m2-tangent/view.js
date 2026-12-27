(() => {
const { C, num, poly } = MA, M = MA.math['m2-tangent'];
const T = { // 式の表示と図の範囲
  sq: { f: 'x^2', d: '2x', y: [-1.9, 7.3], dy: [-4.8, 4.8] },
  cap: { f: '-x^2+4', d: '-2x', y: [-3.1, 6.1], dy: [-4.8, 4.8] },
  cub: { f: 'x^3-3x', d: '3x^2-3', y: [-9.4, 9.4], dy: [-4.6, 10.2] },
  half: { f: '\\frac12x^3', d: '\\frac32x^2', y: [-8.8, 8.8], dy: [-1.4, 7.2] }
};
const VX = [-3.1, 3.1], W = VX[1] - VX[0], R = .62;
const eq = v => (Math.abs(v - MA.round(v, 4)) < 1e-9 ? '=' : '\\fallingdotseq ') + num(v, 4);
const n4 = v => num(v, 4), zero = s => Math.abs(s.h) < 1e-9;
const tan = s => s.t || s.v === 'd';   // 接線を見せているか
const lens = s => M.lens(s.fn, s.a, s.h, W, T[s.fn].y[1] - T[s.fn].y[0]);
/** 直線が枠から出る手前の点（文字を置く場所）。side: 1 右、-1 左 */
const edge = (m, y0, x0, V, side) => {
  const dx = V.x[1] - V.x[0], dy = V.y[1] - V.y[0]; let x = side > 0 ? V.x[1] - .13 * dx : V.x[0] + .13 * dx; const y = y0 + m * (x - x0), lo = V.y[0] + .09 * dy, hi = V.y[1] - .09 * dy;
  if (y > hi) x = x0 + (hi - y0) / m; else if (y < lo) x = x0 + (lo - y0) / m; return [x, y0 + m * (x - x0)];
};
/** 直線の名前を、曲線のない側に置く向き */
const away = (fn, p, m) => M.f(fn, p[0]) > p[1] ? (m >= 0 ? 'se' : 'sw') : (m >= 0 ? 'nw' : 'ne');
/** 接線・直線AB・横h縦の三角形・2点。元の図と虫めがねで共通 */
const lines = (g, s, V, big) => {
  const { fn, a, h } = s, y = M.f(fn, a), t = M.tangent(fn, a), r = M.rate(fn, a, h), z = r === null, side = h < 0 ? -1 : 1;
  g.fn(x => M.f(fn, x), { w: big ? 7.5 : 4.5, n: 300 });
  if (tan(s)) g.fn(x => t.m * x + t.b, { color: C.min, w: 3 });
  if (!z) {
    const b = [a + h, M.f(fn, a + h)];
    g.fn(x => y + r * (x - a), { color: C.max, w: 3, dash: true });
    if (big || Math.abs(h) >= .3) {
      g.seg([a, y], [b[0], y], { color: C.gold, w: 3.4 }).seg([b[0], y], b, { color: C.gold, w: 3.4 });
      if (big || Math.abs(h) >= .5) g.text(a + h / 2, y, big ? `横 ${n4(h)}` : 'h', { color: C.gold, bold: true, dir: r * h >= 0 ? 's' : 'n', gap: 7 });
      if (big) g.text(b[0], (y + b[1]) / 2, `縦 ${num(b[1] - y, 4)}`, { color: C.gold, bold: true, dir: h > 0 ? 'e' : 'w', gap: 8 });
    }
    g.pt(b[0], b[1], { color: C.max, r: 8, label: big || Math.abs(h) >= .2 ? 'B' : undefined, bold: true, dir: h > 0 ? 'se' : 'nw' });
    if (big || Math.abs(h) >= .12) { const p = edge(r, y, a, V, side); g.text(...p, '直線AB', { color: C.max, bold: true, dir: away(fn, p, r), gap: 9 }); }
  }
  const apart = big && !z && Math.abs(r - t.m) * (V.x[1] - V.x[0]) > .16 * (V.y[1] - V.y[0]); // 開いている側に名前を置く
  const q = edge(t.m, y, a, V, apart ? side : -side); if (tan(s)) g.text(...q, '接線', { color: C.min, bold: true, dir: away(fn, q, t.m), gap: 9 });
  g.pt(a, y, { color: C.accent, r: 9, label: 'A', bold: true, dir: h > 0 ? 'nw' : 'se' });
};
const snap = x => MA.clamp(MA.round(Math.round(x * 10) / 10, 1), -1.5, 1.5);
MA.define({
  id: 'm2-tangent', subject: '2', unit: '微分法と積分法',
  title: '平均変化率から接線へ',
  lead: '点Bを点Aに近づけていくと、直線ABの傾きは<b>どんな数に近づく</b>だろう。右からも左からも近づけてみよう。',
  params: [
    { key: 'h', label: '$h$（ABの横の差）', name: 'h', min: -1, max: 1, step: .01, init: 1, marks: [-1, 0, 1] },
    { key: 'a', label: '$a$（Aの $x$ 座標）', name: 'a', min: -1.5, max: 1.5, step: .1, init: .5, marks: [-1, 0, 1] },
    { key: 'fn', type: 'choice', label: '$f(x)$', init: 'sq', options: [['sq', '$x^2$'], ['cap', '$-x^2+4$'], ['cub', '$x^3-3x$'], ['half', '$\\frac12x^3$']] },
    { key: 'v', type: 'choice', label: '2枚目の図', init: 'zoom', options: [['zoom', '虫めがね'], ['d', '接線の傾きを記録']] },
    { key: 't', type: 'toggle', label: '接線を見せる', init: false, when: s => s.v === 'zoom' },
    { key: 'd', type: 'toggle', label: '導関数のグラフを重ねる', init: false, when: s => s.v === 'd' }
  ],
  layout: 'row',
  plots: [
    { ratio: R, view: s => ({ x: VX, y: T[s.fn].y }), draw(g, s) {
      const V = { x: VX, y: T[s.fn].y }, tall = V.y[1] - V.y[0] > 12;
      g.grid({ step: [1, tall ? 2 : 1] }).axes({ yticks: tall ? [[-8, '-8'], [-4, '-4'], [4, '4'], [8, '8']] : true });
      if (s.v === 'zoom') { const l = lens(s); g.rect(l.x[0], l.y[0], l.x[1] - l.x[0], l.y[1] - l.y[0], { color: C.gray, w: 2, fill: C.gold, fop: .1 }); }
      lines(g, s, V, false);
    },
    handles: s => [
      { x: s.a, y: M.f(s.fn, s.a), name: '点A', move: x => ({ a: snap(x) }) },
      ...(Math.abs(s.h) >= .12 ? [{ x: s.a + s.h, y: M.f(s.fn, s.a + s.h), name: '点B', move: (x, y, q) => ({ h: MA.clamp(MA.round(x - q.a, 2), -1, 1) }) }] : [])] },
    { ratio: R, when: s => s.v === 'zoom', title: '虫めがね：うすい四角の中を拡大', view: s => { const l = lens(s); return { x: l.x, y: l.y }; }, draw(g, s) {
      const l = lens(s); lines(g, s, l, true);
      g.text(g.ux(g.x0 + 8), g.uy(g.y0 + g.fs), `約 ${l.zoom >= 10 ? Math.round(l.zoom) : num(l.zoom, 1)} 倍`, { fixed: true, anchor: 'l', color: C.ink, bold: true });
    } },
    { ratio: R, when: s => s.v === 'd', title: '横軸は $a$：<b style="color:#0b7a75">接線の傾き</b>を点で記録', view: s => ({ x: VX, y: T[s.fn].dy }), draw(g, s) {
      const { fn, a, h } = s, m = M.df(fn, a), r = M.rate(fn, a, h), tall = T[fn].dy[1] > 8;
      g.grid({ step: [1, tall ? 2 : 1] }).axes({ x: 'a', y: '', yticks: tall ? [[-4, '-4'], [4, '4'], [8, '8']] : true });
      if (s.d) g.fn(x => M.df(fn, x), { color: C.main, w: 3 });
      MA.range(-1.5, a, .1).forEach(x => g.pt(x, M.df(fn, x), { color: C.min, r: 4 }));
      if (r !== null) g.seg([a, m], [a, r], { color: C.max, w: 2, dash: true }).pt(a, r, { color: C.max, r: 7, open: true, label: Math.abs(r - m) > (tall ? 1.4 : .9) ? 'ABの傾き' : undefined, dir: r > m ? 'n' : 's' });
      g.pt(a, m, { color: C.min, r: 9, label: n4(m), bold: true, dir: r !== null && r > m ? 's' : 'n' });
      if (s.d) { const x = fn === 'cub' || fn === 'half' ? -1.9 : -2.1; g.text(x, M.df(fn, x), "f '(x)", { color: C.main, bold: true, dir: fn === 'sq' ? 'w' : fn === 'cap' ? 'e' : 'w', gap: 10 }); }
    } }
  ],
  formula: s => `$f(x)=${T[s.fn].f}$${s.v === 'd' && s.d ? `$,\\quad f'(x)=${T[s.fn].d}$` : ''}`,
  readout: s => {
    const { fn, a, h } = s, r = M.rate(fn, a, h), t = M.tangent(fn, a);
    return [
      ['平均変化率（ABの傾き）', r === null ? '$\\dfrac{0}{0}$ の形で、決まらない' : `$\\dfrac{f(${num(a + h)})-f(${num(a)})}{${num(h)}}${eq(r)}$`, C.max],
      ["微分係数（接線の傾き）", tan(s) ? `$f'(${num(a)})${eq(t.m)}$` : '？　$h$ を $0$ に近づけて予想しよう', C.min],
      ...(!tan(s) ? [] : [['傾きの差', r === null ? 'なし（直線ABが引けない）' : `$${n4(MA.round(r - t.m, 9))}$`, C.ink],
      ['接線の方程式', `$y=${poly([t.m, t.b], 'x', n4)}$`, C.min]])
    ];
  },
  questions: [
    { q: '$f(x)=x^2$、$a=0.5$ とする。$h$ を $1$ から $0$ に近づけていくと、直線ABの傾きはどんな数に近づくだろう。$h$ を<b>負の側</b>から $0$ に近づけたら、同じ数になるだろうか。動かす前に予想しよう。', set: { fn: 'sq', a: .5, h: 1, v: 'zoom', t: false },
      a: 'どちらから近づけても $1$ に近づく。傾きは $1+h$ なので、$h>0$ のときは $1$ より大きいほうから、$h<0$ のときは $1$ より小さいほうから近づく。両側から同じ数に近づくので、この数を $x=0.5$ における微分係数といい、$f\'(0.5)=1$ と書く。', show: { fn: 'sq', a: .5, h: -.05, v: 'zoom', t: true } },
    { q: '$h$ をちょうど $0$ にすると、直線ABが消える。なぜだろう。<b>図の言葉</b>と<b>式の言葉</b>の両方で説明しよう。', set: { fn: 'sq', a: .5, h: .1, v: 'zoom' },
      a: '図：AとBが重なると1点しかなく、1点を通る直線は何本もあるので、1本に決まらない。<br>式：$\\dfrac{f(a+h)-f(a)}{h}$ が $\\dfrac00$ の形になり、値がない。<br>だから微分係数は「$h=0$ を代入した値」ではなく、$h\\neq0$ のまま $h$ を $0$ に近づけたときの<b>極限値</b>として決める。', show: { fn: 'sq', a: .5, h: 0, v: 'zoom' } },
    { q: '虫めがねの倍率が上がるにつれて、曲線の見え方はどう変わるだろう。$h$ を $1$ から $0.1$ にすると、点Bでの曲線と接線の縦のずれは何分の1になるだろう。', set: { fn: 'sq', a: .5, h: 1, v: 'zoom', t: true },
      a: '曲線はほとんどまっすぐに見え、接線と区別がつかなくなる。$f(x)=x^2$ では縦のずれは $h^2$ なので、$h$ が $\\dfrac1{10}$ になるとずれは $\\dfrac1{100}$ になる。$h$ よりずっと速く小さくなるから、拡大してもずれが見えない。接線は、点Aの近くで曲線にいちばん近い直線である。', show: { fn: 'sq', a: .5, h: .1, v: 'zoom', t: true } },
    { q: '$f(x)=x^3-3x$ で $a$ を左から右へ動かし、接線の傾きを点で記録する。点はどんな形に並ぶだろう。傾きが $0$ になる所で、もとの曲線はどうなっているだろう。', set: { fn: 'cub', a: -1.5, h: .5, v: 'd', d: false },
      a: '下に凸の放物線 $y=3x^2-3$ の形に並ぶ。傾きが $0$ になるのは $a=-1$ と $a=1$ で、もとの曲線はそこで山の頂上と谷の底になり、接線が水平になる。$a$ に接線の傾き $f\'(a)$ を対応させた関数が<b>導関数</b> $f\'(x)$ である。', show: { fn: 'cub', a: 1.5, h: 0, v: 'd', d: true } }
  ],
  explain: `<h3>平均変化率は、2点を結ぶ直線の傾き</h3><p>$x$ が $a$ から $a+h$ まで変わるときの平均変化率は $\\dfrac{f(a+h)-f(a)}{h}$。図の「縦」を「横」で割った値で、直線ABの傾きを表す。$h$ は正でも負でもよいが、$0$ ではいけない。</p>
<h3>先に約分してから、$h$ を $0$ に近づける</h3><p>$f(x)=x^2$ なら、$h\\neq0$ のとき</p><p>$\\dfrac{(a+h)^2-a^2}{h}=\\dfrac{2ah+h^2}{h}=2a+h$</p><p>$h$ が $0$ に近づくと、これは $2a$ に近づく。この極限値を微分係数といい、$f'(a)=\\displaystyle\\lim_{h\\to0}\\dfrac{f(a+h)-f(a)}{h}=2a$ と書く。「接線を見せる」を選ぶと出る「傾きの差」の欄が、約分で残った $h$ の部分にあたる。</p>
<h3>微分係数・導関数・接線</h3><table><tr><th>$f(x)$</th><th>平均変化率（$h\\neq0$）</th><th>導関数 $f'(x)$</th></tr><tr><td>$x^2$</td><td>$2a+h$</td><td>$2x$</td></tr><tr><td>$-x^2+4$</td><td>$-2a-h$</td><td>$-2x$</td></tr><tr><td>$x^3-3x$</td><td>$3a^2-3+3ah+h^2$</td><td>$3x^2-3$</td></tr><tr><td>$\\frac12x^3$</td><td>$\\frac12(3a^2+3ah+h^2)$</td><td>$\\frac32x^2$</td></tr></table>
<p>接線は、点 $\\mathrm{A}(a,\\ f(a))$ を通り傾きが $f'(a)$ の直線だから、$y-f(a)=f'(a)(x-a)$。</p>
<h3>つまずきやすい所</h3><ul><li>$f'(a)$ は<b>数</b>（その点での傾き）、$f'(x)$ は<b>関数</b>（どの点の傾きも答える式）。</li><li>接線は「曲線と1点だけで出会う直線」とは限らない。$x^3-3x$ の接線は、離れた所でもう一度曲線と交わることがある（$a\\neq0$ のとき）。$\\frac12x^3$ の $a=0$ では、接線 $y=0$ が曲線を突き抜ける。</li><li>接線の式の傾きに $f'(x)$ のまま入れない。まず接点の $x$ 座標を代入して数にする。</li></ul>`,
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
  thumb: { a: .5, h: 1, t: true }
});
})();
