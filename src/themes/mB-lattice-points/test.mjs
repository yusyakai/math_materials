import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const { m } = load('mB-lattice-points');
function enumerate(n,accept) {
  const result=[];
  for (let x=-n; x<=n; x++) for (let y=-n; y<=n; y++)
    if (accept(x,y)) result.push([x,y].join(','));
  return result.sort();
}
test('閉領域と開領域を全列挙し、座標の一意性と個数を確認', () => {
  for (let n=1; n<=7; n++) for (const include of [false,true]) {
    const ref=enumerate(n,(x,y)=>include ? Math.abs(x)+Math.abs(y)<=n : Math.abs(x)+Math.abs(y)<n);
    const {last,total}=m.count(n,include);
    const seen=['0,0'];
    for (let k=1; k<=last; k++) {
      const sides=m.sides(k);
      assert.equal(sides.length,4);
      for (const group of sides) {
        assert.equal(group.length,k);
        for (const p of group) seen.push(p.join(','));
      }
    }
    assert.deepEqual(seen.sort(),ref);
    assert.equal(total,ref.length);
  }
});
test('練習1 周だけ',()=>assert.equal(enumerate(8,(x,y)=>Math.abs(x)+Math.abs(y)===8).length,32));
test('練習2 境界を含めない',()=>assert.equal(enumerate(9,(x,y)=>Math.abs(x)+Math.abs(y)<9).length,145));
test('練習3 二つの境界を含む帯',()=>assert.equal(enumerate(8,(x,y)=>{
  const k=Math.abs(x)+Math.abs(y);
  return 3<=k && k<=8;
}).length,132));
test('練習4 軸上の点を除く第一象限',()=>assert.equal(enumerate(12,(x,y)=>x>0 && y>0 && x+y<=12).length,66));
