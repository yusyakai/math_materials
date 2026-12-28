/* 指数関数と対数関数：計算だけ。表示は view.js */
MA.math['m2-exp-log'] = (() => {
  const EPS = 1e-9;
  /** 底の場合：0 … 0<a<1、1 … a=1、2 … a>1 */
  const kind = a => a < 1 - EPS ? 0 : a > 1 + EPS ? 2 : 1;
  const exp = (a, x) => kind(a) === 1 ? 1 : a ** x;
  /** log_a x。底が1、または真数が0以下なら null（値がない） */
  const log = (a, x) => kind(a) === 1 || x <= EPS ? null : Math.abs(x - 1) < EPS ? 0 : Math.log(x) / Math.log(a);
  /** y=a^x 上の点Pと、座標を入れかえた点Q、PQの中点M */
  const pair = (a, p) => { const v = exp(a, p), c = (p + v) / 2; return { v, P: [p, v], Q: [v, p], M: [c, c] }; };
  /** a^p が top をこえない範囲に p を直す（0.25 きざみ） */
  const fit = (a, p, top) => { while (exp(a, p) > top) p += a > 1 ? -.25 : .25; return p; };
  /** log_a x と log_a k の大小：1, 0, -1。決まらないときは null。単調性だけで決める */
  const compare = (a, x, k) => { const c = kind(a); if (c === 1 || x <= EPS || k <= EPS) return null; return Math.abs(x - k) < EPS ? 0 : (x > k) === (c === 2) ? 1 : -1; };
  /** log_a x > log_a k の解。下の端と上の端（上に限りがなければ hi は null）。底が1なら null */
  const solve = (a, k) => [{ lo: 0, hi: k }, null, { lo: k, hi: null }][kind(a)];
  /** 直線 y=x で折り返す途中の位置。u=0 でもとの点、u=1 で対称な点（直線からの足は動かず、直線に垂直な向きだけが変わる） */
  const fold = ([x, y], u) => { const c = (x + y) / 2, k = Math.cos(Math.PI * u); return [c + (x - c) * k, c + (y - c) * k]; };
  /** 高さ（指数）が整数 n のときの横の長さ a^n。top をこえない n だけ、下から順に */
  const rungs = (a, top, lo = -3, hi = 3) => { const r = []; for (let n = lo; n <= hi; n++) { const v = exp(a, n); if (v <= top) r.push([n, v]); } return r; };
  return { kind, exp, log, pair, fit, compare, solve, fold, rungs };
})();
