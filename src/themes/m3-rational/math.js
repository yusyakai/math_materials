// y=(2x+a)/(x−1)。約分できる場合にも元の定義域を保つ。
MA.math['m3-rational'] = (() => {
  function solve(a) {
    const k = a + 2;
    const value = x => x === 1 ? null : 2 + k / (x - 1);
    return { k, value, sign: Math.sign(k), hole: k === 0 };
  }

  // 片側の枝に沿い、点を動かす。縦横の変位の積は k。
  function point(k, offset) {
    return offset === 0 ? null : [1 + offset, 2 + k / offset];
  }
  return { solve, point };
})();
