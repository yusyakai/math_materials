/* 3次関数のグラフと実数解の個数：計算だけ。表示は view.js */
MA.math['m2-cubic-roots'] = (() => {
  const EPS = 1e-9;
  /* どの曲線も y = s{(x-h)^3 - 3P(x-h)} + k（(h,k) は対称の中心）と書ける */
  const F = {
    A: { s: 1, h: 0, P: 1, k: 0, cs: [1, 0, -3, 0], lo: -4, hi: 4 },
    B: { s: 1, h: 2, P: 1, k: 2, cs: [1, -6, 9, 0], lo: -2, hi: 6 },
    C: { s: -1, h: 1, P: 1, k: 2, cs: [-1, 3, 0, 0], lo: -2, hi: 6 }
  };
  const byP = p => ({ s: 1, h: 0, P: p, k: 0, cs: [1, 0, -3 * p, 0] });
  const val = (q, x) => { const t = x - q.h; return q.s * (t ** 3 - 3 * q.P * t) + q.k; };
  const der = (q, x) => 3 * q.s * ((x - q.h) ** 2 - q.P);
  /** 極値をとる x と値。なければ null */
  const ext = q => {
    if (q.P <= EPS) return null; const r = Math.sqrt(q.P), H = 2 * q.P * r;
    return { max: { x: q.h - q.s * r, y: q.k + H }, min: { x: q.h + q.s * r, y: q.k - H } };
  };
  /** f(x)=a の異なる実数解（小さい順）。m は重複度 */
  const roots = (q, a) => {
    const d = q.s * (a - q.k), P = q.P, L = P > 0 ? 2 * P * Math.sqrt(P) : 0; let r;
    if (Math.abs(P) < EPS) r = [{ t: Math.cbrt(d), m: Math.abs(d) < EPS ? 3 : 1 }];
    else if (P > 0 && Math.abs(Math.abs(d) - L) < EPS) { const g = Math.sign(d) * Math.sqrt(P); r = [{ t: 2 * g, m: 1 }, { t: -g, m: 2 }]; }
    else if (P > 0 && Math.abs(d) < L) { const w = Math.acos(d / L) / 3; r = [0, 1, 2].map(i => ({ t: 2 * Math.sqrt(P) * Math.cos(w - 2 * Math.PI * i / 3), m: 1 })); }
    else { const e = Math.sqrt(d * d / 4 - P ** 3), u = Math.cbrt(d / 2 + (d < 0 ? -e : e)); r = [{ t: u + P / u, m: 1 }]; }
    return r.map(o => ({ x: Math.abs(o.t + q.h) < EPS ? 0 : o.t + q.h, m: o.m })).sort((x, y) => x.x - y.x);
  };
  const count = rs => ({ n: rs.length, pos: rs.filter(r => r.x > 0).length, neg: rs.filter(r => r.x < 0).length, zero: rs.filter(r => r.x === 0).length });
  /** 接線の見本をかく x：f'(x) の符号で区切った区間ごとに1つ */
  const spots = q => { const e = ext(q); if (!e) return [q.h - 1, q.h + 1]; const r = Math.sqrt(q.P); return [q.h - 1.45 * r, q.h, q.h + 1.45 * r]; };
  return { spots, F, byP, val, der, ext, roots, count };
})();
