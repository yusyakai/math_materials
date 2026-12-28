/* 余弦定理：三角形の3辺の上に正方形をかき、垂線を正方形の中までのばして切る。1つの頂点の両どなりの長方形は面積が等しい。計算だけ。表示は view.js */
MA.math['m1-cosine-rule'] = (() => {
  const RAD = Math.PI / 180, EPS = 1e-9, B0 = 5, C0 = 6;
  /** 60°・90°・120° は正確な値にする */
  const cosd = t => ({ 60: .5, 90: 0, 120: -.5 })[t] ?? Math.cos(t * RAD), sind = t => Math.sin(t * RAD);
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], mul = (p, k) => [p[0] * k, p[1] * k], dot = (p, q) => p[0] * q[0] + p[1] * q[1], lerp = (p, q, u) => add(p, mul(sub(q, p), u));
  const rot = (p, w) => [p[0] * Math.cos(w) - p[1] * Math.sin(w), p[0] * Math.sin(w) + p[1] * Math.cos(w)];
  /** 点 P から直線 QR へ下ろした垂線の足 */
  const foot = (P, Q, R) => { const d = sub(R, Q); return add(Q, mul(d, dot(sub(P, Q), d) / dot(d, d))); };
  /** t=∠A（度）, b=CA, c=AB。∠B, ∠C が鋭角になる範囲（55°≦A≦125°, 4≦b,c≦6）で使う。
      BC は x 軸の上。D：A から BC、E：B から CA、F：C から AB へ下ろした垂線の足（鈍角なら E, F は辺の延長の上） */
  const tri = (t, b = B0, c = C0) => {
    const k = cosd(t), a = Math.hypot(c - b * k, b * sind(t)), h = b * c * sind(t) / a, bd = (c * c - b * c * k) / a, A = [0, h], B = [-bd, 0], C = [a - bd, 0];
    return { t, a, b, c, a2: a * a, S: b * b + c * c, d: 2 * b * c * k, A, B, C, D: [0, 0], E: foot(B, C, A), F: foot(C, A, B), kind: Math.abs(k) < EPS ? 'right' : k > 0 ? 'acute' : 'obtuse' };
  };
  const ENDS = { a: ['C', 'B'], b: ['A', 'C'], c: ['B', 'A'] }, FOOT = { a: 'D', b: 'E', c: 'F' };
  /** 辺 k の外側へ向かう、長さがその辺と同じベクトル（正方形のもう1つの辺） */
  const out = (r, k) => { const [P, Q] = ENDS[k].map(v => r[v]), d = sub(Q, P); return [-d[1], d[0]]; };
  const square = (r, k) => { const [P, Q] = ENDS[k].map(v => r[v]), n = out(r, k); return [P, Q, add(Q, n), add(P, n)]; };
  /** 頂点 V の側にある、辺 k の上の長方形：V と垂線の足が1辺。もう1辺は正方形の1辺 */
  const part = (r, V, k) => { const n = out(r, k), f = r[FOOT[k]]; return [r[V], f, add(f, n), add(r[V], n)]; };
  /** 頂点 V の両どなりの辺。from の長方形を to の長方形へ移す */
  const PAIR = { B: ['c', 'a'], C: ['b', 'a'], A: ['c', 'b'] };
  /** 面積を変えずに移す。u：0〜1/3 は正方形の1辺を底辺にして斜めにずらす、1/3〜2/3 は V を中心に 90° 回す、2/3〜1 はもう一度ずらす */
  const move = (r, V, u) => {
    const [i, j] = PAIR[V], o = r[V], other = k => r[ENDS[k].find(v => v !== V)], n = out(r, i), P = other(i), Q = other(j), step = q => Math.min(1, Math.max(0, u * 3 - q));
    const way = Math.sign(n[0] * (P[1] - o[1]) - n[1] * (P[0] - o[0])), w = way * Math.PI / 2 * step(1);
    const g = rot(n, w), e = u <= 2 / 3 ? rot(sub(lerp(r[FOOT[i]], Q, step(0)), o), w) : null;
    if (e) return [o, add(o, e), add(add(o, e), g), add(o, g)];
    const m = out(r, j), s = sub(lerp(P, r[FOOT[j]], step(2)), o); return [o, add(o, m), add(add(o, m), s), add(o, s)];
  };
  /** 図の外へ取り出した図形の置き場所（左上が原点、下が負）。上の段：c² ＋ b²、下の段：＝ a² ＋ 赤 ＋ 赤。
      c² と b² は、B, C を下の角にしてまっすぐ立てる。鈍角の赤（つけ足し）は上につく */
  const work = r => {
    const obt = r.kind === 'obtuse', x = Math.abs(r.b * cosd(r.t)), y = Math.abs(r.c * cosd(r.t)), H = Math.max(r.c + (obt ? x : 0), r.b + (obt ? y : 0)), L = 1.3, G = 1.5, y2 = -H - 1.9, xr = L + r.a + G, reds = r.kind === 'acute', yr = y2 - Math.max(0, (r.a - x - y - .6) / 2);
    return { H, y2, B: [L + r.c, -H], C: [L + r.c + G, -H], B2: [L, y2], C2: [L + r.a, y2], plus: [L + r.c + G / 2, -H + Math.min(r.b, r.c) / 2], eq: [L / 2 - .1, y2 - r.a / 2], plus2: [L + r.a + G / 2, y2 - r.a / 2],
      red: { c: [xr, yr - x], b: [xr, yr - x - .6 - y] }, w: Math.max(L + r.c + G + r.b, L + r.a + (reds ? G + Math.max(r.b, r.c) : 0)), h: H + 1.9 + Math.max(r.a, reds ? x + y + .6 : 0) + 1.1 };
  };
  /** 取り出しの向き：辺 BA, CA を真上に向ける回転の角 */
  const turn = (r, V) => { const d = sub(r.A, r[V]); return Math.PI / 2 - Math.atan2(d[1], d[0]); };
  /** 点 p を、頂点 V を中心に w 回して V を q へ運ぶ */
  const pose = (r, V, p, w, q) => add(rot(sub(p, r[V]), w), q);
  /** 取り出した図形。O：置き場所の原点。fly：頂点 V（B か C）のついた図形 pts を u だけ運ぶ（形は変わらない） */
  const fly = (r, V, pts, u, O) => { const W = work(r); return pts.map(p => pose(r, V, p, turn(r, V) * u, lerp(r[V], add(O, W[V]), u))); };
  /** 青・緑を、置き場所の c²・b² から a² の枠へ、面積を変えずに移す（ずらす → 回しながら運ぶ → ずらしてはめる）。red：そのうち赤い部分（鈍角のとき） */
  const fit = (r, V, u, O) => {
    const W = work(r), k = PAIR[V][0], h = Math.min(1, Math.max(0, u * 3 - 1)), q = move(r, V, u).map(p => pose(r, V, p, turn(r, V) * (1 - h), lerp(add(O, W[V]), add(O, W[V + '2']), h))), all = Math.hypot(...sub(r[FOOT[k]], r[V])), z = r.kind === 'obtuse' ? r[k] / all : 1;
    return { all: q, red: z < 1 ? [lerp(q[0], q[1], z), q[1], q[2], lerp(q[3], q[2], z)] : null };
  };
  /** 図の枠：3つの正方形（鈍角なら、はみ出した長方形も）が入る範囲 */
  const box = r => { const p = [...'abc'].flatMap(k => square(r, k)); for (const V of 'ABC') for (const k of PAIR[V]) p.push(...part(r, V, k)); const x = p.map(q => q[0]), y = p.map(q => q[1]); return { x: [Math.min(...x), Math.max(...x)], y: [Math.min(...y), Math.max(...y)] }; };
  /** 画面に入れる範囲と、置き場所の原点。land：横長の画面なら図の右、縦長なら図の下に置く。u：0 は図だけ、1 は両方 */
  const stage = (r, land, u) => {
    const f = box(r), W = work(r), my = (f.y[0] + f.y[1]) / 2, O = land ? [f.x[1] + 2.2, my + W.h / 2 - .3] : [(f.x[0] + f.x[1] - W.w) / 2, f.y[0] - 3.8];
    const x = [Math.min(f.x[0], O[0]), Math.max(f.x[1], O[0] + W.w)], y = [Math.min(f.y[0], O[1] - W.h), Math.max(f.y[1], O[1])], g = (p, q) => p.map((v, i) => v + (q[i] - v) * u);
    return { O, x: g(f.x, x), y: g(f.y, y) };
  };
  /** A を直線 AD の上で動かしたときの ∠A（度） */
  const angleOf = (h, b = B0, c = C0) => { const k = v => Math.acos(Math.min(1, Math.max(0, v))) / RAD; return k(h / b) + k(h / c); };
  return { tri, square, part, move, out, box, stage, work, fly, fit, angleOf, cosd, PAIR, FOOT, ENDS, b: B0, c: C0 };
})();
