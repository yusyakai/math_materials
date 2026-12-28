(() => {
const { C, num, prog } = MA, M = MA.math['m1-trig-ratio'];
const SQ = ['0', '\\dfrac{1}{2}', '\\dfrac{1}{\\sqrt{2}}', '\\dfrac{\\sqrt{3}}{2}', '1'], TQ = { 0: '0', 1: '\\dfrac{1}{\\sqrt{3}}', 3: '1', 9: '\\sqrt{3}' };
const KF = ['0', '\\frac{1}{2}', '\\frac{1}{\\sqrt{2}}', '\\frac{\\sqrt{3}}{2}', '1'];
const sg = (n, T) => (n < 0 ? '-' : '') + T[Math.abs(n)];
/* 正確な値があれば √ の形、なければ小数第4位まで */
const val = (c, T) => c.v === null ? null : c.sq === undefined ? num(c.v, 4) : (c.sg < 0 ? '-' : '') + T[c.sq];
const eq = s => s.mode === 'sin' || s.mode === 'cos', kn = s => s.mode === 'sin' ? s.ks : s.kc, sols = s => s.mode === 'sin' ? M.solveSin(s.ks) : M.solveCos(s.kc);
/* 座標の値：r=1, 2 で √ の形に書けるときは正確な値、それ以外は小数（丸めたら ≒） */
const ROOT = ['0', '1', '\\sqrt{2}', '\\sqrt{3}', '2'];
const coord = (c, r) => { const v = r * c.v, m = c.sg < 0 ? '-' : ''; if (c.sq !== undefined && (r === 2 || r === 1 && c.sq % 4 === 0)) return { t: r === 2 ? m + ROOT[c.sq] : num(v), ex: true }; const u = num(v, 4); return { t: u, ex: Math.abs(+num(v, 6).replace('−', '-') - +u.replace('−', '-')) < 1e-9 }; };
/* 方程式を見るときは半径1の半円にして、線の位置がそのまま k になるようにする */
const rad = s => eq(s) ? 1 : s.mode === 'sym' ? 2 : s.r, PX = '#8a3ffc';
const RING = 21; // つまみの点線の輪（px）
/* 半円が枠いっぱいに入り、上下左右に文字の場所が残る範囲。r を変えると半円の大きさも変わって見える */
const view = (s, w, h) => {
  const f = 1.05 * MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), k = Math.min(1, w / 340), pw = w - 16, ph = h - 16;
  const bot = k * (RING + f * 1.15), top = k * (RING + f * 1.3), side = k * (eq(s) ? f * 2.3 + 14 : RING + f * .9);
  const R = Math.min(pw / 2 - side, ph - bot - top) * Math.sqrt(rad(s) / (eq(s) ? 1 : 2.4)), u = R / rad(s);
  return { x: [-pw / 2 / u, pw / 2 / u], y: [-bot / u, (ph - bot) / u], equal: true, pad: [8, 8, 8, 8] };
};
/* 文字の置き場所を決める道具。線・輪・ほかの文字を点の列で覚えておき、候補のうち空いていていちばん近い所に置く。空きがなければ置かない */
const placer = g => {
  const pts = [], dist = (c, w, h, q) => Math.hypot(Math.max(0, Math.abs(q[0] - c[0]) - w / 2), Math.max(0, Math.abs(q[1] - c[1]) - h / 2)), hw = t => ({ θ: .55, x: .52, y: .5, r: .4, 1: .5, O: .72, P: .7 })[t] * g.fs || [...t].reduce((a, c) => a + (/[A-ZＰ−=]/.test(c) ? .7 : c === '′' ? .25 : .52), 0) * g.fs;
  const o = {
    seg: (p, q, r = 2) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5) || 1; for (let i = 0; i <= n; i++) pts.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, r]); return o; },
    arc: (c, R, a, b, r = 2) => { const n = Math.ceil(R * Math.abs(b - a) / 5) || 1; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([c[0] + R * Math.cos(t), c[1] - R * Math.sin(t), r]); } return o; },
    disc: (c, r) => { pts.push([c[0], c[1], r]); return o; },
    /** cands: [[x, y, 費用], ...]（px）。m は線との間 */
    put: (t, cands, op = {}, m = 3) => {
      const f = g.fs * (op.size || 1), w = hw(t) * (op.size || 1), h = f * (/^[xr]$/.test(t) ? .6 : .84);
      const c = [...cands].sort((a, b) => a[2] - b[2]).find(c => c[0] - w / 2 > 2 && c[0] + w / 2 < g.w - 2 && c[1] - h / 2 > 1 && c[1] + h / 2 < g.h - 1 && pts.every(q => dist(c, w, h, q) >= q[2] + m)); o.ok = !!c; if (!c) return o;
      g.text(g.ux(c[0]), g.uy(c[1]), t, { fixed: true, anchor: 'm', ...op }); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) pts.push([c[0] + i * w / 2, c[1] + j * h / 2, 2]); return o;
    } };
  return o;
};
/* 文字の置き方。どの角度でも、三角形の外側の決まった側に置く。入らないときだけ半円のすぐ外へ出す */
const run = (n, f) => Array.from({ length: n }, (_, i) => f(i)), slide = f => run(21, i => .5 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .03).flatMap(f), RD = Math.PI / 180, YEL = '#fde68a';
const labels = (g, L, o, R) => { const { fs, u } = g; return {
  y: (X, Y, d, t = 'y', op) => { const len = o[1] - Y; if (len > fs * 1.1) L.put(t, slide(a => run(40, i => [X + d * (fs * (t.length > 1 && t[0] !== '\\' ? 1.1 : .25) + 5 * u + 3 + i * 2), o[1] - len * a, i * 2 + 1.2 * len * Math.abs(a - .5)])), { color: C.max, bold: true, ...op }); },
  x: (X, T, op) => { if (Math.abs(X - o[0]) > fs * .9) L.put(T, slide(a => [[o[0] + (X - o[0]) * a, o[1] + fs * .72 + 2 * u, Math.abs(a - .5)]]), { color: C.min, bold: true, ...op }, 2); },
  r: (p, t, T) => { const n = [-(p[0] < o[0] ? -1 : 1) * Math.sin(t), -Math.abs(Math.cos(t))]; L.put(T, slide(a => Math.abs(a - .5) > .19 ? [] : run(10, i => { const e = fs * (.2 * Math.abs(n[0]) + .3 * Math.abs(n[1])) + 7 * u + i * 2; return [o[0] + (p[0] - o[0]) * a + n[0] * e, o[1] + (p[1] - o[1]) * a + n[1] * e, i * 2 + R * Math.abs(a - .5)]; })), { color: C.main, bold: true }); },
  /** 点の名前は、いつも点の斜め上（右半分では右上、左半分では左上） */
  name: (q, d, T, gap, color) => { const w = fs * (T.length > 1 ? .95 : .7); L.put(T, run(24, i => [0, 1].map(j => [q[0] + d * (gap * .72 + w / 2 + (j ? i * 2 : 0)), q[1] - gap * .72 - fs * .42 - (j ? 0 : i * 2), i * 2 + j])).flat(), { color, bold: true }, 1); },
  /** 0 から t（ラジアン）までの角の弧と文字。文字は弧のすぐ外。小さい角では、文字が2辺の間に入る所まで弧を大きくする。at：文字を置く向き（度） */
  ang: (t, T, at, color = C.accent, k = 1) => { const A = Math.min(40 * u, R * .32) * k, wd = T.length > 1 ? .95 : .46, base = A + fs * (.2 + wd * .9), d = Math.max(base, (fs * wd + 4 * u) / Math.sin(Math.min(t, Math.PI) / 2)), a = (at ?? Math.min(t / RD / 2, 50)) * RD;
    L.ok = false; if (d < R - RING - fs * .4) L.put(T, run(60, i => i - (d > base ? 30 : 0)).map(e => [o[0] + (d + e) * Math.cos(a), o[1] - (d + e) * Math.sin(a), Math.abs(e)]), { color, bold: true }, 1);
    const low = !L.ok; if (low) L.put(T, run(9, i => [o[0] + R * (.7 + i * .02), o[1] + fs * .77, i]), { color, bold: true }, 1); // 2辺の間に入らないほど細いときは軸の下
    g.arc([0, 0], (low ? R * .7 - fs * .62 : d > base ? d - fs * (.2 + wd * .9) : A) / g.kx, 0, t, { color, w: 3.5 }); } }; };
