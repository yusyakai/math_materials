/* 等差数列の和：計算だけ。表示は view.js。a:初項 d:公差 n:項数（すべて整数） */
MA.math['mB-arithmetic-sum'] = (() => {
  const term = (a, d, n) => a + (n - 1) * d;
  /** 和の公式 n(a+l)/2 */
  const sum = (a, d, n) => n * (a + term(a, d, n)) / 2;
  const terms = (a, d, n) => Array.from({ length: n }, (_, i) => term(a, d, i + 1));
  /** S_n=An^2+Bn の係数 */
  const coef = (a, d) => [d / 2, a - d / 2];
  /** 逆の順に並べた同じ数列を上に重ねたとき、k 列目に来る2つの項（下, 上）と高さ */
  const pair = (a, d, n, k) => { const p = term(a, d, k), q = term(a, d, n + 1 - k); return { p, q, h: p + q }; };
  /** 0になる項の番号。なければ null */
  const zero = (a, d) => d !== 0 && -a / d >= 0 && a % d === 0 ? 1 - a / d : null;
  /** S_n が最大になる n の並び。項の符号だけで決める。最大がなければ []、すべての n で等しければ 'all' */
  const maxAt = (a, d) => {
    if (d > 0) return []; if (d === 0) return a > 0 ? [] : a < 0 ? [1] : 'all';
    if (a <= 0) return [1]; const z = zero(a, d); return z ? [z - 1, z] : [Math.floor(a / -d) + 1];
  };
  /** 場合の番号 0:d>0 1:d=0 2:d<0で正の項あり・0の項なし 3:d<0で正の項あり・0の項あり 4:d<0で正の項なし */
  const kind = (a, d) => d > 0 ? 0 : d === 0 ? 1 : a <= 0 ? 4 : zero(a, d) ? 3 : 2;
  return { term, sum, terms, coef, pair, zero, maxAt, kind };
})();
