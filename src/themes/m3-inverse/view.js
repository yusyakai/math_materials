(() => {
const { C, num } = MA, M = MA.math['m3-inverse'];
const F = s => s.fn === 'F', q = s => F(s) ? s.p : s.c, sg = s => s.fn === 'R' ? '+' : '-', op = s => s.fn === 'R' ? '\\geqq' : '\\leqq';
const view = s => F(s) ? { x: [-3.6, 5.8], y: [-3.4, 5.6], equal: true } : { x: [-1.9, 5.9], y: [-1.6, 5.8], equal: true };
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
  const bar = (axisX, a, b, color) => axisX ? g.seg([a, 0], [b, 0], { color, w: 6, op: .8 }) : g.seg([0, a], [0, b], { color, w: 6, op: .8 });
  const lim = ax => ax ? [g.x0, g.x1] : [g.y0, g.y1], dx = !mir, L = lim(dx), W = lim(!dx), at = (ax, v) => ax ? [v, 0] : [0, v];
  if (F(s)) { bar(dx, ...L, DOM); bar(!dx, ...W, RAN); g.pt(...at(dx, 1), { color: DOM, r: 7, open: true, label: '1', bold: true, dir: 'ne', keep: true }); g.pt(...at(!dx, s.p), { color: RAN, r: 7, open: true, label: 'p', bold: true, dir: 'ne', keep: true }); }
  else { const lo = M.low(s.fn, s.c); bar(dx, ...(s.fn === 'R' ? [s.c, L[1]] : [L[0], s.c]), DOM); bar(!dx, lo, W[1], RAN); g.pt(...at(dx, s.c), { color: DOM, r: 6 }); { const e = .75 * g.fs, X = g.X(s.c); g.text(...at(dx, s.c), 'c', { fixed: true, anchor: 'm', color: DOM, bold: true, dx: dx ? (Math.abs(X - g.X(0)) < .5 * g.fs ? g.X(0) - X + .5 * g.fs : 0) : -e, dy: dx ? e : 0 }); } g.pt(...at(!dx, lo), { color: RAN, r: 6 }); }
};
const asym = (g, s, mir) => { if (F(s)) { const o = { color: C.gray, w: 1.8, dash: true }; mir ? g.vline(s.p, o).hline(1, o) : g.vline(1, o).hline(s.p, o); } };

function drawF(g, s) {
  const H = M.hits(s.fn, q(s), s.k);
  g.axes({ xticks: false, yticks: false, origin: false }); asym(g, s, false); bands(g, s, false);
  if (!F(s)) g.fn(x => (x - 1) ** 2, { color: FAINT, w: 2, dash: true });
  curve(g, s, false, { color: C.main, w: 5 });
  const L = s.fn === 'L'; g.text(L ? g.x0 : g.x1, 0, '定義域', { fixed: true, anchor: L ? 'l' : 'r', dx: L ? 4 : -1.4 * g.fs, dy: .85 * g.fs, color: DOM, bold: true, size: .85 }).text(0, g.y1, '値域', { fixed: true, anchor: 'l', dx: 8 * g.u, dy: 2.1 * g.fs, color: RAN, bold: true, size: .85 });
  if (!s.same) g.hline(s.k, { color: C.max, w: 3 });
  if (!F(s)) g.pt(s.c, (s.c - 1) ** 2, { color: C.main, r: 6 });
  if (s.same) return;
  H.forEach(x => g.pt(x, s.k, { color: C.max, r: 9 }));
  g.text(g.x1 - .1, s.k, 'y=k', { color: C.max, bold: true, fixed: true, anchor: 'r', dy: s.k < 0 ? 13 * g.u : -11 * g.u });
}
function drawG(g, s) {
  const H = M.hits(s.fn, q(s), s.k), w = M.twice(s.fn, q(s)), S = s.same ? M.shared(s.fn, q(s)) : null;
  if (w) g.secret(() => g.vband(0, w, { fill: C.max, fop: .13 }));
  g.axes({ xticks: false, yticks: false, origin: false }); asym(g, s, true); bands(g, s, true);
  g.line([0, 0], [1, 1], { color: C.gray, w: 2, dash: true });
  curve(g, s, false, S ? { color: C.main, w: S === 'all' ? 9 : 4 } : { color: FAINT, w: 2.4 });
  curve(g, s, true, { color: C.min, w: S === 'all' ? 3.5 : 5 });
  if (!F(s)) g.pt((s.c - 1) ** 2, s.c, { color: C.min, r: 6 });
  if (S) { if (S !== 'all') S.forEach(p => g.pt(...p, { color: C.ink, r: 8 })); else g.text(3.4, -1.7, '全部重なる', { fixed: true, bold: true, color: C.ink }); }
  else { g.vline(s.k, { color: C.max, w: 3 }); H.forEach(x => g.pt(s.k, x, { color: C.max, r: 9 }));
    g.text(s.k, g.y0 + .1, 'x=k', { color: C.max, bold: true, fixed: true, anchor: s.k < 0 ? 'r' : 'l', dx: (s.k < 0 ? -8 : 8) * g.u, dy: -10 * g.u }); }
  const m = g.y1 < 4 ? 1.7 : 4.7; g.text(m, m, 'y=x', { fixed: true, anchor: 'r', dx: -.35 * g.fs, dy: -.5 * g.fs, color: C.gray });
}
const low = s => num(M.low(s.fn, s.c));
const invTex = s => F(s) ? `y=\\dfrac{2}{x${s.p === 0 ? '' : MA.signed(-s.p)}}+1` : `y=1${sg(s)}\\sqrt{x}\\ \\ (x\\geqq ${low(s)})`;
const r4 = v => MA.clamp(Math.round(v * 4) / 4, -1, 3), r2 = v => MA.clamp(Math.round(v * 2) / 2, -1, 5);
MA.define({
  id: 'm3-inverse', subject: '3', unit: '関数',
  title: '逆関数とグラフ',
  lead: 'グラフを $y=x$ で折り返す。その曲線が<b>関数のグラフになる</b>のは、もとの定義域をどう選んだときだろう。',
  problem: s => F(s) ? '$p$ は定数とする。関数 $y=\\dfrac{2}{x-1}+p$ の逆関数を求めよ。また、逆関数がもとの関数と一致するような $p$ の値を求めよ。'
    : `$c$ は定数とする。関数 \${y=(x-1)^2}\\ ({x${op(s)} c})$ が逆関数をもつような $c$ の値の範囲と、そのときの逆関数を求めよ。`,
  vary: s => `${F(s) ? '$p$（漸近線 $y=p$ の位置）' : '$c$（定義域の端）'}を $-1$ から $3$ まで${s.same ? '' : '、$k$（線の位置）'}`,
  params: [
    { key: 'fn', type: 'choice', pick: true, label: '関数', init: 'R', options: [['R', '$x\\geqq c$'], ['L', '$x\\leqq c$'], ['F', '分数関数']] },
    { key: 'c', label: '$c$', name: 'c', min: -1, max: 3, step: .25, init: -.5, marks: [0, 1, 2], when: s => !F(s) },
    { key: 'p', label: '$p$', name: 'p', min: -1, max: 3, step: .5, init: 2, marks: [0, 1, 2], when: F },
    { key: 'k', label: '$k$', name: 'k', min: -1, max: 5, step: .5, init: 1, marks: [0, 1, 4], when: s => !s.same },
    { key: 'same', type: 'toggle', label: '逆関数との共有点を示す', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .52, title: '<b style="color:#1d4ed8">もとのグラフ</b>と横の線 $y=k$', view, draw: drawF,
      handles: s => [...(F(s) ? [] : [{ x: s.c, y: (s.c - 1) ** 2, name: '定義域の端を動かす', move: x => ({ c: r4(x) }) }]), ...(s.same ? [] : [{ x: 4.6, y: s.k, name: '横の線を動かす', move: (x, y) => ({ k: r2(y) }) }])] },
    { ratio: .52, title: '<b style="color:#0b7a75">$y=x$ で折り返した曲線</b>と縦の線 $x=k$', view: viewG, draw: drawG,
      handles: s => s.same ? [] : [{ x: s.k, y: -1, name: '縦の線を動かす', move: x => ({ k: r2(x) }) }] }
  ],
  readout: s => {
    const H = M.hits(s.fn, q(s), s.k), S = M.shared(s.fn, q(s));
    return [
      ['もとの値域', F(s) ? `$y\\neq ${num(s.p)}$` : `$y\\geqq ${low(s)}$`, RAN],
      s.same ? ['共有点', S === null ? '逆関数がないので調べない' : S === 'all' ? '2つのグラフは同じ' : S.length ? S.map(p => `$(${num(p[0])},\\ ${num(p[1])})$`).join('、') : 'なし', C.ink]
        : ['線との交点', `<b>${H.length}個</b>`, C.max],
      ...(F(s) || M.inj(s.fn, s.c) ? [['逆関数', `$${invTex(s)}$`, C.min]] : [])];
  },
  cases: s => F(s) ? [{ when: '$p\\neq 1$', then: '逆関数は、もとと<b>ちがう</b>関数', on: s.p !== 1 }, { when: '$p=1$', then: '逆関数が、もとと<b>同じ</b>関数', on: s.p === 1 }]
    : [{ when: `$c${s.fn === 'R' ? '<' : '>'}1$`, then: '逆関数は<b>ない</b>（$y$ が2つある $x$ が残る）', on: !M.inj(s.fn, s.c) }, { when: `$c${op(s)} 1$`, then: `逆関数が<b>ある</b>：$y=1${sg(s)}\\sqrt{x}\\ \\ (x\\geqq (c-1)^2)$`, on: M.inj(s.fn, s.c) }],
  points: [
    `逆関数がある ⇔ $x$ と $y$ が<b>1対1</b> ⇔ どの横の線 $y=k$ とも交点が1個以下`,
    `求め方：値域を調べる → $x$ について解く → $x$ と $y$ を入れかえ、定義域をつける`,
    `逆関数の<b>定義域は、もとの値域</b>。逆関数の値域は、もとの定義域。`,
    `$y=f(x)$ と $y=f^{-1}(x)$ のグラフは、直線 $y=x$ に関して対称。`
  ],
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
