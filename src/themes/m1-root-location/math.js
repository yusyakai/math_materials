/* 二次方程式 x^2-2mx+m+2=0 の解の配置：計算だけ。表示は view.js */
MA.math['m1-root-location'] = (() => {
  const EPS = 1e-9, INF = Infinity;
  /** 目的の配置。k: 比べる数、side: 1 どちらもkより大 / -1 どちらもkより小 / 0 kをはさむ */
  const GOALS = { pos: { k: 0, side: 1 }, split: { k: 0, side: 0 }, neg: { k: 0, side: -1 }, gt1: { k: 1, side: 1 }, split1: { k: 1, side: 0 } };
  /** x^2-2px+c の解の公式。D4 は判別式の4分の1 */
  const roots = (p, c) => { const D4 = p * p - c; return D4 < -EPS ? [] : D4 <= EPS ? [p] : [p - Math.sqrt(D4), p + Math.sqrt(D4)]; };
  const cut = (a, b) => a.flatMap(([l, h]) => b.map(([l2, h2]) => [Math.max(l, l2), Math.min(h, h2)])).filter(([l, h]) => h > l + EPS);
  const solve = (goal, m) => {
    const { k, side } = GOALS[goal], c = m + 2, D4 = m * m - c, fk = k * k - 2 * m * k + c;
    const okD = D4 > EPS, okA = side === 0 ? null : side * (m - k) > EPS, okF = side === 0 ? fk < -EPS : fk > EPS;
    // 場合：0 kをはさむ / 1 kが解の1つ / 2 実数解なし・重解 / 3 どちらもkより大 / 4 どちらもkより小
    const kind = fk < -EPS ? 0 : Math.abs(fk) <= EPS ? 1 : !okD ? 2 : m > k ? 3 : 4;
    return { k, side, m, c, D4, fk, okD, okA, okF, ok: side === 0 ? okF : okD && okA && okF, kind, x: roots(m, c), f: x => x * x - 2 * m * x + c, top: c - m * m };
  };
  /** 条件ごとの m の範囲（どれも端を含まない）と共通部分 */
  const ranges = goal => {
    const { k, side } = GOALS[goal], b = (k * k + 2) / (2 * k - 1), sg = side === 0 ? -1 : 1;     // f(k)=0 となる m は b
    const F = [(1 - 2 * k) * sg > 0 ? [b, INF] : [-INF, b]];
    if (side === 0) return { F, all: F };
    const D = [[-INF, -1], [2, INF]], A = [side > 0 ? [k, INF] : [-INF, k]];
    return { D, A, F, all: cut(cut(D, A), F) };
  };
  return { GOALS, roots, solve, ranges };
})();
