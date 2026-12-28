/* 絶対値のついた二次関数と直線 y=k：計算だけ */
MA.math['m1-abs-graph'] = (() => {
  const EPS = 1e-9;
  /** mode: 'whole' y=|x²-4| / 'inner' y=x²-4|x|。base: 折り返す前の曲線 */
  const base = mode => mode === 'whole' ? x => x * x - 4 : x => x * x - 4 * x;
  const f = mode => { const b = base(mode); return mode === 'whole' ? x => Math.abs(b(x)) : x => b(Math.abs(x)); };
  /** 個数が変わる境目の k（小さい順） */
  const borders = mode => mode === 'whole' ? [0, 4] : [-4, 0];
  /** 場合の番号 0..4：境目1より下・境目1・間・境目2・境目2より上 */
  const zone = (mode, k) => { const [l, h] = borders(mode); return Math.abs(k - l) < EPS ? 1 : Math.abs(k - h) < EPS ? 3 : k < l ? 0 : k < h ? 2 : 4; };
  const pm = d => Math.abs(d) < EPS ? [0] : d < 0 ? [] : [-Math.sqrt(d), Math.sqrt(d)];
  /** f(x)=k の解（小さい順・重複なし） */
  const solve = (mode, k) => {
    let xs;
    if (mode === 'whole') xs = k < -EPS ? [] : [...pm(4 + k), ...(Math.abs(k) < EPS ? [] : pm(4 - k))];
    else xs = [...new Set(pm(4 + k).map(d => 2 + d).filter(t => t > -EPS).map(t => Math.abs(t) < EPS ? 0 : t).flatMap(t => t ? [-t, t] : [0]))];
    return xs.sort((a, b) => a - b);
  };
  /** 折り返しの途中（u: 0〜1）。もとの曲線の x=t の点が動く先。whole は x 軸、inner は y 軸で半回転させ、真横から見た位置 */
  const flip = (mode, t, u) => { const c = Math.cos(Math.PI * u), y = base(mode)(t); return mode === 'whole' ? [t, y * c] : [t * c, y]; };
  return { flip, base, f, borders, zone, solve, COUNT: [0, 2, 4, 3, 2] };
})();
