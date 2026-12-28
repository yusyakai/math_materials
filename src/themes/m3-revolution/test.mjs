import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m3-revolution');
const PI = Math.PI, near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 図形の条件（上の曲線・下の曲線）。math.js とは別に書く */
const shape = { root: [x => x ** .5, () => 0, 4], sq: [x => x ** 2, () => 0, 1], sin: [x => Math.cos(x - PI / 2), () => 0, PI], two: [x => x, x => x ** 2, 1] };
const xsOf = k => k === 'root' ? MA.range(0, 4, .1) : k === 'sin' ? MA.range(0, 24, 1).map(i => i * PI / 24) : MA.range(0, 1, .01);
/** 薄い円板の和（中点）。断面は幅 dr の細い輪 2πr dr の和で出し、πr² の公式を使わない */
const ringArea = (lo, hi, n = 200) => { let s = 0; const d = (hi - lo) / n; for (let i = 0; i < n; i++) s += 2 * PI * (lo + (i + .5) * d) * d; return s; };
const disks = (hi, lo, a, b, n = 2000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + .5) * h; s += ringArea(lo(x), hi(x), 20) * h; } return s; };
/** 円筒の皮の和：半径 r の円筒の皮が通る x の長さを数えて 2πr×長さ を足す（符号つきの y を |y| に折り返すので、軸をまたぐ図形にも使える） */
const shells = (hi, lo, a, b, R, nr = 1500, nx = 3000) => { let s = 0; const dr = R / nr, h = (b - a) / nx, X = Array.from({ length: nx }, (_, i) => a + (i + .5) * h), H = X.map(hi), L = X.map(lo); for (let j = 0; j < nr; j++) { const r = (j + .5) * dr; let c = 0; for (let i = 0; i < nx; i++) if ((r >= L[i] && r <= H[i]) || (-r >= L[i] && -r <= H[i])) c++; s += 2 * PI * r * c * h * dr; } return s; };
for (const k in shape) {
  const [f, g, b] = shape[k];
  test(`断面積が細い輪の和と一致 ${k}（全目盛り）`, () => { for (const x of xsOf(k)) near(m.S(k, x), ringArea(g(x), f(x)), 1e-9, `x=${x}`); });
  test(`体積が薄い円板の和と一致 ${k}（全目盛り・両端）`, () => { for (const x of xsOf(k)) near(m.V(k, x), disks(f, g, 0, x, 1000), 3e-6, `x=${x}`); assert.equal(m.V(k, 0), 0); });
  test(`全体の体積が円筒の皮の和と一致 ${k}`, () => near(m.V(k, b), shells(f, g, 0, b, k === 'root' ? 2 : 1), 4e-3 * m.V(k, b), k));
  test(`V の増える割合が断面積 ${k}`, () => { for (const x of xsOf(k).slice(1, -1)) near((m.V(k, x + 1e-4) - m.V(k, x - 1e-4)) / 2e-4, ringArea(g(x), f(x)), 1e-5, `x=${x}`); });
}
test('表の値：穴のある断面と、線分が半径の円の面積が、細い輪の和と一致し、途中では等しくない（全目盛り）', () => { for (const x of xsOf('two')) { const o = ringArea(x * x, x), b = ringArea(0, x - x * x), rows = t.table(MA.fix(t, { ...MA.initState(t), f: 'two', p: x, st: 2 }), () => true).rows; near(m.solid('two', x), b, 1e-9, `x=${x}`); [o, b].forEach((v, i) => { const w = parseFloat(rows[i][1].value.slice(1)); assert.ok(v / PI - w > -1e-9 && v / PI - w < 1e-4, `${x} ${i} ${w}`); }); if (x > 0 && x < 1) assert.ok(o - b > 1e-9 && o - b > 2 * PI * x * x * (x - x * x) - 1e-9, `差 ${x}`); } assert.equal(t.table(MA.initState(t), () => true), null); });
test('円板の列：合計（断面積×厚さ）がグラフの長方形の合計と同じで、枚数をふやすと体積に近づく。x のある円板の番号も正しい', () => { for (const k in shape) { const [f, g, b] = shape[k]; let last = 9;
  for (const n of [8, 16, 48, 1000]) { const D = m.disks(k, n); assert.equal(D.length, n); let v = 0; D.forEach((d, i) => { near(d.x0, i ? D[i - 1].x1 : 0, 1e-12, 'すき間なし'); near(d.R, f(d.x1), 1e-9, '外'); near(d.r, g(d.x1), 1e-12, '内'); const a = ringArea(d.r, d.R); near(a, m.S(k, d.x1), 1e-9, `長方形の縦 ${k} ${i}`); v += a * (d.x1 - d.x0); }); near(D[n - 1].x1, b, 1e-12, '右端'); const e = Math.abs(v - shells(f, g, 0, b, k === 'root' ? 2 : 1)); assert.ok(e <= last + 1e-3, k); last = e; }
  assert.ok(last < 6e-3 * m.V(k, b) + 1e-3, `極限 ${k} ${last}`); for (const n of [8, 48]) for (const x of xsOf(k)) { const d = m.disks(k, n)[m.index(k, n, x) - 1]; assert.ok(x > d.x0 - 1e-9 && x <= d.x1 + 1e-9 || x === 0, `${k} ${n} ${x}`); } } });
