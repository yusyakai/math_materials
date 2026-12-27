(() => {
const { C, num } = MA, M = MA.math['m3-inverse'];
const F = s => s.fn === 'F', q = s => F(s) ? s.p : s.c, sg = s => s.fn === 'R' ? '+' : '-', op = s => s.fn === 'R' ? '\\geqq' : '\\leqq';
const view = s => F(s) ? { x: [-3.6, 5.8], y: [-3.4, 5.6], equal: true } : { x: [-1.9, 5.9], y: [-1.6, 5.4], equal: true };
/** 共有点が原点の近くに集まる x≦c のときは、折り返しの図を拡大する */
const viewG = s => s.fn === 'L' && s.same && (M.shared('L', s.c) || []).length ? { x: [-1.1, 2.5], y: [-.8, 2.1], equal: true } : view(s);
const DOM = C.gold, RAN = C.accent, FAINT = '#9fb0cc';

/** もとのグラフ（mir=true なら x と y を入れかえた曲線） */
const curve = (g, s, mir, o) => {
  const Z = Math.max(g.x1, g.y1) + 1, A = Math.min(g.x0, g.y0) - 1, P = (from, to, h) => g.param(t => mir ? [h(t), t] : [t, h(t)], { from, to, n: 400, ...o });
  if (F(s)) { const h = x => 2 / (x - 1) + s.p; P(A, 1 - .02, h); P(1 + .02, Z, h); }
  else if (s.fn === 'R') P(s.c, Z, x => (x - 1) ** 2); else P(A, s.c, x => (x - 1) ** 2);
};
/** 軸の上の太線：もとの定義域 D と値域 V。mir なら軸を入れかえる */
const bands = (g, s, mir) => {
  const bar = (axisX, a, b, color) => axisX ? g.seg([a, 0], [b, 0], { color, w: 8, op: .8 }) : g.seg([0, a], [0, b], { color, w: 8, op: .8 });
  const lim = ax => ax ? [g.x0, g.x1] : [g.y0, g.y1], dx = !mir, L = lim(dx), W = lim(!dx), at = (ax, v) => ax ? [v, 0] : [0, v];
  if (F(s)) { bar(dx, ...L, DOM); bar(!dx, ...W, RAN); g.pt(...at(dx, 1), { color: DOM, r: 7, open: true }); g.pt(...at(!dx, s.p), { color: RAN, r: 7, open: true }); }
  else { const lo = M.low(s.fn, s.c); bar(dx, ...(s.fn === 'R' ? [s.c, L[1]] : [L[0], s.c]), DOM); bar(!dx, lo, W[1], RAN); g.pt(...at(dx, s.c), { color: DOM, r: 6 }); g.pt(...at(!dx, lo), { color: RAN, r: 6 }); }
};
const asym = (g, s, mir) => { if (F(s)) { const o = { color: C.gray, w: 1.8, dash: true }; mir ? g.vline(s.p, o).hline(1, o) : g.vline(1, o).hline(s.p, o); } };

function drawF(g, s) {
  const H = M.hits(s.fn, q(s), s.k);
  g.grid({ step: [1, 1] }).axes(); asym(g, s, false); bands(g, s, false);
  if (!F(s)) g.fn(x => (x - 1) ** 2, { color: FAINT, w: 2, dash: true });
  curve(g, s, false, { color: C.main, w: 5 });
  if (!s.same) g.hline(s.k, { color: C.max, w: 3 });
  if (!F(s)) g.pt(s.c, (s.c - 1) ** 2, { color: C.main, r: 6 });
  if (s.same) return;
  H.forEach(x => g.pt(x, s.k, { color: C.max, r: 9 }));
  g.text(g.x1 - .1, s.k, `y=${num(s.k)}`, { color: C.max, bold: true, fixed: true, anchor: 'r', dy: s.k > 4.5 || s.k < 0 ? 15 * g.u : -11 * g.u });
}
function drawG(g, s) {
  const H = M.hits(s.fn, q(s), s.k), w = M.twice(s.fn, q(s)), S = s.same ? M.shared(s.fn, q(s)) : null;
  if (w) g.secret(() => g.vband(0, w, { fill: C.max, fop: .13 }));
  g.grid({ step: [1, 1] }).axes(); asym(g, s, true); bands(g, s, true);
  g.line([0, 0], [1, 1], { color: C.gray, w: 2, dash: true });
  curve(g, s, false, S ? { color: C.main, w: S === 'all' ? 9 : 4 } : { color: FAINT, w: 2.4 });
  curve(g, s, true, { color: C.min, w: S === 'all' ? 3.5 : 5 });
  if (!F(s)) g.pt((s.c - 1) ** 2, s.c, { color: C.min, r: 6 });
  if (S) { if (S !== 'all') S.forEach(p => g.pt(...p, { color: C.ink, r: 8, label: `(${num(p[0])}, ${num(p[1])})`, bold: true, dir: p[0] > p[1] ? 'se' : p[0] < p[1] ? 'nw' : 'e' })); else g.text(3.2, 4.4, '全部重なる', { bold: true, color: C.ink, dir: 'e' }); }
  else { g.vline(s.k, { color: C.max, w: 3 }); H.forEach(x => g.pt(s.k, x, { color: C.max, r: 9 }));
    g.text(s.k, g.y0 + .1, `x=${num(s.k)}`, { color: C.max, bold: true, fixed: true, anchor: s.k > 4 || s.k < 0 ? 'r' : 'l', dx: (s.k > 4 || s.k < 0 ? -8 : 8) * g.u, dy: -10 * g.u }); }
  const m = g.y1 < 4 ? 1.7 : 4.7; g.text(m, m, 'y=x', { color: C.gray, dir: 'nw' });
}
const low = s => num(M.low(s.fn, s.c));
const invTex = s => F(s) ? `y=\\dfrac{2}{x${s.p === 0 ? '' : MA.signed(-s.p)}}+1` : `y=1${sg(s)}\\sqrt{x}\\ \\ (x\\geqq ${low(s)})`;
const r4 = v => MA.clamp(Math.round(v * 4) / 4, -1, 3), r2 = v => MA.clamp(Math.round(v * 2) / 2, -1, 5);
MA.define({
  id: 'm3-inverse', subject: '3', unit: '関数',
  title: '逆関数とグラフ',
  lead: 'グラフを $y=x$ で折り返す。その曲線が<b>関数のグラフになる</b>のは、もとの定義域をどう選んだときだろう。',
  params: [
    { key: 'fn', type: 'choice', label: 'もとの関数', init: 'R', options: [['R', '二次関数 x≧c'], ['L', '二次関数 x≦c'], ['F', '分数関数']] },
    { key: 'c', label: '定義域の端 $c$', name: 'c', min: -1, max: 3, step: .25, init: -.5, marks: [0, 1, 2], when: s => !F(s) },
    { key: 'p', label: '$p$', name: 'p', min: -1, max: 3, step: .5, init: 2, marks: [0, 1, 2], when: F },
    { key: 'k', label: '調べる線の位置 $k$', name: 'k', min: -1, max: 5, step: .5, init: 1, marks: [0, 1, 4], when: s => !s.same },
    { key: 'same', type: 'toggle', label: '逆関数との共有点を示す', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .57, title: '<b style="color:#1d4ed8">もとのグラフ</b>と横の線 $y=k$', view, draw: drawF,
      handles: s => [...(F(s) ? [] : [{ x: s.c, y: (s.c - 1) ** 2, name: '定義域の端を動かす', move: x => ({ c: r4(x) }) }]), ...(s.same ? [] : [{ x: 4.6, y: s.k, name: '横の線を動かす', move: (x, y) => ({ k: r2(y) }) }])] },
    { ratio: .57, title: '<b style="color:#0b7a75">$y=x$ で折り返した曲線</b>と縦の線 $x=k$', view: viewG, draw: drawG,
      handles: s => s.same ? [] : [{ x: s.k, y: -1, name: '縦の線を動かす', move: x => ({ k: r2(x) }) }] }
  ],
  formula: s => F(s) ? `$y=\\dfrac{2}{x-1}${s.p === 0 ? '' : MA.signed(s.p)}$` : `$y=(x-1)^2\\quad(x${op(s)} ${num(s.c)})$`,
  readout: s => {
    const H = M.hits(s.fn, q(s), s.k), D = v => F(s) ? `$${v}\\neq 1$` : `$${v}${op(s)} ${num(s.c)}$`, V = v => F(s) ? `$${v}\\neq ${num(s.p)}$` : `$${v}\\geqq ${low(s)}$`, S = M.shared(s.fn, q(s));
    return [
      ['もとのグラフ', `定義域 ${D('x')}、値域 ${V('y')}`, C.main],
      ['折り返した曲線', `$x$ の範囲 ${V('x')}、$y$ の範囲 ${D('y')}`, C.min],
      s.same ? ['共有点', S === null ? '逆関数がないので調べない' : S === 'all' ? '2つのグラフは同じ' : S.length ? S.map(p => `$(${num(p[0])},\\ ${num(p[1])})$`).join('、') : 'なし', C.ink]
        : ['線との交点', H.length ? `<b>${H.length}個</b>（折り返した曲線で $y=${H.map(x => num(x)).join(',\\ ')}$）` : '<b>0個</b>', C.max],
      ['逆関数', M.inj(s.fn, q(s)) ? `$${invTex(s)}$` : 'なし', C.min]];
  },
  cases: s => F(s) ? [{ when: '$p\\neq 1$', then: '逆関数は、もとと<b>ちがう</b>関数', on: s.p !== 1 }, { when: '$p=1$', then: '逆関数が、もとと<b>同じ</b>関数', on: s.p === 1 }]
    : [{ when: `$c${s.fn === 'R' ? '<' : '>'}1$`, then: '逆関数は<b>ない</b>（$y$ が2つある $x$ が残る）', on: !M.inj(s.fn, s.c) }, { when: `$c${op(s)} 1$`, then: `逆関数が<b>ある</b>：$y=1${sg(s)}\\sqrt{x}\\ \\ (x\\geqq (c-1)^2)$`, on: M.inj(s.fn, s.c) }],
  questions: [
    { q: '$y=(x-1)^2\\ (x\\geqq c)$ のグラフを $y=x$ で折り返す。$c$ を $-1$ から大きくしていくと、折り返した曲線が関数のグラフになるのはいつからだろう。関数とは「$x$ を決めると $y$ がただ1つに決まるもの」だったことを使って、「結果をかくす」を押し、動かす前に予想しよう。', set: { fn: 'R', c: -1, k: 1, same: false },
      a: '$c\\geqq1$ のとき。$c<1$ だと、放物線の頂点の左右に<b>同じ高さの点の組</b>が残る。折り返すと、それは同じ $x$ の上に並ぶ2点になり、$y$ が1つに決まらない（色をつけた帯の所）。$c$ が頂点の $x$ 座標 $1$ に来ると帯が消える。', show: { fn: 'R', c: 1, k: 1, same: false } },
    { q: '$c=0$ のとき、折り返した図で縦の線 $x=4$ と曲線の交点は1個だけである。このことから「折り返した曲線は関数のグラフだ」と言ってよいだろうか。「結果をかくす」を押してから考えよう。', set: { fn: 'R', c: 0, k: 4, same: false },
      a: '言えない。1本の線で1個でも足りず、<b>どの縦の線でも</b>1個以下でなければならない。$c=0$ では $0<k\\leqq1$ のとき交点が2個ある。もとのグラフで「どの横の線とも1個以下」かを見ても同じことが分かる。', show: { fn: 'R', c: 0, k: .5, same: false } },
    { q: '$c=1$ から $c=2$、さらに $c=3$ へ動かすと、折り返した曲線の<b>端の点</b>はどこへ移るだろう。また $c=2$ のとき、逆関数を「$y=1+\\sqrt{x}\\ (x\\geqq0)$」と答えると、どこが正しくないだろう。「結果をかくす」を押してから考えよう。', set: { fn: 'R', c: 1, k: 1, same: false },
      a: '端の点は $(0,\\ 1)\\to(1,\\ 2)\\to(4,\\ 3)$ と移る。もとの端 $(c,\\ (c-1)^2)$ の座標を入れかえた点だからである。$c=2$ のとき、もとの値域は $y\\geqq1$ なので、逆関数の定義域は $x\\geqq1$。式だけなら $x\\geqq0$ で計算できるが、<b>定義域はもとの値域</b>で決まる。軸の上の太線の色が2つの図で入れかわっている。', show: { fn: 'R', c: 2, k: 1, same: false } },
    { q: '$y=f(x)$ と $y=f^{-1}(x)$ のグラフは $y=x$ に関して対称である。では、2つのグラフの共有点は、いつも直線 $y=x$ の上にあるだろうか。$y=(x-1)^2\\ (x\\leqq1)$ で予想してから確かめよう。', set: { fn: 'L', c: 1, k: 1, same: false },
      a: 'いつもとは限らない。この関数では $f(0)=1,\\ f(1)=0$ なので、$(0,\\ 1)$ と $(1,\\ 0)$ はどちらも両方のグラフの上にある。$y=x$ の上の共有点は、$(x-1)^2=x$ を $x\\leqq1$ で解いた $x=\\dfrac{3-\\sqrt5}{2}$ の1点だけ。このようなことは<b>減少</b>する関数で起こりうる。', show: { fn: 'L', c: 1, same: true } }
  ],
  explain: `<h3>逆にたどれるのは「1対1」のとき</h3><p>関数 $y=f(x)$ の逆関数は、$y$ の値から<b>もとの $x$ を1つに決める</b>対応。違う $x$ が同じ $y$ になっていると、もとの $x$ を1つに選べない。図では、横の線 $y=k$ が2点で交わることにあたる。$y=x$ で折り返すと、横の線は縦の線 $x=k$ に変わる。</p>
<ul><li>どの横の線とも<b>1個以下</b>で交わる　⇔　折り返した曲線が関数のグラフ　⇔　逆関数がある</li><li>1対1でない関数も、定義域を狭めれば逆関数を作れる。$y=(x-1)^2$ は頂点を境に、$x\\geqq1$ なら $y=1+\\sqrt{x}$、$x\\leqq1$ なら $y=1-\\sqrt{x}$。</li></ul>
<h3>求め方：$y=(x-1)^2\\ (x\\geqq2)$ の場合</h3><ol><li>もとの<b>値域</b>を調べる：$y\\geqq1$</li><li>$x$ について解く：$x-1=\\pm\\sqrt{y}$ で、$x\\geqq2$ だから $x=1+\\sqrt{y}$</li><li>$x$ と $y$ を入れかえ、定義域をつける：$y=1+\\sqrt{x}\\ (x\\geqq1)$</li></ol>
<table><tr><th></th><th>もとの関数 $f$</th><th>逆関数 $f^{-1}$</th></tr><tr><td>定義域</td><td>$x\\geqq2$</td><td>$x\\geqq1$</td></tr><tr><td>値域</td><td>$y\\geqq1$</td><td>$y\\geqq2$</td></tr></table>
<h3>分数関数では漸近線も入れかわる</h3><p>$y=\\dfrac{2}{x-1}+p$ の漸近線は $x=1$ と $y=p$。折り返すと $x=p$ と $y=1$ になり、逆関数は $y=\\dfrac{2}{x-p}+1$。$p=1$ のときは、もとの関数と逆関数が同じになる。</p>
<h3>つまずきやすい所</h3><ul><li>$\\pm\\sqrt{\\phantom{x}}$ のどちらを選ぶかは、もとの<b>定義域</b>で決める。</li><li>逆関数の定義域は、もとの値域。求めた式の形だけからは決まらないことがある。</li><li>$f^{-1}(x)$ は $\\dfrac{1}{f(x)}$ ではない。$f^{-1}(f(x))=x$、$f(f^{-1}(x))=x$ となる関数のこと。</li><li>$f$ が<b>増加</b>関数なら、$f$ と $f^{-1}$ の共有点は必ず $y=x$ の上にある。もし $(a,\\ b)$ が共有点で $a<b$ なら、$f(a)=b,\\ f(b)=a$ から $f(a)>f(b)$ となり、増加に反する（$a>b$ でも同じ）。</li></ul>`,
  exercises: [
    { level: '基本', q: '関数 $y=2x-6\\ (1\\leqq x\\leqq4)$ の逆関数を求めよ。定義域も書け。', hint: '先に、もとの関数の値域を求める。',
      a: '<p>値域は $-4\\leqq y\\leqq2$。$x$ について解くと $x=\\dfrac{y}{2}+3$。</p><p>$x$ と $y$ を入れかえて $y=\\dfrac{x}{2}+3\\ (-4\\leqq x\\leqq2)$。</p>' },
    { level: '標準', q: '関数 $y=x^2-4x+1\\ (x\\leqq2)$ の逆関数を求めよ。定義域も書け。', hint: '$y=(x-2)^2-3$。$x\\leqq2$ なので $x-2$ は $0$ 以下。',
      a: '<p>$y=(x-2)^2-3$ なので値域は $y\\geqq-3$。</p><p>$(x-2)^2=y+3$ で、$x-2\\leqq0$ だから $x-2=-\\sqrt{y+3}$。</p><p>よって $y=2-\\sqrt{x+3}\\ (x\\geqq-3)$。</p>' },
    { level: '標準', q: '$f(x)=\\dfrac{3x+1}{x-2}$ とする。<br>(1) $f^{-1}(x)$ を求めよ。<br>(2) $f^{-1}(f(5))$ と $f(f^{-1}(-1))$ の値を求めよ。', hint: '(1) $y(x-2)=3x+1$ を $x$ について解く。(2) 計算する前に、逆関数の意味を考える。',
      a: '<p>(1) $f(x)=3+\\dfrac{7}{x-2}$ なので値域は $y\\neq3$。</p><p>$y(x-2)=3x+1$ から $(y-3)x=2y+1$、$x=\\dfrac{2y+1}{y-3}$。</p><p>よって $f^{-1}(x)=\\dfrac{2x+1}{x-3}$（$x\\neq3$）。</p><p>(2) 行って戻るだけなので、$f^{-1}(f(5))=5$、$f(f^{-1}(-1))=-1$。</p><p>検算：$f^{-1}(-1)=\\dfrac{-1}{-4}=\\dfrac14$、$f\\!\\left(\\dfrac14\\right)=-1$。</p>' },
    { level: '標準', q: '$a$ を定数とする。関数 $f(x)=\\dfrac{ax+2}{x-3}\\ \\left(a\\neq-\\dfrac23\\right)$ の逆関数が $f(x)$ と一致するとき、$a$ の値を求めよ。', hint: '漸近線 $x=3$ と $y=a$ が、折り返すとどう変わるか。',
      a: '<p>$y(x-3)=ax+2$ から $(y-a)x=3y+2$ なので $f^{-1}(x)=\\dfrac{3x+2}{x-a}$。</p><p>$f(x)$ と一致するには、定義域 $x\\neq3$ と $x\\neq a$ が同じでなければならないので $a=3$。</p><p>このとき $f(x)=f^{-1}(x)=\\dfrac{3x+2}{x-3}$ となり、確かに一致する。よって $a=3$。</p>', show: { fn: 'F', p: 1, same: true } },
    { level: '発展', q: '$f(x)=\\sqrt{3x-2}$ とする。曲線 $y=f(x)$ と $y=f^{-1}(x)$ の共有点の座標を求め、2つの曲線で囲まれた部分の面積 $S$ を求めよ。', hint: '$f(x)$ は増加関数なので、共有点は $y=x$ の上にある。',
      a: '<p>$f(x)$ は増加関数なので、共有点は $y=x$ の上にある。$\\sqrt{3x-2}=x$ から $x^2-3x+2=0$、$x=1,\\ 2$（どちらも適する）。共有点は $(1,\\ 1),\\ (2,\\ 2)$。</p><p>逆関数は $f^{-1}(x)=\\dfrac{x^2+2}{3}\\ (x\\geqq0)$ で、$1\\leqq x\\leqq2$ では $f(x)\\geqq f^{-1}(x)$。</p><p>$S=\\displaystyle\\int_1^2\\left(\\sqrt{3x-2}-\\dfrac{x^2+2}{3}\\right)dx=\\left[\\dfrac29(3x-2)^{\\frac32}-\\dfrac{x^3}{9}-\\dfrac{2x}{3}\\right]_1^2$</p><p>$=\\dfrac{14}{9}-\\dfrac{13}{9}=\\dfrac19$</p>' }
  ],
  thumb: { fn: 'R', c: -.5, k: 1 }, thumbPlot: 1
});
})();
