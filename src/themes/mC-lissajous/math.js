MA.math['mC-lissajous'] = (() => {
  const period=2*Math.PI;
  const angle=j=>j*Math.PI/24;
  const clean=x=>Math.abs(x)<1e-12 ? 0 : x;
  function point(t,mode) {
    return [clean(Math.sin(t)),clean(mode==='sin' ? Math.sin(2*t) : Math.cos(2*t))];
  }
  // 同じ横座標をとるもう一つの時刻。周期の両端は同じ点とみなす。
  const partner=j=>(24-j+48)%48;
  function heights(x,mode) {
    if (Math.abs(x)>1) return [];
    if (mode==='cos') return [1-2*x*x];
    const y=2*Math.abs(x)*Math.sqrt(1-x*x);
    return y===0 ? [0] : [-y,y];
  }
  return {period,angle,point,partner,heights};
})();
