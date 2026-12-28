import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mA-power-point');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const prm = k => { const p = t.params.find(x => x.key === k); return MA.range(p.min, p.max, p.step); }, ds = prm('d'), bs = prm('b');
/** 別の方法：円周上の点を t で動かし、直線 P・向きdeg からの符号つき距離が0になる所を二分法で探す */
const hits = (d, deg, r = 3, n = 720) => { const a = deg * Math.PI / 180, F = t => (r * Math.cos(t) - d) * Math.sin(a) + r * Math.sin(t) * Math.cos(a), out = [];
  for (let i = 0; i < n; i++) { let lo = (i + .137) / n * 2 * Math.PI, hi = (i + 1.137) / n * 2 * Math.PI, fl = F(lo); if (fl * F(hi) >= 0) continue; for (let k = 0; k < 50; k++) { const c = (lo + hi) / 2; if (fl * F(c) > 0) lo = c; else hi = c; } out.push([r * Math.cos(lo), r * Math.sin(lo)]); } return out; };
const bOf = b => [3 * Math.cos(b * Math.PI / 180), 3 * Math.sin(b * Math.PI / 180)], toDeg = (P, Q) => Math.atan2(Q[1] - P[1], -(Q[0] - P[0])) * 180 / Math.PI;
/** 円の走査で見つけた2点が、p,q と（順番を問わず）一致する */
const both = (h, p, q, msg) => { assert.equal(h.length, 2, msg); near(Math.min(Math.max(dist(h[0], p), dist(h[1], q)), Math.max(dist(h[0], q), dist(h[1], p))), 0, 1e-7, msg); };
test('A,B と C,D が、円周の走査で求めた直線と円の交点と一致（全目盛り）', () => { let c = 0; for (const d of ds) { const P = [d, 0], s = m.second(d); both(hits(d, toDeg(P, bOf(m.BD))), s.C, s.D, `CD ${d}`);
  for (const b of bs) { const l = m.line(d, b); if (l.touch) continue; near(dist(l.B, bOf(b)), 0, 1e-12, 'Bは目盛りの位置'); if (dist(l.A, l.B) < .02) continue; both(hits(d, toDeg(P, bOf(b))), l.A, l.B, `${d},${b}`); c++; } } assert.ok(c > 1500, String(c)); });
test('積は B の位置によらず |OP²−r²|、PC・PD とも等しい：垂線の足と三平方で測った長さと一致（全目盛り）', () => {
  for (const d of ds) { const P = [d, 0], s = m.second(d), want = Math.abs((d - 3) * (d + 3)); near(dist(P, s.C) * dist(P, s.D), want, 1e-9, `PC・PD ${d}`); near(s.PC, dist(P, s.C), 1e-9, 'PC'); near(s.PD, dist(P, s.D), 1e-9, 'PD'); near(m.power(d), want, 1e-12, '値'); if (d >= 3) assert.ok(s.PC <= s.PD);
    for (const b of bs) { const l = m.line(d, b), at = `${d},${b}`; if (d === 3 && b === 0) continue;
      const Q = l.B, h = Math.abs(d * Q[1]) / dist(P, Q), half = Math.sqrt(Math.max(0, 9 - h * h)), OH = Math.sqrt(Math.max(0, d * d - h * h)), pq = [Math.abs(OH - half), OH + half].sort((x, y) => x - y);
      near(Math.min(l.PA, l.PB), pq[0], 5e-7, `短い方 ${at}`); near(Math.max(l.PA, l.PB), pq[1], 5e-7, `長い方 ${at}`);
      near(l.PA, dist(P, l.A), 1e-8, 'PA'); near(l.PB, dist(P, l.B), 1e-8, 'PB'); near(dist(P, l.A) * dist(P, l.B), want, 1e-8, `積 ${at}`); near(l.prod, want, 1e-8, '積の表示');
      for (const p of [l.A, l.B]) near(Math.hypot(...p), 3, 1e-9, '円周上');
      const dt = (l.A[0] - d) * (l.B[0] - d) + l.A[1] * l.B[1]; if (d < 3) assert.ok(dt < 0, '内部は反対側'); else if (d > 3) assert.ok(dt > 0, '外部は同じ側'); else near(dt, 0, 1e-7, '円周上は一方がP'); } } });
test('外部の点からの接線：どの位置でもちょうど1つの目盛りで接し、直角三角形から求めた長さと一致', () => {
  for (const d of ds.filter(d => d > 3)) { const T = bs.filter(b => m.line(d, b).touch); assert.equal(T.length, 1, `d=${d}`); const l = m.line(d, T[0]);
    near(l.PA, Math.sqrt(d * d - 9), 1e-9, 'PT'); near(l.PA, l.PB, 1e-12, 'PA=PB'); near(l.B[0] * (l.B[0] - d) + l.B[1] * l.B[1], 0, 1e-9, 'OT⊥PT'); }
  near(m.line(5, 53).PB, 4, 1e-12, 'd=5'); for (const d of ds.filter(d => d < 3)) assert.ok(bs.every(b => !m.line(d, b).touch)); });
test('境目：円周上', () => { assert.equal(m.pos(3), 1); assert.equal(m.pos(2.5), 0); assert.equal(m.pos(3.5), 2); assert.equal(String(bs.filter(b => m.line(3, b).touch)), "0"); for (const b of bs) { assert.equal(m.line(3, b).PA, 0); assert.equal(m.line(3, b).prod, 0); } assert.equal(m.second(3).PC, 0); });
const ang = (v, p, q) => { const a = Math.atan2(p[1] - v[1], p[0] - v[0]) - Math.atan2(q[1] - v[1], q[0] - v[0]); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
test('△PAC∽△PDB：座標から測った3つの角と3辺の比（内部・外部・接線の全目盛り）', () => { let c = 0; for (const d of ds) { const { C, D } = m.second(d), P = [d, 0]; for (const b of bs) { assert.equal(m.similar(d, b), d !== 3, `${d},${b}`); if (d === 3) continue; c++; const { A, B } = m.line(d, b), k = dist(P, A) / dist(P, D), at = `${d},${b}`;
  assert.ok(dist(B, D) > .5 && dist(A, C) > 1e-4, at); near(ang(A, P, C), ang(D, P, B), 1e-6, `角A=角D ${at}`); near(ang(C, P, A), ang(B, P, D), 1e-6, `角C=角B ${at}`); near(ang(P, A, C), ang(P, D, B), 1e-6, '頂角'); near(dist(P, C) / dist(P, B), k, 1e-7, '比'); near(dist(A, C) / dist(D, B), k, 1e-7, '比3'); } } assert.ok(c > 1400); });
test('表：丸めて表示した長さをかけても、表示した積と 0.005 までしか違わない。接線では PT になる', () => { for (const d of ds) for (const b of bs) { const T = t.table({ d, b, sim: false }, () => true), v = x => [...x.matchAll(/=([\d.]+)/g)].map(z => +z[1]); T.rows.forEach((r, i) => { const p = +r[1].value.replace(/\$/g, ''), z = v(r[0]), q = /PT/.test(r[0]) ? z[0] ** 2 : z[0] * z[1]; near(q, p, .0051, `${d},${b},${i}`); }); assert.equal(T.rows[0][1].value, T.rows[1][1].value); assert.equal(/PT/.test(T.rows[0][0]), d > 3 && m.line(d, b).touch); } });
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
