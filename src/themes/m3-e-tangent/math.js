/* 指数関数の接線と e：計算だけ。表示は view.js */
MA.math['m3-e-tangent'] = (() => {
  const E = Math.E, EPS = 1e-12;
  const f = (a, x) => Math.exp(x * Math.log(a));
  /** y=a^x の点(0,1)における接線の傾き */
  const slope = a => Math.log(a);
  /** 傾きと1の大小：-1 小 / 0 等 / 1 大 */
  const side = a => Math.abs(a - E) < EPS ? 0 : a < E ? -1 : 1;
  /** A(0,1) と、直線 y=x+1 上の点 Q(h,1+h) の両方を通る曲線 y=a^x の底。h=0 では1点しかないので、近づく先の e を返す */
  const through = h => Math.abs(h) < EPS ? E : Math.exp(Math.log1p(h) / h);
  /** 平均変化率 (a^h-1)/h。h=0 では定まらないので null */
  const rate = (a, h) => Math.abs(h) < EPS ? null : Math.expm1(h * Math.log(a)) / h;
  /** y=e^x の x=t における接線と、x 軸との交点 */
  const touch = t => { const y = Math.exp(t); return { y, m: y, b: y * (1 - t), foot: t - 1 }; };
  return { E, f, slope, side, through, rate, touch };
})();
