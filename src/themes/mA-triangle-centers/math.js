/* 三角形の重心・外心・内心・垂心：計算だけ。表示は view.js。B(-5,0), C(5,0) を固定し A(x,y) を動かす */
MA.math['mA-triangle-centers'] = (() => {
  const K = 5, B = [-K, 0], C = [K, 0], EQ = [0, K * Math.sqrt(3)], EPS = 1e-9, D = 180 / Math.PI;
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dot = (u, v) => u[0] * v[0] + u[1] * v[1], len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  /** 点pから直線qrに下ろした垂線の足 */
  const foot = (p, q, r) => { const d = sub(r, q); return mix(q, r, dot(sub(p, q), d) / dot(d, d)); };
  const ang = (v, p, q) => { const a = sub(p, v), b = sub(q, v); return Math.atan2(Math.abs(a[0] * b[1] - a[1] * b[0]), dot(a, b)) * D; };
  /** 頂点の内積の符号で鋭角・直角・鈍角を決める。x,y が 0.5 刻みなので誤差なしに 0 になる */
  const kindOf = (x, y) => { const d = [x * x + y * y - K * K, x + K, K - x], v = d.findIndex(t => t < -EPS), z = d.findIndex(t => Math.abs(t) <= EPS); return v >= 0 ? { kind: 'obtuse', v } : z >= 0 ? { kind: 'right', v: z } : { kind: 'acute', v: -1 }; };
  const make = A => {
    const [x, y] = A, P = [A, B, C], a = 2 * K, b = len(C, A), c = len(A, B), S = K * y, s = (a + b + c) / 2, r = S / s;
    const G = [x / 3, y / 3], O = [0, (x * x + y * y - K * K) / (2 * y)], I = [(a * x - b * K + c * K) / (2 * s), r], H = [x, (K * K - x * x) / y];
    const opp = i => [P[(i + 1) % 3], P[(i + 2) % 3]], mids = [0, 1, 2].map(i => mix(...opp(i), .5)), feet = [0, 1, 2].map(i => foot(P[i], ...opp(i))), touch = [0, 1, 2].map(i => foot(I, ...opp(i)));
    /** 角の二等分線が対辺と交わる点（辺の比に分ける点） */
    const L = [a, b, c], bis = [0, 1, 2].map(i => mix(...opp(i), L[(i + 2) % 3] / (L[(i + 1) % 3] + L[(i + 2) % 3])));
    return { A, B, C, P, a, b, c, S, s, r, R: len(O, B), G, O, I, H, mids, feet, touch, bis, ang: [ang(A, B, C), ang(B, C, A), ang(C, A, B)], ...kindOf(x, y), same: len(O, H) < EPS, iso: Math.abs(x) < EPS };
  };
  /** 各頂点を通り対辺に平行な3直線でできる大きな三角形。i 番目は P[i] の向かいの頂点で、P[i] は残り2つの中点 */
  const outer = r => [0, 1, 2].map(i => { const a = r.P[i], b = r.P[(i + 1) % 3], c = r.P[(i + 2) % 3]; return [b[0] + c[0] - a[0], b[1] + c[1] - a[1]]; });
  return { outer, K, B, C, EQ, make, kindOf, foot, ang, len, mix, sub, dot };
})();
