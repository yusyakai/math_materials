/* 箱の容積の最大：計算だけ。表示は view.js。厚紙は 横 A × 縦 B（A≧B）、切り取る正方形の1辺が x */
MA.math['m2-box-volume'] = (() => {
  const P = { sq: { A: 12, B: 12 }, re: { A: 24, B: 15 } }, EPS = 1e-9;
  const at = (k, x) => {
    const { A, B } = P[k], p = A - 2 * x, q = B - 2 * x, base = p * q, side = 2 * x * (p + q), end = x < EPS || x > B / 2 - EPS;
    const d = base - side;                       // V' は 底面積−側面積 に等しい
    return { A, B, p, q, base, side, end, V: x * base, d: Math.abs(d) < EPS ? 0 : d, c: end ? 3 : Math.abs(d) < EPS ? 1 : d > 0 ? 0 : 2 };
  };
  /** V'=12x²-4(A+B)x+AB=0 の2つの解（小さいほうが定義域の中） */
  const roots = k => { const { A, B } = P[k], D = Math.sqrt(A * A - A * B + B * B); return [(A + B - D) / 6, (A + B + D) / 6]; };
  return { P, at, roots };
})();
