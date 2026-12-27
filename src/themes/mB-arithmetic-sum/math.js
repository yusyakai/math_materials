/* 等差数列の和：計算だけ。表示は view.js。a:初項 d:公差 n:項数（すべて整数） */
MA.math['mB-arithmetic-sum'] = (() => {
  const term = (a, d, n) => a + (n - 1) * d;
  /** 和の公式 n(a+l)/2 */
  const sum = (a, d, n) => n * (a + term(a, d, n)) / 2;
  const terms = (a, d, n) => Array.from({ length: n }, (_, i) => term(a, d, i + 1));
  /** S_n=An^2+Bn の係数 */
  const coef = (a, d) => [d / 2, a - d / 2];
  /** 初項から第n項までの符号。1:負の項なし -1:正の項なし 0:正と負が混じる */
  const sign = (a, d, n) => { const l = term(a, d, n); return Math.min(a, l) >= 0 ? 1 : Math.max(a, l) <= 0 ? -1 : 0; };
  /** 棒の面積：軸より上（正の項の和）と下（負の項の和の絶対値） */
  const areas = (a, d, n) => terms(a, d, n).reduce(([u, v], x) => x > 0 ? [u + x, v] : [u, v - x], [0, 0]);
  /** 0になる項の番号。なければ null */
  const zero = (a, d) => d !== 0 && -a / d >= 0 && a % d === 0 ? 1 - a / d : null;
  /** S_n が最大になる n の並び。項の符号だけで決める。最大がなければ []、すべての n で等しければ 'all' */
  const maxAt = (a, d) => {
    if (d > 0) return []; if (d === 0) return a > 0 ? [] : a < 0 ? [1] : 'all';
    if (a <= 0) return [1]; const z = zero(a, d); return z ? [z - 1, z] : [Math.floor(a / -d) + 1];
  };
  const minAt = (a, d) => maxAt(-a, -d);
  /** 場合の番号 0:d>0 1:d=0 2:d<0で正の項あり・0の項なし 3:d<0で正の項あり・0の項あり 4:d<0で正の項なし */
  const kind = (a, d) => d > 0 ? 0 : d === 0 ? 1 : a <= 0 ? 4 : zero(a, d) ? 3 : 2;
  return { term, sum, terms, coef, sign, areas, zero, maxAt, minAt, kind };
})();
