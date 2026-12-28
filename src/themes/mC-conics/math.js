/* 2次曲線と焦点：計算だけ。k: 'e' 和が一定(2a=10) / 'h' 差が一定(2a=6) / 'p' 焦点と準線から等距離 */
MA.math['mC-conics'] = (() => {
  const A = { e: 5, h: 3 }, XM = 7.6, YM = 6.2, EPS = 1e-9;
  /** b²（楕円 a²−c²、双曲線 c²−a²）。放物線では使わない */
  const b2 = (k, c) => k === 'e' ? 25 - c * c : k === 'h' ? c * c - 9 : 0;
  /** 枝 br(±1) の上の点。v=-1..1 で x≦X, |y|≦Y の範囲をなぞる（楕円は1周） */
  const at = (k, c, br, v, X = XM, Y = YM) => {
    if (k === 'e') return [5 * Math.cos(Math.PI * (v + 1)), Math.sqrt(b2(k, c)) * Math.sin(Math.PI * (v + 1))];
    if (k === 'h') { const b = Math.sqrt(b2(k, c)), U = Math.min(Math.acosh(X / 3), b < EPS ? Infinity : Math.asinh(Y / b)); return [br * 3 * Math.cosh(v * U), b * Math.sinh(v * U)]; }
    if (Math.abs(c) < EPS) return [v * X, 0];                          // 焦点が準線の上：x軸全体
    const m = Math.min(Y, Math.sqrt(4 * Math.abs(c) * X)), y = v * m; return [y * y / (4 * c), y];
  };
  /** スライダー t(0〜100) → 枝と位置。双曲線は 0〜50 が右、51〜100 が左 */
  const place = (k, t) => k === 'h' ? (t <= 50 ? [1, t / 25 - 1] : [-1, (t - 75) / 25]) : [1, t / 50 - 1];
  const point = (k, c, t) => at(k, c, ...place(k, t));
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** 定義の距離。d1=PF、d2=PF'（放物線は PH） */
  const info = (k, c, t) => { const P = point(k, c, t), F = [c, 0], G = k === 'p' ? [-c, P[1]] : [-c, 0]; return { P, F, G, d1: dist(P, F), d2: dist(P, G), b2: b2(k, c) }; };
  const nearest = (k, c, x, y) => { let r = 0, m = Infinity; for (let t = 0; t <= 100; t++) { const d = dist(point(k, c, t), [x, y]); if (d < m) { m = d; r = t; } } return r; };
  /** 段階 st のときの P の位置（目盛り）。楕円：1で右端、2で上端、3で t に戻る。双曲線：1で頂点、2で t に戻る */
  const walk = (k, t, st) => { const go = (a, b, i) => { const x = Math.max(0, Math.min(1, st - i + 1)); return a + (b - a) * x * x * (3 - 2 * x); };
    if (k === 'e') return st <= 1 ? go(t, 0, 1) : st <= 2 ? go(0, 25, 2) : go(25, t, 3);
    if (k === 'h') { const c = t <= 50 ? 25 : 75; return st <= 1 ? go(t, c, 1) : go(c, t, 2); }
    return t; };
  return { A, b2, at, place, point, info, nearest, walk };
})();
