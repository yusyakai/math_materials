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
  /** 証明の材料：弦 SE（長さ len）とその向かいの頂点 V。S から直径 SD を引く。V の角が鋭角なら D の角と等しく、鈍角なら和が180° */
  const proof = (r, k) => {
    const [S, E, V, t, tV, ang, len] = k === 'a' ? [r.B, r.C, r.A, r.tB, r.tA, r.angA, r.a] : k === 'b' ? [r.C, r.A, r.B, r.tC, r.tB, r.angB, r.b] : [r.A, r.B, r.C, r.tA, r.tC, r.angC, r.c];
    return { S, E, V, D: [-S[0], -S[1]], tD: t + 180, tV, ang, len, kind: Math.abs(ang - 90) < 1e-7 ? 'right' : ang < 90 ? 'acute' : 'obtuse' };
  };
  /** A を円周にそって動かす途中の点。鋭角なら A′ まで（u=1）、直角なら同じ半円の上の別の場所まで。B, C はまたがない */
  const slide = (r, u) => { const w = ((r.tA + 180) % 360 + 360) % 360 - 180, to = r.kind === 'right' ? Math.sign(w) * (Math.abs(w) > 90 ? 50 : 130) - w : r.kind === 'acute' ? r.d : 0, t = r.tA + to * u; return { t, p: [r.R * Math.cos(t * RAD), r.R * Math.sin(t * RAD)] }; };
  /** 長さ a の棒：u=0 はじめの場所 → u=1 C に付ける → （v で1回転）→ w で B の向きへ。返り値は両端 */
  const stick = (r, u, v, w, i = 0) => {
    const q = r.sols[i], end = q ? Math.atan2(-r.h, q.c - r.m) : -Math.PI / 2, f = -2 * Math.PI * v + end * w, x0 = r.T > 90 ? -5 : 5.5, y0 = r.T > 90 ? 7.2 : 8.6;
    const p = [x0 + (r.C[0] - x0) * u, y0 + (r.C[1] - y0) * u]; return { p, q: [p[0] + r.a * Math.cos(f), p[1] + r.a * Math.sin(f)], f };
  };
  return { b, tri, ssa, dist, proof, slide, stick };
})();
