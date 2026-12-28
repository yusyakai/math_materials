(() => {
const { C, num } = MA, M = MA.math['mA-power-point'], R = M.R, DEG = Math.PI / 180;
const C1 = C.main, C2 = C.min, rm = x => `\\mathrm{${x}}`, dot = x => `${rm('P' + x[0])}\\cdot${rm('P' + x[1])}`, TRI = '\\triangle';
const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
/** 円周上の点Xの名前を置く向き。円の外側で、直線の延びる向き e と接線の間の、広い方のまん中。sg: 直線が中心を通るときに選ぶ側 */
const outer = (X, e, sg) => { const n = unit(X), a = Math.atan2(n[0] * e[1] - n[1] * e[0], n[0] * e[0] + n[1] * e[1]), s = Math.abs(a) > 1e-4 ? Math.sign(a) : sg, t = Math.atan2(n[1], n[0]) + (a - s * Math.PI / 2) / 2; return [Math.cos(t), Math.sin(t)]; };
function draw(g, s) {
  const P = [s.d, 0], O = [0, 0], l = M.line(s.d, s.b), m = M.second(s.d), ps = M.pos(s.d), ok = s.sim && M.similar(s.d, s.b), f = g.fs, k = g.kx, touch = l.touch && ps === 2;
  if (ok) { // 相似な三角形。大きい方を先に塗る
    [[P, l.A, m.C, C.gold, .42, l.PA * m.PC], [P, m.D, l.B, C.sub, .16, m.PD * l.PB]].sort((a, b) => b[5] - a[5]).forEach(x => g.poly(x.slice(0, 3), { fill: x[3], fop: x[4], color: 'none' }));
    g.seg(l.A, m.C, { color: C.gold, w: 3 }).seg(m.D, l.B, { color: C.sub, w: 3 });
  }
  g.circle(O, R, { color: C.ink, w: 3 });
  g.line(P, [P[0] + m.u[0], P[1] + m.u[1]], { color: C2, w: 3 }).line(P, [P[0] + l.u[0], P[1] + l.u[1]], { color: C1, w: 3 });
  if (touch && !ok) g.seg(O, P, { color: C.gray, w: 1.8, dash: true }).seg(O, l.B, { color: C.gray, w: 1.8 }).angle(l.B, O, P, { right: true, color: C.gray, r: 20 });
  if (ok) for (const [v, a, b] of [[l.A, P, m.C], [m.D, P, l.B]]) { const q = Math.min(Math.hypot(...sub(v, a)), Math.hypot(...sub(v, b))) * k / g.u; g.angle(v, a, b, { color: C.accent, w: 4, r: MA.clamp(q * .45, 9, 26) }); }
  /* 円周上の点の名前。L の x,y は中心Oから測った px（上が正） */
  const q = M.line(s.d, MA.clamp(s.b, 1, 179)), side = (X, Y) => { const e = sub(X, Y); return Math.sign(X[0] * e[1] - X[1] * e[0]) || 1; }, L = [], gap = 9 * g.u + f * .62;
  const add = (X, Y, t, color, sg) => { const n = touch && X === l.B ? unit(X) : outer(X, unit(sub(X, Y)), sg); L.push({ X, t, color, x: X[0] * k + n[0] * gap, y: X[1] * k + n[1] * gap }); };
  if (touch) add(l.B, l.A, 'T', C1);
  else { if (!l.touch) add(l.B, l.A, 'B', C1, side(q.B, q.A)); if (ps !== 1) add(l.A, l.B, 'A', C1, side(q.A, q.B)); }
  add(m.D, m.C, 'D', C2, 1); if (ps !== 1) add(m.C, m.D, 'C', C2, 1);
  for (let r = 0; r < 3; r++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { // 近い2点の名前は、2点を結ぶ向きに離す
    const a = L[i], b = L[j], w = 1.05 * f - Math.hypot(a.x - b.x, a.y - b.y); if (w <= 0) continue; const e = unit(sub(a.X, b.X)); a.x += e[0] * w / 2; a.y += e[1] * w / 2; b.x -= e[0] * w / 2; b.y -= e[1] * w / 2; }
  const put = (x, y, t, color, bold = true) => g.text(x / k, y / k, t, { fixed: true, anchor: 'm', bold, color });
  g.pt(...O, { r: 4 }); put(-f * .85, -f * .5, 'O', C.ink, false);
  for (const [X, c] of [[m.C, C2], [m.D, C2], [l.A, C1], [l.B, C1]]) g.pt(...X, { color: c, r: 7 });
  L.forEach(a => put(a.x, a.y, a.t, a.color));
  /* Pの名前は、2直線の間のまん中へ。円の内部では左、円周上と外部では右 */
  const w0 = Math.atan2(-m.u[1], -m.u[0]), w1 = Math.atan2(l.u[1], l.u[0]), half = (Math.PI - Math.abs(w0 - w1)) / 2, a = (w0 + w1) / 2 + (ps ? -1 : 1) * Math.PI / 2, D = MA.clamp(.66 * f / Math.max(.1, Math.sin(half)), 9 * g.u + f * .65, 3.4 * f);
  const name = ps !== 1 ? 'P' : l.touch ? 'P=A=B=C' : 'P=A=C', wide = ps !== 1 ? 0 : f * (l.touch ? 2.1 : 1.45);
  g.pt(...P, { color: C.accent, r: 8 }); put(P[0] * k + Math.cos(a) * D + wide, Math.sin(a) * D, name, C.accent);
}
const clampB = (x, y) => y < 0 ? (x < 0 ? 180 : 0) : Math.atan2(y, x) / DEG;
MA.define({
  id: 'mA-power-point', subject: 'A', unit: '図形の性質',
  title: '方べきの定理',
  lead: '点 $\\mathrm{P}$ を通る直線を回すと $\\mathrm{PA}$ と $\\mathrm{PB}$ は変わる。その積がどうなるかを調べる。',
  problem: '半径 $3$ の円 $\\mathrm{O}$ と、$\\mathrm{OP}=d$ の点 $\\mathrm{P}$ がある。$\\mathrm{P}$ を通る2直線が円と $\\mathrm{A},\\ \\mathrm{B}$、$\\mathrm{C},\\ \\mathrm{D}$ で交わるとき、$\\mathrm{PA}\\cdot\\mathrm{PB}$ と $\\mathrm{PC}\\cdot\\mathrm{PD}$ を比べよ。',
  vary: '点 $\\mathrm{B}$（直線 $\\mathrm{AB}$ が回る）と、$\\mathrm{OP}$ の長さ $d$',
  params: [
    { key: 'b', label: '$\\angle\\mathrm{POB}$', name: '点Bの位置', min: 0, max: 180, step: 1, init: 115, marks: [[0, '0°'], [90, '90°'], [180, '180°']], show: v => `${num(v)}^{\\circ}` },
    { key: 'd', label: '$d$', name: 'OPの長さ', min: 1, max: 5, step: .5, init: 1.5, marks: [[3, '円周上'], [5, '5']] },
    { key: 'sim', type: 'toggle', label: '相似な三角形を見る', init: false }
  ],
  plots: [{ ratio: .8, view: { x: [-3.75, 5.75], y: [-3.7, 3.7], equal: true, pad: [4, 4, 4, 4] }, draw,
    handles: s => { const l = M.line(s.d, s.b); return [
      { x: l.A[0], y: l.A[1], name: '点Aを円周上で動かす', move: (x, y, t) => { const [a, b] = unit([x, y]), A = [a * R, b * R], u = unit(sub([t.d, 0], A)), k = A[0] * u[0] + A[1] * u[1]; return { b: clampB(A[0] - 2 * k * u[0], A[1] - 2 * k * u[1]) }; } },
      { x: l.B[0], y: l.B[1], name: '点Bを円周上で動かす', move: (x, y) => ({ b: clampB(x, y) }) },
      { x: s.d, y: 0, name: '点Pを動かす', move: x => ({ d: x }) }]; } }],
  table: (s, on) => {
    const l = M.line(s.d, s.b), m = M.second(s.d), v = (n, x) => `$${rm(n)}=${num(x, 3)}$`, T = l.touch && M.pos(s.d) === 2, note = [];
    if (on('ab') && on('cd')) note.push(T ? `$${rm('PT')}^2=${dot('CD')}$` : `$${dot('AB')}=${dot('CD')}$`);
    if (s.sim) note.push(M.similar(s.d, s.b) ? `$${TRI}${rm(T ? 'PTC' : 'PAC')}$ ∽ $${TRI}${rm(T ? 'PDT' : 'PDB')}$ より $${rm(T ? 'PT' : 'PA')}:${rm('PD')}=${rm('PC')}:${rm(T ? 'PT' : 'PB')}$` : '三角形ができない');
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
  thumb: { d: 5, b: 140 }, thumbPlot: 0
});
})();
