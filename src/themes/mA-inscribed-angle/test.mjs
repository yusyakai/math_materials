import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mA-inscribed-angle');
const D = 180 / Math.PI, near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), par = k => t.params.find(p => p.key === k), all = k => MA.range(par(k).min, par(k).max, par(k).step);
/** 別の方法：座標だけから角を求める。内積（acos）と、外積・内積（atan2）の2通り */
const dot = (X, A, B) => { const a = Math.hypot(A[0] - X[0], A[1] - X[1]), b = Math.hypot(B[0] - X[0], B[1] - X[1]); return Math.acos(Math.max(-1, Math.min(1, ((A[0] - X[0]) * (B[0] - X[0]) + (A[1] - X[1]) * (B[1] - X[1])) / a / b))) * D; };
const cross = (X, A, B) => { const p = [A[0] - X[0], A[1] - X[1]], q = [B[0] - X[0], B[1] - X[1]]; return Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]) * D; };
const plus = (P, u) => [P[0] + u[0], P[1] + u[1]];
test('円周上：全目盛りで、座標から計算した角と中心角の半分が一致', () => {
  const seen = new Set();
  for (const c of all('c')) for (const p of all('p')) { const r = m.on(c, p), msg = `c=${c} p=${p}`; seen.add(r.w);
    near(Math.hypot(...r.P), 3, 1e-9, msg); if (c <= 180) near(dot([0, 0], r.A, r.B), c, 1e-5, msg); else near(360 - dot([0, 0], r.A, r.B), c, 1e-5, msg);
    near(dot(r.P, plus(r.P, r.u), plus(r.P, r.v)), c / 2, 1e-5, '赤紫の角 ' + msg);
    const side = Math.sign(r.P[1] - r.A[1]); // 弦ABの上か下か
    if (r.apb === null) { near(Math.abs(r.P[1] - r.A[1]), 0, 1e-9, msg); const tan = r.w === 'A' ? r.u : r.v; near(tan[0] * r.P[0] + tan[1] * r.P[1], 0, 1e-9, '接線は半径に垂直 ' + msg); }
    else { near(dot(r.P, r.A, r.B), r.apb, 2e-5, msg); near(Math.abs(cross(r.P, r.A, r.B)), r.apb, 1e-6, msg); assert.equal(r.w, side > 0 ? 'up' : 'arc', msg); if (r.w === 'arc') near(dot(r.Q, r.A, r.B) + dot(r.P, r.A, r.B), 180, 1e-4, '対角の和 ' + msg); } }
  assert.deepEqual([...seen].sort(), ['A', 'B', 'arc', 'up']);
});
test('A の前後と B の前後で、赤紫の角の辺の向きがつながる（接線が極限）', () => { for (const c of all('c')) { const b = c > 180 ? 360 - c : -c; for (const [x, k] of [[0, 'u'], [b, 'v']]) for (const e of [1e-4, -1e-4]) { const q = m.on(c, x)[k], r = m.on(c, x + e)[k]; near(Math.hypot(q[0] - r[0], q[1] - r[1]), 0, 1e-4, `c=${c} ${k}`); } } });
test('直径のとき90°、P が A・B に重なる目盛りがある', () => { assert.equal(m.on(180, 50).apb, 90); assert.equal(m.on(180, -50).apb, 90); for (const p of [180, -180]) assert.equal(m.where(180, p), 'B'); for (const c of all('c')) assert.equal(all('p').filter(p => m.where(c, p) === 'B').length, c === 180 ? 2 : 1); });
test('円の内と外：大小と差の大きさ', () => { for (const c of all('e')) for (const f of all('f')) for (const k of all('k')) { const r = m.off(c, f, k), msg = `c=${c} f=${f} k=${k}`, v = dot(r.P, r.A, r.B), d = Math.hypot(...r.P) - 3;
  near(Math.hypot(...r.Q), 3, 1e-9, msg); near(v, r.apb, 1e-5, msg); assert.ok(r.P[1] > r.A[1], msg); if (r.w === 'on') near(d, 0, 1e-9, msg); else { assert.equal(r.w, d < 0 ? 'in' : 'out', msg); assert.ok(d < 0 ? v > c / 2 + .01 : v < c / 2 - .01, msg); }
  near(Math.abs(v - c / 2), dot(r.A, r.P, r.Q) + dot(r.B, r.P, r.Q), 1e-4, '差 ' + msg); } });
