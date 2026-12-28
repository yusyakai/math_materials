MA.math['mC-vector-line'] = (() => {
  const O=[0,0], A=[-2,3], B=[2,5];
  const at=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
  // ドラッグ位置を直線に正射影し、A からの向きも含めた倍率を返す。
  function parameter(x,y) {
    const dx=B[0]-A[0], dy=B[1]-A[1];
    return ((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy);
  }
  function locate(t) {
    const region=t<0 ? -2 : t===0 ? -1 : t<1 ? 0 : t===1 ? 1 : 2;
    return { point:at(A,B,t), weights:[1-t,t], region };
  }
  return {O,A,B,at,parameter,locate};
})();
