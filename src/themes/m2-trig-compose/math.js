/* 三角関数の合成 a sinθ + b cosθ = r sin(θ+α)：計算だけ。角の刻みは π/12 */
MA.math['m2-trig-compose'] = (() => {
  const PI = Math.PI, U = PI / 12, R3 = Math.sqrt(3), EPS = 1e-9;
  const FORM = { p: [R3, 1], q: [1, R3], u: [-1, R3], w: [R3, -1] };
  const ab = s => FORM[s.form] || [s.a, s.b];
  /** 点(a,b)の向きの角。-π<α≦π。原点では決まらない（null） */
  const alpha = (a, b) => {
    if (Math.abs(a) < EPS) return Math.abs(b) < EPS ? null : b > 0 ? PI / 2 : -PI / 2;
    const t = Math.atan(b / a);
    return a > 0 ? t : b >= 0 ? t + PI : t - PI;
  };
  /** 場合：0 右側 / 1 y軸上 / 2 左側 / 3 原点 */
  const kind = (a, b) => Math.abs(a) < EPS ? (Math.abs(b) < EPS ? 3 : 1) : a > 0 ? 0 : 2;
  const wrap = t => { t %= 2 * PI; if (t < -EPS) t += 2 * PI; return Math.abs(t) < EPS || Math.abs(t - 2 * PI) < EPS ? 0 : t; };
  /** 最大・最小。half なら 0≦θ≦π、そうでなければ 0≦θ<2π。at はとる θ（一定のときは null） */
  const extreme = (a, b, half) => {
    const k = kind(a, b), r = Math.hypot(a, b), al = alpha(a, b), B = Math.abs(b);
    if (k === 3) return { max: { v: 0, at: null }, min: { v: 0, at: null } };
    const top = wrap(PI / 2 - al), bot = wrap(3 * PI / 2 - al);
    if (!half || k === 1) return { max: { v: r, at: [k === 1 && half ? (b > 0 ? 0 : PI) : top] }, min: { v: -r, at: [k === 1 && half ? (b > 0 ? PI : 0) : bot] } };
    const zero = B < EPS;
    if (k === 0) return { max: { v: r, at: [top] }, min: { v: -B, at: zero ? [0, PI] : [b > 0 ? PI : 0] } };
    return { max: { v: B, at: zero ? [0, PI] : [b > 0 ? 0 : PI] }, min: { v: -r, at: [bot] } };
  };
  const solve = s => { const [a, b] = ab(s), th = s.n * U; return { a, b, r: Math.hypot(a, b), al: alpha(a, b), k: kind(a, b), th, A: a * Math.sin(th), B: b * Math.cos(th), f: t => a * Math.sin(t) + b * Math.cos(t), ...extreme(a, b, s.mode === 'rng') }; };
  /** 点 (x, y) を原点のまわりに t だけ回す */
  const turn = ([x, y], t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  /** 4r² は整数。r = k√m / 2 の k, m */
  const root = r => { const N = Math.round(4 * r * r); let k = 1; for (let i = Math.floor(Math.sqrt(N)); i > 1; i--) if (N % (i * i) === 0) { k = i; break; } return N ? { k, m: N / k / k } : { k: 0, m: 1 }; };
  return { U, FORM, ab, alpha, kind, extreme, solve, root, turn };
})();
