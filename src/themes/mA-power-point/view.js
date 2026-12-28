(() => {
const { C, num, prog } = MA, M = MA.math['mA-power-point'], R = M.R, DEG = Math.PI / 180;
const C1 = C.main, C2 = C.min, rm = x => `\\mathrm{${x}}`, dot = x => `${rm('P' + x[0])}\\cdot${rm('P' + x[1])}`, TRI = '\\triangle';
const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
/** 円周上の点Xの名前を置く向き。円の外側で、直線の延びる向き e と接線の間の、広い方のまん中。sg: 直線が中心を通るときに選ぶ側 */
const outer = (X, e, sg) => { const n = unit(X), a = Math.atan2(n[0] * e[1] - n[1] * e[0], n[0] * e[0] + n[1] * e[1]), s = Math.abs(a) > 1e-4 ? Math.sign(a) : sg, t = Math.atan2(n[1], n[0]) + (a - s * Math.PI / 2) / 2; return [Math.cos(t), Math.sin(t)]; };
const FA = C.gold, FB = C.sub, AP = '#475569', wide = (w, h) => w > h * 1.15, fsz = w => MA.clamp(w / 34, 15, 24);
/** 三角形の頂点の名前：重心から離れる向き */
const vname = (g, T, i, t, col) => { const c = [0, 1].map(k => (T[0][k] + T[1][k] + T[2][k]) / 3), u = unit(sub(T[i], c)); g.text(T[i][0], T[i][1], t, { fixed: true, anchor: 'm', bold: true, color: col, dx: u[0] * g.fs * .95, dy: -u[1] * g.fs * .95 }); };
const angR = (g, v, a, b) => { const q = Math.min(Math.hypot(...sub(v, a)), Math.hypot(...sub(v, b))) * g.kx / g.u; return MA.clamp(q * .42, 8, 26); };
const twin = (g, v, a, b) => { const r = angR(g, v, a, b); g.angle(v, a, b, { color: AP, w: 2.4, r }).angle(v, a, b, { color: AP, w: 2.4, r: r * .72 }); };
/** 取り出した2つの三角形と、辺の比の式 */
function pulled(g, s, l, T) {
  const st = s.st, u = prog(st, 4) === 1 ? 1 : MA.clamp(st - 3, 0, 1), W = wide(g.w, g.h), pl = M.place(s.d, s.b, W), [t1, t2] = M.pair(s.d, s.b), V = [M.moved(t1, pl.at[0], u), M.moved(t2, pl.at[1], u)], done = u === 1, n = Math.ceil(st - 1e-6), f = g.fs, A = T ? 'T' : 'A', B = T ? 'T' : 'B';
  const N = [['P', A, 'C'], ['P', 'D', B]], K = [[C1, C2], [C2, C1]], F = [FA, FB];
  V.forEach((q, i) => { const w = n >= 5 ? 7 : 4;
    if (!done) M.moved([t1, t2][i], pl.at[i], 1).forEach((p, k, z) => g.seg(p, z[(k + 1) % 3], { color: F[i], w: 1.8, dash: true, op: .7 }));
    g.poly(q, { fill: F[i], fop: .32, color: 'none' }).seg(q[1], q[2], { color: F[i], w: 3.4 }).seg(q[0], q[1], { color: K[i][0], w }).seg(q[0], q[2], { color: K[i][1], w });
    const kk = [q[1], q[2]].map(p => Math.hypot(...sub(p, q[0])) * g.kx); if (Math.min(...kk) < 10) return;
    if (Math.abs(q[2][0] - q[0][0]) + Math.abs(q[2][1] - q[0][1]) > .1) { g.angle(q[1], q[0], q[2], { color: C.accent, w: 4, r: angR(g, q[1], q[0], q[2]) }); twin(g, q[0], q[1], q[2]); }
    if (!done) return; const c = [0, 1].map(k => (q[0][k] + q[1][k] + q[2][k]) / 3);
    N[i].forEach((t, k) => vname(g, q, k, t, k === 0 ? C.accent : K[i][k - 1]));
    if (n >= 5) { if (kk[0] > f * 2.2) g.side(q[0], q[1], 'P' + N[i][1], { from: c, color: K[i][0], bold: true }); if (kk[1] > f * 2.2) g.side(q[0], q[2], 'P' + N[i][2], { from: c, color: K[i][1], bold: true }); }
  });
  if (n < 5 || st < 4.5) return; // 比の式：図の下。外側どうし・内側どうしを結ぶ
  const x = (pl.box[0] + pl.box[2]) / 2, y = pl.box[1], dy = f * 3.1, tk = [['P' + A, C1, -4.2], [':', C.ink, -2.8], ['PD', C2, -1.5], ['=', C.ink, 0], ['PC', C2, 1.5], [':', C.ink, 2.8], ['P' + B, C1, 4.2]];
  for (const [t, c, k] of tk) g.text(x, y, t, { fixed: true, anchor: 'm', bold: true, color: c, dx: k * f, dy, size: 1.15 });
  const v = prog(st, 6); if (v > 0) for (const [k, c, z] of [[4.2, C1, 1.7], [1.5, C2, .8]]) { const X = q => g.ux(g.X(x) + q * f), Y = q => g.uy(g.Y(y) + dy + f * (.8 + q)); g.param(q => [X(-k * Math.cos(q)), Y(z * Math.sin(q))], { from: 0, to: Math.PI * v, color: c, w: 3.4, n: 40 }); }
}
function draw(g, s) {
  const P = [s.d, 0], O = [0, 0], l = M.line(s.d, s.b), m = M.second(s.d), ps = M.pos(s.d), sim = M.similar(s.d, s.b), st = sim ? s.st : 0, f = g.fs, k = g.kx, touch = l.touch && ps === 2, p1 = prog(st, 1), p2 = prog(st, 2), p3 = prog(st, 3), out = MA.clamp((st - 3) * 4, 0, 1), why = p2 * (1 - p3), R1 = M.reason(s.d, s.b);
  if (p1 > 0) { // 相似な三角形。大きい方を先に塗る
    const far = 1 - out * .72;
    [[P, l.A, m.C, FA, .42, l.PA * m.PC], [P, m.D, l.B, FB, .16, m.PD * l.PB]].sort((a, b) => b[5] - a[5]).forEach(x => g.poly(x.slice(0, 3), { fill: x[3], fop: x[4] * p1 * far, color: 'none' }));
    if (why > 0 && R1 === 'quad') g.poly([l.A, l.B, m.D, m.C], { fill: C.accent, fop: .14 * why, color: C.accent, w: 4, op: why });
    const to = (a, b) => a.map((v, i) => v + (b[i] - v) * p1); g.seg(l.A, to(l.A, m.C), { color: FA, w: 3.4 }).seg(m.D, to(m.D, l.B), { color: FB, w: 3.4 });
  }
  g.circle(O, R, { color: C.ink, w: 3 });
  const ln = (u, c) => out > 0 ? null : g.line(P, [P[0] + u[0], P[1] + u[1]], { color: c, w: 3 }); ln(m.u, C2); ln(l.u, C1);
  if (out > 0) for (const [a, b, c] of [[m.C, m.D, C2], [l.A, l.B, C1]]) { const q = [P, a, b].sort((x, y) => (x[0] - y[0]) * (b[0] - a[0]) + (x[1] - y[1]) * (b[1] - a[1])); touch && c === C1 ? g.seg(P, a, { color: c, w: 2.6 }) : g.seg(q[0], q[2], { color: c, w: 2.6 }); }
  if (touch && st < 1) g.seg(O, P, { color: C.gray, w: 1.8, dash: true }).seg(O, l.B, { color: C.gray, w: 1.8 }).angle(l.B, O, P, { right: true, color: C.gray, r: 20 });
  if (why > 0 && R1 !== 'quad') { const [a, b] = M.arcBC(s.d, s.b); g.arc(O, R, a, b, { color: C.accent, w: 9, op: why }); }
  if (p2 > 0) for (const [v, a, b] of [[l.A, P, m.C], [m.D, P, l.B]]) g.angle(v, a, b, { color: C.accent, w: 4, op: p2, r: angR(g, v, a, b) });
  if (p3 > .02) for (const [a, b] of [[l.A, m.C], [m.D, l.B]]) twin(g, P, a, b);
  /* 円周上の点の名前。L の x,y は中心Oから測った px（上が正） */
  const q = M.line(s.d, MA.clamp(s.b, 1, 179)), side = (X, Y) => { const e = sub(X, Y); return Math.sign(X[0] * e[1] - X[1] * e[0]) || 1; }, L = [], gap = 9 * g.u + f * .62;
  const add = (X, Y, t, color, sg) => { const n = touch && X === l.B ? unit(X) : outer(X, unit(sub(X, Y)), sg); L.push({ X, t, color, x: X[0] * k + n[0] * gap, y: X[1] * k + n[1] * gap }); };
  if (touch) add(l.B, l.A, 'T', C1);
  else { if (!l.touch) add(l.B, l.A, 'B', C1, side(q.B, q.A)); if (ps !== 1) add(l.A, l.B, 'A', C1, side(q.A, q.B)); }
  add(m.D, m.C, 'D', C2, 1); if (ps !== 1) add(m.C, m.D, 'C', C2, 1);
  for (let r = 0; r < 3; r++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { // 近い2点の名前は、2点を結ぶ向きに離す
    const a = L[i], b = L[j], w = 1.05 * f - Math.hypot(a.x - b.x, a.y - b.y); if (w <= 0) continue; const e = unit(sub(a.X, b.X)); a.x += e[0] * w / 2; a.y += e[1] * w / 2; b.x -= e[0] * w / 2; b.y -= e[1] * w / 2; }
  const put = (x, y, t, color, bold = true) => g.text(x / k, y / k, t, { fixed: true, anchor: 'm', bold, color });
  if (!out) { g.pt(...O, { r: 4 }); put(-f * .85, -f * .5, 'O', C.ink, false); }
  for (const [X, c] of [[m.C, C2], [m.D, C2], [l.A, C1], [l.B, C1]]) g.pt(...X, { color: c, r: 7 });
  L.forEach(a => put(a.x, a.y, a.t, a.color));
  /* Pの名前は、2直線の間のまん中へ。円の内部では左、円周上と外部では右 */
  const w0 = Math.atan2(-m.u[1], -m.u[0]), w1 = Math.atan2(l.u[1], l.u[0]), half = (Math.PI - Math.abs(w0 - w1)) / 2, a = (w0 + w1) / 2 + (ps ? -1 : 1) * Math.PI / 2, D = out && ps === 2 ? 9 * g.u + f * .65 : MA.clamp(.66 * f / Math.max(.1, Math.sin(half)), 9 * g.u + f * .65, 3.4 * f);
  const name = ps !== 1 ? 'P' : l.touch ? 'P=A=B=C' : 'P=A=C', wd = ps !== 1 ? 0 : f * (l.touch ? 2.1 : 1.45);
  g.pt(...P, { color: C.accent, r: 8 }); put(P[0] * k + Math.cos(a) * D + wd, Math.sin(a) * D, name, C.accent);
  if (st > 3) pulled(g, s, l, touch);
}
const V0 = [-3.75, -3.7, 5.75, 3.7];
function view(s, w, h) { // 取り出す段階では、円の横（スマホは下）に並べた三角形まで入るように引く
  const eq = { equal: true, pad: [4, 4, 4, 4] }; if (s.st <= 3 || !M.similar(s.d, s.b)) return { x: [V0[0], V0[2]], y: [V0[1], V0[3]], ...eq };
  const W = wide(w, h), pl = M.place(s.d, s.b, W), b = pl.all, f = fsz(w), q = [f * 2, f * 1.8, f * 2, W ? f * 1.8 : f * 6.2], k = Math.min((w - q[0] - q[2]) / (b[2] - b[0]), (h - q[1] - q[3]) / (b[3] - b[1])), t = [b[0] - q[0] / k, b[1] - q[3] / k, b[2] + q[2] / k, b[3] + q[1] / k], u = prog(s.st, 4, 0, .5), z = V0.map((v, i) => v + (t[i] - v) * u);
  if (W) z[1] = Math.min(z[1], V0[1] + (pl.box[1] - f * 6 / k - V0[1]) * u);
  const dn = Math.max(...M.pair(s.d, s.b).map((q, i) => q.s < 0 ? q.h - (pl.at[i][1] - pl.box[1]) : 0)), low = prog(s.st, 4, .1, .4) * (1 - prog(s.st, 4, .7, 1)); z[1] = Math.min(z[1], z[1] + (pl.box[1] - dn - f / k - z[1]) * low); // 裏返す前の下向きの三角形も入れる
  return { x: [z[0], z[2]], y: [z[1], z[3]], ...eq };
}
const STEPS = s => { const ps = M.pos(s.d); if (ps === 1) return Array(7).fill('$\\mathrm{P}$ が円周上にあると $\\mathrm{PA}=0,\\ \\mathrm{PC}=0$。積はどちらも $0$ で、三角形はできない。');
  const r = M.reason(s.d, s.b), T = r === 'tan', A = T ? 'T' : 'A', B = T ? 'T' : 'B', t1 = `$${TRI}${rm('P' + A + 'C')}$`, t2 = `$${TRI}${rm('PD' + B)}$`, an = x => `\\angle${rm(x)}`, eA = `$${an('P' + A + 'C')}=${an('PD' + B)}$`;
  return [T ? '直線を回して、円に接したところ。$\\mathrm{PT}^2$ と $\\mathrm{PC}\\cdot\\mathrm{PD}$ を比べる。' : '直線 $\\mathrm{AB}$ を回すと、$\\mathrm{PA}$ も $\\mathrm{PB}$ も変わる。では、積は？',
    T ? `$\\mathrm{T}$ と $\\mathrm{C}$、$\\mathrm{D}$ と $\\mathrm{T}$ を結ぶ。${t1} と ${t2} ができる。` : `$\\mathrm{A}$ と $\\mathrm{C}$、$\\mathrm{D}$ と $\\mathrm{B}$ を結ぶ。${t1} と ${t2} ができる。`,
    { arc: `どちらも弧 $\\mathrm{BC}$ に対する円周角だから ${eA}`, quad: `四角形 $\\mathrm{ABDC}$ は円に内接する。外角は、向かい合う内角に等しいから ${eA}`, tan: `接線と弦のつくる角は、弧 $\\mathrm{TC}$ に対する円周角に等しいから ${eA}` }[r],
    `$\\mathrm{P}$ の角は${ps ? '共通' : '対頂角で等しい'}。2組の角が等しいから ${t1} ∽ ${t2}`,
    `2つを取り出し、片方を裏返して向きをそろえる。$\\mathrm{P}$ と $\\mathrm{P}$、$${rm(A)}$ と $\\mathrm{D}$、$\\mathrm{C}$ と $${rm(B)}$ が対応する。`,
    `対応する辺の比は等しい。下の辺の比 $${rm('P' + A)}:\\mathrm{PD}$ と、$\\mathrm{P}$ から出るもう1つの辺の比 $\\mathrm{PC}:${rm('P' + B)}$`,
    T ? '外側どうし、内側どうしをかけると $\\mathrm{PT}^2=\\mathrm{PC}\\cdot\\mathrm{PD}$' : `外側どうし（青）、内側どうし（緑）をかけると $${dot('AB')}=${dot('CD')}$。直線を回しても変わらない。`];
};
const clampB = (x, y) => y < 0 ? (x < 0 ? 180 : 0) : Math.atan2(y, x) / DEG;
MA.define({
  id: 'mA-power-point', subject: 'A', unit: '図形の性質',
  title: '方べきの定理',
  lead: '点 $\\mathrm{P}$ を通る直線を回すと $\\mathrm{PA}$ と $\\mathrm{PB}$ は変わる。その積がどうなるかを調べる。',
  problem: '半径 $3$ の円 $\\mathrm{O}$ と、$\\mathrm{OP}=d$ の点 $\\mathrm{P}$ がある。$\\mathrm{P}$ を通る2直線が円と $\\mathrm{A},\\ \\mathrm{B}$、$\\mathrm{C},\\ \\mathrm{D}$ で交わるとき、$\\mathrm{PA}\\cdot\\mathrm{PB}$ と $\\mathrm{PC}\\cdot\\mathrm{PD}$ を比べよ。',
  vary: '点 $\\mathrm{B}$（直線 $\\mathrm{AB}$ が回る）と、$\\mathrm{OP}$ の長さ $d$',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS },
    { key: 'b', label: '$\\angle\\mathrm{POB}$', name: '点Bの位置', min: 0, max: 180, step: 1, init: 115, marks: [[0, '0°'], [90, '90°'], [180, '180°']], show: v => `${num(v)}^{\\circ}` },
    { key: 'd', label: '$d$', name: 'OPの長さ', min: 1, max: 5, step: .5, init: 1.5, marks: [[3, '円周上'], [5, '5']] }
  ],
  plots: [{ ratio: 1, view, draw,
    handles: s => { const l = M.line(s.d, s.b); return [
      { x: l.A[0], y: l.A[1], name: '点Aを円周上で動かす', move: (x, y, t) => { const [a, b] = unit([x, y]), A = [a * R, b * R], u = unit(sub([t.d, 0], A)), k = A[0] * u[0] + A[1] * u[1]; return { b: clampB(A[0] - 2 * k * u[0], A[1] - 2 * k * u[1]) }; } },
      { x: l.B[0], y: l.B[1], name: '点Bを円周上で動かす', move: (x, y) => ({ b: clampB(x, y) }) },
      { x: s.d, y: 0, name: '点Pを動かす', move: x => ({ d: x }) }]; } }],
  table: (s, on) => {
    const l = M.line(s.d, s.b), m = M.second(s.d), v = (n, x) => `$${rm(n)}=${num(x, 3)}$`, T = l.touch && M.pos(s.d) === 2, note = [];
    if (on('ab') && on('cd')) note.push(T ? `$${rm('PT')}^2=${dot('CD')}$` : `$${dot('AB')}=${dot('CD')}$`);
    return { rows: [
      T ? [v('PT', l.PB), { calc: 'ab', label: `$${rm('PT')}^2$`, value: `$${num(l.prod)}$` }] : [v('PA', l.PA) + '<br>' + v('PB', l.PB), { calc: 'ab', label: `$${dot('AB')}$`, value: `$${num(l.prod)}$` }],
      [v('PC', m.PC) + '<br>' + v('PD', m.PD), { calc: 'cd', label: `$${dot('CD')}$`, value: `$${num(m.prod)}$` }]], note: note.join('<br>') };
  },
  cases: s => { const p = M.pos(s.d), t = M.line(s.d, s.b).touch; return { groups: [{ title: '$\\mathrm{P}$ の位置', items: [
    { when: '円の内部', then: '$\\mathrm{P}$ は弦 $\\mathrm{AB}$ の上', on: p === 0 }, { when: '円周上', then: '$\\mathrm{P}$ と $\\mathrm{A}$ が重なる', on: p === 1 },
    { when: '円の外部', then: '$\\mathrm{P}$ は弦 $\\mathrm{AB}$ の延長の上', on: p === 2 && !t }, { when: '円の外部（接線）', then: '$\\mathrm{A}$ と $\\mathrm{B}$ が接点 $\\mathrm{T}$ で重なる', on: p === 2 && t }] }] }; },
  points: [
    '<b>方べきの定理</b>：$\\mathrm{PA}\\cdot\\mathrm{PB}=\\mathrm{PC}\\cdot\\mathrm{PD}$（$\\mathrm{P}$ が円の内部でも外部でも）',
    '$\\triangle\\mathrm{PAC}$ ∽ $\\triangle\\mathrm{PDB}$ から $\\mathrm{PA}:\\mathrm{PD}=\\mathrm{PC}:\\mathrm{PB}$',
    '$\\mathrm{P}$ が外部にあり、$\\mathrm{PT}$ が接線のとき $\\mathrm{PC}\\cdot\\mathrm{PD}=\\mathrm{PT}^2$',
    '一定の値は $|\\mathrm{OP}^2-r^2|$。長さはどれも<b>$\\mathrm{P}$ から</b>測る。'
  ],
  exercises: [
    { level: '基本', q: '円の2つの弦 $\\mathrm{AB},\\ \\mathrm{CD}$ が円の内部の点 $\\mathrm{P}$ で交わっている。$\\mathrm{PA}=4,\\ \\mathrm{PB}=6,\\ \\mathrm{PC}=3$ のとき、$\\mathrm{PD}$ の長さを求めよ。', hint: '4つの長さはすべて $\\mathrm{P}$ から測られている。',
      a: '$\\mathrm{PA}\\cdot\\mathrm{PB}=\\mathrm{PC}\\cdot\\mathrm{PD}$ より $4\\times6=3\\,\\mathrm{PD}$。よって $\\mathrm{PD}=8$。' },
    { level: '基本', q: '円の外部の点 $\\mathrm{P}$ を通る2直線が、円とそれぞれ $\\mathrm{P}$ に近い方から $\\mathrm{A},\\ \\mathrm{B}$ と $\\mathrm{C},\\ \\mathrm{D}$ で交わっている。$\\mathrm{PA}=3,\\ \\mathrm{AB}=9,\\ \\mathrm{PC}=4$ のとき、$\\mathrm{CD}$ の長さを求めよ。', hint: '$\\mathrm{AB}$ は $\\mathrm{P}$ から測った長さではない。先に $\\mathrm{PB}$ を求める。',
      a: '$\\mathrm{PB}=3+9=12$。$3\\times12=4\\,\\mathrm{PD}$ より $\\mathrm{PD}=9$。よって $\\mathrm{CD}=9-4=5$。' },
    { level: '標準', q: '半径 $7$ の円 $\\mathrm{O}$ の外部に、$\\mathrm{OP}=11$ となる点 $\\mathrm{P}$ がある。$\\mathrm{P}$ を通る直線が円と $\\mathrm{P}$ に近い方から $\\mathrm{A},\\ \\mathrm{B}$ で交わり、$\\mathrm{PA}=\\mathrm{AB}$ となった。$\\mathrm{PA}$ の長さと、$\\mathrm{P}$ から引いた接線の長さ $\\mathrm{PT}$ を求めよ。', hint: '$\\mathrm{PA}=x$ とおくと $\\mathrm{PB}=2x$。',
      a: '積の値は $\\mathrm{OP}^2-r^2=121-49=72$。$\\mathrm{PA}=x$ とおくと $x\\cdot2x=72$ より $x^2=36$、$x>0$ だから $\\mathrm{PA}=6$。<br>$\\mathrm{PT}^2=72$ より $\\mathrm{PT}=6\\sqrt2$。' },
    { level: '標準', q: '半径 $8$ の円 $\\mathrm{O}$ の内部に、$\\mathrm{OP}=4$ となる点 $\\mathrm{P}$ がある。$\\mathrm{P}$ を通る長さ $14$ の弦 $\\mathrm{AB}$ を引くとき、$\\mathrm{PA}$ の長さを求めよ。ただし $\\mathrm{PA}<\\mathrm{PB}$ とする。', hint: '$\\mathrm{PA}$ と $\\mathrm{PB}$ の和と積が分かる。',
      a: '$\\mathrm{PA}+\\mathrm{PB}=14$、$\\mathrm{PA}\\cdot\\mathrm{PB}=8^2-4^2=48$。$\\mathrm{PA}=x$ とおくと $x(14-x)=48$、$(x-6)(x-8)=0$。$\\mathrm{PA}<\\mathrm{PB}$ より $\\mathrm{PA}=6$。' },
    { level: '発展', q: '2点 $\\mathrm{A},\\ \\mathrm{B}$ で交わる2つの円に、共通接線を1本引き、接点を $\\mathrm{S},\\ \\mathrm{T}$ とする。直線 $\\mathrm{AB}$ と $\\mathrm{ST}$ の交点 $\\mathrm{M}$ が線分 $\\mathrm{AB}$ の $\\mathrm{A}$ の側の延長上にあり、$\\mathrm{MA}=4,\\ \\mathrm{AB}=5$ であるとき、$\\mathrm{ST}$ の長さを求めよ。', hint: '点 $\\mathrm{M}$ について、それぞれの円で方べきの定理を使う。',
      a: '一方の円で $\\mathrm{MS}^2=\\mathrm{MA}\\cdot\\mathrm{MB}$、もう一方の円で $\\mathrm{MT}^2=\\mathrm{MA}\\cdot\\mathrm{MB}$。右辺が同じだから $\\mathrm{MS}=\\mathrm{MT}$ で、$\\mathrm{M}$ は $\\mathrm{ST}$ の中点である。$\\mathrm{MA}\\cdot\\mathrm{MB}=4\\times9=36$ より $\\mathrm{MS}=\\mathrm{MT}=6$、$\\mathrm{ST}=12$。' }
  ],
  thumb: { d: 5, b: 140, st: 1 }, thumbPlot: 0
});
})();
