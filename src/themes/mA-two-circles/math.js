/* 2円の位置関係と共通接線：計算だけ。O1=(0,0) 半径 r1、O2=(d,0) 半径 r2 */
MA.math['mA-two-circles'] = (() => {
  const EPS = 1e-9;
  /** 位置関係 k: 4 外部 / 3 外接 / 2 交わる / 1 内接 / 0 一方が内部 / -1 一致 */
  const relation = (r1, r2, d) => {
    const sum = r1 + r2, dif = Math.abs(r1 - r2);
    if (d < EPS && dif < EPS) return -1;
    return d > sum + EPS ? 4 : d > sum - EPS ? 3 : d > dif + EPS ? 2 : d > dif - EPS ? 1 : 0;
  };
  /** 接線1本。n: O1 から接点 T1 へ向かう単位ベクトル、u: 接線の向き、t2: O2 から見た接点の向き(+1 同じ側, -1 反対側) */
  const make = (kind, r1, r2, d, c, sg, one) => {
    const s = one ? 0 : Math.sqrt(Math.max(0, 1 - c * c)) * sg, n = [c, s], t2 = kind === 'ext' ? 1 : -1;
    const T1 = [r1 * n[0], r1 * n[1]], T2 = [d + t2 * r2 * n[0], t2 * r2 * n[1]];
    return { kind, n, u: [-n[1], n[0]], T1, T2: one ? T1 : T2, one: !!one };
  };
  /** 共通接線の列。一致するときは無数にあるので空の列 */
  const tangents = (r1, r2, d) => {
    const k = relation(r1, r2, d), out = []; if (k < 1) return out;
    const e = (r1 - r2) / d, i = (r1 + r2) / d;
    if (k === 1) out.push(make('ext', r1, r2, d, Math.sign(e), 1, true)); else out.push(make('ext', r1, r2, d, e, 1), make('ext', r1, r2, d, e, -1));
    if (k === 3) out.push(make('int', r1, r2, d, 1, 1, true)); if (k === 4) out.push(make('int', r1, r2, d, i, 1), make('int', r1, r2, d, i, -1));
    return out;
  };
  /** 接線の長さの2乗（ないときは null） */
  const ext2 = (r1, r2, d) => relation(r1, r2, d) >= 1 ? d * d - (r1 - r2) ** 2 : null;
  const int2 = (r1, r2, d) => relation(r1, r2, d) >= 3 ? d * d - (r1 + r2) ** 2 : null;
  /** 長さを説明する直角三角形の、直角の頂点 H。p: 斜辺のもう一方の端, o: 直角をはさむ辺（半径の差・和）の端の中心 */
  const foot = (kind, r1, r2, d) => {
    const t = tangents(r1, r2, d).find(x => x.kind === kind && !x.one); if (!t) return null; const n = t.n, a = kind === 'int' ? r1 + r2 : r1 - r2;
    return a >= 0 ? { t, H: [a * n[0], a * n[1]], o: [0, 0], p: [d, 0] } : { t, H: [d - a * n[0], -a * n[1]], o: [d, 0], p: [0, 0] };
  };
  /** 接点を結ぶ線分を、向きと長さを変えずに、短い方の半径にそって中心までずらす途中（u:0〜1）。u=1 で H と中心 p を結ぶ線分になる */
  const slide = (f, u) => { const [a, b] = f.o[0] === 0 ? [f.t.T1, f.t.T2] : [f.t.T2, f.t.T1], v = [f.p[0] - b[0], f.p[1] - b[1]]; return { a, b, A: [a[0] + v[0] * u, a[1] + v[1] * u], B: [b[0] + v[0] * u, b[1] + v[1] * u] }; };
  /** 2円の交点（接するときは1つ） */
  const meet = (r1, r2, d) => {
    const k = relation(r1, r2, d); if (k < 1 || k > 3) return [];
    const x = (d * d + r1 * r1 - r2 * r2) / (2 * d), y = Math.sqrt(Math.max(0, r1 * r1 - x * x)); return k === 2 ? [[x, y], [x, -y]] : [[x, 0]];
  };
  return { relation, tangents, ext2, int2, foot, slide, meet };
})();
