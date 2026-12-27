/* 散布図と相関係数：計算だけ。表示は view.js */
MA.math['m1-correlation'] = (() => {
  /** 自作の固定データ。どれも10個で、最後の1点が動かせる点P */
  const DATA = {
    pos:   [[1, 1], [2, 3], [3, 2], [4, 4], [4, 6], [6, 6], [6, 7], [7, 6], [8, 7], [9, 8]],
    weak:  [[1, 4], [2, 2], [3, 7], [4, 3], [4, 6], [6, 2], [6, 8], [7, 6], [8, 4], [9, 8]],
    none:  [[1, 2], [1, 4], [2, 1], [2, 2], [2, 5], [4, 1], [4, 4], [4, 5], [5, 2], [5, 4]],
    neg:   [[1, 9], [2, 7], [3, 8], [4, 4], [4, 6], [6, 6], [6, 3], [7, 3], [8, 2], [9, 2]],
    curve: [[1, 10], [2, 7], [3, 4], [4, 2], [4, 1], [6, 3], [6, 2], [7, 4], [8, 7], [9, 10]]
  };
  /** 棒の図の縦の範囲（±）。Pをどこへ動かしても収まる */
  const SPAN = { pos: 26, weak: 26, none: 43, neg: 26, curve: 26 };
  const init = d => ({ px: DATA[d][9][0], py: DATA[d][9][1] });
  /** x の値の読みかえ x → kx+c */
  const TR = { raw: [1, 0], lin: [2, 3] };
  const points = (d, px, py, tr = 'raw') => { const [k, c] = TR[tr]; return DATA[d].map((p, i) => i === 9 ? [px, py] : p).map(([x, y]) => [k * x + c, y]); };
  /** 定義どおり：平均 → 偏差 → 偏差の積の平均 → 標準偏差の積で割る。どちらかの標準偏差が0なら r は null（決まらない） */
  const stats = pts => {
    const n = pts.length, mean = a => a.reduce((u, v) => u + v, 0) / n, mx = mean(pts.map(p => p[0])), my = mean(pts.map(p => p[1]));
    const prod = pts.map(([x, y]) => (x - mx) * (y - my)), sxy = mean(prod);
    const sx = Math.sqrt(mean(pts.map(p => (p[0] - mx) ** 2))), sy = Math.sqrt(mean(pts.map(p => (p[1] - my) ** 2)));
    return { n, mx, my, prod, sxy, sx, sy, lim: sx * sy, r: sx < 1e-9 || sy < 1e-9 ? null : sxy / (sx * sy) };
  };
  return { DATA, SPAN, TR, init, points, stats };
})();
