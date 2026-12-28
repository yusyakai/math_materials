/* 円周角・内接四角形・接弦定理：計算だけ。表示は view.js。角はすべて度 */
MA.math['mA-inscribed-angle'] = (() => {
  const R = 3, RAD = Math.PI / 180, at = d => [R * Math.cos(d * RAD), R * Math.sin(d * RAD)];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], unit = v => { const L = Math.hypot(v[0], v[1]); return [v[0] / L, v[1] / L]; }, neg = v => [-v[0], -v[1]];
  /** 2つの向き u,v のつくる角（0〜180度）。外積と内積から */
  const between = (u, v) => Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) / RAD;
  /** 弧AB（下側）の中心角 c。A,B は左右対称に置く */
  const base = c => ({ c, R, half: c / 2, tA: -90 - c / 2, tB: -90 + c / 2, A: at(-90 - c / 2), B: at(-90 + c / 2), Q: at(90) });
  /** Pの場所：'A','B' は一致、'up' は弧ABと反対側の弧、'arc' は弧ABの上。p は A から時計回りに測る（-180〜180） */
  const where = (c, p) => p === 0 ? 'A' : (p + c) % 360 === 0 ? 'B' : (p < 0 ? p > -c : p > 360 - c) ? 'arc' : 'up';
  /** 円周上の P。apb は定理から求めた値（A,B に一致するときは決まらないので null） */
  const on = (c, p) => {
    const b = base(c), w = where(c, p), tP = b.tA - p, P = w === 'A' ? b.A : w === 'B' ? b.B : at(tP), rad = P.map(v => v / R);
    const ccw = [-rad[1], rad[0]], cw = neg(ccw);
    // u,v：大きさがいつも c/2 になる角の2辺の向き。A,B を通り越すときも、つながって動く
    let u, v; const fromB = (((p + c) % 360) + 360) % 360, nearB = Math.min(fromB, 360 - fromB) < Math.abs(p);
    if (w === 'A') { u = ccw; v = unit(sub(b.B, P)); } else if (w === 'B') { u = unit(sub(b.A, P)); v = cw; }
    else { u = unit(sub(b.A, P)); v = unit(sub(b.B, P)); if (w === 'arc') { if (nearB) v = neg(v); else u = neg(u); } }
    return { ...b, w, p, tP, P, u, v, nearB, apb: w === 'up' ? c / 2 : w === 'arc' ? 180 - c / 2 : null };
  };
  /** 円の内と外：ABの中点Mから向き f に伸ばした半直線の上。Q は円周との交点、MP=k・MQ */
  const off = (c, f, k) => {
    const b = base(c), my = b.A[1], d = [Math.cos(f * RAD), Math.sin(f * RAD)], q = my * d[1], L = -q + Math.sqrt(q * q - my * my + R * R);
    const M = [0, my], Q = [d[0] * L, my + d[1] * L], P = [d[0] * L * k, my + d[1] * L * k], w = Math.abs(k - 1) < 1e-9 ? 'on' : k < 1 ? 'in' : 'out';
    const ang = X => between(sub(b.A, X), sub(b.B, X));
    return { ...b, M, Q, P, L, w, k, apb: w === 'on' ? c / 2 : ang(P), da: w === 'on' ? 0 : between(sub(P, b.A), sub(Q, b.A)), db: w === 'on' ? 0 : between(sub(P, b.B), sub(Q, b.B)) };
  };
  const rot = (v, t) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)], mid2 = (V, p, q) => { const a = unit(sub(p, V)), b = unit(sub(q, V)); return Math.atan2(a[1] + b[1], a[0] + b[0]); };
  /** △UTV の T での外角（UT の延長と TV の角）は U の角＋V の角。2つの角を、形を変えずに T へ運ぶ途中（t:0〜1）。
      U の角は UT にそって平行移動、V の角は VT の中点のまわりに180度回す。返り値は 頂点・中心線の向き(rad)・大きさ(度) */
  const piece = (U, T, V, which, t) => { if (which === 'U') return { at: U.map((x, i) => x + (T[i] - x) * t), mid: mid2(U, T, V), a: between(sub(T, U), sub(V, U)) };
    const c = [(V[0] + T[0]) / 2, (V[1] + T[1]) / 2], q = rot(sub(V, c), Math.PI * t); return { at: [c[0] + q[0], c[1] + q[1]], mid: mid2(V, T, U) + Math.PI * t, a: between(sub(T, V), sub(U, V)) }; };
  /** P が弧ABの上にないとき：直径PD で分けた2つの二等辺三角形。X が大きい方（同じなら A）。al,be は底角、sum: D が弧ABの上（足し算）、そうでなければ引き算 */
  const split = r => { const D = neg(r.P), O = [0, 0], a = between(sub(O, r.P), sub(r.A, r.P)), b = between(sub(O, r.P), sub(r.B, r.P)), z = v => v < 1e-6 ? 0 : v, big = b > a + 1e-9; return { D, X: big ? r.B : r.A, Y: big ? r.A : r.B, nX: big ? 'B' : 'A', nY: big ? 'A' : 'B', al: z(big ? b : a), be: z(big ? a : b), sum: Math.abs(a + b - r.half) < 1e-6 }; };
  /** 円の内と外：P の側にある方と反対の端 E から直線EP を引き、円との交点を R とする（Q を円周にそって R まで動かす）。F はもう一方の端 */
  const cut = (r, f) => { const E = f <= 90 ? r.A : r.B, F = f <= 90 ? r.B : r.A, d = unit(sub(r.P, E)), k = -2 * (E[0] * d[0] + E[1] * d[1]); return { E, F, R: [E[0] + k * d[0], E[1] + k * d[1]], nE: f <= 90 ? 'A' : 'B', nF: f <= 90 ? 'B' : 'A' }; };
  return { R, at, base, where, on, off, between, sub, piece, split, cut };
})();
