(() => {
const { C, num } = MA, M = MA.math['m2-region-max'], { V, N, R } = M;
const rm = t => `\\mathrm{${t}}`, circ = s => s.mode === 'circ', A = s => circ(s) ? s.b : s.a, K = s => circ(s) ? s.c : s.k, S = s => M.solve(s.mode, A(s));
const lhs = a => Math.abs(a) < 1e-9 ? 'y' : `${a === 1 ? '' : a === -1 ? '-' : num(a)}x+y`;
const VW = s => circ(s) ? { x: [-7.6, 7.6], y: [-6.5, 6.5], equal: true } : { x: [-2.3, 7.7], y: [-1.5, 6.9], equal: true };
/** 直線を持って動かす点：y切片（頂点 O・C に重なるときは使わない） → 枠の上・下・右・左の近く の順に、枠の中にあるものを使う */
const grip = s => { const a = A(s), k = K(s), v = VW(s), ok = p => p.every(Number.isFinite) && p[0] > v.x[0] + .4 && p[0] < v.x[1] - .4 && p[1] > v.y[0] + .4 && p[1] < v.y[1] - .4; return [...(!circ(s) && V.some(q => !q[0] && Math.abs(q[1] - k) < .3) ? [] : [[0, k]]), ...[v.y[1] - .7, v.y[0] + .6].map(y => [(k - y) / a, y]), ...[v.x[1] - 1.2, v.x[0] + 1.2].map(x => [x, k - a * x])].find(ok); };
/** 目盛りで表しきれない値には「約」をつける */
const ab = v => `${Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '' : '約 '}$${num(v, 2)}$`;
const vn = i => `${rm(N[i])}(${V[i].join(',')})`;
const place = (s, r) => circ(s) ? `接点 $(${r.p[0].map(v => num(v)).join(',\\ ')})$` : r.i.length > 1 ? `辺 $${rm(r.i.map(i => N[i]).join(''))}$ 上のすべての点` : `$${vn(r.i[0])}$`;
MA.define({
  id: 'm2-region-max', subject: '2', unit: '図形と方程式',
  title: '領域と最大・最小',
  lead: '直線 $ax+y=k$ を平行に動かして、領域から<b>離れる直前</b>の場所を見つけよう。',
  params: [
    { key: 'mode', type: 'choice', label: '領域', init: 'poly', options: [['poly', '四角形'], ['circ', '円の内部']] },
    { key: 'k', label: '$k$', name: 'k', min: -7, max: 16, step: .1, init: 3, marks: [0, 5, 10, 15], when: s => s.mode === 'poly' },
    { key: 'a', label: '$a$', name: 'a', min: -1, max: 2.5, step: .1, init: 1, marks: [[0, '0'], [.5, '½'], [1.5, '3/2']], when: s => s.mode === 'poly' },
    { key: 'c', label: '$k$', name: 'k', min: -12, max: 12, step: .25, init: 2, marks: [-10, -5, 0, 5, 10], when: circ },
    { key: 'b', label: '$a$', name: 'a', min: -2, max: 2, step: .25, init: .75, marks: [[-.75, '−¾'], 0, [.75, '¾']], when: circ },
    { key: 'g', type: 'toggle', label: '最大・最小と、$k$ の範囲のグラフを出す', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: VW, draw(g, s) {
      const a = A(s), k = K(s), r = S(s), c = M.chord(s.mode, a, k), L = t => [[0, t], [1, t - a]], v = VW(s);
      g.grid({ step: [1, 1] }).axes({ origin: circ(s), xticks: circ(s) ? [[-5, '-5'], [5, '5']] : [[4, '4'], [6, '6']], yticks: circ(s) ? [[-5, '-5'], [5, '5']] : [[3, '3'], [5, '5']] });
      if (circ(s)) g.circle([0, 0], R, { fill: C.gold, fop: .22, color: C.gold, w: 3 });
      else g.poly(V, { fill: C.gold, fop: .25, color: C.gold, w: 3 });
      if (s.g) { g.line(...L(r.max.v), { color: C.max, w: 2.2, dash: true }).line(...L(r.min.v), { color: C.min, w: 2.2, dash: true }); }
      g.line(...L(k), { color: C.main, w: 2.8 });
      if (c) g.seg(c[0], c[1], { color: C.main, w: 7.5 });
      if (circ(s) && M.dist(a, k) > .35) { const f = M.foot(a, k); g.seg([0, 0], f, { color: C.sub, w: 2.4 }); if (M.dist(a, k) > .9) { g.angle(f, [0, 0], [f[0] + 1, f[1] - a], { right: true, color: C.sub, r: 13 }).text(f[0] / 2, f[1] / 2, 'd', { color: C.sub, bold: true }); } }
      if (!circ(s)) V.forEach((p, i) => { const M1 = s.g && r.max.i.includes(i), m1 = s.g && r.min.i.includes(i); g.pt(...p, { color: M1 ? C.max : m1 ? C.min : C.ink, r: M1 || m1 ? 9 : 5, label: M1 || m1 ? '' : N[i], dir: ['sw', 'se', 'ne', 'ne'][i] });
        if (M1 || m1) g.text(...p, N[i] + (M1 ? ' 最大' : ' 最小'), { color: M1 ? C.max : C.min, bold: true, fixed: true, anchor: !i || (i === 3 && a < 0) ? 'r' : 'l', dx: (i === 1 && m1 ? 2 : !i || (i === 3 && a < 0) ? -9 : 11) * g.u, dy: (M1 ? -.85 : i ? 1.75 : .95) * g.fs }); });
      else if (s.g) { g.pt(...r.max.p[0], { color: C.max, r: 9, label: '最大', bold: true }).pt(...r.min.p[0], { color: C.min, r: 9, label: '最小', bold: true }); }
      if (circ(s)) g.pt(0, 0, { color: C.ink, r: 4 });
      const h = grip(s); if (h) g.pt(...h, { color: C.accent, r: 7, label: `k=${num(k)}`, bold: true, dir: a < 0 ? 'se' : 'ne' });
      else g.text((v.x[0] + v.x[1]) / 2, v.y[0] + .5, `k=${num(k)} の直線は枠の外`, { color: C.accent, fixed: true, anchor: 'm' });
    }, handles: s => { const h = grip(s); return h ? [{ x: h[0], y: h[1], name: '直線', move: (x, y, s) => ({ [circ(s) ? 'c' : 'k']: A(s) * x + y }) }] : []; } },
    { ratio: .62, when: s => s.g, title: '領域と共有点をもつ $k$ の範囲（横軸 $a$、縦軸 $k$）',
      view: s => circ(s) ? { x: [-2.3, 2.4], y: [-13.5, 13.5] } : { x: [-1.25, 2.75], y: [-7.6, 17] }, draw(g, s) {
      const [l, h] = circ(s) ? [-2, 2] : [-1, 2.5], f = q => a => M.solve(s.mode, a)[q].v, a = A(s), k = K(s), r = S(s), i = k <= r.max.v + 1e-9 && k >= r.min.v - 1e-9;
      g.grid({ step: [.5, 5] }).axes({ x: 'a', y: 'k', xticks: circ(s) ? [[-1, '-1'], [1, '1'], [2, '2']] : [[-1, '-1'], [.5, '\\frac{1}{2}'], [1.5, '\\frac{3}{2}']], yticks: [[-5, '-5'], [5, '5'], [10, '10']].concat(circ(s) ? [[-10, '-10']] : [[15, '15']]) });
      g.area(f('max'), f('min'), l, h, { fill: C.gold, fop: .2 });
      if (!circ(s)) [.5, 1.5].forEach(x => g.seg([x, 0], [x, f('max')(x)], { color: C.gray, w: 1.6, dash: true }));
      g.fn(f('max'), { from: l, to: h, color: C.max, w: 4, n: 350 }).fn(f('min'), { from: l, to: h, color: C.min, w: 4, n: 350 });
      g.seg([a, r.min.v], [a, r.max.v], { color: C.gold, w: 6 });
      g.pt(a, r.max.v, { color: C.max, r: 7, label: `最大 ${num(r.max.v)}`, bold: true, dir: 'n' }).pt(a, r.min.v, { color: C.min, r: 7, label: `最小 ${num(r.min.v)}`, bold: true, dir: 's' });
      g.pt(a, k, { color: C.accent, r: 7, open: !i });
    } }
  ],
  formula: s => `領域 ${circ(s) ? '$x^2+y^2\\leqq 25$' : '$x\\geqq 0,\\ y\\geqq 0,$<br>$x+2y\\leqq 10,\\ 3x+2y\\leqq 18$'}`,
  readout: s => {
    const r = S(s), k = K(s), c = M.chord(s.mode, A(s), k), one = c && Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1]) < 1e-6, ed = c && (Math.abs(k - r.max.v) < 1e-9 || Math.abs(k - r.min.v) < 1e-9);
    const o = [[`直線 $${lhs(A(s))}=${num(k)}$`, !c ? '共有点なし' : one ? '1点だけを共有' : ed ? '辺と重なっている' : '共有点あり（太線）', C.main]];
    if (circ(s)) o.push(['原点と直線の距離 $d$', `${ab(M.dist(A(s), k))}（半径は $5$）`, C.sub]); else if (!s.g) o.push(['直線の傾き $-a$', `$${num(-A(s))}$`, C.main]);
    if (s.g) o.push(['最大値', `${ab(r.max.v)}：${place(s, r.max)}`, C.max], ['最小値', `${ab(r.min.v)}：${place(s, r.min)}`, C.min]);
    return o;
  },
  cases: s => {
    if (circ(s)) { const d = M.dist(A(s), K(s)), z = Math.abs(d - R) < 1e-9 ? 1 : d < R ? 0 : 2; return { groups: [{ title: "直線と円の位置関係", items: [["d<5", "2点で交わる"], ["d=5", "接する"], ["d>5", "共有点がない"]].map(([w, t], i) => ({ when: `$${w}$`, then: t, on: i === z })) }] }; }
    const z = M.zone(s.a), W = ['a<\\frac12', 'a=\\frac12', '\\frac12<a<\\frac32', 'a=\\frac32', 'a>\\frac32'];
    const T = s.g ? [`$${vn(3)}$ で最大値 $5$`, `辺 $${rm('BC')}$ 上で最大値 $5$`, `$${vn(2)}$ で最大値 $4a+3$`, `辺 $${rm('AB')}$ 上で最大値 $9$`, `$${vn(1)}$ で最大値 $6a$`]
      : ['傾き $-a>-\\frac12$', `辺 $${rm('BC')}$ と平行`, '$-\\frac32<-a<-\\frac12$', `辺 $${rm('AB')}$ と平行`, '傾き $-a<-\\frac32$'];
    return { groups: [{ title: s.g ? '最大をとる場所' : '直線の傾きと辺の傾き', items: W.map((w, i) => ({ when: `$${w}$`, then: T[i], on: i === z })) }] };
  },
  questions: [
    { q: '$a=1$ のまま $k$ を大きくしていく。直線が領域から離れる直前、最後まで直線の上に残る点はどこだろう。動かす前に指でさそう。', set: { mode: 'poly', a: 1, k: 3, g: false },
      a: `$${vn(2)}$。$k=7$ のとき直線はこの1点だけを通り、$k$ が $7$ を少しでも超えると共有点がなくなる。領域の点 $(x,y)$ で $x+y=k$ となるものがあるのは $0\\leqq k\\leqq 7$ のときだから、$x+y$ の最大値は $7$、最小値は $0$。`, show: { mode: 'poly', a: 1, k: 7, g: true } },
    { q: '最後まで残る点は、$a$ を大きくしても同じ点のままだろうか。別の点に移るとしたら、その瞬間、直線と四角形はどんな関係になっているだろう。「結果をかくす」を押してから予想しよう。', set: { mode: 'poly', a: 1, k: 7, g: false },
      a: `$a=\\frac32$ を境に $${rm('B')}$ から $${rm('A')}$ へ移る。その瞬間、直線の傾き $-\\frac32$ は辺 $${rm('AB')}$ の傾きと等しく、直線は辺とぴったり重なる。このときだけ、辺の上の<b>すべての点</b>で最大になる。反対に $a$ を小さくすると、辺 $${rm('BC')}$ と平行になる $a=\\frac12$ で $${rm('C')}$ に移る。`, show: { mode: 'poly', a: 1.5, k: 9, g: true } },
    { q: '$a$ が正の間、最小になる点はずっと変わらない。$a$ を負にすると、最小になる点はどうなるだろう。直線の傾きから考えよう。', set: { mode: 'poly', a: .3, k: 0, g: false },
      a: `$a<0$ では直線は右上がりになる。$k$ を小さくすると直線は下へ動き、最後に残るのは原点ではなく右下の $${vn(1)}$。最小値は $6a$。境目の $a=0$ では直線が $x$ 軸に平行で、辺 $${rm('OA')}$ 上のすべての点で最小値 $0$ をとる。`, show: { mode: 'poly', a: -.5, k: -3, g: true } },
    { q: '領域を「円の内部」に変える。円には頂点がない。直線が離れる直前、直線と円はどんな位置関係になるだろう。最後に残る点を、計算の前に図で見つけるにはどうすればよいだろう。', set: { mode: 'circ', b: .75, c: 2, g: false },
      a: '直線が円に<b>接する</b>とき。接点と原点を結ぶ半径は直線に垂直だから、原点から直線に下ろした垂線を延ばして円とぶつかる点が、最後に残る点になる。原点から直線までの距離は半径 $5$ に等しい。$a=\\frac34$ なら $k=\\frac{25}{4}$ で点 $(3,4)$ が最大。$a$ を動かすと、四角形のように頂点から頂点へとび移らず、接点が円周上をなめらかに動く。', show: { mode: 'circ', b: .75, c: 6.25, g: true } }
  ],
  thumb: { mode: 'poly', a: 1, k: 7, g: true },
  explain: `<h3>「$ax+y$ の最大」を「直線の位置」に言いかえる</h3><p>$ax+y=k$ とおくと、傾き $-a$、$y$ 切片 $k$ の直線になる。「領域の中に $ax+y=k$ となる点がある」ことは「直線と領域が<b>共有点をもつ</b>」ことと同じ。だから、共有点をもつ $k$ の範囲を求めれば、その両端が最大値と最小値になる。</p>
<h3>多角形なら頂点、境目は辺と平行なとき</h3><p>角のある領域では、離れる直前に残るのは頂点か辺。どの頂点かは、直線の傾きと辺の傾きを比べて決める。上の四角形では、辺 $${rm('BC')}$ の傾きが $-\\frac12$、辺 $${rm('AB')}$ の傾きが $-\\frac32$。</p>
<table><tr><th>$a$</th><th>最大値</th><th>最大をとる点</th></tr><tr><td>$a<\\frac12$</td><td>$5$</td><td>$${vn(3)}$</td></tr><tr><td>$a=\\frac12$</td><td>$5$</td><td>辺 $${rm('BC')}$ 上の点すべて</td></tr><tr><td>$\\frac12<a<\\frac32$</td><td>$4a+3$</td><td>$${vn(2)}$</td></tr><tr><td>$a=\\frac32$</td><td>$9$</td><td>辺 $${rm('AB')}$ 上の点すべて</td></tr><tr><td>$a>\\frac32$</td><td>$6a$</td><td>$${vn(1)}$</td></tr></table>
<h3>円の内部なら接するとき</h3><p>原点と直線 $ax+y-k=0$ の距離が半径以下であればよいから、$\\dfrac{|k|}{\\sqrt{a^2+1}}\\leqq 5$。よって $-5\\sqrt{a^2+1}\\leqq k\\leqq 5\\sqrt{a^2+1}$。</p>
<h3>つまずきやすい所</h3><ul><li>$k$ は直線の $y$ 切片で、領域の中の点の $y$ 座標ではない。最大の直線の切片は、領域の外にあることが多い。</li><li>「いつも、出っ張った角で最大」と決めつけない。傾きが辺より急か、ゆるやかかを確かめる。</li><li>最大値だけでなく、そのときの $x,\\ y$ の値も答える。</li></ul>`,
  exercises: [
    { level: '基本', q: '連立不等式 $x\\geqq0,\\ y\\geqq0,\\ x+3y\\leqq15,\\ 2x+y\\leqq10$ の表す領域を $D$ とする。点 $(x,y)$ が $D$ を動くとき、$x+y$ の最大値と最小値を求めよ。', hint: '4つの頂点を求め、傾き $-1$ の直線を動かす。',
      a: '頂点は $(0,0),\\ (5,0),\\ (3,4),\\ (0,5)$。$x+y=k$ の傾き $-1$ は、辺の傾き $-2$ と $-\\frac13$ の間にあるので、最後に残るのは $(3,4)$。<br>$x=3,\\ y=4$ で最大値 $7$、$x=y=0$ で最小値 $0$。' },
    { level: '基本', q: '練習1の領域 $D$ で、(1) $3x+y$、(2) $x-y$ の最大値と最小値をそれぞれ求めよ。', hint: '(2) は $x-y=k$ とおくと $y$ 切片が $-k$。直線が上にあるほど $k$ は小さい。',
      a: '(1) 傾き $-3$ は辺の傾き $-2$ より急なので、$(5,0)$ で最大値 $15$。$(0,0)$ で最小値 $0$。<br>(2) 傾き $1$ の直線。いちばん下の $(5,0)$ で最大値 $5$、いちばん上の $(0,5)$ で最小値 $-5$。' },
    { level: '標準', q: '$a>0$ とする。練習1の領域 $D$ で、$ax+y$ の最大値を $a$ の値で場合分けして求めよ。', hint: '境目は、直線の傾き $-a$ が辺の傾き $-\\frac13,\\ -2$ と等しくなるとき。',
      a: '$0<a<\\frac13$ のとき $5$（点 $(0,5)$）<br>$a=\\frac13$ のとき $5$（$(0,5)$ と $(3,4)$ を結ぶ辺の上すべて）<br>$\\frac13<a<2$ のとき $3a+4$（点 $(3,4)$）<br>$a=2$ のとき $10$（$(3,4)$ と $(5,0)$ を結ぶ辺の上すべて）<br>$a>2$ のとき $5a$（点 $(5,0)$）' },
    { level: '標準', q: '点 $(x,y)$ が $x^2+y^2\\leqq10$ を満たしながら動くとき、$3x+y$ の最大値と最小値を求めよ。', hint: '原点と直線 $3x+y-k=0$ の距離が $\\sqrt{10}$ 以下。接点は、原点を通り直線に垂直な $y=\\frac13x$ の上にある。',
      a: '$\\dfrac{|k|}{\\sqrt{10}}\\leqq\\sqrt{10}$ から $-10\\leqq k\\leqq10$。<br>$y=\\frac13x$ と円の交点は $(3,1)$ と $(-3,-1)$。<br>$x=3,\\ y=1$ で最大値 $10$、$x=-3,\\ y=-1$ で最小値 $-10$。' },
    { level: '発展', q: '点 $(x,y)$ が $x\\leqq4,\\ y\\leqq5,\\ 2x+y\\geqq5$ の表す領域を動くとき、$x^2+y^2$ の最大値と最小値を求めよ。', hint: '$x^2+y^2=r^2$ とおくと、原点を中心とする円。円を大きくしていき、初めて領域に触れる所と、最後に離れる所を見る。',
      a: '領域は $(0,5),\\ (4,5),\\ (4,-3)$ を頂点とする三角形。<br>最小：円が直線 $2x+y=5$ に接するとき。原点からの垂線 $y=\\frac12x$ との交点は $(2,1)$ で、三角形の辺の上にある。最小値 $2^2+1^2=5$。<br>最大：原点から最も遠い頂点を通るとき。$(0,5)$ は $25$、$(4,5)$ は $41$、$(4,-3)$ は $25$ なので、$x=4,\\ y=5$ で最大値 $41$。' }
  ]
});
})();
