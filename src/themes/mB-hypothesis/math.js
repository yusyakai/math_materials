/* 仮説検定と棄却域（コインの表が出る確率は1/2）：計算だけ。表示は view.js */
MA.math['mB-hypothesis'] = (() => {
  const NS = [50, 100, 200, 400], K = Math.sqrt(2 * Math.PI), LF = [0];
  for (let i = 1; i <= 400; i++) LF.push(LF[i - 1] + Math.log(i));               // log(i!)
  /** 棄却域の境。two: 両側、right: 右側だけの片側 */
  const CRIT = { two: { 5: 1.96, 1: 2.58 }, right: { 5: 1.64, 1: 2.33 } };
  const pdf = (x, m = 0, sd = 1) => Math.exp(-(((x - m) / sd) ** 2) / 2) / (sd * K);
  /** P(0≦Z≦u)、u≧0。正の項だけの級数 */
  const half = u => { if (u > 8) return .5; let t = u, s = u; for (let i = 1; i < 400 && t > 1e-17 * s; i++) { t *= u * u / (2 * i + 1); s += t; } return pdf(u) * s; };
  /** P(Z≧z) */
  const upper = z => (z >= 0 ? .5 - half(z) : .5 + half(-z));
  /** 表が k 回出る確率（p=1/2） */
  const pmf = (n, k) => Math.exp(LF[n] - LF[k] - LF[n - k] - n * Math.LN2);
  const zOf = (n, x) => (x - n / 2) / (Math.sqrt(n) / 2);
  const inR = (z, side, c) => (side === 'two' ? Math.abs(z) > c : z > c);
  const solve = ({ n, x, side, lv }) => {
    const c = CRIT[side][lv], m = n / 2, sd = Math.sqrt(n) / 2, z = zOf(n, x), d = c * sd;
    const hi = Math.floor(m + d) + 1, lo = side === 'two' ? n - hi : null;        // 棄却域に入る最小・最大の回数
    const sum = f => { let s = 0; for (let k = 0; k <= n; k++) if (f(k)) s += pmf(n, k); return s; };
    const two = side === 'two', e = Math.abs(x - m);
    return { n, x, side, lv, c, m, sd, z, hi, lo, reject: inR(z, side, c),
      size: sum(k => k >= hi || (two && k <= lo)),                                 // 帰無仮説のもとで棄却域に入る正確な確率
      near: two ? 2 * upper(Math.abs(z)) : upper(z), exact: Math.min(1, sum(k => (two ? Math.abs(k - m) >= e : k >= x))) };
  };
  return { NS, CRIT, pdf, half, upper, pmf, zOf, solve };
})();
