import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const { m } = load('m2-am-gm');
const near = (x,y) => assert.ok(Math.abs(x-y) < 1e-10);

test('各分点で積の平方根を直接求め、円の高さ・直角・等号を照合', () => {
  for (const sum of [10,14]) for (let a=1; a<sum; a++) {
    const b=sum-a, {radius:r,height:h,equal,angle} = m.section(a,b);
    near(h,Math.sqrt(a*b));
    near(a*(a-sum)+h*h,0); // PA と PB の内積
    near(r-h,(Math.sqrt(a)-Math.sqrt(b))**2/2);
    assert.equal(equal,r===h);
    for (let i=0; i<=20; i++) {
      const [x,y] = m.endpoint(r,angle,i/20);
      near(Math.hypot(x-r,y),sum/2);
      if (i===20) { near(x,a); near(y,h); }
    }
  }
});
test('練習1 和と積を直接計算', () => { near((4+36)/2,20); near(Math.sqrt(4*36),12); });
test('練習2 和が24のときの最大積を平方完成で照合', () => {
  for (let i=1; i<240; i++) {
    const a=i/10;
    near(144-a*(24-a),(a-12)**2);
    assert.equal(a*(24-a)===144,a===12);
  }
});
test('練習3 最小値との差に正の x を掛ける', () => {
  for (let i=1; i<=300; i++) {
    const x=i/10;
    near(x*(x+49/x-14),(x-7)**2);
    assert.equal(x+49/x===14,x===7);
  }
});
test('練習4 正の二数の制約を代入し平方完成で確認', () => {
  for (let i=1; i<150; i++) {
    const x=i/10, y=(30-2*x)/3;
    near(37.5-x*y,2*(x-7.5)**2/3);
    if (x===7.5) { near(y,5); near(x*y,37.5); }
  }
});
