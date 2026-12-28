MA.math['mB-induction'] = (() => {
  // 一辺 k の2枚目の左端。間を2マスあけ、部品が互いを通り抜けずに動くようにする。
  const start = k => k+3;
  function pieces(k) {
    const x=start(k);
    return [
      { w:k, h:1, path:[[x,k-1],[x,k],[0,k]] },
      { w:1, h:k-1, path:[[x,0],[k,0]] },
      { w:1, h:2, path:[[x+1,k-3],[x-1,k-3],[x-1,k-1],[k,k-1]] }
    ];
  }
  function position(piece,u) {
    const path=piece.path, t=u*(path.length-1), j=Math.min(Math.floor(t),path.length-2);
    return path[j].map((a,i)=>a+(t-j)*(path[j+1][i]-a));
  }
  /** 2枚目の正方形のうち、段階 st でまだ移していない部分の輪郭 */
  function rest(k,st) {
    const x=start(k), left=st>3 ? x+1 : x, top=st>2 ? k-1 : k;
    return st>4 ? [[left,0],[x+k,0],[x+k,top],[x+2,top],[x+2,k-3],[left,k-3]]
      : [[left,0],[x+k,0],[x+k,top],[left,top]];
  }
  function compare(k) {
    const double=2*k*k, next=(k+1)**2;
    return { double, next, spare:double-next };
  }
  return { start, pieces, position, rest, compare };
})();
