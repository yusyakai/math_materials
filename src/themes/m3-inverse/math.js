/* 逆関数とグラフ：計算だけ。表示は view.js
   fn: 'R' y=(x-1)^2 (x≧c) / 'L' y=(x-1)^2 (x≦c) / 'F' y=2/(x-1)+p */
MA.math['m3-inverse'] = (() => {
  const EPS = 1e-9;
  const inDom = (fn, c, x) => fn === 'R' ? x >= c - EPS : fn === 'L' ? x <= c + EPS : Math.abs(x - 1) > EPS;
  const f = (fn, q, x) => !inDom(fn, q, x) ? null : fn === 'F' ? 2 / (x - 1) + q : (x - 1) ** 2;
  /** f(x)=k となる x を小さい順に。横線 y=k と元のグラフ、縦線 x=k と折り返しの曲線の交点 */
  const hits = (fn, q, k) => {
    if (fn === 'F') return Math.abs(k - q) < EPS ? [] : [1 + 2 / (k - q)];
    if (k < -EPS) return [];
    const r = Math.sqrt(Math.max(k, 0));
    return (r < EPS ? [1] : [1 - r, 1 + r]).filter(x => inDom(fn, q, x));
  };
  /** 1対1か（逆関数があるか） */
  const inj = (fn, q) => fn === 'F' || (fn === 'R' ? q >= 1 - EPS : q <= 1 + EPS);
  /** 二次関数の値域の下の端 */
  const low = (fn, q) => inj(fn, q) ? (q - 1) ** 2 : 0;
  /** y が2つ対応する x の範囲 0<x≦(c-1)^2 の右の端。なければ null */
  const twice = (fn, q) => inj(fn, q) ? null : (q - 1) ** 2;
  /** 逆関数があるときの共有点。全部重なるときは 'all'、逆関数がないときは null */
  const shared = (fn, q) => {
    if (!inj(fn, q)) return null;
    if (fn === 'F') { if (Math.abs(q - 1) < EPS) return 'all'; const d = Math.sqrt((q - 1) ** 2 + 8); return [(q + 1 - d) / 2, (q + 1 + d) / 2].map(x => [x, x]); }
    const w = Math.sqrt(5), P = [(3 - w) / 2, (3 + w) / 2].map(x => [x, x]);
    return [[0, 1], ...P, [1, 0]].filter(p => inDom(fn, q, p[0]) && inDom(fn, q, p[1]));
  };
  return { inDom, f, hits, inj, low, twice, shared };
})();
