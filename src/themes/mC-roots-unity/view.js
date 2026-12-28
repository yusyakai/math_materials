(() => {
const { C, num, prog } = MA, M = MA.math['mC-roots-unity'], O = [0, 0], DEG = '^\\circ', rad = d => d * Math.PI / 180;
const isA = s => s.mode === 'alpha', isS = s => s.mode === 'sum', isO = s => s.mode === 'one', S = s => isA(s) ? M.roots(s.n, s.r, s.th) : M.roots(s.n);
const ang = d => num(d, 1) + DEG, degEq = d => Math.abs(d - MA.round(d, 1)) < 1e-9 ? '=' : '\\fallingdotseq ';
/** √N/2 を簡単にした TeX */
const half = N => { let k = 1, n = N; for (let i = Math.floor(Math.sqrt(N)); i > 1; i--) if (N % (i * i) === 0) { k = i; n = N / i / i; break; } const rt = n === 1 ? '' : `\\sqrt{${n}}`; return k % 2 ? `\\frac{${(k === 1 && rt ? '' : k) + rt}}{2}` : (k === 2 && rt ? '' : k / 2) + rt; };
const join = (a, sa, b, sb) => { const im = sb ? (b === '1' ? '' : b + (b.includes('sqrt') ? '\\,' : '')) + 'i' : ''; return sa ? (sa < 0 ? '-' : '') + a + (im && (sb < 0 ? '-' : '+') + im) : im ? (sb < 0 ? '-' : '') + im : '0'; };
/** 半径 √q、偏角 deg の複素数。=と≒もつける */
const val = (q, deg, z) => { const e = M.exact(q, deg); if (e) return '=' + join(half(e[0].N), e[0].s, half(e[1].N), e[1].s); const t = z.map(v => MA.round(v, 3)); return '\\fallingdotseq ' + join(num(Math.abs(t[0]), 3), Math.sign(t[0]), num(Math.abs(t[1]), 3), Math.sign(t[1])); };
const inner = (p, q, g, px) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) * g.kx, k = Math.min(.3, px * g.u / L); return [q[0] - (q[0] - p[0]) * k, q[1] - (q[1] - p[1]) * k]; };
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
const RING = 21, base = (g, L) => { g.axes({ xticks: false, yticks: false, origin: false }); L.axes(); };
/** 頂点の名前は、いつも円の外側（中心から離れる向き）に置く */
const names = (g, L, z, deg, f) => { z.forEach((q, j) => L.disc(q, 9 * g.u)); z.map((q, j) => ({ q, d: deg[j], ...f(j) })).sort((a, b) => b.t.length - a.t.length).forEach(v => L.at(v.t, v.q, v.d, v.ring ? RING + 3 : 13 * g.u, { color: v.color, bold: true, size: v.size || 1, span: 40, must: true })); };
const zero = (g, L) => L.at('O', O, 225, 5, { span: 180, out: 1, color: C.ink });
/** from から turn だけ回る弧。先に矢じり */
const spin = (g, r, from, turn, color, w = 2.8) => { if (Math.abs(turn) < 1e-9) return; const a = rad(from), b = rad(from + turn), P = t => [r * Math.cos(t), r * Math.sin(t)], e = b - Math.min((b - a) * .6, 11 * g.u / g.kx / r); g.arc(O, r, a, e, { color, w }).arrow(P(e), P(b), { color, w }); };

