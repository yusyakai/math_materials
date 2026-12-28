import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-quadratic-a');
/** 別の方法：定義域を細かく刻み（両端を含む）、値を総当たりで比べる */
const brute = (f, lo, hi, n = 4000) => { let M = -Infinity, L = Infinity; for (let i = 0; i <= n; i++) { const v = f(lo + (hi - lo) * i / n); if (v > M) M = v; if (v < L) L = v; } return [M, L]; };
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const expanded = { axis: (x, a) => x * x - 2 * a * x + a * a + 2, right: x => x * x - 4 * x + 6, slide: x => x * x - 4 * x + 6 };
for (const [mode, a0, a1] of [['axis', -1, 3], ['right', .2, 5], ['slide', -1, 3]]) for (const up of [false, true])
  test(`最大・最小が総当たりと一致 ${mode} ${up ? '上に凸' : '下に凸'}（境界を含む全スライダー値）`, () => {
    for (const a of MA.range(a0, a1, .1)) {
      const r = m.solve(mode, up, a), g = x => up ? 11 - expanded[mode](x, a) : expanded[mode](x, a), [M, L] = brute(g, r.lo, r.hi);
      near(r.max.v, M, 2e-6, `最大 a=${a}`); near(r.min.v, L, 2e-6, `最小 a=${a}`);
      for (const k of ['max', 'min']) for (const x of r[k].x) { assert.ok(x >= r.lo - 1e-9 && x <= r.hi + 1e-9); near(g(x), r[k].v, 1e-9, `代入 a=${a}`); }
    }
  });
