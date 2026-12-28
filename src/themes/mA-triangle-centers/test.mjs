import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mA-triangle-centers');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), D = 180 / Math.PI;
const par = k => t.params.find(p => p.key === k), all = k => MA.range(par(k).min, par(k).max, par(k).step);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), same = (p, q, e, msg) => { near(p[0], q[0], e, msg + ' x'); near(p[1], q[1], e, msg + ' y'); };
/** 別の方法：どの中心も、定義どおりの2本の直線の交点として連立方程式で解く（3本目も通ることを見る） */
const meet = ([p, u], [q, v]) => { const d = u[0] * v[1] - u[1] * v[0], k = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / d; return [p[0] + k * u[0], p[1] + k * u[1]]; };
const off = (X, [p, u]) => Math.abs((X[0] - p[0]) * u[1] - (X[1] - p[1]) * u[0]) / Math.hypot(...u);
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], to = (p, q) => [q[0] - p[0], q[1] - p[1]], rot = u => [-u[1], u[0]], unit = u => { const l = Math.hypot(...u); return [u[0] / l, u[1] / l]; };
const cosA = (v, p, q) => { const a = to(v, p), b = to(v, q); return Math.acos(MA.clamp((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b), -1, 1)) * D; };
const centers = P => {
  const o = i => [P[(i + 1) % 3], P[(i + 2) % 3]], r = {};
  const L = { G: i => [P[i], to(P[i], mid(...o(i)))], O: i => [mid(...o(i)), rot(to(...o(i)))], H: i => [P[i], rot(to(...o(i)))], I: i => { const [q, w] = o(i), a = unit(to(P[i], q)), b = unit(to(P[i], w)); return [P[i], [a[0] + b[0], a[1] + b[1]]]; } };
  for (const k in L) { r[k] = meet(L[k](0), L[k](1)); near(off(r[k], L[k](2)), 0, 1e-8, k + ' 3本目'); } return r;
};
/** 点が三角形の 内部 in・周 on・外部 out（符号つき面積） */
const where = (X, [A, B, C]) => { const w = [[A, B], [B, C], [C, A]].map(([p, q]) => (q[0] - p[0]) * (X[1] - p[1]) - (q[1] - p[1]) * (X[0] - p[0])); return w.some(v => v < -1e-7) ? 'out' : w.some(v => v < 1e-7) ? 'on' : 'in'; };
const As = [...[...all('x')].flatMap(x => [...all('y')].map(y => [x, y])), [...m.EQ]];
test('全目盛りと正三角形：4つの中心が、定義の直線の交点と一致', () => { for (const A of As) {
  const r = m.make(A), c = centers(r.P), msg = `A=${A} `; for (const k of 'GOIH') same(r[k], c[k], 1e-8, msg + k);
  for (const p of r.P) near(dist(r.O, p), r.R, 1e-9, msg + 'R');
  for (const i of [0, 1, 2]) { near(off(r.I, [r.P[i], to(r.P[i], r.P[(i + 1) % 3])]), r.r, 1e-9, msg + 'r'); near(dist(r.I, r.touch[i]), r.r, 1e-9, msg + '接点'); near(off(r.bis[i], [r.P[i], to(r.P[i], r.I)]), 0, 1e-8, msg + '二等分線'); }
  const s = (r.a + r.b + r.c) / 2; near(Math.sqrt(s * (s - r.a) * (s - r.b) * (s - r.c)), r.S, 1e-8, msg + 'ヘロン'); near(r.a * r.b * r.c / 4 / r.S, r.R, 1e-8, msg + 'abc/4S');
} });
test('場合分け：角の大きさ（acos）と、中心の内・上・外が一致する', () => {
  const n = { acute: 0, right: 0, obtuse: 0 };
  for (const A of As) {
    const r = m.make(A), msg = `A=${A} ${r.kind} `, a = [0, 1, 2].map(i => cosA(r.P[i], r.P[(i + 1) % 3], r.P[(i + 2) % 3])), M = Math.max(...a); n[r.kind]++;
    a.forEach((v, i) => near(v, r.ang[i], 1e-5, msg)); assert.equal(r.kind, Math.abs(M - 90) < 1e-6 ? 'right' : M > 90 ? 'obtuse' : 'acute', msg); if (r.kind !== 'acute') assert.equal(r.v, a.indexOf(M), msg);
    assert.equal(where(r.G, r.P), 'in'); assert.equal(where(r.I, r.P), 'in'); for (const k of 'OH') assert.equal(where(r[k], r.P), { acute: 'in', right: 'on', obtuse: 'out' }[r.kind], msg + k);
    if (r.kind === 'acute') continue;
    const q = r.P[(r.v + 1) % 3], w = r.P[(r.v + 2) % 3], sd = X => Math.sign((w[0] - q[0]) * (X[1] - q[1]) - (w[1] - q[1]) * (X[0] - q[0]));
    if (r.kind === 'right') { same(r.H, r.P[r.v], 1e-12, msg); same(r.O, mid(q, w), 1e-12, msg); }
    else { assert.ok(sd(r.O) !== sd(r.P[r.v]), msg + 'Oは向こう側'); assert.ok(sd(r.H) === sd(r.P[r.v]), msg + 'Hは頂点の側'); }
  }
  assert.ok(n.acute > 50 && n.obtuse > 30, JSON.stringify(n)); assert.equal(n.right, 2 * 13 + 5);
});
test('直角の目盛り：Aで直角は (±4,3)(±3,4)(0,5)、BとCで直角は x=±5', () => { const R = As.filter(([x, y]) => m.kindOf(x, y).kind === 'right'); assert.deepEqual(R.filter(([x]) => Math.abs(x) !== 5).map(String), ['-4,3', '-3,4', '0,5', '3,4', '4,3']); assert.equal(R.filter(([x]) => Math.abs(x) === 5).length, 26); });
test('O,G,H は一直線で OG:GH=1:2、2つ重なるのは正三角形だけ、二等辺なら軸の上', () => { for (const A of As) {
  const r = m.make(A), msg = `A=${A} `; same(m.mix(r.O, r.H, 1 / 3), r.G, 1e-9, msg); near(2 * dist(r.O, r.G), dist(r.G, r.H), 1e-9, msg); near(dist(r.A, r.H), 2 * dist(r.O, [0, 0]), 1e-9, msg + 'AH=2OL');
  const d = Math.min(...['GO', 'GI', 'GH', 'OI', 'OH', 'IH'].map(k => dist(r[k[0]], r[k[1]]))); assert.equal(r.same, A[1] === m.EQ[1], msg); assert.ok(r.same ? d < 1e-9 : d > 1e-3, msg + d); if (r.iso) for (const k of 'GOIH') near(r[k][0], 0, 1e-9, msg);
} });
test('結果の欄の角と面積：中心角は2A、∠BIC=90°+A/2、鋭角なら∠BHC=180°-A、△GBC=S/3', () => { for (const A of As) {
  const r = m.make(A), msg = `A=${A} `, a = cosA(r.A, r.B, r.C); near(cosA(r.I, r.B, r.C), 90 + a / 2, 1e-5, msg); near(cosA(r.O, r.B, r.C), a > 90 ? 360 - 2 * a : 2 * a, 1e-4, msg); if (r.kind === 'acute') near(m.ang(r.H, r.B, r.C), 180 - a, 1e-5, msg); near(r.S / 3, area(r.G, r.B, r.C), 1e-9, msg);
} });
test('表：3本の中線の比は、画面の長さで計算しても2。∠BIC-∠A/2 は画面の角でも90°。結論は全部押したときだけ', () => {
  const val = x => +x.replace(/<[^>]*>|\\mathrm\{[^}]*\}|\\angle|\\circ|\\fallingdotseq|[^\d.]/g, ''); for (const [x, y] of As) for (const eq of [false, true]) {
    const s = { ...MA.initState(t), x, y: Math.min(y, 9), eq }, P = [eq ? m.EQ : [x, s.y], m.B, m.C], msg = JSON.stringify(s), { G, I } = centers(P), T = t.table({ ...s, mode: 'g', st: 3 }, () => true);
    T.rows.forEach(([p, q, c], i) => { const f = mid(P[(i + 1) % 3], P[(i + 2) % 3]); near(val(p), dist(P[i], G), .00501, msg); near(val(q), dist(G, f), .00501, msg); near(val(p) / val(q), 2, .02, msg); assert.equal(c.value, '$2$', msg); });
    assert.match(T.note, /1:3/); assert.equal(t.table({ ...s, mode: 'g', st: 3 }, k => k !== 'CG').note, '');
    const U = t.table({ ...s, mode: 'i', st: 5 }, () => false), a = val(U.rows[0][0]), b = val(U.rows[0][1]); near(a, cosA(P[0], P[1], P[2]), .0501, msg); near(b, cosA(I, P[1], P[2]), .0501, msg); near(b - a / 2, 90, .101, msg); assert.equal(U.rows[1][0].value, '$90^\\circ$', msg); assert.equal(U.note, '');
  }
});
test('4つの中心は、つねに枠の中にある', () => { for (const mode of ['g', 'o', 'i', 'h', 'all']) for (const st of [0, 2, 4, 5]) for (const A of As) { const eq = A[1] === m.EQ[1], v = t.plots[0].view({ ...MA.initState(t), mode, st, eq, x: A[0], y: eq ? 5 : A[1] }), r = m.make(A); for (const p of [...r.P, ...(mode === 'h' && st > 0 && st < 5 ? m.outer(r) : [])]) assert.ok(p[0] > v.x[0] && p[0] < v.x[1] && p[1] > v.y[0] && p[1] < v.y[1], `頂点が枠の外 ${mode} ${st} ${A}`); if (mode !== 'all' && !(mode === 'h' && st > 3)) { const X = r[mode.toUpperCase()]; assert.ok(X[1] < v.y[1]); if (mode === 'g' || mode === 'i') { assert.ok(X[1] > v.y[0]); continue; } } for (const k of 'GOIH') if (mode !== 'h' || k === 'H') assert.ok(r[k][0] > v.x[0] + .5 && r[k][0] < v.x[1] - .5 && r[k][1] > v.y[0] + .5 && r[k][1] < v.y[1] - .5, `${A} ${k}`); } });
/** 証明の材料を、座標から別に確かめる */
test('重心の段階：LM∥AB で半分、△GLM を G のまわりに半回転すると、L・M は AG・BG の中点に重なる', () => { for (const A of As) { const [P, Q, R] = [A, m.B, m.C], { G } = centers([P, Q, R]), L = mid(Q, R), N1 = mid(R, P), msg = `A=${A}`, u = to(P, Q), w = to(N1, L); near(u[0] * w[1] - u[1] * w[0], 0, 1e-9, msg); near(2 * dist(L, N1), dist(P, Q), 1e-9, msg); same([2 * G[0] - L[0], 2 * G[1] - L[1]], mid(P, G), 1e-9, msg); same([2 * G[0] - N1[0], 2 * G[1] - N1[1]], mid(Q, G), 1e-9, msg); } });
test('外心・内心の段階：二等分線の上のどの点も、2つの頂点（2つの辺）から等距離', () => { for (const A of As.filter((_, i) => i % 7 === 0)) for (const k of [-3, -.5, .2, 1, 4]) { const P = [A, m.B, m.C], q = mid(P[0], P[1]), u = unit(rot(to(P[0], P[1]))), X = [q[0] + u[0] * k, q[1] + u[1] * k]; near(dist(X, P[0]), dist(X, P[1]), 1e-9, 'XA=XB'); const b = m.make(A).bis[1], Y = m.mix(P[1], b, Math.abs(k) / 4); near(off(Y, [P[1], to(P[1], P[0])]), off(Y, [P[1], to(P[1], P[2])]), 1e-9, '辺まで'); } });
test('垂心の段階：大きな三角形の辺は対辺に平行で、頂点 A・B・C が中点。その外心が垂心', () => { for (const A of As) { const r = m.make(A), W = m.outer(r), msg = `A=${A}`; for (const i of [0, 1, 2]) { const [q, w] = [W[(i + 1) % 3], W[(i + 2) % 3]], [b, c] = [r.P[(i + 1) % 3], r.P[(i + 2) % 3]], u = to(q, w), v = to(b, c); same(mid(q, w), r.P[i], 1e-9, msg); near(u[0] * v[1] - u[1] * v[0], 0, 1e-9, msg); near(dist(r.P[i], q), dist(b, c), 1e-9, msg); } same(centers(W).O, r.H, 1e-7, msg); } });
test('段階の説明：どれも6つ。最後の文が、いちばん大きい角の種類と頂点に合う', () => { const sp = t.params.find(p => p.type === 'step'); for (const [x, y] of As.slice(0, -1)) { const P = [[x, y], m.B, m.C], a = [0, 1, 2].map(i => cosA(P[i], P[(i + 1) % 3], P[(i + 2) % 3])), M = Math.max(...a), n = 'ABC'[a.indexOf(M)]; for (const mode of 'goih') { const L = MA.stepsOf(sp, { ...MA.initState(t), mode, x, y }); assert.equal(L.length, 6); if (!'oh'.includes(mode)) continue; assert.match(L[5], Math.abs(M - 90) < 1e-6 ? /=90\^/ : M > 90 ? /外部/ : /内部/, `${x},${y}`); if (M > 90 - 1e-6) assert.ok(L[5].startsWith(`$\\angle\\mathrm{${n}}`), `${x},${y} ${L[5]}`); } } });
const area = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
test('練習1 AG=8、面積はどちらも18', () => { for (const th of [40, 75, 110]) { const A = [12 * Math.cos(th / D), 12 * Math.sin(th / D)], h = 54 / A[1], P = [A, [-h, 0], [h, 0]], { G } = centers(P); near(area(...P), 54, 1e-9, '面積'); near(dist(A, G), 8, 1e-9, 'AG'); near(area(G, P[1], P[2]), 18, 1e-9, 'GBC'); near(area(A, P[1], G), 18, 1e-9, 'ABG'); } });
test('練習2 128°, 26°, 122°', () => { for (const b of [40, 58, 80]) { const c = 116 - b, l = Math.sin(c / D) / Math.sin(64 / D), P = [[l * Math.cos(b / D), l * Math.sin(b / D)], [0, 0], [1, 0]], r = centers(P); near(cosA(P[0], P[1], P[2]), 64, 1e-6, 'A'); near(cosA(r.O, P[1], P[2]), 128, 1e-5, 'BOC'); near(cosA(P[1], r.O, P[2]), 26, 1e-5, 'OBC'); near(cosA(r.I, P[1], P[2]), 122, 1e-5, 'BIC'); } });
test('練習3 r=7/2, BP=7', () => { const P = [[6, 8], [0, 0], [21, 0]]; assert.equal(dist(P[0], P[1]), 10); assert.equal(dist(P[0], P[2]), 17); const { I } = centers(P); near(I[1], 3.5, 1e-9, 'r'); near(I[0], 7, 1e-9, 'BP'); });
test('練習4 OH=15/2, OG=5/2', () => { const r = centers([[0, 0], [9, 0], [0, 12]]); near(dist(r.O, r.H), 7.5, 1e-9, 'OH'); near(dist(r.O, r.G), 2.5, 1e-9, 'OG'); });
test('練習5 O(4,1/2), G(10/3,4/3), H(2,3)', () => { const r = centers([[2, 4], [0, 0], [8, 0]]); same(r.O, [4, .5], 1e-9, 'O'); same(r.G, [10 / 3, 4 / 3], 1e-9, 'G'); same(r.H, [2, 3], 1e-9, 'H'); same(r.G, [(2 * r.O[0] + r.H[0]) / 3, (2 * r.O[1] + r.H[1]) / 3], 1e-9, '内分'); });
