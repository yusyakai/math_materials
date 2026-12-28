(() => {
const { C, num } = MA, M = MA.math['m2-region-max'], { V, N, R } = M;
const rm = t => `\\mathrm{${t}}`, circ = s => s.mode === 'circ', A = s => circ(s) ? s.b : s.a, K = s => circ(s) ? s.c : s.k, S = s => M.solve(s.mode, A(s));
const VW = s => circ(s) ? { x: [-7.6, 7.6], y: [-6.9, 6.9], equal: true } : { x: [-2.3, 7.7], y: [-1.5, 6.9], equal: true };
/** 直線を持って動かす点：枠の少し内側で、直線の左の端。k や a を動かしたとき、飛ばずに続けて動く */
const grip = (s, g) => { const a = A(s), k = K(s), f = g.fs, L = g.x0 + 1.9 * f / g.kx, U = g.x1 - 1.2 * f / g.kx, T = g.y1 - 2.2 * f / g.ky, B = g.y0 + 1.1 * f / g.ky, y = x => k - a * x;
  let lo = L, hi = U; if (Math.abs(a) > 1e-9) { const p = (k - T) / a, q = (k - B) / a; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); } else if (k > T || k < B) return null; return lo <= hi ? [lo, y(lo)] : null; };
/** 点 p から向き n（図の座標）へ離した所に文字を置く。w は文字の幅（字の大きさの何倍か） */
const mark = (g, p, n, t, w, gap, o = {}) => { const l = Math.hypot(...n), x = n[0] / l, y = n[1] / l, f = g.fs; g.text(...p, t, { fixed: true, anchor: 'm', dx: x * (gap * g.u + Math.abs(x) * w * f / 2 + Math.abs(y) * f * .42), dy: -y * (gap * g.u + Math.abs(x) * w * f / 2 + Math.abs(y) * f * .42), ...o }); };
const exact = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-7, eq = v => (exact(v) ? '=' : '\\fallingdotseq ') + num(v, 2);
const vn = i => `${rm(N[i])}(${V[i].join(',')})`;
const place = r => r.i.length > 1 ? `辺 $${rm(r.i.map(i => N[i]).join(''))}$ 上すべて` : `点 $${vn(r.i[0])}$`;
MA.define({
  id: 'm2-region-max', subject: '2', unit: '図形と方程式',
  title: '領域と最大・最小',
  lead: '直線 $ax+y=k$ を平行に動かして、領域から<b>離れる直前</b>の場所を見つけよう。',
  problem: s => circ(s) ? '$a$ は定数とする。点 $(x,y)$ が ${x^2+y^2\\leqq25}$ を満たしながら動くとき、$ax+y$ の最大値と最小値を求めよ。' : '点 $(x,y)$ が領域 ${x\\geqq0},$ ${y\\geqq0},$ ${x+2y\\leqq10},$ ${3x+2y\\leqq18}$ を動くとき、$ax+y$ の最大値と最小値を求めよ（$a$ は定数）。',
  vary: '$k$（直線 $ax+y=k$ の $y$ 切片）と、$a$（直線の傾きが $-a$）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '領域', init: 'poly', options: [['poly', '四角形'], ['circ', '円の内部']] },
    { key: 'k', label: '$k$', name: 'k', min: -7, max: 16, step: .1, init: 3, marks: [0, 5, 10, 15], when: s => s.mode === 'poly' },
    { key: 'a', label: '$a$', name: 'a', min: -1, max: 2.5, step: .1, init: 1, marks: [[0, '0'], [.5, '½'], [1.5, '3/2']], when: s => s.mode === 'poly' },
    { key: 'c', label: '$k$', name: 'k', min: -12, max: 12, step: .25, init: 2, marks: [-10, -5, 0, 5, 10], when: circ },
    { key: 'b', label: '$a$', name: 'a', min: -2, max: 2, step: .25, init: .75, marks: [[-.75, '−¾'], 0, [.75, '¾']], when: circ },
    { key: 'g', type: 'toggle', label: '最大・最小の直線と、$k$ の範囲のグラフを出す', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: VW, draw(g, s) {
      const a = A(s), k = K(s), r = S(s), c = M.chord(s.mode, a, k), L = t => [[0, t], [1, t - a]], v = VW(s), h = grip(s, g);
      const hit = h && h[1] > g.y1 - 3 * g.fs / g.ky && h[0] * g.kx > -4.2 * g.fs && h[0] * g.kx < 1.6 * g.fs; // 直線の式と重なる間だけ、軸の y を消す
      g.axes({ y: hit ? '' : 'y', origin: circ(s), xticks: false, yticks: false });
      if (circ(s)) g.circle([0, 0], R, { fill: C.gold, fop: .22, color: C.gold, w: 3 });
      else g.poly(V, { fill: C.gold, fop: .25, color: C.gold, w: 3 });
      if (s.g) { g.line(...L(r.max.v), { color: C.max, w: 2.2, dash: true }).line(...L(r.min.v), { color: C.min, w: 2.2, dash: true }); }
      g.line(...L(k), { color: C.main, w: 2.8 });
      if (c) g.seg(c[0], c[1], { color: C.main, w: 7.5 });
      if (circ(s) && M.dist(a, k) > .35) { const f = M.foot(a, k); g.seg([0, 0], f, { color: C.sub, w: 2.4 }); if (M.dist(a, k) > .9) { const e = (Math.abs(a) < 1 ? -1 : 1) * (a * k < 0 ? -1 : 1); g.angle(f, [0, 0], [f[0] + 1, f[1] - a], { right: true, color: C.sub, r: 13 }).side([0, 0], f, 'd', { at: k < 0 ? Math.min(.68, 2.7 / M.dist(a, k)) : .5, from: [f[0] / 2 + e, f[1] / 2 - e * a], color: C.sub, bold: true }); } }
      if (!circ(s)) V.forEach((p, i) => { const M1 = s.g && r.max.i.includes(i), m1 = s.g && r.min.i.includes(i); g.pt(...p, { color: M1 ? C.max : m1 ? C.min : C.ink, r: M1 || m1 ? 9 : 5, label: M1 || m1 ? '' : N[i], dir: ['sw', 'se', 'ne', 'ne'][i], keep: true });
        if (M1 || m1) g.text(...p, N[i] + (M1 ? ' 最大' : ' 最小'), { color: M1 ? C.max : C.min, bold: true, fixed: true, anchor: !i || (i === 3 && a < 0) ? 'r' : 'l', dx: (i === 1 && m1 ? 2 : !i || (i === 3 && a < 0) ? -9 : 11) * g.u, dy: (M1 ? -.85 : i ? 1.75 : .95) * g.fs }); });
      else if (s.g) { const P = r.max.p[0], Q = r.min.p[0]; g.pt(...P, { color: C.max, r: 9 }).pt(...Q, { color: C.min, r: 9 }); mark(g, P, P, '最大', 2, 13, { color: C.max, bold: true }); mark(g, Q, Q, '最小', 2, 13, { color: C.min, bold: true }); }
      if (circ(s)) g.pt(0, 0, { color: C.ink, r: 4 }).text(R, 0, '5', { dir: 'se', gap: 8 });
      const far =Math.abs(k) * g.ky > 1.3 * g.fs && !(s.g && !circ(s) && Math.abs(k - 5) * g.ky < 1.8 * g.fs);
      if (k > g.y0 && k < g.y1) { g.pt(0, k, { color: C.main, r: 5 }); if (far) g.text(0, k, 'k', { fixed: true, anchor: 'r', dx: -8 * g.u, dy: (a < 0 ? -.75 : .75) * g.fs, color: C.main, bold: true }); }
      if (h) { g.pt(...h, { color: C.accent, r: 7 }); mark(g, h, [a, 1], 'ax+y=k', 3.4, 10, { color: C.accent, bold: true }); }
      else g.text((v.x[0] + v.x[1]) / 2, v.y[0] + .5, '直線 ax+y=k は枠の外', { color: C.accent, fixed: true, anchor: 'm' });
    }, handles: (s, g) => { const h = grip(s, g); return h ? [{ x: h[0], y: h[1], name: '直線', move: (x, y, s) => ({ [circ(s) ? 'c' : 'k']: A(s) * x + y }) }] : []; } },
    { ratio: .62, when: s => s.g, title: '領域と共有点をもつ $k$ の範囲（横軸 $a$、縦軸 $k$）',
      view: s => circ(s) ? { x: [-2.3, 2.4], y: [-13.5, 13.5] } : { x: [-1.25, 2.75], y: [-7.6, 17] }, draw(g, s) {
      const [l, h] = circ(s) ? [-2, 2] : [-1, 2.5], f = q => a => M.solve(s.mode, a)[q].v, a = A(s), k = K(s), r = S(s), i = k <= r.max.v + 1e-9 && k >= r.min.v - 1e-9;
      g.axes({ x: 'a', y: 'k', origin: false, xticks: circ(s) ? false : [[.5, '\\frac{1}{2}'], [1.5, '\\frac{3}{2}']], yticks: false });
      g.area(f('max'), f('min'), l, h, { fill: C.gold, fop: .2 });
      if (!circ(s)) [.5, 1.5].forEach(x => g.seg([x, 0], [x, f('max')(x)], { color: C.gray, w: 1.6, dash: true }));
      g.fn(f('max'), { from: l, to: h, color: C.max, w: 4, n: 350 }).fn(f('min'), { from: l, to: h, color: C.min, w: 4, n: 350 });
      g.seg([a, r.min.v], [a, r.max.v], { color: C.gold, w: 6 });
      g.pt(a, r.max.v, { color: C.max, r: 7, label: '最大', bold: true, dir: 'n', keep: true }).pt(a, r.min.v, { color: C.min, r: 7, label: '最小', bold: true, dir: 's', keep: true });
      g.pt(a, k, { color: C.accent, r: 7, open: !i });
    } }
  ],
  table: (s, on) => { if (circ(s)) return null; const r = S(s), c = i => ({ calc: 'v' + i, label: `$${rm(N[i])}\\!:\\,a{\\times}${V[i][0]}{+}${V[i][1]}$`, value: `$${num(M.val(s.a, V[i]))}$` });
    return { title: '頂点での $ax+y$ の値', rows: [[c(0), c(1)], [c(3), c(2)]], note: [0, 1, 2, 3].every(i => on('v' + i)) ? `最大 $${num(r.max.v)}$（${place(r.max)}）、最小 $${num(r.min.v)}$（${place(r.min)}）` : '' }; },
  readout: s => {
    const r = S(s); if (!circ(s)) return [];
    const v = `5\\sqrt{a^2+1}${eq(r.max.v)}`, [x, y] = r.max.p[0], t = [x, y].every(exact) ? '=' : '\\fallingdotseq ';
    return [['最大値', `$${v}$`, C.max], ['最小値', `$-${v.replace(/([=q] ?)(?=[\d.]+$)/, '$1-')}$`, C.min], ['最大をとる点', `$(x,y)${t}(${num(x)},\\ ${num(y)})$`, C.max]];
  },
  cases: s => {
    if (circ(s)) { const d = M.dist(A(s), K(s)), z = Math.abs(d - R) < 1e-9 ? 1 : d < R ? 0 : 2; return { groups: [{ title: '中心と直線の距離 $d$', items: [["d<5", "2点で交わる"], ["d=5", "接する"], ["d>5", "共有点がない"]].map(([w, t], i) => ({ when: `$${w}$`, then: t, on: i === z })) }] }; }
    const z = [s.a < -1e-9 ? 0 : 1, 4, 2, 4, 3][M.zone(s.a)], v = (t, i) => `$${t}$（$${rm(N[i])}$）`;
    const T = [['a<0', v('5', 3), v('6a', 1)], ['0\\leqq a<\\frac12', v('5', 3), v('0', 0)], ['\\frac12<a<\\frac32', v('4a+3', 2), v('0', 0)], ['a>\\frac32', v('6a', 1), v('0', 0)], ['a=\\frac12,\\ \\frac32', '辺の上すべて', v('0', 0)]];
    return { groups: [{ title: '$a$ の値による場合分け', items: T.map(([w, p, q], i) => ({ when: `$${w}$`, then: `最大 ${p}、最小 ${q}`, on: i === z })) }] };
  },
  thumb: { mode: 'poly', a: 1, k: 7, g: true },
  points: [
    '領域に $ax+y=k$ となる点がある ⇔ 直線 $ax+y=k$ と領域が<b>共有点をもつ</b>。',
    '共有点をもつ $k$ の範囲の<b>両端</b>が、最大値と最小値。',
    '多角形の領域では<b>頂点</b>で最大・最小。境目は、直線が辺と平行になるとき。',
    '円の内部では、直線が円に<b>接する</b>とき（中心との距離 $=$ 半径）。'
  ],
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
