MA.math['m3-param-count'] = (() => {
  const value=x=>x*x*Math.exp(2-x);
  const slope=x=>x*(2-x)*Math.exp(2-x);

  // 単調区間の内点を二分法で求める。端の接点は別に扱い、二重に返さない。
  function bisect(a,lo,hi,increasing) {
    for (let i=0; i<64; i++) {
      const mid=(lo+hi)/2;
      if ((value(mid)<a)===increasing) lo=mid;
      else hi=mid;
    }
    return (lo+hi)/2;
  }
  function roots(a) {
    if (a<0) return [];
    if (a===0) return [0];
    let lo=-1;
    while (value(lo)<a) lo*=2;
    const neg=bisect(a,lo,0,false);
    if (a>4) return [neg];
    if (a===4) return [neg,2];
    let hi=4;
    while (value(hi)>a) hi*=2;
    return [neg,bisect(a,0,2,true),bisect(a,2,hi,false)];
  }
  return {value,slope,roots};
})();
