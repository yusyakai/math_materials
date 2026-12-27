/* 標本平均の分布：計算だけ。確率は畳み込みで正確に求める。表示は view.js */
MA.math['mB-sample-mean'] = (() => {
  /** 母集団：値 1〜6 の確率は w[i]/sum(w) */
  const pops = { flat: [1, 1, 1, 1, 1, 1], skew: [6, 1, 1, 1, 1, 0], two: [5, 4, 2, 0, 1, 4] };
  const pop = key => { const w = pops[key], N = w.reduce((a, b) => a + b, 0), P = w.map((q, i) => ({ x: i + 1, p: q / N })); return { w, N, P, ...stat(P) }; };
  /** 分布表から平均・分散・標準偏差（定義どおりの計算） */
  const stat = P => { const m = P.reduce((a, q) => a + q.x * q.p, 0), v = P.reduce((a, q) => a + (q.x - m) ** 2 * q.p, 0); return { m, v, sd: Math.sqrt(v) }; };
  const memo = {};
  /** 大きさ n の標本の合計の分布 [合計 n の確率, n+1 の確率, …, 6n の確率] */
  const sums = (key, n) => {
    const L = memo[key] ||= [[1]], { P } = pop(key);
    while (L.length <= n) { const d = L[L.length - 1], e = Array(d.length + 5).fill(0); d.forEach((a, j) => P.forEach((q, k) => { e[j + k] += a * q.p; })); L.push(e); }
    return L[n];
  };
  const pdf = (x, m, sd) => Math.exp(-(((x - m) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI));
  /** 標本平均の分布。d は密度（確率÷棒の幅 1/n）、gap は曲線の頂上に対する高さのずれの最大 */
  const solve = s => {
    const M = pop(s.pop), n = s.n, D = sums(s.pop, n).map((p, k) => ({ x: (n + k) / n, p, d: p * n })), se = M.sd / Math.sqrt(n), top = pdf(M.m, M.m, se);
    return { M, n, D, X: stat(D), se, top, peak: Math.max(...D.map(q => q.d)), gap: Math.max(...D.map(q => Math.abs(q.d - pdf(q.x, M.m, se)))) / top };
  };
  /** 山（となりより高い棒）の数 */
  const humps = D => D.filter((q, i) => q.d > (D[i - 1]?.d ?? 0) + 1e-12 && q.d >= (D[i + 1]?.d ?? 0) - 1e-12).length;
  return { pops, pop, stat, sums, pdf, solve, humps };
})();