test('点Pを直接動かしても同じ場所にもどる', () => { const h = t.plots[0].handles; for (const c of all('c')) for (const p of all('p')) { const s = { ...MA.initState(t), c, p }, q = h(s)[0], n = q.move(q.x, q.y).p, b = c > 180 ? 360 - c : -c, d = ((n - p) % 360 + 540) % 360 - 180; assert.ok(d === 0 || (Math.abs(d) <= 2 && (n === 0 || n === b)), `${c} ${p} ${n}`); } });
const P = d => [Math.cos(d / D), Math.sin(d / D)];
test('練習1 73°と107°', () => { for (const x of [150, 200, 300]) near(dot(P(x), P(0), P(146)), 73, 1e-6, x); for (const x of [10, 70, 140]) near(dot(P(x), P(0), P(146)), 107, 1e-6, x); });
test('練習2 x=30, D=115°', () => { // B を0°、D を角Aの2倍の位置に置く。Cは弧BDの上、Aは残りの弧の上
  const set = (x, g) => { const Dd = 2 * (3 * x + 10), B = P(0), E = P(Dd), C = P(g), A = P(g + 2 * (x + 35)); return [dot(A, B, E), dot(B, A, C), dot(C, B, E), dot(E, A, C)]; };
  assert.deepEqual([...MA.range(1, 50, .5)].filter(x => Math.abs(set(x, 3 * x)[2] - (2 * x + 20)) < 1e-6), [30]); for (const g of [80, 120]) set(30, g).forEach((v, i) => near(v, [100, 65, 80, 115][i], 1e-6, 'ABCD'[i])); });
test('練習3 頂角76°、接線は底辺に平行', () => { const f = v => { const A = [0, 1], B = P(270 - v), C = P(270 + v); return [dot(A, [-1, 1], B), dot(A, B, C), B[1] - C[1]]; }; let a = 1, b = 179; for (let i = 0; i < 60; i++) { const k = (a + b) / 2; f(k)[0] < 52 ? b = k : a = k; } const r = f(a); near(r[0], 52, 1e-6, '接線'); near(r[1], 76, 1e-5, 'BAC'); near(r[2], 0, 1e-9, '平行'); });
test('練習4 111°（円を使わず座標で点を決める）', () => { const B = [0, 0], C = [1, 0]; for (const b of [50, 70, 95]) { const l = Math.sin((180 - 41 - b) / D) / Math.sin(41 / D), A = [l * Math.cos(b / D), l * Math.sin(b / D)], th = Math.atan2(-A[1], 1 - A[0]) + 28 / D, E = k => [A[0] + k * Math.cos(th), A[1] + k * Math.sin(th)];
  let hi = 60, lo = 0, best = 0; for (const k of MA.range(.01, 5, .01)) if (dot(E(k), B, C) > best) { best = dot(E(k), B, C); lo = k; } assert.ok(best > 41); for (let i = 0; i < 80; i++) { const k = (lo + hi) / 2; dot(E(k), B, C) > 41 ? lo = k : hi = k; } near(dot(C, B, E(lo)), 111, 1e-5, `B=${b}`); } });
test('練習5 (0,4) で最大', () => { let best = [0, 0]; for (const y of MA.range(.01, 40, .01)) { const v = dot([0, y], [2, 0], [8, 0]); if (v > best[1]) best = [y, v]; } near(best[0], 4, .011, 'y'); for (const [x, y] of [[2, 0], [8, 0], [0, 4]]) near(Math.hypot(x - 5, y - 4), 5, 0, '円の上'); for (const y of MA.range(.1, 40, .1)) if (y !== 4) assert.ok(Math.hypot(5, y - 4) > 5, `外側 ${y}`); });
