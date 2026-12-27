/* 内積と正射影：計算だけ。表示は view.js */
MA.math['mC-dot'] = (() => {
  const EPS = 1e-9, z = v => Math.abs(v) < 1e-12 ? 0 : v;
  /** a の向きの単位ベクトル。tilt は 3:4:5 の直角三角形の向きで、成分がきれいな小数になる */
  const DIR = { tilt: [.8, .6], flat: [1, 0] };
  /** p: a の向きに測った符号つき長さ, t: a に垂直な向き（反時計回り側が正）の長さ */
  const at = (dir, k, p, t) => {
    const u = DIR[dir], n = [-u[1], u[0]], P = (c, d) => [z(c * u[0] + d * n[0]), z(c * u[1] + d * n[1])];
    p = z(p); t = z(t);
    const a = P(k, 0), b = P(p, t), r = Math.hypot(p, t), zero = r < EPS;
    return { u, n, k, p, t, a, b, H: P(p, 0), r, zero, th: zero ? null : Math.atan2(Math.abs(t), p) * 180 / Math.PI,
      dot: z(k * p), comp: z(a[0] * b[0] + a[1] * b[1]), rect: [[0, 0], P(p, 0), P(p, -k), P(0, -k)],
      kind: zero ? 3 : p > EPS ? 0 : p < -EPS ? 2 : 1 };                       // 0:正 1:垂直 2:負 3:零ベクトル
  };
  const polar = (dir, k, r, deg) => at(dir, k, r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180));
  /** 平面の点 → (p, t) */
  const coord = (dir, x, y) => { const u = DIR[dir]; return [x * u[0] + y * u[1], -x * u[1] + y * u[0]]; };
  return { at, polar, coord };
})();
