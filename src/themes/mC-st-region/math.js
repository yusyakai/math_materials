/* 点の存在範囲 OP=sOA+tOB：計算だけ。表示は view.js */
MA.math['mC-st-region'] = (() => {
  const EPS = 1e-9;
  /** 条件：rows は [sの係数, tの係数, 種類, 右辺（between は [下,上]）]。st は範囲の頂点を (s,t) で表したもの */
  const cond = (id, k = 1) => ({
    line: { kind: 'line', rows: [[1, 1, 'eq', 1]], st: [[1, 0], [0, 1]] },
    seg: { kind: 'seg', rows: [[1, 1, 'eq', 1], [1, 0, 'ge', 0], [0, 1, 'ge', 0]], st: [[1, 0], [0, 1]] },
    // s+t=k は AB に平行な直線。k=0 でも向きが決まるよう、直線は (k,0) と (k-1,1) で表す
    k: { kind: 'line', rows: [[1, 1, 'eq', k]], st: [[k, 0], [k - 1, 1]] },
    // 線分 s+t=k, s≧0, t≧0（k=0 のときは点 O だけ）
    ks: { kind: 'seg', rows: [[1, 1, 'eq', k], [1, 0, 'ge', 0], [0, 1, 'ge', 0]], st: [[k, 0], [0, k]] },
    tri: { kind: 'poly', rows: [[1, 1, 'le', 1], [1, 0, 'ge', 0], [0, 1, 'ge', 0]], st: [[0, 0], [1, 0], [0, 1]] },
    par: { kind: 'poly', rows: [[1, 0, 'in', [0, 1]], [0, 1, 'in', [0, 1]]], st: [[0, 0], [1, 0], [1, 1], [0, 1]] },
    half: { kind: 'poly', rows: [[2, 1, 'le', 1], [1, 0, 'ge', 0], [0, 1, 'ge', 0]], st: [[0, 0], [.5, 0], [0, 1]] }
  })[id];
  const at = (A, B, s, t) => [s * A[0] + t * B[0], s * A[1] + t * B[1]];
  const det = (A, B) => A[0] * B[1] - A[1] * B[0];
  /** 点 → (s,t)。OA と OB が平行でないときだけ決まる */
  const coord = (A, B, x, y) => { const d = det(A, B); return Math.abs(d) < EPS ? null : [(x * B[1] - y * B[0]) / d, (A[0] * y - A[1] * x) / d]; };
  const value = (r, s, t) => r[0] * s + r[1] * t;
  const holds = (r, s, t) => { const v = value(r, s, t), c = r[3]; return r[2] === 'eq' ? Math.abs(v - c) < EPS : r[2] === 'le' ? v <= c + EPS : r[2] === 'ge' ? v >= c - EPS : v >= c[0] - EPS && v <= c[1] + EPS; };
  const inside = (c, s, t) => c.rows.every(r => holds(r, s, t));
  /** t を固定したとき、条件を満たす s の範囲 [下, 上]。1つもなければ null（多角形の条件だけで使う） */
  const slice = (c, t) => {
    let lo = -Infinity, hi = Infinity; const cut = (a, v, le) => { if (Math.abs(a) < EPS) { if (le ? v < -EPS : v > EPS) hi = -Infinity; } else if ((a > 0) === le) hi = Math.min(hi, v / a); else lo = Math.max(lo, v / a); };
    for (const [a, b, k, r] of c.rows) { if (k === 'le' || k === 'in') cut(a, (k === 'in' ? r[1] : r) - b * t, true); if (k === 'ge' || k === 'in') cut(a, (k === 'in' ? r[0] : r) - b * t, false); }
    return hi < lo - EPS ? null : [lo, Math.max(lo, hi)];
  };
  /** 値を u に決めたときの線分の両端 (s,t)。tri: s+t=u、half: 2s+t=u、par: t=u */
  const slab = (id, u) => id === 'par' ? [[0, u], [1, u]] : [[id === 'half' ? u / 2 : u, 0], [0, u]];
  /** 線分が 0 から u まで動いたときに通った図形の頂点 (s,t) */
  const swept = (id, u) => id === 'par' ? [[0, 0], [1, 0], [1, u], [0, u]] : [[0, 0], ...slab(id, u)];
  return { slice, cond, at, det, coord, value, holds, inside, slab, swept };
})();
