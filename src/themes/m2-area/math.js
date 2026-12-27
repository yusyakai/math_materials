/* 定積分と面積：計算だけ。表示は view.js */
MA.math['m2-area'] = (() => {
  const EPS = 1e-9, ROOTS = [1, 3];
  const f = x => 3 * (x - 1) * (x - 3);
  const F = x => x ** 3 - 6 * x * x + 9 * x;                       // F'(x)=f(x), F(0)=0
  /** a から x までの定積分（符号つき） */
  const S = (a, x) => F(x) - F(a);
  /** x 軸で区切った部分ごとの面積と符号 */
  const parts = (a, x) => {
    const cut = [a, ...ROOTS.filter(r => r > a + EPS && r < x - EPS), x], out = [];
    for (let i = 0; i + 1 < cut.length; i++) if (cut[i + 1] - cut[i] > EPS) { const v = F(cut[i + 1]) - F(cut[i]); out.push({ from: cut[i], to: cut[i + 1], v, pos: v > 0 }); }
    return out;
  };
  const area = (a, x) => parts(a, x).reduce((t, p) => t + Math.abs(p.v), 0);
  const sign = x => { const v = f(x); return Math.abs(v) < EPS ? 0 : v > 0 ? 1 : -1; };
  /** 放物線 y=kx^2 と直線 y=mx+n。count は共有点の個数 */
  const line = (k, m, n) => {
    const D = m * m + 4 * k * n, par = x => k * x * x, lin = x => m * x + n;
    if (D < -EPS) return { D, count: 0, par, lin, width: 0, S: 0 };
    if (D < EPS) { const t = m / (2 * k); return { D: 0, count: 1, par, lin, al: t, be: t, width: 0, S: 0 }; }
    const w = Math.sqrt(D) / Math.abs(k), c = m / (2 * k);
    return { D, count: 2, par, lin, al: c - w / 2, be: c + w / 2, width: w, S: Math.abs(k) * w ** 3 / 6 };
  };
  return { f, F, S, parts, area, sign, line, ROOTS };
})();
