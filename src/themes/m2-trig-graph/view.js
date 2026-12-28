(() => {
const { C, num, prog } = MA, M = MA.math['m2-trig-graph'], { U } = M, PI = Math.PI;
const COL = { sin: C.max, cos: C.min, tan: C.sub }, LO = -6, HI = 30;
/** r×(π/12) を π の分数で。p は π の書き方 */
const ang = (r, p = '\\pi') => { if (Math.abs(r) < 1e-9) return '0'; const s = r < 0 ? '-' : '', x = Math.abs(r) / 12; for (let q = 1; q < 100; q++) { const k = Math.round(x * q); if (Math.abs(x * q - k) < 1e-9) return s + (q === 1 ? (k === 1 ? '' : k) + p : `\\frac{${k === 1 ? '' : k}${p}}{${q}}`); } return num(x, 3) + p; };
const val = v => v ? `$${v.tex}$${v.plain ? '' : `（約 $${num(v.v, 2)}$）`}` : 'なし（$\\mathrm{OP}$ が直線 $x=1$ と平行）';
const basic = s => s.view === 'basic', W = s => M.wave(s.fn, s.a, s.b, s.c);

/* 「基本」の配置：左に単位円、右にグラフ。1つの座標にのせ、高さをそろえる */
const place = (s, w, h) => {
  const H = s.fn === 'tan' ? 2.25 : 1.32, L = 2.62, pw = w - 28, u = Math.min((h - 24) / 2 / H, pw * (w < 520 ? .45 : .5) / L), wide = pw / u, k = (wide - L - .1) / (3 * PI + .9);
  return { ox: 1.24, x0: L + .1 + (PI / 2 + .25) * k, k, wide, H: (h - 24) / 2 / u };
};
const boxOf = (s, w, h) => { const q = place(s, w, h); return { x: [0, q.wide], y: [-q.H, q.H], equal: true }; };
const RING = 20; // つまみの点線の輪（px）
/* 文字の置き場所を決める道具。線・輪・ほかの文字を点の列で覚え、候補 [x, y, 費用] のうち空いていていちばん近い所に置く。なければ置かない */
const placer = g => {
  const pts = [], o = {
    seg: (p, q, r = 2) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5) || 1; for (let i = 0; i <= n; i++) pts.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, r]); return o; },
    arc: (c, R, a, b, r = 2) => { const n = Math.ceil(R * Math.abs(b - a) / 5) || 1; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([c[0] + R * Math.cos(t), c[1] - R * Math.sin(t), r]); } return o; },
    disc: (c, r) => { pts.push([c[0], c[1], r]); return o; },
    put: (t, w, cands, op, m = 2) => {
      const W = w * g.fs, H = g.fs * .84, clear = c => { for (const q of pts) { const r = q[2] + m, x = Math.abs(q[0] - c[0]) - W / 2; if (x >= r) continue; const y = Math.abs(q[1] - c[1]) - H / 2; if (y < r && (x > 0 ? x * x : 0) + (y > 0 ? y * y : 0) < r * r) return false; } return true; }, free = c => c[0] - W / 2 > 2 && c[0] + W / 2 < g.w - 2 && c[1] - H / 2 > 1 && c[1] + H / 2 < g.h - 1 && clear(c);
      const c = [...cands].sort((a, b) => a[2] - b[2]).find(free); if (c) { g.text(g.ux(c[0]), g.uy(c[1]), t, { fixed: true, anchor: 'm', ...op }); o.disc(c, g.fs * .5); } return o; }
  };
  return o;
};
/** 点 c のまわり、向き a0 から近い順に、距離 d の候補 */
const around = (c, a0, d, lim = 100) => Array.from({ length: 41 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 5).filter(e => Math.abs(e) <= lim).flatMap(e => [0, 6, 12].map(k => [c[0] + (d + k) * Math.cos(a0 + e * PI / 180), c[1] - (d + k) * Math.sin(a0 + e * PI / 180), Math.abs(e) + k * 2]));
/** 段階の番号。値の場所 at、（cos だけ）90°回す rot、（tan だけ）x=1 までのばす ext、グラフへ移す mv、1周 go、まとめ end */
const PH = { sin: { mv: 2, go: 3, end: 4 }, cos: { rot: 2, mv: 3, go: 4, end: 5 }, tan: { ext: 2, mv: 3, go: 4, end: 5 } };
function drawBasic(g, s) {
  const { ox, x0, k } = place(s, g.w, g.h), H = PH[s.fn], P_ = (i, a, b) => prog(s.st, i, a, b), w1 = M.sweep(s.st - H.go + 1, s.n), n = w1.n, still = n === s.n, th = n * U, col = COL[s.fn], sn = still ? M.sin(n).v : Math.sin(th), cs = still ? M.cos(n).v : Math.cos(th);
  const tn = still ? M.tan(n) : Math.abs(cs) > .02 ? { v: sn / cs } : null, v = still ? M.value(s.fn, n) : s.fn === 'tan' ? tn : { v: s.fn === 'sin' ? sn : cs };
  const at = P_(1), rot = H.rot ? P_(H.rot) : 1, ext = H.ext ? P_(H.ext) : 1, mv = P_(H.mv, .1, 1), end = P_(H.end), on = mv === 1, drawn = s.st > H.go - 1;
  const X = t => x0 + k * t, P = [ox + cs, sn], O = [ox, 0], gx = X(th), top = Math.min(g.y1, s.fn === 'tan' ? 9 : 1.32), thin = { color: C.ink, w: 1.6, head: 8 }, faint = '#cbd5e1', px = 1 / g.kx;
  const left = X(-PI / 2 - .2), right = X(5 * PI / 2 + .6);
  // 高さの目安
  if (s.fn !== 'tan') for (const y of [1, -1]) g.seg([ox, y], [right, y], { color: faint, w: 1.4 }); else for (const y of [-1, 1]) g.seg([left, y], [right, y], { color: '#e2e8f0', w: 1.2 });
  // 座標軸
  g.arrow([ox - 1.22, 0], [ox + 1.27, 0], thin).arrow([ox, -Math.min(top, 1.3)], [ox, Math.min(top, 1.3)], thin).arrow([left, 0], [right, 0], thin).arrow([X(0), -top], [X(0), top], thin);
  g.text(ox + 1.27, 0, 'x', { fixed: true, dx: -g.fs * .1, dy: -g.fs * .75 }).text(ox, Math.min(top, 1.3), 'y', { fixed: true, dx: -g.fs * .95, dy: g.fs * .3 }).text(X(0), top, 'y', { fixed: true, dx: g.fs * .7, dy: g.fs * .3 });
  g.text(X(0), 1, '1', { fixed: true, anchor: 'r', dx: -5, dy: -g.fs * .55, size: .85, color: '#334155' });
  // 値の文字の場所：いつも点の右。右はしでは点の上
  const fs = g.fs, vx = g.X(gx), vy = v ? g.Y(v.v) : 0, Y0 = g.Y(0), wide = fs * 2.15, over = vx + 14 * g.u + wide > g.w - 2, shown = v && Math.abs(v.v) <= g.y1;
  const VL = shown && on && { r: over ? g.w - 3 : vx + 14 * g.u + wide, y: over ? Math.min(vy - fs * 1.05, Y0 - fs * 1.7) : v.v < -1e-9 ? Math.max(vy, Y0 + fs * .85) : Math.min(vy, Y0 - fs * .85) };
  const clash = (x, y, w, h) => VL && x + w / 2 > VL.r - wide - 2 && x - w / 2 < VL.r + 2 && Math.abs(y - VL.y) < (h + fs * .8) / 2;
  if (!clash(g.X(X(0)) - fs * .8, g.Y(-1) + fs * .6, fs * 1.2, fs)) g.text(X(0), -1, '-1', { fixed: true, anchor: s.fn === 'tan' ? 'l' : 'r', dx: s.fn === 'tan' ? 5 : -5, dy: g.fs * .6, size: .85, color: '#334155' });
  g.text(right, 0, 'θ', { fixed: true, dx: -fs * .1, dy: fs * (clash(g.X(right), Y0 + fs * .85, fs * .7, fs) ? -.85 : .85) });
  // θ の目盛り。曲線と棒のない側に文字を置く。値の文字と重なるときは省く
  const cv = ['sin', 'cos'].filter(q => q === s.fn);
  for (let m = -1; m <= 5; m++) {
    const x = X(m * PI / 2), y = s.fn === 'tan' ? 0 : M.value(s.fn, 6 * m).v, up = y < -.5; let d = s.fn === 'tan' || !m ? 1 : 0;
    if (m) for (const q of cv) if (Math.abs(M.value(q, 6 * m).v) < .5) d = Math.sign(M.value(q, 6 * m + 1).v) * (up ? -1 : 1);
    if (m) g.seg([x, -4 * g.u * px], [x, 4 * g.u * px], { color: C.ink, w: 1.6 });
    if (g.w < 520 && !m && cv.includes('cos')) continue; // せまい画面で文字が重なる所は省く
    if (m < 0 || m > 4) continue; // 目盛りの文字は1周分だけ
    const tw = fs * (m === 0 ? .8 : m === 3 ? 1.1 : m === 4 ? 1 : .7); if (clash(g.X(x) + d * (4 + tw / 2), Y0 + (up ? -1 : 1) * fs * (m % 2 ? 1.25 : .95), tw, fs * (m % 2 ? 1.7 : .8))) continue;
    g.text(x, 0, m ? ang(6 * m, 'π') : 'O', { fixed: true, anchor: d > 0 ? 'l' : d < 0 ? 'r' : 'm', dx: d * 4, dy: (up ? -1 : 1) * g.fs * (m % 2 ? 1.25 : .95), size: m ? .82 : .95, color: '#334155' });
  }
  if (s.fn === 'tan') for (let m = -1; m <= 5; m += 2) { const x = X(m * PI / 2), hit = 6 * m === n; if (drawn || hit && s.st > 1) g.seg([x, g.y0], [x, g.y1], { color: hit ? C.accent : C.gray, w: hit ? 3 : 1.6, dash: true }); }
  // 単位円と動径
  g.circle(O, 1, { color: C.main, w: 3 });
  if (s.fn === 'tan' && ext > 0) { const A = cs < 0 ? P : O; g.seg([ox + 1, g.y0], [ox + 1, g.y1], { color: C.gray, w: 2.2, op: ext }); if (tn) g.seg(A, [A[0] + (ox + 1 - A[0]) * ext, A[1] + (tn.v - A[1]) * ext], { color: C.gray, w: 2.4, dash: true }); else g.seg([ox, g.y0], [ox, g.y1], { color: C.accent, w: 1.8, dash: true }); }
  if (at > 0 && s.st < H.go && Math.abs(sn * cs) > 1e-9) { const F = [P[0], 0]; g.poly([O, F, P], { fill: '#fde68a', fop: .75 * at * (s.fn === 'cos' && rot > 0 ? .4 : 1), color: 'none' }).angle(F, O, P, { right: true, color: C.gray, r: 15, op: at }); }
  if (s.fn === 'tan' && ext > 0 && tn && s.st < H.go) g.poly([O, [ox + 1, 0], [ox + 1, tn.v]], { fill: '#fde68a', fop: .45 * ext, color: 'none' });
  if (s.fn === 'tan' && at > 0 && s.st < 2) g.seg(O, [P[0], 0], { color: C.min, w: 5, op: at }).seg([P[0], 0], P, { color: C.max, w: 5, op: at });
  // 弧の長さ θ と、グラフの横の長さ θ
  g.arc(O, 1, 0, th, { color: C.gold, w: 6 }).seg([X(0), 0], [gx, 0], { color: C.gold, w: 6 });
  if (n) g.param(t => { const r = .22 + .012 * Math.abs(t); return [ox + r * Math.cos(t), r * Math.sin(t)]; }, { from: 0, to: th, color: C.accent, w: 2.2 });
  g.seg(O, P, { color: C.ink, w: 3 });
  // グラフ：段階 go で P を1周させ、通った所をつなぐ。end で両側へのばす
  const curve = (q, o) => g.fn(x => M.F[q]((x - x0) / k), { from: X(LO * U), to: X(HI * U), n: 720, ...o }), to = w1.max * U;
  if (s.fn === 'cos' && end > 0) { const sh = end * PI / 2; g.fn(x => Math.sin((x - x0) / k + sh), { from: X(LO * U), to: X(HI * U), n: 720, color: C.max, w: 3, dash: true }); curve('sin', { color: C.max, w: 1.6, op: .4 }); if (end > .2) g.arrow([X(PI / 2), 1.1], [X(PI / 2 - sh), 1.1], { color: C.max, w: 3, head: 3.4 }); }
  if (drawn && w1.max > 0) { if (s.st >= H.go) curve(s.fn, { from: X(0), to: X(2 * PI), color: col, w: 3.6, op: .7 }); if (end > 0) { const o = { color: col, w: 3.6, op: .7 * (s.fn === 'cos' ? 1 : end) }; curve(s.fn, { to: X(0), ...o }); curve(s.fn, { from: X(2 * PI), ...o }); }
    if (s.st < H.go) { curve(s.fn, { from: X(0), to: X(to), color: col, w: 5 }); for (let i = 1; i * PI / 6 <= to + 1e-9; i++) { const y = M.F[s.fn](i * PI / 6); if (Math.abs(y) < g.y1) g.seg([X(i * PI / 6), 0], [X(i * PI / 6), y], { color: col, w: 2, op: .4 }); } } }
  // 値の長さ：もとの場所 → （cos は三角形ごと 90° 回す）→ グラフの θ の所へ、長さを変えずに移す
  const dash = { color: col, w: 2.2, dash: true }, bar = { color: col, w: 6 }, goX = a => a + (gx - a) * mv;
  if (s.fn === 'sin' && at > 0) { g.seg([P[0], sn * (1 - at)], P, bar); if (mv > 0) g.seg(P, [goX(P[0]), sn], dash).seg([goX(P[0]), 0], [goX(P[0]), sn], bar); }
  if (s.fn === 'sin' && s.st === H.end) { const t2 = n <= HI - 24 ? th + 2 * PI : n >= LO + 24 ? th - 2 * PI : null; if (t2 !== null) g.seg([gx, sn], [X(t2), sn], dash).seg([X(t2), 0], [X(t2), sn], { ...bar, op: .6 }).pt(X(t2), sn, { color: col, r: 7, open: true }); }
  if (s.fn === 'cos' && at > 0) {
    g.seg(P, [P[0], 0], { color: C.gray, w: 1.8, dash: true }).seg(O, [ox + cs * at, 0], bar);
    if (rot > 0) { const a = rot * PI / 2, R = (x, y) => [ox + x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], F = R(cs, 0), Q = R(cs, sn); if (Math.abs(sn * cs) > 1e-9) g.poly([O, F, Q], { fill: '#fde68a', fop: .75, color: 'none' }); g.seg(O, Q, { color: C.ink, w: 2.2 }).seg(F, Q, { color: C.gray, w: 1.8, dash: true }).seg(O, F, bar).pt(...Q, { r: 6, color: C.max }); if (rot < 1 && Math.abs(cs) > .1) g.arc(O, Math.abs(cs), cs > 0 ? 0 : PI, (cs > 0 ? 0 : PI) + a, dash); }
    if (mv > 0) g.seg([ox, cs], [goX(ox), cs], dash).seg([goX(ox), 0], [goX(ox), cs], bar);
  }
  if (s.fn === 'tan' && tn && ext === 1) { g.seg([ox + 1, 0], [ox + 1, tn.v], bar); if (mv > 0) g.seg([ox + 1, tn.v], [goX(ox + 1), tn.v], dash).seg([goX(ox + 1), 0], [goX(ox + 1), tn.v], bar); }
  if (s.fn === 'tan' && end > 0) { const t2 = th + PI <= HI * U ? th + PI : th - PI, a = th + PI * end; if (tn && s.st === H.end && Math.abs(tn.v) < g.y1) g.seg([X(t2), 0], [X(t2), tn.v], { ...bar, op: .6 }).seg([gx, tn.v], [X(t2), tn.v], dash).pt(X(t2), tn.v, { color: col, r: 7, open: true }); g.arc(O, 1, th, a, { color: C.accent, w: 3.4, dash: true }).seg(O, [ox + Math.cos(a), Math.sin(a)], { color: C.ink, w: 2.2 }).pt(ox + Math.cos(a), Math.sin(a), { r: 7, open: true, color: C.main }); }
  // 点と文字。P は円の外側、θ は小さい弧のすぐ外、値の文字は点の右
  const q = z => [g.X(z[0]), g.Y(z[1])], L = placer(g), c0 = q(O), cP = q(P), R1 = g.kx, one = q([ox + 1, 0]), cv0 = q([gx, v ? v.v : 0]);
  L.disc([g.X(ox + 1.27), Y0 - fs * .75], fs * .35).disc([c0[0] - fs * .95, g.Y(Math.min(top, 1.3)) + fs * .3], fs * .35).seg([0, Y0], [vx, Y0]).seg(q([ox, -1.3]), q([ox, 1.3])).arc(c0, R1, 0, 2 * PI, 3).seg(c0, cP).disc(cP, RING).disc([one[0] + 6 + fs * .25, one[1] + fs * .75], fs * .35);
  if (s.fn === 'sin' && at) { L.seg(q([P[0], 0]), cP, 4); if (mv) L.seg(cP, cv0); }
  if (s.fn === 'cos' && at) { L.seg(cP, q([P[0], 0])).seg(c0, q([P[0], 0]), 4); if (rot) { const Q = q([ox - sn, cs]); L.seg(c0, Q).disc(Q, 8 * g.u).seg(Q, q([ox, cs])); } if (mv) L.seg(q([ox, cs]), cv0); }
  if (s.fn === 'tan' && ext) {
    const t1 = q([ox + 1, tn ? MA.clamp(tn.v, -9, 9) : 0]), e = 5 + fs * .4, d = fs * .65; L.seg([one[0], 0], [one[0], g.h]);
    if (tn) { L.seg(cs < 0 ? cP : c0, t1).seg(t1, cv0); if (Math.abs(tn.v) <= g.y1) L.put('T', .7, [[t1[0] + e, t1[1] - d, 0], [t1[0] + e, t1[1] + d, 1], [t1[0] - e, t1[1] - d, 2], [t1[0] - e, t1[1] + d, 3]], { color: col, bold: true }, 0); } else L.seg([c0[0], 0], [c0[0], g.h]);
  }
  g.pt(ox + 1, 0, { r: 4 }); g.text(ox + 1, 0, '1', { fixed: true, anchor: 'l', dx: 6, dy: g.fs * .75, size: .85, color: '#334155' });
  g.pt(...P, { color: C.main, r: 9 }); L.put('P', .7, around(cP, th, RING + fs * .55), { color: C.main, bold: true }, 1);
  if (rot === 1 && s.fn === 'cos' && s.st <= H.rot) L.put('Q', .72, around(q([ox - sn, cs]), th + PI / 2, 8 * g.u + fs * .7), { color: C.max, bold: true }, 1);
  if (n) L.put('θ', .5, around(c0, th / 2, (.22 + .012 * Math.abs(th) / 2) * R1 + fs * .6 + 2, 80), { color: C.accent, bold: true }, 1);
  if (at === 1 && !on && still && v) { const e = fs * .5 + 5 * g.u, wd = 1.7; // グラフへ移す前は、もとの長さのそばに書く
    if (s.fn === 'sin') L.put('sinθ', wd, [[cP[0] + (cs < 0 ? -1 : 1) * (fs * .85 + 6 * g.u), (cP[1] + Y0) / 2, 0], [cP[0] - (cs < 0 ? -1 : 1) * (fs * .85 + 6 * g.u), (cP[1] + Y0) / 2, 1]], { color: col, bold: true }, 0);
    if (s.fn === 'cos') L.put('cosθ', wd, rot < 1 ? [[(c0[0] + cP[0]) / 2, Y0 + (sn < 0 ? -1 : 1) * e, 0], [(c0[0] + cP[0]) / 2, Y0 - (sn < 0 ? -1 : 1) * e, 1]] : [[c0[0] + (sn < 0 ? -1 : 1) * (fs + 6 * g.u), (c0[1] + g.Y(cs)) / 2, 0], [c0[0] - (sn < 0 ? -1 : 1) * (fs + 6 * g.u), (c0[1] + g.Y(cs)) / 2, 1]], { color: col, bold: true }, 0);
    if (s.fn === 'tan' && ext === 1 && Math.abs(v.v) <= g.y1) L.put('tanθ', wd, [[g.X(ox + 1) + fs + 6 * g.u, (Y0 + vy) / 2, 0]], { color: col, bold: true }, 0); }
  g.pt(gx, 0, { color: C.gold, r: 5 });
  if (s.fn === 'tan' && ext === 1 && v && Math.abs(v.v) <= g.y1) g.pt(ox + 1, v.v, { color: col, r: 7 });
  if (VL) { // 値の文字は、いつも点の右。右はしでは点の上
    g.pt(gx, v.v, { color: col, r: 9 });
    g.text(g.ux(VL.r), g.uy(VL.y), `${s.fn}θ`, { color: col, bold: true, fixed: true, anchor: 'r' });
  }
  if (s.fn === 'tan' && ext === 1) {
    const edge = vx + fs * 3.4 > g.w; if (!v && still && on) g.text(gx, (edge ? -.9 : n < 0 ? .72 : .9) * g.y1, '値なし', { color: C.accent, bold: true, fixed: true, anchor: edge ? 'r' : 'l', dx: edge ? -8 : 8 });
    g.text(ox + 1, -g.y1 * .93, 'x=1', { color: C.gray, size: .9, fixed: true, anchor: 'r', dx: -6 });
  }
}

function drawWave(g, s) {
  const P_ = (i, a, b) => prog(s.st, i, a, b), A = P_(1), B = P_(2), D = P_(3), w = M.wave(s.fn, 1 + (s.a - 1) * A, 1 + (s.b - 1) * B, 0), F = W(s), col = COL[s.fn], p = F.shift * U * D, T = F.period * U, tick = [[PI, 'π'], [2 * PI, '2π']];
  const Yb = -3.95, half = s.b === .5 && s.fn !== 'tan', e = p + (half ? T / 2 : T), h0 = w.g(0), gone = { color: '#64748b', w: 2.4, dash: true, n: 900 };
  const old = s.st <= 1 ? M.wave(s.fn, 1, 1, 0) : s.st <= 2 ? M.wave(s.fn, s.a, 1, 0) : M.wave(s.fn, s.a, s.b, 0), per = P_(2, .7, 1);
  if (per) g.vband(p, e, { fop: .3 * per });
  if (s.st > 0) g.fn(old.g, gone); g.fn(x => w.g(x - p), { color: col, w: 5, n: 900 });
  // tan は上下に長くのびるので、上下の帯をあけて矢印と文字の場所にする
  if (s.fn === 'tan') for (const y of [3.2, -4.6]) g.rect(g.x0 - 1, y, g.x1 - g.x0 + 2, 1.4, { fill: '#fff', fop: 1, color: 'none' });
  g.axes({ x: 'θ', y: '', xticks: tick, yticks: false });
  // 値の範囲：y=a と y=-a の間（a をかける前は 1 と -1）
  if (w.amp) for (const k of [1, -1]) g.seg([g.x0, k * w.amp], [g.x1, k * w.amp], { color: C.main, w: 1.8, dash: true }).text(g.x1, k * w.amp, (k > 0 ? '' : '-') + (A < .5 ? '1' : 'a'), { fixed: true, anchor: 'r', dx: -4, dy: -k * g.fs * .62, color: C.main, bold: true });
  if (per) { // 周期
    for (const x of [p, e]) g.seg([x, Yb], [x, s.fn === 'cos' ? w.amp : 0], { color: C.gold, w: 1.8, dash: true });
    g.arrow([(p + e) / 2, Yb], [e, Yb], { color: C.gold, w: 3 }).arrow([(p + e) / 2, Yb], [p, Yb], { color: C.gold, w: 3 });
    const pt = half ? '周期の半分' : '周期', po = { color: C.gold, bold: true, fixed: true };
    if ((e - p) * g.kx > g.fs * pt.length * 1.9) g.rect((p + e) / 2 - (pt.length * .5 + .3) * g.fs / g.kx, Yb - .3, (pt.length + .6) * g.fs / g.kx, .6, { fill: '#fffbeb', fop: 1, color: 'none' }).text((p + e) / 2, Yb, pt, po); else g.text(e, Yb, pt, { ...po, anchor: 'l', dx: 8 }); }
  // 平行移動：もとの点と動いた点を上へのばし、矢印で結ぶ。文字は矢印の先
  if (s.c && D > 0) { const Yt = 3.7; g.seg([p, h0], [p, Yt], { color: C.accent, w: 1.8, dash: true }).arrow([0, Yt], [p, Yt], { color: C.accent, w: 4, head: 3.6 }).pt(0, h0, { open: true, color: C.accent, r: 6 });
    const far = p < 0 && g.X(p) < g.fs * 4.6; g.text(far ? 0 : p, Yt, '平行移動', { fixed: true, anchor: p > 0 || far ? 'l' : 'r', dx: far ? g.fs * 1.5 : p > 0 ? 9 : -9, color: C.accent, bold: true }); }
  g.text(0, 4.2, 'y', { fixed: true, dx: (s.c * D > 0 ? -.75 : .75) * g.fs });
  if (s.st > 2) g.pt(p, h0, { color: C.accent, r: 7 });
}
/* 段階の説明 */
const Fn = f => `\\${f}\\theta`;
function stepsOf(s) {
  const f = s.fn, no = f === 'tan' && ((s.n % 12) + 12) % 12 === 6, F = Fn(f);
  if (!basic(s)) { const q = `\\dfrac{${f === 'tan' ? '' : '2'}\\pi}{b}`; return [`$y=${F}$ のグラフから始めて、$a,\\ b,\\ c$ の順に入れていく。`, f === 'tan' ? '縦に $a$ 倍する。$\\tan$ の値の範囲は、実数全体のまま。' : `縦に $a$ 倍する。$-1\\leqq${F}\\leqq1$ だから、値の範囲は $-a\\leqq y\\leqq a$`,
    `$b\\theta$ が $0$ から $${f === 'tan' ? '' : '2'}\\pi$ まで進むと1周期。そのとき $\\theta$ は $0$ から $${q}$ まで進むので、周期は $${q}$`, s.c ? '$b\\theta-c=b\\left(\\theta-\\dfrac{c}{b}\\right)$ とくくる。$\\theta$ を $\\theta-\\dfrac{c}{b}$ に置きかえた式なので、$\\theta$ 軸方向に $\\dfrac{c}{b}$ の平行移動。' : '$c=0$ なので、平行移動はない。']; }
  const q0 = `$${F}$ の値を、グラフの高さにしたい。値は図のどこに出るか。`, go = 'その長さのまま、グラフの横軸が $\\theta$ の所へ移す。これがグラフの上の1点。';
  if (f === 'sin') return [q0, '単位円では $\\mathrm{OP}=1$ なので $\\sin\\theta=\\dfrac{y}{1}=y$。$\\sin\\theta$ は $\\mathrm{P}$ の高さ。', go, '$\\mathrm{P}$ を1周させる。高さをつなぐと $y=\\sin\\theta$ のグラフになる。', '$2\\pi$ 進むと $\\mathrm{P}$ は同じ点にもどる。同じ形がくり返されるので、周期は $2\\pi$'];
  if (f === 'cos') return [q0, '単位円では $\\mathrm{OP}=1$ なので $\\cos\\theta=\\dfrac{x}{1}=x$。$\\cos\\theta$ は横向きに出る。', 'グラフでは縦にとりたい。三角形ごと $\\dfrac{\\pi}{2}$ 回すと、横の長さが高さに変わる。', go, '$\\mathrm{P}$ を1周させる。高さをつなぐと $y=\\cos\\theta$ のグラフになる。', '回した点は角 $\\theta+\\dfrac{\\pi}{2}$ の点なので $\\cos\\theta=\\sin\\left(\\theta+\\dfrac{\\pi}{2}\\right)$。$\\sin$ のグラフを左へ $\\dfrac{\\pi}{2}$ ずらした形。'];
  return [q0, no ? '$\\tan\\theta=\\dfrac{y}{x}$ だが、$\\mathrm{P}$ の $x$ 座標が $0$ なので値がない。' : '$\\tan\\theta=\\dfrac{y}{x}$ は、直線 $\\mathrm{OP}$ の傾き。', no ? '$\\mathrm{OP}$ は直線 $x=1$ と平行。交わらないので $\\mathrm{T}$ がない。' : '$\\mathrm{OP}$ を直線 $x=1$ までのばす。横が $1$ なので、傾きがそのまま $\\mathrm{T}$ の $y$ 座標になる。', no ? 'この $\\theta$ の所には、グラフの点がない。' : go,
    '$\\mathrm{P}$ を1周させる。$\\mathrm{OP}$ が $y$ 軸に近づくと $\\mathrm{T}$ は限りなく遠くなる。その $\\theta$ が漸近線。', '$\\pi$ 進むと $\\mathrm{P}$ は反対側に来るが、直線 $\\mathrm{OP}$ は同じなので $\\mathrm{T}$ も同じ。周期は $\\pi$'];
}
const coef = v => v === 1 ? '' : v === .5 ? '\\frac{1}{2}' : num(v), sg = (r, t) => (r > 0 ? '-' : '+') + t;
MA.define({
  id: 'm2-trig-graph', subject: '2', unit: '三角関数',
  title: '単位円と三角関数のグラフ',
  lead: '点 $\\mathrm{P}$ を回して、円の中の<b>長さ</b>がグラフの<b>高さ</b>へそのまま移るようすを見よう。',
  problem: s => { const F = `\\${s.fn}`; return basic(s)
    ? `角 $\\theta$ の動径と単位円の交点を $\\mathrm{P}$${s.fn === 'tan' ? '、直線 $\\mathrm{OP}$ と $x=1$ の交点を $\\mathrm{T}$ ' : ' '}とする。$\\mathrm{${s.fn === 'tan' ? 'T' : 'P'}}$ の座標から $${F}\\theta$ の値を求め、$\{y=${F}\\theta}$ のグラフをかけ。`
    : `$a>0,\\ b>0$ とする。$\{y=a${F}(b\\theta-c)}$ の周期と値の範囲を求めよ。また、$\{y=a${F} b\\theta}$ のグラフをどう平行移動したものか。`; },
  vary: s => basic(s) ? '$\\theta$（動径の角）を $-\\frac{\\pi}{2}$ から $\\frac{5\\pi}{2}$ まで' : '$a,\\ b,\\ c$ の値。破線は1つ前の段階のグラフ',
  params: [
    { key: 'view', type: 'choice', pick: true, label: '問題', init: 'basic', options: [['basic', '基本のグラフ'], ['wave', '$a,b,c$ で変形']], onset: () => ({ st: 0 }) },
    { key: 'fn', type: 'choice', label: '関数', init: 'sin', options: [['sin', '$\\sin$'], ['cos', '$\\cos$'], ['tan', '$\\tan$']], onset: (v, s) => basic(s) ? { st: 0 } : {} },
    { key: 'n', label: '$\\theta$', name: 'θ', min: LO, max: HI, step: 1, init: 4, marks: [[-6, '−π/2'], [0, '0'], [6, 'π/2'], [12, 'π'], [18, '3π/2'], [24, '2π'], [30, '5π/2']], show: v => ang(v), when: basic },
    { key: 'a', label: '$a$', name: 'a', min: .5, max: 3, step: .5, init: 2, marks: [1, 2, 3], when: s => !basic(s) },
    { key: 'b', type: 'choice', label: '$b$', init: 2, options: [[.5, '$\\frac{1}{2}$'], [1, '$1$'], [2, '$2$'], [3, '$3$']], when: s => !basic(s) },
    { key: 'c', label: '$c$', name: 'c', min: -6, max: 6, step: 1, init: 4, marks: [[-6, '−π/2'], [0, '0'], [4, 'π/3'], [6, 'π/2']], show: v => ang(v), when: s => !basic(s) },
    { key: 'st', type: 'step', init: 0, ms: 2200, steps: stepsOf }
  ],
  thumb: { n: 8, st: 3 },
  plots: [
    { ratio: .56, when: s => basic(s) && s.fn !== 'tan', view: boxOf, draw: drawBasic, handles: circleHandles },
    { ratio: .84, when: s => basic(s) && s.fn === 'tan', view: boxOf, draw: drawBasic, handles: circleHandles },
    { ratio: .84, when: s => !basic(s), view: { x: [-PI, 3 * PI + .35], y: [-4.35, 4.35] }, draw: drawWave }
  ],
  table: (s, on) => { if (basic(s)) return null; const w = W(s);
    return { title: `<span style="font-size:1.25em;color:${C.ink}">${`$y=${s.c ? `${coef(s.a)}\\${s.fn}\\left(${coef(s.b)}\\theta${sg(s.c, ang(Math.abs(s.c)))}\\right)` : `${coef(s.a)}\\${s.fn}${coef(s.b) ? ` ${coef(s.b)}` : ''}\\theta`}$`}</span>`, rows: s.st < 2 ? [] : [['周期', { calc: 'T', label: `$\\dfrac{${s.fn === 'tan' ? '' : '2'}\\pi}{b}$`, value: `$${ang(w.period)}$` }], ...s.st < 3 ? [] : [['$\\theta$ 軸方向の移動', { calc: 'p', label: '$\\dfrac{c}{b}$', value: `$${ang(w.shift)}$` }]]],
      note: on('p') && s.st >= 3 && s.c && s.b !== 1 ? `$y=${coef(s.a)}\\${s.fn} ${coef(s.b)}\\left(\\theta${sg(w.shift, ang(Math.abs(w.shift)))}\\right)$` : '' }; },
  readout: s => {
    if (s.st < (basic(s) && s.fn === 'tan' ? 2 : 1)) return []; // 値がどこに出るかを見てから
    if (basic(s)) return [[`$\\${s.fn}\\theta$（${{ sin: '$\\mathrm{P}$ の $y$ 座標', cos: '$\\mathrm{P}$ の $x$ 座標', tan: '$\\mathrm{T}$ の $y$ 座標' }[s.fn]}）`, val(M.value(s.fn, s.n)), COL[s.fn]]];
    const w = W(s); return [['値の範囲', w.amp ? `$-${num(w.amp)}\\leqq y\\leqq ${num(w.amp)}$` : '実数全体', C.main]];
  },
  points: [
    '$\\sin\\theta$ は $\\mathrm{P}$ の $y$ 座標、$\\cos\\theta$ は $x$ 座標、$\\tan\\theta$ は $\\mathrm{T}$ の $y$ 座標。',
    '周期は $\\sin,\\ \\cos$ が $2\\pi$、$\\tan$ が $\\pi$。$\\tan$ の漸近線は $\\theta=\\frac{\\pi}{2}+n\\pi$（$n$ は整数）。',
    '$y=a\\sin(b\\theta-c)$（$a,b>0$）の周期は $\\frac{2\\pi}{b}$（$\\tan$ なら $\\frac{\\pi}{b}$）、範囲は $-a\\leqq y\\leqq a$。',
    '平行移動は $b$ で<b>くくってから</b>読む。$\\theta$ 軸方向に $\\frac{c}{b}$。'
  ],
  exercises: [
    { level: '基本', q: '次の値を求めよ。<br>(1) $\\sin\\dfrac{7\\pi}{6}$　(2) $\\cos\\left(-\\dfrac{\\pi}{4}\\right)$　(3) $\\tan\\dfrac{4\\pi}{3}$', hint: '単位円に点をとり、高さ・横・直線 $x=1$ との交点を見る。',
      a: '(1) $\\mathrm{P}$ は $\\pi$ からさらに $\\frac{\\pi}{6}$ 進んだ左下の点で、高さは $-\\frac12$。<br>(2) 右下の点で、横は $\\frac{1}{\\sqrt2}$。<br>(3) 直線 $\\mathrm{OP}$ は $\\theta=\\frac{\\pi}{3}$ のときと同じ直線なので $\\sqrt3$。', show: { n: 14, st: 2 } },
    { level: '基本', q: '$0\\leqq\\theta<2\\pi$ のとき、$\\cos\\theta=-\\dfrac{1}{\\sqrt2}$ を満たす $\\theta$ をすべて求めよ。', hint: '横が $-\\dfrac{1}{\\sqrt2}$ の点は、円の上に2つある。',
      a: '縦の直線 $x=-\\dfrac{1}{\\sqrt2}$ と単位円の交点は、$x$ 軸について対称な2点。よって $\\theta=\\dfrac{3\\pi}{4},\\ \\dfrac{5\\pi}{4}$。', show: { n: 9, fn: 'cos', st: 1 } },
    { level: '標準', q: '次の関数の周期を求めよ。値の範囲も答えよ。<br>(1) $y=3\\cos\\dfrac{\\theta}{2}$　(2) $y=\\tan 3\\theta$', hint: '$\\dfrac{\\theta}{2}$ が $2\\pi$ 進むには、$\\theta$ はどれだけ進めばよいか。',
      a: '(1) $\\dfrac{\\theta}{2}$ が $2\\pi$ 進むとき $\\theta$ は $4\\pi$ 進むので、周期は $4\\pi$。値の範囲は $-3\\leqq y\\leqq 3$。<br>(2) $\\tan$ の周期は $\\pi$ なので $\\dfrac{\\pi}{3}$。値の範囲は実数全体。', show: { view: 'wave', fn: 'cos', a: 3, b: .5, c: 0, st: 2 } },
    { level: '標準', q: '$y=2\\sin\\left(3\\theta-\\dfrac{\\pi}{2}\\right)$ のグラフは、$y=2\\sin 3\\theta$ のグラフを $\\theta$ 軸方向にどれだけ平行移動したものか。また、$0\\leqq\\theta\\leqq\\pi$ で $y=2$ となる $\\theta$ を求めよ。', hint: '$3$ でくくる。$y=2$ は $\\sin$ の中身が $\\dfrac{\\pi}{2}$ から $2\\pi$ ずつ進んだ値のとき。',
      a: '$2\\sin 3\\left(\\theta-\\dfrac{\\pi}{6}\\right)$ なので $\\dfrac{\\pi}{6}$。<br>$0\\leqq\\theta\\leqq\\pi$ のとき $-\\dfrac{\\pi}{2}\\leqq 3\\theta-\\dfrac{\\pi}{2}\\leqq\\dfrac{5\\pi}{2}$。この範囲で $\\sin$ が $1$ になるのは中身が $\\dfrac{\\pi}{2},\\ \\dfrac{5\\pi}{2}$ のとき。よって $\\theta=\\dfrac{\\pi}{3},\\ \\pi$。', show: { view: 'wave', a: 2, b: 3, c: 6, st: 3 } },
    { level: '発展', q: '$y=a\\sin(b\\theta-c)$（$a>0,\\ b>0,\\ 0<c<\\pi$）は、$\\theta=\\dfrac{\\pi}{3}$ で最大値 $4$ をとり、$\\theta$ を増やしていくと次に $\\theta=\\dfrac{5\\pi}{6}$ で最小になる。$a,\\ b,\\ c$ の値を求めよ。', hint: '山から次の谷までは、周期の半分。',
      a: '最大値が $4$ なので $a=4$。<br>山から谷まで $\\dfrac{5\\pi}{6}-\\dfrac{\\pi}{3}=\\dfrac{\\pi}{2}$ が周期の半分だから、周期は $\\pi$、$b=\\dfrac{2\\pi}{\\pi}=2$。<br>$\\theta=\\dfrac{\\pi}{3}$ で $\\sin$ が $1$ になるので $\\dfrac{2\\pi}{3}-c=\\dfrac{\\pi}{2}+2m\\pi$（$m$ は整数）。$0<c<\\pi$ から $m=0$ で、$c=\\dfrac{\\pi}{6}$。' }
  ]
});
function circleHandles(s, g) {
  if (s.st % 1 && s.st > PH[s.fn].go - 1) return []; // P が1周しているあいだは、つまみを出さない
  const { ox, x0, k } = place(s, g.w, g.h), t = s.n * U, lim = v => MA.clamp(Math.round(v), LO, HI);
  return [{ x: ox + Math.cos(t), y: Math.sin(t), name: '点Pを回す', move: (x, y, q) => ({ n: M.unwrap(Math.atan2(y, x - ox), q.n, LO, HI) }) }, { x: x0 + k * t, y: 0, name: 'θを動かす', move: x => ({ n: lim((x - x0) / k / U) }) }];
}
})();
