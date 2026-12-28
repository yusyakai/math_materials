import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: T0, MA } = load('m1-cosine-rule');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), D = Math.PI / 180, sq = Math.sqrt;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), polar = (r, t) => [r * Math.cos(t * D), r * Math.sin(t * D)];
/** 別の方法：座標だけから、外積と内積の向きで角を測る */
const measure = (V, P, Q) => { const u = [P[0] - V[0], P[1] - V[1]], v = [Q[0] - V[0], Q[1] - V[1]]; return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) / D; };
const shoe = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
/** 別の方法：3辺から2円の交点で三角形を作る。P=(0,0), Q=(pq,0), R */
const sss = (pq, qr, rp) => { const x = (pq * pq + rp * rp - qr * qr) / (2 * pq); return [[0, 0], [pq, 0], [x, sq(rp * rp - x * x)]]; };
const all = fn => { for (const t of MA.range(55, 125, 5)) for (let b = 4; b <= 6; b++) for (let c = 4; c <= 6; c++) fn(m.tri(t, b, c), t, b, c, `A=${t} b=${b} c=${c}`); };
/** 点が凸多角形の中（周をふくむ）にあるか */
const inside = (p, q, e = 1e-7) => { const s = q.map((u, i) => { const v = q[(i + 1) % 4]; return ((v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0])) / dist(u, v); }); return s.every(v => v >= -e) || s.every(v => v <= e); };
const kosd = t => Math.cos(t * D), same = (p, q, at) => p.forEach(x => assert.ok(q.some(y => dist(x, y) < 1e-8), at));
/** 別の方法：点 P から直線 QR への垂線の足を、内積で求め、Q からの符号つき長さで返す */
const foot = (P, Q, R) => ((P[0] - Q[0]) * (R[0] - Q[0]) + (P[1] - Q[1]) * (R[1] - Q[1])) / dist(Q, R);
/** 2直線が平行・垂直か（なす角のずれ） */
const vec = (p, q) => [q[0] - p[0], q[1] - p[1]], dt = (u, v) => u[0] * v[0] + u[1] * v[1], cr = (u, v) => u[0] * v[1] - u[1] * v[0], KS = [['a', 'B', 'C', 'A'], ['b', 'C', 'A', 'B'], ['c', 'A', 'B', 'C']];
/** 図形 p を回して動かすと q に重なるか（対応する頂点どうしの距離が全部同じ） */
const congruent = (p, q, at) => { for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) near(dist(p[i], p[j]), dist(q[i], q[j]), 1e-8, at); };
test('三角形と垂線の足：別の向きに置いた座標から求めた長さと一致（全目盛り）', () => all((r, t, b, c, at) => {
  const w = 37, A = [0, 0], B = polar(c, w), K = polar(b, w + t), a = dist(B, K); near(r.a, a, 1e-9, at); near(r.a2, a * a, 1e-8, at); near(dist(r.B, r.C), a, 1e-9, at); near(dist(r.C, r.A), b, 1e-9, at); near(dist(r.A, r.B), c, 1e-9, at); near(measure(r.A, r.B, r.C), t, 1e-7, at);
  const cB = kosd(measure(B, K, A)), cC = kosd(measure(K, A, B)); assert.ok(cB > 0 && cC > 0, at);
  for (const [p, l, f] of [['BD', c * cB, foot(A, B, K)], ['BF', a * cB, foot(K, B, A)], ['CE', a * cC, foot(B, K, A)], ['CD', b * cC, foot(A, K, B)], ['AF', b * Math.abs(kosd(t)), Math.abs(foot(K, A, B))], ['AE', c * Math.abs(kosd(t)), Math.abs(foot(B, A, K))]]) { near(dist(r[p[0]], r[p[1]]), l, 1e-9, `${p} ${at}`); near(l, f, 1e-9, `${p} ${at}`); }
  for (const [, P, Q, V] of KS) { const F = r[{ A: 'D', B: 'E', C: 'F' }[V]]; near(dt(vec(r[V], F), vec(r[P], r[Q])), 0, 1e-8, `垂直 ${at}`); near(cr(vec(r[P], F), vec(r[P], r[Q])), 0, 1e-8, `辺の上 ${at}`); }
  assert.equal(r.kind, t < 90 ? 'acute' : t > 90 ? 'obtuse' : 'right');
}));
test('3つの正方形：1辺が三角形の辺で、三角形の外側。枠に全部入る', () => all((r, t, b, c, at) => { const G = [0, 1].map(i => (r.A[i] + r.B[i] + r.C[i]) / 3), f = m.box(r);
  for (const [k, P, Q] of KS) { const q = m.square(r, k), L = r[k]; near(shoe(q), L * L, 1e-8, at); q.forEach((v, i) => near(dist(v, q[(i + 1) % 4]), L, 1e-8, at)); near(dist(q[0], q[2]), L * sq(2), 1e-8, at); same([r[P], r[Q]], q, at); assert.ok(!inside(G, q), at); q.forEach(v => assert.ok(v[0] >= f.x[0] - 1e-9 && v[0] <= f.x[1] + 1e-9 && v[1] >= f.y[0] - 1e-9 && v[1] <= f.y[1] + 1e-9, at)); }
}));
test('垂線で分けた長方形：同じ頂点の両どなりは同じ面積で、ca cos B・ab cos C・bc|cos A|。鋭角なら正方形の中、鈍角の赤は外', () => all((r, t, b, c, at) => {
  const val = { B: r.c * r.a * kosd(measure(r.B, r.C, r.A)), C: r.a * r.b * kosd(measure(r.C, r.A, r.B)), A: Math.abs(b * c * kosd(t)) };
  for (const V of 'ABC') for (const k of m.PAIR[V]) { const q = m.part(r, V, k), S = m.square(r, k); near(shoe(q), val[V], 1e-8, `${V}${k} ${at}`); near(dt(vec(q[0], q[1]), vec(q[0], q[3])), 0, 1e-8, at); near(dist(q[0], q[3]), r[k], 1e-9, at); if (t < 90 || k === 'a') q.forEach(p => assert.ok(inside(p, S), at)); if (V === 'A' && t > 90) assert.ok(!inside([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], S), at); }
  near(val.B + val.C, r.a ** 2, 1e-8, at); near(val.B, c * c - b * c * kosd(t), 1e-8, at); near(val.C, b * b - b * c * kosd(t), 1e-8, at); near(r.d, 2 * b * c * kosd(t), 1e-9, at);
}));
test('図の中で移す動き：始めと終わりが両どなりの長方形にぴったり。途中も平行四辺形で面積は同じ、飛ばない', () => all((r, t, b, c, at) => { for (const V of 'ABC') { if (V === 'A' && t === 90) continue; const [i, j] = m.PAIR[V], S = shoe(m.part(r, V, i)); same(m.move(r, V, 0), m.part(r, V, i), at); same(m.move(r, V, 1), m.part(r, V, j), at); let old = null;
  for (const u of MA.range(0, 1, .02)) { const q = m.move(r, V, u); near(shoe(q), S, 1e-7, `${V} ${at} u=${u}`); same([[q[0][0] + q[2][0] - q[1][0], q[0][1] + q[2][1] - q[1][1]]], [q[3]], at); near(dist(q[0], r[V]), 0, 1e-12, at); if (old) q.forEach(p => assert.ok(old.some(o => dist(o, p) < 1.5), `飛ぶ ${V} ${at} u=${u}`)); old = q; } } }));
