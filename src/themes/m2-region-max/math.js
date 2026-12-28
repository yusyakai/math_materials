/* 領域と最大・最小：計算だけ。表示は view.js */
MA.math['m2-region-max'] = (() => {
  const EPS = 1e-9, R = 5;
  /** 多角形の領域 x≧0, y≧0, x+2y≦10, 3x+2y≦18 の頂点（反時計回り O, A, B, C） */
  const V = [[0, 0], [6, 0], [4, 3], [0, 5]], N = ['O', 'A', 'B', 'C'];
  const val = (a, p) => a * p[0] + p[1];
  /** ax+y の最大・最小。i は最大・最小をとる頂点の番号（2つなら、その辺の上すべて） */
  const solve = (mode, a) => {
    if (mode === 'circ') { const h = Math.hypot(a, 1), p = [R * a / h, R / h]; return { max: { v: R * h, p: [p] }, min: { v: -R * h, p: [[-p[0], -p[1]]] } }; }
    const w = V.map(p => val(a, p)), pick = v => { const i = [0, 1, 2, 3].filter(j => Math.abs(w[j] - v) < EPS); return { v, i, p: i.map(j => V[j]) }; };
    return { max: pick(Math.max(...w)), min: pick(Math.min(...w)) };
  };
  /** 最大の場合分けの番号 0〜4（境目は直線が辺 BC・AB と平行になる a=1/2, 3/2） */
  const zone = a => Math.abs(a - .5) < EPS ? 1 : Math.abs(a - 1.5) < EPS ? 3 : a < .5 ? 0 : a < 1.5 ? 2 : 4;
  /** 直線 ax+y=k と領域の共有部分の両端。なければ null */
  const chord = (mode, a, k) => {
    if (mode === 'circ') {
      const n = a * a + 1, f = [k * a / n, k / n], q = R * R - k * k / n; if (q < -EPS) return null;
      const h = Math.sqrt(Math.max(q, 0) / n); return [[f[0] - h, f[1] + a * h], [f[0] + h, f[1] - a * h]];
    }
    const out = []; V.forEach((p, i) => { const q = V[(i + 1) % 4], u = val(a, p) - k, v = val(a, q) - k;
      if (Math.abs(u) < EPS) out.push(p); if (Math.abs(u) >= EPS && Math.abs(v) >= EPS && u * v < 0) { const t = u / (u - v); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
    return out.length ? [out[0], out[out.length - 1]] : null;
  };
  const dist = (a, k) => Math.abs(k) / Math.hypot(a, 1);
  const foot = (a, k) => [k * a / (a * a + 1), k / (a * a + 1)];
  /** 段階で動かす直線の k。up: 最大へ上げる / over: 最大をこえる / down: 最小へ下げる。始まりは今の k（領域の外なら反対の端から） */
  const start = (mode, a, k, to) => { const r = solve(mode, a), [m, M] = [r.min.v, r.max.v], s = Math.min(M, Math.max(m, k)); return to === 'min' ? (s < m + EPS ? M : s) : s > M - EPS ? m : s; };
  const run = (mode, a, k, kind, u) => { const r = solve(mode, a); if (kind === 'over') return r.max.v + 1.1 * Math.hypot(a, 1) * u; const e = kind === 'up' ? r.max.v : r.min.v, b = start(mode, a, k, kind === 'up' ? 'max' : 'min'); return b + (e - b) * u; };
  /** 辺 BC と辺 AB の傾き */
  const slope = (p, q) => (q[1] - p[1]) / (q[0] - p[0]), EDGE = { BC: slope(V[2], V[3]), AB: slope(V[1], V[2]) };
  return { run, EDGE, R, V, N, val, solve, zone, chord, dist, foot };
})();
