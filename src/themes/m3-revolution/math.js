/* 回転体の体積：断面積 S、体積 V と、見取り図の「手前・奥」の計算。表示は view.js */
MA.math['m3-revolution'] = (() => {
  const PI = Math.PI, z = () => 0;
  /** f 外側の曲線、g 内側の曲線、df,dg 傾き、[0,b] 範囲、s=S/π、v=V/π（0からxまで） */
  const F = {
    root: { b: 4, f: x => Math.sqrt(x), df: x => .5 / Math.sqrt(Math.max(x, 1e-9)), g: z, dg: z, s: x => x, v: x => x * x / 2, top: 2 },
    sq: { b: 1, f: x => x * x, df: x => 2 * x, g: z, dg: z, s: x => x ** 4, v: x => x ** 5 / 5, top: 1 },
    sin: { b: PI, f: x => Math.max(0, Math.sin(x)), df: x => Math.cos(x), g: z, dg: z, s: x => Math.sin(x) ** 2, v: x => x / 2 - Math.sin(2 * x) / 4, top: 1 },
    two: { b: 1, f: x => x, df: () => 1, g: x => x * x, dg: x => 2 * x, s: x => x * x - x ** 4, v: x => x ** 3 / 3 - x ** 5 / 5, top: 1, ring: true }
  };
  const AZ = -56 * PI / 180, EL = 20 * PI / 180, cam = MA.cam(AZ, EL);
  /** x の位置で半径 r、回した角 p（真上から奥へまわる）の点 */
  const pos = (x, r, p) => [x, r * Math.sin(p), r * Math.cos(p)];
  const at = (x, r, p) => cam(pos(x, r, p));
  const cy = Math.sin(AZ) * Math.cos(EL), cz = Math.sin(EL), cx = Math.cos(AZ) * Math.cos(EL), A = Math.hypot(cy, cz), P0 = Math.atan2(cy, cz) + 2 * PI;
  /** 傾き d の所で、外側の面が見る人のほうを向く角の範囲は P0±half(d) */
  const half = d => Math.acos(MA.clamp(d * cx / A, -1, 1));
  /** 手前(front)または奥の面の角の範囲。回した角 th まで。[番号, 始め, 終わり] の列 */
  const spans = (d, th, front) => {
    const h = half(d), lo = front ? P0 - h : P0 + h, hi = front ? P0 + h : P0 - h + 2 * PI;
    if (th >= 2 * PI - 1e-9) return hi - lo > 1e-9 ? [[0, lo, hi]] : [];
    return [-1, 0, 1].map(k => [k, Math.max(lo, 2 * PI * k), Math.min(hi, 2 * PI * k + th)]).filter(q => q[2] - q[1] > 1e-9);
  };
  /** 輪郭（手前と奥の境）の角。ない所は空 */
  const rim = (d, th) => { const c = d * cx / A; if (Math.abs(c) >= 1) return []; const h = half(d); return [P0 - h, P0 + h].map((p, i) => [i, p]).filter(q => ((q[1] % (2 * PI)) + 2 * PI) % (2 * PI) <= th + 1e-9); };
  /** 線分の長さをそのまま半径にした円の面積（穴を無視した、よくある誤り） */
  const solid = (k, x) => PI * (F[k].f(x) - F[k].g(x)) ** 2;
  /** 範囲を n 等分した円板の列。半径は右端の x での値（R 外側、r 内側） */
  const disks = (k, n) => { const { f, g, b } = F[k]; return Array.from({ length: n }, (_, i) => { const x0 = b * i / n, x1 = b * (i + 1) / n; return { x0, x1, R: f(x1), r: g(x1) }; }); };
  /** x のある円板の番号（1〜n） */
  const index = (k, n, x) => MA.clamp(Math.ceil(x / F[k].b * n - 1e-9), 1, n);
  return { F, solid, disks, index, S: (k, x) => PI * F[k].s(x), V: (k, x) => PI * F[k].v(x), at, pos, half, spans, rim, eye: [cx, cy, cz] };
})();