test('取り出す動き：形も大きさも変わらず、まっすぐ立って、c² と b² が重ならずに並ぶ', () => all((r, t, b, c, at) => { const O = [20, 7], W = m.work(r), end = {};
  for (const [k, V] of [['c', 'B'], ['b', 'C']]) { const S = m.square(r, k), red = m.part(r, 'A', k); for (const u of MA.range(0, 1, .1)) for (const q of [S, red]) congruent(m.fly(r, V, q, u, O), q, at); same(m.fly(r, V, S, 0, O), S, at);
    const z = end[k] = m.fly(r, V, S, 1, O), xs = z.map(p => p[0]), ys = z.map(p => p[1]); assert.equal(new Set(xs.map(x => x.toFixed(7))).size, 2, at); near(Math.min(...ys), O[1] - W.H, 1e-8, at); for (const p of [...z, ...m.fly(r, V, red, 1, O)]) assert.ok(p[1] <= O[1] + 1e-8 && p[0] >= O[0] && p[0] <= O[0] + W.w + 1e-8, at); }
  assert.ok(Math.max(...end.c.map(p => p[0])) < Math.min(...end.b.map(p => p[0])) - 1, at);
}));
test('a² の枠へはめる動き：面積は同じまま、青は左、緑は右にすきまも重なりもなくはまる。残りは赤2つ（鈍角なら赤も使い切る）', () => all((r, t, b, c, at) => { const O = [20, 7], W = m.work(r), F = [[W.B2[0], W.B2[1]], [W.C2[0], W.C2[1]], [W.C2[0], W.C2[1] - r.a], [W.B2[0], W.B2[1] - r.a]].map(p => [p[0] + O[0], p[1] + O[1]]); near(shoe(F), r.a ** 2, 1e-8, at); const x = O[0] + W.B2[0] + dist(r.B, r.D);
  for (const [V, k, l, h] of [['B', 'c', F[0][0], x], ['C', 'b', x, F[1][0]]]) { const p0 = m.part(r, V, k), S = shoe(p0), over = t > 90 ? Math.abs(b * c * kosd(t)) : 0; same(m.fit(r, V, 0, O).all, m.fly(r, V, p0, 1, O), at); same(m.fit(r, V, 1, O).all, [[l, F[0][1]], [h, F[0][1]], [h, F[2][1]], [l, F[2][1]]], at); let old = null;
    for (const u of MA.range(0, 1, .02)) { const q = m.fit(r, V, u, O); near(shoe(q.all), S, 1e-7, at); if (over) { near(shoe(q.red), over, 1e-7, at); q.red.forEach(p => assert.ok(inside(p, q.all, 1e-6), at)); } else assert.equal(q.red, null); if (old) q.all.forEach(p => assert.ok(old.some(o => dist(o, p) < 2.5), `飛ぶ ${V} ${at} u=${u}`)); old = q.all; }
    near(S - over, r[k] ** 2 - (t < 90 ? b * c * kosd(t) : 0), 1e-8, at); } // もとの正方形から出ていく分
  if (t < 90) for (const k of 'cb') { const [X, Y] = W.red[k], w = r[k], hh = Math.abs((k === 'c' ? b : c) * kosd(t)); assert.ok(X > W.C2[0] + 1 && X + w <= W.w + 1e-9 && Y >= -W.h && Y + hh <= W.y2 + 1e-9, at); }
}));
test('図の並びを式として読むと正しい：左辺は枠の面積の合計、右辺は a² と残った赤', () => { const O = [20, 7]; for (const t of MA.range(55, 125, 5)) { const r = m.tri(t), sum = [['c', 'B'], ['b', 'C']].reduce((s, [k, V]) => s + shoe(m.fly(r, V, m.square(r, k), 1, O)) + (t > 90 ? shoe(m.fly(r, V, m.part(r, 'A', k), 1, O)) : 0), 0), red = t < 90 ? 2 * shoe(m.part(r, 'A', 'c')) : 0; near(sum, dist(r.B, r.C) ** 2 + red, 1e-8, `A=${t}`); } });
test('段階の説明：鋭角・直角・鈍角で9段階ずつ。取り出したあとは、図と式の両方が画面に入る', () => { const p = T0.params.find(x => x.type === 'step'); for (const t of MA.range(55, 125, 5)) { const L = p.steps({ t }), r = m.tri(t); assert.equal(L.length, 9); assert.equal(/三平方/.test(L[8]), t === 90); assert.equal(/2bc/.test(L[8]), t !== 90); assert.equal(/残った/.test(L[8]), t < 90); assert.equal(/-bc/.test(L[5]), t > 90);
  for (const land of [true, false]) { const v = m.stage(r, land, 1), f = m.box(r), W = m.work(r), e = 1e-9; assert.ok(v.x[0] <= Math.min(f.x[0], v.O[0]) + e && v.x[1] >= Math.max(f.x[1], v.O[0] + W.w) - e && v.y[0] <= Math.min(f.y[0], v.O[1] - W.h) + e && v.y[1] >= Math.max(f.y[1], v.O[1]) - e); assert.ok(land ? v.O[0] > f.x[1] : v.O[1] < f.y[0]); } } });
