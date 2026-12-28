/* 散布図と相関係数：計算だけ。表示は view.js */
MA.math['m1-correlation'] = (() => {
  const avg = a => a.reduce((u, v) => u + v, 0) / a.length;
  /** 定義どおり：平均 → 偏差 → 偏差の積の平均 → 標準偏差の積で割る。どちらかの標準偏差が0なら r は null（決まらない） */
  const stats = pts => {
    const mx = avg(pts.map(p => p[0])), my = avg(pts.map(p => p[1])), prod = pts.map(([x, y]) => (x - mx) * (y - my)), sxy = avg(prod);
    const sx = Math.sqrt(avg(pts.map(p => (p[0] - mx) ** 2))), sy = Math.sqrt(avg(pts.map(p => (p[1] - my) ** 2)));
    return { n: pts.length, mx, my, prod, sxy, sx, sy, pos: prod.reduce((u, v) => u + Math.max(v, 0), 0), neg: prod.reduce((u, v) => u + Math.min(v, 0), 0), r: sx < 1e-9 || sy < 1e-9 ? null : sxy / (sx * sy) };
  };
  /** 問い1：偏差の積を1つずつ見る6点。平均はどちらも5 */
  const SIX = [[1, 2], [3, 4], [4, 7], [6, 3], [7, 6], [9, 8]];
  /** 問い2：自作の20組の並び。平均0・標準偏差1で、X との相関が0の列 E を2通り作っておく */
  const X0 = [-1.9, -1.5, -1.2, -1, -.8, -.6, -.45, -.3, -.15, -.05, .1, .2, .35, .5, .65, .8, 1, 1.2, 1.5, 1.7], E0 = [.3, -.9, 1.2, -.2, .8, -1.5, .1, 1.6, -.6, -1.1, .5, 1, -1.8, 0, 1.4, -.4, -1, .9, -.7, .4], E1 = [-.5, .9, .2, -1.3, 1, -.3, 1.5, -.9, .4, -1.6, 1.2, -.1, .7, -1.2, .3, 1.6, -.6, .1, -1, .6];
  const unit = a => { const m = avg(a), s = Math.sqrt(avg(a.map(v => (v - m) ** 2))); return a.map(v => (v - m) / s); };
  const X = unit(X0), free = a => { const e = unit(a), k = avg(e.map((v, i) => v * X[i])); return unit(e.map((v, i) => v - k * X[i])); }, E = [free(E0), free(E1)];
  const SX = 1.9;
  /** 相関係数がちょうど r、y の標準偏差が sy の20点。平均はどちらも5。noise：ばらつき方（0か1） */
  const made = (r, sy, noise = 0) => { const c = Math.sqrt(Math.max(0, 1 - r * r)); return X.map((x, i) => [5 + SX * x, 5 + sy * (r * x + c * E[noise][i])]); };
  /** 左右対称な、曲線の上に並ぶ点（関係はあるが r は0） */
  const bend = () => { const x = Array.from({ length: 17 }, (_, i) => (i - 8) / 2.4), y = x.map(v => .55 * v * v), m = avg(y); return x.map((v, i) => [5 + v, 5 + y[i] - m]); };
  /** 図の組。ア〜エの順。r は大きさを答えさせる値 */
  const SETS = { 1: [[.9, .8, 0], [-.6, 1.5, 1], [.5, 1.7, 0], [-.95, 1.6, 1]], 2: [[-.8, 1.7, 0], [0], [.4, 1.5, 1], [.8, 1.1, 0]] };
  const plots = k => SETS[k].map(([r, sy, e]) => ({ r, pts: r ? made(r, sy, e) : bend() }));
  /** 問い3・4：自作の10個の点。最後の1点が P */
  const TEN = [[1, 1], [2, 3], [3, 2], [4, 4], [4, 6], [6, 6], [6, 7], [7, 6], [8, 7], [9, 8]];
  const withP = (x, y) => TEN.map((p, i) => i === 9 ? [x, y] : p), nine = TEN.slice(0, 9), times = k => TEN.map(([x, y]) => [x, k * y]);
  const PLACE = { a: [9, 1], b: [10, 10], c: [5, 5] };
  return { SIX, SX, TEN, nine, SETS, PLACE, stats, made, bend, plots, withP, times };
})();
