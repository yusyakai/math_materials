/* 平均変化率と微分係数：計算だけ。表示は view.js */
MA.math['m2-tangent'] = (() => {
  /** 係数は高次から */
  const F = { sq: [1, 0, 0], cap: [-1, 0, 4], cub: [1, 0, -3, 0], half: [.5, 0, 0, 0] };
  const val = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
  const diff = cs => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i));
  const f = (k, x) => val(F[k], x), df = (k, x) => val(diff(F[k]), x);
  /** 平均変化率。h=0 では決まらないので null */
  const rate = (k, a, h) => Math.abs(h) < 1e-9 ? null : (f(k, a + h) - f(k, a)) / h;
  /** 接線 y=mx+b */
  const tangent = (k, a) => { const m = df(k, a); return { m, b: f(k, a) - m * a }; };
  /** 虫めがねの枠：A と B が必ず入り、縦横の縮め方は元の図（W×H）と同じ。h=0 では h=0.01 と同じ倍率。B の外側を広くとって、文字を置く場所にする */
  const lens = (k, a, h, W, H) => {
    const e = Math.abs(h) < 1e-9 ? .01 : h, D = f(k, a + e) - f(k, a), r = Math.max(Math.abs(e) / (.56 * W), Math.abs(D) / (.6 * H)), sx = (e < 0 ? -1 : 1) * .07 * r * W;
    const c = Math.abs(h) < 1e-9 ? [a, f(k, a)] : [a + h / 2 + sx, f(k, a) + D / 2];
    return { x: [c[0] - r * W / 2, c[0] + r * W / 2], y: [c[1] - r * H / 2, c[1] + r * H / 2], zoom: 1 / r };
  };
  /** 段階3 で h を 0 へ近づける途中の値。q=0 で h、q=1 で同じ符号の 0.01（0 にはしない）。h=0 なら 1 から始める */
  const shrink = (h, q) => { const z = Math.abs(h) < 1e-9 ? 1 : h; return z * (.01 / Math.abs(z)) ** q; };
  return { F, f, df, diff, rate, tangent, lens, shrink };
})();
