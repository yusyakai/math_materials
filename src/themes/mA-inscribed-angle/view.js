(() => {
const { C, num, prog } = MA, M = MA.math['mA-inscribed-angle'];
const S = s => s.mode === 'on' ? M.on(s.c, s.p) : M.off(s.e, s.f, s.k), RAD = Math.PI / 180;
const deg = v => `$${num(v, 1)}^\\circ$`, HALF = '\\frac{θ}{2}', CA = C.accent, CB = C.min, CC = C.main;
/** 頂点V、向きdを中心線とする角の印。大きさ a（度）が0〜360でもかける。文字は中に入る距離まで離す */
function wedge(g, V, mid, a, col, o = {}) {
  const r = (o.r || 34) * g.u / g.kx, t0 = mid - a * RAD / 2, t1 = mid + a * RAD / 2, pt = t => [V[0] + r * Math.cos(t), V[1] + r * Math.sin(t)], ps = [V];
  for (let i = 0; i <= 40; i++) ps.push(pt(t0 + (t1 - t0) * i / 40));
  g.poly(ps, { fill: col, fop: o.fop ?? .28, color: 'none' });
  if (Math.abs(a - 90) < 1e-9 && !o.noRight) { const k = r * .55, A = [Math.cos(t0) * k, Math.sin(t0) * k], B = [Math.cos(t1) * k, Math.sin(t1) * k]; g.poly([[V[0] + A[0], V[1] + A[1]], [V[0] + A[0] + B[0], V[1] + A[1] + B[1]], [V[0] + B[0], V[1] + B[1]]], { close: false, color: col, w: 2.4 }); }
  else g.arc(V, r, t0, t1, { color: col, w: 2.8 });
  if (!o.label) return;
  const w = g.fs * (o.size || 1) * (o.label === HALF ? 1.2 : .95), need = a < 170 ? w / Math.tan(a * RAD / 2) + w * .3 : 0, d = Math.min(Math.max(r * g.kx + w, need), 5.2 * g.fs) / g.kx;
  g.text(V[0] + d * Math.cos(mid), V[1] + d * Math.sin(mid), o.label, { fixed: true, anchor: 'm', color: col, bold: true, size: o.size });
}
const bis = (u, v) => Math.atan2(u[1] + v[1], u[0] + v[0]), dir = (a, b) => { const d = M.sub(b, a), L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
/** 円の外側に点の名前を置く */
const name = (g, t, th, col, r = M.R) => { const e = g.fs * (1.15 + (t.length > 1 ? 1.1 * Math.abs(Math.cos(th * RAD)) : 0)) / g.kx; g.text((r + e) * Math.cos(th * RAD), (r + e) * Math.sin(th * RAD), t, { fixed: true, anchor: 'm', color: col, bold: true, size: 1.1 }); };
/** 候補の場所を決まった順に見て、線（segs。点は同じ点を2つ）にもほかの文字にも当たらない最初の場所に文字を置く。全部だめなら、いちばん当たりの少ない場所 */
function free(g, t, spots, segs, o = {}) {
  const f = g.fs * (o.size || 1), hw = (o.wide || .72) * f / 2 + 3 * g.u, hh = f * .42 + 3 * g.u; let best = null;
  for (const [x, y] of spots) { let c = 0; const px = g.X(x), py = g.Y(y);
    for (const [p, q] of segs) { const a = [g.X(p[0]), g.Y(p[1])], b = [g.X(q[0]), g.Y(q[1])], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3) + 1; for (let i = 0; i <= n; i++) if (Math.abs(a[0] + (b[0] - a[0]) * i / n - px) < hw && Math.abs(a[1] + (b[1] - a[1]) * i / n - py) < hh) c++; }
    for (const l of g.fixedLab || []) if (Math.abs(l.px - px) < hw + f * .4 && Math.abs(l.py - py) < hh + f * .45) c += 40;
    if (px < hw || px > g.w - hw || py < hh || py > g.h - hh) c += 40;
    if (!best || c < best.c) best = { c, x, y }; if (!c) break; }
  g.text(best.x, best.y, t, { fixed: true, anchor: 'm', bold: true, ...o }); return best;
}
/** 点Vから、向き（度）ds の順に距離 px だけ離れた場所 */
const around = (g, V, px, ds) => ds.map(d => [V[0] + px / g.kx * Math.cos(d * Math.PI / 180), V[1] + px / g.kx * Math.sin(d * Math.PI / 180)]);
const O = [0, 0], ring = (g, r) => g.circle(O, M.R, { color: '#64748b', w: 2.6 }).arc(O, M.R, r.tA * RAD, r.tB * RAD, { color: C.gold, w: 7 });
const center = (g, r, o = {}) => { g.seg(O, r.A, { color: CC, w: 2.4 }).seg(O, r.B, { color: CC, w: 2.4 }); wedge(g, O, -Math.PI / 2, r.c, CC, { r: 24, fop: .16, noRight: true, ...o }); };
/** 等しい長さの印 */
const tick = (g, p, q) => { const d = dir(p, q), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = 7 * g.u / g.kx; g.seg([m[0] - d[1] * k, m[1] + d[0] * k], [m[0] + d[1] * k, m[1] - d[0] * k], { color: CC, w: 2.6 }); };
/** 外角を2つの角でうめる動き。U,V の角はもとの場所に残し、写しを T へ運ぶ */
function carry(g, U, T, V, t, cU, cV, o = {}) { for (const [k, c] of [['U', cU], ['V', cV]]) { const a = M.piece(U, T, V, k, 0), b = M.piece(U, T, V, k, t); wedge(g, a.at, a.mid, a.a, c, { r: o.r || 34, noRight: true, label: a.a > 13 ? (k === 'U' ? o.lU : o.lV) : '' }); if (t > 0) { const e = M.piece(U, T, V, k, 1); if (t < 1) wedge(g, e.at, e.mid, e.a, c, { r: o.r || 34, noRight: true, fop: .06 }); wedge(g, b.at, b.mid, b.a, c, { r: o.r || 34, noRight: true, fop: .45 }); } } }
/** 円周上の P・A・B・O の名前と点 */
function namesOn(g, s, r, segs, th, rad = 25) {
  const { A, B, P, w } = r, p = r.p, back = ((p + r.c) % 360 + 540) % 360 - 180, G = 15; let tn = r.tP; if (Math.abs(p) < G) tn = r.tA - Math.sign(p) * G; else if (Math.abs(back) < G) tn = r.tB - Math.sign(back) * G;
  if (w === 'A') name(g, 'P=A', r.tA, CA); else name(g, 'A', r.tA, C.ink); if (w === 'B') name(g, 'P=B', r.tB, CA); else name(g, 'B', r.tB, C.ink);
  g.pt(...A, { r: 5.5 }).pt(...B, { r: 5.5 }).pt(0, 0, { r: 5, color: CC }).pt(...P, { r: 9.5, color: CA }); if (w === 'up' || w === 'arc') name(g, 'P', tn, CA);
  const z = [[O, O], [O, A], [O, B], ...segs], h = Math.min(r.half - 12, 32);
  if (th) free(g, 'θ', around(g, O, rad * g.u + g.fs * (r.c < 60 ? 1.5 : .85), [-90, -90 - h, -90 + h]), z, { color: CC, wide: .5 });
  free(g, 'O', [...around(g, O, 7 * g.u + g.fs * .75, [90, 45, 135, 0, 180]), ...around(g, O, 7 * g.u + g.fs * 1.2, [62, 118])], z, { color: CC });
}
/** P が弧ABの上にない：直径で2つの二等辺三角形に分け、外角で中心角と比べる */
function drawUp(g, s, r) {
  const { A, B, P } = r, st = s.st, n = Math.ceil(st - 1e-6), q = M.split(r), { D, X, Y } = q, p1 = prog(st, 1), fin = prog(st, 5), x3 = prog(st, 3, 0, .9), y4 = prog(st, 4, .35, 1), one = n >= 2 && n <= 3, two = n === 4, COL = [C.sub, CB];
  if (n >= 1) { const f = (Z, c, o) => g.poly([O, P, Z], { fill: c, fop: o * p1, color: 'none' }); if (!two) f(X, COL[0], .2); if (!one && q.be) f(Y, COL[1], .2); }
  ring(g, r); center(g, r);
  if (n >= 1) { g.seg(P, [P[0] + (D[0] - P[0]) * p1, P[1] + (D[1] - P[1]) * p1], { color: C.gray, w: 2.4, dash: true }); g.seg(O, P, { color: CC, w: 2.4, op: p1 * (1 - fin * .65) }); if (n < 3) { tick(g, O, P); tick(g, O, X); if (n === 1) tick(g, O, Y); } }
  g.seg(P, A, { color: C.ink, w: 4.5 }).seg(P, B, { color: C.ink, w: 4.5 });
  if (n === 0 && Math.min(Math.abs(r.p), Math.abs(((r.p + r.c) % 360 + 540) % 360 - 180)) <= 45) g.line(P, r.nearB ? B : A, { color: CA, w: 3 });
  const small = q.sum ? 38 : 28, room = Z => q.sum || n < 5 && Math.hypot(P[0] - Z[0], P[1] - Z[1]) * g.kx > g.fs * 9;
  if (n >= 2) carry(g, P, O, X, x3, COL[0], COL[0], { r: q.sum ? 38 : 50, lU: n < 5 ? 'α' : '', lV: room(X) ? 'α' : '' });
  if (n >= 4 && q.be) carry(g, P, O, Y, y4, COL[1], COL[1], { r: small, lU: n < 5 ? 'β' : '', lV: room(Y) ? 'β' : '' });
  if (n === 0 || n === 5) wedge(g, P, bis(r.u, r.v), r.half, CA, { r: n ? 40 + 14 * fin : 40, label: n && fin > .6 ? HALF : '', fop: n ? .1 : .28 });
  const lab = (Z, a, t, c, R) => { if (a * 2 < 14) return; const d = R * g.u + g.fs * (a < 16 ? 1.5 : .95), m = bis(dir(O, Z), dir(O, D)); g.text(d / g.kx * Math.cos(m), d / g.kx * Math.sin(m), t, { fixed: true, anchor: 'm', color: c, bold: true }); };
  if (x3 === 1 && n < 5) lab(X, q.al, '2α', COL[0], q.sum ? 38 : 50); if (n === 4 && y4 === 1) lab(Y, q.be, '2β', COL[1], small);
  if (p1 > .5) { g.pt(...D, { r: 4.5, color: C.gray }); if (Math.min(...[A, B].map(z => Math.hypot(z[0] - D[0], z[1] - D[1]))) * g.kx > g.fs * 2) name(g, 'D', r.tP + 180, C.gray); }
  namesOn(g, s, r, [[P, A], [P, B], ...(n ? [[P, D]] : [])], n < 3 || n === 5, n === 5 ? (q.sum ? 38 : 50) : 25);
}
/** P が弧ABの上：反対側の弧を見る。Q の角を P の横へ運ぶと一直線 */
function drawArc(g, s, r) {
  const { A, B, P, Q } = r, st = s.st, n = Math.ceil(st - 1e-6), p1 = prog(st, 1), p3 = prog(st, 3), t = prog(st, 4), mP = bis(r.u, r.v), mQ = -Math.PI / 2;
  if (p3) g.poly([A, Q, B, P], { fill: C.sub, fop: .09 * p3, color: 'none' });
  ring(g, r); center(g, r);
  if (n === 1 || n === 2) { const a = r.tB * RAD, b = a + (360 - r.c) * RAD; g.arc(O, M.R, a, a + (b - a) * p1, { color: CB, w: 7 }); wedge(g, O, Math.PI / 2, 360 - r.c, CB, { r: 38, fop: .16 * p1, noRight: true }); }
  if (p3) { g.seg(Q, A, { color: C.sub, w: 2.6, op: p3 }).seg(Q, B, { color: C.sub, w: 2.6, op: p3 }); wedge(g, Q, mQ, r.half, CA, { r: 34, label: p3 > .6 ? HALF : '' }); }
  if (n >= 4) { g.line(P, r.nearB ? B : A, { color: C.gray, w: 1.8, dash: true }); const k = Math.atan2(Math.sin(mP - mQ), Math.cos(mP - mQ)); wedge(g, P, mP, r.half, CA, { r: 34, fop: .07 }); wedge(g, [Q[0] + (P[0] - Q[0]) * t, Q[1] + (P[1] - Q[1]) * t], mQ + k * t, r.half, CA, { r: 34, fop: .45, label: n === 5 ? HALF : '' }); }
  g.seg(P, A, { color: C.ink, w: 4.5 }).seg(P, B, { color: C.ink, w: 4.5 }); wedge(g, P, bis(dir(P, A), dir(P, B)), r.apb, CB, { r: 26 });
  if (n === 1 || n === 2) g.text(0, (38 * g.u + g.fs * 1.9) / g.kx, '360°-θ', { fixed: true, anchor: 'm', color: CB, bold: true });
  if (p3 > .5) { name(g, 'Q', 90, C.sub); g.pt(...Q, { r: 5, color: C.sub }); }
  namesOn(g, s, r, [[P, A], [P, B], ...(p3 ? [[Q, A], [Q, B]] : [])], true);
}
/** P が A（B）に重なる：接線と弦の角 */
function drawTan(g, s, r) {
  const { A, B, P, Q, w } = r, st = s.st, n = Math.ceil(st - 1e-6), T = w === 'A' ? r.u : r.v, X = w === 'A' ? B : A, p1 = prog(st, 1), p5 = prog(st, 5), flat = r.c === 180;
  if (p1 && !flat) g.poly([O, A, B], { fill: C.gold, fop: .3 * p1 * (1 - p5 * .75), color: 'none' });
  ring(g, r); center(g, r); g.line(P, [P[0] + T[0], P[1] + T[1]], { color: CA, w: 3 }).seg(A, B, { color: C.ink, w: 4.5 });
  if (p5) { g.seg(Q, A, { color: C.sub, w: 2.6, op: p5 }).seg(Q, B, { color: C.sub, w: 2.6, op: p5 }); wedge(g, Q, -Math.PI / 2, r.half, CA, { r: 34, label: p5 > .6 ? HALF : '' }); name(g, 'Q', 90, C.sub); g.pt(...Q, { r: 5, color: C.sub }); }
  if (n === 1 && !flat) { tick(g, O, A); tick(g, O, B); }
  if (n >= 2 && n < 5 && !flat) for (const [V, Z] of [[P, X], [X, P]]) wedge(g, V, bis(dir(V, O), dir(V, Z)), Math.abs(90 - r.half), C.gold, { r: V === P ? 58 : 40, fop: .4 });
  if (n >= 3) g.angle(P, O, [P[0] + T[0], P[1] + T[1]], { right: true, color: CC, r: 26, w: 2.6 });
  if (n === 0 || n >= 4) wedge(g, P, bis(r.u, r.v), r.half, CA, { r: 40, label: n >= 4 ? HALF : '', noRight: n >= 4 });
  g.text(P[0] - T[0] * 1.5, P[1] - T[1] * 1.5, '接線', { color: CA, bold: true, dir: w === 'A' ? 'nw' : 'ne', gap: 6 * g.u });
  namesOn(g, s, r, [[A, B], ...(p5 ? [[Q, A], [Q, B]] : [])], true);
}
const drawOn = (g, s) => { const r = S(s); (r.w === 'up' ? drawUp : r.w === 'arc' ? drawArc : drawTan)(g, s, r); };
/** 円の内と外：Q を円周にそって直線EP の上まで動かす（円周角は変わらない）。三角形PFQ の外角で比べる */
function drawOff(g, s) {
  const r = S(s), { A, B, P, w } = r, st = s.st, n = w === 'on' ? 0 : Math.ceil(st - 1e-6), z = M.cut(r, s.f), { E, F, R: X } = z, p1 = prog(st, 1), t = prog(st, 2), p3 = prog(st, 3), t0 = Math.atan2(r.Q[1], r.Q[0]), t1 = Math.atan2(X[1], X[0]), tq = w === 'on' ? t0 : t0 + Math.atan2(Math.sin(t1 - t0), Math.cos(t1 - t0)) * p1, Q = p1 === 1 ? X : [M.R * Math.cos(tq), M.R * Math.sin(tq)], tQ = tq / RAD; ring(g, r);
  const col = w === 'on' ? CA : w === 'in' ? C.max : CB, inn = w === 'in';
  g.seg(A, B, { color: C.gray, w: 1.6 });
  if (n && n < 2 && p1 > 0) g.seg(r.Q, A, { color: C.sub, w: 1.6, dash: true, op: .35 }).seg(r.Q, B, { color: C.sub, w: 1.6, dash: true, op: .35 }).pt(...r.Q, { r: 4, color: '#f0abc9' });
  if (n >= 2) g.poly([P, F, X], { fill: C.gold, fop: .3 * prog(st, 2, 0, .3), color: 'none' });
  if (w !== 'on') g.seg(Q, A, { color: C.sub, w: 3, dash: n < 2 }).seg(Q, B, { color: C.sub, w: 3, dash: n < 2 });
  g.seg(P, A, { color: C.ink, w: 4.5 }).seg(P, B, { color: C.ink, w: 4.5 });
  const bp = bis(dir(P, A), dir(P, B)), bq = bis(dir(Q, A), dir(Q, B));
  if (n < 2) { if (w !== 'on') wedge(g, Q, bq, r.half, CA, { r: 28 }); wedge(g, P, bp, r.apb, col, { r: 36 }); }
  else { const V = inn ? P : X, a = (inn ? r.apb : r.half) * RAD / 2, m = inn ? bp : bq, R = 44 * g.u / g.kx; inn ? carry(g, X, P, F, t, CA, C.gold, { r: 34 }) : carry(g, P, X, F, t, CB, C.gold, { r: 34 }); g.arc(V, R, m - a, m + a, { color: inn ? col : CA, w: 3 + p3 * 3 }); }
  // 文字：円の外へ出せる点は円の外、あとは角の印の先（A,B の側）。線に当たるときだけ別の側
  const segs = [[A, B], [P, A], [P, B], [Q, A], [Q, B], [P, P], [Q, Q]], o = { size: 1.1 }, tip = (V, d, k) => around(g, V, k * g.u + g.fs * 1.05, [d / RAD])[0], ds = [90, s.f > 90 ? 180 : 0, s.f > 90 ? 0 : 180];
  if (w === 'on') name(g, 'P=Q', tQ, CA);
  else if (inn) { name(g, 'Q', tQ, CA); free(g, 'P', [...(n ? [] : [tip(P, bp, 36)]), ...around(g, P, 10 * g.u + g.fs * .95, n ? (s.f > 90 ? [30, 60, 0, 90] : [150, 120, 180, 90]) : ds)], segs, { ...o, color: col }); }
  else { g.text(...around(g, P, 10 * g.u + g.fs * .95, [Math.atan2(P[1], P[0]) / RAD])[0], 'P', { ...o, fixed: true, anchor: 'm', bold: true, color: col }); free(g, 'Q', n ? around(g, Q, g.fs * 1.4, s.f <= 90 ? [150, 170, 130, 110] : [30, 10, 50, 70]) : [tip(Q, bq, 28), ...around(g, Q, g.fs * 1.7, ds.slice(1))], segs, { ...o, color: CA }); }
  name(g, 'A', r.tA, C.ink); name(g, 'B', r.tB, C.ink);
  g.pt(...A, { r: 5.5 }).pt(...B, { r: 5.5 }).pt(...Q, { r: 5.5, color: CA }).pt(...P, { r: 9.5, color: col });
}
const an = x => `\\angle\\mathrm{${x}}`, rm = x => `\\mathrm{${x}}`, TH = '\\dfrac{\\theta}{2}';
const STEPS = s => { const r = S(s), w = r.w;
  if (s.mode === 'off') { if (w === 'on') return Array(4).fill('$\\mathrm{P}$ が円周上にあると、どちらも同じ弧 $\\mathrm{AB}$ に対する円周角。$\\angle\\mathrm{APB}=\\angle\\mathrm{AQB}$'); const z = M.cut(r, s.f), e = z.nE, f = z.nF, a3 = an('P' + f + 'Q'), Q = '\\angle\\mathrm{AQB}', P = '\\angle\\mathrm{APB}', q0 = `$\\mathrm{P}$ が円の${w === 'in' ? '内部' : '外部'}にあるとき、$${P}$ は $${Q}$ より大きいか、小さいか。`, q1 = `円周角は $\\mathrm{Q}$ を円周上で動かしても変わらない。直線 $${rm(e + 'P')}$ の上まで動かす。`, x = 'となり合わない2つの内角の和だから';
    return w === 'in' ? [q0, q1, `$${P}$ は $\\triangle\\mathrm{P${f}Q}$ の外角。${x} $${P}=${Q}+${a3}$`, `$${a3}$ の分だけ大きい。$${P}>${Q}$`] : [q0, q1, `$${Q}$ は $\\triangle\\mathrm{P${f}Q}$ の外角。${x} $${Q}=${P}+${a3}$`, `$${a3}$ の分だけ小さい。$${P}<${Q}$`]; }
  if (w === 'up') { const q = M.split(r), x = q.nX, y = q.nY; return ['$\\mathrm{P}$ は弧 $\\mathrm{AB}$ の上にない。$\\mathrm{P}$ を動かすと $\\angle\\mathrm{APB}$ は変わるだろうか。',
      '直径 $\\mathrm{PD}$ を引く。半径はどれも同じ長さだから、二等辺三角形ができる。', `$\\triangle\\mathrm{OP${x}}$ の2つの底角は等しい。これを $\\alpha$ とする。`, `外角は2つの内角の和。$\\alpha$ を2つ $\\mathrm{O}$ に集めると $${an(x + 'OD')}=2\\alpha$`,
      q.be ? `$\\triangle\\mathrm{OP${y}}$ も同じ。底角を $\\beta$ とすると $${an(y + 'OD')}=2\\beta$` : `$${rm('P' + y)}$ は直径なので、三角形は1つだけ。$\\mathrm{D}$ と $${rm(y)}$ は同じ点。`,
      !q.be ? `$\\theta=2\\alpha$、$\\angle\\mathrm{APB}=\\alpha$。だから $\\angle\\mathrm{APB}=${TH}$` : q.sum ? `$\\theta=2\\alpha+2\\beta$、$\\angle\\mathrm{APB}=\\alpha+\\beta$。だから $\\angle\\mathrm{APB}=${TH}$` : `$\\theta=2\\alpha-2\\beta$、$\\angle\\mathrm{APB}=\\alpha-\\beta$。だから $\\angle\\mathrm{APB}=${TH}$`]; }
  if (w === 'arc') return ['$\\mathrm{P}$ が弧 $\\mathrm{AB}$ の上にある。$\\angle\\mathrm{APB}$ は $\\theta$ でどう表せるか。', '$\\angle\\mathrm{APB}$ は、反対側の弧（緑）に対する円周角。その中心角は $360^\\circ-\\theta$', `円周角は中心角の半分だから $\\angle\\mathrm{APB}=\\dfrac{360^\\circ-\\theta}{2}=180^\\circ-${TH}$`, `反対側の弧に $\\mathrm{Q}$ をとる。$\\angle\\mathrm{AQB}=${TH}$ で、四角形 $\\mathrm{AQBP}$ は円に内接する。`, '$\\angle\\mathrm{AQB}$ を $\\mathrm{P}$ の横に移すと一直線になる。向かい合う角の和は $180^\\circ$', '$\\mathrm{P}$ の外角は、向かい合う $\\mathrm{Q}$ の角に等しい。'];
  const e = r.c - 180, x = w; return [`$\\mathrm{P}$ が $${rm(x)}$ に重なると、直線 $${rm('P' + x)}$ は接線になる。接線と弦 $\\mathrm{AB}$ の角は？`, e ? '$\\mathrm{OA}=\\mathrm{OB}$（半径）だから $\\triangle\\mathrm{OAB}$ は二等辺三角形。' : '$\\theta=180^\\circ$ のとき、$\\mathrm{AB}$ は直径で $\\mathrm{O}$ は $\\mathrm{AB}$ の上にある。',
    e < 0 ? `底角は $\\dfrac{180^\\circ-\\theta}{2}=90^\\circ-${TH}$` : e > 0 ? `頂角は $360^\\circ-\\theta$ だから、底角は $\\dfrac{180^\\circ-(360^\\circ-\\theta)}{2}=${TH}-90^\\circ$` : `$${TH}=90^\\circ$`, `接線は、接点を通る半径 $${rm('O' + x)}$ に垂直。`,
    e < 0 ? `接線と弦の角は、直角から底角を引いて $90^\\circ-\\left(90^\\circ-${TH}\\right)=${TH}$` : e > 0 ? `接線と弦の角は、直角に底角をたして $90^\\circ+\\left(${TH}-90^\\circ\\right)=${TH}$` : `弦 $\\mathrm{AB}$ は接線に垂直。接線と弦の角は $90^\\circ=${TH}$`, `弧 $\\mathrm{AB}$ に対する円周角 $\\angle\\mathrm{AQB}$ も $${TH}$。だから等しい（接弦定理）。`];
};
MA.define({
  id: 'mA-inscribed-angle', subject: 'A', unit: '図形の性質',
  title: '円周角と内接四角形・接弦定理',
  lead: '点 $\\mathrm{P}$ を円周にそって動かし、$\\mathrm{A}$ を<b>通り越して</b>みよう。変わる角と、変わらない角はどれだろう。',
  problem: s => s.mode === 'on' ? '円 $\\mathrm{O}$ の弧 $\\mathrm{AB}$ の中心角を $\\theta$ とする。$\\mathrm{A},\\ \\mathrm{B}$ 以外の円周上の点 $\\mathrm{P}$ が、この弧の上にないときとあるときの $\\angle\\mathrm{APB}$ を $\\theta$ で表せ。'
    : '円周上に3点 $\\mathrm{A},\\ \\mathrm{B},\\ \\mathrm{Q}$ がある。直線 $\\mathrm{AB}$ について $\\mathrm{Q}$ と同じ側に点 $\\mathrm{P}$ をとるとき、$\\angle\\mathrm{APB}$ と $\\angle\\mathrm{AQB}$ の大小を調べよ。',
  vary: s => s.mode === 'on' ? '$\\mathrm{P}$ の位置と、$\\theta$（太い弧 $\\mathrm{AB}$ の中心角）' : '$\\mathrm{P}$ の位置（遠さと方向）と、弧 $\\mathrm{AB}$ の中心角',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '点 $\\mathrm{P}$', init: 'on', options: [['on', '円周上'], ['off', '円の内と外']], onset: () => ({ st: 0 }) },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'p', label: '$\\mathrm{P}$ の位置', name: 'Pの位置', min: -180, max: 180, step: 1, init: 135, marks: [[0, 'A']], show: v => `${v}^\\circ`, when: s => s.mode === 'on' },
    { key: 'c', label: '$\\theta$', name: '中心角', min: 40, max: 320, step: 10, init: 110, marks: [[180, '半円']], show: v => `${v}^\\circ`, when: s => s.mode === 'on' },
    { key: 'k', label: '$\\mathrm{P}$ の遠さ', name: '遠さ', min: .4, max: 1.3, step: .05, init: .55, marks: [[1, '円周']], when: s => s.mode === 'off' },
    { key: 'f', label: '$\\mathrm{P}$ の方向', name: 'Pの方向', min: 40, max: 140, step: 5, init: 75, marks: [[90, '真上']], show: v => `${v}^\\circ`, when: s => s.mode === 'off' },
    { key: 'e', label: '弧 $\\mathrm{AB}$ の中心角', name: '中心角', min: 40, max: 220, step: 10, init: 110, marks: [[180, '半円']], show: v => `${v}^\\circ`, when: s => s.mode === 'off' }
  ],
  plots: [
    { ratio: .92, view: s => s.mode === 'on' ? { x: [-3.7, 3.7], y: [-3.75, 3.75], equal: true } : { x: [-3.8, 3.8], y: [-3.7, 5.3], equal: true },
      draw(g, s) { (s.mode === 'on' ? drawOn : drawOff)(g, s); },
      handles: s => { const r = S(s); return [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y) => {
        if (s.mode === 'on') { if (Math.hypot(x, y) < .2) return {}; let p = Math.round(r.tA - Math.atan2(y, x) / RAD); p = ((p + 180) % 360 + 360) % 360 - 180; const b = r.c > 180 ? 360 - r.c : -r.c; if (Math.abs(p) <= 2) p = 0; if (Math.abs(p - b) <= 2) p = b; return { p }; }
        const dx = x - r.M[0], dy = y - r.M[1], f = MA.clamp(Math.atan2(Math.max(dy, .01), dx) / RAD, 40, 140), F = Math.round(f / 5) * 5; return { f: F, k: MA.clamp(Math.hypot(dx, dy) / M.off(s.e, F, 1).L, .4, 1.3) }; } }]; } }
  ],
  table: (s, on) => { const r = S(s), apb = { calc: 'apb', label: '$\\angle\\mathrm{APB}$', value: r.apb === null ? '' : deg(r.apb) }, aqb = { calc: 'aqb', label: '$\\angle\\mathrm{AQB}$', value: deg(r.half) };
    if (s.mode === 'off') return { rows: [['円周上の $\\mathrm{Q}$', aqb], ['$\\mathrm{P}$', apb]], note: '' };
    const th = `$\\theta=${r.c}^\\circ$`; return { rows: r.w === 'up' ? [[th, apb]] : r.w === 'arc' ? [[th, apb], ['反対側の弧の点 $\\mathrm{Q}$', aqb]] : [[th, { calc: 'apb', label: '接線と弦の角', value: deg(r.half) }]], note: r.w === 'arc' && on('apb') && on('aqb') ? '$\\angle\\mathrm{APB}+\\angle\\mathrm{AQB}=180^\\circ$' : '' }; },
  cases: s => { const w = S(s).w, P = '$\\angle\\mathrm{APB}', Q = '\\angle\\mathrm{AQB}$', T = '\\theta/2$', end = s.st >= (s.mode === 'off' ? 3 : 5), f = x => end ? x : ''; // 結論は最後の段階で出す
    return s.mode === 'off' ? [{ when: '$\\mathrm{P}$ が円の内部', then: f(P + '>' + Q), on: w === 'in' }, { when: '$\\mathrm{P}$ が円周上', then: f(P + '=' + Q), on: w === 'on' }, { when: '$\\mathrm{P}$ が円の外部', then: f(P + '<' + Q), on: w === 'out' }]
      : [{ when: '弧 $\\mathrm{AB}$ の上にない', then: f(P + '=' + T), on: w === 'up' }, { when: '$\\mathrm{A}$ か $\\mathrm{B}$ に一致', then: f('接線と弦の角 $=' + T), on: w === 'A' || w === 'B' }, { when: '弧 $\\mathrm{AB}$ の上', then: f(P + '=180^\\circ-' + T), on: w === 'arc' }]; },
  points: [
    '<b>円周角の定理</b>：円周角は、同じ弧に対する中心角の半分。',
    '<b>内接四角形</b>：対角の和は $180^\\circ$。外角は、それと隣り合う内角の対角に等しい。',
    '<b>接弦定理</b>：接線と弦の角は、その角の内部にある弧に対する円周角に等しい。',
    '<b>円周角の定理の逆</b>：同じ側にあって角が等しければ、4点は1つの円周上。'
  ],
  exercises: [
    { level: '基本', q: '中心 $\\mathrm{O}$ の円周上に2点 $\\mathrm{A},\\mathrm{B}$ があり、$\\angle\\mathrm{AOB}=146^\\circ$ である。長いほうの弧 $\\mathrm{AB}$ の上に点 $\\mathrm{P}$、短いほうの弧 $\\mathrm{AB}$ の上に点 $\\mathrm{Q}$ をとる。$\\angle\\mathrm{APB}$ と $\\angle\\mathrm{AQB}$ を求めよ。', hint: 'それぞれ、自分を含まないほうの弧を見る。',
      a: '$\\angle\\mathrm{APB}=\\dfrac{146^\\circ}{2}=73^\\circ$。<br>$\\mathrm{Q}$ が見る弧の中心角は $360^\\circ-146^\\circ=214^\\circ$ なので $\\angle\\mathrm{AQB}=\\dfrac{214^\\circ}{2}=107^\\circ$（$73^\\circ+107^\\circ=180^\\circ$ で確かめられる）。' },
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
