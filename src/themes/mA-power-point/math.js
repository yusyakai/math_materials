/* 方べきの定理：計算だけ。円Oは原点中心・半径3、点Pは (d,0)。
   直線1は円周上の点B（角 b 度）とPを通る。直線2は円周上の点D（固定）とPを通る。もう一方の交点が A と C */
MA.math['mA-power-point'] = (() => {
  const R = 3, EPS = 1e-9, RAD = Math.PI / 180, BD = -125; // BD: 点Dの角（b は 0〜180 なので、B と D は重ならない）
  const on = deg => [R * Math.cos(deg * RAD), R * Math.sin(deg * RAD)];
  /** Pが外にあるときの接点の角（度）。外でなければ null */
  const tanDeg = d => d > R + EPS ? Math.acos(R / d) / RAD : null;
  /** 0 内部 / 1 円周上 / 2 外部 */
  const pos = d => Math.abs(d - R) < EPS ? 1 : d < R ? 0 : 2;
  /** 円周上の点Q（角 deg）とPを通る直線。X: もう一方の交点、u: P→Qの向き、touch: 接するか */
  const chord = (d, deg) => {
    const Q = on(deg), v = [Q[0] - d, Q[1]], l = Math.hypot(...v);
    if (l < EPS) return { Q, X: Q, u: [0, 1], PQ: 0, PX: 0, touch: true }; // PとQが同じ点：Pでの接線
    const u = [v[0] / l, v[1] / l], k = Q[0] * u[0] + Q[1] * u[1], touch = Math.abs(k) < EPS, X = touch ? Q : [Q[0] - 2 * k * u[0], Q[1] - 2 * k * u[1]], PX = Math.hypot(X[0] - d, X[1]);
    return { Q, X, u, PQ: l, PX: PX < EPS ? 0 : PX, touch };
  };
  /** 直線1。1°の目盛りの中に接点があれば、Bをちょうど接点にそろえる */
  const line = (d, b) => { const w = tanDeg(d), deg = w !== null && Math.abs(b - w) <= .5 ? w : b, c = chord(d, deg); return { deg, B: c.Q, A: c.X, u: c.u, PB: c.PQ, PA: c.PX, prod: c.PQ * c.PX, touch: c.touch }; };
  /** 直線2（Pから見てDが遠い方） */
  const second = d => { const c = chord(d, BD); return { D: c.Q, C: c.X, u: c.u, PD: c.PQ, PC: c.PX, prod: c.PQ * c.PX }; };
  const power = d => Math.abs(d * d - R * R);
  /** △PAC と △PDB ができるか（Pが円周上、2直線が重なるときはできない） */
  const similar = (d, b) => { const l = line(d, b), m = second(d); return pos(d) !== 1 && Math.abs(l.u[0] * m.u[1] - l.u[1] * m.u[0]) > EPS; };
  return { R, BD, tanDeg, pos, line, second, power, similar };
})();
