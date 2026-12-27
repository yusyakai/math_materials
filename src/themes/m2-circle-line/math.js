/* 円と直線の位置関係：計算だけ。表示は view.js
   直線の向きは整数の組 (u,v)（傾き v/u、u=0 は縦）で持ち、位置関係は整数の符号だけで決める */
MA.math['m2-circle-line'] = (() => {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), Q = (n, d) => { const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g || 0, s * d / g]; };
  const up = [[1, 8], [1, 4], [3, 8], [1, 2], [5, 8], [3, 4], [7, 8], [1, 1], [5, 4], [3, 2], [2, 1], [5, 2], [3, 1], [4, 1], [6, 1], [10, 1]]; // 傾き [v,u]
  /** 0°から180°まで直線を1周ぶん回す向きの列。V は縦 */
  const DIR = [[1, 0], ...up.map(([v, u]) => [u, v]), [0, 1], ...up.map(([v, u]) => [u, -v]).reverse(), [1, 0]], V = 17;
  /** 直線 b(x-x1)-a(y-y1)=0（向き (a,b)）と円 x²+y²=R。c = b x1 - a y1 */
  const rel = (R, a, b, c) => {
    const n = a * a + b * b, disc = R * n - c * c, sgn = Math.sign(disc), h = Math.sqrt(Math.max(0, disc)) / n, H = [b * c / n, -a * c / n];
    const P = sgn < 0 ? [] : sgn === 0 ? [H] : [[H[0] - a * h, H[1] - b * h], [H[0] + a * h, H[1] + b * h]];
    return { R, r: Math.sqrt(R), a, b, n, H, d: Math.abs(c) / Math.sqrt(n), d2: Q(c * c, n), sgn, pts: P, chord2: Q(4 * Math.max(0, disc), n), low: Q(-disc, n) }; // low = d²-r²
  };
  /** 円 x²+y²=5 と y=2x+k（k は 0.5 きざみなので 2k は整数） */
  const slide = k => { const e = rel(20, 1, 2, -Math.round(2 * k)), h = q => Q(q[0], q[1] * 4); // 2倍に拡大した図（円 x²+y²=20、直線 y=2x+2k）で計算して半分に戻す
    return { ...e, R: 5, r: Math.sqrt(5), H: e.H.map(v => v / 2), d: e.d / 2, d2: h(e.d2), pts: e.pts.map(p => p.map(v => v / 2)), chord2: h(e.chord2), low: h(e.low), vert: false, m: 2, k, D4: 25 - k * k, co: [5, 4 * k, k * k - 5] }; };
  /** 円 x²+y²=4 と点 (2,1) を通る直線 */
  const spin = i => { const [u, v] = DIR[i], o = rel(4, u, v, 2 * v - u); if (u === 0) return { ...o, vert: true, m: null, k: null, D4: 0, co: null };
    const m = v / u, k = 1 - 2 * m; return { ...o, vert: false, m, k, D4: 3 + 4 * m, co: [1 + m * m, 2 * m * k, k * k - 4] }; };
  /** 点 (2,1) から見た向きに最も近い目もり */
  const near = (x, y) => { let t = Math.atan2(y - 1, x - 2); if (t < 0) t += Math.PI; let b = 0, e = 9; DIR.forEach(([u, v], i) => { const a = i === DIR.length - 1 ? Math.PI : (Math.atan2(v, u) + Math.PI) % Math.PI, w = Math.abs(a - t); if (w < e) { e = w; b = i; } }); return b; };
  return { DIR, V, slide, spin, near };
})();
