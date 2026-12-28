MA.math['m3-param-velocity'] = (() => {
  const point=t=>[3*t-t**3,3*t*t];
  const velocity=t=>[3*(1-t*t),6*t];
  const speed=t=>3*(1+t*t);
  const distance=t=>4+3*t+t**3;

  // 時刻を等分。パラメータ表示を等間隔に標本化し、各弦の長さを足す。
  function chords(t,n) {
    const points=[point(-1)];
    let length=0;
    for (let i=1; i<=n; i++) {
      const q=point(-1+(t+1)*i/n), p=points.at(-1);
      length+=Math.hypot(q[0]-p[0],q[1]-p[1]);
      points.push(q);
    }
    return {points,length};
  }
  return {point,velocity,speed,distance,chords};
})();
