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
  /** 段階の割りふり。ends[i-1]：段階 i が終わったときに切り終えた段の数（3段目からはまとめて切る）。tile：しきつめる段階、big：もっと大きいものがないことを見る段階 */
  const plan = (a, b) => { const n = steps(a, b).length, ends = n < 3 ? [1, 2].slice(0, n) : [1, 2, n]; return { n, ends, tile: ends.length + 1, big: ends.length + 2 }; };
  /** 段階の値 st（小数もある）のときに切り終えた段の数（小数は段の途中）。段の中では正方形を1枚ずつ切る */
  const cutAt = (a, b, st) => { const { ends } = plan(a, b), i = Math.min(ends.length, Math.max(0, Math.ceil(st - 1e-9))); if (!i) return 0; const p = i > 1 ? ends[i - 2] : 0; return p + (ends[i - 1] - p) * Math.min(1, st - i + 1); };
  /** k 段目まで切った残りを囲む枠を、残り 0 から n-1 まで順にたどる。u は 0〜n-1（小数は移る途中） */
  const frame = (a, b, u) => { const n = steps(a, b).length, i = Math.min(n - 1, Math.floor(u + 1e-9)), p = cut(a, b, i).rest, q = i < n - 1 ? cut(a, b, i + 1).rest : p, t = u - i; return Object.fromEntries('xywh'.split('').map(k => [k, p[k] + (q[k] - p[k]) * t])); };
  return { steps, cut, plan, cutAt, frame };
})();
