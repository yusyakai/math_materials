(() => {
const { C, prog } = MA, M = MA.math['mA-ceva-menelaus'], N = M.N;
const S = s => s.mode === 'ceva' ? M.ceva(s.p, s.q) : M.mene(s.r, s.q);
const COL = [C.max, C.sub, C.min], top = s => s.mode === 'ceva' ? M.A1 : M.A;
const rm = x => `\\mathrm{${x}}`, fr = ([a, b]) => `\\dfrac{${rm(a)}}{${rm(b)}}`, fv = v => `\\dfrac{${v}}{${N - v}}`;
const clampInt = v => MA.clamp(Math.round(v), 1, N - 1), tri = '\\triangle';
/** 点(x,y)に最も近い、線分p→qの6等分点の番号 */
const along = (p, q, x, y) => { const d = [q[0] - p[0], q[1] - p[1]]; return clampInt(N * ((x - p[0]) * d[0] + (y - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)); };
const XC = C.main, YC = C.gold, ZC = C.accent; // チェバ：面積 x=△OAB, y=△OBC, z=△OCA
const last = s => s.mode === 'ceva' ? 6 : 4, step = s => Math.ceil(s.st - 1e-6);
/** fn でかく線を、文字より上に重ねる（約分の斜線。ふつうの線は文字の縁どりの下にかくれる） */
const over = (g, fn) => { const b = g.b, sv = g.svg.bind(g); g.b = []; fn(); const h = g.b.join(''); g.b = b; g.svg = () => sv().replace(/<\/svg>$/, h + '</svg>'); };
/** 図の下に置く分数の列。parts: [左の分数(なければ null), 右の分子, 右の分母, 色, 色, 出し具合]。fin: 最後の段階で右の分数だけを並べて約分する進み具合 */
function fracs(g, parts, fin, end) {
  const f = g.fs, y = g.h - g.pad[2] - f * 1.55, put = (x, dy, t, c, o) => g.text(g.ux(x), g.uy(y + dy), t, { fixed: true, anchor: 'm', bold: true, color: c, size: 1.05, ...o }), bar = (x, w, op) => g.seg([g.ux(x - w), g.uy(y)], [g.ux(x + w), g.uy(y)], { color: C.ink, w: 2, op });
  const wide = Math.min(f * (end ? 4 : 7.4), g.w / 3.15), x0 = g.w / 2 - (end ? f * 1.2 : 0), half = f * (parts.some(p => p[1].length > 1) ? 1.05 : .6);
  parts.forEach(([L, a, b, ca, cb, on], i) => { if (on < .5) return; const x = x0 + (i - 1) * wide, xr = end || !L ? x : x + f * 1.7;
    if (!end && L) { put(x - f * 1.45, -f * .72, L[0], C.ink); put(x - f * 1.45, f * .72, L[1], C.ink); bar(x - f * 1.45, f * 1.05); put(x + f * .1, 0, '=', C.ink); }
    put(xr, -f * .72, a, ca); put(xr, f * .72, b, cb); bar(xr, half); if (end && i < 2) put(x + wide / 2, 0, '×', C.ink);
    if (fin > 0) over(g, () => { for (const [d, c] of [[-f * .72, ca], [f * .72, cb]]) { const w = half * 1.1, h = f * .5; g.seg([g.ux(xr - w), g.uy(y + d + h)], [g.ux(xr - w + 2 * w * fin), g.uy(y + d + h - 2 * h * fin)], { color: c, w: 2.6 }); } }); });
  if (end && fin > .8) put(x0 + 2 * wide - f * .7, 0, '= 1', C.ink, { size: 1.2 });
}
/** 三角形の内接円の半径（文字が入る大きさかどうかの目安） */
const inr = (a, b, c) => { const l = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / (l(a, b) + l(b, c) + l(c, a)); };
/** チェバの段階：面積の比 → 辺の比 */
function areaSteps(g, s, r) {
  const st = s.st, n = step(s), { A1: A, B } = M, K = M.C, O = r.O, T = [[A, B, XC, 'x'], [B, K, YC, 'y'], [K, A, ZC, 'z']], k = n <= 3 ? 0 : n - 4 + 1, use = n === 6 ? [0, 1, 2] : [[0, 2], [1, 0], [2, 1]][k], p = n <= 3 ? prog(st, 1) : n === 6 ? 1 : prog(st, n);
  T.forEach(([u, v, c, t], i) => { if (!use.includes(i)) return; g.poly([O, u, v], { fill: c, fop: .3 * p, color: 'none' }); if (n >= 3 && p > .5 && inr(O, u, v) * g.kx > g.fs * .62) { const e = [0, 1].map(j => (O[j] + u[j] + v[j]) / 3); g.text(...e, t, { fixed: true, anchor: 'm', color: c, bold: true, size: 1.35 }); } });
  if (n === 6) return; const F = M.feet(k, r), hp = n < 2 ? 0 : n === 2 ? prog(st, 2) : n === 3 ? 1 : prog(st, n), ca = T[use[0]][2], cb = T[use[1]][2];
  if (hp > 0) { const E = [F.w, F.H, F.K].reduce((a, b) => Math.hypot(b[0] - F.v[0], b[1] - F.v[1]) > Math.hypot(a[0] - F.v[0], a[1] - F.v[1]) ? b : a); g.seg(F.w, E, { color: C.gray, w: 2, dash: true });
    if (n === 2) { g.poly([F.e, F.H, F.w], { fill: '#fde68a', fop: .7 * hp, color: 'none' }).poly([F.f, F.K, F.w], { fill: '#fde68a', fop: .7 * hp, color: 'none' }); }
    for (const [e, h, c] of [[F.e, F.H, ca], [F.f, F.K, cb]]) { g.seg(e, M.mix(e, h, hp), { color: c, w: 4, dash: n > 2 }); if (hp > .9 && Math.hypot(e[0] - h[0], e[1] - h[1]) * g.kx > 16) g.angle(h, e, Math.hypot(h[0] - F.w[0], h[1] - F.w[1]) > .05 ? F.w : F.v, { right: true, color: C.ink, r: 15 }); } }
  g.seg(F.v, O, { color: C.ink, w: 7, op: p }); return { e: F.e, f: F.f, w: F.w, ca, cb, on: n >= 3 ? 1 : hp };
}
/** メネラウスの段階：平行線で、比を1本の辺の上へ移す */
function lineSteps(g, s, r) {
  const st = s.st, n = step(s), c = r.side === 'C', p1 = prog(st, 1), V = c ? M.C : M.B, d = M.mix(V, r.D, p1); g.seg(V, d, { color: C.gray, w: 3, dash: true }); if (n < 2) return;
  const G1 = YC, G2 = ZC, G3 = C.min, near = c ? M.B : M.C, X1 = c ? r.R : r.Q; // 移った先：near–X1 が G1、D–X1 が G2、X1–A が G3
  const show = (u, v, col, w) => g.seg(u, v, { color: col, w });
  const run = (k, u, a, b, m) => { // X を動かしながら、通ったところに色をつける。m: 途中の点（X の側, Y の側）
    const q = M.sweep(r, k, u), at = (P0, P1, P) => Math.hypot(P[0] - P0[0], P[1] - P0[1]) / Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), t = at(q.X0, q.X1, m[0]);
    if (k === 0) { show(q.X0, q.X, a, 10); show(q.Y0, q.Y, a, 10); if (u > t) { show(m[0], q.X, b, 4.5); show(m[1], q.Y, b, 4.5); } } else { const z = Math.min(u, t); show(q.X0, M.mix(q.X0, q.X1, z), a, 7); show(q.Y0, M.mix(q.Y0, q.Y1, z), a, 7); if (u > t) { show(m[0], q.X, b, 7); show(m[1], q.Y, b, 7); } }
    if (u < 1 && u > 0) g.seg(q.X, q.Y, { color: C.max, w: 3.5 }).pt(...q.X, { r: 5, color: C.max }).pt(...q.Y, { r: 5, color: C.max }); };
  if (n === 2) { g.poly([near, r.P, X1], { fill: '#fde68a', fop: .5, color: 'none' }); run(0, prog(st, 2, .1, 1), G1, G2, [V, r.D]); }
  if (n === 3) { g.poly([V, M.A, r.D], { fill: '#fde68a', fop: .5, color: 'none' }); run(1, prog(st, 3, .1, 1), G2, G3, [c ? r.Q : r.R, X1]); }
  if (n === 4) { show(near, X1, G1, 10); show(r.D, X1, G2, 4.5); show(X1, M.A, G3, 7); }
}
const STEPS = s => { const T = x => `${tri}${rm(x)}`, bp = `$${rm('BP')}:${rm('PC')}$`;
  if (s.mode === 'ceva') return ['3本の直線が1点 $\\mathrm{O}$ で交わる。2つの辺の比から、残りの $\\mathrm{AR}:\\mathrm{RB}$ は決まるだろうか。',
    `まず ${bp}。$${T('OAB')}$ と $${T('OCA')}$ をくらべる。底辺 $\\mathrm{OA}$ が共通。`, `高さは、$\\mathrm{B}$、$\\mathrm{C}$ から直線 $\\mathrm{AO}$ への垂線。黄色の直角三角形は相似だから、高さの比は ${bp}`,
    `底辺が共通なので、面積の比は高さの比。$${T('OAB')}=x$、$${T('OCA')}=z$ とすると $${fr(['BP', 'PC'])}=\\dfrac xz$`, `直線 $\\mathrm{BO}$ でも同じ。底辺 $\\mathrm{OB}$ が共通で、$${T('OBC')}=y$ とすると $${fr(['CQ', 'QA'])}=\\dfrac yx$`, `直線 $\\mathrm{CO}$ でも同じ。底辺 $\\mathrm{OC}$ が共通だから $${fr(['AR', 'RB'])}=\\dfrac zy$`, '3つの比をかけると、$x,\\ y,\\ z$ は上と下に1回ずつ。約分されて $1$ になる。'];
  const r = S(s); if (r.none) return Array(5).fill('$ℓ$ が $\\mathrm{BC}$ と平行なので、交点 $\\mathrm{P}$ はない。'); const c = r.side === 'C', V = c ? 'C' : 'B', L = c ? 'AB' : 'CA', D = `${rm(V + 'D')}\\parallel ℓ`;
  return ['直線 $ℓ$ が、2つの辺と、もう1つの辺の延長に交わる。2つの比から $\\mathrm{BP}:\\mathrm{PC}$ は決まるだろうか。', `$${rm(V)}$ を通り $ℓ$ に平行な直線を引き、辺 $${rm(L)}$ との交点を $\\mathrm{D}$ とする。`,
    `$${D}$ だから、${bp} は辺 $${rm(L)}$ の上に移せる。$${c ? `${fr(['BP', 'PC'])}=${fr(['BR', 'RD'])}` : `${fr(['BP', 'PC'])}=${fr(['DQ', 'QC'])}`}$`,
    c ? `$\\mathrm{CQ}:\\mathrm{QA}$ も、平行線で辺 $\\mathrm{AB}$ の上に移せる。$${fr(['CQ', 'QA'])}=${fr(['DR', 'RA'])}$` : `$\\mathrm{AR}:\\mathrm{RB}$ も、平行線で辺 $\\mathrm{CA}$ の上に移せる。$${fr(['AR', 'RB'])}=${fr(['AQ', 'QD'])}$`,
    `3つの比が、どれも辺 $${rm(L)}$ の上の長さになった。上と下に1回ずつあるから、かけると $1$ になる。`]; };
MA.define({
  id: 'mA-ceva-menelaus', subject: 'A', unit: '図形の性質',
  title: 'チェバの定理とメネラウスの定理',
  lead: '3つの辺の比は、2つを決めると残りが決まる。3つの比の積はいつも <b>$1$</b> になる。',
  problem: s => s.mode === 'ceva'
    ? `$${tri}\\mathrm{ABC}$ の内部の点 $\\mathrm{O}$ を通る直線 $\\mathrm{AO}$、$\\mathrm{BO}$、$\\mathrm{CO}$ が、対辺と $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ で交わる。$\{\\mathrm{BP}:\\mathrm{PC}=a:b}$、$\{\\mathrm{CQ}:\\mathrm{QA}=c:d}$ のとき、$\{\\mathrm{AR}:\\mathrm{RB}}$ を求めよ。`
    : `直線 $ℓ$ が、$${tri}\\mathrm{ABC}$ の辺 $\\mathrm{AB}$、$\\mathrm{CA}$ と $\\mathrm{R}$、$\\mathrm{Q}$ で、辺 $\\mathrm{BC}$ の延長と $\\mathrm{P}$ で交わる。$\{\\mathrm{AR}:\\mathrm{RB}=a:b}$、$\{\\mathrm{CQ}:\\mathrm{QA}=c:d}$ のとき、$\{\\mathrm{BP}:\\mathrm{PC}}$ を求めよ。`,
  vary: '$a:b$ と $c:d$（それぞれ $1:5$ から $5:1$ まで）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '図', init: 'ceva', options: [['ceva', 'チェバ'], ['mene', 'メネラウス']], onset: v => ({ st: 0, q: v === 'ceva' ? 4 : 2 }) },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'p', label: `$a:b$（$${rm('BP')}:${rm('PC')}$）`, name: 'BPの比', min: 1, max: 5, step: 1, init: 4, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}`, when: s => s.mode === 'ceva' },
    { key: 'r', label: `$a:b$（$${rm('AR')}:${rm('RB')}$）`, name: 'ARの比', min: 1, max: 5, step: 1, init: 3, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}`, when: s => s.mode === 'mene' },
    { key: 'q', label: `$c:d$（$${rm('CQ')}:${rm('QA')}$）`, name: 'CQの比', min: 1, max: 5, step: 1, init: 4, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}` }
  ],
  plots: [{ ratio: .84, view: (s, w, h) => { const ce = s.mode === 'ceva', f = MA.clamp(w / 34, 15, 24), u = prog(s.st, ce ? 3 : 2, 0, .4), y0 = ce ? -1.05 : -1.7, y1 = ce ? 6.45 : 11.1, d = f * 3.4; return { x: ce ? [-1.1, 7.1] : [-7.2, 13.2], y: [y0 - (y1 - y0) * d / (h - 24 - d) * u, y1], equal: true }; },
    handles: s => { const r = S(s), hq = { x: r.Q[0], y: r.Q[1], name: '点Q', move: (x, y) => ({ q: along(M.C, top(s), x, y) }) };
      return s.mode === 'ceva' ? [{ x: r.P[0], y: r.P[1], name: '点P', move: x => ({ p: clampInt(x) }) }, hq, { x: r.O[0], y: r.O[1], name: '点O', move: (x, y) => {
        let best = { d: Infinity }; for (let p = 1; p < N; p++) for (let q = 1; q < N; q++) { const O = M.ceva(p, q).O, d = Math.hypot(O[0] - x, O[1] - y); if (d < best.d) best = { d, p, q }; } return { p: best.p, q: best.q }; } }]
        : [{ x: r.R[0], y: r.R[1], name: '点R', move: (x, y) => ({ r: along(M.A, M.B, x, y) }) }, hq]; },
    draw(g, s) {
      const r = S(s), ce = s.mode === 'ceva', A = top(s), { B } = M, K = M.C, f = g.fs, n = r.none ? 0 : step(s), aux = !ce && n > 0, away = r.side === 'B';
      g.poly([A, B, K], { fill: '#eef2f8', fop: 1, color: 'none' });
      if (!ce) g.line(B, K, { color: C.gray, w: 1.5, dash: true });
      // 辺。比の前の項を太く、後の項を細く
      const part = (i, u, v, w) => g.seg(u, v, { color: COL[i], w: w ? 5.5 : 2.8 }), hot = ce && n ? areaSteps(g, s, r) : null, plainSide = (u, v) => g.seg(u, v, { color: '#94a3b8', w: 2.8 });
      if (n) { [[A, B], [B, K], [K, A]].forEach(q => plainSide(...q)); if (!ce) lineSteps(g, s, r); if (hot && hot.on) g.seg(hot.e, hot.w, { color: hot.ca, w: 7, op: hot.on }).seg(hot.w, hot.f, { color: hot.cb, w: 7, op: hot.on }); if (ce && n === 6) [[B, r.P, XC], [r.P, K, ZC], [K, r.Q, YC], [r.Q, A, XC], [A, r.R, ZC], [r.R, B, YC]].forEach(([u, v, c]) => g.seg(u, v, { color: c, w: 6 })); }
      else { if (r.none) g.seg(B, K, { color: C.gray, w: 2.8 }); else if (ce) { part(0, r.P, K); part(0, B, r.P, 1); } else g.seg(away ? r.P : B, away ? K : r.P, { color: COL[0], w: 3.5 }); part(1, r.Q, A); part(1, K, r.Q, 1); part(2, r.R, B); part(2, A, r.R, 1); }
      if (ce) [[A, r.P], [B, r.Q], [K, r.R]].forEach(([u, v]) => g.seg(u, v, { color: C.main, w: n ? 1.8 : 2.5 })); else g.line(r.Q, r.R, { color: C.main, w: 3 });
      // 辺の文字は三角形の外側。段階に入ったら出さない
      const G = [(A[0] + 6) / 3, A[1] / 3], let4 = ce ? [['a', B, r.P, 0], ['b', r.P, K, 0], ['c', K, r.Q, 1], ['d', r.Q, A, 1]] : [['c', K, r.Q, 1], ['d', r.Q, A, 1], ['a', A, r.R, 2], ['b', r.R, B, 2]];
      if (!n) let4.forEach(([t, u, v, i]) => { g.side(u, v, t, { from: G, color: COL[i], bold: true, size: 1.15, gap: 7 * g.u }); });
      /** 点vの名前を、向き u, w の間のまん中に置く。せまいときは離す */
      const dir = (v, q) => { const l = Math.hypot(q[0] - v[0], q[1] - v[1]) || 1; return [(q[0] - v[0]) / l, (q[1] - v[1]) / l]; };
      const name = (v, t, u, w, o) => { const e = [u[0] + w[0], u[1] + w[1]], l = Math.hypot(...e) || 1, h = Math.sqrt(Math.max(.02, 1 - l * l / 4)), D = u === w ? 8 * g.u + f * .62 : MA.clamp(.62 * f / h, 8 * g.u + f * .62, 2.3 * f); g.text(...v, t, { fixed: true, anchor: 'm', bold: true, dx: e[0] / l * D, dy: -e[1] / l * D, ...o }); };
      const at = (v, t, e, o) => name(v, t, e, e, o), ink = { color: C.ink }, main = { color: C.main }, out = (u, v) => { const e = dir(u, v), n = [-e[1], e[0]]; return n[0] * (G[0] - u[0]) + n[1] * (G[1] - u[1]) > 0 ? [-n[0], -n[1]] : n; };
      [A, B, K].forEach(v => g.pt(...v, { r: 4, color: C.ink })); at(A, 'A', [0, 1], ink);
      if (ce) {
        at(B, 'B', [-1, 0], ink); at(K, 'C', [1, 0], ink); at(r.P, 'P', [0, -1], main); at(r.Q, 'Q', out(K, A), main); at(r.R, 'R', out(A, B), main);
        const a = dir(r.O, A), q = dir(r.O, r.Q); if (a[0] * q[0] + a[1] * q[1] < .78) name(r.O, 'O', a, q, { color: C.accent }); else name(r.O, 'O', q, dir(r.O, K), { color: C.accent });
      } else {
        at(B, 'B', [0, -1], ink); at(K, 'C', [0, -1], ink); if (r.P) at(r.P, 'P', away ? [-.7, .7] : [.7, .7], main);
        const lq = dir(r.R, r.Q), lr = [-lq[0], -lq[1]], uq = r.none ? s.q > N / 2 : away, ur = r.none ? s.r > N / 2 : away; // ℓ と辺がつくる広い方の角へ
        name(r.Q, 'Q', lq, dir(r.Q, uq ? K : A), main); name(r.R, 'R', lr, dir(r.R, ur ? A : B), main);
        if (aux) name(r.D, 'D', dir(r.D, B), dir(r.D, K), { color: C.accent });
        let x = away ? 9.5 : -5; const sl = lq[1] / lq[0], Y = z => r.R[1] + sl * (z - r.R[0]); if (Y(x) > 10.2) x = r.R[0] + (10.2 - r.R[1]) / sl; g.side([x - .3, Y(x - .3)], [x + .3, Y(x + .3)], 'ℓ', { from: [x, Y(x) - 5], color: C.main, bold: true, size: 1.2 });
      }
      [...(r.P ? [r.P] : []), r.Q, r.R].forEach(v => g.pt(...v, { r: 6, color: C.main })); if (ce) g.pt(...r.O, { r: 7, color: C.accent }); else if (aux) g.pt(...r.D, { r: 5, color: C.accent });
      const end = n === last(s), fin = end ? prog(s.st, n, .3, 1) : 0, on = i => n > i ? 1 : n === i ? prog(s.st, i) : 0;
      if (ce && n >= 3) fracs(g, [[['BP', 'PC'], 'x', 'z', XC, ZC, on(3)], [['CQ', 'QA'], 'y', 'x', YC, XC, on(4)], [['AR', 'RB'], 'z', 'y', ZC, YC, on(5)]], fin, end);
      if (!ce && n >= 2) fracs(g, away ? [[['BP', 'PC'], 'DQ', 'QC', ZC, YC, on(2)], [null, 'CQ', 'QA', YC, C.min, on(4)], [['AR', 'RB'], 'AQ', 'QD', C.min, ZC, on(3)]] : [[['BP', 'PC'], 'BR', 'RD', YC, ZC, on(2)], [['CQ', 'QA'], 'DR', 'RA', ZC, C.min, on(3)], [null, 'AR', 'RB', C.min, YC, on(4)]], fin, end);
    } }],
  table: (s, on) => {
    const r = S(s), ce = s.mode === 'ceva', a = ce ? s.p : s.r, given = `$${fr(ce ? ['BP', 'PC'] : ['AR', 'RB'])}=${fv(a)}$　$${fr(['CQ', 'QA'])}=${fv(s.q)}$`, note = [];
    if (r.none) return { rows: [[given]], note: `$ℓ\\parallel ${rm('BC')}$ なので、$${rm('P')}$ はない` };
    const x = r.ratios[ce ? 2 : 0];
    if (on('x') && on('m')) note.push('2つの比を変えても、積は $1$ のまま');
    return { rows: [[given], [{ calc: 'x', label: ce ? `$${rm('AR')}:${rm('RB')}$` : `$${rm('BP')}:${rm('PC')}$`, value: `$${x[0]}:${x[1]}$` }], [{ calc: 'm', label: `$${fr(['BP', 'PC'])}\\cdot${fr(['CQ', 'QA'])}\\cdot${fr(['AR', 'RB'])}$`, value: '$1$' }]], note: note.join('<br>') };
  },
  points: [
    '$\\mathrm{B}→\\mathrm{P}→\\mathrm{C}→\\mathrm{Q}→\\mathrm{A}→\\mathrm{R}→\\mathrm{B}$ とひとまわりし、分子・分母の順に置く。',
    'どちらの定理も $\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}\\cdot\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=1$。',
    'チェバ：3直線が1点で交わる。メネラウス：3点が一直線上にある。',
    '逆を使うときは、辺の延長上にある点の数を確かめる（$0$個→チェバ、$1$個→メネラウス）。'
  ],
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ の内部の点 $\\mathrm{O}$ と頂点を結ぶ直線 $\\mathrm{AO}$、$\\mathrm{BO}$、$\\mathrm{CO}$ が、対辺とそれぞれ $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ で交わる。$\\mathrm{BP}:\\mathrm{PC}=3:4$、$\\mathrm{CQ}:\\mathrm{QA}=2:5$ のとき、$\\mathrm{AR}:\\mathrm{RB}$ を求めよ。', hint: '$\\mathrm{B}$ から出発してひとまわりする。',
      a: '<p>チェバの定理より $\\dfrac34\\cdot\\dfrac25\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=1$。</p><p>$\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=\\dfrac{10}3$ より $\\mathrm{AR}:\\mathrm{RB}=10:3$。</p>' },
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{AB}$ を $2:3$ に内分する点を $\\mathrm{R}$ とし、辺 $\\mathrm{BC}$ の $\\mathrm{C}$ をこえる延長上に $\\mathrm{BC}:\\mathrm{CP}=3:2$ となる点 $\\mathrm{P}$ をとる。直線 $\\mathrm{PR}$ と辺 $\\mathrm{CA}$ の交点を $\\mathrm{Q}$ とするとき、$\\mathrm{CQ}:\\mathrm{QA}$ を求めよ。', hint: '式に使うのは $\\mathrm{BC}:\\mathrm{CP}$ ではなく $\\mathrm{BP}:\\mathrm{PC}$。',
      a: '<p>$\\mathrm{BP}:\\mathrm{PC}=(3+2):2=5:2$。</p><p>メネラウスの定理より $\\dfrac52\\cdot\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}\\cdot\\dfrac23=1$。</p><p>$\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}=\\dfrac35$ より $\\mathrm{CQ}:\\mathrm{QA}=3:5$。</p>' },
    { level: '標準', q: '$\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{AB}$ を $3:2$ に内分する点を $\\mathrm{R}$、辺 $\\mathrm{AC}$ を $2:1$ に内分する点を $\\mathrm{Q}$ とする。$\\mathrm{BQ}$ と $\\mathrm{CR}$ の交点を $\\mathrm{O}$、直線 $\\mathrm{AO}$ と $\\mathrm{BC}$ の交点を $\\mathrm{P}$ とする。$\\mathrm{BP}:\\mathrm{PC}$、$\\mathrm{AO}:\\mathrm{OP}$、$\\triangle\\mathrm{OBC}:\\triangle\\mathrm{ABC}$ を求めよ。', hint: '$\\mathrm{AO}:\\mathrm{OP}$ は、$\\triangle\\mathrm{ABP}$ と直線 $\\mathrm{RC}$ にメネラウスの定理を使う。',
      a: '<p>チェバの定理より $\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}\\cdot\\dfrac12\\cdot\\dfrac32=1$。よって $\\mathrm{BP}:\\mathrm{PC}=4:3$。</p><p>$\\triangle\\mathrm{ABP}$ と直線 $\\mathrm{RC}$ で $\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}\\cdot\\dfrac{\\mathrm{BC}}{\\mathrm{CP}}\\cdot\\dfrac{\\mathrm{PO}}{\\mathrm{OA}}=1$。</p><p>$\\dfrac32\\cdot\\dfrac73\\cdot\\dfrac{\\mathrm{PO}}{\\mathrm{OA}}=1$ より $\\mathrm{AO}:\\mathrm{OP}=7:2$。</p><p>底辺 $\\mathrm{BC}$ が共通なので $\\triangle\\mathrm{OBC}:\\triangle\\mathrm{ABC}=\\mathrm{OP}:\\mathrm{AP}=2:9$。</p>' },
    { level: '標準', q: '$\\triangle\\mathrm{ABC}$ の内接円が辺 $\\mathrm{BC}$、$\\mathrm{CA}$、$\\mathrm{AB}$ と接する点をそれぞれ $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ とする。3直線 $\\mathrm{AP}$、$\\mathrm{BQ}$、$\\mathrm{CR}$ は1点で交わることを証明せよ。', hint: '円の外の点から引いた2本の接線の長さは等しい。',
      a: '<p>接線の長さは等しいので、$\\mathrm{AQ}=\\mathrm{AR}=x$、$\\mathrm{BR}=\\mathrm{BP}=y$、$\\mathrm{CP}=\\mathrm{CQ}=z$ とおける。</p><p>$\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}\\cdot\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=\\dfrac yz\\cdot\\dfrac zx\\cdot\\dfrac xy=1$</p><p>$\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ は3点とも辺の上にあるから、チェバの定理の逆より、3直線は1点で交わる。</p>' },
    { level: '発展', q: '$\\mathrm{AB}>\\mathrm{AC}$ である $\\triangle\\mathrm{ABC}$ で、$\\angle\\mathrm{A}$ の外角の二等分線と直線 $\\mathrm{BC}$ の交点を $\\mathrm{P}$、$\\angle\\mathrm{B}$、$\\angle\\mathrm{C}$ の二等分線と対辺の交点をそれぞれ $\\mathrm{Q}$、$\\mathrm{R}$ とする。3点 $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ は一直線上にあることを証明せよ。', hint: '角の二等分線は、対辺を、角をはさむ2辺の比に分ける（外角なら外分）。',
      a: '<p>$\\mathrm{BC}=a$、$\\mathrm{CA}=b$、$\\mathrm{AB}=c$ とおく。角の二等分線の性質より</p><p>$\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}=\\dfrac cb,\\quad\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}=\\dfrac ac,\\quad\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=\\dfrac ba$</p><p>この3つの積は $1$。</p><p>$\\mathrm{Q}$、$\\mathrm{R}$ は辺の上、$\\mathrm{P}$ は辺 $\\mathrm{BC}$ の延長上にあるから、メネラウスの定理の逆より、3点は一直線上にある。</p>' }
  ]
});
})();
