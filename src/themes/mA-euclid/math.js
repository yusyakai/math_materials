/* ユークリッドの互除法：割り算の列と、長方形から切り取る正方形の位置。表示は view.js */
MA.math['mA-euclid'] = (() => {
  /** 割り算 a=bq+r の列。r=0 の段で終わる。a<b のとき1段目は q=0, r=a */
  const steps = (a, b) => { const L = []; for (;;) { const q = Math.floor(a / b), r = a - b * q; L.push({ a, b, q, r }); if (!r) return L; a = b; b = r; } };
  /** 横a・縦b の長方形を k 段目まで切る。奇数段は左から、偶数段は上から。残りは右下 */
  const cut = (a, b, k) => {
    const L = steps(a, b), n = L.length, m = Math.min(k, n), sq = []; let x = 0, w = a, h = b;
    for (let i = 0; i < m; i++) { const s = L[i].b;
      for (let j = 0; j < L[i].q; j++) if (i % 2 === 0) { sq.push({ x, y: h - s, s, i }); x += s; w -= s; } else { sq.push({ x, y: h - s, s, i }); h -= s; } }
    return { L, n, k: m, done: m === n, g: L[n - 1].b, sq, rest: { x, y: 0, w, h } };
  };
  return { steps, cut };
})();
