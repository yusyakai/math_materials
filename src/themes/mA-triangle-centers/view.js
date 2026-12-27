(() => {
const { C, num } = MA, M = MA.math['mA-triangle-centers'], { mix, len } = M;
const S = s => M.make(s.eq ? M.EQ : [s.x, s.y]);
const N = ['A', 'B', 'C'], rm = t => `\\mathrm{${t}}`, side = v => ['BC', 'CA', 'AB'][v];
const col = { G: C.main, O: C.min, I: C.max, H: C.sub }, JP = { G: '重心', O: '外心', I: '内心', H: '垂心' }, KEY = { g: 'G', o: 'O', i: 'I', h: 'H' };
const deg = v => `${num(v, 1)}^\\circ`;
/** いちばん大きい角 */
const big = r => { const i = r.ang.indexOf(Math.max(...r.ang)); return [`$\\angle\\mathrm{${N[i]}}$`, r.kind === 'right' ? '$90^\\circ$' : `約 $${deg(r.ang[i])}$`]; };
/** 中心の場所を言葉で */
const place = (k, r) => k === 'G' || k === 'I' || r.kind === 'acute' ? '三角形の内部' : r.kind === 'right' ? (k === 'O' ? `斜辺 $${rm(side(r.v))}$ の中点` : `直角の頂点 $${rm(N[r.v])}$`) : k === 'O' ? `三角形の外部（辺 $${rm(side(r.v))}$ の向こう側）` : `三角形の外部（頂点 $${rm(N[r.v])}$ の先）`;
/** 線分の中ほどに、等しい長さの印を n 本つける */
const tick = (g, p, q, n, color) => { const ux = (q[0] - p[0]) / len(p, q), uy = (q[1] - p[1]) / len(p, q), h = 7 * g.u / g.kx, d = 5 * g.u / g.kx, m = mix(p, q, .5); for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * d, c = [m[0] + ux * t, m[1] + uy * t]; g.seg([c[0] - uy * h, c[1] + ux * h], [c[0] + uy * h, c[1] - ux * h], { color, w: 2.4 }); } };

function lines(g, r, m) {
  const { P, G, O, I, H } = r, opp = i => [P[(i + 1) % 3], P[(i + 2) % 3]];
  if (m === 'g') {
    [C.main, C.min, C.gold].forEach((c, i) => g.poly([G, ...opp(i)], { fill: c, fop: .13, color: 'none' }));
    P.forEach((p, i) => { g.seg(p, G, { color: C.main, w: 4 }).seg(G, r.mids[i], { color: C.max, w: 4 }); tick(g, opp(i)[0], r.mids[i], i + 1, C.gray); tick(g, r.mids[i], opp(i)[1], i + 1, C.gray); });
  }
  if (m === 'o') {
    g.circle(O, r.R, { color: C.min, w: 3 });
    r.mids.forEach((q, i) => { const d = M.sub(opp(i)[1], opp(i)[0]), n = [q[0] - d[1], q[1] + d[0]]; g.line(q, n, { color: C.min, w: 1.8, dash: true }); g.angle(q, opp(i)[1], n, { right: true, color: C.min, r: 20 }); tick(g, opp(i)[0], q, i + 1, C.gray); tick(g, q, opp(i)[1], i + 1, C.gray); });
    P.forEach(p => g.seg(O, p, { color: C.gold, w: 3.4 }));
  }
  if (m === 'i') {
    g.circle(I, r.r, { color: C.max, w: 1.8, fill: C.max, fop: .06 });
    P.forEach((p, i) => { g.seg(p, I, { color: C.max, w: 2.6 }); const [q, t] = opp(i); [[q, I], [I, t]].forEach(([u, w], j) => g.angle(p, u, w, { r: 27 + j * 4, color: [C.accent, C.main, C.min][i], w: 2.6 })); });
    g.angle(I, r.B, r.C, { r: 34, color: C.sub, w: 5 });
  }
  if (m === 'h') P.forEach((p, i) => { const f = r.feet[i], [q, t] = opp(i), atV = len(p, f) < 1e-9 || P.some(z => len(z, f) < 1e-9), d = M.sub(t, q), n = [f[0] - d[1], f[1] + d[0]];
    if (r.kind === 'obtuse') { const e = len(f, q) < len(f, t) ? q : t; if (i !== r.v) g.seg(e, f, { color: C.gray, w: 2, dash: true }); }
    g.line(f, n, { color: C.sub, w: 1.6, dash: true }).seg(p, f, { color: C.sub, w: 3.6 });
    if (!atV) { const far = len(f, q) > len(f, t) ? q : t; g.angle(f, p, far, { right: true, color: C.sub, r: 20 }); } });
  if (m === 'all') { g.circle(O, r.R, { color: C.min, w: 1.6, op: .55 }).circle(I, r.r, { color: C.max, w: 1.6, op: .6 }); if (!r.same) g.secret(() => g.seg(O, H, { color: C.gold, w: 2.4, dash: true })); } // 一直線に並ぶことが問題の答え
}
/** 4つの中心の名前。オイラー線の片側に O,G,H、反対側に I。近いときは間をあけて引き出し線でつなぐ */
function names(g, r) {
  const { O, G, I, H } = r, f = g.fs;
  if (r.same) { g.text(...G, 'O=G=I=H', { fixed: true, anchor: 'm', color: C.accent, bold: true, size: 1.1, dy: -f * 1.5 }); return; }
  const L = len(O, H), u = [(H[0] - O[0]) / L, (H[1] - O[1]) / L]; let n = [-u[1], u[0]], sg = (I[0] - G[0]) * n[0] + (I[1] - G[1]) * n[1]; if (sg > 1e-9 || (Math.abs(sg) <= 1e-9 && n[0] < 0)) n = [-n[0], -n[1]];
  const gap = 1.35 * f / g.kx, off = 1.35 * f / g.kx, t = [0, L / 3, L]; // 中央の G を基準に間を広げる
  if (t[1] - t[0] < gap) t[0] = t[1] - gap; if (t[2] - t[1] < gap) t[2] = t[1] + gap;
  const put = (P, q, k) => { const w = L < gap * 3 ? 1.35 : 1, e = [q[0] - P[0], q[1] - P[1]]; if (w > 1 || len(P, q) > off * 1.15) g.seg(P, [P[0] + e[0] * .55, P[1] + e[1] * .55], { color: col[k], w: 1.6 }); g.text(...q, r.kind === 'right' && k === 'H' ? '' : k, { fixed: true, anchor: 'm', color: col[k], bold: true, size: 1.15 }); };
  [['O', O], ['G', G], ['H', H]].forEach(([k, P], i) => { if (k === 'H' && r.kind === 'right') return; const q = [O[0] + u[0] * t[i] + n[0] * off, O[1] + u[1] * t[i] + n[1] * off]; if (Math.abs(q[1]) * g.ky < f * .9) q[1] = -1.1 * f / g.ky; put(P, q, k); });
  put(I, [I[0] - n[0] * off, I[1] - n[1] * off], 'I');
}
function draw(g, s) {
  const r = S(s), { P } = r, m = s.mode, showH = m === 'h' || m === 'all';
  if (s.r) { g.circle([0, 0], M.K, { color: C.gold, w: 3, dash: true, fill: C.band, fop: .3 }); for (const x of [-M.K, M.K]) g.seg([x, 0], [x, g.y1 + 1], { color: C.gold, w: 3, dash: true }); }
  g.poly(P, { fill: C.main, fop: m === 'g' ? 0.02 : .07, color: 'none' });
  if (m !== 'g') g.poly(P, { color: C.ink, w: 4 }); lines(g, r, m); if (m === 'g') g.poly(P, { color: C.ink, w: 4 });
  if (r.kind === 'right') g.angle(P[r.v], P[(r.v + 1) % 3], P[(r.v + 2) % 3], { right: true, color: C.accent, r: 28, w: 3 });
  if (m === 'g') r.mids.forEach((q, i) => { g.pt(...q, { r: 4.5, color: C.gray }); if (!i) g.text(...q, 'L', { fixed: true, anchor: 'm', dy: g.fs, color: C.gray }); });
  P.forEach((p, i) => { const on = showH && r.kind === 'right' && r.v === i; g.pt(...p, { r: i ? 6 : 9.5, color: i ? C.ink : C.accent });
    if (i) { g.text(...p, on ? `${N[i]}=H` : N[i], { fixed: true, anchor: i === 1 ? 'r' : 'l', dx: (i === 1 ? -5 : 5) * g.u, dy: g.fs * .95, color: on ? C.sub : C.ink, bold: true, size: 1.15 }); return; }
    // A の名前は重心と反対の側へ。垂心が A の先に出るときは横へよける
    const sx = p[0] < 0 ? -1 : 1, l = len(p, r.G), d = showH && r.kind === 'obtuse' && r.v === 0 ? [sx, 0] : [(p[0] - r.G[0]) / l, (p[1] - r.G[1]) / l];
    g.text(...p, on ? 'A=H' : 'A', { fixed: true, anchor: 'm', dx: d[0] * g.fs * (on ? 2 : 1.3), dy: -d[1] * g.fs * 1.3, color: on ? C.sub : C.accent, bold: true, size: 1.15 }); });
  if (m === 'all') { names(g, r); for (const k of ['O', 'G', 'I', 'H']) g.pt(...r[k], { r: r.same ? 8 : 7, color: r.same ? C.accent : col[k] }); }
  else { const k = KEY[m], on = k === 'H' && r.kind === 'right'; g.pt(...r[k], { r: 8.5, color: col[k], ...(on ? {} : { label: `${JP[k]} ${k}`, bold: true, size: 1.1, dir: k === 'O' && r.kind === 'right' ? 's' : 'e' }) }); }
}
const cse = (m, k) => { const o = m !== 'h', h = m !== 'o';
  if (k === 'right') return [o && '外心は斜辺の中点', h && '垂心は直角の頂点'].filter(Boolean).join('、');
  return `${o && h ? '外心も垂心も' : o ? '外心は' : '垂心は'}三角形の${k === 'acute' ? '内部' : '外部'}`; };
const PROB = {
  all: '$\\triangle\\mathrm{ABC}$ の重心 $\\mathrm{G}$、外心 $\\mathrm{O}$、内心 $\\mathrm{I}$、垂心 $\\mathrm{H}$ のうち、三角形の外部に出るものはどれか。どんな三角形のときか。',
  g: '$\\triangle\\mathrm{ABC}$ の重心を $\\mathrm{G}$、直線 $\\mathrm{AG}$ と辺 $\\mathrm{BC}$ の交点を $\\mathrm{L}$ とする。$\\mathrm{AG}:\\mathrm{GL}$ と $\\triangle\\mathrm{GBC}:\\triangle\\mathrm{ABC}$ を求めよ。',
  o: '$\\triangle\\mathrm{ABC}$ の外心 $\\mathrm{O}$ が、三角形の内部、辺の上、外部にあるのは、それぞれどんな三角形のときか。',
  i: '$\\triangle\\mathrm{ABC}$ の内心を $\\mathrm{I}$ とする。$\\angle\\mathrm{BIC}$ を $\\angle\\mathrm{A}$ を用いて表せ。',
  h: '$\\triangle\\mathrm{ABC}$ の垂心 $\\mathrm{H}$ が、三角形の内部、頂点、外部にあるのは、それぞれどんな三角形のときか。'
};
MA.define({
  id: 'mA-triangle-centers', subject: 'A', unit: '図形の性質',
  title: '三角形の重心・外心・内心・垂心',
  lead: '頂点 $\\mathrm{A}$ を動かして、4つの中心のうち<b>三角形の外へ出ていくもの</b>と、その境目を見つけよう。',
  problem: s => PROB[s.mode],
  vary: '頂点 $\\mathrm{A}$ の位置（$\\mathrm{B}$、$\\mathrm{C}$ は動かない）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '中心', init: 'all', options: [['g', '重心'], ['o', '外心'], ['i', '内心'], ['h', '垂心'], ['all', '4つ']] },
    { key: 'x', label: '$\\mathrm{A}$ の左右', name: 'Aの左右', min: -6, max: 6, step: .5, init: -3, marks: [[-5, 'Bの上'], [0, '中央'], [5, 'Cの上']], when: s => !s.eq },
    { key: 'y', label: '$\\mathrm{A}$ の高さ', name: 'Aの高さ', min: 3, max: 9, step: .5, init: 5, marks: [3, 4, 5, 9], when: s => !s.eq },
    { key: 'eq', type: 'toggle', label: '正三角形にする', init: false },
    { key: 'r', type: 'toggle', label: '直角三角形になる $\\mathrm{A}$ の場所を示す', init: false }
  ],
  plots: [{ ratio: .98, view: { x: [-6.9, 6.9], y: [-5.15, 9.85], equal: true, pad: [8, 6, 8, 6] }, draw,
    handles: s => { const { A } = S(s); return [{ x: A[0], y: A[1], name: '頂点A', move: (x, y) => ({ x, y, eq: false }) }]; } }],
  thumb: { mode: 'o', x: -3, y: 7 },
  readout: s => { const r = S(s), m = s.mode, rt = r.kind === 'right' && !r.v;
    if (m === 'g') return [['$\\mathrm{AG}:\\mathrm{GL}$', '$2:1$', C.main], ['$\\triangle\\mathrm{GBC}:\\triangle\\mathrm{ABC}$', '$1:3$', C.gold]];
    if (m === 'i') return [['$\\angle\\mathrm{A}$', rt ? '$90^\\circ$' : `約 $${deg(r.ang[0])}$`, C.accent], ['$\\angle\\mathrm{BIC}$', `$90^\\circ+\\frac12\\angle\\mathrm{A}$（${rt ? '' : '約 '}$${deg(90 + r.ang[0] / 2)}$）`, C.sub]];
    if (m === 'all') return [['重心・内心', '三角形の内部', C.main], ...['O', 'H'].map(k => [`${JP[k]} $\\mathrm{${k}}$`, place(k, r), col[k]])];
    const k = KEY[m], b = big(r); return [[`最大の角 ${b[0]}`, b[1], C.accent], [`${JP[k]} $\\mathrm{${k}}$`, place(k, r), col[k]]]; },
  cases: s => { if (s.mode === 'g' || s.mode === 'i') return { groups: [] }; const r = S(s); return { groups: [{ title: 'どんな三角形か（現在地）', items: [['acute', '鋭角三角形'], ['right', '直角三角形'], ['obtuse', '鈍角三角形']].map(([k, t]) => ({ when: t, then: cse(s.mode, k), on: r.kind === k })) }] }; },
  points: [
    '重心：中線の交点（中線を $2:1$ に分ける）。垂心：頂点から対辺に下ろした垂線の交点。',
    '外心：辺の垂直二等分線の交点（3頂点から等距離）。内心：角の二等分線の交点（3辺から等距離）。',
    '重心と内心はいつも内部。外心と垂心は、鋭角三角形で内部、鈍角三角形で外部。',
    '直角三角形では、外心は斜辺の中点、垂心は直角の頂点。'
  ],
  exercises: [
    { level: '基本', q: '面積が $54$ の三角形 $\\mathrm{ABC}$ で、辺 $\\mathrm{BC}$ の中点を $\\mathrm{L}$、重心を $\\mathrm{G}$ とする。$\\mathrm{AL}=12$ のとき、$\\mathrm{AG}$ の長さと、$\\triangle\\mathrm{GBC}$、$\\triangle\\mathrm{ABG}$ の面積を求めよ。', hint: '$\\mathrm{AG}:\\mathrm{GL}=2:1$。高さが同じ三角形の面積の比は、底辺の比。',
      a: '$\\mathrm{AG}=12\\times\\dfrac23=8$。<br>$\\triangle\\mathrm{GBC}:\\triangle\\mathrm{ABC}=\\mathrm{GL}:\\mathrm{AL}=1:3$ より $\\triangle\\mathrm{GBC}=18$。<br>$\\triangle\\mathrm{ABL}=27$、$\\triangle\\mathrm{ABG}:\\triangle\\mathrm{ABL}=2:3$ より $\\triangle\\mathrm{ABG}=18$。' },
    { level: '基本', q: '鋭角三角形 $\\mathrm{ABC}$ の外心を $\\mathrm{O}$、内心を $\\mathrm{I}$ とする。$\\angle\\mathrm{A}=64^\\circ$ のとき、$\\angle\\mathrm{BOC}$、$\\angle\\mathrm{OBC}$、$\\angle\\mathrm{BIC}$ を求めよ。', hint: '$\\mathrm{OB}=\\mathrm{OC}$。$\\mathrm{I}$ は $\\angle\\mathrm{B}$ と $\\angle\\mathrm{C}$ を2等分する。',
      a: '$\\angle\\mathrm{BOC}=2\\times64^\\circ=128^\\circ$。<br>$\\triangle\\mathrm{OBC}$ は二等辺三角形なので $\\angle\\mathrm{OBC}=(180^\\circ-128^\\circ)\\div2=26^\\circ$。<br>$\\angle\\mathrm{B}+\\angle\\mathrm{C}=116^\\circ$ より $\\angle\\mathrm{BIC}=180^\\circ-116^\\circ\\div2=122^\\circ$。' },
    { level: '標準', q: '$\\mathrm{AB}=10$、$\\mathrm{BC}=21$、$\\mathrm{CA}=17$ の三角形 $\\mathrm{ABC}$ で、$\\mathrm{A}$ から $\\mathrm{BC}$ に下ろした垂線の長さは $8$ である。内接円の半径 $r$ と、内接円が辺 $\\mathrm{BC}$ に接する点を $\\mathrm{P}$ としたときの $\\mathrm{BP}$ の長さを求めよ。', hint: '面積を2通りに表す。円の外の点から引いた2本の接線の長さは等しい。',
      a: '面積は $\\dfrac12\\times21\\times8=84$。$\\dfrac12r(10+21+17)=24r=84$ より $r=\\dfrac72$。<br>$\\mathrm{BP}=x$ とおくと、$\\mathrm{A}$ から接点までは $10-x$、$\\mathrm{C}$ から接点までは $21-x$。$(10-x)+(21-x)=17$ より $x=7$。よって $\\mathrm{BP}=7$。' },
    { level: '標準', q: '$\\angle\\mathrm{A}=90^\\circ$、$\\mathrm{AB}=9$、$\\mathrm{AC}=12$ の直角三角形 $\\mathrm{ABC}$ がある。外心 $\\mathrm{O}$、重心 $\\mathrm{G}$、垂心 $\\mathrm{H}$ について、$\\mathrm{OH}$ と $\\mathrm{OG}$ の長さを求めよ。', hint: '直角三角形の外心と垂心は、それぞれどこにあるか。',
      a: '$\\mathrm{BC}=\\sqrt{9^2+12^2}=15$。外心は斜辺 $\\mathrm{BC}$ の中点、垂心は $\\mathrm{A}$ なので $\\mathrm{OH}=\\mathrm{OA}=\\dfrac{15}2$。<br>$\\mathrm{AO}$ は中線だから、$\\mathrm{G}$ は $\\mathrm{AO}$ を $2:1$ に分ける。$\\mathrm{OG}=\\dfrac{15}2\\times\\dfrac13=\\dfrac52$。', show: { mode: 'all', x: -3, y: 4, eq: false, r: false } },
    { level: '発展', q: '座標平面に $\\mathrm{A}(2,4)$、$\\mathrm{B}(0,0)$、$\\mathrm{C}(8,0)$ がある。$\\triangle\\mathrm{ABC}$ の外心 $\\mathrm{O}$、重心 $\\mathrm{G}$、垂心 $\\mathrm{H}$ の座標を求め、$\\mathrm{G}$ が線分 $\\mathrm{OH}$ を $1:2$ に内分することを確かめよ。', hint: '$\\mathrm{O}$ の $x$ 座標は $4$、$\\mathrm{H}$ の $x$ 座標は $2$。残りは $\\mathrm{OA}=\\mathrm{OB}$ と $\\mathrm{BH}\\perp\\mathrm{AC}$ から。',
      a: '$\\mathrm{O}(4,k)$ とおくと $\\mathrm{OB}^2=\\mathrm{OA}^2$ より $16+k^2=4+(k-4)^2$、$k=\\dfrac12$。よって $\\mathrm{O}\\left(4,\\dfrac12\\right)$。<br>$\\mathrm{G}\\left(\\dfrac{10}3,\\dfrac43\\right)$。<br>直線 $\\mathrm{AC}$ の傾きは $-\\dfrac23$ なので、直線 $\\mathrm{BH}$ は $y=\\dfrac32x$。$x=2$ より $\\mathrm{H}(2,3)$。<br>$\\mathrm{OH}$ を $1:2$ に内分する点は $\\left(\\dfrac{2\\cdot4+1\\cdot2}3,\\dfrac{2\\cdot\\frac12+1\\cdot3}3\\right)=\\left(\\dfrac{10}3,\\dfrac43\\right)$ となり、$\\mathrm{G}$ と一致する。' }
  ]
});
})();
