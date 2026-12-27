/* 等比数列の和：分数 [分子, 分母] のまま計算する。公比は 2 倍した整数 R（r=R/2）で受ける */
MA.math['mB-geometric-sum'] = (() => {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const red = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return [p / g + 0, q / g]; };
  const R = r => Math.round(2 * r);
  /** 項 ar^k */
  const term = (a, r, k) => red(a * R(r) ** k, 2 ** k);
  const terms = (a, r, n) => Array.from({ length: n }, (_, k) => term(a, r, k));
  /** 残る2本の差 ar^n − a */
  const rest = (a, r, n) => red(a * (R(r) ** n - 2 ** n), 2 ** n);
  /** 和：r≠1 は (ar^n − a)/(r − 1)、r=1 は na */
  const sum = (a, r, n) => { if (R(r) === 2) return [n * a, 1]; const [p, q] = rest(a, r, n); return red(2 * p, q * (R(r) - 2)); };
  const times = (r, [p, q]) => red(R(r) * p, 2 * q);
  /** 公比による棒の並び方：0 長くなる / 1 同じ / 2 短くなる / 3 向きが交互 */
  const type = r => r < 0 ? 3 : r < 1 ? 2 : r === 1 ? 1 : 0;
  /** 図の縮尺：a, ar, …, ar^n を高さ 1 に入れる。up 上側、down 下側の割合 */
  const fit = (a, r, n) => { const v = terms(a, r, n + 1).map(([p, q]) => p / q), hi = Math.max(0, ...v), lo = Math.max(0, ...v.map(x => -x)); return { u: 1 / (hi + lo), up: hi / (hi + lo), down: lo / (hi + lo) }; };
  return { term, terms, rest, sum, times, type, fit };
})();
