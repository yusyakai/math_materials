(() => {
const { C, num, prog } = MA, M = MA.math['m2-region-max'], { V, N, R } = M;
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
const LAST = 5, VT = t => `$${rm(t)}$`;
const STEPS = s => {
  const a = A(s), z = M.zone(a), top = circ(s) ? '' : S(s).max.i.map(i => N[i]).join('');
  return ['領域の点のうち、$ax+y$ の値がいちばん大きい点と、いちばん小さい点はどこか。',
    '$ax+y=k$ となる点は、直線 $y=-ax+k$ の上に並ぶ。傾きは $-a$、$y$ 切片が $k$。太い部分が領域の中の点。',
    '$k$ を大きくすると、直線は傾きを変えずに上へ動く。領域にふれている間は、その値になる点がある。',
    circ(s) ? '最後にふれるのは、円に接するとき。これより上げると、領域の点が1つもない。だから接点で最大。' : `最後にふれるのは${top.length > 1 ? '辺' : '点'} ${VT(top)}。これより上げると、領域の点が1つもない。だからここで最大。`,
    '反対に $k$ を小さくすると、直線は下へ動く。最後にふれる所で最小。',
    circ(s) ? '接するとき、中心と直線の距離 $d$ が半径 $5$ に等しい。$\\dfrac{|k|}{\\sqrt{a^2+1}}=5$ から $k=\\pm5\\sqrt{a^2+1}$'
      : z === 1 || z === 3 ? `直線が辺 ${VT(top)} と平行。辺の上すべてで最大になる。最大の場所が入れかわる境目。`
        : z === 0 ? `直線の傾き $-a$ が辺 ${VT('BC')} の傾き $-\\frac12$ より大きいので、最後に ${VT('C')} が残る。境目は平行なとき。`
          : z === 4 ? `直線の傾き $-a$ が辺 ${VT('AB')} の傾き $-\\frac32$ より小さいので、最後に ${VT('A')} が残る。境目は平行なとき。`
            : `直線の傾き $-a$ が $-\\frac32$ と $-\\frac12$ の間なので、最後に ${VT('B')} が残る。境目は辺と平行なとき。`];
};
MA.define({
  id: 'm2-region-max', subject: '2', unit: '図形と方程式',
  title: '領域と最大・最小',
  lead: '直線 $ax+y=k$ を平行に動かして、領域から<b>離れる直前</b>の場所を見つけよう。',
  problem: s => circ(s) ? '$a$ は定数とする。点 $(x,y)$ が ${x^2+y^2\\leqq25}$ を満たしながら動くとき、$ax+y$ の最大値と最小値を求めよ。' : '点 $(x,y)$ が領域 ${x\\geqq0},$ ${y\\geqq0},$ ${x+2y\\leqq10},$ ${3x+2y\\leqq18}$ を動くとき、$ax+y$ の最大値と最小値を求めよ（$a$ は定数）。',
  vary: '$k$（直線 $ax+y=k$ の $y$ 切片）と、$a$（直線の傾きが $-a$）',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1900, steps: STEPS },
    { key: 'mode', type: 'choice', pick: true, label: '領域', init: 'poly', options: [['poly', '四角形'], ['circ', '円の内部']] },
    { key: 'k', label: '$k$', name: 'k', min: -7, max: 16, step: .1, init: 3, marks: [0, 5, 10, 15], when: s => !circ(s) && s.st > 0 },
    { key: 'a', label: '$a$', name: 'a', min: -1, max: 2.5, step: .1, init: 1, marks: [[0, '0'], [.5, '½'], [1.5, '3/2']], when: s => s.mode === 'poly' },
    { key: 'c', label: '$k$', name: 'k', min: -12, max: 12, step: .25, init: 2, marks: [-10, -5, 0, 5, 10], when: s => circ(s) && s.st > 0 },
    { key: 'b', label: '$a$', name: 'a', min: -2, max: 2, step: .25, init: .75, marks: [[-.75, '−¾'], 0, [.75, '¾']], when: circ }
  ],
  plots: [
    { ratio: .84, view: VW, draw(g, s) {
      const st = s.st, n = Math.ceil(st - 1e-6), P = (i, f0, f1) => prog(st, i, f0, f1), a = A(s), k = K(s), r = S(s), c = M.chord(s.mode, a, k), L = t => [[0, t], [1, t - a]], h = n ? grip(s, g) : null, big = n > 2, small = n > 4 || (n === 4 && P(4) > .97);
      const cmp = n > 4 && !circ(s); // 辺と直線の傾きをくらべる段階。ほかの線はひかえめにする
      const hit = h && h[1] > g.y1 - 3 * g.fs / g.ky && h[0] * g.kx > -4.2 * g.fs && h[0] * g.kx < 1.6 * g.fs; // 直線の式と重なる間だけ、軸の y を消す
      g.axes({ y: hit ? '' : 'y', origin: circ(s), xticks: false, yticks: false });
      if (circ(s)) g.circle([0, 0], R, { fill: C.gold, fop: .22, color: C.gold, w: 3 });
      else g.poly(V, { fill: C.gold, fop: .25, color: C.gold, w: 3 });
      /** 平行に動かす直線。領域の中の部分を太くする */
      const line = (v, col, o = {}) => { const q = M.chord(s.mode, a, v); g.line(...L(v), { color: col, w: 2.2, ...o }); if (q) g.seg(q[0], q[1], { color: col, w: 5.5, ...(o.op ? { op: o.op } : {}) }); };
      const trail = (kind, i, col) => { const u = P(i); for (let q = 0; q < 1; q += .25) if (q < u) line(M.run(s.mode, a, k, kind, q), col, { op: .4, w: 1.6 }); if (u < 1) line(M.run(s.mode, a, k, kind, u), col); };
      if (n === 2) { trail('up', 2, C.max); if (P(2) === 1) line(r.max.v, C.max); }
      if (big) { g.line(...L(r.max.v), { color: C.max, w: cmp ? 3.4 : 2.6, dash: n === 4 }); if (r.max.p.length > 1) g.seg(...r.max.p, { color: C.max, w: 6.5 }); }
      if (n === 3 && st > 2) g.line(...L(M.run(s.mode, a, k, 'over', P(3))), { color: C.gray, w: 2.2, dash: true });
      if (n === 4) trail('down', 4, C.min);
      if (small) { if (!cmp) g.line(...L(r.min.v), { color: C.min, w: 2.6, dash: true }); if (r.min.p.length > 1) g.seg(...r.min.p, { color: C.min, w: 6.5 }); }
      // 辺の傾きと直線の傾きをくらべる
      if (cmp) { const op = P(5); [['BC', V[2], V[3]], ['AB', V[1], V[2]]].forEach(([t, p, q]) => { g.line(p, q, { color: C.sub, w: 2, dash: true, op }).seg(p, q, { color: C.sub, w: 5, op }); if (op > .6) g.side(p, q, `傾き ${t === 'BC' ? '-\\frac{1}{2}' : '-\\frac{3}{2}'}`, { from: [9, 9], at: t === 'BC' ? .45 : .5, color: C.sub, bold: true, gap: 6 * g.u, size: .95 }); }); }
      if (n) { const u = P(1), m = c ? [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2] : [0, k];
        if (u < 1 && c) { g.seg(c[0], c[1], { color: C.main, w: 7.5 }); const D = 14 * u; g.seg([m[0] - D, m[1] + a * D], [m[0] + D, m[1] - a * D], { color: C.main, w: 2.8 }); }
        else { g.line(...L(k), { color: C.main, w: cmp ? 1.8 : 2.8 }); if (c) g.seg(c[0], c[1], { color: C.main, w: cmp ? 4 : 7.5 }); }
        if (n === 1 && c) [.1, .5, .9].forEach(q => g.pt(c[0][0] + (c[1][0] - c[0][0]) * q, c[0][1] + (c[1][1] - c[0][1]) * q, { color: C.main, r: 6.5 })); }
      // 円：接するときは、中心からの垂線の長さが半径。最後の段階では今の k での距離 d
      const perp = (v, t) => { const f = M.foot(a, v), D = M.dist(a, v); g.seg([0, 0], f, { color: C.sub, w: 2.8 }); if (D > .9) { const e = (Math.abs(a) < 1 ? -1 : 1) * (a * v < 0 ? -1 : 1); g.angle(f, [0, 0], [f[0] + 1, f[1] - a], { right: true, color: C.sub, r: 13 }).side([0, 0], f, t, { at: v < 0 ? Math.min(.68, 2.7 / D) : .5, from: [f[0] / 2 + e, f[1] / 2 - e * a], color: C.sub, bold: true }); } };
      if (circ(s)) { if (n === 3 && P(3) > .5) perp(r.max.v, '5'); if (n === 4 && small) perp(r.min.v, '5'); if (n > 4 && M.dist(a, k) > .35) perp(k, 'd'); }
      if (!circ(s)) V.forEach((p, i) => { const M1 = big && r.max.i.includes(i), m1 = small && r.min.i.includes(i); g.pt(...p, { color: M1 ? C.max : m1 ? C.min : C.ink, r: M1 || m1 ? 9 : 5, label: M1 || m1 ? '' : N[i], dir: ['sw', 'se', 'ne', 'ne'][i], keep: true });
        if (M1 || m1) g.text(...p, N[i] + (M1 ? ' 最大' : ' 最小'), { color: M1 ? C.max : C.min, bold: true, fixed: true, anchor: !i || (i === 3 && a < 0) ? 'r' : 'l', dx: (i === 1 && m1 ? 2 : !i || (i === 3 && a < 0) ? -9 : 11) * g.u, dy: (M1 ? -.85 : i ? 1.75 : .95) * g.fs }); });
      else { const p = r.max.p[0], q = r.min.p[0]; if (big) { g.pt(...p, { color: C.max, r: 9 }); mark(g, p, p, '最大', 2, 13, { color: C.max, bold: true }); } if (small) { g.pt(...q, { color: C.min, r: 9 }); mark(g, q, q, '最小', 2, 13, { color: C.min, bold: true }); } }
      if (circ(s)) g.pt(0, 0, { color: C.ink, r: 4 }).text(R, 0, '5', { dir: 'se', gap: 8 });
      if (!n) return;
      const far = Math.abs(k) * g.ky > 1.3 * g.fs && !(big && !circ(s) && Math.abs(k - 5) * g.ky < 1.8 * g.fs);
      if (k > g.y0 && k < g.y1) { g.pt(0, k, { color: C.main, r: 5 }); if (far) g.text(0, k, 'k', { fixed: true, anchor: 'r', dx: -8 * g.u, dy: (a < 0 ? -.75 : .75) * g.fs, color: C.main, bold: true }); }
      if (h) { if (P(1) === 1) { g.pt(...h, { color: C.accent, r: 7 }); mark(g, h, [a, 1], 'ax+y=k', 3.4, 10, { color: C.accent, bold: true }); } }
      else { const v = VW(s); g.text((v.x[0] + v.x[1]) / 2, v.y[0] + .5, '直線 ax+y=k は枠の外', { color: C.accent, fixed: true, anchor: 'm' }); }
    }, handles: (s, g) => { const h = s.st < 1 ? null : grip(s, g); return h ? [{ x: h[0], y: h[1], name: '直線', move: (x, y, s) => ({ [circ(s) ? 'c' : 'k']: A(s) * x + y }) }] : []; } }
  ],
  table: (s, on) => { if (circ(s) || s.st < 4) return null; const r = S(s), c = i => ({ calc: 'v' + i, label: `$${rm(N[i])}\\!:\\,a{\\times}${V[i][0]}{+}${V[i][1]}$`, value: `$${num(M.val(s.a, V[i]))}$` });
    return { title: '頂点での $ax+y$ の値', rows: [[c(0), c(1)], [c(3), c(2)]], note: [0, 1, 2, 3].every(i => on('v' + i)) ? `最大 $${num(r.max.v)}$（${place(r.max)}）、最小 $${num(r.min.v)}$（${place(r.min)}）` : '' }; },
  readout: s => {
    const r = S(s); if (!circ(s) || s.st < LAST) return [];
    const v = `5\\sqrt{a^2+1}${eq(r.max.v)}`, [x, y] = r.max.p[0], t = [x, y].every(exact) ? '=' : '\\fallingdotseq ';
    return [['最大値', `$${v}$`, C.max], ['最小値', `$-${v.replace(/([=q] ?)(?=[\d.]+$)/, '$1-')}$`, C.min], ['最大をとる点', `$(x,y)${t}(${num(x)},\\ ${num(y)})$`, C.max]];
  },
  cases: s => {
    if (s.st < LAST) return { groups: [] };
    if (circ(s)) { const d = M.dist(A(s), K(s)), z = Math.abs(d - R) < 1e-9 ? 1 : d < R ? 0 : 2; return { groups: [{ title: 'いまの $k$ での、中心と直線の距離 $d$', items: [["d<5", "2点で交わる"], ["d=5", "接する"], ["d>5", "共有点がない"]].map(([w, t], i) => ({ when: `$${w}$`, then: t, on: i === z })) }] }; }
    const z = [s.a < -1e-9 ? 0 : 1, 4, 2, 4, 3][M.zone(s.a)], v = (t, i) => `$${t}$（$${rm(N[i])}$）`;
    const T = [['a<0', v('5', 3), v('6a', 1)], ['0\\leqq a<\\frac12', v('5', 3), v('0', 0)], ['\\frac12<a<\\frac32', v('4a+3', 2), v('0', 0)], ['a>\\frac32', v('6a', 1), v('0', 0)], ['a=\\frac12,\\ \\frac32', '辺の上すべて', v('0', 0)]];
    return { groups: [{ title: '$a$ の値による場合分け', items: T.map(([w, p, q], i) => ({ when: `$${w}$`, then: `最大 ${p}、最小 ${q}`, on: i === z })) }] };
  },
  thumb: { mode: 'poly', a: 1, k: 5, st: 4 },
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
