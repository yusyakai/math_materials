import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('mA-power-point');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const ds = MA.range(0, 5, .1), ths = MA.range(-90, 90, 1);
/** 別の方法：円周上の点を t で動かし、直線 P・向きdeg からの符号つき距離が0になる所を二分法で探す */
const hits = (d, deg, r = 3, n = 720) => { const a = deg * Math.PI / 180, F = t => (r * Math.cos(t) - d) * Math.sin(a) + r * Math.sin(t) * Math.cos(a), out = [];
  for (let i = 0; i < n; i++) { let lo = (i + .137) / n * 2 * Math.PI, hi = (i + 1.137) / n * 2 * Math.PI, fl = F(lo); if (fl * F(hi) >= 0) continue; for (let k = 0; k < 50; k++) { const c = (lo + hi) / 2; if (fl * F(c) > 0) lo = c; else hi = c; } out.push([r * Math.cos(lo), r * Math.sin(lo)]); } return out; };
test('A,B が円周の走査で求めた交点と一致', () => { let c = 0; for (const d of ds.filter((_, i) => i % 5 === 0)) for (const th of ths.filter((_, i) => i % 5 === 0)) { const l = m.line(d, th), h = hits(d, l.deg); if (l.kind === 2) { assert.equal(h.length, 2, `${d},${th}`); const g = [l.A, l.B].map(p => Math.min(...h.map(q => dist(p, q)))); near(Math.max(...g), 0, 1e-9, `${d},${th}`); c++; } else if (l.kind === 0) assert.equal(h.length, 0, `${d},${th}`); } assert.ok(c > 300); });
test('積が一定で |OP²−r²|：全目盛りで、交点の座標（垂線と三平方）から測った積と一致', () => {
  for (const d of ds) for (const th of ths) { const l = m.line(d, th), P = [d, 0], h = Math.abs(d * Math.sin(l.deg * Math.PI / 180)); near(l.dist, h, 1e-12, 'OH');
    if (!l.kind) { assert.ok(h > 3); assert.equal(l.PA, undefined); continue; }
    const half = Math.sqrt(Math.max(0, 9 - h * h)), OH = Math.sqrt(Math.max(0, d * d - h * h)), pq = [Math.abs(OH - half), OH + half].sort((a, b) => a - b), e = l.kind === 1 ? 2e-7 : 1e-7;
    near(Math.min(l.PA, l.PB), pq[0], e, `短い方 ${d},${th}`); near(Math.max(l.PA, l.PB), pq[1], e, `長い方 ${d},${th}`);
    near(dist(P, l.A) * dist(P, l.B), Math.abs((d - 3) * (d + 3)), 1e-9, `積 ${d},${th}`); near(l.prod, m.power(d), 1e-9, '積の表示');
    for (const p of [l.A, l.B]) near(Math.hypot(...p), 3, 1e-9, '円周上');
    const dot = (l.A[0] - d) * (l.B[0] - d) + l.A[1] * l.B[1]; if (d < 2.95) assert.ok(dot < 0, '内部は反対側'); if (d > 3.05) assert.ok(dot > 0, '外部は同じ側'); if (d === 3) near(dot, 0, 1e-9, '円周上は一方がP'); } });
test('外部の点からの接線：どの位置でも両側に1つずつ目盛りがあり、直角三角形から求めた長さと一致', () => {
  for (const d of ds.filter(d => d > 3)) { const T = [...ths].filter(t => m.line(d, t).kind === 1); assert.equal(T.length, 2, `d=${d}`); assert.equal(T[0], -T[1]);
    for (const t of T) { const l = m.line(d, t); near(l.PA, Math.sqrt(d * d - 9), 1e-9, 'PT'); near(l.PA, l.PB, 1e-12, 'PA=PB'); near(l.A[0] * (l.A[0] - d) + l.A[1] * l.A[1], 0, 1e-9, 'OT⊥PT'); } }
  near(m.line(5, 37).PA, 4, 1e-12, 'd=5'); assert.equal(m.line(5, 38).kind, 0); assert.equal(m.line(5, 36).kind, 2); });
