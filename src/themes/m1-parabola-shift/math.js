/* 放物線の平行移動：計算だけ。表示は view.js */
MA.math['m1-parabola-shift'] = (() => {
  const z = v => v === 0 ? 0 : v;                                          // -0 を 0 に
  /** 頂点の形 a(x-p)^2+q を展開した係数 [a,b,c] */
  const expand = (a, p, q) => [a, z(-2 * a * p), z(a * p * p + q)];
  /** ax^2+bx+c を平方完成したときの頂点 */
  const vertex = (a, b, c) => ({ p: z(-b / (2 * a)), q: z(c - b * b / (4 * a)) });
  const value = (a, p, q, x) => a * (x - p) ** 2 + q;
  /** もとのグラフ y=ax^2 の点 (u, au^2) を、横に p、縦に q だけ動かす */
  const move = (a, p, q, u) => ({ from: [u, z(a * u * u)], to: [u + p, a * u * u + q] });
  /** b だけを動かすときに頂点が通る曲線 */
  const path = (a, c) => x => z(-a * x * x + c);
  /** 矢印をかく点の x（開き方によって間隔を変える） */
  const marks = a => ({ 2: [-1.5, -.75, 0, .75, 1.5], 1: [-2, -1, 0, 1, 2], .5: [-3, -1.5, 0, 1.5, 3] })[Math.abs(a)];
  return { expand, vertex, value, move, path, marks };
})();
