/* 立方体の切り口：計算だけ。座標は頂点Aを原点、AB・AD・AE の向きを a・b・c 軸とする */
MA.math['mA-cube-section'] = (() => {
  const S = 6, EPS = 1e-9;
  const sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0), len = p => Math.sqrt(dot(p, p));
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const vert = (s = S) => ({ A: [0, 0, 0], B: [s, 0, 0], C: [s, s, 0], D: [0, s, 0], E: [0, 0, s], F: [s, 0, s], G: [s, s, s], H: [0, s, s] });
  const EDGES = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'].map(e => [...e]);
  /** 3点を通る平面 n・x=d（n は長さ1）。3点が一直線に並ぶときは null */
  const plane = (P, Q, R) => { const n = cross(sub(Q, P), sub(R, P)), l = len(n); return l < EPS ? null : { n: n.map(v => v / l), d: dot(n, P) / l }; };
  /** 1辺sの立方体と平面の切り口。平面と12本の辺の交点を求め、重心のまわりの角の順に並べる。
      頂点を通る・辺や面を含む・触れるだけ・交わらない、のどれでも点の列（0,1,2個または多角形）を返す */
  const section = (pl, s = S) => {
    if (!pl) return []; const V = vert(s), f = k => dot(pl.n, V[k]) - pl.d, ps = [];
    const add = p => { if (!ps.some(q => len(sub(p, q)) < 1e-7)) ps.push(p); };
    for (const [a, b] of EDGES) { const u = f(a), v = f(b), za = Math.abs(u) < EPS, zb = Math.abs(v) < EPS;
      if (za) add(V[a]); if (zb) add(V[b]); if (!za && !zb && u * v < 0) add(V[a].map((x, i) => x + (V[b][i] - x) * u / (u - v))); }
    if (ps.length < 3) return ps;
    const o = [0, 1, 2].map(i => ps.reduce((t, p) => t + p[i], 0) / ps.length), e = sub(ps[0], o), l = len(e), e1 = e.map(v => v / l), e2 = cross(pl.n, e1);
    return ps.map(p => { const w = sub(p, o); return [Math.atan2(dot(w, e2), dot(w, e1)), p]; }).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  };
  /** 切り口の辺がのっている面 [軸, 0:Aを含む側 / 1:反対側] */
  const faceOf = (p, q, s = S) => { for (let i = 0; i < 3; i++) for (const k of [0, 1]) if (Math.abs(p[i] - k * s) < 1e-7 && Math.abs(q[i] - k * s) < 1e-7) return [i, k]; return null; };
  const area = ps => { let t = [0, 0, 0]; for (let i = 1; i + 1 < ps.length; i++) t = t.map((v, k) => v + cross(sub(ps[i], ps[0]), sub(ps[i + 1], ps[0]))[k]); return len(t) / 2; };
  /** 形の種類（記号） */
  const kind = (ls, pairs, ps) => { const eq = (a, b) => Math.abs(a - b) < 1e-7, n = ls.length, all = ls.every(l => eq(l, ls[0]));
    if (n === 3) return all ? 'tri3' : eq(ls[0], ls[1]) || eq(ls[1], ls[2]) || eq(ls[2], ls[0]) ? 'tri2' : 'tri';
    if (n === 4) return pairs === 2 ? (all ? 'rhomb' : 'para') : eq(len(sub(ps[0], ps[2])), len(sub(ps[1], ps[3]))) ? 'isotrap' : 'trap';
    if (n === 5) return 'pent'; const dg = ps.map((p, i) => len(sub(p, ps[(i + 2) % n]))); return all && dg.every(d => eq(d, dg[0])) ? 'hexR' : 'hex'; };
  /** AP=p, AQ=q, AR=r の3点を通る平面での切り口 */
  const solve = (p, q, r) => {
    const P = [p, 0, 0], Q = [0, q, 0], R = [0, 0, r], ps = section(plane(P, Q, R)), n = ps.length, V = vert();
    const edges = ps.map((a, i) => { const b = ps[(i + 1) % n]; return { a, b, l: len(sub(a, b)), face: faceOf(a, b) }; });
    const par = [0, 1, 2].filter(i => [0, 1].every(k => edges.some(e => e.face && e.face[0] === i && e.face[1] === k)));
    const thru = Object.keys(V).filter(k => ps.some(a => len(sub(a, V[k])) < 1e-7));
    return { P, Q, R, ps, n, edges, par, thru, area: area(ps), whole: area([P, Q, R]), kind: kind(edges.map(e => e.l), par.length, ps), out: [p, q, r].filter(v => v > S + EPS).length, touch: [[p, q], [q, r], [r, p]].some(([a, b]) => S / a + S / b < 1 + EPS) };
  };
  /** 切り口の平面を A の側から見た座標。Q を左、P を右、R を下に置く */
  const flat = (P, Q, R) => { const L = len(sub(P, Q)), e1 = sub(P, Q).map(v => v / L), w = sub(R, Q), k = dot(w, e1), h = w.map((v, i) => k * e1[i] - v), H = len(h), e2 = h.map(v => v / H); return X => [dot(sub(X, Q), e1), dot(sub(X, Q), e2)]; };
  /** 点 X（立方体の外）が、立方体のかげになって見えないか。v は見る人のほうへの向き */
  const hidden = (X, v) => { let lo = 1e-6, hi = 1e9; for (let i = 0; i < 3; i++) { if (Math.abs(v[i]) < 1e-9) { if (X[i] <= 1e-6 || X[i] >= S - 1e-6) return false; continue; } const a = -X[i] / v[i], b = (S - X[i]) / v[i]; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); } return hi - lo > 1e-6; };
  /** 線分のうち立方体の外にある部分を、見える・かくれるに分ける → [[端, 端, かくれるか], ...] */
  const outer = (p, q, v) => { const n = 240, at = t => p.map((x, i) => x + (q[i] - x) * t), out = []; let run = null;
    for (let i = 0; i < n; i++) { const X = at((i + .5) / n), k = X.some(x => x > S + 1e-9) ? (hidden(X, v) ? 1 : 0) : 2; if (run && run.k === k) run.e = i + 1; else { run = { k, s: i, e: i + 1 }; out.push(run); } }
    return out.filter(r => r.k < 2).map(r => [at(r.s / n), at(r.e / n), r.k === 1]); };
  /** 作図の順。1〜3: 2点がのる面の上の直線（ends）、4: 延長上の点の側にできる面の上で、2本の直線と辺の交点を結ぶ。face は [軸, 側] */
  const order = (p, q, r) => { const P = [p, 0, 0], Q = [0, q, 0], R = [0, 0, r], k = v => 1 - S / v, out = [];
    if (p > S + EPS) out.push({ k: 'p', face: [0, 1], ends: [[S, q * k(p), 0], [S, 0, r * k(p)]] }); if (q > S + EPS) out.push({ k: 'q', face: [1, 1], ends: [[p * k(q), S, 0], [0, S, r * k(q)]] }); if (r > S + EPS) out.push({ k: 'r', face: [2, 1], ends: [[p * k(r), 0, S], [0, q * k(r), S]] });
    return { lines: [{ face: [2, 0], ends: [P, Q] }, { face: [0, 0], ends: [Q, R] }, { face: [1, 0], ends: [R, P] }], joins: out }; };
  /** 線分 e=[a,b] のうち、直線 ends を始めから u(0〜1) までかいたときに見えている部分（なければ null） */
  const part = (e, ends, u) => { const d = sub(ends[1], ends[0]), l = dot(d, d), t = [e.a, e.b].map(x => dot(sub(x, ends[0]), d) / l), [i, j] = t[0] <= t[1] ? [0, 1] : [1, 0], z = Math.min(u, t[j]); return z <= t[i] + EPS ? null : [t[i], z].map(k => ends[0].map((x, n) => x + d[n] * k)); };
  return { order, part, hidden, outer, S, vert, EDGES, plane, section, faceOf, area, solve, flat, len, sub, dot, cross };
})();
