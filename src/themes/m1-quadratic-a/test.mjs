import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('m1-quadratic-a');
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
const as = MA.range(-3, 8, .25);
test('練習1 最小値の場合分け', () => { for (const a of as) near(a < 0 ? a * a + 3 : a <= 4 ? 3 : a * a - 8 * a + 19, brute(x => (x - a) ** 2 + 3, 0, 4)[1], 1e-5, a); });
test('練習2 最大値の場合分け', () => { for (const a of as) near(a < 2 ? a * a - 8 * a + 19 : a === 2 ? 7 : a * a + 3, brute(x => (x - a) ** 2 + 3, 0, 4)[0], 1e-9, a); });
test('練習3 右端が動く', () => { for (const a of as.filter(a => a > 0)) { const [M, L] = brute(x => x * x - 6 * x + 10, 0, a); near(a < 3 ? a * a - 6 * a + 10 : 1, L, 1e-5, a); near(a <= 6 ? 10 : a * a - 6 * a + 10, M, 1e-9, a); } });
test('練習4 m(a)=1 となる a は 1 だけ', () => { const f = a => brute(x => x * x - 2 * a * x + 2, 0, 2)[1]; for (const a of as) near(a < 0 ? 2 : a <= 2 ? 2 - a * a : 6 - 4 * a, f(a), 1e-5, a); near(f(1), 1, 1e-9, 'a=1'); const sols = MA.range(-3, 8, .01).filter(a => Math.abs(f(a) - 1) < 1e-4); assert.deepEqual([...sols], [1]); });
test('練習5 上に凸で区間が動く', () => { for (const a of as) near(a < 1 ? -a * a + 2 * a + 4 : a <= 2 ? 5 : -a * a + 4 * a + 1, brute(x => -x * x + 4 * x + 1, a, a + 1)[0], 1e-5, a); });
