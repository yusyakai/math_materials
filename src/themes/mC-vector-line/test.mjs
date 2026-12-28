import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const {m}=load('mC-vector-line');
const dist=([x,y],[u,v])=>Math.hypot(x-u,y-v);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9);
test('直線の式と距離の和から位置・両端・外分を全目盛りで判定',()=>{
  const {A,B}=m, ab=dist(A,B);
  for(let j=-4;j<=8;j++) {
    const t=j/4, {point:p,weights:[u,v],region}=m.locate(t);
    const [x,y]=p, ap=dist(p,A), pb=dist(p,B);
    near(2*y-x,8);
    near(ap,Math.abs(t)*ab);
    near(pb,Math.abs(1-t)*ab);
    near(u+v,1);
    near(x,u*A[0]+v*B[0]); near(y,u*A[1]+v*B[1]);
    const on=Math.abs(ap+pb-ab)<1e-8;
    assert.equal(region,ap===0 ? -1 : pb===0 ? 1 : on ? 0 : ap<pb ? -2 : 2);
    near(m.parameter(x,y),t);
    near(m.parameter(x-1,y+2),t);
  }
});
test('練習1 方向ベクトルで出発点と到着点を再現',()=>{
  const q=t=>[1+4*t,-2+3*t];
  assert.deepEqual(q(0),[1,-2]); assert.deepEqual(q(1),[5,1]);
});
test('練習2 内分点を距離比で検算',()=>{
  const A=[-3,2],B=[9,10],P=[0,4];
  near(dist(A,P)*3,dist(P,B)); near(dist(A,P)+dist(P,B),dist(A,B));
});
test('練習3 直線上にあるが線分外',()=>{
  const A=[2,1],B=[4,5],P=[5,7];
  near(dist(A,P),dist(A,B)+dist(B,P));
  near(dist(A,P)/dist(A,B),1.5);
});
test('練習4 2直線の交点を両方の一般形で確認',()=>{
  const [x,y]=[3,2];
  assert.equal(x-2*y,-1); assert.equal(x+y,5);
  assert.notEqual(1*1-(-2)*1,0);
  assert.deepEqual([1+2*1,1+1],[x,y]);
  assert.deepEqual([5-2,2],[x,y]);
});
