import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: T0, MA } = load('mC-space-plane');
const near = (a, b, msg, e = 1e-7) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), len = a => Math.sqrt(dot(a, a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** 3点を通る平面を外積から作り、点の符号つき距離を返す（原点の側が負） */
const plane = (A, B, C) => { let n = cross(sub(B, A), sub(C, A)); if (dot(n, A) < 0) n = n.map(v => -v); return { n, c: dot(n, A), d: p => (dot(n, p) - dot(n, A)) / len(n) }; };
const comb = (c, vs) => [0, 1, 2].map(i => c.reduce((t, v, j) => t + v * vs[j][i], 0));
const T = [m.A, m.B, m.C], pl = plane(...T), vals = [...MA.range(m.LO, m.HI, .1)];
const each = f => { for (const s of vals) for (const t of vals) for (const u of vals) f(s, t, u, m.solve(s, t, u), `${s},${t},${u}`); };
test('全目盛り：外積で作った平面からの距離と、和による判定・符号つき距離が一致', () => each((s, t, u, r, w) => {
  const P = comb([s, t, u], T), d = pl.d(P); near(r.d, d, w); assert.equal(r.pos, Math.abs(d) < 1e-9 ? 1 : d < 0 ? 0 : 2, w);
  near(pl.d(r.H), 0, 'Hは平面上 ' + w); near(len(cross(sub(P, r.H), pl.n)), 0, 'PHは垂直 ' + w); near(len(sub(P, r.H)), Math.abs(d), w);
}));
test('全目盛り：三角形の内部・周・外が、面積の比べ方と一致', () => { const ar = (a, b, c) => len(cross(sub(b, a), sub(c, a))) / 2, S = ar(...T); let n = 0; each((s, t, u, r, w) => {
  if (Math.abs(pl.d(comb([s, t, u], T))) > 1e-9) return assert.equal(r.tri, 3, w); n++;
  const P = comb([s, t, u], T), a = [ar(P, m.B, m.C), ar(m.A, P, m.C), ar(m.A, m.B, P)], sum = a[0] + a[1] + a[2];
  assert.equal(r.tri, sum > S + 1e-6 ? 2 : Math.min(...a) < 1e-6 ? 1 : 0, w); }); assert.ok(n > 50); });
test('全目盛り：交点Qが、直線と平面の方程式から求めた点と一致。平行・Oと重なる場合も', () => each((s, t, u, r, w) => {
  const P = comb([s, t, u], T), k = dot(pl.n, P); if (len(P) < 1e-9) return assert.equal(r.line, 'none'); if (Math.abs(k) < 1e-9) return assert.equal(r.line, 'par', w);
  assert.equal(r.line, 'cross', w); P.forEach((v, i) => near(r.Q[i], v * pl.c / k, w)); near(r.q[0] + r.q[1] + r.q[2], 1, w);
}));
test('真横から見た図：長さを変えない射影で、見取り図の向き −45° と同じ向き', () => {
  const p = MA.cam(-Math.PI / 4, m.EL); for (const q of m.PATCH) near(pl.d(q), 0, '平面の一部'); const c = [...T, m.O, ...m.BOX];
  for (const a of c) for (const b of c) { const x = p(a), y = p(b), v = m.side(a), z = m.side(b); near(Math.hypot(x[0] - y[0], x[1] - y[1]), Math.hypot(v[0] - z[0], v[1] - z[1]), '図の上の距離'); near(v[1], pl.d(a), '高さ'); }
});
test('平面で分けた線分は、それぞれ片側だけにある', () => { for (const a of m.BOX) for (const b of m.BOX) { const p = m.split(a, b); for (const [x, y, d] of p) for (const w of [.01, .5, .99]) { const h = pl.d(x.map((v, i) => v + (y[i] - v) * w)); assert.ok(h * d >= -1e-7); } near(len(sub(p[0][0], a)) + len(sub(p[p.length - 1][1], b)), 0, '両端'); } });
test('「平面の上だけ」：全目盛りで u が範囲に収まり、P は外積で作った平面の上。表の和はいつも 1', () => { const seen = new Set(); for (const s of vals) for (const t of vals) { const z = MA.fix(T0, { ...MA.initState(T0), mv: 'h', s, t }), w = `${s},${t}`; near(z.s, s, 's はそのまま ' + w); assert.ok([z.t, z.u].every(v => v >= m.LO - 1e-9 && v <= m.HI + 1e-9), w); near(pl.d(comb([z.s, z.t, z.u], T)), 0, w);
  const d = T0.table(z, () => true); assert.equal(d.rows[0][3].value, '$1$', w); near(d.rows[0].slice(0, 3).reduce((a, x) => a + +x.replace(/\$/g, ''), 0), 1, '表の値の和 ' + w); assert.match(d.note, /平面 .* 上：和は \$1\$$/); seen.add(m.solve(z.s, z.t, z.u).tri); } assert.deepEqual([...seen].sort(), [0, 1, 2]); });
test('Q の式：書いてある係数を読み取ると、直線と平面の交点になる（1 や 0 の係数は書かない）', () => each((s, t, u, r, w) => { if (r.line !== 'cross' || r.pos === 1) return; const x = T0.readout({ s, t, u, q: true, st: 5 })[1][1]; assert.doesNotMatch(x, /(^|[^}\d])[10]\\overrightarrow/, x);
  const cs = ['A', 'B', 'C'].map(n => { const h = x.split('=')[1].match(new RegExp(`([+-]?)(\\\\frac\\{(\\d+)\\}\\{(\\d+)\\}|[\\d.]+)?\\\\overrightarrow\\{\\\\mathrm\\{O${n}\\}\\}`)); return h ? (h[1] === '-' ? -1 : 1) * (h[3] ? h[3] / h[4] : h[2] ? +h[2] : 1) : 0; });
  const P = comb([s, t, u], T), k = pl.c / dot(pl.n, P); comb(cs, T).forEach((v, i) => near(v, P[i] * k, `${w} ${x}`, .05)); }));
test('表の結論：平面のどちら側か（距離の符号）と和の大小の文が、全目盛りで合う。押す前は出さない', () => each((s, t, u, r, w) => { const h = pl.d(comb([s, t, u], T)), n = T0.table({ s, t, u }, () => true).note, k = +T0.table({ s, t, u }, () => true).rows[0][3].value.replace(/\$/g, ''); assert.equal(T0.table({ s, t, u }, () => false).note, '');
  if (Math.abs(h) < 1e-9) { assert.match(n, /上：和は/); assert.equal(k, 1); } else if (h < 0) { assert.match(n, /のある側：.*小さい/); assert.ok(k < 1, w); } else { assert.match(n, /のない側：.*大きい/); assert.ok(k > 1, w); } }));
const X = [[3, 1, 0], [-1, 2, 1], [1, 0, 4]], det = (a, b, c) => dot(a, cross(b, c)); // 一般の四面体で確かめる
/** 直線 a+k(b-a) と平面の交点の k */
const hit = (p, a, b) => -p.d(a) / (p.d(b) - p.d(a));
test('練習1 k=1/6', () => { const p = plane(...X), at = k => comb([1 / 2, 1 / 3, k], X); near(hit(p, at(0), at(1)), 1 / 6, 'k'); });
test('練習2 z=-2', () => { const p = plane([1, 1, 0], [0, 2, 1], [2, 1, 3]); near(hit(p, [-1, 2, 0], [-1, 2, 1]), -2, 'z'); });
test('練習3 1:6、3:2、5:1', () => { const O = [0, 0, 0], P = comb([1, 2, 3], X), k = hit(plane(...X), O, P), Q = P.map(v => v * k); near(k, 1 / 6, 'OQ:OP');
  const D = comb([2 / 5, 3 / 5], [X[1], X[2]]); near(len(cross(sub(Q, X[0]), sub(D, X[0]))), 0, 'A,Q,D は一直線上'); near(len(sub(D, X[1])) / len(sub(X[2], D)), 3 / 2, 'BD:DC'); near(len(sub(Q, X[0])) / len(sub(D, Q)), 5, 'AQ:QD'); });
test('練習4 1:1', () => { const L = [1 / 2, 2 / 3, 2 / 5].map((k, i) => X[i].map(v => v * k)), G = comb([1 / 3, 1 / 3, 1 / 3], X); near(hit(plane(...L), [0, 0, 0], G), 1 / 2, 'OR/OG'); assert.ok(Math.abs(det(...X)) > 1); });
test('練習5 H(1/3,2/3,1/3)、OH=√6/3', () => { const p = plane([2, 0, 0], [0, 1, 0], [0, 0, 2]), d = p.d([0, 0, 0]), H = p.n.map(v => -d * v / len(p.n)); [1 / 3, 2 / 3, 1 / 3].forEach((v, i) => near(H[i], v, 'H')); near(-d, Math.sqrt(6) / 3, 'OH'); });
test('段階の理由：O からの高さは、進むたびに sh, th, uh ずつ変わり、合計が (s+t+u)h（外積で作った平面からの距離で確かめる・全目盛り）', () => { const h = -pl.d([0, 0, 0]); T.forEach(p => near(pl.d(p), 0, 'A,B,C は同じ高さ')); assert.ok(h > 0); const height = p => (pl.d(p) + h) / h;
  each((s, t, u, r, w) => { const R = m.ruler(s, t, u), way = [[0, 0, 0], comb([s, 0, 0], T), comb([s, t, 0], T), comb([s, t, u], T)]; [s, t, u].forEach((c, i) => { near(R[i][0], height(way[i]), `始め ${w}`); near(R[i][1], height(way[i + 1]), `終わり ${w}`); near(R[i][1] - R[i][0], c, `上がった分 ${w}`); }); assert.equal(Math.abs(R[2][1] - 1) < 1e-9, r.pos === 1, w); }); });
test('段階の説明：係数の正・0・負で「上がる・変わらない・下がる」が合う。Q は最後の段階だけ', () => { const p = T0.params.find(x => x.type === 'step'); for (const s of vals) for (const t of vals) for (const u of [-.5, 0, .7]) { const L = p.steps({ s, t, u }); assert.equal(L.length, 6); [s, t, u].forEach((c, i) => assert.match(L[i + 2], [/下がる/, /変わらない/, /だけ上がる/][Math.sign(c) + 1])); }
  for (const st of [0, 1, 2.5, 4, 5]) assert.equal(T0.readout({ s: .3, t: .4, u: .7, q: true, st }).length, st > 4 ? 2 : 1); });
