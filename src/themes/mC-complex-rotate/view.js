(() => {
const { C, num, prog } = MA, M = MA.math['mC-complex-rotate'], DEG = '^\\circ', O = [0, 0], ONE = [1, 0], rad = d => d * Math.PI / 180;
const S = s => M.act(s.mode, [s.x, s.y], s.mode === 'div' ? s.q : s.r, s.th), T = s => M.about([s.p, s.v], [s.x, s.y], s.th);
const cx = ([a, b]) => { const x = num(a), y = num(Math.abs(b)), im = y === '0' ? '' : (y === '1' ? '' : y) + 'i'; return !im ? x : (x === '0' ? (b < 0 ? '-' : '') : x + (b < 0 ? '-' : '+')) + im; };
const ok = (...v) => v.every(x => Math.abs(x - MA.round(x, 2)) < 1e-9), eq = (...v) => ok(...v) ? '=' : '\\fallingdotseq ';
const ang = d => num(d, 1) + DEG;
const len = z => { const N = Math.round(4 * (z[0] ** 2 + z[1] ** 2)); return N % 4 ? `\\frac{${MA.sqrtTex(N)}}{2}` : MA.sqrtTex(N / 4); };
/** 文字の置き場所を決める小さな道具（px）。線・点・ほかの文字を覚えておき、候補のうち費用が最小で空いている所に置く。空きがなければ書かない（must なら最初の候補に置く） */
const wid = (t, f) => { let w = 0; for (const [, fr, a, b, c] of t.matchAll(/(\\frac)|[_^]\{([^}]*)\}|(arg)|(.)/g)) w += (a !== undefined ? .4 * a.length : b ? 1.5 : fr ? 0 : /[{}\\]/.test(c) ? 0 : /[=+-]/.test(c) ? .64 : /[ぁ-龥]/.test(c) ? 1 : /[()'I]/.test(c) ? .36 : c === ' ' ? .3 : .56); return w * f; };
const placer = g => {
  const pts = [], X = p => [g.X(p[0]), g.Y(p[1])], o = {
    seg: (p, q, r = 2) => { const a = X(p), b = X(q), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) || 1; for (let i = 0; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r]); return o; },
    arc: (c, R, d0, d1, r = 2) => { const q = X(c), n = Math.ceil(R * g.kx * Math.abs(rad(d1 - d0)) / 4) || 1; for (let i = 0; i <= n; i++) { const t = rad(d0 + (d1 - d0) * i / n); pts.push([q[0] + R * g.kx * Math.cos(t), q[1] - R * g.kx * Math.sin(t), r]); } return o; },
    disc: (p, r) => { pts.push([...X(p), r]); return o; },
    axes: () => o.seg([g.x0, 0], [g.x1, 0], 1).seg([0, g.y0], [0, g.y1], 1).seg([g.ux(g.w - g.fs * 1.4), g.uy(g.Y(0) + g.fs * 1.1)], [g.ux(g.w - 8), g.uy(g.Y(0) + g.fs * 1.1)], g.fs * .4).seg([g.ux(g.X(0) + g.fs * .8), g.y1], [g.ux(g.X(0) + g.fs * .8), g.uy(g.fs * 1.2)], g.fs * .4),
    /** cands: [[x, y, 費用], ...] */
    put: (t, cands, op = {}) => {
      const f = g.fs * (op.size || 1), w = wid(t, f) * (op.bold ? 1.06 : 1), h = f * (t.includes('frac') ? 2.1 : .9), L = [...cands].sort((a, b) => a[2] - b[2]), m = op.m ?? 2, fit = c => c[0] - w / 2 > 3 && c[0] + w / 2 < g.w - 3 && c[1] - h / 2 > 2 && c[1] + h / 2 < g.h - 2;
      const c = L.find(c => fit(c) && pts.every(q => Math.hypot(Math.max(0, Math.abs(q[0] - c[0]) - w / 2), Math.max(0, Math.abs(q[1] - c[1]) - h / 2)) >= q[2] + m)) || (op.must && (L.find(fit) || L[0])); if (!c) return false;
      g.text(g.ux(c[0]), g.uy(c[1]), t, { ...op, fixed: true, anchor: 'm' }); for (let i = 0; i <= 8; i++) for (const j of [-.5, 0, .5]) pts.push([c[0] + (i / 8 - .5) * w, c[1] + j * h, 2]); return true; },
    /** 点 p のまわり。向き dir（度）を中心に、gap(px) だけ離す。空いていなければ少しずつ横へ、外へ */
    at: (t, p, dir, gap, op = {}) => { const f = g.fs * (op.size || 1), w = wid(t, f), h = f * (t.includes('frac') ? 2.1 : .9), q = X(p), A = op.span ?? 60, L = [];
      for (let a = 0; a <= A; a += 5) for (const s of a ? [-1, 1] : [1]) for (let e = 0; e <= (op.out ?? 3); e++) { const d = rad(dir + s * a), c = Math.cos(d), n = Math.sin(d), k = gap + Math.min(w / 2 / Math.max(1e-6, Math.abs(c)), h / 2 / Math.max(1e-6, Math.abs(n))) + e * f * .3; L.push([q[0] + c * k, q[1] - n * k, a + e * 9 + (s > 0 ? .5 : 0)]); } return o.put(t, L, op); },
    /** 頂点 c の角（from から turn 度）の文字。弧のすぐ外に置き、弧の半径を返す。細い角では、文字が2辺の間に入る所まで弧を大きくする */
    ang: (t, c, r, from, turn, max, op = {}) => { const q = X(c), f = g.fs * (op.size || 1), w = wid(t, f), half = Math.abs(turn) / 2, need = half < 80 ? (w * .5 + 5 * g.u) / Math.sin(rad(half)) : 0, base = r * g.kx + f * .5 + w * .2 + 3, d = Math.max(base, need), L = [];
      if (d < max * g.kx) for (let a = 0; a <= half * .85; a += 3) for (const s of a ? [1, -1] : [1]) for (let e = 0; e < 8; e++) { const z = rad(from + turn / 2 + s * a), k = d + e * 3; if (k < max * g.kx) L.push([q[0] + k * Math.cos(z), q[1] - k * Math.sin(z), a * .4 + e * 3]); }
      return o.put(t, L, { m: 1, ...op }) ? (d - base) / g.kx + r : r; }
  }; return o;
};
const RING = 21; // つまみの点線の輪（px）
/** 点をまとめて打つ。同じ位置に重なった点は「z=1」のように1つの文字にする。文字は dir（度）の向きに置く */
const dots = (g, L, list) => { const gs = []; for (const q of list) { const h = gs.find(e => M.same(e.p, q.p)); if (h) { h.label += '=' + q.label; h.ring ||= q.ring; h.open &&= q.open; if ((q.r || 7) > h.r) { h.r = q.r; h.color = q.color; } } else gs.push({ r: 7, ...q }); }
  gs.forEach(q => { L.disc(q.p, q.ring ? RING : q.r * g.u + 2); g.pt(q.p[0], q.p[1], { color: q.color, r: q.r, open: q.open }); });
  gs.forEach(q => L.at(q.label, q.p, q.dir, q.ring ? RING + 3 : q.r * g.u + 5, { color: q.color, bold: true, size: q.size || 1.12, span: 150, out: 5, must: true })); };
/** 中心 c、半径 R の回転の弧。先に矢じり */
const spin = (g, c, R, from, turn, o = {}) => { if (!turn || R < 1e-6) return; const a = rad(from), b = rad(from + turn), P = t => [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)], w = o.w || 2.6, px = Math.min(6 * w * g.u, Math.abs(b - a) * R * g.kx * .9), e = b - Math.sign(turn) * px / g.kx / R;
  g.arc(c, R, a, e, { color: C.accent, ...o, w }); g.arrow(P(e), P(b), { color: C.accent, w, head: 5.2 }); };
const base = (g, L) => { g.axes({ xticks: false, yticks: false, origin: false }); L.axes(); };
/** 原点の名前。線に当たらない斜めの向きに置く */
const zero = (g, L) => L.at('O', O, 225, 5, { span: 180, out: 1, color: C.ink });

/** 点 z から点 out への動き：円にそって回り、原点からの距離が変わる。u は動く点の進み具合（0〜1） */
function drawEnd(g, o, q, u) {
  const { z, w, out } = o, { dv, from, to } = q, a = dv ? w : ONE, b = dv ? ONE : w, az = M.arg(z), R = M.abs(z), L = placer(g), sg = o.turn < 0 ? -1 : 1, cz = from.color, co = to.color;
  base(g, L); g.circle(O, 1, { color: '#94a3b8', w: 1.3, dash: true });
  const tri = (p, q, big) => { g.poly([O, p, q], { fill: C.sub, fop: big ? .16 : .3, color: 'none' }); g.seg(p, q, { color: C.sub, w: big ? 3.4 : 2.6, dash: true }); g.seg(O, q, { color: big ? co : C.sub, w: big ? 5.5 : 3.6 }); g.seg(O, p, { color: big ? cz : C.sub, w: big ? 5.5 : 3.6 }); L.seg(O, p, 3).seg(O, q, 3).seg(p, q, 2); };
  if (!o.zero) tri(z, out, true); tri(a, b, false);
  if (!o.zero) { spin(g, O, R, az, o.turn, { w: 2.8 }); if (o.turn) L.arc(O, R, az, az + o.turn); if (Math.abs(o.k - 1) > 1e-9) { const v = M.sub(out, o.rot), k = Math.max(0, 1 - 9 * g.u / g.kx / M.abs(v)); if (k > .15) g.arrow(o.rot, [o.rot[0] + v[0] * k, o.rot[1] + v[1] * k], { color: C.accent, w: 3.6, head: 4.6 }); if (o.turn) { g.pt(o.rot[0], o.rot[1], { open: true, color: C.accent, r: 6 }); L.disc(o.rot, 9 * g.u); } } }
  const A = M.abs(a), one = { p: ONE, label: '1', color: C.sub, r: 6.5, dir: o.wt < 0 ? 60 : -60 }, ww = { p: w, label: 'w', color: C.sub, r: 6.5, dir: o.wt };
  dots(g, L, o.zero ? [{ p: z, r: 10, ...from, dir: sg * 200 }, { p: out, r: 9, ...to, dir: 0 }, one, ww] : [{ p: z, r: 10, ...from, dir: az }, { p: out, r: 10, ...to, dir: az + o.turn }, one, ww]);
  if (o.turn) { const T = dv ? '-θ' : 'θ', q = { color: C.accent, bold: true };
    const arc = (r, from) => { spin(g, O, r, from, o.turn); L.arc(O, r, from, from + o.turn); };
    if (!o.zero && Math.abs(R - A) > .12) arc(L.ang(T, O, .42 * R, az, o.turn, R - .25, q), az); arc(L.ang(T, O, .42 * A, M.arg(a), o.turn, Math.min(A, M.abs(b)) * .98, q), M.arg(a)); }
  if (u > 0 && u < 1 && !o.zero) { const x = Math.min(1, u / .6), y = Math.max(0, (u - .6) / .4), m = M.polar(R * (1 + (o.k - 1) * y), az + o.turn * x); g.seg(O, m, { color: C.accent, w: 3, op: .7 }).pt(m[0], m[1], { color: C.accent, r: 9 }); }
  if (!o.zero) zero(g, L);
}
const ZC = { label: 'z', color: C.main, ring: true }, LEG = { x: '#a16207', y: C.min };
/** 直角三角形 O, p·u, w·u（u は回して拡大する複素数）。底辺（u の向きに p）と高さ（u を90°回した向きに q） */
function legs(g, L, w, u, o = {}) {
  const F = M.mul([w[0], 0], u), W = M.mul(w, u), op = o.op ?? 1; if (op < .02) return;
  g.poly([O, F, W], { fill: C.sub, fop: (o.fop ?? .22) * op, color: 'none' });
  if (M.abs(F) > 1e-9) { g.seg(O, F, { color: LEG.x, w: o.w || 5, op }); L.seg(O, F, 3); } if (M.abs(M.sub(W, F)) > 1e-9) { g.seg(F, W, { color: LEG.y, w: o.w || 5, op }); L.seg(F, W, 3); } g.seg(O, W, { color: o.color || C.sub, w: o.w || 5, op }); L.seg(O, W, 3);
  if (o.names) { const du = M.arg(u), sp = Math.sign(w[0]), sq = Math.sign(w[1]), mid = (A, B, k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], nm = (v, n) => (v < 0 ? '-' : '') + n, c = { bold: true, size: .95, span: 30 };
    if (Math.abs(w[0]) > 1e-9) L.at(nm(w[0], o.names[0]), mid(O, F, .55), du - 90 * (sq || 1), 5 * g.u, { ...c, color: LEG.x }); if (Math.abs(w[1]) > 1e-9) L.at(nm(w[1], o.names[1]), mid(F, W, .5), du + (sp < 0 ? 180 : 0), 5 * g.u, { ...c, color: LEG.y }); }
  if (M.abs(F) * g.kx > 24 && M.abs(M.sub(W, F)) * g.kx > 24) g.angle(F, O, W, { right: true, r: 15, color: C.gray });
}
/** かけ算の理由：0 問題、1 iz は z を90°回した点、2 w の直角三角形、3 zw の直角三角形、4 重ねる */
function drawWhy(g, s) {
  const o = S(s), { z, w, out } = o, st = s.st, p = i => prog(st, i), L = placer(g), az = M.arg(z), R = M.abs(z), T = { color: C.accent, bold: true };
  base(g, L); const bar = (q, c, wd = 5) => { g.seg(O, q, { color: c, w: wd }); L.seg(O, q, 3); };
  if (o.zero) { bar(ONE, C.gray, 3); bar(w, C.sub, 3.6); dots(g, L, [{ p: z, r: 10, ...ZC, dir: 200 }, { p: ONE, label: '1', color: C.gray, r: 6, dir: s.th < 0 ? 60 : -60 }, { p: w, label: 'w', color: C.sub, r: 7, dir: s.th }]); return; }
  const li = [{ p: z, r: 10, ...ZC, dir: az }], iz = M.mul(z, [0, 1]), a = p(1), near1 = st > 0 && st < 2 ? (st <= 1 ? 1 : 1 - (st - 1) * 1.6) : 0;
  // 1：z=x+yi の直角三角形を、原点のまわりに90°回す
  if (near1 > 0) { const box = (u, op) => { const X = M.mul([z[0], 0], u), Z = M.mul(z, u); g.poly([O, X, Z], { fill: C.main, fop: .2 * op, color: C.main, w: 2.2, op }); if (Math.abs(z[0]) * g.kx > 24 && Math.abs(z[1]) * g.kx > 24) g.angle(X, O, Z, { right: true, r: 13, color: C.main, op }); }; box(ONE, near1); box(M.polar(1, 90 * a), near1); }
  bar(z, C.main);
  if (a > 0) { const q = M.polar(R, az + 90 * a); g.seg(O, q, { color: C.main, w: 3.4, dash: true }); L.seg(O, q, 3); if (a > .98) { g.angle(O, z, iz, { right: true, r: 20, color: C.accent }); li.push({ p: iz, label: 'iz', color: C.main, r: 7, dir: az + 90 }); } }
  bar(ONE, C.gray, 3); li.push({ p: ONE, label: '1', color: C.gray, r: 6, dir: s.th < 0 ? 60 : -60 }, { p: w, label: 'w', color: C.sub, r: 7, dir: s.th });
  if (p(2) > 0) legs(g, L, w, ONE, { op: p(2), w: 4, names: st === 2 || st === 3 ? ['p', 'q'] : null }); else bar(w, C.sub, 4);
  if (p(3) > 0) { legs(g, L, w, z, { op: p(3), fop: .13, color: C.max, names: st === 3 || st === 4 ? ['p|z|', 'q|z|'] : null }); if (p(3) > .6) li.push({ p: out, label: 'zw', color: C.max, r: 10, dir: az + o.turn }); }
  // 4：小さい直角三角形（1 までの線分も）を回してから |z| 倍する
  if (st > 3 && st < 4) { const x = prog(st, 4, 0, .5), y = prog(st, 4, .5, 1), u = M.polar(1 + (R - 1) * y, az * x), W = M.mul(w, u); g.poly([O, M.mul([w[0], 0], u), W], { fill: C.sub, fop: .45, color: C.sub, w: 4 }).seg(O, u, { color: C.accent, w: 4, dash: true }).pt(u[0], u[1], { color: C.accent, r: 6 }).pt(W[0], W[1], { color: C.sub, r: 7 }); }
  dots(g, L, li);
  if (s.th) { const t = M.abs(w), arc = (r, f) => { spin(g, O, r, f, s.th); L.arc(O, r, f, f + s.th); }; if (st < 1 || st >= 4) arc(L.ang('θ', O, .42, 0, s.th, Math.min(1, t) * .98, T), 0); if (st >= 4) arc(L.ang('θ', O, .42 * R, az, s.th, R - .25, T), az); }
  zero(g, L);
}
function drawMul(g, s) {
  const o = { ...S(s), wt: s.th }, st = s.st;
  if (s.mode === 'mul') return st <= 4 ? drawWhy(g, s) : drawEnd(g, o, { from: ZC, to: { label: 'zw', color: C.max } }, prog(st, 5));
  const N = { label: '\\frac{z}{w}', color: C.max };
  if (st === 0 || o.zero) return drawWhy(g, { ...s, mode: 'div', st: 0 });
  if (st <= 1) return drawEnd(g, { ...M.act('mul', o.out, s.q, s.th), out: o.z, wt: s.th }, { from: N, to: ZC }, prog(st, 1));
  drawEnd(g, o, { dv: true, from: ZC, to: N }, prog(st, 2));
}
function drawAbout(g, s) {
  const o = T(s), { a, b, d, e, out } = o, st = s.st, p = i => prog(st, i), A = M.arg(d), R = M.abs(d), L = placer(g), at0 = M.zero(a), q = { color: C.accent, bold: true }, k = Math.ceil(st - 1e-6);
  base(g, L); const li = [{ p: b, label: 'z', color: C.main, r: 10, ring: true, dir: A ?? 45 }, { p: a, label: 'α', color: C.gold, r: 9, ring: true, dir: 225 }];
  if (o.fixed) { li.splice(1, 0, { p: out, label: "z'", color: C.max, r: 9, dir: A ?? 45 }); dots(g, L, li); if (!at0) zero(g, L); return; }
  const move = (p, q) => { if (M.same(p, q)) return; g.arrow(p, q, { color: C.gold, w: 2.4, head: 5.5 }); L.seg(p, q); }, bar = (p, q, c, on = true) => { g.seg(p, q, { color: c, w: on ? 6 : 3.4, op: on ? 1 : .35 }); L.seg(p, q, 3); };
  const turn = c => { if (!s.th) return; spin(g, c, R, A, s.th, { w: 2.2 }); L.arc(c, R, A, A + s.th); }, mark = c => { if (s.th) spin(g, c, L.ang('θ', c, Math.min(.42 * R, 1.1), A, s.th, R - .3, q), A, s.th); }, sh = (v, x) => [v[0] + a[0] * x, v[1] + a[1] * x];
  if (k === 0) { bar(a, b, C.main); bar(a, out, C.max); turn(a); li.push({ p: out, label: "z'", color: C.max, r: 9, dir: A + s.th }); }
  if (k === 1) { const x = 1 - p(1); bar(a, b, C.main, false); if (!at0) { move(a, O); move(b, d); } bar(sh(O, x), sh(d, x), C.main); if (!at0) { if (p(1) === 1) li.push({ p: d, label: 'z-α', color: C.main, r: 7, size: 1, dir: A }); else g.pt(...sh(d, x), { color: C.main, r: 7 }).pt(...sh(O, x), { color: C.gold, r: 7 }); } }
  if (k === 2) { const t = s.th * p(2), m = M.polar(R, A + t); bar(O, d, C.main, false); bar(O, m, C.max); turn(O); if (!at0) li.push({ p: d, label: 'z-α', color: C.main, r: 7, size: 1, dir: A }); if (p(2) === 1) li.push({ p: e, label: at0 ? "z'" : '(z-α)w', color: C.max, r: 8, size: 1, dir: A + s.th }); else g.pt(m[0], m[1], { color: C.max, r: 8 }); }
  if (k === 3) { const x = p(3); bar(a, b, C.main); if (!at0) { bar(O, e, C.max, false); move(O, a); move(e, out); if (x === 1) li.push({ p: e, label: '(z-α)w', color: C.max, r: 7, size: 1, dir: A + s.th }); } bar(sh(O, x), sh(e, x), C.max); if (x === 1) { turn(a); li.push({ p: out, label: "z'", color: C.max, r: 9, dir: A + s.th }); } else g.pt(...sh(e, x), { color: C.max, r: 8 }); }
  dots(g, L, li); if (k === 0 || st === 2 || st === 3) mark(k === 2 ? O : a); if (!at0) zero(g, L);
}
const STEPS = s => {
  const th = s.th, all = (n, q, t) => [q, ...Array(n - 1).fill(t)];
  if (s.mode === 'ctr') { const q = '中心が原点の回転なら、$w$ をかければよい。中心が $\\alpha$ のときは、どうするか。';
    return T(s).fixed ? all(4, q, '$z=\\alpha$ のとき、中心は動かないので $z\'=\\alpha$。') : [q, '全体を $-\\alpha$ だけ平行移動して、中心 $\\alpha$ を原点に重ねる。点 $z$ は $z-\\alpha$ に移る。', '中心が原点になったので、$w$ をかけると $\\theta$ 回転する。点は $(z-\\alpha)w$ に移る。', '全体を $\\alpha$ だけ平行移動して、中心をもとにもどす。$z\'=(z-\\alpha)w+\\alpha$']; }
  const zero = !s.x && !s.y;
  if (s.mode === 'div') { const q = '$\\dfrac{z}{w}$ は、どんな点か。「かける」のときの結果を使って考える。'; return zero ? all(3, q, '$z=0$ のとき $\\dfrac{z}{w}=0$。原点は動かない。') : [q, '$\\dfrac{z}{w}\\times w=z$。つまり $\\dfrac{z}{w}$ を $\\theta$ 回転し、原点からの距離を $r$ 倍すると $z$ になる。', '逆にたどる。$z$ を $-\\theta$ 回転し、原点からの距離を $\\dfrac1r$ 倍すると $\\dfrac{z}{w}$ になる。']; }
  const q = '$zw$ は、$z$ をどのように動かした点か。まず $w=i$ のときから調べる。'; if (zero) return all(6, q, '$z=0$ のとき $zw=0$。原点は動かない。');
  const P = Math.abs(th) === 90 ? 0 : 1, Q = th % 180 ? 1 : 0, back = Math.abs(th) > 90 || th < 0 ? '負のときは反対の向き。' : '';
  return [q, '$z=x+yi$ なら $iz=-y+xi$。直角三角形が $90^\\circ$ 回った形になるから、$iz$ は $z$ を $90^\\circ$ 回転した点。',
    P && Q ? `$w=p+qi$ とおく。$w$ は、原点から $1$ の向きに $p$、$i$ の向きに $q$ 進んだ点。${back}` : Q ? '$w=qi$ とおく。$w$ は、原点から $i$ の向きに $q$ だけ進んだ点。' + back : '$w=p$（実数）。$w$ は、原点から $1$ の向きに $p$ だけ進んだ点。' + back,
    P && Q ? '$zw=(p+qi)z=p\\,z+q\\,(iz)$。原点から $z$ の $p$ 倍、そこから直角に曲がって $iz$ の $q$ 倍進んだ点。' : Q ? '$zw=q\\,(iz)$。原点から $iz$ の向きに $iz$ の $q$ 倍進んだ点。' : '$zw=p\\,z$。原点から $z$ の向きに $z$ の $p$ 倍進んだ点。',
    P && Q ? '2つの直角三角形は、直角をはさむ2辺がどちらも $|z|$ 倍なので相似。小さい方を回して $|z|$ 倍すると、ぴったり重なる。' : '$0,\\ 1,\\ w$ の図を、回して $|z|$ 倍すると、$0,\\ z,\\ zw$ にぴったり重なる。',
    '$1$ が $z$ に、$w$ が $zw$ に重なった。だから $zw$ は、$z$ を $\\theta$ 回転し、原点からの距離を $r$ 倍した点。'];
};
const isA = s => s.mode === 'ctr', tab = s => isA(s) ? s.tb : s.tab, half = v => MA.clamp(MA.round(v * 2, 0) / 2, -2, 2);
MA.define({
  id: 'mC-complex-rotate', subject: 'C', unit: '複素数平面',
  title: '複素数の積と回転',
  lead: '$w$ をかけると、点は回って大きさが変わる。直角三角形の相似から、絶対値は積、偏角は和になることを確かめる。',
  problem: s => isA(s) ? '点 $z$ を、点 $\\alpha$ を中心に $\\theta$ だけ回転した点を $z\'$ 、$w=\\cos\\theta+i\\sin\\theta$ とする。$z\'$ を $z,\\ \\alpha,\\ w$ で表せ。'
    : `$r>0$、$w=r(\\cos\\theta+i\\sin\\theta)$ とする。複素数平面で、点 $${s.mode === 'div' ? '\\dfrac{z}{w}' : 'zw'}$ は、点 $z$ をどのように移動した点か。`,
  vary: s => ({ w: `$\\theta$（$w$ の偏角）を $-180^\\circ$ から $180^\\circ$ まで${isA(s) ? '' : '、$r$'}`, z: '点 $z$（実部と虚部を $-2$ から $2$ まで）', a: '中心 $\\alpha$（実部と虚部を $-1$ から $1$ まで）' })[tab(s)],
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '計算', init: 'mul', options: [['mul', '$w$ をかける'], ['div', '$w$ でわる'], ['ctr', '点 $\\alpha$ 中心']], onset: (v, s) => ({ st: 0, ...(s.mode === 'ctr' && v !== 'ctr' ? { x: -2, y: 1.5 } : {}), ...(v === 'div' ? { q: MA.clamp(s.r, .75, 2) } : v === 'mul' && s.mode === 'div' ? { r: MA.clamp(s.q, .5, 1.5) } : v === 'ctr' ? { x: 2, y: -.5, p: -1, v: -1 } : {}) }) },
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEPS },
    { key: 'tab', type: 'choice', label: '動かすもの', init: 'w', options: [['w', '$w$'], ['z', '点 $z$']], when: s => !isA(s) },
    { key: 'tb', type: 'choice', label: '動かすもの', init: 'w', options: [['w', '$\\theta$'], ['z', '点 $z$'], ['a', '中心 $\\alpha$']], when: isA },
    { key: 'th', label: '$\\theta$', name: 'θ', min: -180, max: 180, step: 15, init: 60, marks: [-90, 0, 90, 180], show: v => v + DEG, when: s => tab(s) === 'w' },
    { key: 'r', label: '$r$', name: 'r', min: .5, max: 1.5, step: .05, init: 1.5, marks: [1], when: s => tab(s) === 'w' && s.mode === 'mul' },
    { key: 'q', label: '$r$', name: 'r', min: .75, max: 2, step: .05, init: 1.5, marks: [1], when: s => tab(s) === 'w' && s.mode === 'div' },
    { key: 'x', label: '$z$ の実部', name: '実部', min: -2, max: 2, step: .5, init: -2, marks: [0], when: s => tab(s) === 'z' },
    { key: 'y', label: '$z$ の虚部', name: '虚部', min: -2, max: 2, step: .5, init: 1.5, marks: [0], when: s => tab(s) === 'z' },
    { key: 'p', label: '中心 $\\alpha$ の実部', name: 'αの実部', min: -1, max: 1, step: .5, init: -1, marks: [0], when: s => tab(s) === 'a' },
    { key: 'v', label: '中心 $\\alpha$ の虚部', name: 'αの虚部', min: -1, max: 1, step: .5, init: -1, marks: [0], when: s => tab(s) === 'a' }
  ],
  plots: [{ ratio: .86, view: s => { const R = isA(s) ? 5.95 : 4.45; return { x: [-R, R], y: [-R, R], equal: true, pad: [8, 8, 8, 8] }; },
    draw: (g, s) => isA(s) ? drawAbout(g, s) : drawMul(g, s),
    handles: s => [...(isA(s) ? [{ x: s.p, y: s.v, name: '中心α', move: (x, y) => ({ p: MA.clamp(half(x), -1, 1), v: MA.clamp(half(y), -1, 1) }) }] : []), { x: s.x, y: s.y, name: '点z', move: (x, y) => ({ x: half(x), y: half(y) }) }] }],
  table: (s, on) => {
    if (isA(s) || s.st < STEPS(s).length - 1) return null; const o = S(s), dv = s.mode === 'div', r = dv ? s.q : s.r, A = M.arg(o.z), sum = (A ?? 0) + o.turn, f = v => num(v, 3), k = M.kind(o.w);
    const deg = o.zero ? 0 : M.arg(o.out) + 360 * Math.round((sum - M.arg(o.out)) / 360), nm = dv ? '\\dfrac{z}{w}' : 'zw', no = '決まらない', R0 = len(o.z);
    return { head: ['', '絶対値', '偏角'], rows: [
      ['$z$', `$${R0}${/sqrt|frac/.test(R0) ? `${eq(M.abs(o.z))}${f(M.abs(o.z))}` : ''}$`, o.zero ? no : `$${ang(A)}$`], ['$w$', `$${num(r)}$`, `$${ang(s.th)}$`],
      [`$${nm}$`, { calc: 'R', label: dv ? '$\\left|\\dfrac{z}{w}\\right|$' : '$|zw|$', value: `$${f(M.abs(o.out))}$` }, { calc: 'A', label: `$\\arg ${nm}$`, value: o.zero ? no : `$${ang(deg)}$` }]],
      note: !(on('R') && on('A')) ? '' : o.zero ? '原点は動かない。' : k === 4 ? `点 $z$ を原点を中心に $${dv ? '-' : ''}\\theta$ 回転し、$${dv ? '\\dfrac1r' : 'r'}$ 倍した点。` : `$w=${['1', 'i', '-1', '-i'][k]}$ ${dv ? 'でわる' : 'をかける'}と、${dv ? ['動かない', '$-90^\\circ$ 回転する', '$180^\\circ$ 回転する', '$90^\\circ$ 回転する'][k] : ['動かない', '$90^\\circ$ 回転する', '$180^\\circ$ 回転する', '$-90^\\circ$ 回転する'][k]}。` };
  },
  readout: s => {
    if (isA(s)) return T(s).fixed ? [['$z=\\alpha$ のとき', '中心は動かない', C.gold]] : [];
    if (s.st < STEPS(s).length - 1) return []; const o = S(s); return [[`$z=${cx(o.z)}$ のとき`, `$${s.mode === 'div' ? '\\dfrac{z}{w}' : 'zw'}${eq(...o.out)}${cx(o.out)}$`, C.max]];
  },
  points: [
    `$zw$：点 $z$ を原点を中心に $\\theta$ 回転し、$r$ 倍する（絶対値は<b>積</b>、偏角は<b>和</b>）`,
    `$\\dfrac{z}{w}$：$-\\theta$ 回転し、$\\dfrac1r$ 倍する（絶対値は商、偏角は差）`,
    `$iz$ は $90^\\circ$ 回転、$-z$ は $180^\\circ$ 回転。`,
    `点 $\\alpha$ を中心とする回転：$z'=(z-\\alpha)w+\\alpha$`
  ],
  exercises: [
    { level: '基本', q: '点 $3+i$ を、原点を中心に $90^\\circ$ 回転した点と、$-90^\\circ$ 回転した点を表す複素数を求めよ。', hint: 'かける数は $i$ と $-i$。',
      a: '$90^\\circ$ 回転は $i$ をかけて $i(3+i)=3i+i^2=-1+3i$。<br>$-90^\\circ$ 回転は $-i$ をかけて $-i(3+i)=1-3i$。' },
    { level: '基本', q: '点 $2+6i$ を、原点を中心に $60^\\circ$ 回転し、原点からの距離を $\\dfrac12$ 倍した点を表す複素数を求めよ。', hint: '$w=\\dfrac12(\\cos60^\\circ+i\\sin60^\\circ)$ を $a+bi$ の形にしてかける。',
      a: '$w=\\dfrac{1+\\sqrt3\\,i}{4}$。<br>$(2+6i)\\cdot\\dfrac{1+\\sqrt3\\,i}{4}=\\dfrac{(2-6\\sqrt3)+(6+2\\sqrt3)i}{4}=\\dfrac{1-3\\sqrt3}{2}+\\dfrac{3+\\sqrt3}{2}i$' },
    { level: '標準', q: '$z=\\sqrt3+i$ に複素数 $w$ をかけると $-2+2\\sqrt3\\,i$ になった。$w$ を求め、点 $z$ がどのように移ったかを説明せよ。', hint: '2つの点の絶対値と偏角をくらべる。',
      a: '$z$ は絶対値 $2$、偏角 $30^\\circ$。$-2+2\\sqrt3\\,i$ は絶対値 $4$、偏角 $120^\\circ$。<br>$w$ の絶対値は $\\dfrac{4}{2}=2$、偏角は $120^\\circ-30^\\circ=90^\\circ$ なので $w=2i$。<br>原点のまわりに $90^\\circ$ 回転し、原点からの距離を $2$ 倍した。' },
    { level: '標準', q: '点 $4+4i$ を、点 $1+2i$ を中心に $90^\\circ$ 回転した点を表す複素数を求めよ。', hint: '中心をひいてから $i$ をかけ、中心をたす。',
      a: '① $(4+4i)-(1+2i)=3+2i$<br>② $i(3+2i)=-2+3i$<br>③ $(-2+3i)+(1+2i)=-1+5i$' },
    { level: '発展', q: '3点 $\\mathrm{A}(1+i)$、$\\mathrm{B}(5+3i)$、$\\mathrm{C}(\\gamma)$ を頂点とする三角形が正三角形になるとき、$\\gamma$ をすべて求めよ。', hint: '$\\mathrm{B}$ を $\\mathrm{A}$ のまわりに何度回転すると $\\mathrm{C}$ に重なるか。向きは2通りある。',
      a: '$\\mathrm{C}$ は $\\mathrm{B}$ を $\\mathrm{A}$ のまわりに $60^\\circ$ または $-60^\\circ$ 回転した点。<br>$\\gamma=(4+2i)\\cdot\\dfrac{1\\pm\\sqrt3\\,i}{2}+(1+i)=(2+i)(1\\pm\\sqrt3\\,i)+(1+i)$<br>よって $\\gamma=(3-\\sqrt3)+(2+2\\sqrt3)i$ または $(3+\\sqrt3)+(2-2\\sqrt3)i$。' }
  ]
});
})();
