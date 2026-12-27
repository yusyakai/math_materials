/* 指数関数の接線と e：計算だけ。表示は view.js */
MA.math['m3-e-tangent'] = (() => {
  const E = Math.E, EPS = 1e-12;
  const f = (a, x) => Math.exp(x * Math.log(a));
  /** y=a^x の点(0,1)における接線の傾き */
  const slope = a => Math.log(a);
  /** 傾きと1の大小：-1 小 / 0 等 / 1 大 */
  const side = a => Math.abs(a - E) < EPS ? 0 : a < E ? -1 : 1;
  /** y=a^x と y=x+1 の、(0,1) 以外の共有点の x 座標（a>1）。a=e のときは接するので null */
  const other = a => {
    const c = side(a); if (!c) return null;
    const L = Math.log(a), d = x => Math.expm1(x * L) - x, low = -Math.log(L) / L; // low：a^x-(x+1) が最小になる x
    let p = low, q = c < 0 ? low + 1 : -1; if (c < 0) while (d(q) <= 0) q += q - low;
    for (let i = 0; i < 90; i++) { const m = (p + q) / 2; if (d(m) > 0) q = m; else p = m; }
    return (p + q) / 2;
  };
  /** 平均変化率 (a^h-1)/h。h=0 では定まらないので null */
  const rate = (a, h) => Math.abs(h) < EPS ? null : Math.expm1(h * Math.log(a)) / h;
  /** y=e^x の x=t における接線と、x 軸との交点 */
  const touch = t => { const y = Math.exp(t); return { y, m: y, b: y * (1 - t), foot: t - 1 }; };
  /** (1+1/n)^n */
  const base = n => Math.exp(n * Math.log1p(1 / n));
  return { E, f, slope, side, other, rate, touch, base };
})();
