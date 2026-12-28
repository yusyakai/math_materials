(() => {
const { C, num } = MA, M = MA.math['m1-sine-rule'], RAD = Math.PI / 180;
const T = s => M.tri(s.a, s.d, s.R), U = s => M.ssa(s.k, s.e), dt = v => `${num(v, 1)}^\\circ`;
const circ = s => s.mode === 'circle', CA = C.accent, CP = C.sub, sn = v => Math.sin(v * RAD);
const uni = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
/** 円の外に名前を置く */
const name = (g, R, t, th, col, wide = 0) => { const r = R + g.fs * (1.15 + wide * Math.abs(Math.cos(th * RAD))) / g.kx; g.text(r * Math.cos(th * RAD), r * Math.sin(th * RAD), t, { fixed: true, anchor: 'm', color: col, bold: true, size: 1.1 }); };
/** 候補の場所を決まった順に見て、線（segs）にもほかの文字にも当たらない最初の場所に文字を置く。どこも空いていなければ書かない */
function free(g, t, spots, segs, col, w) {
  const f = g.fs, hw = w * f / 2 + 4 * g.u, hh = f * .42 + 4 * g.u;
  const hit = (x, y) => segs.some(([p, q]) => { const a = [g.X(p[0]), g.Y(p[1])], b = [g.X(q[0]), g.Y(q[1])], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3) + 1; for (let i = 0; i <= n; i++) if (Math.abs(a[0] + (b[0] - a[0]) * i / n - x) < hw && Math.abs(a[1] + (b[1] - a[1]) * i / n - y) < hh) return true; return false; });
  const lab = (x, y) => (g.fixedLab || []).some(l => Math.abs(l.px - x) < hw + f * .4 * l.t.length && Math.abs(l.py - y) < hh + f * .5);
  const s = spots.find(([x, y]) => !hit(g.X(x), g.Y(y)) && !lab(g.X(x), g.Y(y))); if (s) g.text(s[0], s[1], t, { fixed: true, anchor: 'm', color: col, bold: true });
}
function drawCircle(g, s) {
  const r = T(s), { A, B, C: Q, P, R, kind } = r, none = kind === 'none', f = g.fs, cx = f / g.kx, dia = s.dia && kind !== 'right' && s.a < 2 * R;
  g.circle([0, 0], R, { color: '#64748b', w: 2.6 });
  if (dia) g.poly([B, Q, P], { fill: CP, fop: .14, color: 'none' }).seg(Q, P, { color: CP, w: 4 }).seg(B, P, { color: CP, w: 4 });
  if (!none) g.poly([A, B, Q], { fill: C.main, fop: dia ? .05 : .09, color: 'none' }).seg(A, Q, { color: C.main, w: dia ? 2.4 : 5 }).seg(A, B, { color: C.min, w: dia ? 2.4 : 5 });
  g.seg(B, Q, { color: C.max, w: 6 });
  const mark = (V, p, q, col) => { const u = uni(V, p), v = uni(V, q), L = M.dist(V, p), l = M.dist(V, q), h = L * l * Math.abs(u[0] * v[1] - u[1] * v[0]) / M.dist(p, q), z = Math.min(28, Math.min(L, l) * .45 * g.kx / g.u, h * .62 * g.kx / g.u); if (z > 7) g.angle(V, p, q, { color: col, w: 3, r: z, right: Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-9 }); };
  if (!none) { mark(A, B, Q, C.max); if (!dia) { mark(B, Q, A, C.main); mark(Q, A, B, C.min); } }
  if (dia) { mark(Q, B, P, CP); mark(P, B, Q, kind === 'obtuse' ? CP : C.max); }
  // 辺の文字はいつも三角形の外側。円までのすき間に入らないときは円の外に出す
  const lab = (p, q, In, t, col) => {
    const u = uni(p, q), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = M.dist(p, q), l = Math.hypot(...m); let n = [-u[1], u[0]]; if (n[0] * (In[0] - m[0]) + n[1] * (In[1] - m[1]) > 0) n = [-n[0], -n[1]];
    const sag = (n[0] * m[0] + n[1] * m[1] >= 0 ? R - l : R + l) * g.kx, inside = sag > 9 * g.u + f * (.6 * Math.abs(n[0]) + .84 * Math.abs(n[1]));
    if (inside ? L > cx * 1.8 : Math.asin(Math.min(1, L / 2 / R)) * R > cx * 1.75) g.side(p, q, t, { from: In, color: col, bold: true, size: 1.1, gap: inside ? 5 * g.u : sag + 6 * g.u });
  };
  lab(B, Q, none ? [0, 99] : A, 'a', C.max);
  if (!none && !dia) { lab(A, Q, B, 'b', C.main); lab(A, B, Q, 'c', C.min); }
  // 頂点の名前は円の外。A が B・C・A′ に近いときは円周にそって離す
  const deg = k => k * cx / R / RAD, gap = deg(1.65), dC = s.d - r.toC, dB = s.d > 0 ? s.d - 180 : s.d + 180; let ta = r.tA;
  if (Math.abs(dC) < gap) ta = r.tC + (dC < 0 ? gap : -gap); else if (Math.abs(dB) < gap) ta = r.tB - Math.sign(dB) * gap;
  const top = dia && s.d === 0, nm = none ? 'A=C' : top ? 'A=A′' : 'A';
  name(g, R, 'B', r.tB, C.main); if (!none) name(g, R, 'C', r.tC, C.min);
  if (dia && !top) { const e = deg(1.9); if (Math.abs(s.d) < e) { if (s.d < 0) ta = r.tP + e; else if (Math.abs(dC) >= gap) ta = r.tP - e; } g.pt(...P, { r: 6, color: CP }); name(g, R, 'A′', r.tP, CP, .3); }
  name(g, R, nm, ta, C.max, nm.length > 1 ? .3 * nm.length : 0);
  g.pt(...B, { r: 6 }).pt(...Q, { r: 6 }).pt(...A, { r: 10, color: CA }).pt(0, 0, { r: 5, color: dia ? CP : C.gray });
  // O と 2R は、辺に当たらない所に置く
  const segs = none ? [[B, Q]] : [[A, B], [A, Q], [B, Q]]; if (dia) segs.push([B, P], [Q, P]);
  const v = uni(B, P), n = [-v[1], v[0]], k = 1.15 * cx;
  const on = (t, e, w) => { const c = 2 * t - 1, d = e * cx * (.8 + .5 * w * Math.abs(n[0])); return [P[0] * c + n[0] * d, P[1] * c + n[1] * d]; };
  free(g, 'O', dia ? [on(.5, 1, .8), on(.5, -1, .8)] : [[0, -k], [0, k], [k, 0], [-k, 0]], segs, dia ? CP : C.gray, .72);
  if (dia) free(g, '2R', [on(.74, 1, 1.3), on(.28, -1, 1.3), on(.28, 1, 1.3), on(.7, -1, 1.3)], segs, CP, 1.25);
}
/** 有効数字4けた。きりのよい値はそのまま */
const four = v => { const d = Math.max(0, 3 - Math.floor(Math.log10(v) + 1e-12)), z = MA.round(v, d); return Math.abs(v - z) < 1e-9 ? `=${num(z, d)}` : `\\fallingdotseq ${z.toFixed(d)}`; };
/** 角の印と大きさ（三角形の個数の図） */
function ang(g, V, p, q, t, o = {}) {
  g.angle(V, p, q, { color: o.color || CA, r: o.r || 28, w: 2.8 }); if (!t) return;
  const u = uni(V, p), v = uni(V, q), l = uni([0, 0], [u[0] + v[0], u[1] + v[1]]), k = ((o.r || 28) * g.u + g.fs * 1.2) / g.kx; g.text(V[0] + l[0] * k, V[1] + l[1] * k, t, { fixed: true, anchor: 'm', color: o.color || CA, bold: true });
}
const side = (g, p, q, In, t, col, at = .5) => g.side(p, q, t, { from: In, at, color: col, bold: true });
const cols = [C.main, C.sub];
function drawSsa(g, s) {
  const r = U(s), A = [0, 0], far = [g.x1 + 1, 0];
  g.seg([g.x0 - 1, 0], A, { color: C.gray, w: 1.8, dash: true }).seg(A, far, { color: C.ink, w: 3 });
  g.circle(r.C, r.a, { color: C.max, w: 3 }).seg(r.C, [r.m, 0], { color: C.gray, w: 1.8, dash: true }).angle([r.m, 0], r.C, [r.m + 1, 0], { right: true, color: C.gray, r: 18, w: 1.8 });
  r.sols.forEach((q, i) => g.poly([A, r.C, [q.c, 0]], { fill: cols[i], fop: .13, color: 'none' }));
  g.seg(A, r.C, { color: C.ink, w: 4.5 }); ang(g, A, r.C, [1, 0], r.T > 90 ? '150°' : '', { r: 34 }); if (r.T < 90) g.text(0, 0, '30°', { fixed: true, anchor: 'r', dx: -6 * g.u, dy: -g.fs * .9, color: CA, bold: true }); // 細い角の中では辺と重なるので外に書く
  r.sols.forEach((q, i) => { g.seg(r.C, [q.c, 0], { color: C.max, w: 4.5 }).pt(q.c, 0, { r: 9, color: cols[i], label: r.n > 1 ? `B_{${i + 1}}` : 'B', bold: true, dir: 's' }); });
  r.out.forEach(c => { if (c > g.x0 && c < -.5) g.seg(r.C, [c, 0], { color: C.gray, w: 1.8, dash: true }).pt(c, 0, { r: 7, open: true, color: C.gray, label: '×', dir: 's' }); });
  if (!r.n) g.seg(r.C, [r.m, r.h - r.a], { color: C.max, w: 4.5 });
  const e = r.n ? [r.sols[0].c, 0] : [r.m, r.h - r.a]; if (r.a * g.kx > g.fs * 2) side(g, r.C, e, r.n ? A : [r.m - (r.T > 90 ? -9 : 9), 0], 'a', C.max, r.n ? .5 : .55);
  side(g, A, r.C, [0, r.T > 90 ? 9 : -9], '8', C.ink, .5);
  g.text(...A, 'A', { fixed: true, anchor: 'm', dx: -.55 * g.fs - 2, dy: g.fs * .95, bold: true }).pt(...A, { r: 6 }).pt(...r.C, { r: 6, label: 'C', bold: true, dir: 'n', keep: true });
}
function drawOut(g, s) {
  const r = U(s), dx = r.T > 90 ? 9 : 0;
  (r.T > 90 ? [0] : [0, 1]).forEach(i => { // ∠A が鈍角なら三角形は1つまでなので、1つだけを大きくかく
    const y = i ? 0 : 7.3, q = r.sols[i]; if (i) g.seg([g.x0, 6], [g.x1, 6], { color: '#cbd5e1', w: 1.5 });
    g.text(g.x0, y + (r.T > 90 ? 5.9 : 4.7), q ? (r.T > 90 ? '三角形は1つ' : `${i + 1}つ目`) : i ? '2つ目はない' : '三角形はできない', { fixed: true, anchor: 'l', dx: 6, color: q ? cols[i] : C.gray, bold: !!q });
    if (!q) return; const A = [dx, y], K = [r.m + dx, r.h + y], B = [q.c + dx, y];
    g.poly([A, K, B], { fill: cols[i], fop: .14, color: C.ink, w: 3.6 }).seg(K, B, { color: C.max, w: 4.5 }).seg(A, B, { color: cols[i], w: 4.5 });
    const sm = Math.min(1, Math.max(.35, q.c * g.kx / (60 * g.u))); ang(g, A, K, B, '', { r: 26 * sm });
    if (Math.abs(q.B - 90) < 1e-7) g.angle(B, K, A, { right: true, color: cols[i], r: 24, w: 2.8 }); else g.angle(B, K, A, { color: cols[i], r: 22 * sm, w: 2.8 });
    g.text(...B, r.n > 1 ? `B_{${i + 1}}` : 'B', { fixed: true, anchor: i || r.T > 90 ? 'l' : 'r', dx: (i || r.T > 90 ? 4 : 10) * g.u, dy: g.fs * 1.05, color: cols[i], bold: true });
    g.text(...A, 'A', { fixed: true, anchor: 'r', dx: -8 * g.u, dy: r.T > 90 ? g.fs * .9 : 0, color: C.ink, bold: true }).text(...K, 'C', { fixed: true, dy: -g.fs * .9, color: C.ink, bold: true });
    if (q.c * g.kx > g.fs * 5) g.text((A[0] + B[0]) / 2 - (i ? 0 : g.fs / g.kx), y, 'c', { fixed: true, dy: g.fs * 1.05, color: cols[i] });
    side(g, K, B, A, 'a', C.max); side(g, A, K, r.T > 90 ? [dx, y + 9] : B, '8', C.ink);
  });
}
MA.define({
  id: 'm1-sine-rule', subject: '1', unit: '図形と計量',
  title: '正弦定理と外接円',
  lead: '辺 $\\mathrm{BC}$ と外接円はそのままで、頂点 $\\mathrm{A}$ を<b>円周にそって</b>動かそう。三角形の形が変わっても、変わらないものは何だろう。',
  problem: s => circ(s) ? '半径 $R$ の円に内接する $\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{BC}=a$ を固定し、頂点 $\\mathrm{A}$ を円周上で動かす。$\\dfrac{a}{\\sin A},\\ \\dfrac{b}{\\sin B},\\ \\dfrac{c}{\\sin C}$ を求めよ。' : `$\\triangle\\mathrm{ABC}$ で $\\angle\\mathrm{A}=${s.k}^\\circ,\\ b=8$ とする。この三角形は何個できるか。$a$ の値で場合分けして答えよ。`,
  vary: s => circ(s) ? '頂点 $\\mathrm{A}$ の位置、$a$（弦 $\\mathrm{BC}$ の長さ。$a\\leqq 2R$）、$R$（円の半径）' : '$a$（$\\mathrm{C}$ を中心とする円の半径）を $1$ から $10$ まで',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '問い', init: 'circle', options: [['circle', '外接円'], ['ssa', '三角形の個数']] },
    { key: 'd', label: '$\\mathrm{A}$ の位置', name: 'Aの位置', min: -170, max: 170, step: 5, init: -50, marks: [[0, 'BAが直径']], show: v => `${v}^\\circ`, when: circ },
    { key: 'a', label: '$a=\\mathrm{BC}$', name: 'a', min: 3, max: 12, step: .5, init: 6, marks: [3, 6, 9, 12], when: circ },
    { key: 'R', label: '$R$', name: '半径R', min: 3, max: 6, step: .5, init: 5, marks: [3, 4, 5, 6], when: circ },
    { key: 'dia', type: 'toggle', label: '直径 $\\mathrm{BA\'}$ を引く', init: false, when: circ },
    { key: 'e', label: '$a=\\mathrm{BC}$', name: 'a', min: 1, max: 10, step: .5, init: 5.5, marks: [4, 8], when: s => !circ(s) },
    { key: 'k', type: 'choice', label: '$\\angle\\mathrm{A}$', init: 30, options: [[30, '$30^\\circ$'], [150, '$150^\\circ$']], when: s => !circ(s) }
  ],
  normalize: s => ({ a: Math.min(s.a, 2 * s.R) }), // 弦は直径より長くならない
  layout: 'row',
  plots: [
    { ratio: .86, when: circ, view: { x: [-7.2, 7.2], y: [-7, 7], equal: true, pad: [6, 6, 6, 6] }, draw: drawCircle,
      handles: s => { const r = T(s); return [{ x: r.A[0], y: r.A[1], name: 'A', move: (x, y) => { const v = r.tP - Math.atan2(y, x) / RAD; return { d: ((v + 180) % 360 + 360) % 360 - 180 }; } }]; } },
    { ratio: .74, when: s => !circ(s), title: '$\\mathrm{C}$ を中心とする半径 $a$ の円', view: s => ({ x: s.k > 90 ? [-11.5, 5.5] : [-3.2, 17], y: s.k > 90 ? [-4.2, 8.2] : [-5.5, 9.8], equal: true, pad: [6, 6, 6, 6] }), draw: drawSsa,
      handles: s => { const r = U(s), q = r.n ? [r.sols[0].c, 0] : [r.m, r.h - r.a]; return [{ x: q[0], y: q[1], name: 'B', move: (x, y) => ({ e: M.dist(r.C, [x, y]) }) }]; } },
    { ratio: .72, when: s => !circ(s), title: 'できる三角形を取り出す', view: s => ({ x: s.k > 90 ? [.4, 13.4] : [-1.8, 17.2], y: s.k > 90 ? [5.4, 13.8] : [-1.7, 13.2], equal: true, pad: [6, 6, 6, 6] }), draw: drawOut }
  ],
  table: (s, on) => {
    const w = t => `<span style="font-size:min(1em,3vw)">${t}</span>`; // スマホでもボタンまで横に入る大きさ
    if (!circ(s)) return null; const r = T(s), none = r.kind === 'none';
    return { head: ['辺', '$\\sin$', ''],
      rows: [['a', 'A', r.a, r.angA, C.max], ['b', 'B', r.b, r.angB, C.main], ['c', 'C', r.c, r.angC, C.min]].map(([k, K, v, t, c]) => [w(`$\\textcolor{${c}}{${k}}${none && k !== 'a' ? '' : four(v)}$`), none ? '―' : w(`$\\sin \\textcolor{${c}}{${K}}${four(sn(t))}$`), none ? '―' : { calc: k, label: `$\\dfrac{${k}}{\\sin ${K}}$`, value: `$${num(v / sn(t))}$` }]),
      note: none ? '$\\mathrm{A}$ が $\\mathrm{C}$ に重なり、三角形ができない。' : ['a', 'b', 'c'].every(on) ? `3つとも $${num(2 * s.R)}$。外接円の直径 $2R$ に等しい。` : '' };
  },
  readout: s => {
    if (circ(s)) return [];
    const r = U(s), j = f => r.sols.map(f).join('$ と $');
    return [['三角形の個数', `<b>${r.n}個</b>`, C.max], ['$\\angle\\mathrm{B}$', r.n ? `$\\sin B=\\dfrac{8\\sin ${s.k}^\\circ}{a}${four(r.sinB)}$ より $${j(q => dt(q.B))}$` : r.sinB > 1 + 1e-9 ? '$\\sin B>1$ となり、ない' : `$\\angle\\mathrm{A}$ との和が $180^\\circ$ 以上になり、ない`, C.sub], ['$c=\\mathrm{AB}$', r.n ? `$${j(q => num(q.c))}$` : 'なし', C.main]];
  },
  cases: s => {
    if (circ(s)) { const k = T(s).kind; if (!s.dia || k === 'none') return { groups: [] };
      return { groups: [{ title: k === 'right' ? '直径 $\\mathrm{BA\'}$ は辺 $\\mathrm{BC}$ に重なる' : '$\\mathrm{BA\'}=2R,\\ \\angle\\mathrm{A\'CB}=90^\\circ$ より $\\sin A\'=\\dfrac{a}{2R}$', items: [
        ...(k === 'right' ? [{ when: '$\\angle\\mathrm{A}$ が直角', then: '$\\mathrm{BC}$ が直径で $a=2R$', on: true }] : [{ when: '$\\angle\\mathrm{A}$ が鋭角', then: '$A=A\'$', on: k === 'acute' }, { when: '$\\angle\\mathrm{A}$ が鈍角', then: '$A=180^\\circ-A\'$（$\\sin A=\\sin A\'$）', on: k === 'obtuse' }])] }] }; }
    const z = U(s).zone, L = s.k < 90 ? [['a<b\\sin A', '円が半直線に届かない：0個'], ['a=b\\sin A', '半直線に接する：1個（直角三角形）'], ['b\\sin A<a<b', '半直線と2点で交わる：2個'], ['a\\geqq b', '$\\mathrm{A}$ と異なる共有点は1つ：1個']] : [['a\\leqq b', '半直線に $\\mathrm{A}$ 以外の共有点がない：0個'], ['a>b', '半直線と1点で交わる：1個']];
    return { groups: [{ title: `三角形の個数（$b=8,\\ b\\sin A=4$）`, items: L.map(([w, t], i) => ({ when: `$${w}$`, then: t, on: i === z })) }] };
  },
  points: [
    '$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R$（$R$ は外接円の半径）。',
    '辺は直径の $\\sin$ 倍：$a=2R\\sin A$。よって $a:b:c=\\sin A:\\sin B:\\sin C$。',
    '$a,\\ b$ と鋭角 $\\mathrm{A}$ から作る三角形は、$b\\sin A<a<b$ のとき<b>2個</b>。',
    '$\\sin B$ の値が決まっても、$\\angle\\mathrm{B}$ の候補は鋭角と鈍角の<b>2つ</b>ある。'
  ],
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ で $a=7,\\ A=30^\\circ$ のとき、外接円の半径 $R$ を求めよ。', hint: '$\\dfrac{a}{\\sin A}$ は直径に等しい。',
      a: '$2R=\\dfrac{7}{\\sin 30^\\circ}=7\\cdot 2=14$。よって $R=7$。' },
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ で $a=6,\\ A=60^\\circ,\\ B=45^\\circ$ のとき、$b$ を求めよ。', hint: '向かい合う辺と角を組にする。',
      a: '$\\dfrac{b}{\\sin 45^\\circ}=\\dfrac{6}{\\sin 60^\\circ}$ から $b=6\\cdot\\dfrac{2}{\\sqrt3}\\cdot\\dfrac{\\sqrt2}{2}=\\dfrac{6\\sqrt2}{\\sqrt3}=2\\sqrt6$。' },
    { level: '標準', q: '半径 $4$ の円に内接する $\\triangle\\mathrm{ABC}$ で $A=135^\\circ,\\ B=30^\\circ$ のとき、$a$ と $b$ を求めよ。', hint: '$\\sin 135^\\circ=\\sin(180^\\circ-135^\\circ)$。',
      a: '直径は $8$。$a=8\\sin 135^\\circ=8\\sin 45^\\circ=4\\sqrt2$、$b=8\\sin 30^\\circ=4$。' },
    { level: '標準', q: '$\\angle\\mathrm{A}=45^\\circ,\\ b=6$ の $\\triangle\\mathrm{ABC}$ が<b>2つ</b>できるような、$a$ の値の範囲を求めよ。', hint: '$\\mathrm{C}$ を中心とする半径 $a$ の円と、$\\mathrm{A}$ から出る半直線をかく。',
      a: '$\\mathrm{C}$ から半直線までの距離は $6\\sin 45^\\circ=3\\sqrt2$。円が半直線と2点で交わり、どちらも $\\mathrm{A}$ と異なる条件は、$a$ がこの距離より大きく $b$ より小さいこと。よって $3\\sqrt2<a<6$。', show: { mode: 'ssa', k: 30, e: 6 } },
    { level: '発展', q: '$\\sin A:\\sin B:\\sin C=7:8:13$ で、外接円の半径が $13$ の $\\triangle\\mathrm{ABC}$ がある。いちばん大きい角の大きさと、3辺の長さを求めよ。', hint: '辺の比は $\\sin$ の比に等しい。最大の角には余弦定理を使う。',
      a: '$a:b:c=7:8:13$ なので $a=7k,\\ b=8k,\\ c=13k\\ (k>0)$ とおける。最大の角は $C$ で、$\\cos C=\\dfrac{49+64-169}{2\\cdot7\\cdot8}=-\\dfrac12$、よって $C=120^\\circ$。<br>$c=2\\cdot13\\sin 120^\\circ=13\\sqrt3$ から $k=\\sqrt3$。したがって $a=7\\sqrt3,\\ b=8\\sqrt3,\\ c=13\\sqrt3$。' }
  ],
  thumb: { d: -50, dia: true }, thumbPlot: 0
});
})();
