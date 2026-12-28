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
  /** ∠A と ∠D が等しい理由。tan: 接弦定理、quad: 内接四角形 ABDC の外角、arc: 弧BC に対する円周角 */
  const reason = (d, b) => { const l = line(d, b); return pos(d) === 2 && l.touch ? 'tan' : pos(d) === 2 && l.PA < l.PB ? 'quad' : 'arc'; };
  /** 弧BC（A, D を含まない方）の始めと終わりの角。接線のときは弧TC */
  const arcBC = (d, b) => { const { C } = second(d), t0 = line(d, b).deg * RAD, T = 2 * Math.PI, mod = x => ((x % T) + T) % T, c = mod(Math.atan2(C[1], C[0]) - t0), z = mod(BD * RAD - t0); return z < c ? [t0, t0 + c - T] : [t0, t0 + c]; };
  /** 三角形 P-X-Y を、P が原点、PX が右向き、Y が上になるように置いたときの寸法。s: もとの図で Y が PX の左側(+1)か右側(-1)か */
  const local = (P, X, Y) => { const px = Math.hypot(X[0] - P[0], X[1] - P[1]), u = [(X[0] - P[0]) / px, (X[1] - P[1]) / px], v = [Y[0] - P[0], Y[1] - P[1]], h = u[0] * v[1] - u[1] * v[0]; return { P, a: Math.atan2(u[1], u[0]), px, x: u[0] * v[0] + u[1] * v[1], h: Math.abs(h), s: h < 0 ? -1 : 1 }; };
  const pair = (d, b) => { const { A, B } = line(d, b), { C, D } = second(d), P = [d, 0]; return [local(P, A, C), local(P, D, B)]; };
  /** 並べる場所。wide: 円の右（横長の画面）、そうでなければ円の下。at: それぞれの P の行き先、box: 2つの三角形が入る枠、all: 円もふくむ枠 */
  const place = (d, b, wide) => { const T = pair(d, b), L = T.map(t => [Math.min(0, t.x), Math.max(t.px, t.x)]), W = L.map(q => q[1] - q[0]), gap = 2.3, w = W[0] + W[1] + gap, h = Math.max(T[0].h, T[1].h), r = Math.max(R, d);
    const x0 = wide ? r + 1.6 : (r - R) / 2 - w / 2, y0 = wide ? -h / 2 : -R - 1.5 - h; return { at: [[x0 - L[0][0], y0], [x0 + W[0] + gap - L[1][0], y0]], box: [x0, y0, x0 + w, y0 + h], all: [Math.min(-R, x0), Math.min(-R, y0), Math.max(r, x0 + w), Math.max(R, y0 + h)] }; };
  /** 三角形を u=0(もとの場所) から u=1(並べた場所) へ。前半は回して運ぶだけ（合同のまま）、後半は下向きの方を底辺で裏返す */
  const moved = (t, to, u) => { const e = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, m = e(u / .6), f = e((u - .65) / .35), a = t.a * (1 - m), c = Math.cos(a), s = Math.sin(a), O = [t.P[0] + (to[0] - t.P[0]) * m, t.P[1] + (to[1] - t.P[1]) * m], y = t.h * (t.s > 0 ? 1 : 2 * f - 1), Q = (x, y) => [O[0] + x * c - y * s, O[1] + x * s + y * c]; return [O, Q(t.px, 0), Q(t.x, y)]; };
  return { R, BD, tanDeg, pos, line, second, power, similar, reason, arcBC, pair, place, moved };
})();
