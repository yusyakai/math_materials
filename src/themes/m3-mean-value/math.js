/* 平均値の定理：計算だけ。A(a,f(a)) は固定、B(b,f(b)) を動かす */
MA.math['m3-mean-value'] = (() => {
  const EPS = 1e-9, STEP = .05;
  /** roots(m,b)：f'(x)=m を解いた式（範囲で絞る前）。corner：微分できない内部の点 */
  const T = {
    cubic: { a: -2, b0: -1, b1: 2.6, f: x => x ** 3 / 3 - x, df: x => x * x - 1, roots: m => { const r = Math.sqrt(m + 1); return [-r, r]; } },
    exp: { a: -1, b0: 0, b1: 2, f: Math.exp, df: Math.exp, roots: m => [Math.log(m)] },
    log: { a: 1, b0: 2, b1: 7, f: Math.log, df: x => 1 / x, roots: m => [1 / m] },
    sqrt: { a: 0, b0: 1, b1: 6, f: Math.sqrt, df: x => .5 / Math.sqrt(x), roots: (m, b) => [b / 4] },
    abs: { a: -2, b0: .5, b1: 3, corner: 0, f: Math.abs, df: x => Math.abs(x) < EPS ? null : Math.sign(x), roots: () => [] }
  };
  /** 直線ABと、開区間 a<c<b にある c */
  const solve = (k, b) => {
    const t = T[k], { a, f } = t, fa = f(a), fb = f(b), m = (fb - fa) / (b - a), line = x => fa + m * (x - a);
    const cs = t.roots(m, b).filter(c => c > a + 1e-7 && c < b - 1e-7), F = x => f(x) - line(x);
    const v = [0, ...cs.map(F), ...(t.corner === undefined ? [] : [F(t.corner)])];
    return { ...t, b, fa, fb, m, line, cs, F, Fmin: Math.min(...v), Fmax: Math.max(...v) };
  };
  /** スライダーの c がいちばん近い目盛りなら、その真の値を返す */
  const hit = (cs, c) => cs.find(r => Math.abs(r - c) <= STEP / 2 + EPS) ?? null;
  return { T, STEP, solve, hit };
})();
