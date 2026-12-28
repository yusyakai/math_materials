/* sin x / x の極限：単位円の図と、比の値。計算だけ。表示は view.js */
MA.math['m3-sinx-x'] = (() => {
  const LIM = { rad: 1, deg: Math.PI / 180 };
  /** 数値 x を弧度に直す（unit: 'rad' 弧度法 / 'deg' 度数法） */
  const toRad = (unit, x) => x * LIM[unit];
  /** 度⇔弧度を選び直しても、ほぼ同じ角のままにする（目盛りに丸める。0 でない角は 0 にしない） */
  const swap = (unit, x) => { if (!x) return 0; const s = Math.sign(x), v = Math.abs(x); return unit === 'deg' ? s * Math.min(60, Math.max(1, Math.round(v / LIM.deg))) : s * Math.min(1, Math.max(.01, Math.round(v * LIM.deg * 100) / 100)); };
  /** 半径1の円で A(1,0)、B は角 x の点、H は B から OA への垂線の足、T は A での接線と OB の交点 */
  const geom = (unit, x) => {
    const r = toRad(unit, x), t = Math.abs(r), sg = r < 0 ? -1 : 1, c = Math.cos(t), s = Math.sin(t), h = Math.tan(t);
    return { r, t, sg, zero: t === 0, A: [1, 0], B: [c, sg * s], H: [c, 0], T: [1, sg * h], M: [Math.cos(t / 2), sg * Math.sin(t / 2)], sin: s, arc: t, tan: h, cos: c };
  };
  /** sin x / x（単位どおりの数値 x で割る）。x=0 では値がないので null */
  const ratio = (unit, x) => x === 0 ? null : Math.sin(toRad(unit, x)) / x;
  /** はさむ2つの値（下：cos x、上：1。度数法では両方に π/180 がかかる） */
  const bounds = (unit, x) => [LIM[unit] * Math.cos(toRad(unit, x)), LIM[unit]];
  /** 全体の窓と、弧の近くだけを拡大した窓。k は窓の大きさの比（1/k 倍に拡大）。asp: 枠の 高さ÷幅。縦長の枠では横を詰め、横長の枠では右に式を書く場所を残す */
  const win = asp => asp > 1 ? { w: 1.5, h: Math.max(2.04, 1.5 * asp), x0: -.2, y0: -.2 } : { w: 2.04 / asp, h: 2.04, x0: -.34, y0: -.2 };
  const whole = (sg, asp = .8) => { const WIN = win(asp); return { x: [WIN.x0, WIN.x0 + WIN.w], y: sg > 0 ? [WIN.y0, WIN.y0 + WIN.h] : [-WIN.y0 - WIN.h, -WIN.y0] }; };
  const zoom = (g, asp = .8) => { const WIN = win(asp), k = 1.26 * g.tan / WIN.h, cx = (g.cos + 1) / 2, H = WIN.h * k, y = [-.13 * g.tan, H - .13 * g.tan]; return { k, x: [cx - WIN.w * k / 2, cx + WIN.w * k / 2], y: g.sg > 0 ? y : [-y[1], -y[0]] }; };
  return { LIM, toRad, swap, geom, ratio, bounds, whole, zoom };
})();
