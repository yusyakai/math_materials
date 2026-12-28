/* 正弦定理と外接円：計算だけ。表示は view.js */
MA.math['m1-sine-rule'] = (() => {
  const RAD = Math.PI / 180, EPS = 1e-9, b = 8;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** 半径Rの円に弦 BC=a を水平に置く。d：A′（BA′が直径）から時計まわりに A を回した角（度） */
  const tri = (a, d, R) => {
    const at = t => [R * Math.cos(t * RAD), R * Math.sin(t * RAD)];
    const al = Math.asin(Math.min(1, a / (2 * R))) / RAD, tB = -90 - al, tC = -90 + al, tP = 90 - al, tA = tP - d;
    const O = [0, 0], A = at(tA), B = at(tB), C = at(tC), P = at(tP), toC = 180 - 2 * al; // toC：A が C に重なる d
    const kind = Math.abs(d - toC) < 1e-7 || Math.abs(Math.abs(d) - 180) < 1e-7 ? 'none' : a > 2 * R - EPS ? 'right' : d < toC ? 'acute' : 'obtuse';
    const sb = dist(C, A), c = dist(A, B), angA = kind === 'none' ? null : kind === 'right' ? 90 : kind === 'acute' ? al : 180 - al;
    // B の角は弧 AC の中心角の半分、残りが C
    const angB = kind === 'none' ? null : Math.abs(d - toC) / 2, angC = kind === 'none' ? null : 180 - angA - angB;
    return { R, a, b: sb, c, al, d, toC, tA, tB, tC, tP, O, A, B, C, P, kind, angA, angB, angC, rightC: Math.abs(d) < EPS && kind === 'acute' };
  };
  /** b=8 と角A（度）を固定。中心C・半径aの円と、A から出る半直線の共有点 */
  const ssa = (T, a) => {
    const h = b * (T === 30 || T === 150 ? .5 : Math.sin(T * RAD)), m = b * Math.cos(T * RAD), C = [m, h], D = a * a - h * h;
    const all = D < -EPS ? [] : D < EPS ? [m] : [m + Math.sqrt(D), m - Math.sqrt(D)], cs = all.filter(c => c > EPS), out = all.filter(c => c <= EPS);
    const sinB = h / a, B0 = sinB > 1 + EPS ? null : Math.asin(Math.min(1, sinB)) / RAD;
    // 垂線の足 (m,0) より遠い点では B は鋭角、近い点では鈍角
    const sols = cs.map(c => ({ c, B: c > m - EPS ? B0 : 180 - B0 }));
    const zone = T < 90 ? (D < -EPS ? 0 : D < EPS ? 1 : a < b - EPS ? 2 : 3) : a <= b + EPS ? 0 : 1;
    return { T, a, b, h, m, C, sols, out, sinB, zone, n: sols.length };
  };
  return { b, tri, ssa, dist };
})();
