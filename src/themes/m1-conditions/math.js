MA.math['m1-conditions'] = (() => {
  // 閉区間からはみ出した端点を反例にする。区間が一点のときも同じ判定。
  function witness([l, r], [u, v]) {
    if (l < u) return l;
    if (r > v) return r;
    return null;
  }
  function solve(a, center) {
    const p = [-a, a], q = [center - 2, center + 2];
    const forward = witness(p, q), reverse = witness(q, p);
    return { p, q, forward, reverse, sufficient: forward === null, necessary: reverse === null };
  }
  return { solve };
})();
