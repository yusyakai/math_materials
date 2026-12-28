/* 二項分布と正規分布：計算だけ。表示は view.js */
MA.math['mB-binomial'] = (() => {
  const NMAX = 100, EPS = 1e-9, K = Math.sqrt(2 * Math.PI);
  const LF = [0]; for (let i = 1; i <= NMAX; i++) LF.push(LF[i - 1] + Math.log(i));   // log(i!)
  const cut = (v, d) => { const r = Math.round(Math.abs(v) * 10 ** d + 1e-7) / 10 ** d; return r === 0 ? 0 : v < 0 ? -r : r; };
  /** P(X=k)。対数で計算してから戻すので n=100 でも桁落ち・あふれがない */
  const pmf = (n, p, k) => Math.exp(LF[n] - LF[k] - LF[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p));
  const pdf = (x, m = 0, sd = 1) => Math.exp(-(((x - m) / sd) ** 2) / 2) / (sd * K);
  /** P(0≦Z≦u)。正の項だけの級数 */
  const half = u => { if (u > 8) return .5; let t = u, s = u; for (let i = 1; i < 400 && t > 1e-17 * s; i++) { t *= u * u / (2 * i + 1); s += t; } return pdf(u) * s; };
  /** 正規分布表と同じ扱い：z は小数第2位、面積は小数第4位。負の z には負の面積をつける */
  const table = z => Math.sign(z) * cut(half(Math.abs(cut(z, 2))), 4);
  /** r: 'n' 範囲なし / '1' m±σ / 'f' a≦X≦b */
  const solve = ({ n, p, r = 'n', a = 0, b = 0 }) => {
    const m = n * p, v = n * p * (1 - p), sd = Math.sqrt(v), P = []; for (let k = 0; k <= n; k++) P.push(pmf(n, p, k));
    const peak = Math.max(...P), top = pdf(m, m, sd); let gap = 0; P.forEach((q, k) => { gap = Math.max(gap, Math.abs(q - pdf(k, m, sd)) / top); });
    // 確率の表から、定義どおりに求めた平均と標準偏差
    const em = P.reduce((t, q, k) => t + k * q, 0), esd = Math.sqrt(P.reduce((t, q, k) => t + (k - em) ** 2 * q, 0));
    const o = { n, p, m, v, sd, em, esd, P, peak, top, gap, on: r !== 'n' }; if (!o.on) return o;
    const lo = r === '1' ? m - sd : a, hi = r === '1' ? m + sd : b, from = Math.max(0, Math.ceil(lo - EPS)), to = Math.min(n, Math.floor(hi + EPS)); let exact = 0; for (let k = from; k <= to; k++) exact += P[k];
    const z = [(lo - m) / sd, (hi - m) / sd];
    return { ...o, lo, hi, from, to, exact, z, zr: z.map(w => cut(w, 2)), near: cut(table(z[1]) - table(z[0]), 4) };
  };
  return { NMAX, pmf, pdf, half, table, solve };
})();