/** 下じき：座標軸・半円・O。返り値は道具一式 */
function base(g, r) {
  const o = [g.X(0), g.Y(0)], R = r * g.kx, L = placer(g), { fs } = g; g.axes({ x: 'x', y: 'y', xticks: false, yticks: false, origin: false }).arc([0, 0], r, 0, Math.PI, { color: C.ink, w: 2.6 });
  L.seg([8, o[1]], [g.w - 8, o[1]]).seg([o[0], 8], [o[0], g.h - 8]).arc(o, R, 0, Math.PI).put('O', [[o[0] - fs * .68, o[1] + fs * .72, 0]], { color: C.ink }, 1).disc([o[0] - fs * .68, o[1] + fs * .72], fs * .55);
  return { o, R, L, px: q => [g.X(q[0]), g.Y(q[1])], N: labels(g, L, o, R) };
}
/** 直角三角形 O-(x,0)-(x,y)。直角の印つき */
const tri = (g, x, y, col, fop, op = 1) => { if (y > 0 && x && op > .02) g.poly([[0, 0], [x, 0], [x, y]], { fill: col, fop: fop * op, color: 'none' }).angle([x, 0], [0, 0], [x, y], { right: true, color: C.gray, r: 18, op }); };

/* 三角比の値：直角三角形の辺の比 → 点の座標 */
function drawDef(g, s) {
  const { th, r, st } = s, t = th * RD, [x, y] = M.point(th, r), P = [x, y], { o, R, L, px, N } = base(g, r), p = px(P), h = px([x, 0]), { fs, u } = g, P_ = (i, a, b) => prog(st, i, a, b), d1 = P_(1), xy = st > 1.5, dir = x < 0 ? -1 : 1, mv = P_(3, 0, .9), inn = P_(4), go = mv > 0 && inn < .3 && th > 0 && th < 90;
  L.disc(p, RING); const Z = go ? M.point(th + (180 - 2 * th) * mv, r) : null; if (Z) { L.disc(px(Z), 10 * u).seg(o, px(Z)).seg(px(Z), [px(Z)[0], o[1]]).seg([px(Z)[0], o[1]], o, 3); }
  tri(g, x, y, st > .5 && st < 1.5 && x > 0 ? YEL : C.main, st > .5 && st < 1.5 && x > 0 ? .7 : .14, d1);
  g.seg([0, 0], P, { color: C.main, w: 4 }); if (d1 > 0) { g.seg(P, [x, y * (1 - d1)], { color: C.max, w: 6 }); if (d1 > .6) st > 2.5 && Math.abs(x) * g.kx > 24 * u ? g.arrow([0, 0], [x, 0], { color: C.min, w: 6, head: 3 }) : g.seg([0, 0], [x, 0], { color: C.min, w: 6 }); }
  // 段階3：鋭角のときは、P を鈍角の側まで動かして見せる。x は右向きから左向きへ変わる
  if (Z) { tri(g, Z[0], Z[1], PX, .12); g.arc([0, 0], r, t, t + (Math.PI - 2 * t) * mv, { color: PX, w: 5 }).seg([0, 0], Z, { color: PX, w: 3 }).seg([Z[0], 0], Z, { color: C.max, w: 5 }); if (Math.abs(Z[0]) * g.kx > 24 * u) g.arrow([0, 0], [Z[0], 0], { color: C.min, w: 6, head: 3 }); g.pt(...Z, { r: 7, color: PX }); }
  // 段階4：半径1の半円。小さい三角形は相似
  if (inn > 0 && r > 1.05) { const [a, b] = M.point(th, 1); g.arc([0, 0], 1, 0, Math.PI, { color: C.gold, w: 3, op: inn }); tri(g, a, b, YEL, .8, inn); g.seg([a, 0], [a, b], { color: C.max, w: 3.6, op: inn }).pt(a, b, { r: 7, color: C.gold }); L.arc(o, g.kx, 0, Math.PI).disc(px([a, b]), 8 * u).seg([g.X(a), o[1]], px([a, b])).put('1', run(20, i => [g.X(1) + fs * .1 + i, o[1] + fs * .72, i]), { color: C.gold, bold: true }, 1); }
  L.seg(o, p); if (d1) L.seg(h, p, 3);
  if (th > 0) N.ang(t, 'θ');
  if (st > .5 && st < 1.5 && th > 90 && th < 180) { const A = Math.min(40 * u, R * .32) * .8, q = (180 - th) * RD; g.arc([0, 0], A / g.kx, t, Math.PI, { color: C.gray, w: 3 }); L.put('180°−θ', run(30, i => [o[0] - (A + fs * 1.9 + i * 3) * Math.cos(Math.min(q / 2, .45)), o[1] - (A + fs * 1.9 + i * 3) * Math.sin(Math.min(q / 2, .45)), i]), { color: C.gray, bold: true }, 0); }
  if (xy) { N.y(p[0], p[1], dir); N.x(p[0], 'x'); } else if (d1 > .6 && Math.abs(p[0] - o[0]) > fs * 1.6) L.put('H', [[p[0], o[1] + fs * .72, 0]], { color: C.ink, bold: true }, 1);
  if (mv > .6 && Z) { N.y(px(Z)[0], px(Z)[1], -1); N.x(px(Z)[0], 'x'); }
  if (mv > .6 && inn < .3 && R > fs * 5) for (const q of [-1, 1]) L.put(q < 0 ? 'xは負' : 'xは正', [[o[0] + q * R * .72, o[1] + fs * 1.75, 0]], { color: C.min, bold: true, size: .85 }, 0);
  N.r(p, t, 'r'); g.pt(x, y, { color: C.accent, r: 9 }); N.name(p, dir, 'P', RING + 4, C.accent);
}
/* 180°−θ：y 軸で折り返す */
function drawSym(g, s) {
  const { th, st } = s, r = 2, t = th * RD, [x, y] = M.point(th, r), { o, R, L, px, N } = base(g, r), p = px([x, y]), pp = px([-x, y]), { fs, u } = g, P_ = (i, a, b) => prog(st, i, a, b), rot = P_(1, 0, .8), fold = P_(2, 0, .9), dir = x < 0 ? -1 : 1, S = th !== 90, z = 180 - th, ac = th < 90 ? th : z;
  L.disc(p, RING).seg(o, p).seg([p[0], o[1]], p, 3); if (rot) { L.seg(o, pp).disc(pp, 9 * u); if (fold && S) L.seg([pp[0], o[1]], pp, 3); }
  tri(g, x, y, C.main, .14); g.seg([0, 0], [x, y], { color: C.main, w: 4 });
  if (rot > 0) { // 0° から 180°−θ まで回して P′ をとる
    const a = z * RD * rot, q = Math.min(40 * u, R * .32) + fs * 1.7; g.arc([0, 0], q / g.kx, 0, a, { color: PX, w: 2.6 }).seg([0, 0], [r * Math.cos(a), r * Math.sin(a)], { color: PX, w: 3 }).pt(r * Math.cos(a), r * Math.sin(a), { color: PX, r: 7 }); L.arc(o, q, 0, a, 1);
    if (rot === 1 && S && ac) { // x 軸とのなす鋭角がどちらも等しい
      const b = Math.min(40 * u, R * .32) / g.kx, w = ac * RD, col = th < 90 ? C.accent : C.gray; g.arc([0, 0], b, Math.PI - w, Math.PI, { color: col, w: 3.5 }); if (th > 90) g.arc([0, 0], b, 0, w, { color: col, w: 3.5 }); }
  }
  if (fold > 0 && S && ac) { // 三角形を y 軸で折り返す（紙を折るように、軸のまわりを回す）
    const f = x * Math.cos(Math.PI * fold); tri(g, -x, y, PX, .12, fold === 1 ? 1 : .35); if (fold < 1) g.poly([[0, 0], [f, 0], [f, y]], { fill: YEL, fop: .75, color: C.gold, w: 3 }); else g.seg([-x, 0], [-x, y], { color: C.max, w: 6 });
  }
  const eqY = P_(3); if (eqY > 0 && S) g.seg([x, y], [x - 2 * x * eqY, y], { color: C.max, dash: true, w: 2.6 }); if (eqY) L.seg(p, pp);
  const X = st > 3.5; for (const [a, on] of [[x, true], [-x, fold === 1 && S]]) if (on && a) { X && Math.abs(a) * g.kx > 24 * u ? g.arrow([0, 0], [a, 0], { color: C.min, w: 6, head: 3 }) : g.seg([0, 0], [a, 0], { color: C.min, w: 6 }); }
  g.seg([x, 0], [x, y], { color: C.max, w: 6 });
  if (th > 0) N.ang(t, 'θ', th > 90 ? (rot ? (th < 130 ? Math.min(50, z - 20) : Math.max(50, z + 22)) : 50) : undefined);
  if (rot === 1 && S && ac && th < 90) { const A = Math.min(40 * u, R * .32) + fs * .62, a = Math.PI - Math.min(t / 2, 50 * RD), d = Math.max(A, (fs * .46 + 4 * u) / Math.sin(t / 2)); if (d < R - fs) L.put('θ', run(40, i => i - 10).map(e => [o[0] + (d + e) * Math.cos(a), o[1] - (d + e) * Math.sin(a), Math.abs(e)]), { color: C.accent, bold: true }, 0); }
  if (st > 2.5 || st < .5 || fold === 1) { N.y(p[0], p[1], dir); if (fold === 1 && S) N.y(pp[0], pp[1], -dir); } N.x(p[0], 'x'); if (X && S) N.x(pp[0], '−x');
  N.r(p, t, 'r'); if (fold === 1 && S && Math.abs(pp[0] - o[0]) > fs * 3) N.r(pp, z * RD, 'r');
  if (rot === 1 && S) N.name(pp, -dir, 'P′', 12 * u, PX); g.pt(x, y, { color: C.accent, r: 9 }); N.name(p, dir, rot === 1 && !S ? 'P=P′' : 'P', RING + 4, C.accent);
}
/* sinθ=k, cosθ=k：半径1の半円の上で、高さ（横）が k の点をさがす */
const FT = ['0', '\\frac{1}{2}', '\\frac{1}{\\sqrt{2}}', '\\frac{\\sqrt{3}}{2}', '1'];
function drawEq(g, s) {
  const st = s.st, sn = s.mode === 'sin', n = kn(s), k = M.kOf(n), so = sols(s), { o, R, L, px, N } = base(g, 1), { fs, u } = g, P_ = (i, a, b) => prog(st, i, a, b), th = M.walk(st, so[0]), t = th * RD, P = M.point(th, 1), p = px(P), ln = P_(2, 0, .2), found = d => st > 1 && M.passed(st, d), dir = P[0] < 0 ? -1 : 1, two = sn && so.length > 1 ? P_(4, 0, .9) : 0;
  L.disc(p, 9 * u + 3).seg(o, p); if (ln) sn ? L.seg([8, g.Y(k)], [g.w - 8, g.Y(k)]) : L.seg([g.X(k), o[1]], [g.X(k), 10]);
  for (const q of [1, -1]) L.put(q > 0 ? '1' : '−1', run(40, i => [g.X(q) - (q < 0 ? fs * .2 : 0), o[1] + fs * .72 + i, i]), { color: C.gray, size: .85 });
  if (ln > 0) { const c = { color: C.gold, w: 3.5 }; if (sn) g.seg([g.x0, k], [g.x0 + (g.x1 - g.x0) * ln, k], c).pt(1.15, k, { r: 8, color: C.gold }); else g.seg([k, 0], [k, g.uy(10) * ln], c).pt(k, 1.13, { r: 8, color: C.gold }); L.disc(px(sn ? [1.15, k] : [k, 1.13]), RING);
    const v = g.X(k), q = g.Y(k), e = fs * .45 + 4 * u; if (ln === 1) sn ? L.put('y=k', [[10 + fs * .9, q - e, 0], [10 + fs * .9, q + e, 2]], { color: C.gold, bold: true }, 0) : L.put('x=k', [[v + (k > 0 ? 1 : -1) * (fs * 1.1 + RING), 8 + fs * .6, 0]], { color: C.gold, bold: true }, 0); }
  // 見つけた点の三角形。斜辺 1 と、高さ（横）k で角が決まる
  const last = st >= 2.95, yel = last && P[0] && P[1] > 1e-9; if (yel) tri(g, P[0], P[1], YEL, .75);
  if (two > 0) { const f = P[0] * Math.cos(Math.PI * two), Q = [f, P[1]]; if (P[1] > 1e-9) g.poly([[0, 0], [f, 0], Q], { fill: YEL, fop: .75, color: C.gold, w: 3 }); g.seg([0, 0], Q, { color: C.gold, w: 4 }); }
  g.seg([0, 0], P, { color: C.main, w: 4 });
  const b1 = P_(1); if (b1 > 0) { if (sn) g.seg([P[0], P[1] * (1 - b1)], P, { color: C.max, w: 6 }); else { g.seg(P, [P[0], 0], { color: C.gray, w: 2, dash: true }); g.seg([0, 0], [P[0] * b1, 0], { color: C.min, w: 6 }); } L.seg(p, [p[0], o[1]], 3); if (yel && !sn) g.seg([P[0], 0], P, { color: C.gray, w: 3 }); }
  for (const d of so) if (found(d) && d !== th) { const q = M.point(d, 1); if (!(two > 0 && two < 1)) g.pt(...q, { color: C.gold, r: 9, open: two < 1 }); L.disc(px(q), 10 * u); }
  g.pt(...P, { color: C.accent, r: 9 });
  const val = last ? FT[Math.abs(n)] : sn ? 'sinθ' : 'cosθ'; if (b1 === 1 && !(last && !yel) && (st <= 1 || last)) sn ? last ? g.text(...P, val, { fixed: true, anchor: 'm', dx: (Math.sqrt(1 - P[1] ** 2 / 4) - P[0] > fs * 1.7 / R ? 1 : -1) * fs * .95, dy: (o[1] - p[1]) * .56, color: C.max, bold: true, size: .95 }) : N.y(p[0], p[1], dir, val) : last ? g.text(P[0] / 2, 0, val, { fixed: true, anchor: 'm', dy: fs * 1.15 + 2 * u, color: C.min, bold: true, size: .95 }) : L.put(val, slide(a => [[o[0] + (p[0] - o[0]) * a, o[1] + fs * .72 + 2 * u, Math.abs(a - .5)]]), { color: C.min, bold: true }, 1);
  if (last && two > 0) L.seg(o, px([-P[0], P[1]]));
  if (st < 1.5 || last) { N.r(p, t, '1'); const dg = sn ? so[0] : so[0] <= 90 ? so[0] : 180 - so[0]; if (last && th > 90) { const A = Math.min(40 * u, R * .32); g.arc([0, 0], A / g.kx, t, Math.PI, { color: C.accent, w: 3.5 }); const a = (180 - dg / 2) * RD; L.put(`${dg}°`, run(50, i => [o[0] + (A + fs * 1.1 + i) * Math.cos(a), o[1] - (A + fs * 1.1 + i) * Math.sin(a), i]), { color: C.accent, bold: true }, 0); if (st >= 4 && th < 180) N.ang(t, `${th}°`, 45, C.gold, 1.15); } else if (th > 0) N.ang(t, last ? `${dg}°` : 'θ'); }
  if (two === 1) N.ang(so[1] * RD, `${so[1]}°`, so[1] === 180 ? 60 : (so[0] + so[1]) / 2 - 12, C.gold, 1.75);
  if (st < 1.5 || last) N.name(p, dir, 'P', 9 * u + 6, C.accent);
}
/* 段階の説明 */
const F3 = '$\\sin\\theta=\\dfrac{y}{r},\\ \\cos\\theta=\\dfrac{x}{r},\\ \\tan\\theta=\\dfrac{y}{x}$', UNIT = '半径を $1$ にしても、三角形は相似なので比は同じ。$r=1$ なら $\\sin\\theta=y,\\ \\cos\\theta=x$ になる。';
const STEP = {
  def: s => { const k = M.kind(s.th), e = k === 0 || k === 4; if (k === 1) return ['三角比を、点 $\\mathrm{P}$ の座標で表したい。まず $\\theta$ が鋭角のときを考える。', '垂線 $\\mathrm{PH}$ を下ろす。直角三角形 $\\mathrm{OPH}$ で $\\sin\\theta=\\dfrac{\\mathrm{PH}}{\\mathrm{OP}},\\ \\cos\\theta=\\dfrac{\\mathrm{OH}}{\\mathrm{OP}}$', `$\\mathrm{OP}=r,\\ \\mathrm{OH}=x,\\ \\mathrm{PH}=y$ だから、座標で書くと ${F3}`, '鈍角でも同じ式を使う。$\\mathrm{P}$ が左へ移ると $x$ は負になり、$\\cos$ と $\\tan$ は負。$y$ は正のままなので $\\sin$ は正。', UNIT];
    return ['三角比を、点 $\\mathrm{P}$ の座標で表したい。', e ? '$\\mathrm{P}$ が $x$ 軸の上にあり、直角三角形ができない。辺の比では決められない。' : k === 2 ? '$\\mathrm{H}$ が $\\mathrm{O}$ に重なり、直角三角形ができない。辺の比では決められない。' : '鈍角 $\\theta$ は、直角三角形 $\\mathrm{OPH}$ の角にならない（$\\mathrm{O}$ の角は $180^\\circ-\\theta$）。辺の比では決められない。', `そこで、鋭角のときの式を座標のまま使う。${F3}`,
      e ? `$\\mathrm{P}$ の座標は $(${k ? '-r' : 'r'},\\ 0)$。$\\sin\\theta=0,\\ \\cos\\theta=${k ? '-1' : '1'},\\ \\tan\\theta=0$` : k === 2 ? '$\\mathrm{P}$ の座標は $(0,\\ r)$。$\\sin\\theta=1,\\ \\cos\\theta=0$。$\\tan\\theta$ は分母が $0$ になるので、値がない。' : '$\\mathrm{P}$ は $y$ 軸の左にあるので $x$ は負。よって $\\cos\\theta$ と $\\tan\\theta$ は負。$y$ は正なので $\\sin\\theta$ は正。', UNIT]; },
  sym: s => { const k = M.kind(s.th), q = '$180^\\circ-\\theta$ の点は、$\\mathrm{P}$ からみてどこにあるか。'; if (k === 2) return [q, '$180^\\circ-90^\\circ=90^\\circ$ なので、$\\mathrm{P}\'$ は $\\mathrm{P}$ と同じ点。', '$y$ 軸で折り返しても、点は動かない。', '$\\sin$ はどちらも $\\sin90^\\circ=1$', '$x=0$ なので、$\\cos$ はどちらも $0$。$\\tan$ は値がない。'];
    return [q, k < 2 ? '正の側から $180^\\circ-\\theta$ 回した点を $\\mathrm{P}\'$ とする。$\\mathrm{OP}\'$ と $x$ 軸の負の側との角は $\\theta$' : '正の側から $180^\\circ-\\theta$ 回した点を $\\mathrm{P}\'$ とする。$\\mathrm{OP}$ と $x$ 軸の負の側との角も $180^\\circ-\\theta$', '2つの三角形は、斜辺 $r$ と $\\mathrm{O}$ の角が等しいので合同。$y$ 軸で折り返すと、ぴったり重なる。', '高さは同じ $y$。よって $\\sin(180^\\circ-\\theta)=\\dfrac{y}{r}=\\sin\\theta$', '横は長さが同じで向きが逆。$\\mathrm{P}\'$ の $x$ 座標は $-x$ なので $\\cos(180^\\circ-\\theta)=\\dfrac{-x}{r}=-\\cos\\theta$']; },
  sin: s => { const n = s.ks, k = sg(n, KF), a = M.solveSin(n)[0], R = { 1: '1:2:\\sqrt3', 2: '1:1:\\sqrt2', 3: '1:2:\\sqrt3' }[n]; return ['$\\sin\\theta$ の値から、角 $\\theta$ を求めたい。半径 $1$ の半円で考える。', '半径が $1$ なら $\\sin\\theta=\\dfrac{y}{1}=y$。$\\sin\\theta$ は $\\mathrm{P}$ の高さ。', `$\\mathrm{P}$ を $0^\\circ$ から $180^\\circ$ まで動かし、高さが $k$ になる所をさがす。横の線 $y=k$ との共有点。`,
    R ? `斜辺 $1$、高さ $${k}$ の直角三角形は、辺の比が $${R}$ なので $\\theta=${a}^\\circ$` : n ? '高さ $1$ の点は半円の頂上。$\\theta=90^\\circ$' : '高さ $0$ の右の点は $\\theta=0^\\circ$', n === 4 ? '頂上は $y$ 軸の上なので、折り返しても同じ点。解は1つ。' : `$y$ 軸で折り返した左の点も高さが同じ。$\\theta=180^\\circ-${a}^\\circ=${180 - a}^\\circ$ も解。`]; },
  cos: s => { const n = s.kc, m = Math.abs(n), a = M.solveCos(n)[0], b = Math.min(a, 180 - a), R = { 1: '1:2:\\sqrt3', 2: '1:1:\\sqrt2', 3: '1:2:\\sqrt3' }[m]; return ['$\\cos\\theta$ の値から、角 $\\theta$ を求めたい。半径 $1$ の半円で考える。', '半径が $1$ なら $\\cos\\theta=\\dfrac{x}{1}=x$。$\\cos\\theta$ は $\\mathrm{P}$ の $x$ 座標。', '$\\mathrm{P}$ を $0^\\circ$ から $180^\\circ$ まで動かし、$x$ 座標が $k$ になる所をさがす。縦の線 $x=k$ との共有点は1つ。',
    R ? `斜辺 $1$、横の長さ $${KF[m]}$ の直角三角形は、辺の比が $${R}$ なので $\\mathrm{O}$ の角は $${b}^\\circ$` : n ? `$x$ 座標が $${n / 4}$ の点は、$x$ 軸の上の${n > 0 ? '右' : '左'}の端。` : '$x$ 座標が $0$ の点は、半円の頂上。', R ? n > 0 ? `$k>0$ で $\\mathrm{P}$ は右側にあるので、そのまま $\\theta=${a}^\\circ$` : `$k<0$ で $\\mathrm{P}$ は左側にあるので、$\\theta=180^\\circ-${b}^\\circ=${a}^\\circ$` : `よって $\\theta=${a}^\\circ$`]; }
};
MA.define({
  id: 'm1-trig-ratio', subject: '1', unit: '図形と計量',
  title: '三角比の拡張（0°から180°）',
  lead: '点Pを半円の上で動かして、三角比が<b>90°をこえるとどうなるか</b>を見る。',
  problem: s => ({
    def: '半径 $r$ の半円（中心 $\\mathrm{O}$、$y\\geqq0$）の点 $\\mathrm{P}(x,\\ y)$ に対し、$x$ 軸の正の向きから $\\mathrm{OP}$ までの角を $\\theta$ とし、$\\sin\\theta,\\,\\cos\\theta,\\,\\tan\\theta$ を求めよ。',
    sym: '$180^\\circ-\\theta$ の三角比を、$\\theta$ の三角比で表せ。ただし $0^\\circ\\leqq\\theta\\leqq180^\\circ$ とし、$\\tan$ では $\\theta\\neq90^\\circ$ とする。',
    sin: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、$\\sin\\theta=k$ を満たす $\\theta$ を求めよ。ただし、$k$ は定数で $0\\leqq k\\leqq1$ とする。',
    cos: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、$\\cos\\theta=k$ を満たす $\\theta$ を求めよ。ただし、$k$ は定数で $-1\\leqq k\\leqq1$ とする。' })[s.mode],
  vary: s => ({ def: '$\\theta$ を $0^\\circ$ から $180^\\circ$、$r$ を $1$ から $2.4$ まで', sym: '$\\theta$（点 $\\mathrm{P}$ の角）。$\\mathrm{P}\'$ は $180^\\circ-\\theta$ の点', sin: '$k$（横の線 $y=k$ の高さ）', cos: '$k$（縦の線 $x=k$ の位置）' })[s.mode],
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '問い', init: 'def', options: [['def', '値'], ['sym', '180°−θ'], ['sin', 'sinθ=k'], ['cos', 'cosθ=k']], onset: () => ({ st: 0 }) },
    { key: 'th', label: '$\\theta$', name: 'θ（度）', min: 0, max: 180, step: 5, init: 60, marks: [0, 30, 45, 60, 90, 120, 135, 150, 180], show: v => `${v}^\\circ`, when: s => !eq(s) },
    { key: 'r', label: '$r$', name: '半径 r', min: 1, max: 2.4, step: .1, init: 2, marks: [1, 2], when: s => s.mode === 'def' },
    { key: 'ks', label: '$k$', name: 'k', min: 0, max: 4, step: 1, init: 1, marks: [[0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'sin' },
    { key: 'kc', label: '$k$', name: 'k', min: -4, max: 4, step: 1, init: -1, marks: [[-4, '−1'], [-2, '−1/√2'], [0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'cos' },
    { key: 'st', type: 'step', init: 0, ms: 1900, steps: s => STEP[s.mode](s) }
  ],
  plots: [{ ratio: .66, view,
    handles: s => { if (eq(s)) { const k = M.kOf(kn(s)); return s.st < 2 ? [] : s.mode === 'sin' ? [{ x: 1.15, y: k, name: '線 y=k', move: (x, y) => ({ ks: MA.clamp(Math.round(4 * Math.max(0, y) ** 2), 0, 4) }) }] : [{ x: k, y: 1.13, name: '線 x=k', move: x => ({ kc: MA.clamp(Math.round(4 * x * Math.abs(x)), -4, 4) }) }]; }
      const P = M.point(s.th, s.mode === 'sym' ? 2 : s.r); return [{ x: P[0], y: P[1], name: '点P', move: (x, y) => ({ th: MA.clamp(Math.round((y <= 0 ? (x < 0 ? 180 : 0) : Math.atan2(y, x) * 180 / Math.PI) / 5) * 5, 0, 180) }) }]; },
    draw: (g, s) => (s.mode === 'def' ? drawDef : s.mode === 'sym' ? drawSym : drawEq)(g, s) }],
  table: (s, on) => {
    if (eq(s) || s.st < (s.mode === 'def' ? 2 : 3)) return null; // 式の理由を見てから計算する
    const q = M.ratio(s.th), p = M.ratio(180 - s.th), X = coord(q.cos, rad(s)), Y = coord(q.sin, rad(s)), no = 'なし', near = c => (c.sq === undefined ? '約 ' : ''), all = ['sin', 'cos', 'tan'].every(on);
    const cell = (f, T, label, c) => { const v = val(c, T); return { calc: f, label: `$${label}$`, value: v === null ? no : `${near(c)}$${v}$` }; };
    if (s.mode === 'def') return { title: `$x${X.ex ? '=' : '\\fallingdotseq '}${X.t},\\quad y${Y.ex ? '=' : '\\fallingdotseq '}${Y.t},\\quad r=${num(s.r)}$`,
      rows: [['sin', SQ, '\\dfrac{y}{r}'], ['cos', SQ, '\\dfrac{x}{r}'], ['tan', TQ, '\\dfrac{y}{x}']].map(([f, T, l]) => [`$\\${f}\\theta$`, cell(f, T, l, q[f])]) };
    const old = (f, T, l) => { const v = val(q[f], T); return v === null ? no : `$${l}${q[f].sq === undefined ? '\\fallingdotseq ' : '='}${v}$`; };
    return { head: ['', `$\\theta=${s.th}^\\circ$（$\\mathrm{P}$）`, `$180^\\circ-\\theta=${180 - s.th}^\\circ$（$\\mathrm{P}'$）`],
      rows: [['sin', SQ, '\\dfrac{y}{r}', '\\dfrac{y}{r}'], ['cos', SQ, '\\dfrac{x}{r}', '\\dfrac{-x}{r}'], ['tan', TQ, '\\dfrac{y}{x}', '\\dfrac{y}{-x}']].map(([f, T, l, m]) => [`$\\${f}$`, old(f, T, l), cell(f, T, m, p[f])]),
      note: all ? s.th === 90 ? '$90^\\circ$ では2つの点が重なる。$\\tan$ は値がない。' : '$\\sin$ は<b>同じ値</b>、$\\cos$ と $\\tan$ は<b>符号だけが逆</b>。' : '' };
  },
  readout: s => {
    if (!eq(s) || s.st < 4) return []; return [[`$\\${s.mode}\\theta=k$ の解`, `<b>$\\theta=${sols(s).map(d => `${d}^\\circ`).join(',\\ ')}$</b>`, C.gold]];
  },
  cases: s => {
    const k = M.kind(s.th);
    if (s.st < (s.mode === 'def' ? 3 : 4)) return { groups: [] };
    if (s.mode === 'sin') return { groups: [{ title: '線 $y=k$ と半円の共有点', items: [{ when: '$0\\leqq k<1$', then: '左右に2つ', on: s.ks < 4 }, { when: '$k=1$', then: '頂上の1つ（$90^\\circ$）', on: s.ks === 4 }] }] };
    if (s.mode !== 'def') return { groups: [] };
    return { groups: [{ title: '角の大きさと $x$ の符号', items: [
      { when: '$0^\\circ\\leqq\\theta<90^\\circ$', then: '$x>0$', on: k < 2 }, { when: '$\\theta=90^\\circ$', then: '$x=0$', on: k === 2 }, { when: '$90^\\circ<\\theta\\leqq180^\\circ$', then: '$x<0$', on: k > 2 }] }] };
  },
  points: [
    '$\\sin\\theta=\\dfrac{y}{r},\\ \\cos\\theta=\\dfrac{x}{r},\\ \\tan\\theta=\\dfrac{y}{x}$。鈍角では $x<0$ なので、$\\cos$ と $\\tan$ は<b>負</b>。',
    '$\\sin(180^\\circ-\\theta)=\\sin\\theta$、$\\cos(180^\\circ-\\theta)=-\\cos\\theta$、$\\tan(180^\\circ-\\theta)=-\\tan\\theta$',
    '$\\sin\\theta=k$ は横の線 $y=k$、$\\cos\\theta=k$ は縦の線 $x=k$ と、半径 $1$ の半円の共有点。',
    '$\\tan90^\\circ$ は $0$ ではなく「値がない」。'
  ],
  exercises: [
    { level: '基本', q: '原点Oを中心とする半円の上に点 $\\mathrm{P}(-3,\\ 4)$ がある。$x$ 軸の正の向きから $\\mathrm{OP}$ まで測った角を $\\theta$ とするとき、$\\sin\\theta,\\ \\cos\\theta,\\ \\tan\\theta$ を求めよ。', hint: 'まず半径 $r=\\mathrm{OP}$ を三平方の定理で求める。',
      a: '$r=\\sqrt{(-3)^2+4^2}=5$。よって $\\sin\\theta=\\dfrac45,\\ \\cos\\theta=-\\dfrac35,\\ \\tan\\theta=-\\dfrac43$。' },
    { level: '基本', q: '$\\sin20^\\circ=0.3420,\\ \\cos20^\\circ=0.9397$ とする。$\\sin160^\\circ,\\ \\cos160^\\circ$ の値と、$\\tan160^\\circ$ の値（小数第3位まで）を求めよ。', hint: '$160^\\circ=180^\\circ-20^\\circ$。', show: { mode: 'sym', th: 160, st: 4 },
      a: '$y$ 軸について対称な点を考えて、$\\sin160^\\circ=\\sin20^\\circ=0.3420$、$\\cos160^\\circ=-\\cos20^\\circ=-0.9397$。<br>$\\tan160^\\circ=\\dfrac{0.3420}{-0.9397}\\fallingdotseq-0.364$。' },
    { level: '標準', q: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、次の等式を満たす $\\theta$ を求めよ。<br>(1) $2\\sin\\theta-\\sqrt3=0$<br>(2) $\\sqrt2\\cos\\theta+1=0$<br>(3) $\\sqrt3\\tan\\theta+1=0$', hint: '(3) は $\\dfrac{y}{x}=-\\dfrac{1}{\\sqrt3}$。$y\\geqq0$ なので $x<0$。',
      a: '(1) $\\sin\\theta=\\dfrac{\\sqrt3}{2}$ より $\\theta=60^\\circ,\\ 120^\\circ$<br>(2) $\\cos\\theta=-\\dfrac{1}{\\sqrt2}$ より $\\theta=135^\\circ$<br>(3) Pを $(-\\sqrt3,\\ 1)$ にとれるので $\\theta=150^\\circ$' },
    { level: '標準', q: '$\\theta$ は鈍角で $\\sin\\theta=\\dfrac{5}{13}$ である。$\\cos\\theta$ と $\\tan\\theta$ を求めよ。', hint: '$r=13,\\ y=5$ の点Pをかく。鈍角なので $x$ の符号は？',
      a: '$r=13,\\ y=5$ とすると $x^2=13^2-5^2=144$。鈍角だから $x<0$ で $x=-12$。<br>よって $\\cos\\theta=-\\dfrac{12}{13},\\ \\tan\\theta=-\\dfrac{5}{12}$。' },
    { level: '発展', q: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ で $\\sin\\theta=k$ を満たす $\\theta$ が2つあり、小さいほうを $\\alpha$、大きいほうを $\\beta$ とすると $\\beta=4\\alpha$ であった。$\\alpha$ を求めよ。また、$\\cos\\alpha+\\cos\\beta$ の値を求めよ。', hint: '2つの点は $y$ 軸について対称。$\\alpha$ と $\\beta$ の和はいくつか。',
      a: '同じ高さの2点は $y$ 軸について対称なので $\\alpha+\\beta=180^\\circ$。$5\\alpha=180^\\circ$ から $\\alpha=36^\\circ$（$\\beta=144^\\circ$）。<br>2点の $x$ 座標は符号だけが逆なので $\\cos\\alpha+\\cos\\beta=0$。' }
  ],
  thumb: { mode: 'def', th: 120, r: 2.4, st: 2 }
});
})();
