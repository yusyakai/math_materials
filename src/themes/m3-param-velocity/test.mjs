import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../../scripts/lib.mjs';
const { m } = load('m3-param-velocity');
const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
const slope=(f,t,h=1e-5)=>(f(t+h)-f(t-h))/(2*h);
function path(f,a,b,n=5000) {
  let length=0, p=f(a);
  for (let i=1; i<=n; i++) {
    const q=f(a+(b-a)*i/n);
    length+=Math.hypot(q[0]-p[0],q[1]-p[1]);
    p=q;
  }
  return length;
}
test('時刻の全目盛りで数値微分、折れ線長、積分の微分を照合',()=>{
  for (let i=-10; i<=10; i++) {
    const t=i/10, v=m.velocity(t);
    for (let j=0; j<2; j++) close(v[j],slope(u=>m.point(u)[j],t));
    close(m.speed(t),Math.hypot(...v));
    close(slope(m.distance,t),m.speed(t));
    const exact=m.distance(t);
    close(path(u=>[u*(3-u*u),3*u*u],-1,t,12000),exact);
    let prev=0;
    for(let n=1; n<=64; n*=2) {
      const {points,length}=m.chords(t,n);
      assert.ok(length>=prev-1e-10 && length<=exact+1e-10);
      close(length,path(m.point,-1,t,n));
      close(points.at(-1)[0],m.point(t)[0]);
      close(points.at(-1)[1],m.point(t)[1]);
      prev=length;
    }
  }
});
test('始点、水平・鉛直の接線、両端間の距離',()=>{
  assert.equal(m.distance(-1),0);
  assert.equal(m.velocity(0)[1],0);
  assert.equal(m.velocity(-1)[0],0);
  assert.equal(m.velocity(1)[0],0);
  assert.equal(m.chords(1,1).length,4);
  assert.equal(m.distance(1),8);
});
test('練習1 速度成分から速さへ',()=>{
  const dx=slope(u=>2*u*u,1),dy=slope(u=>3*u+2,1);
  close(dx,4); close(dy,3); close(Math.hypot(dx,dy),5);
});
test('練習2 円弧を折れ線で測る',()=>close(path(t=>[2*Math.cos(t),2*Math.sin(t)],0,Math.PI/2),Math.PI));
test('練習3 折り返しのある直線運動',()=>close(path(t=>[t*t-4*t,0],0,3,6000),5));
test('練習4 曲線の折れ線長',()=>close(path(t=>[t*t,2*t**3/3],0,1),2*(2*Math.sqrt(2)-1)/3));
