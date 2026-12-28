import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const { m } = load('m3-rational');
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-8);

test('全目盛りで元の分数式に代入し、両側からの近づき方と穴を確かめる', () => {
  for (let a = -6; a <= 2; a++) {
    const r = m.solve(a);
    assert.equal(r.value(1), null);
    assert.equal(r.hole, 2 + a === 0);
    for (const side of [-1, 1]) {
      for (let i = 1; i <= 120; i++) {
        const [x, y] = m.point(r.k, side * i / 20);
        near(y * (x - 1), 2 * x + a);
        near(r.value(x), y);
        assert.equal(Math.sign(y - 2), r.sign === 0 ? 0 : r.sign * side);
      }
      near(r.value(1 + side * 1e10), 2);
      const v = r.value(1 + side * 1e-6);
      assert.ok(r.hole ? v === 2 : Math.abs(v) > 9e5);
    }
  }
});
test('練習1 移した座標の積', () => {
  for (let x = -9; x <= 9; x++) if (x !== -2) near((x + 2) * ((3*x - 1)/(x+2) - 3), -7);
});
test('練習2 除外点の両側', () => {
  for (const x of [0, 2, 2.99, 3.01, 5]) near((6 - 2*x)/(x-3), -2);
  assert.equal(6 - 2*3, 0);
});
test('練習3 点を通る定数を総当たり', () => {
  const matches = Array.from({ length: 41 }, (_, i) => i - 20).filter(b => (2*5+b)/(5-3) === 4);
  assert.deepEqual(matches, [-2]);
});
test('練習4 直線との交点を元の式から数える', () => {
  const roots = [];
  for (let i = -100; i <= 100; i++) {
    const x = i/10;
    if (x !== 2 && (x + 2)/(x - 2) === x-1) roots.push(x);
  }
  assert.deepEqual(roots, [0, 4]);
});
