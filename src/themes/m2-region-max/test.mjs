import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA, t } = load('m2-region-max');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：不等式だけを使い、格子点（刻み h）を総当たりする。頂点の表は使わない */
const grid = (inside, [x0, x1], [y0, y1], h) => { const P = []; for (let i = 0; i <= Math.round((x1 - x0) / h); i++) for (let j = 0; j <= Math.round((y1 - y0) / h); j++) { const x = x0 + i * h, y = y0 + j * h; if (inside(x, y)) P.push([x, y]); } return P; };
const ext = (P, f) => { let M = -Infinity, L = Infinity, Mp = [], Lp = []; for (const p of P) { const v = f(...p); if (v > M + 1e-9) { M = v; Mp = [p]; } else if (v > M - 1e-9) Mp.push(p); if (v < L - 1e-9) { L = v; Lp = [p]; } else if (v < L + 1e-9) Lp.push(p); } return { M, L, Mp, Lp }; };
const e = 1e-7, inPoly = (x, y) => x >= -e && y >= -e && x + 2 * y <= 10 + e && 3 * x + 2 * y <= 18 + e, inCirc = (x, y) => x * x + y * y <= 25 + e;
const poly = grid(inPoly, [-1, 7], [-1, 6], .05), as = MA.range(-1, 2.5, .1), bs = MA.range(-2, 2, .25);
test('多角形：最大・最小が格子の総当たりと一致（a の全目盛り）', () => {
  for (const a of as) { const r = m.solve('poly', a), b = ext(poly, (x, y) => a * x + y); near(r.max.v, b.M, 1e-8, `最大 a=${a}`); near(r.min.v, b.L, 1e-8, `最小 a=${a}`);
    for (const [k, P] of [['max', b.Mp], ['min', b.Lp]]) { assert.equal(P.length > 1, r[k].p.length === 2, `辺かどうか a=${a}`); for (const p of r[k].p) assert.ok(P.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-7), `場所 a=${a}`); } }
});
test('多角形：場合分けの番号と、式の最大値が総当たりと一致', () => { for (const a of as) near([5, 5, 4 * a + 3, 9, 6 * a][m.zone(a)], ext(poly, (x, y) => a * x + y).M, 1e-8, a); assert.equal(m.zone(.5), 1); assert.equal(m.zone(1.5), 3); assert.deepEqual([.4, .6, 1.4, 1.6].map(m.zone), [0, 2, 2, 4]); });
test('表：4つの頂点の値の最大・最小が、領域全体の総当たりと一致', () => { for (const a of as) { const R = t.table({ mode: 'poly', a, k: 0, st: 5 }, () => true), v = R.rows.flat().map(c => Number(c.value.replace(/\$/g, ''))), b = ext(poly, (x, y) => a * x + y); near(Math.max(...v), b.M, 1e-8, `最大 a=${a}`); near(Math.min(...v), b.L, 1e-8, `最小 a=${a}`); } });
test('場合分けの現在地に書いた式が、領域全体の総当たりと一致', () => { const F = { '5': () => 5, '0': () => 0, '6a': a => 6 * a, '4a+3': a => 4 * a + 3 };
  for (const a of as) { const w = t.cases({ mode: 'poly', a, k: 0, st: 5 }).groups[0].items.find(x => x.on).then, b = ext(poly, (x, y) => a * x + y), [hi, lo] = w.split('、').map(x => x.match(/\$(.+?)\$/));
    near(F[lo[1]](a), b.L, 1e-8, `最小 a=${a}`); if (hi) { near(F[hi[1]](a), b.M, 1e-8, `最大 a=${a}`); assert.equal(b.Mp.length, 1, `最大は1点 a=${a}`); } else assert.ok(b.Mp.length > 1, `辺の上 a=${a}`); } });
