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
  /** くり返しの組数と、ボール1個の直径（数直線の目盛り1つ分を1とする） */
  const SETS = 100, BALL = 1 / 8, SEED = 2712, drawn = {};
  /** 乱数（同じ種なら、いつも同じ列になる） */
  const random = a => () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /** 母集団から大きさ n の標本を、復元抽出で SETS 組取り出す。V は値の組、X は組ごとの平均、m と sd は X の平均と標準偏差、at は積もったボールの [列のまん中, 下から何段目, 段の中の何個目]（0から） */
  const draws = (key, n) => drawn[key + n] ??= (() => {
    const r = random(SEED * 1000 + n), L = pops[key].flatMap((w, i) => Array(w).fill(i + 1)), V = Array.from({ length: SETS }, () => Array.from({ length: n }, () => L[Math.floor(r() * L.length)]));
    const X = V.map(v => v.reduce((a, b) => a + b, 0) / n), { m, sd } = stat(X.map(x => ({ x, p: 1 / SETS })));
    // 平均の値は 1/n おき。幅 1/n の中にボールを 1/(n・BALL) 個並べて下から積む。1個も入らない n では、となりどうしの値を同じ列にまとめる
    const per = Math.max(1, Math.round(1 / n / BALL)), join = Math.max(1, Math.round(n * BALL)), num = {};
    const at = X.map(x => { const k = Math.round(x * n), j = Math.floor(k / join), c = num[j] = (num[j] ?? -1) + 1; return [(j * join + (join - 1) / 2) / n, Math.floor(c / per), c % per]; });
    return { V, X, m, sd, at, high: (Math.max(...at.map(p => p[1])) + 1) * BALL };
  })();
  return { pops, pop, stat, sums, pdf, solve, humps, SETS, BALL, draws };
})();
