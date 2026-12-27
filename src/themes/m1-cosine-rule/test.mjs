import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: T0, MA } = load('m1-cosine-rule');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), D = Math.PI / 180, sq = Math.sqrt;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), polar = (r, t) => [r * Math.cos(t * D), r * Math.sin(t * D)];
/** 別の方法：座標だけから、外積と内積の向きで角を測る */
const measure = (V, P, Q) => { const u = [P[0] - V[0], P[1] - V[1]], v = [Q[0] - V[0], Q[1] - V[1]]; return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) / D; };
const shoe = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
/** 別の方法：3辺から2円の交点で三角形を作る。P=(0,0), Q=(pq,0), R */
const sss = (pq, qr, rp) => { const x = (pq * pq + rp * rp - qr * qr) / (2 * pq); return [[0, 0], [pq, 0], [x, sq(rp * rp - x * x)]]; };
const all = fn => { for (const t of MA.range(10, 170, 5)) for (let b = 3; b <= 8; b++) for (let c = 3; c <= 8; c++) fn(m.tri(t, b, c), t, b, c, `A=${t} b=${b} c=${c}`); };
test('a², 3つの角が座標の距離・角と一致（全目盛り）', () => all((r, t, b, c, at) => {
  const w = 37, B = polar(c, w), C = polar(b, w + t), A = [0, 0]; // 図とは別の向きに置いて測る
  near(r.a2, dist(B, C) ** 2, 1e-9, at); near(r.a, dist(r.B, r.C), 1e-9, at); near(r.S - r.a2, r.d, 1e-9, at);
  near(r.angB, measure(B, C, A), 1e-6, at); near(r.angC, measure(C, A, B), 1e-6, at); near(r.angB + r.angC + t, 180, 1e-6, at);
}));
test('正方形の面積（座標の多角形の面積）が a², b², c² で、三角形と重ならない', () => all((r, t, b, c, at) => {
  const q = m.squares(r); near(shoe(q.a), r.a2, 1e-8, at); near(shoe(q.b), b * b, 1e-8, at); near(shoe(q.c), c * c, 1e-8, at);
  const f = m.frame(b, c), g = [(r.A[0] + r.B[0] + r.C[0]) / 3, (r.A[1] + r.B[1] + r.C[1]) / 3];
  for (const k of 'abc') { const [P, Q, R] = q[k], side = X => (Q[0] - P[0]) * (X[1] - P[1]) - (Q[1] - P[1]) * (X[0] - P[0]); assert.ok(side(g) * side(R) < 0, at); q[k].forEach(p => assert.ok(p[0] >= f.x[0] - 1e-9 && p[0] <= f.x[1] + 1e-9 && p[1] >= f.y[0] - 1e-9 && p[1] <= f.y[1] + 1e-9, at)); }
}));
test('垂線で三平方の定理を2回使った値と一致', () => all((r, t, b, c, at) => { near(dist(r.C, r.H) ** 2 + dist(r.H, r.B) ** 2, r.a2, 1e-9, at); near(dist(r.C, r.H) ** 2 + dist(r.H, r.A) ** 2, b * b, 1e-9, at); }));
test('場合分けは角の大きさどおり。三角形の形は最大の角で決まる', () => { const seen = new Set(); all((r, t, b, c, at) => {
  assert.equal(r.kind, t < 90 ? 'acute' : t > 90 ? 'obtuse' : 'right', at); assert.equal(Math.sign(+(b * b + c * c - r.a2).toFixed(9)), Math.sign(90 - t), at);
  const g = [t, measure(r.B, r.C, r.A), measure(r.C, r.A, r.B)], M = Math.max(...g), sh = Math.abs(M - 90) < 1e-6 ? 'right' : M > 90 ? 'obtuse' : 'acute'; assert.equal(r.shape, sh, at); if (sh !== 'acute') assert.equal(r.big, 'ABC'[g.indexOf(M)], at); seen.add(sh + r.big);
  assert.equal(T0.cases({ t, b, c }).filter(i => i.on).length, 1); }); assert.equal(seen.size, 7); });
test('発問の答えの数値', () => { const f = (t, b = 5, c = 8) => dist(polar(b, t), [c, 0]) ** 2; near(f(20) - f(10), 3.6, .05); near(f(95) - f(85), 13.9, .05); near(f(60), 49, 1e-9); near(f(120), 129, 1e-9); near(f(60, 8, 3), 49, 1e-9); assert.ok(measure([3, 0], [0, 0], polar(8, 60)) > 90);
  let best = 0, w = 0; for (let t = 5; t < 175; t += 5) { const d = f(t + 5) - f(t); if (d > best) { best = d; w = t; } } assert.ok(w === 85 || w === 90); });
test('練習1 a=√5', () => near(dist(polar(3, 45), [2 * sq(2), 0]), sq(5), 1e-12));
test('練習2 A=120°', () => { const [A, B, C] = sss(3, sq(19), 2); near(measure(A, B, C), 120, 1e-9); });
test('練習3 鈍角三角形になる x', () => { for (let i = 1; i <= 1200; i++) { const x = i / 100, ok = x > 2 && x < 10; let ob = false; if (ok) { const [P, Q, R] = sss(4, 6, x); ob = Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)) > 90 + 1e-9; } assert.equal(ob, (x > 2 && x < 2 * sq(5)) || (x > 2 * sq(13) && x < 10), `x=${x}`); }
  for (const x of [2 * sq(5), 2 * sq(13)]) { const [P, Q, R] = sss(4, 6, x); near(Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)), 90, 1e-6); } });
test('練習4 cosB=11/14, AM=√21', () => { const [B, C, A] = sss(8, 5, 7); near(Math.cos(measure(B, C, A) * D), 11 / 14, 1e-12); near(dist(A, [4, 0]), sq(21), 1e-12); });
test('練習5 B=60°, AC=√31', () => { // 別の方法：円の半径を二分法で探し、4つの弦の中心角の和が360°になるように円周上へ並べる
  const L = [5, 6, 5, 1], ce = r => L.map(l => 2 * Math.asin(l / 2 / r)), sum = r => ce(r).reduce((x, y) => x + y, 0); let lo = 3, hi = 20; for (let i = 0; i < 200; i++) { const r = (lo + hi) / 2; sum(r) > 2 * Math.PI ? lo = r : hi = r; }
  let th = 0; const p = [[lo, 0]]; for (const w of ce(lo)) { th += w; p.push([lo * Math.cos(th), lo * Math.sin(th)]); } near(dist(p[4], p[0]), 0, 1e-9); near(measure(p[1], p[0], p[2]), 60, 1e-7); near(dist(p[0], p[2]), sq(31), 1e-9); });
