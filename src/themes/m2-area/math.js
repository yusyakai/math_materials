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
  /** 放物線 y=ax^2 上の x=α と x=α+w の2点を通る直線 y=mx+n。h(x) は間の縦の長さ、S は面積 */
  const cap = (a, al, w) => { const be = al + w, m = a * (al + be), n = -a * al * be; return { al, be, w, m, n, par: x => a * x * x, lin: x => m * x + n, h: x => Math.abs(a) * (x - al) * (be - x), S: Math.abs(a) * w ** 3 / 6 }; };
  return { f, F, S, parts, area, sign, cap, ROOTS };
})();
