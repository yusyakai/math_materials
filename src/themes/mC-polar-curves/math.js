/* 極方程式の曲線：計算だけ。角は度。kind: 'rose' r=4sin nθ / 'circle' r=4cosθ / 'card' r=2(1+cosθ) */
MA.math['mC-polar-curves'] = (() => {
  const A = 4, EPS = 1e-9, RAD = Math.PI / 180;
  /** r の値。丸め誤差で 0 にならない分は 0 にそろえる */
  const rOf = (kind, n, deg) => {
    const t = deg * RAD, r = kind === 'rose' ? A * Math.sin(n * t) : kind === 'circle' ? A * Math.cos(t) : A / 2 * (1 + Math.cos(t));
    return Math.abs(r) < EPS ? 0 : r;
  };
  /** 偏角 deg の点。dir: r>0 で表したときの偏角（0以上360未満、極では null） */
  const point = (kind, n, deg) => {
    const r = rOf(kind, n, deg), sg = Math.sign(r);
    return { r, sg, P: [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)], dir: sg === 0 ? null : (deg + (sg < 0 ? 180 : 0)) % 360 };
  };
  /** 0°〜to° を、r の符号が一定の区間に分ける */
  const arcs = (kind, n, to) => {
    const z = kind === 'rose' ? Array.from({ length: 2 * n + 1 }, (_, k) => 180 * k / n) : kind === 'circle' ? [0, 90, 270, 360] : [0, 180, 360], out = [];
    for (let i = 0; i + 1 < z.length; i++) { const from = z[i], end = Math.min(z[i + 1], to); if (end - from > 1e-9) out.push({ from, to: end, sg: Math.sign(rOf(kind, n, (from + z[i + 1]) / 2)) }); }
    return out;
  };
  /** 正葉曲線：θ までに葉をなぞった回数と、できた葉の枚数 */
  const petals = (n, deg) => { const times = Math.floor(n * deg / 180 + EPS); return { times, count: n % 2 ? Math.min(times, n) : times, total: n % 2 ? n : 2 * n }; };
  return { A, rOf, point, arcs, petals };
})();
