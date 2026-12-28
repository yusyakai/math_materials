(() => {
const { C, num, prog } = MA, M = MA.math['mA-triangle-centers'], { mix, len } = M;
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
const YEL = '#fde68a', opp = (r, i) => [r.P[(i + 1) % 3], r.P[(i + 2) % 3]], unit = (p, q) => { const l = len(p, q) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
/** 中心の名前を出してよい段階（わかってから出す） */
const SHOWN = { g: 1, o: 2, i: 2, h: 4, all: 0 };
/** 線分 pq を p から割合 k まで */
const grow = (g, p, q, k, o) => { if (k > .01) g.seg(p, mix(p, q, k), o); };
/* 重心：中点連結定理と相似で 2:1、3本目も同じ点、面積の比 */
function lineG(g, r, st) {
  const { P, G, mids } = r, [A, B] = P, [L, N1] = [mids[0], mids[1]], P_ = (i, a, b) => prog(st, i, a, b), area = P_(5), md = { color: C.gray, w: 2.4 };
  if (area > 0) g.poly([G, ...opp(r, 0)], { fill: C.max, fop: .3 * area, color: 'none' });
  const s2 = P_(2), s3 = P_(3, .15, .9), tri2 = s2 * (1 - P_(4, 0, .5)); if (tri2 > .02) { g.poly([G, A, B], { fill: C.main, fop: .16 * tri2, color: 'none' }).poly([G, L, N1], { fill: C.max, fop: .3 * tri2, color: 'none' }); }
  mids.forEach((q, i) => { const [a, b] = opp(r, i); tick(g, a, q, i + 1, C.gray); tick(g, q, b, i + 1, C.gray); });
  [0, 1, 2].forEach(i => { const k = i < 2 ? P_(1, i * .4, .6 + i * .4) : P_(4); if (k < .01) return; if (k < 1) { grow(g, P[i], mids[i], k, { color: C.main, w: 4 }); return; } g.seg(P[i], G, { color: C.main, w: 4 }).seg(G, mids[i], { color: C.max, w: 4 }); });
  if (s2 > 0 && st < 4.5) { grow(g, L, N1, s2, { color: C.max, w: 5, op: s2 < 1 ? 1 : tri2 }); g.seg(A, B, { color: C.main, w: 6, op: tri2 }); }
  if (st > 2 && st < 4.5) { // △GLM を G のまわりに半回転させる。長さは変えない
    const a = Math.PI * s3, tn = p => { const d = M.sub(p, G); return [G[0] + d[0] * Math.cos(a) - d[1] * Math.sin(a), G[1] + d[0] * Math.sin(a) + d[1] * Math.cos(a)]; }, u = tn(L), w = tn(N1); g.poly([G, u, w], { fill: YEL, fop: .75 * tri2, color: C.max, w: 3, op: Math.max(.05, tri2) }); if (s3 === 1) { g.pt(...u, { r: 5, color: C.max }).pt(...w, { r: 5, color: C.max }); } }
  if (area > 0) for (const [p, c, d] of [[A, C.main, 0], [G, C.max, 0]]) { const f = [p[0], 0]; g.seg(p, f, { color: c, w: 3, dash: true, op: area }); if (area === 1) g.angle(f, p, [p[0] > 0 ? -9 : 9, 0], { right: true, color: C.gray, r: 13, w: 1.8 }); }
}
/* 外心：2つの頂点から等距離 → 2本の交点 → 3本目 → 円 */
function lineO(g, r, st) {
  const { P, O, mids } = r, P_ = (i, a, b) => prog(st, i, a, b), at = { 2: P_(1, 0, .3), 1: P_(2, 0, .4), 0: P_(3, 0, .5) }, spin = P_(4), end = P_(5);
  if (spin > 0) { const a0 = Math.atan2(P[0][1] - O[1], P[0][0] - O[0]); g.arc(O, r.R, a0, a0 + 2 * Math.PI * spin, { color: C.min, w: 3 }); }
  if (end > 0) { const i = r.v >= 0 ? r.v : r.ang.indexOf(Math.max(...r.ang)), [q, w] = opp(r, i), t = p => Math.atan2(p[1] - O[1], p[0] - O[0]), m = 2 * Math.PI, d1 = ((t(P[i]) - t(q)) % m + m) % m, d2 = ((t(w) - t(q)) % m + m) % m, s = d1 < d2 ? d2 : d2 - m; g.arc(O, r.R, t(q), t(q) + s * end, { color: C.gold, w: 7, op: .8 }).seg(q, w, { color: C.gold, w: 7, op: .8 * end }); }
  mids.forEach((q, i) => { const k = at[i]; if (k < .01) return; const [a, b] = opp(r, i), n = unit(q, O), l = len(q, O), D = l > 1e-9 ? n : [-(b[1] - a[1]) / len(a, b), (b[0] - a[0]) / len(a, b)], e = .5, far = Math.max(l, i === 2 && st < 2 ? 2.6 : 0) + e, p = [q[0] - D[0] * e, q[1] - D[1] * e]; grow(g, p, [q[0] + D[0] * far, q[1] + D[1] * far], k, { color: C.min, w: 2.8, dash: true }); g.angle(q, b, [q[0] + D[0], q[1] + D[1]], { right: true, color: C.min, r: 20 }); tick(g, a, q, i + 1, C.gray); tick(g, q, b, i + 1, C.gray); });
  const leg = (X, i, n, op = 1) => { g.seg(X, P[i], { color: C.gold, w: 3.8, op }); };
  if (st > 0 && st < 1.5) { // 垂直二等分線の上を動く点 X：XA=XB
    const l = len(mids[2], O), D = l > 1e-9 ? unit(mids[2], O) : unit(mids[2], P[2]), X = [mids[2][0] + D[0] * 2.2 * P_(1, .3, 1), mids[2][1] + D[1] * 2.2 * P_(1, .3, 1)]; if (P_(1, .3, 1) > 0) { leg(X, 0); leg(X, 1); g.pt(...X, { r: 7, color: C.gold }); } return; }
  const legs = P_(2, .4, 1), two = st < 2.5; if (legs > 0) { for (const i of [0, 1, 2]) grow(g, O, P[i], legs, { color: C.gold, w: 3.8 }); }
}
/* 内心：2つの辺から等距離 → 2本の交点 → 3本目 → 円 → 角 */
function lineI(g, r, st) {
  const { P, I, touch } = r, P_ = (i, a, b) => prog(st, i, a, b), at = { 1: P_(1, 0, .3), 2: P_(2, 0, .4), 0: P_(3, 0, .5) }, spin = P_(4), ans = P_(5), hs = P_(2, .4, 1), cc = [C.accent, C.main, C.min];
  if (ans > 0) g.poly([I, r.B, r.C], { fill: YEL, fop: .75 * ans, color: 'none' });
  if (spin > 0) g.arc(I, r.r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * spin, { color: C.max, w: 2.6, fill: spin === 1 && ans === 0 ? C.max : undefined, fop: .06 });
  P.forEach((p, i) => { const k = at[i]; if (k < .01) return; const [q, t] = opp(r, i); grow(g, p, i === 1 && st < 2 ? r.bis[1] : I, k, { color: C.max, w: 2.8 }); [[q, I], [I, t]].forEach(([u, w], j) => g.angle(p, u, w, { r: 27 + j * 4, color: cc[i], w: 2.8 })); });
  const dr = (X, f, u, op = 1) => { g.seg(X, f, { color: C.gold, w: 3.8, op }); if (len(X, f) * g.kx > 22 * g.u) g.angle(f, X, u, { right: true, color: C.gold, r: 13, w: 1.8 }); };
  if (st > 0 && st < 1.5) { const k = P_(1, .3, 1), X = mix(P[1], r.bis[1], .15 + .6 * k); if (P_(1, .3, .4) > 0) { dr(X, M.foot(X, P[1], P[0]), P[1]); dr(X, M.foot(X, P[1], P[2]), P[1]); g.pt(...X, { r: 7, color: C.gold }); } return; }
  if (hs > 0 && ans < 1) touch.forEach((f, i) => { if (hs < 1) grow(g, I, f, hs, { color: C.gold, w: 3.8 }); else dr(I, f, opp(r, i)[0], 1 - ans); });
  if (ans > 0) g.angle(I, r.B, r.C, { r: 34, color: C.sub, w: 5, op: ans });
}
/* 垂心：平行な線で大きな三角形をつくると、垂線がその3辺の垂直二等分線になる */
function lineH(g, r, st) {
  const { P, H } = r, P_ = (i, a, b) => prog(st, i, a, b), W = M.outer(r), out = 1 - P_(5, 0, .5), at = [P_(3, 0, .7), P_(4, 0, .5), P_(4, .2, .7)], big = P_(1, .3, 1);
  if (out > .02 && big > 0) { const N3 = 'PQR'; // W[i] は P[i] の向かいの頂点。P[i] は W の他の2点の中点
    if (big === 1) g.poly(W, { fill: C.gold, fop: .07 * out, color: 'none' });
    P.forEach((p, i) => { for (const k of [1, 2]) grow(g, p, W[(i + k) % 3], big, { color: C.gold, w: 3, op: out }); if (big === 1 && P_(2) > .5) for (const k of [1, 2]) tick(g, p, W[(i + k) % 3], i + 1, C.gold); if (P_(2) > .5 && out > .5) tick(g, ...opp(r, i), i + 1, C.gold); });
    if (big === 1 && out > .5) W.forEach((w, i) => { const c = [(W[0][0] + W[1][0] + W[2][0]) / 3, (W[0][1] + W[1][1] + W[2][1]) / 3], d = unit(c, w); g.text(...w, N3[i], { fixed: true, anchor: 'm', dx: d[0] * g.fs * .9, dy: -d[1] * g.fs * .9, color: C.gold, bold: true }); }); }
  if (P_(2) > 0 && st < 3) { const k = P_(2) * (1 - P_(3)), [B, K] = opp(r, 0); if (k > .02) g.seg(B, K, { color: C.main, w: 7, op: k }).seg(P[0], W[1], { color: C.main, w: 7, op: k }).seg(P[0], W[2], { color: C.main, w: 7, op: k }); }
  P.forEach((p, i) => { const k = at[i]; if (k < .01) return; const f = r.feet[i], [q, t] = opp(r, i), atV = len(p, f) < 1e-9 || P.some(z => len(z, f) < 1e-9);
    if (k < 1) { grow(g, p, f, k, { color: C.sub, w: 3.8 }); return; }
    if (r.kind === 'obtuse') { const e = len(f, q) < len(f, t) ? q : t; if (i !== r.v) g.seg(e, f, { color: C.gray, w: 2, dash: true }); }
    if (r.kind === 'obtuse' && st > 3.5) g.seg(len(p, H) < len(f, H) ? p : f, H, { color: C.sub, w: 2.2, dash: true }); g.seg(p, f, { color: C.sub, w: 3.8 });
    if (!atV) { const far = len(f, q) > len(f, t) ? q : t; g.angle(f, p, far, { right: true, color: C.sub, r: 20 }); }
    if (out > .9) { const e = len(p, f) > 1e-9 ? f : [2 * p[0] - H[0], 2 * p[1] - H[1]], w = W[(i + 1) % 3]; if (len(p, e) > 1e-9) g.angle(p, e, w, { right: true, color: C.sub, r: 15 }); } });
}
function lineAll(g, r) { const { O, I } = r; g.circle(O, r.R, { color: C.min, w: 1.6, op: .55 }).circle(I, r.r, { color: C.max, w: 1.6, op: .6 }); }
const LINE = { g: lineG, o: lineO, i: lineI, h: lineH, all: lineAll };
/** 見せる範囲。垂心の段階1〜4では、大きな三角形が入るまで引いて見せる */
const BOX = { x: [-6.9, 6.9], y: [-5.15, 9.85] };
const view = s => { const o = { equal: true, pad: [8, 6, 8, 6] }; if (s.mode === 'g' || s.mode === 'i') return { x: BOX.x, y: [-1.25, 10.1], ...o }; if (s.mode !== 'h') return { ...BOX, ...o }; const u = s.st <= 1 ? prog(s.st, 1, 0, .45) : 1 - prog(s.st, 5, 0, .5), r = S(s), Z = [...M.outer(r), ...r.P, r.H], fit = i => { const a = Math.min(...Z.map(p => p[i])), b = Math.max(...Z.map(p => p[i])), e = (b - a) * .07 + .5; return [a - e, b + e]; }, X = fit(0), Y = fit(1); return { x: mix(BOX.x, X, u), y: mix(BOX.y, Y, u), ...o }; };
/** 4つの中心の名前。オイラー線の片側に O,G,H、反対側に I。近いときは間をあけて引き出し線でつなぐ */
function names(g, r) {
  const { O, G, I, H } = r, f = g.fs;
  if (r.same) { g.text(...G, 'O=G=I=H', { fixed: true, anchor: 'm', color: C.accent, bold: true, size: 1.1, dy: -f * 1.5 }); return; }
  // O・G・H は直線 OH の片側、I は反対側。線や点に当たるときは、少し離して引き出し線でつなぐ
  const a = Math.atan2(H[1] - O[1], H[0] - O[0]) * 180 / Math.PI, sg = (H[0] - O[0]) * (I[1] - O[1]) - (H[1] - O[1]) * (I[0] - O[0]), up = Math.abs(sg) < 1e-9 ? a - 90 : a + (sg > 0 ? -90 : 90);
  const segs = [[r.A, r.B], [r.B, r.C], [r.C, r.A], [O, H], ...[O, G, I, H].map(p => [p, p])];
  [['G', G, [0, 45, -45]], ['O', O, [0, 60, -60, 90, -90]], ['H', H, [0, 60, -60, 90, -90, 120, -120, 180]], ['I', I, [180, 135, 225]]].forEach(([k, P, ds]) => {
    if (k === 'H' && r.kind === 'right') return; const e = ds.map(d => up + d), q = free(g, k, [...around(g, P, 8 * g.u + f * .75, e), ...around(g, P, f * 1.9, [...e, ...ds.map(d => up + d * .5)]), ...around(g, P, f * 2.8, e)], segs, { color: col[k], size: 1.15 });
    const l = len(P, [q.x, q.y]); if (l * g.kx > f * 1.7) g.seg(P, mix(P, [q.x, q.y], 1 - f * .7 / g.kx / l), { color: col[k], w: 1.6 });
  });
}
function draw(g, s) {
  const r = S(s), { P } = r, m = s.mode, st = s.st, known = st >= SHOWN[m], showH = m === 'h' && st >= 5 || m === 'all';
  if (s.r && m === 'all') { g.circle([0, 0], M.K, { color: C.gold, w: 3, dash: true, fill: C.band, fop: .3 }); for (const x of [-M.K, M.K]) g.seg([x, 0], [x, g.y1 + 1], { color: C.gold, w: 3, dash: true }); }
  g.poly(P, { fill: C.main, fop: m === 'g' ? 0.02 : .07, color: 'none' });
  if (m !== 'g') g.poly(P, { color: C.ink, w: 4 }); else g.poly(P, { color: C.ink, w: 3.4 }); LINE[m](g, r, st);
  if (r.kind === 'right' && (m === 'all' || (m === 'o' || m === 'h') && st > 4)) g.angle(P[r.v], P[(r.v + 1) % 3], P[(r.v + 2) % 3], { right: true, color: C.accent, r: 28, w: 3 });
  if (m === 'g') r.mids.forEach((q, i) => { g.pt(...q, { r: 5, color: C.max }); g.side(P[(i + 1) % 3], P[(i + 2) % 3], 'LMN'[i], { from: P[i], color: C.max, bold: true, gap: 11 * g.u }); });
  P.forEach((p, i) => { const on = showH && r.kind === 'right' && r.v === i; g.pt(...p, { r: i ? 6 : 9.5, color: i ? C.ink : C.accent });
    if (i && showH && r.kind === 'obtuse' && r.v === i) { // H や垂線がすぐ下に来るので、空いている側へ
      const q = i === 1 ? 1 : -1, f = g.fs; free(g, N[i], [[-q * .75, -.95], [q * .7, -1.05], [-q * 1.15, .1], [q * 1.3, -1.05], [q * 2, -1.05], [q * .7, -1.95], [q * 1.6, -2.1]].map(([x, y]) => [p[0] + x * f / g.kx, p[1] + y * f / g.ky]), [...[0, 1, 2].map(k => [P[k], P[(k + 1) % 3]]), [r.H, r.H], ...P.map(z => [z, r.H])], { size: 1.15 }); return; }
    if (i) { g.text(...p, on ? `${N[i]}=H` : N[i], { fixed: true, anchor: i === 1 ? 'r' : 'l', dx: (i === 1 ? -5 : 5) * g.u, dy: g.fs * .95, color: on ? C.sub : C.ink, bold: true, size: 1.15 }); return; }
    // A の名前は重心と反対の側へ。垂心が A の先に出るときは横へよける
    const sx = p[0] < 0 ? -1 : 1, l = len(p, r.G), d = showH && r.kind === 'obtuse' && r.v === 0 ? [sx, 0] : [(p[0] - r.G[0]) / l, (p[1] - r.G[1]) / l];
    g.text(...p, on ? 'A=H' : 'A', { fixed: true, anchor: 'm', dx: d[0] * g.fs * (on ? 2 : 1.3), dy: -d[1] * g.fs * 1.3, color: on ? C.sub : C.accent, bold: true, size: 1.15 }); });
  if (m === 'all') { names(g, r); for (const k of ['O', 'G', 'I', 'H']) g.pt(...r[k], { r: r.same ? 8 : 7, color: r.same ? C.accent : col[k] }); }
  else if (known) { const k = KEY[m], on = k === 'H' && r.kind === 'right'; g.pt(...r[k], { r: 8.5, color: col[k] }); if (on) return;
    const X = r[k], segs = [[P[0], P[1]], [P[1], P[2]], [P[2], P[0]], ...P.map((p, i) => [p, k === 'G' ? r.mids[i] : k === 'H' ? r.feet[i] : X]), ...(k === 'O' ? r.mids.map(q => [q, X]) : k === 'H' ? P.map(p => [p, X]) : [])], n = 9 * g.u + g.fs * .85;
    free(g, k, [...around(g, X, n, [20, -20, 60, 90, 120, 160, 200, -60, -90, -120]), ...around(g, X, n * 1.35, [20, -20, 60, 90, 120, 160, 200, -60, -90, -120])], segs, { color: col[k], size: 1.25 }); }
}
/* 段階の説明 */
const STEPS = {
  g: () => ['中線の交点 $\\mathrm{G}$ は、中線をどんな比に分けるか。', '中線 $\\mathrm{AL}$ と $\\mathrm{BM}$ を引く。交点を $\\mathrm{G}$ とする。', '$\\mathrm{L},\\ \\mathrm{M}$ は辺の中点なので、中点連結定理より $\\mathrm{LM}\\parallel\\mathrm{AB},\\ \\mathrm{LM}=\\dfrac12\\mathrm{AB}$', '$\\triangle\\mathrm{GLM}$ と $\\triangle\\mathrm{GAB}$ は $1:2$ の相似。半回転させると、$\\mathrm{L}$ は $\\mathrm{AG}$ のまん中に来る。$\\mathrm{AG}:\\mathrm{GL}=2:1$', '中線 $\\mathrm{CN}$ も同じように $\\mathrm{AL}$ を $2:1$ に分ける。その点は1つだけなので、$\\mathrm{CN}$ も $\\mathrm{G}$ を通る。', '底辺 $\\mathrm{BC}$ が同じで、高さの比は $\\mathrm{GL}:\\mathrm{AL}=1:3$。よって $\\triangle\\mathrm{GBC}:\\triangle\\mathrm{ABC}=1:3$'],
  o: r => { const n = r.v < 0 ? '' : N[r.v], sd = r.v < 0 ? '' : side(r.v), a = `$\\angle\\mathrm{${n}}`; return ['3つの頂点から等しい距離にある点は、どこにあるか。', '辺 $\\mathrm{AB}$ の垂直二等分線の上の点は、$\\mathrm{A}$ からも $\\mathrm{B}$ からも等しい距離にある。', '辺 $\\mathrm{CA}$ の垂直二等分線も引く。交点 $\\mathrm{O}$ では $\\mathrm{OA}=\\mathrm{OB}$ と $\\mathrm{OA}=\\mathrm{OC}$ がどちらも成り立つ。', '$\\mathrm{OB}=\\mathrm{OC}$ だから、$\\mathrm{O}$ は辺 $\\mathrm{BC}$ の垂直二等分線の上にもある。3本は1点で交わる。', '$\\mathrm{O}$ から3つの頂点までが等しいので、$\\mathrm{O}$ を中心に3つの頂点を通る円がかける。',
    r.kind === 'acute' ? '鋭角の頂点は、向かいの辺で分けた長いほうの弧の上にある。3つの角とも鋭角なので、$\\mathrm{O}$ は三角形の内部。' : r.kind === 'right' ? `${a}=90^\\circ$ なので、円周角が直角。向かいの辺 $\\mathrm{${sd}}$ は直径で、$\\mathrm{O}$ はその中点。` : `${a}$ が鈍角なので、$\\mathrm{${n}}$ は短いほうの弧の上にある。$\\mathrm{O}$ は辺 $\\mathrm{${sd}}$ の向こう側で、三角形の外部。`]; },
  i: () => ['3つの辺から等しい距離にある点は、どこにあるか。', '$\\angle\\mathrm{B}$ の二等分線の上の点は、辺 $\\mathrm{BA}$ からも辺 $\\mathrm{BC}$ からも等しい距離にある。', '$\\angle\\mathrm{C}$ の二等分線も引く。交点 $\\mathrm{I}$ は、$\\mathrm{BA}$ と $\\mathrm{BC}$、$\\mathrm{CA}$ と $\\mathrm{CB}$ から等しい距離にある。', '$\\mathrm{AB}$ と $\\mathrm{AC}$ からも等しい距離なので、$\\mathrm{I}$ は $\\angle\\mathrm{A}$ の二等分線の上にもある。3本は1点で交わる。', '$\\mathrm{I}$ から3つの辺までが等しいので、$\\mathrm{I}$ を中心に3辺に接する円がかける。', '$\\triangle\\mathrm{IBC}$ で $\\angle\\mathrm{BIC}=180^\\circ-\\dfrac{B+C}{2}$。$B+C=180^\\circ-A$ だから $\\angle\\mathrm{BIC}=90^\\circ+\\dfrac{A}{2}$'],
  h: r => { const n = r.v < 0 ? '' : N[r.v], a = `$\\angle\\mathrm{${n}}`, o = [0, 1, 2].filter(i => i !== r.v).map(i => N[i]); return ['頂点から対辺に下ろした3本の垂線は、なぜ1点で交わるのか。', '各頂点を通り、向かいの辺に平行な直線を引く。大きな三角形 $\\mathrm{PQR}$ ができる。', '平行四辺形の向かい合う辺は等しいので $\\mathrm{AQ}=\\mathrm{BC}=\\mathrm{AR}$。$\\mathrm{A}$ は $\\mathrm{QR}$ の中点。$\\mathrm{B},\\ \\mathrm{C}$ も同じ。', '$\\mathrm{A}$ から $\\mathrm{BC}$ への垂線は、平行な $\\mathrm{QR}$ にも垂直。つまり $\\mathrm{QR}$ の垂直二等分線。', '3本とも $\\triangle\\mathrm{PQR}$ の辺の垂直二等分線だから、1点で交わる（$\\triangle\\mathrm{PQR}$ の外心）。これが垂心 $\\mathrm{H}$',
    r.kind === 'acute' ? '鋭角三角形では、3本の垂線の足がどれも辺の上にある。$\\mathrm{H}$ は三角形の内部。' : r.kind === 'right' ? `${a}=90^\\circ$ なので、$\\mathrm{${o[0]}}$ と $\\mathrm{${o[1]}}$ からの垂線は辺そのもの。$\\mathrm{H}$ は $\\mathrm{${n}}$ に重なる。` : `${a}$ が鈍角なので、$\\mathrm{${o[0]}}$ と $\\mathrm{${o[1]}}$ からの垂線の足は辺の延長上。$\\mathrm{H}$ は三角形の外部。`]; },
  all: () => ['']
};
const P3 = [['AG', 'GL'], ['BG', 'GM'], ['CG', 'GN']];
const cse = (m, k) => { const o = m !== 'h', h = m !== 'o';
  if (k === 'right') return [o && '外心は斜辺の中点', h && '垂心は直角の頂点'].filter(Boolean).join('、');
  return `${o && h ? '外心も垂心も' : o ? '外心は' : '垂心は'}三角形の${k === 'acute' ? '内部' : '外部'}`; };
const PROB = {
  all: '$\\triangle\\mathrm{ABC}$ の重心 $\\mathrm{G}$、外心 $\\mathrm{O}$、内心 $\\mathrm{I}$、垂心 $\\mathrm{H}$ のうち、三角形の外部に出るものはどれか。どんな三角形のときか。',
  g: '$\\triangle\\mathrm{ABC}$ の重心を $\\mathrm{G}$、辺 $\\mathrm{BC},\\ \\mathrm{CA},\\ \\mathrm{AB}$ の中点を $\\mathrm{L},\\ \\mathrm{M},\\ \\mathrm{N}$ とする。$\\mathrm{AG}:\\mathrm{GL}$ と $\\triangle\\mathrm{GBC}:\\triangle\\mathrm{ABC}$ を求めよ。',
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
    { key: 'mode', type: 'choice', pick: true, label: '中心', init: 'g', options: [['g', '重心'], ['o', '外心'], ['i', '内心'], ['h', '垂心'], ['all', '4つ']], onset: v => ({ st: 0, ...(v === 'all' ? {} : { eq: false, r: false }) }) },
    { key: 'x', label: '$\\mathrm{A}$ の左右', name: 'Aの左右', min: -6, max: 6, step: .5, init: -3, marks: [[-5, 'Bの上'], [0, '中央'], [5, 'Cの上']], when: s => !s.eq },
    { key: 'y', label: '$\\mathrm{A}$ の高さ', name: 'Aの高さ', min: 3, max: 9, step: .5, init: 5, marks: [3, 4, 5, 9], when: s => !s.eq },
    { key: 'eq', type: 'toggle', label: '正三角形にする', init: false, when: s => s.mode === 'all' },
    { key: 'r', type: 'toggle', label: '直角三角形になる $\\mathrm{A}$ の場所を示す', init: false, when: s => s.mode === 'all' },
    { key: 'st', type: 'step', init: 0, ms: 1900, steps: s => STEPS[s.mode](S(s)), when: s => s.mode !== 'all' }
  ],
  plots: [{ ratio: .98, view, draw,
    handles: s => { const { A } = S(s); return [{ x: A[0], y: A[1], name: '頂点A', move: (x, y) => ({ x, y, eq: false }) }]; } }],
  thumb: { mode: 'o', x: -3, y: 7, st: 4 },
  table: (s, on) => { const r = S(s), m = s.mode; if (m !== 'g' && m !== 'i' || s.st < (m === 'g' ? 3 : 5)) return null; // 理由を見てから長さや角で確かめる
    const ap = (v, d) => Math.abs(v - MA.round(v, d)) < 1e-9 ? `=${num(v, d)}` : `\\fallingdotseq ${v.toFixed(d)}`;
    const w = t => `<span style="font-size:min(1em,3.7vw)">${t}</span>`; // スマホでもボタンまで横に入る大きさ
    if (m === 'g') return { rows: P3.map(([a, b], i) => { const x = len(r.P[i], r.G), y = len(r.G, r.mids[i]); return [w(`$\\mathrm{${a}}${ap(x, 2)}$`), w(`$\\mathrm{${b}}${ap(y, 2)}$`), { calc: a, label: `$\\dfrac{\\mathrm{${a}}}{\\mathrm{${b}}}$`, value: `$${num(x / y)}$` }]; }),
      note: P3.every(x => on(x[0])) ? '$\\mathrm{G}$ はどの中線も $2:1$ に分ける。$\\mathrm{GL}:\\mathrm{AL}=1:3$ より $\\triangle\\mathrm{GBC}:\\triangle\\mathrm{ABC}=1:3$。' : '' };
    const A = r.ang[0], B = 90 + A / 2; return { rows: [[`$\\angle\\mathrm{A}${ap(A, 1)}^\\circ$`, `$\\angle\\mathrm{BIC}${ap(B, 1)}^\\circ$`], [{ calc: 'd', label: '$\\angle\\mathrm{BIC}-\\dfrac12\\angle\\mathrm{A}$', value: `$${num(M.ang(r.I, r.B, r.C) - A / 2)}^\\circ$` }]], note: on('d') ? '$\\angle\\mathrm{BIC}=90^\\circ+\\dfrac12\\angle\\mathrm{A}$' : '' }; },
  readout: s => { const r = S(s), m = s.mode;
    if (m === 'g' || m === 'i' || m !== 'all' && s.st < 5) return [];
    if (m === 'all') return [['重心・内心', '三角形の内部', C.main], ...['O', 'H'].map(k => [`${JP[k]} $\\mathrm{${k}}$`, place(k, r), col[k]])];
    const k = KEY[m], b = big(r); return [[`最大の角 ${b[0]}`, b[1], C.accent], [`${JP[k]} $\\mathrm{${k}}$`, place(k, r), col[k]]]; },
  cases: s => { if (s.mode === 'g' || s.mode === 'i' || s.mode !== 'all' && s.st < 5) return { groups: [] }; const r = S(s); return { groups: [{ title: 'どんな三角形か（現在地）', items: [['acute', '鋭角三角形'], ['right', '直角三角形'], ['obtuse', '鈍角三角形']].map(([k, t]) => ({ when: t, then: cse(s.mode, k), on: r.kind === k })) }] }; },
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
      a: '$\\angle\\mathrm{BOC}=2\\times64^\\circ=128^\\circ$。<br>$\\triangle\\mathrm{OBC}$ は二等辺三角形なので $\\angle\\mathrm{OBC}=\\dfrac{180^\\circ-128^\\circ}{2}=26^\\circ$。<br>$\\angle\\mathrm{B}+\\angle\\mathrm{C}=116^\\circ$ より $\\angle\\mathrm{BIC}=180^\\circ-\\dfrac{116^\\circ}{2}=122^\\circ$。' },
    { level: '標準', q: '$\\mathrm{AB}=10$、$\\mathrm{BC}=21$、$\\mathrm{CA}=17$ の三角形 $\\mathrm{ABC}$ で、$\\mathrm{A}$ から $\\mathrm{BC}$ に下ろした垂線の長さは $8$ である。内接円の半径 $r$ と、内接円が辺 $\\mathrm{BC}$ に接する点を $\\mathrm{P}$ としたときの $\\mathrm{BP}$ の長さを求めよ。', hint: '面積を2通りに表す。円の外の点から引いた2本の接線の長さは等しい。',
      a: '面積は $\\dfrac12\\times21\\times8=84$。$\\dfrac12r(10+21+17)=24r=84$ より $r=\\dfrac72$。<br>$\\mathrm{BP}=x$ とおくと、$\\mathrm{A}$ から接点までは $10-x$、$\\mathrm{C}$ から接点までは $21-x$。$(10-x)+(21-x)=17$ より $x=7$。よって $\\mathrm{BP}=7$。' },
    { level: '標準', q: '$\\angle\\mathrm{A}=90^\\circ$、$\\mathrm{AB}=9$、$\\mathrm{AC}=12$ の直角三角形 $\\mathrm{ABC}$ がある。外心 $\\mathrm{O}$、重心 $\\mathrm{G}$、垂心 $\\mathrm{H}$ について、$\\mathrm{OH}$ と $\\mathrm{OG}$ の長さを求めよ。', hint: '直角三角形の外心と垂心は、それぞれどこにあるか。',
      a: '$\\mathrm{BC}=\\sqrt{9^2+12^2}=15$。外心は斜辺 $\\mathrm{BC}$ の中点、垂心は $\\mathrm{A}$ なので $\\mathrm{OH}=\\mathrm{OA}=\\dfrac{15}2$。<br>$\\mathrm{AO}$ は中線だから、$\\mathrm{G}$ は $\\mathrm{AO}$ を $2:1$ に分ける。$\\mathrm{OG}=\\dfrac{15}2\\times\\dfrac13=\\dfrac52$。', show: { mode: 'all', x: -3, y: 4, eq: false, r: false } },
    { level: '発展', q: '座標平面に $\\mathrm{A}(2,4)$、$\\mathrm{B}(0,0)$、$\\mathrm{C}(8,0)$ がある。$\\triangle\\mathrm{ABC}$ の外心 $\\mathrm{O}$、重心 $\\mathrm{G}$、垂心 $\\mathrm{H}$ の座標を求め、$\\mathrm{G}$ が線分 $\\mathrm{OH}$ を $1:2$ に内分することを確かめよ。', hint: '$\\mathrm{O}$ の $x$ 座標は $4$、$\\mathrm{H}$ の $x$ 座標は $2$。残りは $\\mathrm{OA}=\\mathrm{OB}$ と $\\mathrm{BH}\\perp\\mathrm{AC}$ から。',
      a: '$\\mathrm{O}(4,k)$ とおくと $\\mathrm{OB}^2=\\mathrm{OA}^2$ より $16+k^2=4+(k-4)^2$、$k=\\dfrac12$。よって $\\mathrm{O}\\left(4,\\dfrac12\\right)$。<br>$\\mathrm{G}\\left(\\dfrac{10}3,\\dfrac43\\right)$。<br>直線 $\\mathrm{AC}$ の傾きは $-\\dfrac23$ なので、直線 $\\mathrm{BH}$ は $y=\\dfrac32x$。$x=2$ より $\\mathrm{H}(2,3)$。<br>$\\mathrm{OH}$ を $1:2$ に内分する点は $\\left(\\dfrac{2\\cdot4+1\\cdot2}3,\\dfrac{2\\cdot\\frac12+1\\cdot3}3\\right)=\\left(\\dfrac{10}3,\\dfrac43\\right)$ となり、$\\mathrm{G}$ と一致する。' }
  ]
});
})();