test('表：最後の段階で出す。2つの計算ボタンの値はいつも同じ表示。60°・90°・120° は正確な整数', () => { const rg = T0.params.find(x => x.key === 't'), b = m.b, c = m.c; for (const t of MA.range(rg.min, rg.max, rg.step)) { assert.equal(T0.table({ t, st: 7 }, () => true), null);
  const s = { t, st: 8 }, R = T0.table(s, () => true).rows, x = R[2][1].value, y = R[3][1].value; assert.equal(x, y, `${t}`); near(+x.replace(/[約$ ]/g, ''), 2 * b * c * kosd(t), .005 + 1e-9); near(+R[1][1].replace(/[約$ ]/g, ''), dist(polar(c, 0), polar(b, t)) ** 2, .005 + 1e-9);
  assert.equal(/約/.test(x), ![60, 90, 120].includes(t)); assert.equal(T0.cases(s).map(i => i.on).join(), [t < 90, t === 90, t > 90].join()); } });
test('点 A を動かしたときの角', () => all((r, t, b, c, at) => near(m.angleOf(r.A[1], b, c), t, 1e-6, at)));
test('練習1 a=√5', () => near(dist(polar(3, 45), [2 * sq(2), 0]), sq(5), 1e-12));
test('練習2 A=120°', () => { const [A, B, C] = sss(3, sq(19), 2); near(measure(A, B, C), 120, 1e-9); });
test('練習3 鈍角三角形になる x', () => { for (let i = 1; i <= 1200; i++) { const x = i / 100, ok = x > 2 && x < 10; let ob = false; if (ok) { const [P, Q, R] = sss(4, 6, x); ob = Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)) > 90 + 1e-9; } assert.equal(ob, (x > 2 && x < 2 * sq(5)) || (x > 2 * sq(13) && x < 10), `x=${x}`); }
  for (const x of [2 * sq(5), 2 * sq(13)]) { const [P, Q, R] = sss(4, 6, x); near(Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)), 90, 1e-6); } });
test('練習4 cosB=11/14, AM=√21', () => { const [B, C, A] = sss(8, 5, 7); near(Math.cos(measure(B, C, A) * D), 11 / 14, 1e-12); near(dist(A, [4, 0]), sq(21), 1e-12); });
test('練習5 B=60°, AC=√31', () => { // 別の方法：円の半径を二分法で探し、4つの弦の中心角の和が360°になるように円周上へ並べる
  const L = [5, 6, 5, 1], ce = r => L.map(l => 2 * Math.asin(l / 2 / r)), sum = r => ce(r).reduce((x, y) => x + y, 0); let lo = 3, hi = 20; for (let i = 0; i < 200; i++) { const r = (lo + hi) / 2; sum(r) > 2 * Math.PI ? lo = r : hi = r; }
  let th = 0; const p = [[lo, 0]]; for (const w of ce(lo)) { th += w; p.push([lo * Math.cos(th), lo * Math.sin(th)]); } near(dist(p[4], p[0]), 0, 1e-9); near(measure(p[1], p[0], p[2]), 60, 1e-7); near(dist(p[0], p[2]), sq(31), 1e-9); });
