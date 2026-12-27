/* 余弦定理と三平方の定理：計算だけ。表示は view.js */
MA.math['m1-cosine-rule'] = (() => {
  const RAD = Math.PI / 180, EPS = 1e-9;
  /** 60°・90°・120° は正確な値にする */
  const cosd = t => ({ 60: .5, 90: 0, 120: -.5 })[t] ?? Math.cos(t * RAD), sind = t => Math.sin(t * RAD);
  const kindOf = v => Math.abs(v) < EPS ? 'right' : v > 0 ? 'acute' : 'obtuse';
  /** A を原点、AB を x 軸の正の向きに置く。b=CA, c=AB, t=∠A（度） */
  const tri = (t, b, c) => {
    const S = b * b + c * c, d = 2 * b * c * cosd(t), a2 = S - d, a = Math.sqrt(a2);
    const A = [0, 0], B = [c, 0], C = [b * cosd(t), b * sind(t)], H = [C[0], 0];
    const cB = (c * c + a2 - b * b) / (2 * c * a), cC = (a2 + b * b - c * c) / (2 * a * b), ac = v => Math.acos(Math.max(-1, Math.min(1, v))) / RAD;
    const ks = [kindOf(cosd(t)), kindOf(cB), kindOf(cC)], i = ks.findIndex(k => k !== 'acute');
    return { t, a, b, c, a2, S, d, A, B, C, H, h: C[1], angB: ac(cB), angC: ac(cC), kind: ks[0], shape: i < 0 ? 'acute' : ks[i], big: i < 0 ? '' : 'ABC'[i] };
  };
  /** 辺 PQ の上に、点 In と反対の側へかく正方形の4頂点 */
  const square = (P, Q, In) => {
    let n = [-(Q[1] - P[1]), Q[0] - P[0]]; if (n[0] * (In[0] - P[0]) + n[1] * (In[1] - P[1]) > 0) n = [-n[0], -n[1]];
    return [P, Q, [Q[0] + n[0], Q[1] + n[1]], [P[0] + n[0], P[1] + n[1]]];
  };
  const squares = r => ({ a: square(r.B, r.C, r.A), b: square(r.C, r.A, r.B), c: square(r.A, r.B, r.C) });
  /** ∠A をスライダーの範囲で動かしたとき、3つの正方形が収まる枠 */
  const memo = {}, frame = (b, c) => memo[`${b},${c}`] ??= (() => {
    const x = [], y = []; for (let t = 10; t <= 170; t += 5) for (const q of Object.values(squares(tri(t, b, c)))) q.forEach(p => { x.push(p[0]); y.push(p[1]); });
    return { x: [Math.min(...x), Math.max(...x)], y: [Math.min(...y), Math.max(...y)] };
  })();
  return { tri, squares, frame, cosd };
})();
