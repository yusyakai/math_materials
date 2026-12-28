/* 条件付き確率（面積図）：計算だけ。割合は%の整数で受け取り、1万人の人数（必ず整数）で数える */
MA.math['mA-conditional'] = (() => {
  /** p=P(A)、q=P_A(B)、r=P_Aでない(B)（すべて%）。neg: B のかわりに「Bでない」を取り出す */
  const solve = (p, q, r, neg = false) => {
    const qs = neg ? 100 - q : q, rs = neg ? 100 - r : r;              // 取り出す側になる割合
    const a = p * qs, b = (100 - p) * rs, sel = a + b;                 // 取り出す側の人数：病気／病気でない
    const rate = sel === 0 ? null : a / sel;                           // 分母が0なら決まらない
    const kind = sel === 0 ? 'none' : p === 0 || p === 100 ? 'edge' : qs > rs ? 'up' : qs === rs ? 'same' : 'down';
    return { qs, rs, a, b, sel, rest: 10000 - sel, rate, kind };
  };
  /** 1辺1の正方形の中で、取り出す2つの長方形（病気／病気でない）。横×縦＝確率 */
  const pieces = (p, q, r, neg = false) => { const P = p / 100, Q = q / 100, R = r / 100; return { sick: { x: 0, y: neg ? Q : 0, w: P, h: neg ? 1 - Q : Q }, well: { x: P, y: neg ? R : 0, w: 1 - P, h: neg ? 1 - R : R } }; };
  /** 分数の形に並べる場所（正方形の1辺を1とする）。大きさは2つとも同じ k 倍。分母は病気＋病気でない、分子は病気。bar：分数の線の高さ、gap：＋の幅 */
  const fraction = (z, k, gap, row) => { const W = k * (z.sick.w + z.well.w) + gap, at = (o, x, y) => ({ x, y, w: k * o.w, h: k * o.h }); return { W, num: at(z.sick, (W - k * z.sick.w) / 2, row), sick: at(z.sick, 0, -k - row / 2), well: at(z.well, k * z.sick.w + gap, -k - row / 2) }; };
  return { solve, pieces, fraction };
})();
