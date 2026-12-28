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
  /** 段階の数の最後（問題の式にもどる段階） */
  const last = goal => GOALS[goal].side ? 6 : 4;
  const W = 1.6, ease = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  /** 説明用の例の放物線 y=(x-p)^2+q の [k からの軸のずれ（目標の側が正）, 頂点の高さ]。
      side≠0：1 目標 / 2 D だけ欠ける / 3 軸だけ欠ける / 4 f(k) だけ欠ける / 5 目標。side=0：1,2 k をはさむ / 3 軸が反対側 */
  const SHAPE = { two: [null, [2.3, -W * W], [2.3, .8], [-2.3, -W * W], [.8, -W * W], [2.3, -W * W]], one: [null, [.8, -W * W], [.8, -W * W], [-.8, -W * W]] };
  /** 段階 st（1〜。小数は途中）での例。欠けた形へは、いつも目標の形から動かす */
  const demo = (goal, st) => {
    const { k, side } = GOALS[goal], T = SHAPE[side ? 'two' : 'one'], n = Math.min(T.length - 1, Math.max(1, Math.ceil(st - EPS))), u = st - n + 1, mix = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w), sg = side || 1;
    const go = n === 1 ? T[1] : side ? (u < .4 ? mix(T[n - 1], T[1], ease(u / .4)) : mix(T[1], T[n], ease((u - .4) / .6))) : mix(T[n - 1], T[n], ease(u));
    const m = k + sg * go[0], top = go[1], h = top < -EPS ? Math.sqrt(-top) : 0, f = x => (x - m) ** 2 + top, x = top < -EPS ? [m - h, m + h] : Math.abs(top) <= EPS ? [m] : [], fk = f(k);
    return { k, side, m, top, x, f, fk, okD: top < -EPS, okA: side ? side * (m - k) > EPS : null, okF: side ? fk > EPS : fk < -EPS };
  };
  return { GOALS, roots, solve, ranges, last, demo };
})();
