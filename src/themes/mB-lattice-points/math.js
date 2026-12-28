MA.math['mB-lattice-points'] = (() => {
  // 各辺は始点を除き終点を含む。右上の辺から時計回りに並べる。
  function sides(k) {
    const groups = [[],[],[],[]];
    for (let x=1; x<=k; x++) {
      const y=k-x;
      groups[0].push([x,y]);
      groups[1].push([y,-x]);
      groups[2].push([-x,-y]);
      groups[3].push([-y,x]);
    }
    return groups;
  }
  function count(n, inclusive) {
    const last = inclusive ? n : n-1;
    return { last, total:1+2*last*(last+1) };
  }
  return { sides, count };
})();
