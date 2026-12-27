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
  return { solve };
})();
