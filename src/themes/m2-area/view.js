(() => {
const { C, num } = MA, M = MA.math['m2-area'];
const P = C.max, N = C.min, sum = s => s.mode === 'sum', lin = s => s.mode === 'line', Q = s => M.cap(s.a, s.al, s.w);
const pt = a => a === 1 ? 'x^2' : a === -1 ? '-x^2' : '\\frac12x^2', fr = v => MA.frac(v, 96);
/** 点 p から向き d（画面での向き）の側に、間を同じだけあけて文字を置く。w は文字の幅（文字の大きさの何倍か） */
const lab = (g, p, d, t, w, gap, o = {}) => { const L = Math.hypot(...d) || 1, n = [d[0] / L, d[1] / L], f = g.fs, k = gap * g.u + Math.abs(n[0]) * w * f / 2 + Math.abs(n[1]) * f * .42;
  g.text(g.ux(g.X(p[0]) + n[0] * k), g.uy(g.Y(p[1]) - n[1] * k), t, { fixed: true, anchor: 'm', bold: true, ...o }); };
const ticks = (x, near) => [[1, '1'], [3, '3']].filter(([v]) => !near || Math.abs(x - v) > .3);
/* 上の段：放物線と直線。下の段：間の縦の長さをそのままにして、底を水平にそろえた図。目もりは上下で同じ */
const GAP = 1.1, zone = a => a > 0 ? [-1, 10.4] : [-10.4, 1], base = a => zone(a)[0] - GAP - 4.2;
const drawCap = (g, s) => {
  const r = Q(s), up = s.a > 0, [z0, z1] = zone(s.a), YB = base(s.a), tick = '#475569', q = up ? 1 : -1;
  g.rect(g.x0 - 1, g.y0 - 1, g.x1 - g.x0 + 2, z0 - g.y0 + 1 - GAP * .3, { fill: '#eef2f7', fop: 1, color: 'none' });
  g.arrow([g.x0, 0], [g.x1, 0], { color: tick, w: 1.6 }).arrow([0, z0], [0, z1], { color: tick, w: 1.6 });
  g.text(g.x1, 0, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick }).text(0, 0, 'O', { fixed: true, anchor: 'm', dx: -g.fs * .7, dy: q * g.fs * .75, color: tick });
  g.area(r.lin, r.par, r.al, r.be, { fill: C.gold, fop: .34 }).area(x => YB + r.h(x), () => YB, r.al, r.be, { fill: C.gold, fop: .34 });
  for (const x of [r.al, r.be]) g.seg([x, r.par(x)], [x, YB], { color: C.gray, w: 1.8, dash: true });
  for (let j = 1; j < 8; j++) { const x = r.al + r.w * j / 8; g.seg([x, r.par(x)], [x, r.lin(x)], { color: C.gold, w: 2.4 }).seg([x, YB], [x, YB + r.h(x)], { color: C.gold, w: 2.4 }); }
  const k = Math.sqrt(z1 - z0 - 1.1) / Math.sqrt(Math.abs(s.a)); g.fn(r.par, { from: -k, to: k, w: 4 });
  const cut = [z0, z1].map(y => r.m ? (y - r.n) / r.m : (y > 0 ? 9 : -9)).sort((a, b) => a - b); g.seg([Math.max(g.x0, cut[0]), r.lin(Math.max(g.x0, cut[0]))], [Math.min(g.x1, cut[1]), r.lin(Math.min(g.x1, cut[1]))], { color: C.sub, w: 4 });
  g.fn(x => YB + r.h(x), { from: r.al, to: r.be, color: C.gold, w: 3 }).seg([r.al, YB], [r.be, YB], { color: C.max, w: 7 });
  const nv = [-r.m * g.ky * q, g.kx * q]; // 直線に垂直で、囲まれた部分と反対の向き
  for (const [x, t] of [[r.al, 'P'], [r.be, 'Q']]) { g.pt(x, r.par(x), { r: 8, color: C.max }); lab(g, [x, r.par(x)], nv, t, .72, 11, { color: C.max }); }
  const L = r.al <= -2.5 ? 1 : -1, px = L * (s.a === .5 ? 3 : 2.5); lab(g, [px, r.par(px)], s.a === .5 ? [-L * .7, 1] : [L, -.25 * q], ({ 1: 'y=x^{2}', 0.5: 'y=\\frac{1}{2}x^{2}', '-1': 'y=-x^{2}' })[s.a], s.a === 1 ? 2.3 : 2.9, s.a === .5 ? 13 : 9, { color: C.main });
  const b = (x, t, dx) => g.text(x, YB, t, { fixed: true, anchor: 'm', dx: dx * g.fs, dy: g.fs * 1.05, color: C.max, bold: true }); b(r.al, 'α', -.45); b(r.be, 'β', .45); b((r.al + r.be) / 2, 'β−α', 0);
};
MA.define({
  id: 'm2-area', subject: '2', unit: '微分法と積分法',
  title: '定積分と面積',
  lead: '色を塗り進めて、<b>積み上がる量がいつ増え、いつ減るか</b>を見つけよう。',
  problem: s => sum(s) ? '$f(x)=3(x-1)(x-3)$ とする。${0\\leqq x\\leqq4}$ のとき、関数 $S(x)=\\displaystyle\\int_0^x f(t)\\,dt$ の増減を調べ、極値を求めよ。' : `放物線 $y=${pt(s.a)}$ 上の2点 $\\mathrm{P},\\ \\mathrm{Q}$ の $x$ 座標を $\\alpha,\\ \\beta\\ (\\alpha<\\beta)$ とする。放物線と直線 $\\mathrm{PQ}$ で囲まれた部分の面積を $\\alpha,\\ \\beta$ で表せ。`,
  vary: s => sum(s) ? '$x$（塗る範囲の右端）を $0$ から $4$ まで' : '$\\alpha$（$\\mathrm{P}$ の $x$ 座標）と、幅 $\\beta-\\alpha$（$\\mathrm{P}$ から $\\mathrm{Q}$ までの横の長さ）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '内容', init: 'sum', options: [['sum', '定積分と増減'], ['line', '囲まれた面積']] },
    { key: 'x', label: '$x$', name: 'x', min: 0, max: 4, step: .1, init: 2.4, marks: [0, 1, 2, 3, 4], when: sum },
    { key: 'al', label: '$\\alpha$', name: 'α', min: -3, max: 2, step: .5, init: -1, marks: [-3, -2, -1, 0, 1, 2], when: lin },
    { key: 'w', label: '幅 $\\beta-\\alpha$', name: '幅', min: 1, max: 4, step: .5, init: 3, marks: [1, 2, 3, 4], when: lin },
    { key: 'a', type: 'choice', label: '放物線', init: 1, options: [[1, '$y=x^2$'], [.5, '$y=\\frac12x^2$'], [-1, '$y=-x^2$']], when: lin }
  ],
  normalize: s => ({ al: Math.min(s.al, 3 - s.w) }), // β は 3 まで
  layout: 'col',
  plots: [
    { ratio: .5, when: sum, title: '$y=f(t)$ と $t$ 軸の間を、$0$ から $x$ まで塗る', view: { x: [-.55, 4.6], y: [-5.4, 10.4] }, draw(g, s) {
      const { x } = s, v = M.f(x), c = v > 0 ? P : N, on = v > 1e-9;
      g.axes({ x: 't', y: '', yticks: false, xticks: ticks(x, on) });
      const ps = M.parts(0, x);
      ps.forEach(p => g.area(M.f, null, p.from, p.to, { fill: p.pos ? P : N, fop: .4 }));
      g.fn(M.f, { w: 4 });
      if (M.sign(x)) g.seg([x, 0], [x, v], { color: c, w: 7 });
      g.seg([0, 0], [x, 0], { color: C.gold, w: 5 }).pt(0, 0, { color: C.gold, r: 6 }).pt(x, 0, { color: C.gold, r: 6 }); if (x > .25) lab(g, [x, 0], [0, on ? -1 : 1], 'x', .5, on ? 9 : 10, { color: C.gold });
      g.pt(x, v, { color: C.accent, r: 8 });
      if (Math.abs(v) > 1.5) lab(g, [x, v], v < 0 ? [0, -1] : [x < 2 ? 1 : -1, .35], 'f(x)', 1.7, 11, { color: C.accent }); // 棒が短いときは書かない
      ps.forEach(p => { const h = p.pos; if (p.to - p.from < (h ? .55 : .95)) return; const mid = h ? (p.from < 1 ? p.from + .3 * (p.to - p.from) : p.to - .27 * (p.to - p.from)) : (p.from + p.to) / 2; g.text(mid, M.f(mid) * (h ? .42 : .55), h ? '＋' : '−', { color: h ? P : N, bold: true, size: 1.4, fixed: true, anchor: 'm' }); });
    } },
    { ratio: .44, when: sum, title: '$y=S(x)$（<b style="color:#d9480f">増える</b>・<b style="color:#0b7a75">減る</b>）', view: { x: [-.55, 4.6], y: [-1.5, 6.6] }, draw(g, s) {
      const { x } = s, S = t => M.S(0, t), v = S(x), k = M.f(x), kp = k * g.ky / g.kx;
      g.axes({ y: '', yticks: false, xticks: [[1, '1'], [3, '3']] });
      M.parts(0, x).forEach(p => g.fn(S, { from: p.from, to: p.to, color: p.pos ? P : N, w: 5 }));
      g.seg([x, 0], [x, v], { color: C.gray, w: 2, dash: true });
      const d = Math.min(.55, 2.2 / Math.max(1, Math.abs(k))), e = x < 3.2 ? 1 : -1; g.secret(g => g.seg([x - d, v - k * d], [x + d, v + k * d], { color: C.accent, w: 3 }));
      g.pt(0, 0, { color: C.gold, r: 6 }).pt(x, v, { color: C.accent, r: 8 });
      if (k > 1e-9) { const h = v * g.ky - .45 * g.fs; g.text(x, 0, 'S(x)', { fixed: true, anchor: 'l', dx: 11 * g.u, dy: Math.abs(h) < g.fs * .75 ? g.fs * .85 : -h, bold: true }); } // 軸に重なるときは軸の下へ
      else lab(g, [x, v], [-kp, 1], 'S(x)', 2, 11, { color: C.ink });
      const y = Math.max(v + k * d, k > 1e-9 ? 0 : g.fs * .8 / g.ky); g.text(x + d, y, '傾き f(x)', { fixed: true, anchor: e > 0 ? 'l' : 'r', dx: e * 9 * g.u, dy: e < 0 ? -g.fs * .5 : 0, color: C.accent, bold: true, secret: true });
    } },
    { ratio: 1, when: lin, view: s => ({ x: [-3.6, 3.6], y: [base(s.a) - 1.9, zone(s.a)[1]], pad: [8, 10, 4, 10] }), draw: drawCap,
      handles: s => { const r = Q(s); return [{ x: r.al, y: r.par(r.al), name: '点Pを動かす', move: x => ({ al: x }) }, { x: r.be, y: r.par(r.be), name: '点Qを動かす', move: (x, y, s) => ({ w: x - s.al }) }]; } }
  ],
  // 足す・引くの結果の差（定積分と面積）、2つの計算の結果がそろうこと（積分と幅の公式）を見る
  table: (s, on) => {
    if (sum(s)) { const T = v => MA.num(v, 3), [u, d] = [1, 0].map(q => M.parts(0, s.x).filter(p => p.pos == q).reduce((t, p) => t + Math.abs(p.v), 0)), a = `\\textcolor{${P}}{${T(u)}}`, b = `\\textcolor{${N}}{${T(d)}}`;
      return { rows: [['定積分 $S(x)$', { calc: 'S', label: `$${a}-${b}$`, value: `$${T(M.S(0, s.x))}$` }], ['塗った面積の和', { calc: 'A', label: `$${a}+${b}$`, value: `$${T(M.area(0, s.x))}$` }]] }; }
    const r = Q(s), q = s.a > 0 ? 1 : -1;
    return { rows: [['定積分', { calc: 'I', label: `$\\displaystyle\\int_{${num(r.al)}}^{${num(r.be)}}(${MA.poly([-Math.abs(s.a), q * r.m, q * r.n], 'x', fr)})\\,dx$`, value: `$${fr(r.S)}$` }], ['幅で計算', { calc: 'F', label: `$\\dfrac{1}{${s.a === .5 ? 12 : 6}}(\\beta-\\alpha)^3$`, value: `$${fr(r.S)}$` }]],
      note: on('I') && on('F') ? '幅 $\\beta-\\alpha$ が同じなら、面積は変わらない。' : '' };
  },
  cases: s => sum(s) ? [1, 0, -1].map((q, i) => ({ when: ['$f(x)>0$', '$f(x)=0$', '$f(x)<0$'][i], then: ['$S(x)$ は増えている', s.x === 1 ? '極大値 $S(1)=4$' : s.x === 3 ? '極小値 $S(3)=0$' : '$S(x)$ の接線が水平', '$S(x)$ は減っている'][i], on: M.sign(s.x) === q })) : { groups: [] },
  points: [
    "$S'(x)=f(x)$：$f(x)>0$ なら $S(x)$ は増加、$f(x)<0$ なら減少。",
    '面積は、$x$ 軸との交点で<b>区切り</b>、軸より下の部分の符号を変えて加える。',
    '2つのグラフの間の面積は、（上の式）$-$（下の式）を積分する。',
    '放物線（$x^2$ の係数 $a$）と直線の間の面積：$S=\\dfrac{|a|}{6}(\\beta-\\alpha)^3$'
  ],
  exercises: [
    { level: '基本', q: '$f(x)=x^2-2x$ について、(1) $\\displaystyle\\int_0^3 f(x)\\,dx$ を求めよ。(2) $0\\leqq x\\leqq3$ で、曲線 $y=f(x)$ と $x$ 軸、直線 $x=3$ で囲まれた2つの部分の面積の和を求めよ。', hint: '$f(x)=x(x-2)$ の符号は $x=2$ で変わる。',
      a: '(1) $\\Bigl[\\dfrac{x^3}{3}-x^2\\Bigr]_0^3=9-9=0$<br>(2) $0\\leqq x\\leqq2$ では $f(x)\\leqq0$ なので $-\\displaystyle\\int_0^2 f(x)\\,dx=\\dfrac43$、$2\\leqq x\\leqq3$ では $\\displaystyle\\int_2^3 f(x)\\,dx=\\dfrac43$。和は $\\dfrac83$。' },
    { level: '基本', q: '放物線 $y=2x^2-3x$ と直線 $y=x+6$ で囲まれた部分の面積を求めよ。', hint: '交点の $x$ 座標を求め、$x^2$ の係数に注意して幅の公式を使う。',
      a: '$2x^2-3x=x+6$ から $2(x+1)(x-3)=0$、$x=-1,\\ 3$。直線が上にあるので<br>$S=\\displaystyle\\int_{-1}^{3}\\{-2(x+1)(x-3)\\}\\,dx=\\dfrac26\\{3-(-1)\\}^3=\\dfrac{64}{3}$' },
    { level: '標準', q: '$x\\geqq0$ で $S(x)=\\displaystyle\\int_0^x(t^2-4)\\,dt$ とする。(1) $S(x)$ が最小となる $x$ と最小値を求めよ。(2) $S(x)=0$ となる正の $x$ を求めよ。', hint: '$S\'(x)=x^2-4$。(2)は、負の部分と正の部分が打ち消し合う所。',
      a: '(1) $S\'(x)=(x+2)(x-2)$ なので、$0<x<2$ で減り $x>2$ で増える。$x=2$ のとき最小値 $\\dfrac83-8=-\\dfrac{16}{3}$。<br>(2) $\\dfrac{x^3}{3}-4x=\\dfrac{x}{3}(x^2-12)=0$、$x>0$ から $x=2\\sqrt3$。' },
    { level: '標準', q: '$k>0$ とする。放物線 $y=x^2$ と直線 $y=kx$ で囲まれた部分の面積が $36$ のとき、$k$ の値を求めよ。', hint: '交点は $x=0$ と $x=k$。',
      a: '$S=\\displaystyle\\int_0^k(kx-x^2)\\,dx=\\dfrac{k^3}{6}$。$\\dfrac{k^3}{6}=36$ から $k^3=216$、$k=6$。' },
    { level: '発展', q: '点 $(1,\\ 2)$ を通る傾き $m$ の直線と放物線 $y=x^2$ で囲まれた部分の面積が最小になる $m$ の値と、その最小値を求めよ。', hint: '面積が最小になるのは幅 $\\beta-\\alpha$ が最小のとき。$(\\beta-\\alpha)^2$ を $m$ で表す。',
      a: '直線は $y=m(x-1)+2$。交点は $x^2-mx+m-2=0$ の2つの解 $\\alpha,\\ \\beta$ で、<br>$(\\beta-\\alpha)^2=m^2-4(m-2)=(m-2)^2+4$。これは正なので必ず2点で交わり、$m=2$ のとき最小で、幅は $2$。<br>面積の最小値は $\\dfrac{2^3}{6}=\\dfrac43$（$m=2$、直線 $y=2x$）。', show: { mode: 'line', a: 1, al: 0, w: 2 } }
  ],
  thumb: { mode: 'sum', x: 3.6 }, thumbPlot: 0
});
})();
