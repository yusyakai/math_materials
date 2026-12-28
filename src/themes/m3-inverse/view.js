(() => {
const { C, num } = MA, M = MA.math['m3-inverse'];
const F = s => s.fn === 'F', q = s => F(s) ? s.p : s.c, sg = s => s.fn === 'R' ? '+' : '-', op = s => s.fn === 'R' ? '\\geqq' : '\\leqq';
const view = s => F(s) ? { x: [-3.6, 5.8], y: [-3.4, 5.6], equal: true } : { x: [-1.9, 5.9], y: [-1.6, 5.8], equal: true };
const DOM = C.gold, RAN = C.accent, FAINT = '#9fb0cc', P = (s, i, a, b) => MA.prog(s.st, i, a, b);
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), inj = s => M.inj(s.fn, q(s)), shared = s => M.shared(s.fn, q(s));
/** 段階6：共有点が原点の近くに集まる x≦c のときは拡大する */
const viewOf = s => { const v = view(s), u = P(s, 6); return u && s.fn === 'L' && inj(s) && shared(s).length ? { x: mix(v.x, [-1.1, 2.5], u), y: mix(v.y, [-.8, 2.1], u), equal: true } : v; };
/** 点 (x,y) を、直線 y=x と垂直に (y,x) へ移す。u は進み具合 */
const swap = ([x, y], u) => [x + (y - x) * u, y + (x - y) * u];
/** もとのグラフを、x と y の入れかえを u まで進めてかく */
const curve = (g, s, u, o) => {
  const Z = Math.max(g.x1, g.y1) + 1, A = Math.min(g.x0, g.y0) - 1, D = (from, to, h) => g.param(t => swap([t, h(t)], u), { from, to, n: 400, ...o });
  if (F(s)) { const h = x => 2 / (x - 1) + s.p; D(A, 1 - .02, h); D(1 + .02, Z, h); }
  else if (s.fn === 'R') D(s.c, Z, x => (x - 1) ** 2); else D(A, s.c, x => (x - 1) ** 2);
};
/** 軸の上の太線：定義域と値域。u で、もう一方の軸へ移る */
const bands = (g, s, u) => {
  const bar = (p, q, color) => g.seg(swap(p, u), swap(q, u), { color, w: 6, op: .8 }), W = [Math.min(g.x0, g.y0), Math.max(g.x1, g.y1)];
  if (F(s)) { bar([W[0], 0], [W[1], 0], DOM); bar([0, W[0]], [0, W[1]], RAN); g.pt(...swap([1, 0], u), { color: DOM, r: 7, open: true }).pt(...swap([0, s.p], u), { color: RAN, r: 7, open: true }); return; }
  const lo = M.low(s.fn, s.c); bar([s.fn === 'R' ? s.c : W[0], 0], [s.fn === 'R' ? W[1] : s.c, 0], DOM); bar([0, lo], [0, W[1]], RAN); g.pt(...swap([s.c, 0], u), { color: DOM, r: 6 }).pt(...swap([0, lo], u), { color: RAN, r: 6 });
};
const asym = (g, s, u) => { if (!F(s)) return; const o = { color: C.gray, w: 1.8, dash: true }, B = 20; g.seg(swap([1, -B], u), swap([1, B], u), o).seg(swap([-B, s.p], u), swap([B, s.p], u), o); };

function draw(g, s) {
  const H = M.hits(s.fn, q(s), s.k), [p1, p2, p3, p4, p5, p6] = [1, 2, 3, 4, 5, 6].map(i => P(s, i)), f = g.fs, w = M.twice(s.fn, q(s)), hk = s.st >= 1 ? 1 : p1, on = s.st > 0 && s.st < 4, S = p6 ? shared(s) : null;
  // 同じ高さの点が2つある範囲（折り返したあとは、同じ x に y が2つある範囲）
  if (p2 && w) { const a = [g.x0 - 9, 0], b = [g.x1 + 9, 0], c = [g.x1 + 9, w], e = [g.x0 - 9, w], v = p4 < .5 ? 0 : 1, o = p4 && p4 < 1 ? 0 : 1; if (o) g.poly([a, b, c, e].map(z => v ? [z[1], z[0]] : z), { fill: C.max, fop: .13 * p2, color: 'none' }); }
  g.axes({ xticks: false, yticks: false, origin: false }); asym(g, s, 0); if (p4 === 1 && F(s)) asym(g, s, p5 ? p5 : 0);
  if (p5) bands(g, s, p5);
  if (!F(s) && s.st < 4) g.fn(x => (x - 1) ** 2, { color: FAINT, w: 2, dash: true });
  if (p3) { g.line([0, 0], [1, 1], { color: C.gray, w: 2, dash: true, op: p3 }); if (p3 > .6) { const m = p6 === 1 && s.fn === 'L' && inj(s) && S.length ? 1.75 : 4.6; g.text(m, m, 'y=x', { fixed: true, anchor: 'r', dx: -.35 * f, dy: -.5 * f, color: C.gray }); } }
  const all = S === 'all'; curve(g, s, 0, p4 ? { color: p6 ? C.main : FAINT, w: all && p6 > .5 ? 9 : p6 ? 4 : 3 } : { color: C.main, w: 5 }); if (p4) curve(g, s, p4, { color: C.min, w: all && p6 > .5 ? 3.5 : 5 });
  if (!F(s)) { const e = [s.c, (s.c - 1) ** 2]; g.pt(...e, { color: p4 && !p6 ? FAINT : C.main, r: 6 }); if (p4) g.pt(...swap(e, p4), { color: C.min, r: 6 }); if (s.st < 4) { g.seg([s.c, 0], e, { color: DOM, w: 1.8, dash: true }); g.text(s.c, 0, 'c', { fixed: true, anchor: 'm', color: DOM, bold: true, dx: Math.abs(g.X(s.c) - g.X(0)) < .5 * f ? .5 * f : 0, dy: .85 * f }); } }
  // 段階1：y=k から x を読む
  if (on) { const o = 1 - p4; g.seg([p1 < 1 ? 0 : g.x0, s.k], [p1 < 1 ? g.x1 * p1 : g.x1, s.k], { color: C.max, w: 3, op: p3 ? .45 : 1 }).text(g.x1 - .1, s.k, 'y=k', { color: C.max, bold: true, fixed: true, anchor: 'r', dy: s.k < 0 ? 13 * g.u : -11 * g.u });
    if (hk > .5) H.forEach((x, i) => { g.seg([x, s.k], [x, s.k * (1 - (hk - .5) * 2)], { color: C.max, w: 3, dash: true, op: p3 ? .45 : 1 }).pt(x, s.k, { color: C.max, r: 9 }); if (hk === 1) g.pt(x, 0, { color: C.accent, r: 6 }); if (hk === 1 && !p3 && Math.abs(s.k) * g.ky > f) g.text(x, 0, H.length > 1 ? `x_{${i + 1}}` : 'x', { fixed: true, anchor: 'm', dy: (s.k < 0 ? -.85 : .85) * f, dx: Math.abs(x - s.c) * g.kx < f && !F(s) ? f : Math.abs(x) * g.kx < f * .5 ? .7 * f : 0, color: C.accent, bold: true }); }); }
  // 段階3：点 (x,k) と (k,x)
  if (p3 && s.st < 4) { H.forEach(x => { const A = [x, s.k], B = swap(A, p3); if (Math.abs(x - s.k) * g.kx < 3) return; g.seg(A, [s.k, x], { color: C.gray, w: 1.8, dash: true, op: p3 }).pt(...B, { color: C.min, r: 9 }); if (p3 === 1) { g.pt(...A, { color: C.max, r: 9 }); g.seg([s.k, 0], [s.k, x], { color: C.min, w: 2, dash: true }).seg([0, x], [s.k, x], { color: C.min, w: 2, dash: true }); }
      if (p3 === 1 && Math.abs(x - s.k) * g.kx > f * 2) { const up = s.k > x; g.text(...A, '(x, k)', { fixed: true, anchor: up ? 'r' : 'l', dx: (up ? -1 : 1) * f * .6, dy: (up ? -1 : 1) * f * .75, color: C.max, bold: true }).text(...B, '(k, x)', { fixed: true, anchor: up ? 'l' : 'r', dx: (up ? 1 : -1) * f * .6, dy: (up ? 1 : -1) * f * .75, color: C.min, bold: true }); } }); }
  if (p5 === 1 && s.st < 6) g.text(g.x1, 0, 'もとの値域', { fixed: true, anchor: 'r', dx: -1.4 * f, dy: .95 * f, color: RAN, bold: true, size: .85 }).text(0, g.y1, 'もとの定義域', { fixed: true, anchor: 'l', dx: .9 * f, dy: 2.1 * f, color: DOM, bold: true, size: .85 });
  if (p6 === 1 && S) { if (all) g.text(F(s) ? 3.6 : 3.4, -1.7, '全部重なる', { fixed: true, bold: true, color: C.ink }); else S.forEach(p => g.pt(...p, { color: C.ink, r: 8 })); }
}
const STEPS = s => { const H = M.hits(s.fn, q(s), s.k).length, ok = inj(s), S = ok ? shared(s) : null, side = s.fn === 'R' ? '右' : '左';
  const one = !F(s) && s.c === 1 ? 'ここから $c=1$ とする。' : '';
  return ['逆関数は、$y$ の値から、もとの $x$ の値を答える関数。グラフから読めるかを調べる。',
    ['この $k$ では交点がない（$k$ は値域の外）。$k$ を動かして調べる。', '$y=k$ から横へ進み、曲線にぶつかったら $x$ 軸へ。$x$ がただ1つに決まる。', '$y=k$ から横へ進むと、曲線に2回ぶつかる。$x$ が2つあり、1つに決められない。'][H],
    F(s) ? 'どの高さでも、交点は1個以下。$y$ に対して $x$ がただ1つに決まるので、逆関数がある。' : ok ? `頂点 $x=1$ より${side}側だけなので、どの高さでも交点は1個以下。逆関数がある。` : `色の範囲の高さでは、頂点の左右に交点が2つある。逆関数はない。$c${op(s)}1$ なら1つになる。`,
    H === 1 && Math.abs(M.hits(s.fn, q(s), s.k)[0] - s.k) < 1e-9 ? '点 $(x,\\ k)$ は $(k,\\ x)$ に移る。この点は直線 $y=x$ の上にあるので動かない。$k$ を変えてみる。' : H ? `${one}逆関数は $k$ に $x$ を答えるから、点 $(x,\\ k)$ は $(k,\\ x)$ に移る。$y=x$ について対称な点。` : '点 $(x,\\ y)$ は $(y,\\ x)$ に移る。この $k$ には点がないので、$k$ を動かす。',
    ok ? 'すべての点を同じように移すと、グラフは直線 $y=x$ で折り返した曲線になる。' : '折り返した曲線では、色の範囲で1つの $x$ に $y$ が2つある。関数のグラフではない。',
    F(s) ? '漸近線も入れかわる。$x$ について解くと $x=\\dfrac{2}{y-p}+1$、$x$ と $y$ を入れかえて $y=\\dfrac{2}{x-p}+1$' : ok ? `$x=1${sg(s)}\\sqrt{y}$ と解いて、$x$ と $y$ を入れかえる。定義域は、もとの値域 $x\\geqq(c-1)^2$` : `逆関数はない。$c${op(s)}1$ にすると、折り返した曲線が関数のグラフになる。`,
    F(s) ? (s.p === 1 ? '$p=1$ のとき漸近線の交点 $(1,\\ p)$ が $y=x$ 上にあり、2つのグラフは一致する。' : '一致するには、漸近線の交点 $(1,\\ p)$ が $y=x$ 上になければならない。よって $p=1$') : ok ? `もとのグラフとの共有点は${S.length}個。${s.fn === 'L' && S.length > 1 ? '$y=x$ の上にない共有点もある。' : S.length ? '$y=x$ の上にある。' : ''}` : `逆関数がないので、共有点は調べない。$c${op(s)}1$ にする。`]; };
const kon = s => s.st > 0 && s.st < 4;
const low = s => MA.frac(M.low(s.fn, s.c));
const invTex = s => F(s) ? `y=\\dfrac{2}{x${s.p === 0 ? '' : MA.signed(-s.p)}}+1` : `y=1${sg(s)}\\sqrt{x}\\ \\ (x\\geqq ${low(s)})`;
const r4 = v => MA.clamp(Math.round(v * 4) / 4, -1, 3), r2 = v => MA.clamp(Math.round(v * 2) / 2, -1, 5);
MA.define({
  id: 'm3-inverse', subject: '3', unit: '関数',
  title: '逆関数とグラフ',
  lead: '$y$ の値から $x$ を読みとる。$x$ がただ1つに決まるとき逆関数があり、グラフは $y=x$ で折り返した曲線になる。',
  problem: s => F(s) ? '$p$ は定数とする。関数 $y=\\dfrac{2}{x-1}+p$ の逆関数を求めよ。また、逆関数がもとの関数と一致するような $p$ の値を求めよ。'
    : `$c$ は定数とする。関数 \${y=(x-1)^2}\\ ({x${op(s)} c})$ が逆関数をもつような $c$ の値の範囲と、そのときの逆関数を求めよ。`,
  vary: s => `${F(s) ? '$p$（漸近線 $y=p$ の位置）' : '$c$（定義域の端）'}を $-1$ から $3$ まで${kon(s) ? '、$k$（$y$ の値）' : ''}`,
  params: [
    { key: 'fn', type: 'choice', pick: true, label: '関数', init: 'R', onset: v => ({ c: v === 'L' ? 2 : -.5, k: 1, st: 0 }), options: [['R', '$x\\geqq c$'], ['L', '$x\\leqq c$'], ['F', '分数関数']] },
    { key: 'c', label: '$c$', name: 'c', min: -1, max: 3, step: .25, init: -.5, marks: [0, 1, 2], when: s => !F(s) },
    { key: 'p', label: '$p$', name: 'p', min: -1, max: 3, step: .5, init: 2, marks: [0, 1, 2], when: F },
    { key: 'k', label: '$k$', name: 'k', min: -1, max: 5, step: .5, init: 1, marks: [0, 1, 4], when: kon },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS, enter: (n, s) => n === 3 && !inj(s) ? { c: 1 } : null }
  ],
  plots: [
    { ratio: .84, view: viewOf, draw,
      handles: s => [...(F(s) || s.st > 3 ? [] : [{ x: s.c, y: (s.c - 1) ** 2, name: '定義域の端を動かす', move: x => ({ c: r4(x) }) }]), ...(kon(s) ? [{ x: 4.9, y: s.k, name: '横の線を動かす', move: (x, y) => ({ k: r2(y) }) }] : [])] }
  ],
  readout: s => {
    const H = M.hits(s.fn, q(s), s.k), S = shared(s), ok = inj(s);
    return [...(kon(s) ? [['$y=k$ との交点', `<b>${H.length}個</b>`, C.max]] : []), ...(s.st >= 5 ? [['もとの値域', F(s) ? `$y\\neq ${num(s.p)}$` : `$y\\geqq ${low(s)}$`, RAN]] : []), ...(s.st >= 5 && ok ? [['逆関数', `$${invTex(s)}$`, C.min]] : []),
      ...(s.st >= 6 && ok ? [['共有点', S === 'all' ? '2つのグラフは同じ' : S.length ? S.map(p => `${p.every(v => Math.abs(v - MA.round(v, 2)) < 1e-9) ? '' : '約 '}$(${num(p[0])},\\ ${num(p[1])})$`).join('、') : 'なし', C.ink]] : [])];
  },
  cases: s => F(s) ? s.st < 6 ? { groups: [] } : [{ when: '$p\\neq 1$', then: '逆関数は、もとと<b>ちがう</b>関数', on: s.p !== 1 }, { when: '$p=1$', then: '逆関数が、もとと<b>同じ</b>関数', on: s.p === 1 }]
    : s.st < 2 ? { groups: [] } : [{ when: `$c${s.fn === 'R' ? '<' : '>'}1$`, then: '逆関数は<b>ない</b>（$x$ が2つになる $y$ がある）', on: !inj(s) }, { when: `$c${op(s)} 1$`, then: '逆関数が<b>ある</b>', on: inj(s) }],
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
      a: '<p>$y(x-3)=ax+2$ から $(y-a)x=3y+2$ なので $f^{-1}(x)=\\dfrac{3x+2}{x-a}$。</p><p>$f(x)$ と一致するには、定義域 $x\\neq3$ と $x\\neq a$ が同じでなければならないので $a=3$。</p><p>このとき $f(x)=f^{-1}(x)=\\dfrac{3x+2}{x-3}$ となり、確かに一致する。よって $a=3$。</p>', show: { fn: 'F', p: 1, st: 6 } },
    { level: '発展', q: '$f(x)=\\sqrt{3x-2}$ とする。曲線 $y=f(x)$ と $y=f^{-1}(x)$ の共有点の座標を求め、2つの曲線で囲まれた部分の面積 $S$ を求めよ。', hint: '$f(x)$ は増加関数なので、共有点は $y=x$ の上にある。',
      a: '<p>$f(x)$ は増加関数なので、共有点は $y=x$ の上にある。$\\sqrt{3x-2}=x$ から $x^2-3x+2=0$、$x=1,\\ 2$（どちらも適する）。共有点は $(1,\\ 1),\\ (2,\\ 2)$。</p><p>逆関数は $f^{-1}(x)=\\dfrac{x^2+2}{3}\\ (x\\geqq0)$ で、$1\\leqq x\\leqq2$ では $f(x)\\geqq f^{-1}(x)$。</p><p>$S=\\displaystyle\\int_1^2\\left(\\sqrt{3x-2}-\\dfrac{x^2+2}{3}\\right)dx=\\left[\\dfrac29(3x-2)^{\\frac32}-\\dfrac{x^3}{9}-\\dfrac{2x}{3}\\right]_1^2$</p><p>$=\\dfrac{14}{9}-\\dfrac{13}{9}=\\dfrac19$</p>' }
  ],
  thumb: { fn: 'R', c: 1, k: 1, st: 4 }
});
})();