test('段階：6つ。答えの体積は最後の段階で初めて出る', () => { const p = t.params.find(q => q.type === 'step'); for (const f of Object.keys(shape)) for (const st of MA.range(0, 5, .25)) { const s = MA.fix(t, { ...MA.initState(t), f, st }), r = t.readout(s).map(q => q[0]); assert.equal(p.steps(s).length, 6); assert.equal(r.includes('求める体積 $V$'), st === 5); assert.equal(r.includes('断面積 $S(x)$'), st >= 2); assert.equal(t.plots.filter(q => !q.when || q.when(s)).length, 2); } });
test('表示する全体の体積の式', () => { near(m.V('root', 4), 8 * PI, 1e-9, 'root'); near(m.V('sq', 1), PI / 5, 1e-9, 'sq'); near(m.V('sin', PI), PI ** 2 / 2, 1e-9, 'sin'); near(m.V('two', 1), 2 * PI / 15, 1e-9, 'two'); });
test('発問の答え：4分の1、断面積が最大の x、4倍', () => {
  near(disks(...shape.root.slice(0, 2), 0, 2) / disks(...shape.root.slice(0, 2), 0, 4), .25, 1e-6, '発問1');
  const best = (k, h) => { let b = 0; for (let i = 0; i <= 1e4; i++) { const x = shape[k][2] * i / 1e4; if (h(x) > h(b)) b = x; } return b; };
  near(best('sin', x => ringArea(0, shape.sin[0](x), 10)), PI / 2, 1e-3, '発問2');
  near(best('two', x => x - x * x), .5, 1e-3, '線分'); near(best('two', x => ringArea(x * x, x, 10)), Math.SQRT1_2, 1e-3, '発問3');
  near(disks(...shape.two.slice(0, 2), 0, 1) / disks(x => x - x * x, () => 0, 0, 1), 4, 1e-4, '発問4');
});
test('見取り図：手前と奥の分け方が、面の向きを差分で調べた結果と一致', () => {
  for (const k in shape) for (const [r, d] of [[m.F[k].f, m.F[k].df], ...(k === 'two' ? [[m.F[k].g, m.F[k].dg]] : [])]) for (const u of MA.range(.05, .95, .1)) for (let i = 0; i < 48; i++) {
    const x = u * m.F[k].b, p = (i + .37) * PI / 24, e = 1e-5, P = (x, p) => m.pos(x, r(x), p), D = (a, b) => a.map((v, j) => (v - b[j]) / (2 * e));
    const a = D(P(x, p + e), P(x, p - e)), b = D(P(x + e, p), P(x - e, p)); let N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const c = P(x, p); if (N[1] * c[1] + N[2] * c[2] < 0) N = N.map(v => -v); const dot = N.reduce((s, v, j) => s + v * m.eye[j], 0) / Math.hypot(...N); if (Math.abs(dot) < 1e-3) continue;
    const inside = m.spans(d(x), 2 * PI, true).some(q => [p - 2 * PI, p, p + 2 * PI].some(w => w >= q[1] && w <= q[2])); assert.equal(inside, dot > 0, `${k} x=${x} p=${p}`);
  } });
test('見取り図：手前と奥の範囲を合わせると、回した角度になる', () => { for (const d of [-1, 0, .5, 1, 2, 9]) for (const a of MA.range(0, 360, 5)) { const th = a * PI / 180; let s = 0; for (const w of [true, false]) for (const q of m.spans(d, th, w)) s += q[2] - q[1]; near(s, th, 1e-7, `d=${d} ${a}°`); } });
test('練習1', () => near(28 * PI / 15, disks(x => x * x + 1, () => 0, 0, 1), 1e-5, '練習1'));
test('練習2', () => near(PI * (Math.E ** 2 - 1) / 2, disks(Math.exp, () => 0, 0, 1), 1e-5, '練習2'));
test('練習3', () => { near(3 * PI / 10, disks(Math.sqrt, x => x * x, 0, 1), 1e-5, '円板'); near(3 * PI / 10, shells(Math.sqrt, x => x * x, 0, 1, 1), 2e-3, '円筒'); });
test('練習4', () => { const h = x => Math.sqrt(Math.max(0, 1 - x * x)); near(4 * PI ** 2, shells(x => 2 + h(x), x => 2 - h(x), -1, 1, 3), .04, '円筒'); near(4 * PI ** 2, disks(x => 2 + h(x), x => 2 - h(x), -1, 1, 20000), 1e-4, '円板'); });
test('練習5 軸をまたぐ図形', () => near(20 * PI / 3, shells(x => x, x => x * x - 2 * x, 0, 3, 3), .03, '円筒'));
