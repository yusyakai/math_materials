/* 曲線の凹凸と変曲点：計算だけ。表示は view.js */
MA.math['m3-concavity'] = (() => {
  const EPS = 1e-9, exp = Math.exp;
  /** f, d1=f', d2=f''。lo,hi:接点の範囲 ext:極値をとるx infl:変曲点のx w:接線との差を塗る幅 asy:x軸が漸近線か */
  const F = {
    cubic: { f: x => x ** 3 - 3 * x * x + 2, d1: x => 3 * x * x - 6 * x, d2: x => 6 * x - 6, lo: -1, hi: 3, ext: [[0, 'max'], [2, 'min']], infl: [1], w: .8 },
    xexp: { f: x => x * exp(-x), d1: x => (1 - x) * exp(-x), d2: x => (x - 2) * exp(-x), lo: .5, hi: 5.5, ext: [[1, 'max']], infl: [2], w: 1.2, asy: true },
    gauss: { f: x => exp(-x * x / 2), d1: x => -x * exp(-x * x / 2), d2: x => (x * x - 1) * exp(-x * x / 2), lo: -3, hi: 3, ext: [[0, 'max']], infl: [-1, 1], w: .9, asy: true },
    quartic: { f: x => x ** 4, d1: x => 4 * x ** 3, d2: x => 12 * x * x, lo: -1.3, hi: 1.3, ext: [[0, 'min']], infl: [], w: .7 }
  };
  const sg = v => Math.abs(v) < EPS ? 0 : v > 0 ? 1 : -1;
  /** 接点 t での状態。left,right：すぐ左・すぐ右で曲線が接線の上(1)か下(-1)か */
  const at = (k, t) => {
    const F0 = F[k], y = F0.f(t), m = F0.d1(t), c = F0.d2(t), s1 = sg(m), s2 = sg(c), h = 1e-3;
    const left = s2 || sg(F0.d2(t - h)), right = s2 || sg(F0.d2(t + h));
    const ext = (F0.ext.find(e => Math.abs(e[0] - t) < EPS) || [])[1] || null;
    // 0:増加・下に凸 1:増加・上に凸 2:減少・下に凸 3:減少・上に凸 4:境目
    const pat = !s1 || !s2 ? 4 : s1 > 0 ? (s2 > 0 ? 0 : 1) : (s2 > 0 ? 2 : 3);
    return { t, y, m, c, s1, s2, left, right, infl: left !== right, ext, pat, tan: x => y + m * (x - t) };
  };
  /** 接点の両側 w の範囲を、曲線が接線の上か下かで区切る → [[a,b,符号],...] */
  const parts = (k, t) => {
    const { f, w } = F[k], r = at(k, t), d = x => f(x) - r.tan(x), out = [], n = 60;
    for (const [a, b] of [[t - w, t], [t, t + w]]) {
      let s0 = 0, from = a;
      for (let i = 0; i < n; i++) {
        const l = a + (b - a) * i / n, h = l + (b - a) / n, s = d((l + h) / 2) >= 0 ? 1 : -1;
        if (s0 && s !== s0) { out.push([from, l, s0]); from = l; } s0 = s;
      }
      out.push([from, b, s0]);
    }
    return out;
  };
  /** [x0,x1] を変曲点で区切り、下に凸(1)・上に凸(-1)を付ける。区間の中に f''=0 の点があってもよいよう、左端のすぐ右で決める */
  const pieces = (k, x0, x1) => { const c = [x0, ...F[k].infl, x1]; return c.slice(1).map((b, i) => [c[i], b, at(k, c[i]).right]); };
  return { F, at, parts, pieces };
})();
