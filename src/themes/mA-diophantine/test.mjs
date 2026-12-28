import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const { m } = load('mA-diophantine');

function enumerate(a, b, n) {
  const pairs = [];
  for (let x = 0; a*x <= n; x++)
    for (let y = 0; b*y <= n; y++)
      if (a*x + b*y === n) pairs.push([x,y]);
  return pairs;
}
test('全30本の直線と第一象限・軸上の格子点を全数照合', () => {
  for (let n = 1; n <= 30; n++) {
    const { x, y, points } = m.solve(n);
    assert.ok(x >= 0 && x < 5 && Number.isInteger(y));
    assert.equal(3*x + 5*y, n);
    assert.deepEqual(Array.from(points,p => [...p]), enumerate(3,5,n));
    assert.equal(new Set(Array.from({length:5},(_,i)=>(3*i)%5)).size,5);
    for (let i=0; i<=10; i++) assert.ok(Math.abs(3*i+5*m.height(n,i)-n) < 1e-10);
  }
});
test('練習1 非負の整数解', () => assert.deepEqual(enumerate(2,5,17),[[1,3],[6,1]]));
test('練習2 整除性', () => assert.deepEqual(enumerate(4,6,19),[]));
test('練習3 正の整数解のみ', () =>
  assert.deepEqual(enumerate(4,7,56).filter(([x,y])=>x*y>0),[[7,4]]));
test('練習4 表せない最大の数と連続3数', () => {
  const missed = [];
  for (let n=1;n<=20;n++) if (!enumerate(3,7,n).length) missed.push(n);
  assert.equal(missed.at(-1),11);
  assert.deepEqual([12,13,14].map(n=>enumerate(3,7,n)[0]),[[4,0],[2,1],[0,2]]);
});
