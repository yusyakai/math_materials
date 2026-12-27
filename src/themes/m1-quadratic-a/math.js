/* 二次関数の最大・最小（文字aを含む）：計算だけ。表示は view.js */
MA.math['m1-quadratic-a'] = (() => {
  const EPS = 1e-9;
  /** mode: 'axis' 軸が動く / 'right' 定義域の右端が動く / 'slide' 定義域ごと動く。up: 上に凸 */
  const setup = (mode, up, a) => {
    const p = mode === 'axis' ? a : 2, lo = mode === 'slide' ? a : 0, hi = mode === 'axis' ? 2 : mode === 'right' ? a : a + 2;
    const g = x => (x - p) ** 2 + 1, f = up ? x => 10 - g(x) : g;
    return { p, q: up ? 9 : 1, lo, hi, mid: (lo + hi) / 2, f };
  };
  /** 軸と定義域の位置関係だけから最大・最小を決める（場合分けの考え方そのもの） */
  const solve = (mode, up, a) => {
    const s = setup(mode, up, a), { p, lo, hi, mid, f } = s;
    const near = p < lo - EPS ? 0 : p > hi + EPS ? 2 : 1;                 // 軸に最も近い点
    const far = Math.abs(p - mid) < EPS ? 1 : p < mid ? 0 : 2;            // 軸から最も遠い点
    const N = { x: [[lo], [p], [hi]][near], c: near }, F = { x: [[hi], [lo, hi], [lo]][far], c: far };
    N.v = f(N.x[0]); F.v = f(F.x[0]);
    return { ...s, near: N, far: F, max: up ? N : F, min: up ? F : N };
  };
  return { setup, solve };
})();
