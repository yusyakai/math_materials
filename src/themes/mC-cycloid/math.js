/* サイクロイド・トロコイド：計算だけ。a 円の半径、b 中心から点Pまでの距離、th 回転角（ラジアン） */
MA.math['mC-cycloid'] = (() => {
  const TAU = 2 * Math.PI, UNIT = Math.PI / 12, z = v => Math.abs(v) < 1e-12 ? 0 : v;
  const center = (a, th) => [a * th, a];
  /** 中心から見た P のずれ（右・上を正） */
  const off = (b, th) => [z(-b * Math.sin(th)), z(-b * Math.cos(th))];
  const pos = (a, b, th) => { const c = center(a, th), d = off(b, th); return [z(c[0] + d[0]), z(c[1] + d[1])]; };
  /** dθ/dt=1 のときの速度 */
  const vel = (a, b, th) => [z(a - b * Math.cos(th)), z(b * Math.sin(th))];
  const speed = (a, b, th) => Math.hypot(...vel(a, b, th));
  /** 済んだ回転数と、いまの回転の角（0<rest≦2π。θ=0 では 0） */
  const turns = th => { const full = th < 1e-9 ? 0 : Math.ceil(th / TAU - 1e-9) - 1; return { full, rest: th - full * TAU }; };
  return { UNIT, center, off, pos, vel, speed, turns };
})();
