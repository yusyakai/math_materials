(() => {
const { C, num } = MA, M = MA.math['mA-inscribed-angle'];
const S = s => s.mode === 'on' ? M.on(s.c, s.p) : M.off(s.e, s.f, s.k), RAD = Math.PI / 180;
const deg = v => `$${num(v, 1)}^\\circ$`, dg = v => `${num(v, 1)}°`, CA = C.accent, CB = C.min, CC = C.main;
/** 頂点V、向きdを中心線とする角の印。大きさ a（度）が0〜360でもかける。文字は中に入る距離まで離す */
function wedge(g, V, mid, a, col, o = {}) {
  const r = (o.r || 34) * g.u / g.kx, t0 = mid - a * RAD / 2, t1 = mid + a * RAD / 2, pt = t => [V[0] + r * Math.cos(t), V[1] + r * Math.sin(t)], ps = [V];
  for (let i = 0; i <= 40; i++) ps.push(pt(t0 + (t1 - t0) * i / 40));
  g.poly(ps, { fill: col, fop: o.fop ?? .28, color: 'none' });
  if (Math.abs(a - 90) < 1e-9 && !o.noRight) { const k = r * .55, A = [Math.cos(t0) * k, Math.sin(t0) * k], B = [Math.cos(t1) * k, Math.sin(t1) * k]; g.poly([[V[0] + A[0], V[1] + A[1]], [V[0] + A[0] + B[0], V[1] + A[1] + B[1]], [V[0] + B[0], V[1] + B[1]]], { close: false, color: col, w: 2.4 }); }
  else g.arc(V, r, t0, t1, { color: col, w: 2.8 });
  if (o.label === false) return;
  const w = g.fs * (o.size || 1) * .95, need = a < 170 ? w / Math.tan(a * RAD / 2) + w * .3 : 0, d = Math.min(Math.max(r * g.kx + g.fs * .95, need), 5.2 * g.fs) / g.kx;
  g.text(V[0] + d * Math.cos(mid), V[1] + d * Math.sin(mid), o.label || dg(a), { fixed: true, anchor: 'm', color: col, bold: true, size: o.size });
}
const bis = (u, v) => Math.atan2(u[1] + v[1], u[0] + v[0]), dir = (a, b) => { const d = M.sub(b, a), L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
/** 円の外側に点の名前を置く */
const name = (g, t, th, col, r = M.R) => { const e = g.fs * (1.15 + (t.length > 1 ? 1.1 * Math.abs(Math.cos(th * RAD)) : 0)) / g.kx; g.text((r + e) * Math.cos(th * RAD), (r + e) * Math.sin(th * RAD), t, { fixed: true, anchor: 'm', color: col, bold: true, size: 1.1 }); };
const ring = (g, r, lab) => { g.circle([0, 0], M.R, { color: '#64748b', w: 2.6 }).arc([0, 0], M.R, r.tA * RAD, r.tB * RAD, { color: C.gold, w: 7 });
  g.seg([0, 0], r.A, { color: CC, w: 2.4 }).seg([0, 0], r.B, { color: CC, w: 2.4 }); wedge(g, [0, 0], -Math.PI / 2, r.c, CC, { r: 25, fop: .16, noRight: true, label: lab }); };

function drawOn(g, s) {
  const r = S(s), { A, B, P, Q, w } = r;
  if (s.h && (w === 'up' || w === 'arc')) { g.poly([[0, 0], P, A], { fill: C.sub, fop: .13, color: 'none' }).poly([[0, 0], P, B], { fill: CB, fop: .13, color: 'none' }); g.seg(P, [-P[0], -P[1]], { color: C.sub, w: 2.6, dash: true }).pt(-P[0], -P[1], { r: 4.5, color: C.sub }); if (w === 'up' && Math.min(...[A, B].map(X => Math.hypot(X[0] + P[0], X[1] + P[1]))) * g.kx > g.fs * 2) name(g, 'D', r.tP + 180, C.sub); }
  ring(g, r);
  if (w === 'arc') { g.seg(Q, A, { color: C.sub, w: 2.4 }).seg(Q, B, { color: C.sub, w: 2.4 }); wedge(g, Q, -Math.PI / 2, r.half, CA, { r: 30 }); }
  const T = [P[0] + r.u[0], P[1] + r.u[1]], V = [P[0] + r.v[0], P[1] + r.v[1]];
  // 主役の角の2辺をふくむ直線。Pが A（B）に近いほど、直線PA（PB）は接線に近づく
  const la = w === 'A' || (w !== 'B' && !(r.nearB)), lt = (p, q, hot) => g.line(p, q, { color: hot ? CA : C.gray, w: hot ? 3 : 1.4, dash: !hot });
  if (w === 'A' || w === 'B') { lt(P, w === 'A' ? T : V, true); g.seg(A, B, { color: C.ink, w: 4.5 }); g.angle(P, [0, 0], w === 'A' ? T : V, { right: true, color: CC, r: 20, w: 1.8 });
    const d = w === 'A' ? r.u : r.v; g.text(P[0] - d[0] * 1.5, P[1] - d[1] * 1.5, '接線', { color: CA, bold: true, dir: w === 'A' ? 'nw' : 'ne', gap: 6 * g.u }); }
  else { la ? lt(P, A, true) : lt(P, B, true); g.seg(P, A, { color: C.ink, w: 4.5 }).seg(P, B, { color: C.ink, w: 4.5 }); }
  if (w === 'arc') { wedge(g, P, bis(dir(P, A), dir(P, B)), r.apb, CB, { r: 24 }); }
  wedge(g, P, bis(r.u, r.v), r.half, CA, { r: 40 });
  // 名前：近いときは円周にそってずらす
  const p = r.p, back = ((p + r.c) % 360 + 540) % 360 - 180, G = 15; let tn = r.tP; if (Math.abs(p) < G) tn = r.tA - Math.sign(p) * G; else if (Math.abs(back) < G) tn = r.tB - Math.sign(back) * G;
  if (w === 'A') name(g, 'P=A', r.tA, CA); else name(g, 'A', r.tA, C.ink); if (w === 'B') name(g, 'P=B', r.tB, CA); else name(g, 'B', r.tB, C.ink);
  if (w === 'arc') { name(g, 'Q', 90, C.sub); g.pt(...Q, { r: 5, color: C.sub }); }
  g.pt(...A, { r: 5.5 }).pt(...B, { r: 5.5 }).pt(0, 0, { r: 5, color: CC }).text(0, 0, 'O', { color: CC, bold: true, dir: 'n', gap: 8 * g.u }).pt(...P, { r: 9.5, color: CA });
  if (w === 'up' || w === 'arc') name(g, 'P', tn, CA);
}
function drawOff(g, s) {
  const r = S(s), { A, B, P, Q, w } = r, low = P[1] * g.ky < g.fs * 3.2 && Math.abs(P[0]) * g.kx < g.fs * 6; ring(g, r, low ? false : undefined); // P が中心に近いときは中心角の文字を出さない（結果の欄にある）
  g.seg(A, B, { color: C.gray, w: 1.6 }).seg(r.M, w === 'out' ? P : Q, { color: C.gray, w: 1.3, dash: true }); // 破線：Pが動く道
  if (w !== 'on') { g.poly(w === 'in' ? [A, Q, B, P] : [A, P, B, Q], { fill: C.sub, fop: .12, color: 'none' }); g.seg(Q, A, { color: C.sub, w: 2.4, dash: true }).seg(Q, B, { color: C.sub, w: 2.4, dash: true }); }
  g.seg(P, A, { color: C.ink, w: 4.5 }).seg(P, B, { color: C.ink, w: 4.5 });
  const near = Math.hypot(P[0] - Q[0], P[1] - Q[1]) * g.kx < 4.4 * g.fs, bp = bis(dir(P, A), dir(P, B)), col = w === 'on' ? CA : w === 'in' ? C.max : CB;
  if (w !== 'on') wedge(g, Q, bis(dir(Q, A), dir(Q, B)), r.half, CA, { r: near && w === 'out' ? 24 : 28, label: near ? false : undefined });
  wedge(g, P, bp, r.apb, col, { r: 36, label: near && w === 'out' ? false : undefined });
  if (near && w !== 'on') { const e = w === 'in' ? Q : P; g.text(...e, w === 'in' ? `Q  ${dg(r.half)}` : `P  ${dg(r.apb)}`, { color: w === 'in' ? CA : col, bold: true, dir: s.f > 90 ? 'nw' : 'ne', gap: 12 * g.u }); g.text(...(w === 'in' ? P : Q), w === 'in' ? 'P' : `Q  ${dg(r.half)}`, { color: w === 'in' ? col : CA, bold: true, dir: s.f > 90 ? 'w' : 'e', gap: 12 * g.u }); }
  else { g.text(...P, w === 'on' ? 'P=Q' : 'P', { color: col, bold: true, dir: 'n', gap: 12 * g.u, size: 1.1 }); if (w !== 'on') g.text(...Q, 'Q', { color: CA, bold: true, dir: s.f > 90 ? 'nw' : 'ne', gap: 8 * g.u, size: 1.1 }); }
  name(g, 'A', r.tA, C.ink); name(g, 'B', r.tB, C.ink);
  g.pt(...A, { r: 5.5 }).pt(...B, { r: 5.5 }).pt(0, 0, { r: 5, color: CC }).pt(...Q, { r: 5.5, color: CA }).pt(...P, { r: 9.5, color: col });
  if (!low) g.text(0, 0, 'O', { color: CC, bold: true, dir: 'n', gap: 8 * g.u });
}
MA.define({
  id: 'mA-inscribed-angle', subject: 'A', unit: '図形の性質',
  title: '円周角と内接四角形・接弦定理',
  lead: '点 $\\mathrm{P}$ を円周にそって動かし、$\\mathrm{A}$ を<b>通り越して</b>みよう。変わる角と、変わらない角はどれだろう。',
  params: [
    { key: 'mode', type: 'choice', label: '点 $\\mathrm{P}$ の動く所', init: 'on', options: [['on', '円周の上'], ['off', '円の内と外']] },
    { key: 'p', label: '$\\mathrm{P}$ の位置（$\\mathrm{A}$ から）', name: 'Pの位置', min: -180, max: 180, step: 1, init: 85, marks: [[0, 'A']], show: v => `${v}^\\circ`, when: s => s.mode === 'on' },
    { key: 'c', label: '弧 $\\mathrm{AB}$ の中心角', name: '中心角', min: 40, max: 320, step: 10, init: 110, marks: [[180, '半円']], show: v => `${v}^\\circ`, when: s => s.mode === 'on' },
    { key: 'k', label: '$\\mathrm{P}$ の遠さ（円周で 1）', name: '遠さ', min: .4, max: 1.3, step: .05, init: .7, marks: [[1, '円周']], when: s => s.mode === 'off' },
    { key: 'f', label: '$\\mathrm{P}$ の方向', name: 'Pの方向', min: 40, max: 140, step: 5, init: 75, marks: [[90, '真上']], show: v => `${v}^\\circ`, when: s => s.mode === 'off' },
    { key: 'e', label: '弧 $\\mathrm{AB}$ の中心角', name: '中心角', min: 40, max: 220, step: 10, init: 110, marks: [[180, '半円']], show: v => `${v}^\\circ`, when: s => s.mode === 'off' },
    { key: 'h', type: 'toggle', label: '直線 $\\mathrm{PO}$ を引く', init: false, when: s => s.mode === 'on' },
    { key: 'g', type: 'toggle', label: '角の大きさをグラフにする', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .92, view: s => s.mode === 'on' ? { x: [-3.7, 3.7], y: [-3.75, 3.75], equal: true } : { x: [-3.8, 3.8], y: [-3.7, 5.3], equal: true },
      draw(g, s) { (s.mode === 'on' ? drawOn : drawOff)(g, s); },
      handles: s => { const r = S(s); return [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y) => {
        if (s.mode === 'on') { if (Math.hypot(x, y) < .2) return {}; let p = Math.round(r.tA - Math.atan2(y, x) / RAD); p = ((p + 180) % 360 + 360) % 360 - 180; const b = r.c > 180 ? 360 - r.c : -r.c; if (Math.abs(p) <= 2) p = 0; if (Math.abs(p - b) <= 2) p = b; return { p }; }
        const dx = x - r.M[0], dy = y - r.M[1], f = MA.clamp(Math.atan2(Math.max(dy, .01), dx) / RAD, 40, 140), F = Math.round(f / 5) * 5; return { f: F, k: MA.clamp(Math.hypot(dx, dy) / M.off(s.e, F, 1).L, .4, 1.3) }; } }]; } },
    { ratio: .6, when: s => s.g, title: '縦軸は $\\angle\\mathrm{APB}$ の大きさ（度）',
      view: s => s.mode === 'on' ? { x: [-215, 215], y: [-22, 200], pad: [14, 16, 12, 10] } : { x: [.3, 1.36], y: [-22, 200], pad: [14, 16, 12, 10] }, draw(g, s) {
      const r = S(s), tx = (x, y, t, col, d) => g.text(x, y, t, { color: col, bold: true, dir: d });
      if (s.mode === 'on') {
        const c = r.c, h = r.half, b = c > 180 ? 360 - c : -c, seg = (p, q, y, col) => q > p && g.seg([p, y], [q, y], { color: col, w: 5 });
        g.axes({ x: '', y: '', origin: false, xticks: [[b, 'B'], ...(Math.abs(b) < 150 ? [[-180, '-180'], [180, '180']] : [])], yticks: [[90, '90'], [180, '180']] });
        if (b < 0) { seg(-180, b, h, CA); seg(b, 0, 180 - h, CB); seg(0, 180, h, CA); } else { seg(-180, 0, 180 - h, CB); seg(0, b, h, CA); seg(b, 180, 180 - h, CB); }
        for (const x of Math.abs(b) === 180 ? [0, -180, 180] : [0, b]) { g.seg([x, 0], [x, 180], { color: C.gray, w: 1.2, dash: true }); g.pt(x, h, { open: true, color: CA, r: 5 }); if (c !== 180) g.pt(x, 180 - h, { open: true, color: CB, r: 5 }); }
        g.text(0, 0, 'A', { fixed: true, anchor: 'm', dy: g.fs * .95, dx: -g.fs * .1, bold: true });
        if (r.apb !== null) { g.seg([r.p, 0], [r.p, r.apb], { color: CA, w: 2, dash: true }); g.pt(r.p, r.apb, { r: 9, color: r.w === 'up' ? CA : CB }); tx(r.p, r.apb, dg(r.apb), r.w === 'up' ? CA : CB, 'n'); }
        else tx(r.p, 0, '決まらない', CA, 'ne');
      } else {
        g.axes({ x: '', y: '', origin: false, xticks: [[.5, '0.5'], [1, '円周']], yticks: false }).seg([.36, r.half], [1.34, r.half], { color: CA, w: 2.6, dash: true });
        const F = k => M.off(s.e, s.f, k).apb; g.fn(F, { from: .4, to: 1, color: C.max, w: 5 }).fn(F, { from: 1, to: 1.3, color: CB, w: 5 }).seg([1, 0], [1, 180], { color: C.gray, w: 1.2, dash: true });
        g.text(.42, r.half, `円周角 ${dg(r.half)}`, { color: CA, bold: true, dir: 'se' });
        const col = r.w === 'on' ? CA : r.w === 'in' ? C.max : CB; g.seg([s.k, 0], [s.k, r.apb], { color: col, w: 2, dash: true }).pt(s.k, r.apb, { r: 9, color: col }); if (r.w !== 'on') tx(s.k, r.apb, dg(r.apb), col, 'ne');
      }
    } }
  ],
  formula: s => { const r = S(s), h = num(r.half);
    if (s.mode === 'off') return `$\\angle\\mathrm{APB}=${num(r.apb, 1)}^\\circ${r.w === 'on' ? '=' : r.w === 'in' ? '>' : '<'}\\angle\\mathrm{AQB}${r.w === 'on' ? '' : `=${h}^\\circ`}$`;
    return r.w === 'up' ? `$\\angle\\mathrm{APB}=\\dfrac12\\times ${r.c}^\\circ=${h}^\\circ$` : r.w === 'arc' ? `$\\angle\\mathrm{APB}=180^\\circ-${h}^\\circ=${num(r.apb)}^\\circ$` : `接線と弦 $\\mathrm{AB}$ の角 $=\\dfrac12\\times ${r.c}^\\circ=${h}^\\circ$`; },
  readout: s => { const r = S(s);
    if (s.mode === 'off') return [['中心角 $\\angle\\mathrm{AOB}$（弧 $\\mathrm{AB}$ の側）', deg(r.c), CC], ['円周角 $\\angle\\mathrm{AQB}$', deg(r.half), CA], ['$\\angle\\mathrm{APB}$', deg(r.apb), r.w === 'on' ? CA : r.w === 'in' ? C.max : CB], ['$\\angle\\mathrm{PAQ}+\\angle\\mathrm{PBQ}$', deg(r.da + r.db), C.sub]];
    return [['中心角 $\\angle\\mathrm{AOB}$（弧 $\\mathrm{AB}$ の側）', deg(r.c), CC], ['$\\angle\\mathrm{APB}$', r.apb === null ? '決まらない（$\\mathrm{P}$ が重なる）' : deg(r.apb), r.w === 'arc' ? CB : CA],
      r.w === 'up' ? ['直線 $\\mathrm{PA}$ と $\\mathrm{PB}$ の角', deg(r.half), CA] : r.w === 'arc' ? ['<b>赤紫</b>の角（外角と、向かいの $\\angle\\mathrm{AQB}$）', deg(r.half), CA] : [`${r.w === 'A' ? '$\\mathrm{A}$' : '$\\mathrm{B}$'} での接線と弦の角`, deg(r.half), CA]]; },
  cases: s => { const w = S(s).w;
    return s.mode === 'off' ? [{ when: '$\\mathrm{P}$ が円の内側', then: '$\\angle\\mathrm{APB}>$ 円周角', on: w === 'in' }, { when: '$\\mathrm{P}$ が円周上', then: '$\\angle\\mathrm{APB}=$ 円周角', on: w === 'on' }, { when: '$\\mathrm{P}$ が円の外側', then: '$\\angle\\mathrm{APB}<$ 円周角', on: w === 'out' }]
      : [{ when: '弧 $\\mathrm{AB}$ の反対側', then: '円周角 $=$ 中心角の半分', on: w === 'up' }, { when: '$\\mathrm{A}$ または $\\mathrm{B}$ と一致', then: '接線と弦の角 $=$ 中心角の半分', on: w === 'A' || w === 'B' }, { when: '弧 $\\mathrm{AB}$ の上', then: '$180^\\circ-$（中心角の半分）', on: w === 'arc' }]; },
  questions: [
    { q: '$\\mathrm{P}$ を $\\mathrm{A}$ のすぐ近くまで動かすと、線分 $\\mathrm{PA}$ はとても短くなる。このとき $\\angle\\mathrm{APB}$ はどうなるだろう。動かす前に予想しよう。', set: { mode: 'on', p: 85, c: 110 },
      a: '大きさは変わらない。辺の長さは変わっても、$\\mathrm{P}$ が弧 $\\mathrm{AB}$ の反対側の弧にある間は、どこでも中心角の半分になる。「直線 $\\mathrm{PO}$ を引く」を入れると、二等辺三角形 $\\mathrm{OPA}$、$\\mathrm{OPB}$ が見えて理由が分かる。', show: { mode: 'on', p: 8, c: 110, h: true } },
    { q: '$\\mathrm{P}$ が $\\mathrm{A}$ を通り越すと、$\\angle\\mathrm{APB}$ は急に別の大きさになる。「結果をかくす」を押し、図の角だけを見て考えよう。前の大きさと後の大きさには、どんな関係があるだろう。それはなぜだろう。', set: { mode: 'on', p: 10, c: 110 },
      a: '2つを加えると $180^\\circ$。反対側では、見込む弧がもう一方の弧にかわる。2つの弧の中心角の和は $360^\\circ$ なので、その半分どうしの和は $180^\\circ$ になる。これが「円に内接する四角形の対角の和は $180^\\circ$」である。', show: { mode: 'on', p: -45, c: 110 } },
    { q: '$\\mathrm{P}$ がちょうど $\\mathrm{A}$ に重なると、直線 $\\mathrm{PA}$ は1本に決まらない。では、$\\mathrm{P}$ が $\\mathrm{A}$ に近づくとき、直線 $\\mathrm{PA}$ はどんな直線に近づくだろう。赤紫の角はどうなるだろう。', set: { mode: 'on', p: 25, c: 110 },
      a: '$\\mathrm{A}$ における<b>接線</b>に近づく。赤紫の角は前も後も同じ大きさなので、接線と弦 $\\mathrm{AB}$ のつくる角も、その角の内側にある弧 $\\mathrm{AB}$ に対する円周角に等しい（接弦定理）。', show: { mode: 'on', p: 0, c: 110 } },
    { q: '直線 $\\mathrm{AB}$ について $\\mathrm{Q}$ と同じ側に点 $\\mathrm{P}$ をとる。$\\angle\\mathrm{APB}=\\angle\\mathrm{AQB}$ となる点は、円周の上<b>以外</b>にもあるだろうか。「結果をかくす」を押して予想しよう。', set: { mode: 'off', k: .7, f: 75, e: 110 },
      a: 'ない。内側では三角形の外角の関係から $\\angle\\mathrm{PAQ}+\\angle\\mathrm{PBQ}$ の分だけ大きくなり、外側では同じ分だけ小さくなる。だから、角が等しければ $\\mathrm{P}$ は円周上にある（円周角の定理の逆）。', show: { mode: 'off', k: 1, f: 75, e: 110 } }
  ],
  explain: `<h3>円周角はなぜ中心角の半分か</h3><p>$\\mathrm{OA}=\\mathrm{OP}=\\mathrm{OB}$ だから、三角形 $\\mathrm{OPA}$ と $\\mathrm{OPB}$ は二等辺三角形。直線 $\\mathrm{PO}$ が円と再び交わる点を $\\mathrm{D}$ とすると、外角の関係から $\\angle\\mathrm{AOD}=2\\angle\\mathrm{APO}$、$\\angle\\mathrm{BOD}=2\\angle\\mathrm{BPO}$。2つを加えて（$\\mathrm{O}$ が $\\angle\\mathrm{APB}$ の外にあるときは引いて）$\\angle\\mathrm{AOB}=2\\angle\\mathrm{APB}$ となる。弧 $\\mathrm{AB}$ が半円なら、円周角は $90^\\circ$。</p>
<h3>1つの動きで3つの定理</h3><p>弧 $\\mathrm{AB}$ の中心角を $2\\alpha$ とする。</p>
<table><tr><th>$\\mathrm{P}$ の位置</th><th>分かること</th></tr><tr><td>弧 $\\mathrm{AB}$ の反対側</td><td>$\\angle\\mathrm{APB}=\\alpha$（円周角の定理）</td></tr><tr><td>$\\mathrm{A}$ に一致した極限</td><td>接線と弦 $\\mathrm{AB}$ の角 $=\\alpha$（接弦定理）</td></tr><tr><td>弧 $\\mathrm{AB}$ の上</td><td>$\\angle\\mathrm{APB}=180^\\circ-\\alpha$（対角の和は $180^\\circ$）<br>外角は $\\alpha$ で、向かいの内角に等しい</td></tr></table>
<p>$\\angle\\mathrm{APB}$ は $\\mathrm{A}$ を通るとき急に変わるが、<b>直線</b> $\\mathrm{PA}$ と $\\mathrm{PB}$ のつくる赤紫の角はつながったまま $\\alpha$ である。接弦定理は、接線に $\\mathrm{OA}$ が垂直なことからも確かめられる。$\\alpha<90^\\circ$ なら $\\angle\\mathrm{OAB}=90^\\circ-\\alpha$ なので、接線と $\\mathrm{AB}$ の角は $90^\\circ-(90^\\circ-\\alpha)=\\alpha$。</p>
<h3>円の内と外（円周角の定理の逆）</h3><p>$\\mathrm{P}$ が直線 $\\mathrm{AB}$ について $\\mathrm{Q}$ と同じ側にあるとき、内側なら $\\angle\\mathrm{APB}>\\angle\\mathrm{AQB}$、外側なら $\\angle\\mathrm{APB}<\\angle\\mathrm{AQB}$。等しくなるのは円周上だけなので、角が等しいことから「4点が1つの円周上にある」と言える。</p>
<h3>つまずきやすい所</h3><ul><li>円周角は「どの弧に対する角か」を先に決める。$\\mathrm{P}$ を<b>含まない</b>ほうの弧を見る。</li><li>接弦定理で等しくなるのは、接線と弦の角の<b>内側にある弧</b>に対する円周角。反対側の弧の円周角ではない。</li><li>円周角の定理の逆は、2点が直線の<b>同じ側</b>にあるときに使う。反対側なら、和が $180^\\circ$ かどうかを調べる。</li></ul>`,
  exercises: [
    { level: '基本', q: '中心 $\\mathrm{O}$ の円周上に2点 $\\mathrm{A},\\mathrm{B}$ があり、$\\angle\\mathrm{AOB}=146^\\circ$ である。長いほうの弧 $\\mathrm{AB}$ の上に点 $\\mathrm{P}$、短いほうの弧 $\\mathrm{AB}$ の上に点 $\\mathrm{Q}$ をとる。$\\angle\\mathrm{APB}$ と $\\angle\\mathrm{AQB}$ を求めよ。', hint: 'それぞれ、自分を含まないほうの弧を見る。',
      a: '$\\angle\\mathrm{APB}=146^\\circ\\div2=73^\\circ$。<br>$\\mathrm{Q}$ が見る弧の中心角は $360^\\circ-146^\\circ=214^\\circ$ なので $\\angle\\mathrm{AQB}=107^\\circ$（$73^\\circ+107^\\circ=180^\\circ$ で確かめられる）。' },
    { level: '基本', q: '円に内接する四角形 $\\mathrm{ABCD}$ で、$\\angle\\mathrm{A}=(3x+10)^\\circ$、$\\angle\\mathrm{B}=(x+35)^\\circ$、$\\angle\\mathrm{C}=(2x+20)^\\circ$ である。$x$ の値と $\\angle\\mathrm{D}$ を求めよ。', hint: '向かい合う角は $\\mathrm{A}$ と $\\mathrm{C}$、$\\mathrm{B}$ と $\\mathrm{D}$。',
      a: '$(3x+10)+(2x+20)=180$ から $x=30$。<br>$\\angle\\mathrm{B}=65^\\circ$ なので $\\angle\\mathrm{D}=180^\\circ-65^\\circ=115^\\circ$。' },
    { level: '標準', q: '$\\mathrm{AB}=\\mathrm{AC}$ の三角形 $\\mathrm{ABC}$ が円に内接している。$\\mathrm{A}$ における接線と弦 $\\mathrm{AB}$ のつくる鋭角が $52^\\circ$ のとき、$\\angle\\mathrm{BAC}$ を求めよ。また、この接線が辺 $\\mathrm{BC}$ と平行であることを示せ。', hint: '接弦定理で $52^\\circ$ と等しい角を探す。',
      a: '接弦定理から $\\angle\\mathrm{ACB}=52^\\circ$。$\\mathrm{AB}=\\mathrm{AC}$ より $\\angle\\mathrm{ABC}=52^\\circ$。よって $\\angle\\mathrm{BAC}=180^\\circ-2\\times52^\\circ=76^\\circ$。<br>接線と $\\mathrm{AB}$ の角と $\\angle\\mathrm{ABC}$ は錯角の位置にあり、どちらも $52^\\circ$ で等しいから、接線と $\\mathrm{BC}$ は平行。' },
    { level: '標準', q: '四角形 $\\mathrm{ABCD}$ で、$\\angle\\mathrm{BAC}=\\angle\\mathrm{BDC}=41^\\circ$、$\\angle\\mathrm{CAD}=28^\\circ$ である。$\\angle\\mathrm{BCD}$ を求めよ。', hint: '$\\mathrm{A}$ と $\\mathrm{D}$ は直線 $\\mathrm{BC}$ の同じ側にある。',
      a: '$\\mathrm{A},\\mathrm{D}$ は直線 $\\mathrm{BC}$ の同じ側にあり $\\angle\\mathrm{BAC}=\\angle\\mathrm{BDC}$ だから、円周角の定理の逆より4点 $\\mathrm{A},\\mathrm{B},\\mathrm{C},\\mathrm{D}$ は1つの円周上にある。<br>対角の和から $\\angle\\mathrm{BCD}=180^\\circ-\\angle\\mathrm{BAD}=180^\\circ-(41^\\circ+28^\\circ)=111^\\circ$。' },
    { level: '発展', q: '座標平面に $\\mathrm{A}(2,0)$、$\\mathrm{B}(8,0)$ がある。点 $\\mathrm{P}$ が $y$ 軸の $y>0$ の部分を動くとき、$\\angle\\mathrm{APB}$ が最大になる $\\mathrm{P}$ の座標を求めよ。', hint: '$\\mathrm{A},\\mathrm{B}$ を通り $y$ 軸に接する円をかく。接点以外の $y$ 軸上の点は、円の内側か外側か。',
      a: '$\\mathrm{A},\\mathrm{B}$ を通る円の中心は直線 $x=5$ の上にある。$y$ 軸に接するとき半径は $5$ なので、中心を $(5,t)$（$t>0$）とすると $3^2+t^2=5^2$ から $t=4$。接点は $(0,4)$。<br>$y$ 軸の $y>0$ の部分にあるほかの点はすべてこの円の外側にあるから、$\\angle\\mathrm{APB}$ は接点での円周角より小さい。よって $\\mathrm{P}(0,4)$。' }
  ]
});
})();
