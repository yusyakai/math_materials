import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('m1-conditions');

test('真理値を直接列挙して両方向を照合し、示した反例を検査', () => {
  // 端はすべて半整数。1/4刻みなら全端点と区間の内部を含む。
  const xs = MA.range(-6, 6, .25);
  for (const center of [0, 1]) for (const a of MA.range(0, 4, .5)) {
    const r = m.solve(a, center);
    const p = x => Math.abs(x) <= a, q = x => (x - center)**2 <= 4;
    assert.equal(r.sufficient, xs.every(x => !p(x) || q(x)));
    assert.equal(r.necessary, xs.every(x => !q(x) || p(x)));
    if (!r.sufficient) assert.ok(p(r.forward) && !q(r.forward));
    if (!r.necessary) assert.ok(q(r.reverse) && !p(r.reverse));
  }
});
const grid = MA.range(-10, 10, .125);
const implies = (p, q) => grid.every(x => !p(x) || q(x));
test('練習1 十分だけ', () => {
  const p = x => x > 5, q = x => x > 2;
  assert.ok(implies(p,q) && !implies(q,p) && q(3) && !p(3));
});
test('練習2 平方と絶対値', () => {
  for (const x of grid) assert.equal(x*x <= 9, Math.abs(x) <= 3);
});
test('練習3 必要だけ', () => {
  const p = x => x*x < 25, q = x => x > -2 && x < 4;
  assert.ok(implies(q,p) && !implies(p,q) && p(-3) && !q(-3));
});
test('練習4 開区間の端が一致する境目', () => {
  for (const a of MA.range(0, 7, .25)) {
    const p = x => Math.abs(x) <= a, q = x => x > -2 && x < 5;
    assert.equal(implies(p,q), a < 2);
    assert.equal(implies(q,p), a >= 5);
  }
});
