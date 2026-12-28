(() => {
const { C, num, prog } = MA, M = MA.math['m2-trig-compose'], { U } = M, PI = Math.PI;
const CA = C.sub, CB = C.min, CR = C.max;
/** 角を π の分数で。きれいな角でなければ null */
const ang = (v, p = '\\pi') => { const n = Math.round(v / U); if (Math.abs(v - n * U) > 1e-7) return null; if (!n) return '0'; let q = 12, k = Math.abs(n); for (const d of [2, 2, 3]) if (q % d === 0 && k % d === 0) { q /= d; k /= d; } const s = (n < 0 ? '-' : ''), t = (k === 1 ? '' : k) + p; return s + (q === 1 ? t : `\\frac{${t}}{${q}}`); };
const rt = r => { const { k, m } = M.root(r); if (m === 1) return num(k / 2); const e = k % 2 ? k : k / 2, t = `${e === 1 ? '' : e}\\sqrt{${m}}`; return k % 2 ? `\\frac{${t}}{2}` : t; };
const vt = v => (v < 0 ? '-' : '') + rt(Math.abs(v));
const co = v => Math.abs(v) === 1 ? (v < 0 ? '-' : '') : vt(v);
const rhs = z => { if (z.al === null) return '0'; const e = ang(z.al), c = co(z.r); return e === '0' ? `${c}\\sin\\theta` : `${c}\\sin\\left(\\theta${e ? (z.al > 0 ? '+' + e : e) : '+\\alpha'}\\right)`; };
/** 最大・最小をとる θ。きれいな角でなければ α で表す */
const where = (m, al) => m.at === null ? '$\\theta$ によらない' : '$\\theta=' + m.at.map(v => ang(v) ?? ang(v + al) + (al < 0 ? '+|\\alpha|' : '-\\alpha')).join(',\\ ') + '$';

const RING = 20; // つまみの点線の輪（px）
/* 文字の置き場所を決める道具。線・輪・ほかの文字を点の列で覚え、候補 [x, y, 費用] のうち空いていていちばん近い所に置く。なければ置かない */
const placer = g => {
  const pts = [], o = {
    seg: (p, q, r = 2) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5) || 1; for (let i = 0; i <= n; i++) pts.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, r]); return o; },
    arc: (c, R, a, b, r = 2) => { const n = Math.ceil(R * Math.abs(b - a) / 5) || 1; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([c[0] + R * Math.cos(t), c[1] - R * Math.sin(t), r]); } return o; },
    disc: (c, r) => { pts.push([c[0], c[1], r]); return o; },
    put: (t, w, cands, op, m = 2) => {
      const W = w * g.fs, H = g.fs * .84, clear = c => { for (const q of pts) { const r = q[2] + m, x = Math.abs(q[0] - c[0]) - W / 2; if (x >= r) continue; const y = Math.abs(q[1] - c[1]) - H / 2; if (y < r && (x > 0 ? x * x : 0) + (y > 0 ? y * y : 0) < r * r) return false; } return true; }, free = c => c[0] - W / 2 > 2 && c[0] + W / 2 < g.w - 2 && c[1] - H / 2 > 1 && c[1] + H / 2 < g.h - 1 && clear(c);
      const c = [...cands].sort((a, b) => a[2] - b[2]).find(free); if (c) { g.text(g.ux(c[0]), g.uy(c[1]), t, { fixed: true, anchor: 'm', ...op }); for (let x = -1; x <= 1; x += .5) o.disc([c[0] + x * Math.max(0, W / 2 - g.fs * .3), c[1]], g.fs * .42); } return o; }
  };
  return o;
};
/** 点 c のまわり、向き a0 から近い順に、距離 d の候補 */
const around = (c, a0, d, lim = 100) => Array.from({ length: 41 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 5).filter(e => Math.abs(e) <= lim).flatMap(e => [0, 6, 12].map(k => [c[0] + (d + k) * Math.cos(a0 + e * PI / 180), c[1] - (d + k) * Math.sin(a0 + e * PI / 180), Math.abs(e) + k * 2]));
/* 配置：左に点 P・Q の円、右にグラフ。1つの座標にのせ、高さをそろえる。円の大きさは r と一緒に変わって見えるが、小さい r は少し大きめにかく */
const place = (s, w, h) => {
  const [a, b] = M.ab(s), r = Math.hypot(a, b) || 1, big = Math.min(h / 2 - 34, w * .25 - 16), R = Math.max(.42 * big, big * Math.sqrt(r / 4.25)), u = R / r, cx = w * .25 - 4, gx = w * .53, k = (w - gx - 26) / (2 * PI) / u;
  const x0 = (gx - cx) / u, amp = Math.max(Math.abs(a), Math.abs(b), .5), two = 2 * Math.PI * k;
  // 段階ごとの見せ方：0 は2つの波、1〜5 は円を大きく、6 は円とグラフを並べる
  const V = [{ c: x0 + two / 2, u: Math.min((h / 2 - 34) / amp, (w - 60) / two) }, { c: 0, u: Math.min(h / 2 - 40, w / 2 - 60) / r }, { c: (w / 2 - cx) / u, u }], st = a || b ? s.st : 0, i = st <= 1 ? 0 : 1, q = st <= 1 ? prog(st, 1, 0, .6) : prog(st, 6, 0, .5), A = V[i], B = V[i + 1], z = A.u ** (1 - q) * B.u ** q, c = A.c + (B.c - A.c) * q;
  return { u: z, x0, k, view: { x: [c - w / 2 / z, c + w / 2 / z], y: [-h / 2 / z, h / 2 / z], equal: true, pad: [0, 0, 0, 0] } };
};
const YEL = '#fde68a';
/** グラフの側：足す前の2つの波と、和の波 */
function drawGraph(g, s, z, X, L) {
  const { a, b, r, th, A, B } = z, rng = s.mode === 'rng', { fs, u } = g, px = 1 / g.kx, first = s.st < 1, P6 = prog(s.st, 6, .45, 1), op = first ? 1 - prog(s.st, 1, 0, .5) : prog(s.st, 6, 0, .4), thin = { color: C.ink, w: 1.6, head: 8 }, top = g.uy(10), bot = g.uy(g.h - 8), gl = X(0) - 10 * px, gr = X(2 * PI) + 16 * px; if (op < .4) return;
  if (rng && !first) g.rect(X(0), bot, X(PI) - X(0), top - bot, { fill: C.band, fop: .35, color: 'none' });
  g.arrow([gl, 0], [gr, 0], thin).arrow([X(0), bot], [X(0), top], thin).text(gr, 0, 'θ', { fixed: true, dx: -fs * .1, dy: (b < 0 ? 1 : -1) * fs * .85 }).text(X(0), top, 'y', { fixed: true, dx: fs * .7, dy: fs * .35 }).text(X(0), 0, 'O', { fixed: true, dx: -fs * .62, dy: fs * .72 });
  for (const [t, n] of [[PI, 'π'], [2 * PI, '2π']]) g.seg([X(t), -4 * u * px], [X(t), 4 * u * px], { color: C.ink, w: 1.6 }), (first || op === 1) && g.text(X(t), 0, n, { fixed: true, dy: (z.f(t) < -1e-9 || (rng && !b && a > 0) ? -1 : 1) * fs * .9, size: .85, color: '#334155' });
  g.param(t => [X(t), a * Math.sin(t)], { from: 0, to: 2 * PI, color: CA, w: first ? 4 : 1.8, op: first ? 1 : .7 }).param(t => [X(t), b * Math.cos(t)], { from: 0, to: 2 * PI, color: CB, w: first ? 4 : 1.8, dash: true, op: first ? 1 : .7 });
  if (first) { if (s.st) return; if (a) g.text(X(PI / 2), a, 'a sinθ', { fixed: true, anchor: 'l', dx: fs * 1.2, dy: (a > 0 ? -1 : 1) * fs * .5, color: CA, bold: true }); if (b) g.text(X(PI), -b, 'b cosθ', { fixed: true, dy: (b > 0 ? 1 : -1) * fs * .95, color: CB, bold: true }); return; }
  if (P6 > 0) { const to = 2 * PI * P6; g.param(t => [X(t), z.f(t)], { from: 0, to, color: CR, w: 2.6, op: .4 }).param(t => [X(t), z.f(t)], { from: 0, to: Math.min(to, rng ? PI : P6 < 1 ? to : th || 1e-6), color: CR, w: 5 }); }
  if (!rng && P6 === 1) for (const j of [1, -1]) g.seg([X(0), j * r], [gr, j * r], { color: CR, w: 1.6, dash: true }).text(gr, j * r, j > 0 ? 'r' : '-r', { fixed: true, anchor: 'r', dx: -4, dy: -j * fs * .6, color: CR, bold: true });
  // θ の所に、2つの高さを積む
  const d = 3 * px * u; if (Math.abs(A) > 1e-9) g.arrow([X(th) - d, 0], [X(th) - d, A], { color: CA, w: 5, head: 3 }); if (Math.abs(B) > 1e-9) g.arrow([X(th) + d, A], [X(th) + d, A + B], { color: CB, w: 5, head: 3 });
  if (rng && P6 === 1 && Math.abs(z.max.v - z.min.v) > 1e-9) for (const [m, t, j] of [[z.max, '最大', 1], [z.min, '最小', -1]]) for (const v of m.at) { g.pt(X(v), m.v, { color: C.main, r: 8, open: j < 0 }).text(X(v), m.v, t, { fixed: true, anchor: v < .8 ? 'l' : 'm', dx: v < .8 ? 8 : 0, dy: -j * fs * 1.15, color: C.main, bold: true }); g.pt(r * Math.cos(v + z.al), m.v, { color: C.main, r: 7, open: j < 0 }); }
  g.pt(X(th), 0, { color: C.gold, r: 6 }).pt(X(th), A + B, { color: CR, r: 7 });
}
function draw(g, s) {
  const { x0, k } = place(s, g.w, g.h), z = M.solve(s), { a, b, r, al, th } = z, st = s.st, P_ = (i, p, q) => prog(st, i, p, q), rng = s.mode === 'rng', { fs, u } = g, X = t => x0 + k * t, q = p => [g.X(p[0]), g.Y(p[1])], O = [0, 0], c0 = q(O), thin = { color: C.ink, w: 1.6, head: 8 }, L = placer(g);
  if (al === null) { const W = { ...s, st: 0 }; drawGraph(g, W, z, X); g.seg([X(0), 0], [X(2 * PI), 0], { color: CR, w: 5 }).text(X(PI), 0, 'いつも 0', { fixed: true, dy: -fs * 2, color: CR, bold: true }); return; }
  drawGraph(g, s, z, X); if (st < .5) return;
  // 円の側。もとの三角形 OHP（うすく）と、θ だけ回した三角形 OH′Q（濃く）
  const last = st > 5, wide = P_(6, 0, .4), xl = Math.max(g.x0, -r * 1.35), xr = Math.min(X(0) - 30 / g.kx, r * 1.35), top = Math.min(g.uy(10), r * 1.3), bot = -top, tr = th * P_(2, .1, 1), n = s.n > 0 && st > 1, t3 = st > 2 && st <= 5;
  g.arrow([xl, 0], [xr, 0], thin).arrow([0, bot], [0, top], thin).text(xr, 0, 'x', { fixed: true, dx: -fs * .3, dy: fs * .8 }).text(0, top, 'y', { fixed: true, dx: -fs * .7, dy: fs * .35 }).text(0, 0, 'O', { fixed: true, dx: -fs * .62, dy: fs * .72 });
  const P = [a, b], F = [a, 0], F2 = M.turn(F, tr), Q = M.turn(P, tr), cP = q(P), cQ = q(Q), R = r * g.kx, q1 = Math.min(26 * u, R * .26), q2 = Math.min(q1 + fs * 1.65, R * .8), sgn = Math.sign(a * b), faint = n || st > 2, e9 = 1e-9, old = st > 2 && !last; // old：もとの三角形は跡だけにする
  g.circle(O, r, { color: '#94a3b8', w: 1.8 }); if (rng && wide > 0) g.arc(O, r, al, al + PI * wide, { color: C.gold, w: 6 });
  if (old) g.poly([O, F, P], { color: '#94a3b8', w: 1.8, dash: true }); else g.poly([O, F, P], { fill: C.main, fop: .1, color: 'none' }).seg(O, F, { color: CA, w: faint ? 3 : 6, op: faint ? .6 : 1 }).seg(F, P, { color: CB, w: faint ? 3 : 6, op: faint ? .6 : 1 }).seg(O, P, { color: CR, w: faint ? 2.4 : 4.5, op: faint ? .6 : 1 }); if (a && b && !faint) g.angle(F, O, P, { right: true, color: C.gray, r: 17 });
  if (Math.abs(al) > e9 && !old) g.arc(O, q1 / g.kx, 0, al, { color: C.accent, w: 3 });
  if (faint) {
    // 高さを調べる直角三角形：3 は a の辺、4 は b の辺、5 は斜辺
    const y3 = t3 ? P_(3, 0, .5) * (1 - P_(4, 0, .4)) : 0, y4 = t3 ? P_(4, .2, .6) * (1 - P_(5, 0, .4)) : 0, y5 = t3 ? P_(5, .2, .6) : 0, V = [F2[0], Q[1]], fill = (p, o) => { if (o > .02) g.poly(p, { fill: YEL, fop: .8 * o, color: 'none' }); };
    fill([O, [F2[0], 0], F2], y3); fill([F2, V, Q], y4); fill([O, [Q[0], 0], Q], y5);
    if (last) { if (a) g.seg([X(th), F2[1]], F2, { color: CA, w: 1.8, dash: true, op: wide }); g.seg(Q, [X(th), Q[1]], { color: CR, w: 1.8, dash: true, op: wide }); }
    g.poly([O, F2, Q], { fill: CR, fop: .08, color: 'none' }).seg(O, F2, { color: CA, w: 6 }).seg(F2, Q, { color: CB, w: 6 }).seg(O, Q, { color: CR, w: 4.5 }); if (a && b) g.angle(F2, O, Q, { right: true, color: C.gray, r: 15 });
    if (a < 0 && tr) g.seg(O, M.turn([r, 0], tr), { color: C.gray, w: 1.6, dash: true });
    if (tr) g.arc(O, q2 / g.kx, 0, tr, { color: C.gold, w: 3 }); if (Math.abs(al) > e9 && !(st >= 3 && st <= 4)) g.arc(O, q1 / g.kx, tr, tr + al, { color: C.accent, w: 3 });
    // 高さそのもの：H′ の所に a sinθ、その上に b cosθ を積む。合計が Q の高さ
    const h3 = P_(3, .3, 1), h4 = P_(4, .3, 1), h5 = P_(5, .1, .8), up = { w: 6, head: 2.6 };
    if (st > 2 && !(last && wide === 1)) {
      if (h3 > 0 && Math.abs(F2[1]) > .02 * r) g.arrow([F2[0], 0], [F2[0], F2[1] * h3], { color: CA, ...up }); if (h4 > 0 && Math.abs(Q[1] - F2[1]) > .02 * r) g.arrow(F2, [F2[0], F2[1] + (Q[1] - F2[1]) * h4], { color: CB, ...up });
      if (h4 > 0) { const l = Math.min(b ? Math.abs(b) * .42 : 0, fs * 2.2 / g.kx), t0 = b > 0 ? PI / 2 : -PI / 2; if (l * g.kx > 8) g.arc(F2, l, t0, t0 + th, { color: C.gold, w: 2.6 }); }
      if (h5 > 0) { g.seg(V, [V[0] + (Q[0] - V[0]) * h5, Q[1]], { color: C.gray, w: 2, dash: true }); if (Math.abs(Q[1]) > .02 * r) g.arrow([Q[0], 0], [Q[0], Q[1] * h5], { color: CR, ...up }); }
    }
  }
  if (faint) g.pt(...Q, { color: CR, r: old ? 9 : 7 }); g.pt(a, b, old ? { color: '#94a3b8', r: 5, open: true } : { color: C.main, r: 9 });
  // 文字：P, Q は円の外側、α, θ は弧のすぐ外、r は OP の、三角形と反対の側。線や輪をよけ、入らなければ出さない
  L.disc([g.X(xr) - fs * .3, c0[1] + fs * .8], fs * .35).seg([g.X(xl), c0[1]], [g.X(xr), c0[1]]).seg([c0[0], g.Y(top)], [c0[0], g.Y(bot)]).arc(c0, R, 0, 2 * PI, rng && last ? 4 : 2).disc([c0[0] - fs * .62, c0[1] + fs * .72], fs * .4); if (!old) L.disc(cP, RING).seg(c0, cP).seg(c0, q(F), 4).seg(q(F), cP, 4);
  if (faint) { L.disc(cQ, st > 1 && !last ? RING : 9 * u).seg(c0, cQ).seg(c0, q(F2), 4).seg(q(F2), cQ, 4); if (last) { L.seg(cQ, [g.X(X(th)), cQ[1]]); if (a) L.seg(q(F2), [g.X(X(th)), q(F2)[1]]); } if (t3) { L.seg(q([F2[0], 0]), q(F2), 5); if (st > 3) L.seg(q(F2), q([F2[0], Q[1]]), 5); if (st > 4) L.seg(q([Q[0], 0]), cQ, 5).seg(q([F2[0], Q[1]]), cQ); } }
  if (!old) L.arc(c0, q1, 0, al); L.arc(c0, q1, faint ? tr : 0, faint ? tr + al : 0).arc(c0, q2, 0, faint ? tr : 0);
  if (st % 1 && st < 5) return;
  if (!old) L.put('P', .7, around(cP, al, RING + fs * .55), { color: C.main, bold: true }, 1); if (faint) L.put('Q', .72, around(cQ, al + tr, (last ? 9 * u : RING) + fs * .7), { color: CR, bold: true }, 1);
  if (t3) { // 高さの式。積んだ2つは Q と反対の側、Q の高さはその逆の側
    const sd = F2[0] >= Q[0] ? 1 : -1, tall = (x, y0, y1, t, wd, d, col, foot) => { const l = Math.abs(y1 - y0) * g.ky, m = g.Y((y0 + y1) / 2); if (l > fs * .5) L.put(t, wd, [0, .22, -.22, .4, -.4].flatMap((e, i) => [1, -1].flatMap((f, j) => [0, 8, 18, 30, 44, 60, 78].map(w => [g.X(x) + d * f * (wd * fs / 2 + 7 * u + w), m + e * l, i * 4 + j * 9 + w * .5]))).concat(foot ? [0, 8, 16, 26, 38].map(e => [g.X(x) + (x < 0 ? -1 : 1) * e, c0[1] + (y1 > 0 ? 1 : -1) * fs * .85, 3 + e * .1]) : []), { color: col, bold: true }, 0); };
    if (st >= 3) tall(F2[0], 0, F2[1], 'a sinθ', 2.7, sd, CA); if (st >= 4) tall(F2[0], F2[1], Q[1], 'b cosθ', 2.9, sd, CB); if (st === 5) tall(Q[0], 0, Q[1], 'r sin(θ+α)', 4.5, -sd, CR, true); }
  if (!last && !old && a && b) L.put('H', .75, [[g.X(a), c0[1] + (b > 0 ? 1 : -1) * fs * .72, 0], [g.X(a) + (a > 0 ? 1 : -1) * fs * .8, c0[1] + (b > 0 ? 1 : -1) * fs * .72, 1]], { color: C.ink }, 0);
  if (!last && a && b && faint && tr) L.put('H′', .95, around(q(F2), tr + (a < 0 ? PI : 0), fs * .85, 100), { color: C.ink }, 0);
  if (Math.abs(al) > e9) { if (!old) L.put('α', .6, around(c0, al / 2, q1 + fs * .55, 60), { color: C.accent, bold: true }, 0); if (st === 5) L.put('α', .6, around(c0, tr + al / 2, q1 + fs * .55, 60), { color: C.accent, bold: true }, 0); }
  if (faint && tr) { L.put('θ', .5, around(c0, tr / 2, q2 + fs * .65, 90), { color: C.gold, bold: true }, 1); if (st === 4 && b) L.put('θ', .5, around(q(F2), (b > 0 ? PI / 2 : -PI / 2) + tr / 2, Math.min(Math.abs(b) * .42 * g.kx, fs * 2.2) + fs * .6, 60), { color: C.gold, bold: true }, 0); }
  const ed = (p0, p1, t, col, wd, away) => { const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; if (l < fs * 1.5) return; let nn = [-(p1[1] - p0[1]) / l, (p1[0] - p0[0]) / l]; if (nn[0] * (away[0] - m[0]) + nn[1] * (away[1] - m[1]) > 0) nn = [-nn[0], -nn[1]]; L.put(t, wd, [.5, .62, .38, .72].flatMap((f, i) => [0, 4, 9, 15].flatMap(e => [1, -1].map(j => [p0[0] + (p1[0] - p0[0]) * f + j * nn[0] * (fs * .5 + 4 * u + e), p0[1] + (p1[1] - p0[1]) * f + j * nn[1] * (fs * .5 + 4 * u + e), i * 5 + e + (j < 0 ? 12 : 0)]))), { color: col, bold: true }, 0); };
  if (!faint || last) { ed(c0, cP, 'r', CR, .4, sgn ? q(F) : [c0[0], c0[1] + 99]); if (a) ed(c0, q(F), 'a', CA, .5, sgn ? cP : [c0[0], c0[1] - 99]); if (b) ed(q(F), cP, 'b', CB, .5, sgn ? c0 : [c0[0] - 99, c0[1]]); }
  else { ed(c0, cQ, 'r', CR, .4, sgn ? q(F2) : [c0[0], c0[1] + 99]); if (a) ed(c0, q(F2), 'a', CA, .5, sgn ? cQ : [c0[0], c0[1] - 99]); if (b) ed(q(F2), cQ, 'b', CB, .5, sgn ? c0 : [c0[0] - 99, c0[1]]); }
}
/* 段階の説明 */
function stepsOf(s) {
  const z = M.solve(s); if (z.al === null) return Array(7).fill('$a=b=0$ なので、$y$ はいつも $0$。$a,\\ b$ を動かす。');
  return ['2つの波 $a\\sin\\theta$（実線）と $b\\cos\\theta$（破線）を足したい。高さの和を、1つの点の高さとして表せないか。', '点 $\\mathrm{P}(a,\\ b)$ をとり、$\\mathrm{OP}$ の長さを $r$、$x$ 軸の正の向きからの角を $\\alpha$ とする。$r=\\sqrt{a^2+b^2}$',
    z.a && z.b ? "直角三角形 $\\mathrm{OHP}$ を、$\\mathrm{O}$ のまわりに $\\theta$ だけ回す。$\\mathrm{H}$ は $\\mathrm{H'}$ へ、$\\mathrm{P}$ は $\\mathrm{Q}$ へ移る。" : '$\\mathrm{OP}$ を、$\\mathrm{O}$ のまわりに $\\theta$ だけ回す。$\\mathrm{P}$ は $\\mathrm{Q}$ へ移る。',
    z.a ? "$\\mathrm{H'}$ は、点 $(a,\\ 0)$ を $\\theta$ だけ回した点。だから高さ（$y$ 座標）は $a\\sin\\theta$" : '$a=0$ なので、$a\\sin\\theta$ の分の高さは $0$', z.b ? "$\\mathrm{HP}$ は縦の線分だった。$\\theta$ 回すと縦から $\\theta$ かたむくので、縦方向の分は $b\\cos\\theta$" : '$b=0$ なので、$b\\cos\\theta$ の分の高さは $0$',
    '積むと $\\mathrm{Q}$ の高さになる。$\\mathrm{OQ}=r$、角は $\\theta+\\alpha$ なので $a\\sin\\theta+b\\cos\\theta=r\\sin(\\theta+\\alpha)$',
    s.mode === 'rng' ? '$\\theta+\\alpha$ は $\\alpha$ から $\\alpha+\\pi$ まで。$\\mathrm{Q}$ が通るのは金色の弧だけなので、その中のいちばん高い点と低い点が答え。' : '$\\theta$ が1周すると $\\mathrm{Q}$ も円を1周する。高さは $-r$ から $r$ まで変わるので、最大値は $r$、最小値は $-r$'];
}
const snap = v => MA.clamp(Math.round(v * 2) / 2, -3, 3), free = s => s.form === 'free';
MA.define({
  id: 'm2-trig-compose', subject: '2', unit: '三角関数',
  title: '三角関数の合成',
  lead: '$\\sin$ の波と $\\cos$ の波を足すと、どんな波になるだろう。点 $\\mathrm{P}(a,\\ b)$ を動かして確かめよう。',
  problem: s => `$a,\\ b$ は定数とする。$${s.mode === 'rng' ? '{0\\leqq\\theta\\leqq\\pi}' : '{0\\leqq\\theta<2\\pi}'}$ のとき、$y=a\\sin\\theta+b\\cos\\theta$ を $r\\sin(\\theta+\\alpha)$ の形に直し、最大値と最小値を求めよ。`,
  vary: '$a,\\ b$（点 $\\mathrm{P}$ の座標）と $\\theta$（$\\mathrm{P}$ を $\\mathrm{Q}$ まで回す角）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '$\\theta$ の範囲', init: 'all', options: [['all', '$0\\leqq\\theta<2\\pi$'], ['rng', '$0\\leqq\\theta\\leqq\\pi$']] },
    { key: 'form', type: 'choice', label: '$a,\\,b$', init: 'free', options: [['free', '自由'], ['p', '$\\sqrt3,\\,1$'], ['u', '$-1,\\,\\sqrt3$']] },
    { key: 'a', label: '$a$', name: 'a', min: -3, max: 3, step: .5, init: 2, marks: [-3, 0, 3], when: free },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 1.5, marks: [-3, 0, 3], when: free },
    { key: 'n', label: '$\\theta$', name: 'θ', min: 0, max: 24, step: 1, init: 2, marks: [[0, '0'], [6, 'π/2'], [12, 'π'], [18, '3π/2'], [24, '2π']], show: v => ang(v * U), when: s => s.st > 1 },
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: stepsOf }
  ],
  normalize: s => s.mode === 'rng' && s.n > 12 ? { n: 12 } : {},
  plots: [{ ratio: .8, view: (s, w, h) => place(s, w, h).view, draw,
    handles: (s, g) => { const z = M.solve(s), { a, b } = z, { x0, k } = place(s, g.w, g.h), P = { x: a, y: b, name: '点Pを動かす', move: (x, y) => ({ form: 'free', a: snap(x), b: snap(y) }) }; if (s.st < 1 || s.st % 1 || z.al === null) return [];
      if (s.st === 6) return [P, { x: x0 + k * s.n * U, y: 0, name: 'θを動かす', move: x => ({ n: MA.clamp(Math.round((x - x0) / k / U), 0, 24) }) }]; const Q = M.turn([a, b], z.th);
      return s.st > 1 && s.n % 24 ? [...(s.st > 2 ? [] : [P]), { x: Q[0], y: Q[1], name: '点Qを回す', move: (x, y) => { const n = Math.round((Math.atan2(y, x) - z.al) / U); return { n: ((n % 24) + 24) % 24 || (s.n > 12 ? 24 : 0) }; } }] : s.st > 2 ? [] : [P]; } }],
  table: s => { if (s.mode === 'rng' || s.st < 5) return null; const z = M.solve(s), e = z.al === null ? null : ang(z.al), v = t => { const x = num(t, 3); return `${Math.abs(+x - t) < 1e-9 ? '' : '約 '}$${x}$`; };
    return { title: z.al === null ? '$r=0$（$\\alpha$ は決まらない）' : `$r=\\sqrt{a^2+b^2}=${rt(z.r)},\\quad\\alpha${e ? `=${e}` : `\\fallingdotseq${num(z.al / PI, 3)}\\pi`}$`, rows: [['いまの $\\theta$ で', { calc: 'sum', label: '$a\\sin\\theta+b\\cos\\theta$', value: v(z.A + z.B) }], ['', { calc: 'one', label: '$r\\sin(\\theta+\\alpha)$', value: v(z.al === null ? 0 : z.r * Math.sin(z.th + z.al)) }]] }; },
  readout: s => { const z = M.solve(s), n = s.st < 1 && z.al !== null ? 0 : s.st < 5 ? 1 : s.st < 6 ? 2 : 4; if (n === 1 && z.al !== null) return [['$r$', `$\\sqrt{a^2+b^2}=${rt(z.r)}$`, CR]]; return [['合成', `$y=${rhs(z)}$`, CR], ['最大値', `$${vt(z.max.v)}$（${where(z.max, z.al)}）`, C.main], ['最小値', `$${vt(z.min.v)}$（${where(z.min, z.al)}）`, C.main]].slice(0, z.al === null ? 3 : n && n - 1); },
  cases: s => {
    if (s.mode !== 'rng' || s.st < 6) return { groups: [] };
    const k = M.kind(...M.ab(s)), h = [['$a>0$', '最大 $r$、最小 $-|b|$（端）'], ['$a=0,\\ b\\neq0$', '最大 $r$、最小 $-r$（両方とも端）'], ['$a<0$', '最大 $|b|$（端）、最小 $-r$'], ['$a=b=0$', 'いつも $0$']];
    return { groups: [{ title: '最大値と最小値', items: h.map(([when, then], i) => ({ when, then, on: i === k })).filter((c, i) => i < 3 || k === 3) }] };
  },
  points: [
    '点 $\\mathrm{P}(a,b)$ をとる。$\\mathrm{OP}$ の長さが $r=\\sqrt{a^2+b^2}$、向きの角が $\\alpha$。',
    '$a\\sin\\theta+b\\cos\\theta=r\\sin(\\theta+\\alpha)$',
    '$\\alpha$ は $\\mathrm{P}$ の<b>象限</b>を見て決める（$\\tan\\alpha=\\dfrac{b}{a}$ だけでは決まらない）。',
    '最大・最小は、<b>$\\theta+\\alpha$ の範囲</b>に直してから考える。'
  ],
  exercises: [
    { level: '基本', q: '次の式を $r\\sin(\\theta+\\alpha)$ の形に直せ。ただし $r>0,\\ -\\pi<\\alpha\\leqq\\pi$ とする。<br>(1) $3\\sin\\theta-\\sqrt3\\cos\\theta$　(2) $-\\sin\\theta+\\cos\\theta$', hint: '点 $(3,\\ -\\sqrt3)$ と点 $(-1,\\ 1)$ をかく。',
      a: '<p>(1) 点 $(3,\\ -\\sqrt3)$ は右下。$r=\\sqrt{9+3}=2\\sqrt3$、向きは $-\\dfrac{\\pi}{6}$。よって $2\\sqrt3\\sin\\left(\\theta-\\dfrac{\\pi}{6}\\right)$。</p><p>(2) 点 $(-1,\\ 1)$ は左上。$r=\\sqrt2$、向きは $\\dfrac{3\\pi}{4}$。よって $\\sqrt2\\sin\\left(\\theta+\\dfrac{3\\pi}{4}\\right)$。</p>', show: { form: 'free', a: -1, b: 1, n: 2, mode: 'all', st: 1 } },
    { level: '基本', q: '$0\\leqq\\theta<2\\pi$ のとき、$y=2\\sin\\theta-\\sqrt5\\cos\\theta+1$ の最大値と最小値を求めよ。', hint: '$\\alpha$ がきれいな角でなくても、最大値・最小値は求められる。',
      a: '<p>$r=\\sqrt{4+5}=3$ なので $y=3\\sin(\\theta+\\alpha)+1$（$\\alpha$ は点 $(2,\\ -\\sqrt5)$ の向きの角）。</p><p>$\\theta$ が1周すると $\\theta+\\alpha$ も1周するので、$\\sin(\\theta+\\alpha)$ は $-1$ から $1$ までのすべての値をとる。最大値 $4$、最小値 $-2$。</p>' },
    { level: '標準', q: '$0\\leqq\\theta\\leqq\\pi$ のとき、$y=-\\sqrt3\\sin\\theta+3\\cos\\theta$ の最大値と最小値、およびそのときの $\\theta$ を求めよ。', hint: '$\\theta+\\alpha$ の範囲を求め、その範囲に $\\dfrac{\\pi}{2}$ が入るかを確かめる。',
      a: '<p>点 $(-\\sqrt3,\\ 3)$ は左上で、$r=2\\sqrt3$、$\\alpha=\\dfrac{2\\pi}{3}$。よって $y=2\\sqrt3\\sin\\left(\\theta+\\dfrac{2\\pi}{3}\\right)$。</p><p>$\\dfrac{2\\pi}{3}\\leqq\\theta+\\dfrac{2\\pi}{3}\\leqq\\dfrac{5\\pi}{3}$ で、この範囲に $\\dfrac{\\pi}{2}$ は入らず、$\\dfrac{3\\pi}{2}$ は入る。</p><p>最大値は $3$（$\\theta=0$）、最小値は $-2\\sqrt3$（$\\theta=\\dfrac{5\\pi}{6}$）。</p><p>（図は、式を $\\sqrt3$ で割った $-\\sin\\theta+\\sqrt3\\cos\\theta$。高さは $\\sqrt3$ 分の1になるが、$\\theta$ の値は同じ。）</p>', show: { form: 'u', n: 0, mode: 'rng', st: 6 } },
    { level: '標準', q: '$0\\leqq\\theta<2\\pi$ のとき、次の方程式と不等式を解け。<br>(1) $\\sin\\theta-\\sqrt3\\cos\\theta=\\sqrt2$　(2) $\\sin\\theta-\\sqrt3\\cos\\theta\\leqq\\sqrt2$', hint: '合成すると $2\\sin\\left(\\theta-\\dfrac{\\pi}{3}\\right)$。$\\theta-\\dfrac{\\pi}{3}$ の範囲に注意する。',
      a: '<p>(1) $\\sin\\left(\\theta-\\dfrac{\\pi}{3}\\right)=\\dfrac{1}{\\sqrt2}$。</p><p>$-\\dfrac{\\pi}{3}\\leqq\\theta-\\dfrac{\\pi}{3}<\\dfrac{5\\pi}{3}$ なので、$\\theta-\\dfrac{\\pi}{3}=\\dfrac{\\pi}{4},\\ \\dfrac{3\\pi}{4}$。よって $\\theta=\\dfrac{7\\pi}{12},\\ \\dfrac{13\\pi}{12}$。</p><p>(2) (1)の2つの角の間では左辺が $\\sqrt2$ より大きい。よって $0\\leqq\\theta\\leqq\\dfrac{7\\pi}{12},\\ \\dfrac{13\\pi}{12}\\leqq\\theta<2\\pi$。</p>' },
    { level: '発展', q: '$k$ は定数とする。$y=k\\sin\\theta+2\\cos\\theta\\ (0\\leqq\\theta\\leqq\\pi)$ の最大値を $k$ で表せ。また、最大値が $3$ となる $k$ の値を求めよ。', hint: '点 $(k,\\ 2)$ から左回りに半周する点が、円のいちばん上を通るかどうか。',
      a: '<p>点 $(k,\\ 2)$ の向きの角を $\\alpha$ とすると $0<\\alpha<\\pi$ で、$\\theta+\\alpha$ は $\\alpha$ から $\\alpha+\\pi$ まで動く。</p><p>$k\\geqq0$ のとき：$0<\\alpha\\leqq\\dfrac{\\pi}{2}$ なので $\\dfrac{\\pi}{2}$ を通り、最大値は $\\sqrt{k^2+4}$。</p><p>$k<0$ のとき：$\\dfrac{\\pi}{2}<\\alpha<\\pi$ なので $\\dfrac{\\pi}{2}$ を通らない。$\\theta=0$ で最大になり、最大値は $2$。</p><p>最大値が $3$ になるのは $k\\geqq0$ のときだけで、$\\sqrt{k^2+4}=3$ から $k=\\sqrt5$。</p>', show: { form: 'free', a: -2, b: 2, n: 0, mode: 'rng', st: 6 } }
  ]
});
})();
