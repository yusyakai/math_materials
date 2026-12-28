/* チェバ・メネラウス：計算だけ。比は整数の組で持つ（分母は6等分）。B(0,0), C(6,0) と A を固定（チェバは A1、メネラウスは A。P が遠くなるメネラウスは縦長にする） */
MA.math['mA-ceva-menelaus'] = (() => {
  const N = 6, A1 = [1.8, 5.6], A = [1.5, 10], B = [0, 0], C = [6, 0];
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), red = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  /** チェバ：BP:PC=p:(6-p), CQ:QA=q:(6-q)。O は重み付きの重心、R は CO と AB の交点 */
  const ceva = (p, q) => {
    const wB = (N - p) * (N - q), wC = p * (N - q), wA = p * q, S = wA + wB + wC, g = gcd(gcd(wA, wB), wC);
    return { P: mix(B, C, p / N), Q: mix(C, A1, q / N), R: mix(A1, B, wB / (wA + wB)), O: [0, 1].map(i => (wA * A1[i] + wB * B[i] + wC * C[i]) / S),
      ratios: [red(p, N - p), red(q, N - q), red(wB, wA)], area: { OAB: wC / g, OBC: wA / g, OCA: wB / g } };
  };
  /** メネラウス：AR:RB=r:(6-r), CQ:QA=q:(6-q)。d=0 のとき ℓ // BC で P はない */
  const mene = (r, q) => {
    const n = (N - q) * (N - r), m = q * r, d = n - m, Q = mix(C, A, q / N), R = mix(A, B, r / N), none = d === 0;
    /** 補助線の点 D。P が C の側なら C を通る ℓ の平行線と AB の交点、B の側なら B を通る平行線と CA の交点（どちらも辺の上） */
    const D = none ? null : d > 0 ? mix(A, B, r / (N - q)) : mix(A, C, (N - q) / r);
    return { Q, R, none, D, side: none ? '' : d > 0 ? 'C' : 'B', P: none ? null : mix(B, C, n / d), ratios: [none ? null : red(n, m), red(q, N - q), red(r, N - r)] };
  };
  /** 点 v から直線 pq への垂線の足 */
  const foot = (v, p, q) => { const d = [q[0] - p[0], q[1] - p[1]], k = ((v[0] - p[0]) * d[0] + (v[1] - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return [p[0] + d[0] * k, p[1] + d[1] * k]; };
  /** チェバ：直線 v-w（w は対辺の上の点）に、残りの2頂点 e,f から下ろした垂線の足 */
  const feet = (i, r) => { const [v, w, e, f] = [[A1, r.P, B, C], [B, r.Q, C, A1], [C, r.R, A1, B]][i]; return { v, w, e, f, H: foot(e, v, w), K: foot(f, v, w) }; };
  /** メネラウス：ℓ に平行な線で、1本の辺の上の点 X を、D のある辺の上の点 Y へ移す。k=0: BC の上（端→P）、k=1: もう1つの辺の上（→A） */
  const sweep = (z, k, u) => { const c = z.side === 'C', [X0, X1, Y0, Y1] = k === 0 ? (c ? [B, z.P, B, z.R] : [C, z.P, C, z.Q]) : c ? [C, A, z.D, A] : [B, A, z.D, A]; return { X0, X1, Y0, Y1, X: mix(X0, X1, u), Y: mix(Y0, Y1, u) }; };
  return { N, A1, A, B, C, ceva, mene, red, mix, foot, feet, sweep };
})();