test('境目：中心・円周上・円周上の接線', () => { for (const t of ths) near(m.line(0, t).prod, 9, 1e-12, '中心'); assert.equal(m.pos(3), 1); assert.equal(m.pos(2.9), 0); assert.equal(m.pos(3.1), 2); assert.equal(m.line(3, 90).kind, 1); assert.equal(m.line(3, 89).kind, 2); assert.equal(m.line(3, 40).PA, 0); });
const ang = (v, p, q) => { const a = Math.atan2(p[1] - v[1], p[0] - v[0]) - Math.atan2(q[1] - v[1], q[0] - v[0]); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
test('△PAC∽△PDB：座標から測った角と3辺の比', () => { let c = 0; for (const d of ds) for (const th of ths) { const t = m.pair(d, th), P = [d, 0]; assert.equal(t.b.kind, 2); assert.equal(t.ok, d !== 3 && t.a.kind > 0 && th !== -25, `${d},${th}`); if (!t.ok) continue; c++; const { A, B } = t.a, k = dist(P, A) / dist(P, t.D);
  near(ang(A, P, t.C), ang(t.D, P, B), 1e-7, `角 ${d},${th}`); near(ang(P, A, t.C), ang(P, t.D, B), 1e-7, '頂角'); near(dist(P, t.C) / dist(P, B), k, 1e-7, '比'); near(dist(A, t.C) / dist(t.D, B), k, 1e-6, '比3'); } assert.ok(c > 5000); });
/** 3点を通る円 */
const circ = (a, b, c) => { const D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), q = p => p[0] ** 2 + p[1] ** 2, o = [(q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / D, (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / D]; return { o, r: dist(o, a) }; };
const pol = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
/** 原点から向きtへ、円に当たるまで刻んで進み（距離fromから）、二分法で詰める */
const march = ({ o, r }, t, from) => { const F = x => dist(pol(x, t), o) - r; let x = from; while (F(x) * F(x + .01) > 0) { x += .01; assert.ok(x < 100); } let lo = x, hi = x + .01; for (let i = 0; i < 50; i++) { const c = (lo + hi) / 2; F(lo) * F(c) > 0 ? lo = c : hi = c; } return lo; };
test('練習1 PD=8（座標で円をかいて測る）', () => { for (const t of [.6, 1.2, 2.3]) near(march(circ([-4, 0], [6, 0], pol(3, t)), t + Math.PI, .005), 8, 1e-8, t); });
test('練習2 CD=5（座標で円をかいて測る）', () => { for (const t of [.3, .7, 1.1]) near(march(circ([3, 0], [12, 0], pol(4, t)), t, 4.05) - 4, 5, 1e-8, t); });
/** 半径r, OP=d の円で、向きを二分法で動かし条件 g(近い方,遠い方)=0 を満たす PA を探す */
const turnTo = (r, d, lo, hi, g) => { const at = a => { const h = hits(d, a, r, 1440).map(p => dist(p, [d, 0])).sort((x, y) => x - y); return h; }, G = a => g(...at(a)); const s = Math.sign(G(lo)); assert.ok(s * G(hi) < 0); for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; Math.sign(G(c)) === s ? lo = c : hi = c; } return at(lo); };
test('練習3 PA=6, PT=6√2', () => { const [a, b] = turnTo(7, 11, 1, 39, (a, b) => b - 2 * a); near(a, 6, 1e-6, 'PA'); near(b - a, 6, 1e-6, 'AB'); let T = Infinity; for (let i = 0; i <= 20000; i++) { const t = i / 20000 * Math.PI, p = pol(7, t), e = Math.abs(p[0] * (p[0] - 11) + p[1] * p[1]); if (e < T) { T = e; var PT = dist(p, [11, 0]); } } near(PT, 6 * Math.SQRT2, 1e-3, 'PT'); });
test('練習4 PA=6', () => { const [a, b] = turnTo(8, 4, 5, 89, (a, b) => a + b - 14); near(a, 6, 1e-6, 'PA'); near(b, 8, 1e-6, 'PB'); });
test('練習5 ST=12（A,B を通りx軸に接する2円を作って測る）', () => { for (const t of [.8, 1.2, 1.7]) { const A = pol(4, t), B = pol(9, t), F = x => { const c = [x, 0], o = circ(A, B, c); return o.o[0] - x; }; // 接点なら中心の真下
  const roots = []; for (let x = -20.003; x < 20; x += .01) { const p = F(x), q = F(x + .01); if (Math.abs(x) > .1 && p * q < 0 && Math.abs(p) + Math.abs(q) < 1) { let lo = x, hi = x + .01; for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; F(lo) * F(c) > 0 ? lo = c : hi = c; } roots.push(lo); } } assert.equal(roots.length, 2, String(roots)); near(roots[1] - roots[0], 12, 1e-6, 'ST'); } });
