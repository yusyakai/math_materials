/* 二次関数の最大・最小（文字aを含む）：計算だけ。表示は view.js */
MA.math['m1-quadratic-a'] = (() => {
  const EPS = 1e-9;
  /** mode: 'axis' 軸が動く / 'right' 定義域の右端が動く / 'slide' 定義域ごと動く。up: 上に凸 */
  const setup = (mode, up, a) => {
    const p = mode === 'axis' ? a : 2, lo = mode === 'slide' ? a : 0, hi = mode === 'axis' ? 2 : mode === 'right' ? a : a + 2;
    const g = x => (x - p) ** 2 + 2, f = up ? x => 11 - g(x) : g;
    return { p, q: up ? 9 : 2, lo, hi, mid: (lo + hi) / 2, f };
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
  /** 高さをくらべる3か所（左端・頂点・右端）：軸からの距離 d と y の値 v。頂点が定義域の外なら inside が false */
  const places = (mode, up, a) => { const { p, lo, hi, f } = setup(mode, up, a); return [lo, p, hi].map(x => ({ x, d: Math.abs(x - p), v: f(x), inside: x > lo - EPS && x < hi + EPS })); };
  /** 境目の a。near: 軸が定義域の端に来るとき、far: 軸が定義域の中央に来るとき（両端までの距離が等しい） */
  const EDGE = { axis: { near: [0, 2], far: 1 }, right: { near: [2], far: 4 }, slide: { near: [0, 2], far: 1 } };
  /** 左端を軸の反対側の、同じ高さの点へ移す途中（u: 0〜1）。軸からの線分 [x0,x1] は長さを変えずに横へ動く。軸が定義域の中にないときは移さない */
  const fold = (mode, a, u) => { const { p, lo, hi, f } = setup(mode, false, a), d = p - lo, on = p > lo + EPS && p < hi - EPS; return { on, d, x0: lo + d * u, x1: p + d * u, to: p + d, y: f(lo) }; };
  return { setup, solve, places, EDGE, fold };
})();
