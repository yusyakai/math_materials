(() => {
const { C, num, frac, poly } = MA, M = MA.math['m1-parabola-shift'];
const co = s => s.mode === 'pq' ? M.expand(s.a, s.p, s.q) : [s.a, s.b, s.c];
const V = s => s.mode === 'pq' ? { p: s.p, q: s.q } : M.vertex(s.a, s.b, s.c);
const cf = a => a === 1 ? '' : a === -1 ? '-' : frac(a), sg = v => v < 0 ? `-${frac(-v)}` : `+${frac(v)}`;
const vf = (a, p, q) => `${cf(a)}${p === 0 ? 'x^2' : `(x${sg(-p)})^2`}${q === 0 ? '' : sg(q)}`;
const P = (x, y) => `(${frac(x)},\\ ${frac(y)})`, ex = s => poly(co(s), 'x', frac);
const pq = s => s.mode === 'pq', bc = s => s.mode === 'bc';
MA.define({
  id: 'm1-parabola-shift', subject: '1', unit: '二次関数',
  title: '放物線の平行移動と頂点',
  lead: 'もとの放物線と移した放物線を<b>点と点で</b>比べて、式の数がグラフのどこに現れるかを見つけよう。',
  params: [
    { key: 'mode', type: 'choice', label: '動かす文字', init: 'pq', options: [['pq', '$p,\\ q$（頂点の形）'], ['bc', '$b,\\ c$（展開した形）']] },
    { key: 'a', type: 'choice', label: '$a$（開き方と向き）', init: 1, options: [[-2, '$-2$'], [-1, '$-1$'], [-.5, '$-\\frac12$'], [.5, '$\\frac12$'], [1, '$1$'], [2, '$2$']] },
    { key: 'p', label: '$p$', name: 'p', min: -4, max: 4, step: .5, init: 3, marks: [0], when: pq },
    { key: 'q', label: '$q$', name: 'q', min: -3, max: 3, step: .5, init: 2, marks: [0], when: pq },
    { key: 'u', label: '注目する点の $x$', name: '注目する点', min: -1.5, max: 1.5, step: .5, init: -1, marks: [0], when: pq },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 2, marks: [0], when: bc },
    { key: 'c', label: '$c$', name: 'c', min: -3, max: 3, step: .5, init: 1, marks: [0], when: bc },
    { key: 'path', type: 'toggle', label: '$b$ を動かしたときの頂点の跡', init: false, when: bc }
  ],
  plots: [{ ratio: 1, view: { x: [-6.6, 6.6], y: [-7.6, 7.6], equal: true },
    handles: s => { const v = V(s), h = [{ x: v.p, y: v.q, name: '頂点', move: (x, y, t) => pq(t) ? { p: x, q: y } : { b: -2 * t.a * x, c: y + t.a * x * x } }];
      return pq(s) ? [...h, { x: s.u, y: s.a * s.u * s.u, name: '注目する点', move: x => ({ u: x }) }] : h; },
    draw(g, s) {
      const { a } = s, v = V(s), up = a > 0;
      g.grid({ step: [1, 1] }).axes();
      if (pq(s)) {
        g.fn(x => a * x * x, { color: '#93a4c3', w: 2.5 });
        const moved = s.p !== 0 || s.q !== 0;
        if (moved) for (const x of M.marks(a)) { const k = M.move(a, s.p, s.q, x); if (x !== s.u) g.arrow(k.from, k.to, { color: '#7fb5b1', w: 2 }); }
        g.vline(s.p, { color: C.sub, dash: true, w: 2 });
        g.fn(x => M.value(a, s.p, s.q, x), { w: 5 });
        const k = M.move(a, s.p, s.q, s.u), [x0, y0] = k.from, [x1, y1] = k.to;
        if (s.p) g.seg([x0, y0], [x1, y0], { color: C.gold, w: 3, dash: true }).text((x0 + x1) / 2, y0, 'p', { color: C.gold, bold: true, dir: s.q > 0 ? 's' : 'n' });
        if (s.q) g.seg([x1, y0], [x1, y1], { color: C.gold, w: 3, dash: true }).text(x1, (y0 + y1) / 2, 'q', { color: C.gold, bold: true, dir: s.p >= 0 ? 'e' : 'w' });
        if (moved) g.arrow(k.from, k.to, { color: C.min, w: 4 });
        g.pt(x0, y0, { color: C.min, r: 7, open: true }).pt(x1, y1, { color: C.min, r: 7 });
      } else {
        g.fn(x => a * x * x + s.c, { color: '#93a4c3', w: 2.5 });
        if (s.path) { g.fn(M.path(a, s.c), { color: C.max, w: 2.5, dash: true }); for (let b = -3; b <= 3; b++) { const w = M.vertex(a, b, s.c); g.pt(w.p, w.q, { color: C.max, r: 4, open: true }); } }
        g.vline(v.p, { color: C.sub, dash: true, w: 2 });
        g.fn(x => a * x * x + s.b * x + s.c, { w: 5 });
      }
      g.pt(v.p, v.q, { color: C.accent, r: 9, label: '頂点', bold: true, dir: up ? 's' : 'n' });
      g.text(v.p, up ? -6.9 : 6.9, `軸 x=${num(v.p)}`, { color: C.sub, dir: v.p > 2 ? 'w' : 'e' });
      if (pq(s) && (s.p || s.q) || bc(s) && s.b) { const e = pq(s) ? 0 : s.c, side = v.p > 0 ? -1 : 1, Y = Math.sign(a) * 5.6, r = Math.sqrt(Math.max(0, (Y - e) / a)); g.text(side * r, Y, pq(s) ? 'もとのグラフ' : 'b=0 のとき', { color: '#5b6f94', dir: side < 0 ? 'w' : 'e', size: .85 }); }
    } }],
  formula: s => pq(s) ? `$y=${vf(s.a, s.p, s.q)}$<br>展開すると $y=${ex(s)}$` : `$y=${ex(s)}$`,
  readout: s => { const v = V(s), k = M.move(s.a, s.p, s.q, s.u), r = [['頂点', `$${P(v.p, v.q)}$`, C.accent], ['軸', `直線 $x=${frac(v.p)}$`, C.sub]];
    return pq(s) ? [...r, ['注目する点', `$${P(...k.from)}\\ \\to\\ ${P(...k.to)}$`, C.min], ['移した先の $x-p$', `$${frac(k.to[0])}${sg(-s.p)}=${frac(s.u)}$`, C.gold]] : [...r, ['頂点の形', `$y=${vf(s.a, v.p, v.q)}$`, C.main]]; },
  questions: [
    { q: 'いま $p=0$ で、2つのグラフは重なっている。式を $y=(x-2)^2$ に変えると、グラフは右と左のどちらへ動くだろう。理由も予想してから $p$ を動かそう。', set: { mode: 'pq', a: 1, p: 0, q: 0, u: 1 },
      a: '右へ $2$ 動く。移した先の点の $x$ は、もとの点の $x$ より $2$ 大きい。高さはもとのグラフで決まるので、移した先の $x$ から $2$ を<b>引いてもとの $x$ に戻して</b>から2乗する。だから式は $(x-2)^2$ になる。', show: { mode: 'pq', a: 1, p: 2, q: 0, u: 1 } },
    { q: '$a$ を $1$ から $2$ や $-1$ に変えると、対応する点を結ぶ矢印の<b>長さと向き</b>はどうなるだろう。変える前に予想しよう。', set: { mode: 'pq', a: 1, p: 3, q: 2, u: -1 },
      a: 'どの矢印も長さと向きは変わらない。矢印は「横に $p$、縦に $q$」だけで決まり、$a$ には関係しない。変わるのは放物線の開き方と向きだけ。', show: { mode: 'pq', a: -1, p: 3, q: 2, u: -1 } },
    { q: '展開した形 $y=x^2+bx+1$ で、$b$ を $-3$ から $3$ まで動かす。頂点はどんな道すじで動くだろう。指で空中にかいてから動かそう。', set: { mode: 'bc', a: 1, b: -3, c: 1, path: false },
      a: '真横ではなく、上に凸の放物線 $y=-x^2+1$ の上を動く。頂点は $\\left(-\\dfrac b2,\\ 1-\\dfrac{b^2}{4}\\right)$ なので、$b$ を変えると横と縦が同時に変わる。', show: { mode: 'bc', a: 1, b: -3, c: 1, path: true } },
    { q: '$b$ を動かしている間、放物線がいつも通っている点が1つある。どこだろう。なぜそこだけ動かないのだろう。', set: { mode: 'bc', a: .5, b: 2, c: 2, path: false },
      a: '$y$ 軸上の点 $(0,\\ c)$。$x=0$ を代入すると $bx$ の項が $0$ になり、$b$ がいくつでも $y=c$ となるから。いまの図では $(0,\\ 2)$。', show: { mode: 'bc', a: .5, b: -2, c: 2, path: true } }
  ],
  explain: `<h3>なぜ「右へ $p$」なのに $x-p$ なのか</h3><p>もとの点 $(u,\\ au^2)$ を横に $p$、縦に $q$ だけ動かした先を $(x,\\ y)$ とすると</p><p>$x=u+p,\\quad y=au^2+q$</p><p>グラフの式は<b>移した先の $x$</b> で書く。もとの $u$ は $u=x-p$ だから、$y=a(x-p)^2+q$ となる。引き算は「もとの位置に戻す」計算である。</p>
<h3>式の形と読み取れること</h3>
<table><tr><th>$y=a(x-p)^2+q$</th><th>$y=ax^2+bx+c$</th></tr><tr><td>頂点 $(p,\\ q)$、軸 $x=p$</td><td>$y$ 軸との交点 $(0,\\ c)$</td></tr><tr><td>$p$ で左右、$q$ で上下に動く</td><td>$c$ で上下に動く。$b$ では横と縦が同時に動く</td></tr></table>
<p>平方完成すると $y=a\\left(x+\\dfrac{b}{2a}\\right)^2-\\dfrac{b^2-4ac}{4a}$。どちらの形でも $a$ は同じで、放物線の開き方と向きを決める。</p>
<h3>$b$ を動かすと頂点は $y=-ax^2+c$ の上</h3><p>頂点の $x$ 座標を $X$ とすると $b=-2aX$。これを $Y=aX^2+bX+c$ に代入して $Y=-aX^2+c$。$b=0$ の放物線 $y=ax^2+c$ を、直線 $y=c$ で折り返した形になる。</p>
<h3>つまずきやすい所</h3><ul><li>$y=(x+3)^2$ は $x-(-3)$ と見て、<b>左へ</b> $3$ 動く。</li><li>縦の移動も同じ考え方で、$y-q=a(x-p)^2$ と書ける。$q$ だけ符号が逆に見えるのは右辺に移したから。</li><li>平行移動では $a$ は変わらない。$a$ が違う放物線は、平行移動では重ならない。</li></ul>`,
  exercises: [
    { level: '基本', q: '放物線 $y=2x^2$ を、$x$ 軸方向に <span style="white-space:nowrap">$-3$、</span>$y$ 軸方向に $1$ だけ平行移動した放物線の方程式を求め、展開した形でも表せ。', hint: '$x-p$ の $p$ に $-3$ を入れる。', a: '$y=2\\{x-(-3)\\}^2+1=2(x+3)^2+1$<br>展開すると $y=2x^2+12x+19$' },
    { level: '基本', q: '二次関数 $y=-x^2+6x-5$ のグラフの軸と頂点を求めよ。', hint: '$-(x^2-6x)-5$ として平方完成する。', a: '$y=-(x^2-6x)-5=-(x-3)^2+9-5=-(x-3)^2+4$<br>軸は直線 $x=3$、頂点は点 $(3,\\ 4)$' },
    { level: '標準', q: '放物線 ${y=x^2-4x+1}$ をどのように平行移動すると、放物線 ${y=x^2+2x+5}$ に重なるか。', hint: '頂点がどこからどこへ動くかを見る。', a: '$y=(x-2)^2-3$ の頂点は $(2,\\ -3)$、$y=(x+1)^2+4$ の頂点は $(-1,\\ 4)$。<br>$-1-2=-3$、$4-(-3)=7$ より、$x$ 軸方向に $-3$、$y$ 軸方向に $7$ だけ平行移動すればよい。' },
    { level: '標準', q: '放物線 $y=x^2+2x$ を、$x$ 軸方向に $1$、$y$ 軸方向に $-3$ だけ平行移動した放物線の方程式を求めよ。', hint: '$x$ を $x-1$ に置きかえてから、$-3$ をたす。頂点で考えてもよい。', a: '$y=(x-1)^2+2(x-1)-3=x^2-4$<br>別の考え方：もとの頂点 $(-1,\\ -1)$ は $(0,\\ -4)$ に移るので $y=x^2-4$。' },
    { level: '発展', q: '$k$ を定数とする。放物線 ${y=x^2+2kx+3}$ について、次の問いに答えよ。<br>(1) $k$ の値が変わるとき、頂点はどんな曲線の上を動くか。<br>(2) 頂点が直線 $y=2x$ の上にあるとき、$k$ の値を求めよ。', hint: '$y=(x+k)^2-k^2+3$。頂点の座標を $k$ で表す。', a: '(1) 頂点は $(-k,\\ 3-k^2)$。$x=-k$ とおくと $k=-x$ だから $y=3-x^2$。放物線 $y=-x^2+3$ の上を動く。<br>(2) $3-k^2=-2k$ より $k^2-2k-3=0$、$(k-3)(k+1)=0$ だから $k=3,\\ -1$' }
  ]
});
})();
