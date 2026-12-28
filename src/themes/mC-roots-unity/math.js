/* 1 の n 乗根・α の n 乗根：計算だけ。複素数は [実部, 虚部]、角は度。表示は view.js */
MA.math['mC-roots-unity'] = (() => {
  const EPS = 1e-9, clean = v => MA.round(v, 12), gcd = (a, b) => b ? gcd(b, a % b) : a;
  const polar = (r, deg) => [clean(r * Math.cos(deg * Math.PI / 180)), clean(r * Math.sin(deg * Math.PI / 180))];
  const mod = (a, n) => ((a % n) + n) % n;
  /** z^n = r(cosθ+i sinθ) の解。R:半径、deg[j]:偏角、z[j]:値。1 の n 乗根は r=1, θ=0 */
  const roots = (n, r = 1, th = 0) => { const R = r ** (1 / n), deg = Array.from({ length: n }, (_, j) => (th + 360 * j) / n); return { n, r, th, R, deg, z: deg.map(d => polar(R, d)) }; };
  /** z_k を m 回かけるときに踏む頂点の番号（0回目の 1 から） */
  const path = (n, k, m) => Array.from({ length: m + 1 }, (_, i) => i * k % n);
  /** 初めて 1 に戻る回数を、番号を k ずつ進めて数える */
  const first = (n, k) => { let i = 1; while (i * k % n) i++; return i; };
  /** 同じ回数を最大公約数から求める（通る頂点の個数でもある） */
  const order = (n, k) => n / gcd(n, k);
  /** √q (cos, sin) の正確な値。各成分は s√N / 2（s は符号）。30°・45°の倍数で q が整数のときだけ */
  const exact = (q, deg) => {
    const Q = Math.round(q), D = Math.round(deg); if (Math.abs(q - Q) > 1e-7 || Math.abs(deg - D) > EPS || (D % 30 && D % 45)) return null;
    return polar(1, D).map(c => ({ s: Math.abs(c) < EPS ? 0 : Math.sign(c), N: Q * Math.round(4 * c * c) }));
  };
  /** 実数の解の個数（α が正・負・実数でない、n の偶奇だけで決まる） */
  const reals = (n, th) => mod(th, 180) ? 0 : n % 2 ? 1 : mod(th, 360) ? 0 : 2;
  /** 解を順に矢印でつないだときの、つなぎ目の点（0 から始まる n+1 点） */
  const chain = z => z.reduce((l, v) => { const p = l[l.length - 1]; return [...l, [clean(p[0] + v[0]), clean(p[1] + v[1])]]; }, [[0, 0]]);
  /** 向きだけから、最も近い解の番号 */
  const nearest = (x, y, n, th = 0) => mod(Math.round((Math.atan2(y, x) * 180 / Math.PI - th / n) * n / 360), n);
  return { gcd, mod, polar, roots, path, first, order, exact, reals, chain, nearest };
})();