test('円：最大・最小が円周の総当たりと一致し、接点は円周上で直線に垂直', () => {
  for (const a of bs) { let M = -Infinity, L = Infinity; for (let i = 0; i < 40000; i++) { const t = i * Math.PI / 20000, v = 5 * (a * Math.cos(t) + Math.sin(t)); M = Math.max(M, v); L = Math.min(L, v); } const r = m.solve('circ', a); near(r.max.v, M, 1e-6, a); near(r.min.v, L, 1e-6, a);
    const [x, y] = r.max.p[0]; near(x * x + y * y, 25, 1e-9, '円周上'); near(a * x + y, r.max.v, 1e-9, '直線上'); near(x * 1 + y * -a, 0, 1e-9, '垂直'); }
  const r = m.solve('circ', .75); near(r.max.v, 6.25, 1e-12, 'a=3/4'); near(r.max.p[0][0], 3, 1e-12, 'x'); near(r.max.p[0][1], 4, 1e-12, 'y');
});
test('共有部分：直線上を細かく調べた結果と両端が一致（a, k の全目盛り）', () => {
  for (const [mode, A, K, inside] of [['poly', as, MA.range(-7, 16, .1), inPoly], ['circ', bs, MA.range(-12, 12, .25), inCirc]]) for (const a of A) { const r = m.solve(mode, a); for (const k of K) {
    const c = m.chord(mode, a, k); assert.equal(!!c, k <= r.max.v + 1e-9 && k >= r.min.v - 1e-9, `有無 ${mode} a=${a} k=${k}`); let lo = null, hi = null; for (let i = -700; i <= 700; i++) { const x = i / 100; if (inside(x, k - a * x)) { lo ??= x; hi = x; } }
    if (!c) { assert.equal(lo, null); continue; } for (const p of c) { near(a * p[0] + p[1], k, 1e-8, '直線上'); assert.ok(inside(...p), '領域内'); }
    const xs = c.map(p => p[0]).sort((p, q) => p - q); if (lo === null) assert.ok(xs[1] - xs[0] < .01 + 1e-6); else { near(xs[0], lo, .0101, `左端 ${mode} a=${a} k=${k}`); near(xs[1], hi, .0101, `右端 ${mode} a=${a} k=${k}`); } } }
});
test('原点と直線の距離：直線上の点の最短距離と一致', () => { for (const a of bs) for (const k of [-12, -5, 0, 2.5, 6.25]) { let d = Infinity; for (let i = -15000; i <= 15000; i++) { const x = i / 1000; d = Math.min(d, Math.hypot(x, k - a * x)); } near(m.dist(a, k), d, 1e-3, `${a},${k}`); const f = m.foot(a, k); near(Math.hypot(...f), m.dist(a, k), 1e-9, '足'); } });
const ex = grid((x, y) => x >= -e && y >= -e && x + 3 * y <= 15 + e && 2 * x + y <= 10 + e, [0, 8], [0, 8], .05);
const at = (P, ...q) => { assert.equal(P.length, 1); near(Math.hypot(P[0][0] - q[0], P[0][1] - q[1]), 0, 1e-6, '場所'); };
test('練習1 x+y', () => { const r = ext(ex, (x, y) => x + y); near(r.M, 7, 1e-8, '最大'); at(r.Mp, 3, 4); near(r.L, 0, 1e-8, '最小'); at(r.Lp, 0, 0); });
test('練習2 3x+y と x−y', () => { let r = ext(ex, (x, y) => 3 * x + y); near(r.M, 15, 1e-8, '最大'); at(r.Mp, 5, 0); near(r.L, 0, 1e-8, '最小'); at(r.Lp, 0, 0); r = ext(ex, (x, y) => x - y); near(r.M, 5, 1e-8, '最大'); at(r.Mp, 5, 0); near(r.L, -5, 1e-8, '最小'); at(r.Lp, 0, 5); });
test('練習3 a の場合分け', () => { for (const a of [.1, .3, 1 / 3, .35, .5, 1, 1.9, 2, 2.1, 3, 6]) { const r = ext(ex, (x, y) => a * x + y); near(a <= 1 / 3 ? 5 : a <= 2 ? 3 * a + 4 : 5 * a, r.M, 1e-8, a); assert.equal(r.Mp.length > 1, a === 1 / 3 || a === 2, `辺 a=${a}`); } });
test('練習4 円の内部で 3x+y', () => { const r = ext(grid((x, y) => x * x + y * y <= 10 + e, [-4, 4], [-4, 4], .02), (x, y) => 3 * x + y); near(r.M, 10, 1e-6, '最大'); at(r.Mp, 3, 1); near(r.L, -10, 1e-6, '最小'); at(r.Lp, -3, -1); });
test('練習5 x²+y² の最大・最小', () => { const r = ext(grid((x, y) => x <= 4 + e && y <= 5 + e && 2 * x + y >= 5 - e, [-1, 5], [-4, 6], .02), (x, y) => x * x + y * y); near(r.M, 41, 1e-6, '最大'); at(r.Mp, 4, 5); near(r.L, 5, 1e-6, '最小'); at(r.Lp, 2, 1); });
test('段階で動かす直線：動く間はいつも領域と共有点があり、最大をこえると1つもない（不等式だけの総当たり）', () => {
  for (const a of [-.7, 0, .5, 1, 1.5, 2.2]) for (const k of [-7, 0, 3, 16]) for (const kind of ['up', 'down']) { const b = ext(poly, (x, y) => a * x + y), v = [0, .25, .5, .75, 1].map(u => m.run('poly', a, k, kind, u)); for (const q of v) assert.ok(q <= b.M + 1e-8 && q >= b.L - 1e-8, `${kind} a=${a} k=${k}`); near(v[4], kind === 'up' ? b.M : b.L, 1e-8, '行き先'); assert.ok(kind === 'up' ? v[4] > v[0] : v[4] < v[0], '向き'); }
  for (const a of as) { const b = ext(poly, (x, y) => a * x + y); near(m.run('poly', a, 3, 'over', 0), b.M, 1e-8, '始まり'); assert.ok(m.run('poly', a, 3, 'over', 1) > b.M + .5); assert.equal(m.chord('poly', a, m.run('poly', a, 3, 'over', 1)), null); }
  for (const a of bs) { const v = m.run('circ', a, 2, 'over', 1); assert.equal(m.chord('circ', a, v), null); assert.ok(m.dist(a, v) > 5); assert.ok(Math.abs(m.dist(a, m.run('circ', a, 2, 'up', 1)) - 5) < 1e-9); }
});
test('段階の説明：最大の頂点・辺の傾きとの大小が、総当たりの結果と合う', () => {
  const ps = t.params.find(p => p.type === 'step'), at = p => ({ '0,0': 'O', '6,0': 'A', '4,3': 'B', '0,5': 'C' })[p.map(v => MA.round(v, 6)).join()];
  near(m.EDGE.BC, -.5, 1e-12, 'BC'); near(m.EDGE.AB, -1.5, 1e-12, 'AB');
  for (const a of as) { const L = ps.steps({ ...MA.initState(t), mode: 'poly', a }), b = ext(poly, (x, y) => a * x + y), w = [...new Set(b.Mp.map(at).filter(Boolean))].sort().join(''); assert.equal(L[3].match(/mathrm\{(\w+)\}/)[1], w, `a=${a}`); assert.equal(L[5].includes('平行。'), w.length > 1); if (w.length === 1) { assert.ok(L[5].includes(`最後に $\\mathrm{${w}}$`)); assert.equal(w, -a > -.5 ? 'C' : -a < -1.5 ? 'A' : 'B'); } }
});
test('段階×k×a の全部で図がかける。最大・最小は、理由を見た段階から出る', () => {
  for (const [mode, ka, kb, A, K] of [['poly', 'a', 'k', MA.range(-1, 2.5, .25), [-7, -1, 0, 3, 5, 7, 11, 16]], ['circ', 'b', 'c', bs, [-12, -6.25, -2, 0, 2, 6.25, 12]]]) for (const a of A) for (const k of K) for (const st of MA.range(0, 5, .25)) {
    const s = MA.fix(t, { ...MA.initState(t), mode, [ka]: a, [kb]: k, st }), h = MA.render(t, 0, s, 366, 307, 15).svg(); assert.doesNotMatch(h, /NaN|undefined/, JSON.stringify(s)); assert.equal(h.includes('最大'), st > 2); if (st <= 3) assert.ok(!h.includes('最小')); if (st >= 4) assert.ok(h.includes('最小')); assert.equal(t.cases(s).groups.length, st < 5 ? 0 : 1);
  }
});