test('表の3か所：定義域の中にある所の最大・最小が総当たりと一致し、軸から遠いほど高い（上に凸は低い）', () => {
  for (const [mode, a0, a1] of [['axis', -1, 3], ['right', .2, 5], ['slide', -1, 3]]) for (const up of [false, true]) for (const a of MA.range(a0, a1, .1)) {
    const P = m.places(mode, up, a), g = x => up ? 11 - expanded[mode](x, a) : expanded[mode](x, a), lo = P[0].x, hi = P[2].x, [M, L] = brute(g, lo, hi), In = P.filter(q => q.inside), v = In.map(q => q.v);
    near(Math.max(...v), M, 2e-6, `最大 a=${a}`); near(Math.min(...v), L, 2e-6, `最小 a=${a}`); assert.equal(P[1].inside, P[1].x >= lo - 1e-9 && P[1].x <= hi + 1e-9);
    for (const q of P) near(q.v, g(q.x), 1e-9, '代入');
    const s = up ? -1 : 1, e = P[0].d - P[2].d; if (Math.abs(e) < 1e-9) near(P[0].v, P[2].v, 1e-9, `そろう a=${a}`); else assert.ok(s * e * (P[0].v - P[2].v) > 0, `遠いほうが高い a=${a}`);
  }
});
test('境目：両端の高さが等しいときだけ2か所', () => { assert.equal(m.solve('axis', false, 1).max.x.length, 2); assert.equal(m.solve('right', false, 4).max.x.length, 2); assert.equal(m.solve('slide', true, 1).min.x.length, 2); assert.equal(m.solve('axis', false, 1.1).max.x.length, 1); });
test('段階の境目：場所が入れかわる a を、総当たりの最大・最小の位置から探した値と一致する', () => {
  for (const [mode, a0, a1] of [['axis', -1, 3], ['right', .2, 5], ['slide', -1, 3]]) {
    // 端の値：最小をとる点が「左端・中・右端」のどれか、最大をとる端が左右どちらかを、刻みの総当たりだけで決める
    const at = a => { const { lo, hi } = m.setup(mode, false, a), g = x => expanded[mode](x, a); let b = 0, v = Infinity; for (let i = 0; i <= 400; i++) { const y = g(lo + (hi - lo) * i / 400); if (y < v - 1e-12) { v = y; b = i; } } return [b === 0 ? 'l' : b === 400 ? 'r' : 'c', Math.sign(MA.round(g(hi) - g(lo), 9))]; };
    const as = MA.range(a0, a1, .1), N = [], F = as.filter(a => at(a)[1] === 0);
    as.forEach((a, i) => { if (i && at(a)[0] !== at(as[i - 1])[0]) N.push(MA.round((a + as[i - 1]) / 2, 6)); });
    assert.deepEqual([...F], [m.EDGE[mode].far], `最大の境目 ${mode}`); assert.equal(N.length, m.EDGE[mode].near.length); N.forEach((v, i) => near(v, m.EDGE[mode].near[i], .0501, `最小の境目 ${mode}`));
  }
});
test('左端の長さを移す：途中も長さと高さが同じで、移った先は放物線の上（全目盛り・途中）', () => {
  for (const [mode, a0, a1] of [['axis', -1, 3], ['right', .2, 5], ['slide', -1, 3]]) for (const up of [false, true]) for (const a of MA.range(a0, a1, .1)) {
    const { p, lo, hi } = m.setup(mode, up, a), g = x => up ? 11 - expanded[mode](x, a) : expanded[mode](x, a), q = m.fold(mode, a, 1);
    assert.equal(q.on, lo < p - 1e-9 && p < hi - 1e-9); near(g(q.to), g(lo), 1e-9, `同じ高さ a=${a}`); near(q.to - p, p - lo, 1e-9, '同じ長さ');
    for (const u of [0, .25, .5, .75, 1]) { const w = m.fold(mode, a, u); near(w.x1 - w.x0, p - lo, 1e-9, '長さは変わらない'); } near(q.x0, p, 1e-9, '軸から始まる');
    if (q.on && Math.abs(q.to - hi) > 1e-9) assert.equal(q.to < hi, up ? g(q.to) > g(hi) : g(q.to) < g(hi), `同じ側では遠いほうが高い a=${a}`);
  }
});
test('段階の説明：最大・最小の場所が総当たりと合い、段階×値の全部で図がかける', () => {
  const ps = t.params.find(p => p.type === 'step');
  for (const [mode, k, a0, a1] of [['axis', 'a', -1, 3], ['right', 'b', .2, 5], ['slide', 'c', -1, 3]]) for (const up of [false, true]) for (const a of MA.range(a0, a1, .1)) {
    const s = MA.fix(t, { ...MA.initState(t), mode, up, [k]: a }), L = ps.steps(s), g = x => up ? 11 - expanded[mode](x, a) : expanded[mode](x, a), { lo, hi } = m.setup(mode, up, a), [M, l] = brute(g, lo, hi, 400), N = up ? M : l, F = up ? l : M; assert.equal(L.length, 7);
    const eN = Math.abs(g(lo) - N) < 1e-9 && N !== g((lo + hi) / 2) && !L[2].includes('頂点') ? '左端' : Math.abs(g(hi) - N) < 1e-9 && !L[2].includes('頂点') ? '右端' : '頂点'; assert.ok(L[2].includes(eN), `${mode} a=${a} ${L[2]}`);
    if (L[2].includes('頂点')) assert.ok(Math.abs(g(m.setup(mode, up, a).p) - N) < 1e-3 && L[2].includes('定義域の中'));
    const tie = Math.abs(g(lo) - g(hi)) < 1e-9; assert.equal(L[5].includes('両端で'), tie); if (!tie) assert.ok(L[5].includes(Math.abs(g(lo) - F) < 1e-9 ? '遠いのは左端' : '遠いのは右端'), `${mode} a=${a} ${L[5]}`);
    for (const st of [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]) { const h = MA.render(t, 0, { ...s, st }, 366, 300, 15).svg(); assert.doesNotMatch(h, /NaN|undefined/); assert.equal(/最大|最小/.test(h), st > 1, `答えを先に出さない st=${st}`); for (const c of t.cases({ ...s, st }).groups) assert.equal(c.items.filter(x => x.on).length, 1); }
  }
});
const as = MA.range(-3, 8, .25);
test('練習1 最小値の場合分け', () => { for (const a of as) near(a < 0 ? a * a + 3 : a <= 4 ? 3 : a * a - 8 * a + 19, brute(x => (x - a) ** 2 + 3, 0, 4)[1], 1e-5, a); });
test('練習2 最大値の場合分け', () => { for (const a of as) near(a < 2 ? a * a - 8 * a + 19 : a === 2 ? 7 : a * a + 3, brute(x => (x - a) ** 2 + 3, 0, 4)[0], 1e-9, a); });
test('練習3 右端が動く', () => { for (const a of as.filter(a => a > 0)) { const [M, L] = brute(x => x * x - 6 * x + 10, 0, a); near(a < 3 ? a * a - 6 * a + 10 : 1, L, 1e-5, a); near(a <= 6 ? 10 : a * a - 6 * a + 10, M, 1e-9, a); } });
test('練習4 m(a)=1 となる a は 1 だけ', () => { const f = a => brute(x => x * x - 2 * a * x + 2, 0, 2)[1]; for (const a of as) near(a < 0 ? 2 : a <= 2 ? 2 - a * a : 6 - 4 * a, f(a), 1e-5, a); near(f(1), 1, 1e-9, 'a=1'); const sols = MA.range(-3, 8, .01).filter(a => Math.abs(f(a) - 1) < 1e-4); assert.deepEqual([...sols], [1]); });
test('練習5 上に凸で区間が動く', () => { for (const a of as) near(a < 1 ? -a * a + 2 * a + 4 : a <= 2 ? 5 : -a * a + 4 * a + 1, brute(x => -x * x + 4 * x + 1, a, a + 1)[0], 1e-5, a); });
