(() => {
const { C, num, prog } = MA, M = MA.math['m2-locus'], { dist, H, R, AY } = M, A = [-H, 0], B = [H, 0];
const isR = s => s.mode === 'ratio', N1 = s => Math.ceil((s.st || 0) - 1e-6), LAST = { ratio: 5, div: 4 }, all = s => N1(s) === LAST[s.mode];
/** 分母が小さい分数で書けるときだけ分数、だめなら小数。[TeX, ちょうどの値か] */
const F = v => { const t = MA.frac(v, 20), m = /frac\{(\d+)/.exec(t); if (m && +m[1] > 99) return [num(v), false]; return [t, !t.includes('.')]; };
const eqT = (cx, cy, r) => { const sh = (v, c) => { const z = MA.round(c, 9); if (z === 0) return `${v}^2`; return `\\left(${v}${z > 0 ? '-' : '+'}${F(Math.abs(z))[0]}\\right)^2`; }, simple = !F(r)[0].includes('frac');
  const t = `${sh('x', cx)}+${sh('y', cy)}=${simple ? `${F(r)[0]}^2` : `\\left(${F(r)[0]}\\right)^2`}`; return [cx, cy, r].every(v => F(v)[1]) ? t : t.replace('=', '\\fallingdotseq '); };
/** 点 p から向き d の側に、間を同じだけあけて文字を置く。w は文字の幅（文字の大きさの何倍か） */
const lab = (g, p, d, t, w, gap, o = {}) => { const L = Math.hypot(...d) || 1, n = [d[0] / L, d[1] / L], f = g.fs * (o.size || 1), k = gap * g.u + Math.abs(n[0]) * w * f / 2 + Math.abs(n[1]) * f * .42;
  g.text(g.ux(g.X(p[0]) + n[0] * k), g.uy(g.Y(p[1]) - n[1] * k), t, { fixed: true, anchor: 'm', bold: true, ...o }); };
const uni = (p, q) => { const L = dist(p, q) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
/** 角 p-V-q のまん中に印（●・○）を置く。同じ印は同じ大きさの角 */
const mark = (g, V, p, q, t, color) => { const x = g.X(V[0]), y = g.Y(V[1]), e = z => { const a = g.X(z[0]) - x, b = g.Y(z[1]) - y, L = Math.hypot(a, b) || 1; return [a / L, b / L]; }, a = e(p), b = e(q), c = [a[0] + b[0], a[1] + b[1]], L = Math.hypot(...c) || 1, sn = Math.sqrt(Math.max(0, 1 - L * L / 4)), r = MA.clamp(g.fs * .8 / Math.max(.05, sn), g.fs * 1.9, g.fs * 5);
  g.pt(g.ux(x + c[0] / L * r), g.uy(y + c[1] / L * r), { color, r: 6, open: t === '○' }); };
const drawR = (g, s) => {
  const o = M.ratio(s.k), P = M.P(o, s.p), k0 = o.L * (1 - s.p / 50), path = l => M.at(o, l), sd = P[1] < -1e-9 ? 1 : -1, e = o.sgn < 0 ? -1 : 1; // sd：x 軸の上の点の名前は、P と反対の側
  const { st } = s, n = N1(s), Q = i => prog(st, i), C0 = [o.c, 0], D = o.line ? null : [o.d, 0], c = M.corner(o, P), line = o.line, to = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  if (n === 5) { const u = Q(5); // 直径 CD の円（k=1 は直線）を C からかき始める
    if (line) g.seg([0, -g.y1 * u], [0, g.y1 * u], { color: C.main, w: 5 }); else { g.circle([o.cx, 0], o.r, { color: 'none', w: 0, fill: C.main, fop: .06 * u, n: 160 }); for (const z of [1, -1]) g.arc([o.cx, 0], o.r, e > 0 ? Math.PI : 0, (e > 0 ? Math.PI : 0) + z * Math.PI * u, { color: C.main, w: 5, n: 200 }); } }
  else if (o.L - k0 > 1e-6) g.param(path, { from: o.L, to: k0, color: C.main, w: n ? 3 : 5, op: n ? .45 : 1, n: 160 });
  if (!line && n > 1 && !c.flat) { // 直角三角形 CPD
    if (n >= 4) g.poly([P, C0, D], { fill: C.accent, fop: .1 * Q(4), color: 'none' });
    if (n >= 3 && n < 5) g.seg(P, c.E, { color: C.gray, w: 2.6, dash: true });
  }
  g.seg(A, B, { color: C.ink, w: 3 });
  if (n >= 1) g.seg(A, C0, { color: C.max, w: 6, op: Q(1) }).seg(C0, B, { color: C.min, w: 6, op: Q(1) });
  if (!line && n >= 1) g.seg(o.sgn > 0 ? B : A, to(o.sgn > 0 ? B : A, D, Q(1)), { color: C.gold, w: 3, dash: true });
  g.seg(A, P, { color: C.max, w: 4 }).seg(B, P, { color: C.min, w: 4 });
  if (n >= 2 && !c.flat) { const far = c.far, near = c.near;
    g.seg(P, to(P, C0, Q(2)), { color: C.accent, w: 4 });
    if (line) { if (n < 4 && Q(2) > .9) { mark(g, P, A, C0, '●', C.accent); mark(g, P, B, C0, '●', C.accent); } if (n >= 3 && Q(3) > .5) g.angle(C0, P, B, { right: true, r: 26, w: 2.6 }); }
    else { if (n >= 3) g.seg(P, to(P, D, Q(3)), { color: C.accent, w: 4 });
      if (n < 5 && Q(2) > .9) { mark(g, P, A, C0, '●', C.accent); mark(g, P, B, C0, '●', C.accent); }
      if (n === 3 && Q(3) > .9 || n === 4) { mark(g, P, near, D, '○', C.sub); mark(g, P, D, c.E, '○', C.sub); }
      if (n === 5 || n === 4 && Q(4) > .9) g.angle(P, C0, D, { right: true, r: n === 4 ? 22 : 26, w: 3 }); } }
  g.pt(...A, { r: 7 }).pt(...B, { r: 7 }); lab(g, A, [0, sd], 'A', .72, 10); lab(g, B, [0, sd], 'B', .72, 10);
  if (n >= 1) { // C, D の名前は円の内側の端
    g.pt(o.c, 0, { color: C.gold, r: 7 }); lab(g, C0, [.75 * e, sd], 'C', .72, 9, { color: C.gold });
    if (!line) { if (Math.abs(o.d) < g.x1 - .2) { g.pt(o.d, 0, { color: C.gold, r: 7 }); lab(g, D, [-.75 * e, sd], 'D', .72, 9, { color: C.gold }); } else g.text(e > 0 ? g.x1 : g.x0, 0, e > 0 ? 'D はこの先 →' : '← D はこの先', { fixed: true, anchor: e > 0 ? 'r' : 'l', dy: -sd * g.fs * (sd < 0 ? 2.2 : 1), color: C.gold, size: .9, bold: true }); }
  }
  g.pt(...P, { color: C.accent, r: 10 }); const v = line ? [1, 0] : uni([o.cx, 0], P); lab(g, P, n > 1 && n < 5 && !line ? [-(c.E[0] - P[0]), Math.abs(P[1]) * -sd * .6 + .8 * -sd] : [v[0] * .8, -sd * (Math.abs(v[1]) + .6)], 'P', .68, 13, { color: C.accent });
};
const drawD = (g, s) => {
  const o = M.div(s.j, s.ax, s.q), T = Math.PI / 180, O = [0, 0], a = uni(o.A, O), q = uni(o.A, o.Q), cr = a[0] * q[1] - a[1] * q[0], w = cr >= -1e-9 ? 1 : -1; // w：Q が直線 AO のどちら側にあるか
  const { st } = s, n = N1(s), P = i => prog(st, i), to = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  g.circle(O, R, { color: '#8fa1bd', w: 3 });
  if (n === 4) { const t0 = s.q * T; g.circle(o.O, o.r, { color: 'none', w: 0, fill: C.main, fop: .08 * P(4) }).arc(o.O, o.r, t0, t0 + 2 * Math.PI * P(4), { color: C.main, w: 5, n: 200 }); }
  else if (s.q > 0) g.arc(o.O, o.r, 0, s.q * T, { color: C.main, w: n ? 3 : 5, op: n ? .45 : 1, n: 160 });
  if (n >= 2) { g.poly([o.A, O, o.Q], { fill: C.gold, fop: .2 * P(2), color: 'none' }).poly([o.A, o.O, o.M], { fill: C.main, fop: .2 * P(2), color: 'none' }); }
  if (n >= 1) g.seg(o.A, O, { color: C.min, w: 3.4, op: P(1) }).seg(o.A, o.O, { color: C.max, w: 5, op: P(1) });
  if (n >= 2) g.seg(O, to(O, o.Q, P(2)), { color: C.gold, w: 4.5 }).seg(o.O, to(o.O, o.M, P(2)), { color: C.main, w: 4.5 });
  g.seg(o.A, o.Q, { color: C.min, w: 4 }).seg(o.A, o.M, { color: C.max, w: 6 });
  g.pt(0, 0, { r: 5, color: C.gray });
  if (n >= 1) { g.pt(...o.O, { r: 7, color: C.main }); lab(g, o.O, [a[1] * w, -a[0] * w], 'N', .72, 9, { color: C.main }); } // AO について M と反対の側
  g.pt(...o.A, { r: 9 }).pt(...o.Q, { r: 9, color: C.min }).pt(...o.M, { r: 10, color: C.accent });
  // A：2本の線分の間の角と反対の側　Q：円の外　M：AQ について中心と反対の側
  const c = [a[0] + q[0], a[1] + q[1]]; lab(g, o.A, Math.hypot(...c) > .25 ? [-c[0], -c[1]] : [a[1], -a[0]], 'A', .72, 11);
  const u = [-q[1] * w * -1, q[0] * w * -1], out = uni(O, o.Q); lab(g, o.Q, [out[0] - u[0] * .9, out[1] - u[1] * .9], 'Q', .76, 11, { color: C.min });
  lab(g, o.M, [-u[0], -u[1]], 'M', .9, 12, { color: C.accent });
};
/* 段階の説明。使うのは、角の二等分線と比（数学Ａ）・相似・円周角だけ */
const m = t => `\\mathrm{${t}}`, STEPS = s => {
  if (isR(s)) { const o = M.ratio(s.k), P = M.P(o, s.p), k = num(s.k), flat = M.corner(o, P).flat, wait = '$\\mathrm{P}$ が直線 $\\mathrm{AB}$ に近すぎて、角が見えない。$\\mathrm{P}$ を動かして、三角形 $\\mathrm{ABP}$ を作る。';
    const q0 = `$\\mathrm{P}$ を動かしても $\\mathrm{AP}:\\mathrm{BP}=${k}:1$ のまま。通った跡は何の図形になるか。`;
    if (o.line) return [q0, '直線 $\\mathrm{AB}$ の上で条件に合うのは、中点 $\\mathrm{C}$ だけ（外分する点はない）。', ...(flat ? [wait, wait, wait] : ['$\\triangle\\mathrm{APC}$ と $\\triangle\\mathrm{BPC}$ は、3辺がそれぞれ等しいので合同。', '合同だから $\\angle\\mathrm{PCA}=\\angle\\mathrm{PCB}$。合わせて $180^\\circ$ なので、どちらも $90^\\circ$', '$\\mathrm{PC}$ は、$\\mathrm{AB}$ の中点 $\\mathrm{C}$ を通り $\\mathrm{AB}$ に垂直。$\\mathrm{C}$ は $\\mathrm{P}$ を動かしても同じ点。']), '軌跡は、線分 $\\mathrm{AB}$ の垂直二等分線。逆に、この直線上の点はすべて $\\mathrm{AP}=\\mathrm{BP}$'];
    const [f, e] = o.sgn > 0 ? ['A', 'B'] : ['B', 'A'];
    return [q0, `まず直線 $\\mathrm{AB}$ の上でさがす。$\\mathrm{AB}$ を $${k}:1$ に内分する点 $\\mathrm{C}$ と、外分する点 $\\mathrm{D}$ の2つ。`, ...(flat ? [wait, wait, wait] : [
      '$\\mathrm{AP}:\\mathrm{BP}=\\mathrm{AC}:\\mathrm{BC}$ なので、$\\mathrm{PC}$ は $\\angle\\mathrm{APB}$ の二等分線。',
      `$\\mathrm{AP}:\\mathrm{BP}=\\mathrm{AD}:\\mathrm{BD}$ なので、$\\mathrm{PD}$ は $\\mathrm{P}$ の外角（$\\mathrm{${f}P}$ の延長と $\\mathrm{P${e}}$ の間）の二等分線。`,
      '●2つと○2つで、一直線の $180^\\circ$。その半分の、●1つと○1つで $\\angle\\mathrm{CPD}=90^\\circ$']),
      '$\\mathrm{C},\\ \\mathrm{D}$ は動かない点で、いつも $\\angle\\mathrm{CPD}=90^\\circ$。だから $\\mathrm{P}$ は $\\mathrm{CD}$ を直径とする円の上。逆も成り立つ。']; }
  const [a, b, c] = M.pair12(s.j), o = M.div(s.j, s.ax, s.q), flat = Math.abs((o.Q[0] - o.A[0]) * o.A[1] - (o.Q[1] - o.A[1]) * o.A[0]) < 1.5;
  return ['$\\mathrm{Q}$ が円を1周すると、$\\mathrm{M}$ はどんな図形をかくか。', `線分 $\\mathrm{AO}$ を、同じ比 $${a}:${b}$ に内分する点 $\\mathrm{N}$ をとる。$\\mathrm{A}$ も $\\mathrm{O}$ も動かないので、$\\mathrm{N}$ は動かない。`,
    `$\\mathrm{AN}:\\mathrm{AO}=\\mathrm{AM}:\\mathrm{AQ}=${a}:${c}$ で $\\angle\\mathrm{A}$ は共通。${flat ? '（一直線に近いときも長さの比は同じ）' : ''}$\\triangle\\mathrm{ANM}$ と $\\triangle\\mathrm{AOQ}$ は相似。`,
    `相似だから $\\mathrm{NM}=\\dfrac{${a}}{${c}}\\,\\mathrm{OQ}$。$\\mathrm{OQ}$ は円の半径 $5$ で変わらないので、$\\mathrm{NM}$ の長さも変わらない。`,
    `動かない点 $\\mathrm{N}$ からの距離がいつも $${F(5 * a / c)[0]}$。$\\mathrm{M}$ の軌跡は、中心 $\\mathrm{N}$、半径 $${F(5 * a / c)[0]}$ の円。`];
};
MA.define({
  id: 'm2-locus', subject: '2', unit: '図形と方程式',
  title: '軌跡（アポロニウスの円と中点の軌跡）',
  lead: '距離の比が一定の点は、内分点・外分点と結ぶといつも直角ができる。だから跡は円になる。',
  problem: s => isR(s) ? '$k$ は正の定数とする。2点 $\\mathrm{A}(-3,0),\\ \\mathrm{B}(3,0)$ からの距離の比が $\\mathrm{AP}:\\mathrm{BP}=k:1$ である点 $\\mathrm{P}$ の軌跡を求めよ。' : '点 $\\mathrm{Q}$ が円 $x^2+y^2=25$ の上を動くとき、点 $\\mathrm{A}(a,3)$ と $\\mathrm{Q}$ を結ぶ線分を $m:n$ に内分する点 $\\mathrm{M}$ の軌跡を求めよ。',
  vary: s => isR(s) ? '点 $\\mathrm{P}$ の位置と、比の値 $k$（$0.3$ から $3$ まで）' : '点 $\\mathrm{Q}$ の位置、比 $m:n$、$a$（点 $\\mathrm{A}$ の $x$ 座標）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '条件', init: 'ratio', options: [['ratio', '距離の比が一定'], ['div', '線分の内分点']], onset: () => ({ st: 0 }) },
    { key: 'p', label: '点 $\\mathrm{P}$ を動かす', name: 'Pの位置', min: 0, max: 100, step: 1, init: 24, show: v => `${v}\\,\\%`, when: isR },
    { key: 'k', label: '比の値 $k$', name: '比の値k', min: 0.3, max: 3, step: 0.05, init: 2, marks: [0.5, 1, 2, 3], show: v => { const [m, n] = M.pair(v); return `${num(v)}\\ (${m}:${n})`; }, when: isR },
    { key: 'q', label: '点 $\\mathrm{Q}$ を動かす', name: 'Qの位置', min: 0, max: 360, step: 3, init: 81, marks: [[0, '0°'], [180, '180°'], [360, '360°']], show: v => `${v}^\\circ`, when: s => !isR(s) },
    { key: 'j', label: '$m:n$', name: '内分の比', min: 2, max: 10, step: 1, init: 6, marks: [[4, '1:2'], [6, '1:1'], [8, '2:1']], show: v => { const [a, b] = M.pair12(v); return `${a}:${b}`; }, when: s => !isR(s) },
    { key: 'ax', label: '$a$', name: 'Aのx座標', min: -9, max: 9, step: 1, init: 9, marks: [-4, 0, 4], when: s => !isR(s) },
    { key: 'st', type: 'step', init: 0, ms: 1600, steps: STEPS }
  ],
  plots: [{ ratio: .74, view: { x: [-11, 11], y: [-7.2, 7.2], equal: true, pad: [10, 12, 6, 12] },
    draw(g, s) { const left = isR(s) ? s.k < 1 - 1e-9 : N1(s) > 1 && s.q > 185 && s.q < 265; // 円や線分 OQ が来る側をよけて、原点の文字を右側に置く
      g.axes({ xticks: false, yticks: false, origin: !left });
      if (left) g.text(0, 0, 'O', { fixed: true, anchor: 'l', dx: 7, dy: g.fs * .8, size: .95, color: '#334155' });
      (isR(s) ? drawR : drawD)(g, s); },
    handles: s => { if (isR(s)) { const o = M.ratio(s.k), P = M.P(o, s.p); return [{ x: P[0], y: P[1], name: '点Pを動かす', move: (x, y, s) => ({ p: M.wOf(M.ratio(s.k), x, y) }) }]; }
      const o = M.div(s.j, s.ax, s.q); return [{ x: o.A[0], y: o.A[1], name: '点Aを動かす', move: x => ({ ax: x }) }, { x: o.Q[0], y: o.Q[1], name: '点Qを動かす', move: (x, y) => ({ q: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360 }) }]; } }],
  thumb: { st: 5, p: 22 },
  // 比を計算して、どこでも同じ値になることを見る
  table: s => {
    const w = t => `<span style="font-size:min(1em,3.4vw)">${t}</span>`, cell = (t, v, c) => w(`$\\textcolor{${c}}{\\mathrm{${t}}}=${num(v)}$`);
    const row = (p, q, a, b, c1, c2) => [cell(p, a, c1), cell(q, b, c2), { calc: p, label: `$\\dfrac{\\mathrm{${p}}}{\\mathrm{${q}}}$`, value: `$${isR(s) ? num(s.k) : MA.frac(s.j / 12)}$` }];
    if (isR(s)) { const o = M.ratio(s.k), P = M.P(o, s.p), D = c => [dist(A, [c, 0]), dist(B, [c, 0])];
      return { rows: [row('AP', 'BP', dist(A, P), dist(B, P), C.max, C.min), ...(N1(s) > 0 ? [row('AC', 'BC', ...D(o.c), C.gold, C.gold), ...(o.line ? [] : [row('AD', 'BD', ...D(o.d), C.gold, C.gold)])] : [])] }; }
    const o = M.div(s.j, s.ax, s.q); return { rows: [row('AM', 'AQ', dist(o.A, o.M), dist(o.A, o.Q), C.max, C.min), ...(N1(s) > 2 ? [row('NM', 'OQ', o.r, R, C.main, C.gold)] : [])] };
  },
  readout: s => {
    if (!all(s)) return [];
    if (isR(s)) { const o = M.ratio(s.k); return [['軌跡', o.line ? '直線 $x=0$' : `円 $${eqT(o.cx, 0, o.r)}$`, C.main]]; }
    const o = M.div(s.j, s.ax, s.q); return [['軌跡', `円 $${eqT(o.O[0], o.O[1], o.r)}$`, C.main]]; },
  cases: s => { if (!all(s)) return { groups: [] };
    if (isR(s)) return { groups: [{ title: '比の値と軌跡', items: [['0<k<1', '$\\mathrm{A}$ を囲む円'], ['k=1', '線分 $\\mathrm{AB}$ の垂直二等分線'], ['k>1', '$\\mathrm{B}$ を囲む円']].map(([w, t], i) => ({ when: `$${w}$`, then: t, on: i === M.ratio(s.k).sgn + 1 })) }] };
    const [m, n, t] = M.pair12(s.j); return { groups: [{ title: '軌跡の円', items: [{ when: `中心 $\\mathrm{N}$：線分 $\\mathrm{AO}$ を $${m}:${n}$ に内分`, then: `半径 $\\mathrm{NM}=\\dfrac{${m}}{${t}}\\,\\mathrm{OQ}$（一定）`, on: true }] }] }; },
  points: [
    '$\\mathrm{AP}:\\mathrm{BP}=k:1\\ (k\\neq1)$：$\\mathrm{AB}$ を $k:1$ に内分・外分する点が直径の両端の円。',
    '$k=1$ のときは、線分 $\\mathrm{AB}$ の垂直二等分線。',
    'つられて動く点：$\\mathrm{Q}(s,t),\\ \\mathrm{M}(x,y)$ とおき、$s,t$ を消去する。',
    '<b>逆に</b>、その図形の上のすべての点が条件を満たすかを確かめる。'
  ],
  exercises: [
    { level: '基本', q: '2点 $\\mathrm{A}(0,0),\\ \\mathrm{B}(6,0)$ からの距離の比が $\\mathrm{AP}:\\mathrm{BP}=1:2$ である点 $\\mathrm{P}$ の軌跡を求めよ。', hint: '$2\\mathrm{AP}=\\mathrm{BP}$ を2乗する。',
      a: '$4(x^2+y^2)=(x-6)^2+y^2$ から $x^2+y^2+4x-12=0$、つまり $(x+2)^2+y^2=16$。逆に、この円の上の点はすべて条件を満たす。<br>答え：中心 $(-2,0)$、半径 $4$ の円。（内分点 $(2,0)$ と外分点 $(-6,0)$ が直径の両端になっている。）' },
    { level: '基本', q: '2点 $\\mathrm{A}(-1,2),\\ \\mathrm{B}(3,4)$ から等しい距離にある点 $\\mathrm{P}$ の軌跡の方程式を求めよ。', hint: '比の値が $1$ の場合。$\\mathrm{AP}^2=\\mathrm{BP}^2$ とすると2次の項が消える。',
      a: '$(x+1)^2+(y-2)^2=(x-3)^2+(y-4)^2$ を整理して $8x+4y-20=0$。<br>答え：直線 $y=-2x+5$（中点 $(1,3)$ を通り、$\\mathrm{AB}$ に垂直）。' },
    { level: '標準', q: '点 $\\mathrm{Q}$ が円 $x^2+y^2=16$ の上を動くとき、点 $\\mathrm{A}(6,-2)$ と $\\mathrm{Q}$ を結ぶ線分の中点 $\\mathrm{M}$ の軌跡を求めよ。', hint: '$\\mathrm{Q}(s,t)$ とおき、$s,t$ を $\\mathrm{M}$ の座標 $x,y$ で表す。',
      a: '$x=\\dfrac{s+6}2,\\ y=\\dfrac{t-2}2$ から $s=2x-6,\\ t=2y+2$。$s^2+t^2=16$ に代入して $4(x-3)^2+4(y+1)^2=16$。<br>答え：円 $(x-3)^2+(y+1)^2=4$（中心 $(3,-1)$、半径 $2$）。' },
    { level: '標準', q: '点 $\\mathrm{Q}$ が円 $(x-3)^2+y^2=9$ の上を動くとき、点 $\\mathrm{A}(-3,6)$ と $\\mathrm{Q}$ を結ぶ線分を $2:1$ に内分する点 $\\mathrm{M}$ の軌跡を求めよ。', hint: '$\\mathrm{AM}:\\mathrm{AQ}=2:3$。半径は何倍になるか。',
      a: '$x=\\dfrac{-3+2s}3,\\ y=\\dfrac{6+2t}3$ から $s=\\dfrac{3x+3}2,\\ t=\\dfrac{3y-6}2$。$(s-3)^2+t^2=9$ に代入して $\\dfrac94(x-1)^2+\\dfrac94(y-2)^2=9$。<br>答え：円 $(x-1)^2+(y-2)^2=4$。半径は $3$ の $\\dfrac23$ 倍で $2$。' },
    { level: '発展', q: '$\\mathrm{A}(-2,0),\\ \\mathrm{B}(2,0)$ とする。$\\mathrm{AP}:\\mathrm{BP}=3:1$ を満たし、三角形 $\\mathrm{ABP}$ ができるような点 $\\mathrm{P}$ の軌跡を求めよ。また、三角形 $\\mathrm{ABP}$ の面積の最大値を求めよ。', hint: '三角形ができないのは $\\mathrm{P}$ が直線 $\\mathrm{AB}$ の上にあるとき。底辺を $\\mathrm{AB}$ と見る。',
      a: '$(x+2)^2+y^2=9\\{(x-2)^2+y^2\\}$ から $x^2+y^2-5x+4=0$、つまり $\\left(x-\\dfrac52\\right)^2+y^2=\\dfrac94$。直線 $\\mathrm{AB}$（$x$ 軸）上の点 $(1,0),\\ (4,0)$ では三角形ができない。<br>答え：この円から2点 $(1,0),\\ (4,0)$ を除いたもの。<br>底辺 $\\mathrm{AB}=4$、高さは最大で半径の $\\dfrac32$ なので、面積の最大値は $\\dfrac12\\cdot4\\cdot\\dfrac32=3$。' }
  ]
});
})();
