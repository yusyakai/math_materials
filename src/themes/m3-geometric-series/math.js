/* 無限等比級数：計算だけ。表示は view.js */
MA.math['m3-geometric-series'] = (() => {
  const EPS = 1e-9, R = v => { const w = Math.round(v * 1e10) / 1e10; return w === 0 ? 0 : w; };
  const is = (u, v) => Math.abs(u - v) < EPS;
  /** 第 k 項 ar^{k-1} */
  const term = (a, r, k) => R(a * (k === 1 ? 1 : r ** (k - 1)));
  /** 初項から第 n 項までの和（公式） */
  const sum = (a, r, n) => n <= 0 ? 0 : is(r, 1) ? R(n * a) : R(a * (1 - r ** n) / (1 - r));
  /** 場合の番号 0:a=0  1:r>1  2:r=1  3:0≦r<1  4:-1<r<0  5:r=-1  6:r<-1 */
  const kind = (a, r) => is(a, 0) ? 0 : is(r, 1) ? 2 : is(r, -1) ? 5 : r > 1 ? 1 : r < -1 ? 6 : r > -EPS ? 3 : 4;
  /** 収束するか */
  const conv = (a, r) => [0, 3, 4].includes(kind(a, r));
  /** 無限級数の和。発散するときは null */
  const total = (a, r) => is(a, 0) ? 0 : conv(a, r) ? R(a / (1 - r)) : null;
  /** a/(1-r) の値。r≠1 なら発散するときも計算だけはできる（部分和とくらべるため） */
  const limitForm = (a, r) => is(r, 1) ? null : R(a / (1 - r));
  /** 残り S-S_n。発散するときは null */
  const rest = (a, r, n) => conv(a, r) ? R(total(a, r) - sum(a, r, n)) : null;
  /** 長方形の列：k 番目は横が S_{k-1} から S_k まで、縦が 0 から第 k 項まで。[左右の x, 縦] */
  const boxes = (a, r, n) => { const o = []; for (let k = 1; k <= n; k++) o.push({ k, x0: sum(a, r, k - 1), x1: sum(a, r, k), t: term(a, r, k) }); return o; };
  /** 1番目から n 番目までの長方形を r 倍して、左端を a に置いた写し。u=0：もとのまま、u=1：r 倍 */
  const copy = (a, r, n, u) => { const k = 1 + (r - 1) * u, d = a * u; return boxes(a, r, n).map(b => ({ x0: d + k * b.x0, x1: d + k * b.x1, t: k * b.t })); };
  return { term, copy, sum, kind, conv, total, limitForm, rest, boxes };
})();
