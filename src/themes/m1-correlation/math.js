/* 散布図と相関係数：計算だけ。表示は view.js */
MA.math['m1-correlation'] = (() => {
  const avg = a => a.reduce((u, v) => u + v, 0) / a.length;
  /** 定義どおり：平均 → 偏差 → 偏差の積の平均 → 標準偏差の積で割る。どちらかの標準偏差が0なら r は null（決まらない） */
  const stats = pts => {
    const mx = avg(pts.map(p => p[0])), my = avg(pts.map(p => p[1])), prod = pts.map(([x, y]) => (x - mx) * (y - my)), sxy = avg(prod);
    const sx = Math.sqrt(avg(pts.map(p => (p[0] - mx) ** 2))), sy = Math.sqrt(avg(pts.map(p => (p[1] - my) ** 2)));
    return { n: pts.length, mx, my, prod, sxy, sx, sy, pos: prod.reduce((u, v) => u + Math.max(v, 0), 0), neg: prod.reduce((u, v) => u + Math.min(v, 0), 0), r: sx < 1e-9 || sy < 1e-9 ? null : sxy / (sx * sy) };
  };
  /** 自作の20組の並び。平均0・標準偏差1で、たがいの相関が0の2列 X, E にしておく */
  const X0 = [-1.9, -1.5, -1.2, -1, -.8, -.6, -.45, -.3, -.15, -.05, .1, .2, .35, .5, .65, .8, 1, 1.2, 1.5, 1.7], E0 = [.3, -.9, 1.2, -.2, .8, -1.5, .1, 1.6, -.6, -1.1, .5, 1, -1.8, 0, 1.4, -.4, -1, .9, -.7, .4];
  const unit = a => { const m = avg(a), s = Math.sqrt(avg(a.map(v => (v - m) ** 2))); return a.map(v => (v - m) / s); };
  const X = unit(X0), k0 = avg(unit(E0).map((e, i) => e * X[i])), E = unit(unit(E0).map((e, i) => e - k0 * X[i]));
  const SX = 2, SY = 1.5;
  /** 並び方 u（-10〜10）。x の値と、x・y の平均、標準偏差は変わらない */
  const cloud = u => { const t = u * Math.PI / 20, c = Math.abs(u) === 10 ? 0 : Math.cos(t), s = Math.sin(t); return X.map((x, i) => [5 + SX * x, 5 + SY * (s * x + c * E[i])]); };
  /** 自作の10個の点。最後の1点が動かせる P */
  const TEN = [[1, 1], [2, 3], [3, 2], [4, 4], [4, 6], [6, 6], [6, 7], [7, 6], [8, 7], [9, 8]];
  const withP = (x, y) => TEN.map((p, i) => i === 9 ? [x, y] : p), nine = TEN.slice(0, 9), times = k => TEN.map(([x, y]) => [x, k * y]);
  return { SX, SY, TEN, nine, stats, cloud, withP, times };
})();
