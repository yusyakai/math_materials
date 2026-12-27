/* 方べきの定理：計算だけ。円Oは原点中心・半径3、点Pは (d,0)。
   直線は P + t(-cosθ, sinθ)。t は P から測った符号つきの長さで、t^2 - 2d cosθ t + d^2 - 9 = 0 の2解が A,B */
MA.math['mA-power-point'] = (() => {
  const R = 3, EPS = 1e-9, RAD = Math.PI / 180, PHI = -25; // PHI: 2本目の直線の向き（d≦5 でいつも円と2点で交わる）
  /** Pが外にあるときの接線の向き（度）。外でなければ null */
  const tanDeg = d => d > R + EPS ? Math.asin(R / d) / RAD : null;
  /** kind: 2 交わる / 1 接する / 0 共有点なし。目盛り1°の中に接線の向きがあれば、ちょうど接する向きにそろえる */
  const line = (d, deg) => {
    const w = tanDeg(d); let snap = false;
    if (w !== null && Math.abs(Math.abs(deg) - w) <= .5) { deg = Math.sign(deg) * w; snap = true; }
    const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), u = [-c, s], at = t => [d + t * u[0], t * u[1]];
    let D = R * R - d * d * s * s; if (snap || Math.abs(D) < 1e-9) D = 0;
    const foot = at(d * c), dist = Math.abs(d * s), kind = D < 0 ? 0 : D === 0 ? 1 : 2, L = { d, deg, u, at, foot, dist, kind };
    if (!kind) return L;
    const q = Math.sqrt(D), z = v => Math.abs(v) < EPS ? 0 : v, tA = z(d * c - q), tB = z(d * c + q);
    return { ...L, tA, tB, A: at(tA), B: at(tB), PA: Math.abs(tA), PB: Math.abs(tB), prod: Math.abs(tA) * Math.abs(tB) };
  };
  /** 0 内部 / 1 円周上 / 2 外部 */
  const pos = d => Math.abs(d - R) < EPS ? 1 : d < R ? 0 : 2;
  const power = d => Math.abs(d * d - R * R);
  /** 2本の直線と相似な三角形。ok:false は三角形ができない場合 */
  const pair = (d, deg) => { const a = line(d, deg), b = line(d, PHI), why = pos(d) === 1 ? 'on' : !a.kind ? 'none' : Math.abs(a.deg - PHI) < EPS ? 'same' : ''; return { a, b, C: b.A, D: b.B, why, ok: !why }; };
  return { R, PHI, tanDeg, line, pos, power, pair };
})();
