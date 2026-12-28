/* 正規分布と標準化：計算だけ。表示は view.js */
MA.math['mB-normal'] = (() => {
  const K = Math.sqrt(2 * Math.PI), LO = 10, HI = 90, cut = (v, d) => { const r = Math.round(Math.abs(v) * 10 ** d + 1e-7) / 10 ** d; return r === 0 ? 0 : v < 0 ? -r : r; };
  /** N(m, sd^2) の曲線の高さ */
  const pdf = (x, m = 0, sd = 1) => Math.exp(-(((x - m) / sd) ** 2) / 2) / (sd * K);
  /** P(0≦Z≦u)、u≧0。級数 φ(u)(u + u^3/3 + u^5/(3・5) + …) は全部の項が正なので桁落ちしない */
  const half = u => { if (u > 8) return .5; let t = u, s = u; for (let n = 1; n < 400 && t > 1e-17 * s; n++) { t *= u * u / (2 * n + 1); s += t; } return pdf(u) * s; };
  /** もとの曲線の下の面積を、細かく分けてそのままたす（シンプソンの公式）。hi が null なら右の端まで */
  const area = (lo, hi, m = 0, sd = 1) => { const e = hi === null ? Math.max(lo, m) + 9 * sd : hi, N = 2000, h = (e - lo) / N; let s = pdf(lo, m, sd) + pdf(e, m, sd); for (let i = 1; i < N; i++) s += pdf(lo + i * h, m, sd) * (i % 2 ? 4 : 2); return s * h / 3; };
  /** 正規分布表の値：z は小数第2位、確率は小数第4位まで */
  const table = u => cut(half(cut(Math.abs(u), 2)), 4);
  /** mode: '1','2','3' は m±kσ、'f' は a≦X≦b、'u' は X≧a（hi=null） */
  const solve = s => {
    const k = +s.mode, r = k ? [s.m - k * s.sd, s.m + k * s.sd] : s.mode === 'u' ? [s.a, null] : [s.a, s.b];
    const z = r.map(v => v === null ? null : (v - s.m) / s.sd), zr = z.map(v => v === null ? null : cut(v, 2)), p = zr.map(v => v === null ? .5 : table(v));
    // 表の使い方：0 が範囲の中か、左右どちらに外れるか
    const how = zr[1] === null ? (zr[0] >= 0 ? 'tail' : 'big') : zr[0] >= 0 && zr[1] > 0 && zr[0] > 0 ? 'right' : zr[1] < 0 ? 'left' : 'both';
    const P = { tail: .5 - p[0], big: .5 + p[0], both: p[0] + p[1], right: p[1] - p[0], left: p[0] - p[1] }[how];
    return { lo: r[0], hi: r[1], z, zr, p, how, P: cut(P, 4), exact: z.every(v => v === null || Math.abs(v - cut(v, 2)) < 1e-9), top: pdf(s.m, s.m, s.sd) };
  };
  return { LO, HI, pdf, half, area, table, solve };
})();
