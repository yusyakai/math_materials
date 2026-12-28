import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const {m}=load('m3-param-count');

// 交点の個数を、細かい等間隔の標本での符号変化と零点から求める。
// 接する点が標本に含まれるように、整数の千分の一刻みで走査する。
function scan(g,lo,hi) {
  let n=0, before;
  for (let i=lo*1000; i<=hi*1000; i++) {
    const v=g(i/1000), sign=Math.abs(v)<1e-12 ? 0 : Math.sign(v);
    if (sign===0 || sign*before<0) n++;
    before=sign;
  }
  return n;
}
test('全目盛りで元の式への代入と交点の独立走査。接点は各1個',()=>{
  for (let i=-2; i<=12; i++) {
    const a=i/2, roots=m.roots(a);
    const residual=x=>x*x-a*Math.exp(x-2);
    assert.equal(roots.length,scan(residual,-2,12));
    roots.forEach((x,j)=>{
      assert.ok(Math.abs(residual(x))<1e-9);
      assert.ok(x>-1.25 && x<7.25);
      if (j) assert.ok(x>roots[j-1]);
    });
  }
  assert.deepEqual([...m.roots(0)],[0]);
  assert.equal(m.roots(4)[1],2);
});
test('導関数を数値微分と照合。図の外まで伸びる小さい正の高さも確かめる',()=>{
  for (let i=-10;i<90;i++) {
    const x=i/10, h=1e-5;
    assert.ok(Math.abs((m.value(x+h)-m.value(x-h))/(2*h)-m.slope(x))<1e-6);
  }
  const r=m.roots(.001);
  assert.equal(r.length,3);
  assert.ok(r[2]>7.25 && Math.abs(m.value(r[2])-.001)<1e-10);
});
test('練習1 接点',()=>assert.equal(scan(x=>x*Math.exp(1-x)-1,-2,12),1));
test('練習2 極大値の半分',()=>assert.equal(scan(x=>x*Math.exp(1-x)-.5,-2,12),2));
test('練習3 対数関数の二つの解の条件',()=>{
  for (const [b,n] of [[-.2,1],[0,1],[.2,2],[.4,0]]) {
    assert.equal(scan(x=>Math.log(x)-b*x,.001,30),n);
  }
  assert.equal(Math.log(Math.E)/Math.E,1/Math.E);
  assert.ok(Math.log(2)/2<1/Math.E && Math.log(3)/3<1/Math.E);
});
test('練習4 指数関数と放物線の交点を直接数える',()=>{
  for (const [a,n] of [[-1,0],[0,0],[1,1],[Math.exp(2)/4,2],[3,3]])
    assert.equal(scan(x=>Math.exp(x)-a*x*x,-10,12),n);
});
