/* 放物線の平行移動：計算だけ。表示は view.js */
MA.math['m1-parabola-shift'] = (() => {
  const z = v => v === 0 ? 0 : v;                                          // -0 を 0 に
  /** 頂点の形 a(x-p)^2+q を展開した係数 [a,b,c] */
  const expand = (a, p, q) => [a, z(-2 * a * p), z(a * p * p + q)];
  /** ax^2+bx+c を平方完成したときの頂点 */
  const vertex = (a, b, c) => ({ p: z(-b / (2 * a)), q: z(c - b * b / (4 * a)) });
  const value = (a, p, q, x) => a * (x - p) ** 2 + q;
  /** もとのグラフ y=ax^2 の点 (u, au^2) を、横に p、縦に q だけ動かす */
  const move = (a, p, q, u) => ({ from: [u, z(a * u * u)], to: [u + p, a * u * u + q] });
  /** b だけを動かすときに頂点が通る曲線 */
  const path = (a, c) => x => z(-a * x * x + c);
  /** 説明に使う点 P の x 座標（もとの曲線の右側） */
  const pick = a => ({ 2: 1, 1: 1.5, .5: 2 })[Math.abs(a)];
  /** P を (p,q) だけ動かした Q と、折れ曲がる所。go: 先に横、次に縦 / back: Q から先に横、次に縦へもどる */
  const trip = (a, p, q, u) => { const { from: P, to: Q } = move(a, p, q, u); return { P, Q, go: [Q[0], P[1]], back: [P[0], Q[1]] }; };
  /** 折れ線 A→B→C を u（0〜1）だけ進んだ点。前半が A→B、後半が B→C */
  const along = (A, B, C, u) => { const [S, E, w] = u < .5 ? [A, B, 2 * u] : [B, C, 2 * u - 1]; return [S[0] + (E[0] - S[0]) * w, S[1] + (E[1] - S[1]) * w]; };
  /** y=ax^2+bx+c が y=c となる2つの x */
  const level = (a, b) => [0, z(-b / a)];
  return { pick, trip, along, level, expand, vertex, value, move, path };
})();
