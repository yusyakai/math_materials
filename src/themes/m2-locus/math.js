/* 軌跡（アポロニウスの円・中点の軌跡）：計算だけ。表示は view.js */
MA.math['m2-locus'] = (() => {
  const EPS = 1e-9, H = 3, XL = 10.6, YL = 6.4, R = 5, AY = 3;   // A(-H,0), B(H,0)／図の枠に見える範囲／Q の円の半径と A の y座標
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** AP:BP=k:1 の軌跡。c 内分点、d 外分点（k=1 では無い）、L：内分点から図の枠の端までの弧の長さ（円が全部見えるなら半周） */
  const ratio = k => {
    const c = H * (k - 1) / (k + 1); if (Math.abs(k - 1) < EPS) return { line: true, sgn: 0, c: 0, d: null, cx: null, r: null, L: YL, full: false };
    const d = H * (k + 1) / (k - 1), sgn = k > 1 ? 1 : -1, r = Math.abs(d - c) / 2, cx = (c + d) / 2, room = XL - sgn * c;
    const f = Math.min(Math.PI, r > YL ? Math.asin(YL / r) : Math.PI, 2 * r > room ? Math.acos(1 - room / r) : Math.PI);
    return { line: false, sgn, c, d, cx, r, L: r * f, full: f === Math.PI };
  };
  /** 内分点から弧の長さ l だけ進んだ点（l>0 が上側） */
  const at = (o, l) => { if (o.line) return [0, l]; const s = Math.sin(l / o.r / 2); return [o.c + o.sgn * 2 * o.r * s * s, o.r * Math.sin(l / o.r)]; };
  /** w=0→100 で軌跡（の見える部分）を1回たどる。w=50 が内分点 */
  const P = (o, w) => at(o, o.L * (1 - w / 50));
  const wOf = (o, x, y) => { const l = o.line ? y : o.r * Math.atan2(y, -o.sgn * (x - o.cx)); return 50 * (1 - clamp(l, -o.L, o.L) / o.L); };
  /** 定点 A(ax,AY) と円 x²+y²=R² 上の点 Q を結ぶ線分を j:(12-j) に内分する点 M */
  const div = (j, ax, deg) => { const s = j / 12, t = deg * Math.PI / 180, A = [ax, AY], Q = [R * Math.cos(t), R * Math.sin(t)], O = [ax * (1 - s), AY * (1 - s)];
    const e = Math.hypot(ax, AY) - R; return { s, A, Q, M: [ax + s * (Q[0] - ax), AY + s * (Q[1] - AY)], O, r: s * R, pos: Math.abs(e) < EPS ? 1 : e > 0 ? 0 : 2 }; };
  /** 角の二等分線を使う説明の部品。E：外角を作る延長上の点（k>1 は AP の先、k<1 は BP の先）、near：外角のもう1つの辺の端（B または A）、flat：P が直線 AB 上で角ができない */
  const corner = (o, Q, len = 2.6) => { const far = o.sgn < 0 ? [H, 0] : [-H, 0], near = [-far[0], 0], L = dist(far, Q) || 1; return { far, near, E: [Q[0] + (Q[0] - far[0]) / L * len, Q[1] + (Q[1] - far[1]) / L * len], flat: Math.abs(Q[1]) < .35 }; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  /** 比を最も簡単な整数の比に（k は 0.05 きざみ） */
  const pair = k => { const m = Math.round(k * 20), g = gcd(m, 20); return [m / g, 20 / g]; }, pair12 = j => { const g = gcd(j, 12); return [j / g, (12 - j) / g, 12 / g]; };
  return { H, XL, YL, R, AY, dist, corner, ratio, at, P, wOf, div, pair, pair12 };
})();
