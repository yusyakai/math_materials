import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const { m } = load('mB-induction');

function cells(x,y,w,h) {
  const a=[];
  for (let i=x; i<x+w; i++) for (let j=y; j<y+h; j++) a.push([i,j]);
  return a;
}
test('各 k で2枚目から切り出した部分が、拡大した正方形の差に過不足なく入る',()=>{
  for (let k=5; k<=10; k++) {
    const parts=m.pieces(k), x=m.start(k);
    const src=cells(x,0,k,k).map(String), dest=cells(0,0,k+1,k+1).map(String);
    const old=cells(0,0,k,k).map(String), left=new Set(src);
    for (const p of parts) {
      for (const c of cells(...m.position(p,0),p.w,p.h)) assert.ok(left.delete(String(c)));
      old.push(...cells(...m.position(p,1),p.w,p.h).map(String));
    }
    assert.deepEqual(old.sort(),dest.sort());
    const values=m.compare(k);
    assert.equal(values.spare,left.size);
    assert.equal(values.double,2*src.length);
    assert.equal(values.next,dest.length);
    assert.ok(values.spare>0 && 2**k>src.length && 2**(k+1)>values.double);
    // 各移動の途中でも、残りのマスと先に置いた部品を横切らない。
    const fixed=[...cells(0,0,k,k),...[...left].map(s=>s.split(',').map(Number))];
    for (let i=0; i<parts.length; i++) for (let j=0; j<=60; j++) {
      const p=parts[i], [a,b]=m.position(p,j/60);
      const blockers=fixed.slice();
      parts.forEach((other,z)=>{
        if (z!==i) blockers.push(...cells(...m.position(other,z<i?1:0),other.w,other.h));
      });
      for (const [u,v] of blockers)
        assert.ok(a>=u+1 || a+p.w<=u || b>=v+1 || b+p.h<=v);
    }
  }
});
test('出発点と補助不等式',()=>{
  assert.equal(2**4,4**2);
  assert.equal(2**5-5**2,7);
  for(let k=5; k<=100; k++) assert.equal(m.compare(k).spare,(k-1)**2-2);
});
test('練習1 一つ前では等号',()=>{assert.equal(3**1,2*1+1);assert.equal(3**2-5,4);});
test('練習2 2の累乗の下界',()=>{
  for (let n=1n; n<=100n; n++) assert.ok(2n**n>=n+1n && 2n*(n+1n)>=n+2n);
});
test('練習3 階乗と累乗',()=>{
  let f=6n;
  for (let n=4n; n<=60n; n++) { f*=n; assert.ok(f>2n**n); }
});
test('練習4 立方の境目と帰納段階',()=>{
  assert.ok(2**9<9**3);
  for (let n=10n; n<=100n; n++) assert.ok(2n**n>n**3n && 2n*n**3n>(n+1n)**3n);
});
test('移していない部分の輪郭は、残りのマスの数と一致する',()=>{
  const area=ps=>Math.abs(ps.reduce((s,[a,b],i)=>{ const [c,d]=ps[(i+1)%ps.length]; return s+a*d-b*c; },0))/2;
  for (let k=5; k<=10; k++) {
    assert.deepEqual([2,3,4,5,6,7].map(st=>area(m.rest(k,st))),[k*k,k*k-k,k*k-2*k+1,k*k-2*k-1,k*k-2*k-1,k*k-2*k-1]);
    for (let st=2; st<8; st++) for (const [x,y] of m.rest(k,st)) assert.ok(x>=m.start(k) && x<=m.start(k)+k && y>=0 && y<=k);
  }
});
