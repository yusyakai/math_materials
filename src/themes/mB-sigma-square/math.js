/* 平方の和：計算だけ。表示は view.js。場所は (段 r, 左から i)、1≦i≦r≦n */
MA.math['mB-sigma-square'] = (() => {
  const H = Math.sqrt(3) / 2;
  /** 3つの辺からの距離（下・左・右の順、和は n-1） */
  const dist = (n, r, i) => [n - r, i - 1, r - i];
  /** 3枚の表の数：もとの表、右に120°回した表、左に120°回した表 */
  const three = (n, r, i) => dist(n, r, i).map(d => n - d);
  const cells = n => Array.from({ length: n }, (_, k) => Array.from({ length: k + 1 }, (_, j) => [k + 1, j + 1])).flat();
  const count = n => n * (n + 1) / 2;
  /** 1²+2²+…+n² の公式 */
  const sum = n => n * (n + 1) * (2 * n + 1) / 6;
  /** 図の座標。三角形の下の辺の中央が原点 */
  const pos = (n, r, i) => [i - (r + 1) / 2, (n - r) * H];
  /** 三角形の重心のまわりに deg（反時計回り）だけ回した座標 */
  const turn = (n, r, i, deg) => { const [x, y] = pos(n, r, i), c = (n - 1) * H / 3, w = deg * Math.PI / 180; return [x * Math.cos(w) - (y - c) * Math.sin(w), c + x * Math.sin(w) + (y - c) * Math.cos(w)]; };
  /** 見くらべる3つの場所：上の頂点 → 左下へ1つ → 右へ1つ */
  const path = [[1, 1], [2, 1], [2, 2]];
  return { H, dist, three, cells, count, sum, pos, turn, path };
})();