const endOf = s => STEPS(s).length - 1;
/** z_k をかけた回数。段階1で1回、段階2で初めて 1 に戻るまで */
const times = s => { const F = M.first(s.n, s.k), a = prog(s.st, 1), b = prog(s.st, 2); return b > 0 ? 1 + (F - 1) * b : a; };
function drawOne(g, s) {
  const { n, z, deg } = S(s), x = times(s), m = Math.floor(x + 1e-9), P = M.path(n, s.k, Math.ceil(x - 1e-9)), a = 360 * s.k / n, now = P[m], L = placer(g), last = s.st >= 3;
  base(g, L); g.circle(O, 1, { color: C.gray, w: 1.8 }); L.arc(O, 1, 0, 360);
  if (n > 2) g.poly(z, { fill: C.main, fop: .07, color: C.main, w: 2, dash: true });
  for (let i = 1; i <= m; i++) if (P[i] !== P[i - 1]) { g.arrow(z[P[i - 1]], inner(z[P[i - 1]], z[P[i]], g, i === m ? 9 : 7), { color: C.max, w: i === m && !last ? 5 : 3.2, op: i === m || last ? 1 : .7, head: i === m && !last ? 4.6 : 5.4 }); L.seg(z[P[i - 1]], z[P[i]]); }
  if (x - m > .02 && s.k) { const p = z[P[m]], q = z[P[m + 1]], t = x - m; g.seg(p, [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], { color: C.max, w: 5 }); }
  if (m && s.k && s.st <= 2) { const p = P[m - 1]; g.seg(O, z[p], { color: C.accent, w: 1.8, dash: true }).seg(O, z[now], { color: C.accent, w: 1.8 }); L.seg(O, z[p]).seg(O, z[now]); spin(g, L.ang(`arg z_{${s.k}}`, O, .22, deg[p], a, .62, { color: C.accent, bold: true }), deg[p], a, C.accent); }
  const seen = new Set(m ? P.slice(1, m + 1) : []), f = j => { const on = seen.has(j); return { on, ring: j === s.k, t: (j ? `z_{${j}}` : '1') + (m > 1 && j === now ? `=z^{${m}}` : j === s.k && j ? '=z' : ''), color: on || !j ? C.max : j === s.k ? C.main : C.gray, size: j === now || !j ? 1.12 : 1 }; };
  z.forEach((q, j) => { const v = f(j); g.pt(q[0], q[1], { color: v.color, r: j === now ? 9.5 : 6.5, open: !v.on && j > 0 }); }); names(g, L, z, deg, f); zero(g, L);
}
/** 偏角 φ を n 回たして進む弧（1周をこえると外へずらす）。u：進み具合 */
function fan(g, L, n, phi, R, u) {
  const tot = n * phi, r = a => R * (.4 + .17 * a / 360), sweep = tot * u; if (tot < 1e-9) return;
  for (let j = 0; j < n; j++) { const a = j * phi, b = Math.min(sweep, a + phi); if (b - a < 1e-6) break; const c = j % 2 ? C.sub : C.accent, e = b - Math.min((b - a) * .5, 11 * g.u / g.kx / r(b) * 180 / Math.PI);
    if (b === a + phi || Math.abs(b - a - phi) < 1e-6) g.seg(O, M.polar(R * .92, b), { color: C.gray, w: 1.6, dash: true });
    g.param(t => M.polar(r(t), t), { from: a, to: e, color: c, w: 4 }); g.arrow(M.polar(r(e), e), M.polar(r(b), b), { color: c, w: 4, head: 4.4 });
    for (let t = a; t < b; t += 6) L.disc(M.polar(r(t), t), 5); }
  if (u === 1) for (let j = 0; j < (n < 5 ? n : 1); j++) { const m = (j + .5) * phi; L.at('φ', M.polar(r(m), m), m, 3 * g.u, { color: j % 2 ? C.sub : C.accent, bold: true, span: 40, out: 4 }); }
}
function drawAlpha(g, s) {
  const { n, z, deg, R } = S(s), L = placer(g), st = s.st, p = i => prog(st, i), end = st > 3, top = (Math.min(g.w, g.h) / 2 - 10) / g.kx, far = s.r > top - g.fs / g.kx, A = M.polar(far ? top : s.r, s.th), at1 = Math.abs(s.r - R) < 1e-9 && M.mod(s.th, 360) === 0;
  base(g, L); if (p(1) > 0) { g.circle(O, R, { color: C.gray, w: 2.4, op: p(1) }); L.arc(O, R, 0, 360, 1); }
  const poly = p(4), op = { color: C.gold, bold: true };
  if (poly > 0) { if (n > 2) g.poly(z, { fill: C.main, fop: .1 * poly, color: C.main, w: 3, op: poly }); else g.seg(z[0], z[1], { color: C.main, w: 3, op: poly }); z.forEach((q, j) => L.seg(q, z[(j + 1) % n])); }
  g.seg(O, A, { color: C.gold, w: 2.6, dash: true }); L.seg(O, A);
  // 段階2・3：偏角 φ を n 回たすと α の向きになる
  const j = st > 2 ? 1 : 0, shown = end ? n : st > 2 ? (p(3) === 1 ? 2 : 1) : st >= 2 ? 1 : 0;
  if (st > 1 && !end) { const u = p(2 + j), q = M.polar(R, deg[j]); g.seg(O, q, { color: C.accent, w: 3.4 }); L.seg(O, q); fan(g, L, n, deg[j], R, u); if (st >= 3) { g.arc(O, R, rad(deg[0]), rad(deg[1]), { color: C.max, w: 5.5 }); L.at('\\frac{360°}{n}', M.polar(R, (deg[0] + deg[1]) / 2), (deg[0] + deg[1]) / 2, 8 * g.u, { color: C.max, bold: true, span: 60, out: 5 }); } }
  if (end) { g.seg(O, z[0], { color: C.accent, w: 3 }); L.seg(O, z[0]); if (s.k) { g.seg(O, z[s.k], { color: C.max, w: 4.5 }); L.seg(O, z[s.k], 3); g.arc(O, R, rad(deg[0]), rad(deg[s.k]), { color: C.max, w: 5.5 }); } }
  const pop = i => end ? i < 2 || (p(4) * n > i) : i < shown, f = i => ({ t: at1 && !i ? 'z_{0}=α' : `z_{${i}}`, ring: end && i === s.k, color: end && i === s.k ? C.max : i ? C.main : C.accent, size: end && i === s.k ? 1.2 : 1 });
  z.forEach((q, i) => { if (pop(i)) g.pt(q[0], q[1], { color: f(i).color, r: end && i === s.k ? 10 : 7 }); }); if (!far && !at1) { g.pt(A[0], A[1], { color: C.gold, r: 6 }); L.disc(A, 8 * g.u); }
  const vis = z.map((q, i) => i).filter(pop); names(g, L, vis.map(i => z[i]), vis.map(i => deg[i]), f);
  if (!far) { if (!at1 || !vis.length) { if (at1) g.pt(A[0], A[1], { color: C.gold, r: 6 }); L.at('α', A, s.th, 9 * g.u, { ...op, span: 170, out: 4, must: true }); } }
  else { const q = [], w = wid('α の向き', g.fs), v = [Math.cos(rad(s.th)), -Math.sin(rad(s.th))]; for (let d = 0; d < 16; d++) for (const e of [1, -1]) { const k = 7 * g.u + Math.abs(v[1]) * w / 2 + Math.abs(v[0]) * g.fs * .5, l = top * g.kx - 6 - d * 4; q.push([g.X(0) + v[0] * l - e * v[1] * k, g.Y(0) + v[1] * l + e * v[0] * k, d + (e < 0 ? 1.5 : 0)]); } L.put('α の向き', q, op); }
  if (s.th && (st <= 1 || st === 4)) { const rr = L.ang('arg α', O, R * .24, 0, s.th, R * .9, op); spin(g, rr, 0, s.th, C.gold); L.arc(O, rr, 0, s.th); }
  zero(g, L);
}
/* 解の和：左に解の矢印、右にそれを1本ずつ順につないだもの。同じ目盛りで1枚にかく。L は半分の幅 */
const half2 = n => Math.max(1.45, .5 / Math.sin(Math.PI / n) + .36);
const tone = (j, n) => j === n - 1 && n % 3 === 1 ? C.sub : [C.max, C.main, C.min][j % 3];
function drawSum(g, s) {
  const { n, z, deg } = S(s), st = s.st, l = half2(n), L = placer(g), a = 1.38, ink = { color: C.ink, w: 1.6, head: 7 }, x = prog(st, 1) * n, done = Math.floor(x + 1e-9);
  g.arrow([-a, 0], [a, 0], ink).arrow([0, -a], [0, a], ink); L.seg([-a, 0], [a, 0], 1).seg([0, -a], [0, a], 1); g.circle(O, 1, { color: '#94a3b8', w: 1.4, dash: true });
  z.forEach((q, j) => { g.arrow(O, q, { color: tone(j, n), w: j < x ? 2.4 : 4, op: j < x ? .45 : 1 }); L.seg(O, q); });
  z.forEach((q, j) => L.at(`z_{${j}}`, q, deg[j], 5 * g.u, { color: tone(j, n), bold: true, span: 40, must: true })); zero(g, L);
  const D = [2 * l - .5, -.5 / Math.tan(Math.PI / n)], p = M.chain(z).map(q => [q[0] + D[0], q[1] + D[1]]);
  if (st > 2 && n > 2) g.poly(p.slice(0, n), { fill: C.gold, fop: .3 * prog(st, 3), color: 'none' });
  // つなぎ目で向きが変わる角
  const tu = prog(st, 2); if (tu > 0 && n > 2) for (let j = 1; j <= n; j++) { const v = p[j], e = [v[0] + z[j - 1][0] * .42 * tu, v[1] + z[j - 1][1] * .42 * tu]; g.seg(v, e, { color: C.gray, w: 1.8, dash: true }); if (tu === 1) g.arc(v, .2, rad(deg[j - 1]), rad(deg[j - 1] + 360 / n), { color: C.accent, w: 2.8 }); }
  if (tu === 1 && n > 2) { const v = p[1], b = rad(deg[0] + 180 / n); g.text(v[0], v[1], '\\frac{360°}{n}', { fixed: true, anchor: 'm', bold: true, color: C.accent, size: .85, dx: Math.cos(b) * 2.6 * g.fs, dy: -Math.sin(b) * 2.6 * g.fs }); }
  for (let j = 0; j < done; j++) { g.arrow(p[j], p[j + 1], { color: tone(j, n), w: 4 }); if (tu < 1 || n < 3) g.side(p[j], p[j + 1], `z_{${j}}`, { from: n === 2 ? [2 * l, j ? -1 : 1] : [2 * l, 0], color: tone(j, n), bold: true, gap: 6 * g.u }); }
  if (x > done + .01 && done < n) { const t = x - done, b = [p[done][0] * t, p[done][1] * t]; g.arrow(b, [b[0] + z[done][0], b[1] + z[done][1]], { color: tone(done, n), w: 4.6 }); } // 向きも長さも変えずに運ぶ
  if (x > 0) { g.pt(...p[0], { color: C.ink, r: 7 }); g.text(...p[0], '0', { fixed: true, anchor: 'm', dx: -g.fs * .9, dy: g.fs * .5, bold: true }); }
}
const STEPS = s => { const { n, k } = s, all = (c, q, t) => [q, ...Array(c).fill(t)], A = '\\alpha', d = M.gcd(n, k), l = k ? n * k / d : 0;
  if (isA(s)) return [`$z$ の絶対値と偏角 $\\varphi$ を、$${A}$ の絶対値と偏角から決める。`,
    `$z^n$ の絶対値は $|z|^n$。$|z|^n=|${A}|$ だから $|z|=\\sqrt[n]{|${A}|}$。どの解も、この半径の円の上にある。`,
    `$z^n$ の偏角は $\\varphi$ の $n$ 倍。$n\\varphi=\\arg${A}$ なら $\\varphi=\\dfrac{\\arg${A}}{n}$。これが $z_0$。`,
    `もう1周して $n\\varphi=\\arg${A}+360^\\circ$ でも、同じ $${A}$ になる。$\\varphi$ は $\\dfrac{360^\\circ}{n}$ だけ増える。これが $z_1$。`,
    `2周、3周…でも同じ。解は $\\dfrac{360^\\circ}{n}$ おきに $n$ 個並び、円を $n$ 等分する。$n$ 周分で $z_0$ にもどる。`];
  if (isS(s)) return n === 2 ? ['$z_0=1$ と $z_1=-1$ の矢印を、つなぐとどうなるか。', '$z_1$ の矢印を、向きと長さを変えずに運び、$z_0$ の先につなぐ。', '2本の矢印は、長さが同じで向きが反対。', '行って戻るので、出発点 $0$ に帰る。$z_0+z_1=0$'] : ['複素数の和は、矢印を順につないで求められる。全部の解をつなぐと、どこに着くか。', '矢印を、向きと長さを変えずに運び、$z_0,\\ z_1,\\ z_2,\\ \\cdots$ の順につなぐ。', `長さはどれも $1$。となりの解とは偏角が $\\dfrac{360^\\circ}{n}$ ちがうので、つなぎ目でいつも同じ角だけ曲がる。`, `$n$ 本でちょうど $360^\\circ$ 曲がり、正 $n$ 角形になって出発点 $0$ にもどる。$z_0+z_1+\\cdots+z_{n-1}=0$`];
  if (!k) return all(4, '$z=z_k$ を何回かけると $1$ になるか。', '$k=0$ のとき $z=z_0=1$。1回で $1$ なので $m=1$。');
  return ['$z=z_k$ を何回かけると、初めて $1$ にもどるか。', `$z$ の偏角は $\\dfrac{360^\\circ}{n}$ の $k$ 個分。$z$ を1回かけると、頂点を $k$ 個進む。いまは $${k}$ 個。`, `$m$ 回かけると、$km$ 個進む。$1$ にもどるのは、$km$ が $n$ の倍数（ちょうど何周か）になったとき。`,
    `初めてもどるのは、$km$ が $k$ と $n$ の最小公倍数のとき。$${k}$ と $${n}$ なら $${l}$ 個（$${l / n}$ 周）で、$m=\\dfrac{${l}}{${k}}=${l / k}$`, `$k,\\ n$ の最大公約数を $d$ とすると、最小公倍数は $\\dfrac{kn}{d}$。これを $k$ でわって $m=\\dfrac nd$`];
};
MA.define({
  id: 'mC-roots-unity', subject: 'C', unit: '複素数平面',
  title: '1 の n 乗根と正多角形',
  lead: '$z^n=\\alpha$ の解が円を $n$ 等分する理由を、絶対値と偏角から順に確かめる。',
  problem: s => isA(s) ? '$n$ は $2$ 以上の整数、$\\alpha$ は $0$ でない複素数とする。方程式 $z^n=\\alpha$ を解け。'
    : `$z^n=1\\ (n\\geqq 2)$ の解を、$0^\\circ$ 以上 $360^\\circ$ 未満の偏角が小さい順に $z_0,\\,z_1,$ $\\cdots,\\,z_{n-1}$ とする。${isS(s) ? '$z_0+z_1+\\cdots+z_{n-1}$ を求めよ。' : '$z=z_k$ のとき、$z^m=1$ となる最小の自然数 $m$ を求めよ。'}`,
  vary: s => isA(s) ? '$n$（$2$〜$12$）、解の番号 $k$、$|\\alpha|$（$1$〜$16$）、$\\arg\\alpha$（$0^\\circ$〜$360^\\circ$）' : isS(s) ? '$n$ を $2$ から $12$ まで' : '$n$（$2$〜$12$）、解の番号 $k$',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '問い', init: 'alpha', options: [['alpha', '$z^n=\\alpha$'], ['one', '$z^m=1$'], ['sum', '解の和']], onset: v => ({ st: 0, ...(v === 'alpha' ? { n: 3, k: 0 } : v === 'one' ? { n: 8, k: 3 } : { n: 5 }) }) },
    { key: 'st', type: 'step', init: 0, ms: 2400, steps: STEPS },
    { key: 'n', label: '$n$', name: 'n', min: 2, max: 12, step: 1, init: 3, marks: [3, 4, 6, 8, 12] },
    { key: 'k', label: '解の番号 $k$', name: 'k', min: 0, max: 11, step: 1, init: 0, marks: [0, 3, 6, 9], when: s => isO(s) || isA(s) && s.st >= 4 },
    { key: 'r', label: '$|\\alpha|$', name: 'αの大きさ', min: 1, max: 16, step: 1, init: 8, marks: [1, 4, 8, 16], when: isA },
    { key: 'th', label: '$\\arg\\alpha$', name: 'αの偏角', min: 0, max: 360, step: 15, init: 90, marks: [0, 90, 180, 270, 360], show: v => v + DEG, when: isA }
  ],
  normalize: s => ({ k: Math.min(s.k, s.n - 1) }),
  layout: 'row', thumb: { mode: 'one', n: 8, k: 3, st: 4 }, thumbPlot: 0,
  plots: [
    { ratio: .88, when: isO, view: { x: [-1.62, 1.62], y: [-1.36, 1.36], equal: true, pad: [8, 8, 8, 8] }, draw: drawOne,
      handles: s => { const q = S(s).z[s.k]; return [{ x: q[0], y: q[1], name: '解の番号', move: (x, y, t) => ({ k: M.nearest(x, y, t.n) }) }]; } },
    { ratio: .88, when: isA, draw: drawAlpha, // 目盛りは n だけで決める（|α| を変えると円の大きさが変わって見える）
      view: (s, w, h) => { const f = 1.05 * MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), L = 16 ** (1 / s.n) * Math.min(w, h) / (Math.min(w, h) - 2 * (RING + 12 + 1.4 * f)); return { x: [-L, L], y: [-L, L], equal: true, pad: [8, 8, 8, 8] }; },
      handles: s => { const q = S(s).z[s.k]; return s.st < 4 ? [] : [{ x: q[0], y: q[1], name: '解の番号', move: (x, y, t) => ({ k: M.nearest(x, y, t.n, t.th) }) }]; } },
    { ratio: .56, when: isS, title: '解 $z_0,\\ z_1,\\ \\cdots$（左）と、それを順につないだ矢印（右）', view: s => { const l = half2(s.n); return { x: [-l, 3 * l], y: [-l, l], equal: true, pad: [4, 4, 4, 4] }; }, draw: drawSum }
  ],
  table: (s, on) => {
    if (s.st < endOf(s)) return null;
    const o = S(s), near = v => `${Math.abs(v - MA.round(v, 3)) < 1e-9 ? '' : '約 '}$${num(v, 3)}$`;
    if (isA(s)) { const d = o.deg[s.k]; return { rows: [
      [`$|z_{${s.k}}|$`, { calc: 'R', label: `$\\sqrt[${s.n}]{${s.r}}$`, value: near(o.R) }],
      [`$\\arg z_{${s.k}}$`, { calc: 'A', label: `$\\dfrac{${s.th}^\\circ+360^\\circ\\times ${s.k}}{${s.n}}$`, value: `${degEq(d) === '=' ? '' : '約 '}$${ang(d)}$` }]],
      note: on('R') && on('A') ? `$z_{${s.k}}${val(o.R ** 2, d, o.z[s.k])}$` : '' }; }
    if (isS(s)) return null;
    const d = M.gcd(s.n, s.k);
    return { rows: [
      ['初めて $1$ に戻る $m$', { calc: 'm', label: '$m$', value: `$${M.first(s.n, s.k)}$`, ask: 'を数える' }],
      ['$n$ と $k$ の最大公約数 $d$', { calc: 'd', label: '$d$', value: `$${d}$` }], [`$n=${s.n}$ を $d$ でわる`, { calc: 'q', label: '$\\dfrac{n}{d}$', value: `$${s.n / d}$` }]],
      note: ['m', 'd', 'q'].every(on) ? '$m=\\dfrac{n}{d}$ が成り立つ。' : '' };
  },
  readout: s => isA(s) ? [['いまの $\\alpha$', `$\\alpha${val(s.r ** 2, s.th, M.polar(s.r, s.th))}$`, C.gold]] : [],
  points: [
    '$z^n=1$ の解：$z_k=\\cos\\dfrac{360^\\circ k}{n}+i\\sin\\dfrac{360^\\circ k}{n}$。単位円を $n$ 等分する点。',
    '$n$ と $k$ の最大公約数を $d$ とすると、$z_k$ は $\\dfrac{n}{d}$ 乗で初めて $1$ になる。',
    '$z^n=\\alpha$ の解：$|z|=\\sqrt[n]{|\\alpha|}$、偏角 $\\dfrac{\\arg\\alpha+360^\\circ k}{n}$（$k=0,\\ 1,\\ \\cdots,\\ n-1$）。',
    '$z^n=1$ の解の和は $0$（$n\\geqq 2$）。'
  ],
  exercises: [
    { level: '基本', q: '$w=\\cos50^\\circ+i\\sin50^\\circ$ とする。$w^m=1$ となる最小の自然数 $m$ を求めよ。', hint: '$50^\\circ\\times m$ が $360^\\circ$ の倍数になればよい。',
      a: '$50m$ が $360$ の倍数、つまり $5m$ が $36$ の倍数。$5$ と $36$ は互いに素なので、最小の $m$ は $36$（5周して戻る）。' },
    { level: '基本', q: '方程式 $z^6=64$ を解き、解を $a+bi$ の形で表せ。', hint: '半径は $\\sqrt[6]{64}$。偏角は $60^\\circ$ おき。',
      a: '半径は $2$、偏角は $0^\\circ,60^\\circ,120^\\circ,180^\\circ,240^\\circ,300^\\circ$。<br>$z=\\pm2,\\ \\ 1\\pm\\sqrt3\\,i,\\ \\ -1\\pm\\sqrt3\\,i$' },
    { level: '標準', q: '方程式 $z^3=-27i$ を解き、解を $a+bi$ の形で表せ。', hint: '$-27i$ の絶対値は $27$、偏角は $270^\\circ$。',
      a: '半径は $3$、偏角は $\\dfrac{270^\\circ+360^\\circ\\times k}{3}=90^\\circ,\\ 210^\\circ,\\ 330^\\circ$。<br>$z=3i,\\ \\ -\\dfrac{3\\sqrt3}{2}-\\dfrac32i,\\ \\ \\dfrac{3\\sqrt3}{2}-\\dfrac32i$' },
    { level: '標準', q: '方程式 $z^4=-8+8\\sqrt3\\,i$ を解け。また、解を頂点とする四角形の面積を求めよ。', hint: '$|-8+8\\sqrt3\\,i|=16$。四角形は円に内接する正方形。',
      a: '$-8+8\\sqrt3\\,i=16(\\cos120^\\circ+i\\sin120^\\circ)$ より、半径 $2$、偏角 $30^\\circ,120^\\circ,210^\\circ,300^\\circ$。<br>$z=\\pm(\\sqrt3+i),\\ \\ \\pm(1-\\sqrt3\\,i)$<br>対角線の長さが $4$ の正方形なので、面積は $\\dfrac12\\times4\\times4=8$。' },
    { level: '発展', q: '$z=\\cos72^\\circ+i\\sin72^\\circ$ とする。<br>(1) $z+\\dfrac1z$ の値を求め、$\\cos72^\\circ$ を求めよ。<br>(2) $(1-z)(1-z^2)(1-z^3)(1-z^4)$ の値を求めよ。', hint: '(1) $1+z+z^2+z^3+z^4=0$ を $z^2$ でわる。(2) $x^4+x^3+x^2+x+1$ を因数分解した形に $x=1$ を代入する。',
      a: '(1) $z^5=1,\\ z\\neq1$ より $1+z+z^2+z^3+z^4=0$。$z^2$ でわり $t=z+\\dfrac1z$ とおくと $t^2+t-1=0$。$t=2\\cos72^\\circ>0$ なので $t=\\dfrac{-1+\\sqrt5}{2}$、$\\cos72^\\circ=\\dfrac{\\sqrt5-1}{4}$。<br>(2) $z,z^2,z^3,z^4$ は $x^4+x^3+x^2+x+1=0$ の4つの解なので、$x^4+x^3+x^2+x+1=(x-z)(x-z^2)(x-z^3)(x-z^4)$。$x=1$ を代入して、値は $5$。' }
  ]
});
})();
