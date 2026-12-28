(() => {
const { C, num, prog } = MA, M = MA.math['mC-dot'], A = '\\vec{a}', B = '\\vec{b}', DOT = `${A}\\cdot${B}`, DEG = '^\\circ';
const D = s => s.dir || 'flat', S = s => s.mode === 'polar' ? M.polar(D(s), s.k, s.r, s.th) : M.at(D(s), 5, s.p, s.t); // 垂線の上では |a|=5
const half = v => Math.round(v * 2) / 2, perp = s => s.mode === 'perp', comp = s => s.mode === 'comp', pol = s => s.mode === 'polar';
/** 2けたで止まる値はそのまま、止まらない値は 12.85… と書く */
const dec = v => { const z = MA.round(v, 2); return Math.abs(v - z) < 1e-9 ? num(z) : `${(Math.trunc(v * 100) / 100).toFixed(2)}\\cdots`; };
const COL = [C.max, C.gray, C.min, C.gray];
const draw = (g, s) => {
  const q = S(s), { a, b, H, p, t, k } = q, O = [0, 0], c = COL[q.kind], on = perp(s), sg = p < 0 ? -1 : 1, up = t < 0 ? -1 : 1, flat = Math.abs(p) < 1e-9, { fs, u: z } = g, f = fs / 18;
  // 点 v から (i, j) px（18pxの文字のとき）ずらした所に固定して置く
  const lab = (v, i, j, w, o) => g.text(v[0], v[1], w, { fixed: true, bold: true, dx: i * f, dy: -j * f, ...o });
  g.line(O, [1, 0], { color: C.gray, w: 1.6, dash: true });
  if (on) { g.line(H, [p, 1], { color: C.accent, w: 2.5 }); lab([p, g.y1], -sg * 15, -12, 'ℓ', { color: C.accent, size: 1.2 }); }
  const tri = on ? 0 : prog(s.st, 1), last = on ? 0 : prog(s.st, 2), obt = p < 0;
  if (tri && !flat && t) g.poly([O, H, b], { fill: '#fde68a', fop: .8 * tri, color: 'none' });
  if (last) g.seg(O, a, { color: C.main, w: 18, op: .3 * last });
  if (!flat) g.seg(O, H, { color: c, w: on ? 18 : 10 + 8 * tri, op: on ? .42 : .3 + .3 * tri });
  if (Math.abs(t) > 1e-9) {
    g.seg(b, H, { color: on ? C.accent : C.gray, w: 2.2, dash: !on });
    const m = Math.min(22, .55 * Math.abs(t) * g.kx / z, .55 * Math.abs(p) * g.kx / z); if (m > 7) g.angle(H, O, b, { right: true, r: m, color: C.gray });
  }
  g.arrow(O, a, { color: C.main, w: 5, head: 4 }); if (!q.zero) g.arrow(O, b, { color: C.sub, w: 4.5, head: 4.4 });
  // 角 θ。細い角では、文字を b の外側に出す
  if (!q.zero && q.th > 0) {
    const w = q.th * Math.PI / 180, thin = q.th < 28, R = Math.min(thin ? 52 : 34, .7 * q.r * g.kx / z);
    if (flat) g.angle(O, a, b, { right: true, r: 30 }); else g.arc(O, R * z / g.kx, 0, up * w, { color: C.accent, w: 2.6 });
    const m = thin ? w : w / 2, e = thin ? 16 : 0, r = R * z / f + (thin ? 0 : flat ? 20 : 15);
    lab(O, r * Math.cos(m) - e * Math.sin(m), up * (r * Math.sin(m) + e * Math.cos(m)), 'θ', { color: C.accent, bold: false });
  }
  // 直角三角形 OHB の角（鈍角のときは 180°-θ）と、底辺・斜辺の長さ
  if (tri > .6 && !flat && t && obt) { const w = q.th * Math.PI / 180, R = Math.min(48, .6 * q.r * g.kx / z), m = (w + Math.PI) / 2; g.arc(O, R * z / g.kx, w, Math.PI, { color: '#92400e', w: 2.6 }); if (q.th <= 150) lab(O, (R * z / f + 30) * Math.cos(m) - 8, (R * z / f + 13) * Math.sin(m), '180°-θ', { color: '#92400e', size: .85 }); }
  if (tri > .6 && !flat && Math.abs(p) * g.kx > 2.6 * fs) lab([p / 2, 0], 0, -21 , `${obt ? '-' : ''}|\\vec{b}|cosθ`, { color: c, size: Math.abs(p) * g.kx > 5 * fs ? 1 : .8 });
  // 名前。b が上にあるあいだ、O・H・a は直線の下
  const near = Math.max(0, Math.min(1, 1.7 - Math.abs(p - k) * g.kx / f / 26)), hx = Math.max(0, 21 - Math.abs(p) * g.kx / f);
  lab(a, on ? 4 : 14, on ? -24 : near ? 25 : -23, last > .6 ? '|\\vec{a}|' : '\\vec{a}', { color: C.main, size: 1.15 });
  if (q.zero) lab(O, 34, 20, '\\vec{b}=\\vec{0}', { color: C.sub });
  else if (on) lab(b, sg * 21, up * 14, '\\vec{b}', { color: C.sub, size: 1.15 });
  else { const m = (40 + q.th * 100 / 180) * Math.PI / 180; lab(b, 23 * Math.cos(m), 23 * Math.sin(m), 'B', { color: C.sub }); g.side(O, b, tri > .6 ? '|\\vec{b}|' : '\\vec{b}', { from: q.th > 0 ? [obt ? -9 : 9, 0] : [0, -9], at: .55, color: C.sub, bold: true, size: 1.1 }); }
  if (!flat) { g.pt(...H, { color: c, r: 7 }); lab(H, sg * (on ? 15 : hx), -21 * (on ? up : 1), 'H', { color: c }); }
  g.pt(...O, { r: 5 }); lab(O, on ? flat ? -32 : -sg * 13 : 0, -21 * (on ? up : 1), flat ? 'O=H' : 'O', {});
};
const handles = s => { const q = S(s), B = { x: q.b[0], y: q.b[1], name: 'bの終点', move: (x, y, s) => { const [p, t] = M.coord(D(s), x, y); return perp(s) ? { t } : t < 0 ? { r: Math.abs(p), th: p < 0 ? 180 : 0 } : { r: Math.hypot(p, t), th: Math.hypot(p, t) < .25 ? s.th : Math.atan2(t, p) * 180 / Math.PI }; } };
  return perp(s) ? [B] : [{ x: q.a[0], y: q.a[1], name: 'aの終点', move: (x, y, s) => ({ k: M.coord(D(s), x, y)[0] }) }, B]; };
/* 成分：余弦定理から a1b1+a2b2 を出す。A(5,1) は動かさない */
const AA = [5, 1], BB = s => [s.b1, s.b2];
function drawComp(g, s) {
  const O = [0, 0], A = AA, B = BB(s), st = s.st, f = g.fs, op = { fixed: true, anchor: 'm', bold: true }, near = i => 1 - Math.min(1, Math.abs(st - i) * 1.7), ab = prog(st, 1), sq = near(3), dd = st < 4 ? near(4) : 1, BR = '#92400e', left = s.b1 < 0 ? 1 : -1;
  g.axes({ xticks: false, yticks: false });
  const tk = (x, y, t, c) => g.text(x, y, t, { ...op, bold: false, color: c, dy: x ? .85 * f : 0, dx: x ? 0 : .9 * f * left });
  g.drop(...A, { color: C.main, op: .6 }).drop(...B, { color: C.sub, op: .6 });
  tk(A[0], 0, 'a_{1}', C.main); if (s.b1) tk(s.b1, 0, 'b_{1}', C.sub); g.text(A[0], A[1] / 2, 'a_{2}', { ...op, bold: false, color: C.main, dx: .85 * f }); tk(0, s.b2, 'b_{2}', C.sub);
  // 3：OA, OB を斜辺とする直角三角形　4：AB を斜辺とする直角三角形
  if (sq > .02) { const tri = (P, c) => { const Q = [P[0], 0]; if (!P[0]) return; g.poly([O, Q, P], { fill: c, fop: .2 * sq, color: 'none' }); g.seg(O, Q, { color: c, w: 5, op: sq }).seg(Q, P, { color: c, w: 5, op: sq }); if (sq > .6) g.angle(Q, O, P, { right: true, r: 16, color: c }); }; tri(A, C.main); tri(B, C.sub); }
  if (dd > .02 && s.b2 > 1) { const K = [B[0], A[1]]; g.poly([A, K, B], { fill: C.max, fop: .22 * dd, color: 'none' }).seg(A, K, { color: BR, w: 5, op: dd }).seg(K, B, { color: BR, w: 5, op: dd }); if (dd > .6) { g.angle(K, A, B, { right: true, r: 16, color: BR }); g.side(A, K, 'a_{1}-b_{1}', { from: [1, -9], color: BR, bold: true, at: .68 }); g.side(K, B, 'b_{2}-a_{2}', { from: s.b1 > 2 || s.b1 < 0 ? A : [-9, 2], color: BR, bold: true, at: .5 }); } }
  if (ab > .02) g.seg(A, [A[0] + (B[0] - A[0]) * ab, A[1] + (B[1] - A[1]) * ab], { color: C.max, w: 5 });
  g.arrow(O, A, { color: C.main, w: 5, head: 4 }).arrow(O, B, { color: C.sub, w: 5, head: 4 });
  if (st <= 2) g.angle(O, A, B, { label: 'θ', r: 30, w: 2.6 });
  g.pt(...O, { r: 5 }).pt(...A, { r: 6, color: C.main }).pt(...B, { r: 9, color: C.sub });
  g.text(...A, 'A', { ...op, color: C.main, dx: .7 * f, dy: -.8 * f }).text(...B, 'B', { ...op, color: C.sub, dy: -1.15 * f, dx: s.b1 < 0 ? -.5 * f : .2 * f });
}
const Q1 = 'a_1^2+a_2^2', Q2 = 'b_1^2+b_2^2', AB2 = '\\mathrm{AB}^2', OA2 = '\\mathrm{OA}^2', OB2 = '\\mathrm{OB}^2';
const STEPS = s => {
  const H = '\\mathrm{H}', OH = '\\mathrm{OH}', bc = `|${B}|\\cos\\theta`, th = pol(s) ? s.th : 60;
  if (comp(s)) return [
    '$\\mathrm{A}(a_1,\\ a_2),\\ \\mathrm{B}(b_1,\\ b_2)$。角 $\\theta$ が分からなくても、成分だけで内積を求めたい。',
    `$\\triangle\\mathrm{OAB}$ で余弦定理。$${AB2}=${OA2}+${OB2}-2\\,\\mathrm{OA}\\cdot\\mathrm{OB}\\cos\\theta$`,
    `$\\mathrm{OA}\\cdot\\mathrm{OB}\\cos\\theta$ は内積そのもの。だから $2\\,${DOT}=${OA2}+${OB2}-${AB2}$。3辺の長さで決まる。`,
    s.b1 ? `青と紫の直角三角形で三平方の定理。$${OA2}=${Q1}$、$${OB2}=${Q2}$` : `青い直角三角形で $${OA2}=${Q1}$。$b_1=0$ なので $${OB2}=b_2^2$。式は $${Q2}$ のまま使える。`,
    s.b2 > 1 ? `赤い直角三角形で三平方の定理。$${AB2}=(a_1-b_1)^2+(a_2-b_2)^2$` : `$a_2=b_2$ なので $\\mathrm{AB}$ は水平。$${AB2}=(a_1-b_1)^2$。式は $(a_1-b_1)^2+(a_2-b_2)^2$ のまま使える。`,
    `これを展開すると $${AB2}=${OA2}+${OB2}-2(a_1b_1+a_2b_2)$。余弦定理と比べて $${DOT}=a_1b_1+a_2b_2$`];
  const q0 = `定義は $${DOT}=|${A}||${B}|\\cos\\theta$。この中の $${bc}$ は、図のどこの長さか。`;
  if (th === 0) return [q0, `$${B}$ は $${A}$ と同じ向き。$${H}$ は $\\mathrm{B}$ に重なり、$${bc}=|${B}|=${OH}$`, `$${DOT}=|${A}|\\times ${bc}=|${A}|\\times ${OH}$`];
  if (th < 90) return [q0, `直角三角形 $\\mathrm{OHB}$ で $\\cos\\theta=\\dfrac{${OH}}{|${B}|}$。だから $${bc}=${OH}$`, `$${DOT}=|${A}|\\times ${bc}=|${A}|\\times ${OH}$`];
  if (th === 90) return [q0, `$${H}$ は $\\mathrm{O}$ に重なり、$${OH}=0$。$\\cos90^\\circ=0$ なので $${bc}=0$`, `$${DOT}=|${A}|\\times0=0$。垂直なら内積は $0$。`];
  return [q0, th === 180 ? `$${B}$ は $${A}$ と反対の向き。$${H}$ は $\\mathrm{B}$ に重なり $${OH}=|${B}|$、$${bc}=-|${B}|=-${OH}$` : `直角三角形 $\\mathrm{OHB}$ の角は $180^\\circ-\\theta$。$${OH}=|${B}|\\cos(180^\\circ-\\theta)=-${bc}$`, `$${bc}=-${OH}$ だから、$${DOT}=-|${A}|\\times ${OH}$。鈍角なら内積は負。`];
};
MA.define({
  id: 'mC-dot', subject: 'C', unit: '平面上のベクトル',
  title: '内積と正射影',
  lead: `$${B}$ の終点を動かして、直線に落とした影 $\\mathrm{OH}$ と内積の関係を見よう。`,
  problem: s => comp(s) ? `$${A}=(a_1,\\ a_2),\\ ${B}=(b_1,\\ b_2)$ のなす角を $\\theta$ とする。内積 $${DOT}=|${A}||${B}|\\cos\\theta$ を、$a_1,\\ a_2,\\ b_1,\\ b_2$ で表せ。` : !perp(s) ? `始点が $\\mathrm{O}$ で $\\vec{0}$ でない $${A},\\ ${B}$ のなす角を $\\theta$、$${B}$ の終点 $\\mathrm{B}$ から $${A}$ をふくむ直線に下ろした垂線の足を $\\mathrm{H}$ とする。$${DOT}$ を $|${A}|$ と $\\mathrm{OH}$ の長さで表せ。`
    : `$|${A}|=5$ とし、$${A}$ に垂直な直線を $\\ell$ とする。$${A}$ と $${B}$ の始点は $\\mathrm{O}$ で、$${B}$ の終点が $\\ell$ の上を動くとき、$${DOT}$ はどう変わるか。`,
  vary: s => comp(s) ? '点 $\\mathrm{B}$（$b_1$ を $-3$ から $3$ まで、$b_2$ を $1$ から $4$ まで）。$\\mathrm{A}(5,\\ 1)$ は動かさない' : !perp(s) ? `$\\theta$（なす角）を $0${DEG}$ から $180${DEG}$ まで、$|${B}|$ と $|${A}|$` : `$t$（$${B}$ の終点の、$\\ell$ の上での位置）を $-4$ から $4$ まで、$p$（$\\ell$ の位置）`,
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '調べること', init: 'polar', options: [['polar', '長さ'], ['comp', '成分'], ['perp', '垂線の上']],
      onset: (v, s) => { if (v === 'comp') return { st: 0 }; if (comp(s)) return { st: 0 }; const q = S(s); return v === s.mode ? {} : v === 'perp' ? { p: MA.clamp(half(q.p), -3, 3), t: half(q.t) } : { st: 0, r: half(q.r), th: q.zero ? s.th : 5 * Math.round(q.th / 5) }; } },
    { key: 'st', type: 'step', init: 0, ms: 1500, steps: STEPS, when: s => !perp(s) },
    { key: 'th', label: '$\\theta$', name: 'θ', min: 0, max: 180, step: 5, init: 60, marks: [0, 60, 90, 120, 180], show: v => v + DEG, when: pol },
    { key: 'r', label: `$|${B}|$`, name: 'bの大きさ', min: 2, max: 5, step: .5, init: 4, when: pol },
    { key: 'k', label: `$|${A}|$`, name: 'aの大きさ', min: 2, max: 5, step: .5, init: 5, when: pol },
    { key: 'b1', label: '$b_1$', name: 'b1', min: -3, max: 3, step: 1, init: 2, marks: [0], when: comp },
    { key: 'b2', label: '$b_2$', name: 'b2', min: 1, max: 4, step: 1, init: 4, when: comp },
    { key: 't', label: '$t$', name: 't', min: -4, max: 4, step: .5, init: 3.5, marks: [0], when: perp },
    { key: 'p', label: '$p$', name: 'p', min: -3, max: 3, step: .5, init: 2, marks: [0], when: perp }
  ],
  plots: [
    { ratio: .66, when: pol, view: { x: [-5.6, 5.9], y: [-1.3, 5.7], equal: true, pad: [8, 10, 8, 10] }, draw, handles },
    { ratio: .66, when: comp, view: { x: [-3.7, 6.1], y: [-.75, 5], equal: true, pad: [8, 10, 6, 10] }, draw: drawComp, handles: s => [{ x: s.b1, y: s.b2, name: '点B', move: (x, y) => ({ b1: x, b2: y }) }] },
    { ratio: .86, when: perp, view: { x: [-4.4, 6], y: [-4.6, 5], equal: true, pad: [6, 10, 6, 10] }, draw, handles }
  ],
  table: (s, on) => {
    if (pol(s) && s.st < 2 || comp(s) && s.st < 5) return null;
    if (comp(s)) { const [x, y] = AA, d = (x - s.b1) ** 2 + (y - s.b2) ** 2, n = v => v < 0 ? `(${v})` : v; return { title: `$${A}=(${x},\\ ${y}),\\ ${B}=(${s.b1},\\ ${s.b2})$ で確かめる`, rows: [
      [`$\\dfrac{${x * x + y * y}+${s.b1 ** 2 + s.b2 ** 2}-${d}}{2}$`, { calc: 'len', label: '3辺の長さから', value: `$${(x * x + y * y + s.b1 ** 2 + s.b2 ** 2 - d) / 2}$` }],
      [`$${x}\\times${n(s.b1)}+${y}\\times${n(s.b2)}$`, { calc: 'comp', label: '成分から', value: `$${x * s.b1 + y * s.b2}$` }]], note: on('len') && on('comp') ? '同じ値。角を測らなくても内積が求まる。' : '' }; }
    const q = S(s), OH = '\\mathrm{OH}', v = `$${dec(q.dot)}$`, c = x => `\\textcolor{${COL[q.kind]}}{${x}}`;
    if (!perp(s)) return { rows: [
      ['定義の式', { calc: 'def', label: `$|${A}||${B}|\\cos\\theta$`, value: v }],
      [`$${c(OH)}=${dec(Math.abs(q.p))}$`, { calc: 'oh', label: `$|${A}|\\times ${c(OH)}$`, value: `$${dec(Math.abs(q.dot))}$` }]],
      note: !(on('def') && on('oh')) ? '' : q.kind === 0 ? `同じ値。$${DOT}=|${A}|\\times\\mathrm{OH}$` : q.kind === 1 ? `どちらも $0$。$${A}\\perp ${B}$ のとき $${DOT}=0$` : `符号だけが逆。$${DOT}=-|${A}|\\times\\mathrm{OH}$` };
    const VH = '\\overrightarrow{\\mathrm{OH}}', zero = '決まらない';
    return { head: ['', '大きさ', `$${A}$ との角`, ''], rows: [
      [`$\\textcolor{${C.sub}}{${B}}$`, `$${dec(q.r)}$`, q.zero ? zero : `$${dec(q.th)}${DEG}$`, { calc: 'b', label: `$${DOT}$`, value: v }],
      [`$${c(VH)}$`, `$${dec(Math.abs(q.p))}$`, q.p ? `$${q.p > 0 ? 0 : 180}${DEG}$` : zero, { calc: 'h', label: `$${A}\\cdot ${VH}$`, value: v }]],
      note: !(on('b') && on('h')) ? '' : `どちらも $${dec(q.dot)}$。$${B}$ の終点が $\\ell$ のどこにあっても同じ。` };
  },
  points: [
    `定義：$${DOT}=|${A}||${B}|\\cos\\theta$。成分では $${DOT}=a_1b_1+a_2b_2$`,
    `$0${DEG}\\leqq\\theta<90${DEG}$ なら $${DOT}=|${A}|\\times\\mathrm{OH}$`,
    `$90${DEG}<\\theta\\leqq180${DEG}$ なら $${DOT}=-|${A}|\\times\\mathrm{OH}$。$\\theta=90${DEG}$ なら $0$`,
    `正射影のベクトル：$\\overrightarrow{\\mathrm{OH}}=\\dfrac{${DOT}}{|${A}|^2}\\,${A}$`
  ],
  exercises: [
    { level: '基本', q: `$|${A}|=6,\\ |${B}|=5$、なす角が $120${DEG}$ のとき、$${B}$ の $${A}$ への正射影の符号つき長さと、内積 $${DOT}$ を求めよ。`, hint: '影は $\\vec{a}$ と同じ側か、反対側か。',
      a: `正射影の符号つき長さは $5\\cos120${DEG}=-\\dfrac52$。<br>$${DOT}=6\\times\\left(-\\dfrac52\\right)=-15$` },
    { level: '基本', q: `$${A}=(2,\\ 1),\\ ${B}=(1,\\ 3)$ のなす角 $\\theta$ を求めよ。`, hint: '成分で内積を求め、大きさで割る。',
      a: `$${DOT}=2\\cdot1+1\\cdot3=5$、$|${A}|=\\sqrt5,\\ |${B}|=\\sqrt{10}$。<br>$\\cos\\theta=\\dfrac{5}{\\sqrt5\\sqrt{10}}=\\dfrac{1}{\\sqrt2}$ より $\\theta=45${DEG}$` },
    { level: '標準', q: `$${A}=(2,\\ -1),\\ ${B}=(7,\\ 4)$ とする。$${B}$ を、$${A}$ に平行なベクトルと $${A}$ に垂直なベクトルの和で表せ。`, hint: `$${A}$ に平行な方は正射影のベクトル $\\dfrac{${DOT}}{|${A}|^2}${A}$。`,
      a: `$${DOT}=14-4=10,\\ |${A}|^2=5$ より、平行な方は $\\dfrac{10}{5}${A}=(4,\\ -2)$。<br>残りは $(7,\\ 4)-(4,\\ -2)=(3,\\ 6)$ で、$${A}$ との内積は $6-6=0$ だから確かに垂直。<br>よって $${B}=(4,\\ -2)+(3,\\ 6)$` },
    { level: '標準', q: `$${A}=(1,\\ 3),\\ ${B}=(x,\\ -2)$ のなす角が<b>鈍角</b>となるような $x$ の値の範囲を求めよ。`, hint: `$${DOT}<0$ から、鈍角でないものを除く。`,
      a: `$${DOT}=x-6<0$ より $x<6$。<br>ただし $\\theta=180${DEG}$ は鈍角でないので除く。$${B}=m${A}\\ (m<0)$ とおくと $3m=-2$ から $m=-\\dfrac23$、$x=-\\dfrac23$。<br>よって $x<-\\dfrac23,\\ -\\dfrac23<x<6$` },
    { level: '発展', q: `$${A}=(3,\\ 1)$ とする。$${DOT}=20$ を満たす $${B}$ のうち、大きさが最小のものを求めよ。`, hint: '条件を満たす終点はどんな直線に並ぶか。原点からその直線への最短は？',
      a: `終点は $${A}$ に垂直な1本の直線に並ぶ。$\\mathrm{O}$ から最も近いのは垂線の足で、このとき $${B}$ は $${A}$ と同じ向き。<br>$${B}=\\dfrac{20}{|${A}|^2}${A}=\\dfrac{20}{10}(3,\\ 1)=(6,\\ 2)$、大きさは $2\\sqrt{10}$。` }
  ]
});
})();
