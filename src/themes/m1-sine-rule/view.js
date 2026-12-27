(() => {
const { C, num } = MA, M = MA.math['m1-sine-rule'], RAD = Math.PI / 180;
const T = s => M.tri(s.a, s.d), U = s => M.ssa(s.k, s.e), dg = v => `${num(v, 1)}°`, dt = v => `${num(v, 1)}^\\circ`;
const circ = s => s.mode === 'circle', CA = C.accent, CP = C.sub, sn = v => Math.sin(v * RAD);
const uni = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
/** 角の印と大きさ。細い角では文字を頂点から離して中に入れる */
function ang(g, V, p, q, t, o = {}) {
  const u = uni(V, p), v = uni(V, q), w = Math.acos(MA.clamp(u[0] * v[0] + u[1] * v[1], -1, 1)), r = o.r || 28;
  g.angle(V, p, q, { color: o.color || CA, r, w: 2.8, right: o.right }); if (!t) return;
  const l = uni([0, 0], [u[0] + v[0], u[1] + v[1]]), f = g.fs * .95, k = Math.max(r * g.u + f * 1.25, w < 2 ? f * 1.05 / Math.tan(w / 2) + f * .9 : 0) / g.kx;
  g.text(V[0] + l[0] * k, V[1] + l[1] * k, t, { fixed: true, anchor: 'm', color: o.color || CA, bold: true });
}
/** 円の外に名前を置く */
const name = (g, t, th, col, wide = 0) => { const e = g.fs * (1.05 + wide * Math.abs(Math.cos(th * RAD))) / g.kx, r = M.R + e; g.text(r * Math.cos(th * RAD), r * Math.sin(th * RAD), t, { fixed: true, anchor: 'm', color: col, bold: true, size: 1.1 }); };
/** 辺の中ほどの、点 In と反対の側に文字を置く */
const side = (g, p, q, In, t, col, at = .5) => {
  const m = [p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at], u = uni(p, q); let n = [-u[1], u[0]]; if (n[0] * (In[0] - m[0]) + n[1] * (In[1] - m[1]) > 0) n = [-n[0], -n[1]];
  const k = g.fs * (.85 + .28 * t.length * Math.abs(n[0])) / g.kx; g.text(m[0] + n[0] * k, m[1] + n[1] * k, t, { fixed: true, anchor: 'm', color: col, bold: true });
};
function drawCircle(g, s) {
  const r = T(s), { A, B, C: Q, P, kind } = r, none = kind === 'none', long = k => k * g.kx > g.fs * 2.6;
  g.circle([0, 0], r.R, { color: '#64748b', w: 2.4 });
  // A と同じ側の弧（この上では∠Aが変わらない）
  if (!none) kind === 'obtuse' || (kind === 'right' && s.d > r.toC) ? g.arc([0, 0], r.R, r.tB * RAD, r.tC * RAD, { color: '#f0c36a', w: 8 }) : g.arc([0, 0], r.R, r.tC * RAD, (r.tB + 360) * RAD, { color: '#f0c36a', w: 8 });
  const close = Math.abs(s.d) * RAD * r.R * g.kx < g.fs * 3.4, dia = s.dia && kind !== 'right' && s.a < 2 * r.R;
  if (dia) {
    g.poly([B, Q, P], { fill: CP, fop: .12, color: 'none' }).seg(B, P, { color: CP, w: 3, dash: true }).seg(Q, P, { color: CP, w: 3, dash: true });
    ang(g, Q, B, P, '', { right: true, color: CP, r: 24 });
    if (!close) { ang(g, P, B, Q, dg(r.al), { color: CP, r: 26 }); name(g, "A′", r.tP, CP); g.pt(...P, { r: 6, color: CP }); }
  } else if (s.a < 2 * r.R) g.seg([0, 0], B, { color: C.gray, w: 1.8, dash: true });
  if (!none) g.poly([A, B, Q], { fill: C.main, fop: .1, color: 'none' }).seg(A, Q, { color: C.main, w: 4.5 }).seg(A, B, { color: C.min, w: 4.5 });
  g.seg(B, Q, { color: C.max, w: 5.5 });
  if (!none) {
    if (kind === 'right') ang(g, A, B, Q, '', { right: true, r: 28 }); else ang(g, A, B, Q, kind === 'acute' && Math.min(r.b, r.c) > 2.4 ? dg(r.angA) : '', { r: 30 });
    const flat = kind === 'obtuse' && Math.abs(A[1] - B[1]) * g.ky < g.fs * 2.6; // 平たいときは b, c の文字を省く（色は棒の図と同じ）
    if (long(r.b) && !flat) side(g, A, Q, B, 'b', C.main, dia && !close ? .3 : .5); if (long(r.c) && !flat) side(g, A, B, Q, 'c', C.min);
  }
  side(g, B, Q, kind === 'none' ? [0, 9] : A, `a=${num(s.a)}`, C.max, kind === 'obtuse' && dia ? .4 : .5);
  // 名前。A が B・C に近いときは円周にそって離す
  const gap = 15, back = 180 + s.d; let ta = r.tA; if (Math.abs(s.d - r.toC) < gap) ta = r.tC + (s.d < r.toC ? gap : -gap); else if (180 - s.d < gap) ta = r.tB + gap; else if (back < gap) ta = r.tB - gap;
  const small = kind === 'obtuse' || (kind === 'acute' && Math.min(r.b, r.c) <= 2.4) || kind === 'right', lab = none ? 'A=C' : `A${dia && s.d === 0 ? '=A′' : ''}${small ? ` ${dg(r.angA)}` : ''}`;
  name(g, 'B', r.tB, C.ink); if (!none) name(g, 'C', r.tC, C.ink); name(g, lab, ta, CA, lab.length > 1 ? .3 * lab.length : 0);
  g.pt(0, 0, { r: 5, color: C.gray }).text(0, 0, 'O', { color: C.gray, bold: true, dir: 's' }).pt(...B, { r: 6 }).pt(...Q, { r: 6 }).pt(...A, { r: 10, color: CA });
}
function drawBars(g, s) {
  const r = T(s), rows = [['a', 'A', r.a, r.angA, C.max], ['b', 'B', r.b, r.angB, C.main], ['c', 'C', r.c, r.angC, C.min]];
  g.seg([0, 0], [0, 3.02], { color: C.ink, w: 2 });
  rows.forEach(([k, K, v, t, col], i) => {
    const y = 2.14 - i; g.text(-.35, y + .2, k, { fixed: true, anchor: 'r', color: col, bold: true, size: 1.15 });
    if (t === null) { g.text(.2, y + .2, i ? '三角形ができない' : `a=${num(v)}`, { fixed: true, anchor: 'l', color: C.gray }); return; }
    const L = v / sn(t); g.rect(0, y, L, .4, { fill: col, fop: .1, color: col, w: 1.6, dash: true }).rect(0, y, v, .4, { fill: col, fop: .75, color: col, w: 1.6 });
    g.text(.12, y + .6, `${k}=${num(v)}`, { fixed: true, anchor: 'l', color: col, bold: true }).text(3, y + .6, `sin ${K}=${num(sn(t), 3)}`, { fixed: true, anchor: 'l', color: C.ink }).text(L, y + .6, `${k}÷sin ${K}=${num(L)}`, { fixed: true, anchor: 'r', color: C.ink, bold: true, secret: true });
  });
}
const cols = [C.main, C.sub];
function drawSsa(g, s) {
  const r = U(s), A = [0, 0], far = [g.x1 + 1, 0];
  g.seg([g.x0 - 1, 0], A, { color: C.gray, w: 1.8, dash: true }).seg(A, far, { color: C.ink, w: 3 });
  g.circle(r.C, r.a, { color: C.max, w: 3 }).seg(r.C, [r.m, 0], { color: C.gray, w: 1.8, dash: true }).angle([r.m, 0], r.C, [r.m + 1, 0], { right: true, color: C.gray, r: 18, w: 1.8 });
  r.sols.forEach((q, i) => g.poly([A, r.C, [q.c, 0]], { fill: cols[i], fop: .13, color: 'none' }));
  g.seg(A, r.C, { color: C.ink, w: 4.5 }); ang(g, A, r.C, [1, 0], dg(r.T), { r: 34 });
  r.sols.forEach((q, i) => { g.seg(r.C, [q.c, 0], { color: C.max, w: 4.5 }).pt(q.c, 0, { r: 9, color: cols[i], label: r.n > 1 ? `B_{${i + 1}}` : 'B', bold: true, dir: 's' }); });
  r.out.forEach(c => { if (c > g.x0 && c < -.5) g.seg(r.C, [c, 0], { color: C.gray, w: 1.8, dash: true }).pt(c, 0, { r: 7, open: true, color: C.gray, label: '×', dir: 's' }); });
  if (!r.n) g.seg(r.C, [r.m, r.h - r.a], { color: C.max, w: 4.5 });
  const e = r.n ? [r.sols[0].c, 0] : [r.m, r.h - r.a]; if (r.a * g.kx > g.fs * 2) side(g, r.C, e, r.n ? A : [r.m - (r.T > 90 ? -9 : 9), 0], `a=${num(r.a)}`, C.max, r.n ? .5 : .55);
  side(g, A, r.C, [0, r.T > 90 ? 9 : -9], 'b=8', C.ink, .5);
  g.pt(...A, { r: 6, label: 'A', bold: true, dir: 's' }).pt(...r.C, { r: 6, label: 'C', bold: true, dir: 'n' });
}
function drawOut(g, s) {
  const r = U(s), dx = r.T > 90 ? 9 : 0;
  (r.T > 90 ? [0] : [0, 1]).forEach(i => { // ∠A が鈍角なら三角形は1つまでなので、1つだけを大きくかく
    const y = i ? 0 : 7.3, q = r.sols[i]; if (i) g.seg([g.x0, 6], [g.x1, 6], { color: '#cbd5e1', w: 1.5 });
    g.text(g.x0, y + (r.T > 90 ? 5.9 : 4.7), q ? (r.T > 90 ? '三角形は1つ' : `${i + 1}つ目`) : i ? '2つ目はない' : '三角形はできない', { fixed: true, anchor: 'l', dx: 6, color: q ? cols[i] : C.gray, bold: !!q });
    if (!q) return; const A = [dx, y], K = [r.m + dx, r.h + y], B = [q.c + dx, y];
    g.poly([A, K, B], { fill: cols[i], fop: .14, color: C.ink, w: 3.6 }).seg(K, B, { color: C.max, w: 4.5 }).seg(A, B, { color: cols[i], w: 4.5 });
    const sm = Math.min(1, Math.max(.35, q.c * g.kx / (60 * g.u))); ang(g, A, K, B, q.c * g.kx > g.fs * 5 || r.T > 90 ? dg(r.T) : '', { r: 26 * sm });
    if (Math.abs(q.B - 90) < 1e-7) g.angle(B, K, A, { right: true, color: cols[i], r: 24, w: 2.8 }); else g.angle(B, K, A, { color: cols[i], r: 22 * sm, w: 2.8 });
    g.text(...B, `B ${dg(q.B)}`, { fixed: true, anchor: i || r.T > 90 ? 'l' : 'r', dx: (i || r.T > 90 ? 12 : 34) * g.u, dy: g.fs * 1.05, color: cols[i], bold: true });
    g.text(...A, 'A', { fixed: true, anchor: 'r', dx: -8 * g.u, dy: r.T > 90 ? g.fs * .9 : 0, color: C.ink, bold: true }).text(...K, 'C', { fixed: true, dy: -g.fs * .9, color: C.ink, bold: true });
    if (q.c * g.kx > g.fs * 5) g.text((A[0] + B[0]) / 2 - (i ? 0 : g.fs / g.kx), y, `c=${num(q.c)}`, { fixed: true, dy: g.fs * 1.05, color: cols[i] });
    side(g, K, B, A, 'a', C.max); side(g, A, K, r.T > 90 ? [dx, y + 9] : B, 'b', C.ink);
  });
}
const base = { mode: 'circle', a: 6, dia: false };
MA.define({
  id: 'm1-sine-rule', subject: '1', unit: '図形と計量',
  title: '正弦定理と外接円',
  lead: '辺 $\\mathrm{BC}$ と外接円はそのままで、頂点 $\\mathrm{A}$ を<b>円周にそって</b>動かそう。三角形の形が変わっても、変わらないものは何だろう。',
  params: [
    { key: 'mode', type: 'choice', label: '見方', init: 'circle', options: [['circle', '外接円と $\\mathrm{A}$'], ['ssa', '$a,\\ b,\\ A$ から三角形']] },
    { key: 'd', label: '$\\mathrm{A}$ の位置', name: 'Aの位置', min: -170, max: 170, step: 5, init: -50, marks: [[0, 'BAが直径']], show: v => `${v}^\\circ`, when: circ },
    { key: 'a', label: '$a=\\mathrm{BC}$', name: 'a', min: 3, max: 10, step: .5, init: 6, marks: [5, 8, 10], when: circ },
    { key: 'dia', type: 'toggle', label: '直径 $\\mathrm{BA\'}$ を引く', init: false, when: circ },
    { key: 'e', label: '$a=\\mathrm{BC}$', name: 'a', min: 1, max: 10, step: .5, init: 5.5, marks: [4, 8], when: s => !circ(s) },
    { key: 'k', type: 'choice', label: '$\\angle\\mathrm{A}$', init: 30, options: [[30, '$30^\\circ$'], [150, '$150^\\circ$']], when: s => !circ(s) }
  ],
  layout: 'row',
  plots: [
    { ratio: .8, when: circ, view: { x: [-6.3, 6.3], y: [-6.1, 6.1], equal: true, pad: [6, 6, 6, 6] }, draw: drawCircle,
      handles: s => { const r = T(s); return [{ x: r.A[0], y: r.A[1], name: 'A', move: (x, y) => { const v = r.tP - Math.atan2(y, x) / RAD; return { d: ((v + 180) % 360 + 360) % 360 - 180 }; } }]; } },
    { ratio: .48, when: circ, title: '濃い部分が辺の長さ、わく全体が 辺÷sin', view: { x: [-1.1, 10.4], y: [-.1, 3.05], pad: [6, 6, 6, 6] }, draw: drawBars },
    { ratio: .74, when: s => !circ(s), title: '$\\mathrm{C}$ を中心とする半径 $a$ の円と、$\\mathrm{A}$ から出る半直線', view: s => ({ x: s.k > 90 ? [-11.5, 5.5] : [-3.2, 17], y: s.k > 90 ? [-4.2, 8.2] : [-5.5, 9.8], equal: true, pad: [6, 6, 6, 6] }), draw: drawSsa,
      handles: s => { const r = U(s), q = r.n ? [r.sols[0].c, 0] : [r.m, r.h - r.a]; return [{ x: q[0], y: q[1], name: 'B', move: (x, y) => ({ e: M.dist(r.C, [x, y]) }) }]; } },
    { ratio: .72, when: s => !circ(s), title: 'できる三角形を取り出す', view: s => ({ x: s.k > 90 ? [.4, 13.4] : [-1.8, 17.2], y: s.k > 90 ? [5.4, 13.8] : [-1.7, 13.2], equal: true, pad: [6, 6, 6, 6] }), draw: drawOut }
  ],
  formula: s => circ(s) ? '$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R\\quad(R=5)$' : `$\\sin B=\\dfrac{b\\sin A}{a}=\\dfrac{8\\sin ${s.k}^\\circ}{${num(s.e)}}=${num(U(s).sinB, 3)}$`,
  readout: s => {
    if (circ(s)) { const r = T(s); if (r.kind === 'none') return [['三角形', '$\\mathrm{A}$ が $\\mathrm{C}$ に重なり、三角形ができない', C.gray]];
      return [['$\\angle\\mathrm{A}$', `$${dt(r.angA)}$、$\\sin A=${num(sn(r.angA), 3)}$`, CA], ['$\\angle\\mathrm{B},\\ \\angle\\mathrm{C}$', `$${dt(r.angB)},\\ ${dt(r.angC)}$`, C.main], ['辺', `$a=${num(r.a)},\\ b=${num(r.b)},\\ c=${num(r.c)}$`, C.max]]; }
    const r = U(s), j = f => r.sols.map(f).join('$ と $');
    return [['三角形の個数', `<b>${r.n}個</b>`, C.max], ['$\\angle\\mathrm{B}$', r.n ? `$${j(q => dt(q.B))}$` : r.sinB > 1 + 1e-9 ? '$\\sin B>1$ となり、ない' : `$\\angle\\mathrm{A}$ との和が $180^\\circ$ 以上になり、ない`, C.sub], ['$c=\\mathrm{AB}$', r.n ? `$${j(q => num(q.c))}$` : 'なし', C.main]];
  },
  cases: s => {
    if (circ(s)) { const k = T(s).kind, c = [
      { when: '$\\angle\\mathrm{A}$ が鋭角', then: '$\\angle\\mathrm{A}$ は $\\mathrm{BA\'}$ が直径の直角三角形の $\\angle\\mathrm{A\'}$ と等しい', on: k === 'acute' },
      { when: '$\\angle\\mathrm{A}$ が直角', then: '$\\mathrm{BC}$ 自身が直径。$a=2R,\\ \\sin A=1$', on: k === 'right' },
      { when: '$\\angle\\mathrm{A}$ が鈍角', then: '$\\angle\\mathrm{A\'}=180^\\circ-A$、$\\sin(180^\\circ-A)=\\sin A$', on: k === 'obtuse' }];
      if (k === 'none') c.push({ when: '$\\mathrm{A}=\\mathrm{C}$', then: '三角形ができない', on: true }); return { groups: [{ title: '$\\angle\\mathrm{A}$ の大きさによる場合分け', items: c }] }; }
    const z = U(s).zone, L = s.k < 90 ? [['a<b\\sin A', '円が半直線に届かない：0個'], ['a=b\\sin A', '半直線に接する：1個（直角三角形）'], ['b\\sin A<a<b', '半直線と2点で交わる：2個'], ['a\\geqq b', '$\\mathrm{A}$ と異なる共有点は1つ：1個']] : [['a\\leqq b', '半直線に $\\mathrm{A}$ 以外の共有点がない：0個'], ['a>b', '半直線と1点で交わる：1個']];
    return { groups: [{ title: `三角形の個数（$b=8,\\ b\\sin A=4$）`, items: L.map(([w, t], i) => ({ when: `$${w}$`, then: t, on: i === z })) }] };
  },
  questions: [
    { q: '頂点 $\\mathrm{A}$ を左端から右へ動かし、$\\mathrm{C}$ を<b>通り越す</b>ところまで進める。$\\angle\\mathrm{A}$ の大きさはどう変わるだろう。少しずつ変わるか、急に変わるか、変わらないか。「結果をかくす」を押し、動かす前に予想しよう。', set: { ...base, d: -120 },
      a: '$\\mathrm{C}$ に着くまでは<b>ずっと同じ</b>（同じ弧に対する円周角）。$\\mathrm{C}$ を通り越したとたんに別の大きさへとび、そのあとはまた変わらない。とぶ前と後の和は $180^\\circ$ なので、$\\sin A$ は通り越しても変わらない。', show: { ...base, d: 140 } },
    { q: '$\\mathrm{BA}$ が直径になる位置へ動かすと、$\\sin A$ を $a$ と $R$ だけで表せる。それはなぜだろう。また、その式をほかの位置でも使ってよいのはなぜだろう。', set: { ...base, d: -50 },
      a: '直径に対する円周角は直角だから $\\angle\\mathrm{C}=90^\\circ$ で、斜辺が $2R$、向かいの辺が $a$。よって $\\sin A=\\dfrac{a}{2R}$。$\\angle\\mathrm{A}$ は動かしても変わらないので、ほかの位置でも同じ式が成り立つ。', show: { ...base, d: 0, dia: true } },
    { q: '棒の図で、$\\mathrm{A}$ を動かすと $b$ と $c$ の濃い部分はのび縮みする。どちらかが<b>わくいっぱい</b>になるのは、三角形がどんな形のときだろう。', set: { ...base, d: -50 },
      a: 'わくの長さは直径 $2R$ なので、その辺が直径になるとき。たとえば $c=2R$ なら $\\sin C=1$、つまり $\\angle\\mathrm{C}=90^\\circ$ の直角三角形。辺の長さは「直径の $\\sin$ 倍」で、直径を超えることはない。', show: { ...base, d: 0 } },
    { q: '見方を「$a,\\ b,\\ A$ から三角形」にかえる。$\\angle\\mathrm{A}=30^\\circ,\\ b=8$ のまま $a$ を $1$ から長くしていくと、できる三角形の個数はどう変わるか。「結果をかくす」を押して予想しよう。変わり目では、円と半直線はどんな位置関係だろう。', set: { mode: 'ssa', k: 30, e: 1 },
      a: '$0$個→$1$個→$2$個→$1$個。変わり目は、円が半直線に<b>接する</b> $a=b\\sin A=4$（$\\angle\\mathrm{B}=90^\\circ$）と、円が<b>頂点 $\\mathrm{A}$ を通る</b> $a=b=8$。$a\\geqq 8$ では、もう一方の共有点が $\\mathrm{A}$ に重なるか、半直線の外（破線の側）へ出る。', show: { mode: 'ssa', k: 30, e: 4 } }
  ],
  explain: `<h3>正弦定理は「円周角」と「直径」からできている</h3><p>外接円の半径を $R$ とする。$\\angle\\mathrm{A}$ が鋭角のとき、$\\mathrm{A}$ を円周にそって $\\mathrm{BA'}$ が直径になる点 $\\mathrm{A'}$ へ移しても、角の大きさは変わらない。直角三角形 $\\mathrm{A'BC}$ で $\\sin A=\\sin A'=\\dfrac{a}{2R}$、つまり $\\dfrac{a}{\\sin A}=2R$。</p>
<ul><li><b>直角のとき</b>：$\\mathrm{BC}$ が直径。$a=2R,\\ \\sin 90^\\circ=1$ で、同じ式になる。</li><li><b>鈍角のとき</b>：$\\mathrm{A}$ と $\\mathrm{A'}$ は $\\mathrm{BC}$ の反対側にあり、四角形 $\\mathrm{ABA'C}$ は円に内接する。向かい合う角の和は $180^\\circ$ なので $A'=180^\\circ-A$。$\\sin(180^\\circ-A)=\\sin A$ だから、やはり同じ式になる。</li></ul>
<p>どの頂点についても同じことがいえるので、$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R$。書き直すと $a=2R\\sin A$、つまり<b>辺は直径の $\\sin$ 倍</b>で、$a:b:c=\\sin A:\\sin B:\\sin C$ となる。</p>
<h3>2辺とその間にない角では、1つに決まらないことがある</h3><p>$\\sin B$ の値が $1$ より小さく決まっても、$\\angle\\mathrm{B}$ の候補は $B$ と $180^\\circ-B$ の<b>2つ</b>ある。それぞれ $A+B<180^\\circ$ に合うかを確かめる。</p>
<table><tr><th>$\\angle\\mathrm{A}$ が鋭角のとき</th><th>個数</th></tr><tr><td>$a<b\\sin A$</td><td>0個</td></tr><tr><td>$a=b\\sin A$</td><td>1個（$\\angle\\mathrm{B}=90^\\circ$）</td></tr><tr><td>$b\\sin A<a<b$</td><td>2個</td></tr><tr><td>$a\\geqq b$</td><td>1個</td></tr></table><p>$\\angle\\mathrm{A}$ が直角か鈍角なら、$a>b$ のときだけ1個できる。</p>
<h3>つまずきやすい所</h3><ul><li>$\\dfrac{a}{\\sin A}$ は半径 $R$ ではなく<b>直径</b> $2R$ に等しい。</li><li>組にするのは、辺とその<b>向かい</b>の角。となりの角ではない。</li><li>比 $a:b:c$ は $\\sin A:\\sin B:\\sin C$ に等しいが、角の比 $A:B:C$ とは等しくない。</li></ul>`,
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ で $a=7,\\ A=30^\\circ$ のとき、外接円の半径 $R$ を求めよ。', hint: '$\\dfrac{a}{\\sin A}$ は直径に等しい。',
      a: '$2R=\\dfrac{7}{\\sin 30^\\circ}=7\\div\\dfrac12=14$。よって $R=7$。' },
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
