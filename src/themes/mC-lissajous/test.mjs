import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from '../../../scripts/lib.mjs';
const {m}=load('mC-lissajous');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);
test('両設定の全49目盛りで、時刻を総当たりして同じ横座標にある点を照合',()=>{
  for(const mode of ['sin','cos']) {
    const points=Array.from({length:49},(_,j)=>m.point(m.angle(j),mode));
    for (let j=0;j<=48;j++) {
      const [x,y]=points[j], other=m.partner(j), [u,v]=points[other];
      near(x,u);
      near(v,mode==='sin' ? -y : y);
      assert.equal(m.partner(other),j%48);
      const actual=[];
      for (const [a,b] of points) if (Math.abs(a-x)<1e-9 && !actual.some(q=>Math.abs(b-q)<1e-9)) actual.push(b);
      actual.sort((a,b)=>a-b);
      const values=m.heights(x,mode);
      assert.equal(actual.length,values.length);
      actual.forEach((z,i)=>near(z,values[i]));
    }
    assert.equal(m.heights(1.01,mode).length,0);
    assert.equal(m.heights(-1.01,mode).length,0);
  }
});
test('媒介変数を消去した式から逆に時刻を復元し、余分な枝がないことを確認',()=>{
  for (let i=-100;i<=100;i++) for (const mode of ['sin','cos']) {
    const x=i/100, a=Math.asin(x);
    const pair=[a,Math.PI-a].map(t=>m.point(t,mode)[1]);
    for (const y of m.heights(x,mode)) assert.ok(pair.some(v=>Math.abs(y-v)<1e-9));
  }
});
test('練習1 角を2倍したときの点',()=>{
  near(Math.sin(2*Math.PI/3),Math.sqrt(3)/2);
  near(Math.sin(Math.PI/3),Math.sqrt(3)/2);
});
test('練習2 余弦を用いた軌跡',()=>{
  for (let j=0;j<=120;j++) {
    const t=j*Math.PI/60;
    near(Math.cos(2*t),2*Math.cos(t)**2-1);
  }
});
test('練習3 最大の高さの絶対値と横座標を走査',()=>{
  const xs=new Set();
  for(let i=0;i<2400;i++) {
    const t=Math.PI*i/1200, y=3*Math.sin(2*t);
    assert.ok(Math.abs(y)<=3);
    if (Math.abs(y)>3-1e-10) xs.add(Math.round(2*Math.sin(t)*1e6));
  }
  assert.deepEqual(xs,new Set([-1414214,1414214]));
});
test('練習4 位相が異なる2時刻の高さを直接比較',()=>{
  const y=t=>Math.sin(2*t+Math.PI/4), xs=new Set();
  for (let i=0;i<720;i++) {
    const t=Math.PI*i/360;
    if (Math.abs(y(t)-y(Math.PI-t))<1e-10) xs.add(Math.round(1000*Math.sin(t))/1000);
  }
  assert.deepEqual(xs,new Set([-1,0,1]));
});
