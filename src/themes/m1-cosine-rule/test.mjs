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
const kosd = t => Math.cos(t * D), same = (p, q, at) => p.forEach(x => assert.ok(q.some(y => dist(x, y) < 1e-8), at)), box = q => [[q.x, 0], [q.x + q.w, 0], [q.x + q.w, -q.h], [q.x, -q.h]];
/** 別の方法：点 P から直線 QR への垂線の足を、内積で求め、Q からの符号つき長さで返す */
const foot = (P, Q, R) => ((P[0] - Q[0]) * (R[0] - Q[0]) + (P[1] - Q[1]) * (R[1] - Q[1])) / dist(Q, R);
test('三角形：3辺・高さ・垂線の足までの長さが、別の向きに置いた座標から求めた値と一致（全目盛り）', () => all((r, t, b, c, at) => {
  const w = 37, A = [0, 0], B = polar(c, w), K = polar(b, w + t), a = dist(B, K); near(r.a, a, 1e-9, at); near(r.a2, a * a, 1e-8, at);
  near(r.AH, foot(K, A, B), 1e-9, at); near(r.BH, foot(K, B, A), 1e-9, at); near(r.AK, foot(B, A, K), 1e-9, at); near(r.CK, foot(B, K, A), 1e-9, at); near(r.BD, foot(A, B, K), 1e-9, at); near(r.DC, foot(A, K, B), 1e-9, at);
  const cB = kosd(measure(B, K, A)), cC = kosd(measure(K, A, B)); near(r.AH, b * kosd(t), 1e-9, at); near(r.AK, c * kosd(t), 1e-9, at); near(r.BH, a * cB, 1e-9, at); near(r.BD, c * cB, 1e-9, at); near(r.CK, a * cC, 1e-9, at); near(r.DC, b * cC, 1e-9, at); assert.ok(cB > 0 && cC > 0, at);
  near(r.hc, sq(b * b - r.AH ** 2), 1e-9, at); near(r.hb, sq(c * c - r.AK ** 2), 1e-9, at); near(r.h, sq(c * c - r.BD ** 2), 1e-9, at); assert.equal(r.kind, t < 90 ? 'acute' : t > 90 ? 'obtuse' : 'right');
}));
test('上の図：正方形は1辺が三角形の辺で、三角形の外側、枠の中', () => all((r, t, b, c, at) => {
  const p = m.pos(r), G = [(p.A[0] + p.B[0] + p.C[0]) / 3, p.A[1] / 3]; near(measure(p.A, p.B, p.C), t, 1e-7, at); near(dist(p.A, p.B), c, 1e-9, at); near(dist(p.A, p.C), b, 1e-9, at);
  for (const [k, L, P, Q] of [['a', r.a, p.B, p.C], ['b', b, p.C, p.A], ['c', c, p.A, p.B]]) { const q = m.square(r, k); near(shoe(q), L * L, 1e-8, at); q.forEach((v, i) => near(dist(v, q[(i + 1) % 4]), L, 1e-8, at)); same([P, Q], q, at); assert.ok(!inside(G, q), at); if (b === m.b && c === m.c) { const f = m.frame(); q.forEach(v => assert.ok(v[0] >= f.x[0] - 1e-9 && v[0] <= f.x[1] + 1e-9 && v[1] >= f.y[0] - 1e-9 && v[1] <= f.y[1] + 1e-9, at)); } }
}));
test('赤い長方形：縦×横＝bc|cos A|。鋭角なら c², b² の中の A 側、鈍角なら外の A 側', () => all((r, t, b, c, at) => { const X = m.slot(r);
  for (const [k, L, ax] of [['c', c, X.c], ['b', b, X.b + b]]) { const q = m.red(r, k), S = box({ x: X[k], w: L, h: L }); near(shoe(box(q)), Math.abs(b * c * kosd(t)), 1e-8, at); near(q.h, L, 1e-12, at); assert.ok(Math.min(Math.abs(q.x - ax), Math.abs(q.x + q.w - ax)) < 1e-9, `A に接する ${at}`); const mid = [q.x + q.w / 2, -L / 2]; if (t !== 90) assert.equal(inside(mid, S), t < 90, at); }
}));
test('移す長方形：途中でも面積は同じ。始めは c²・b² の残り（鈍角なら赤を足した形）、終わりは a² の左側・右側にぴったり', () => all((r, t, b, c, at) => { const X = m.slot(r);
  for (const [k, L] of [['c', c], ['b', b]]) { let old = null; const s0 = L * L - b * c * kosd(t); // 正方形から赤を引いた（鈍角なら足した）面積
    for (const u of MA.range(0, 1, .02)) { const q = m.piece(r, k, u); near(shoe(box(q)), s0, 1e-8, `${at} u=${u}`); if (old) assert.ok(Math.abs(q.x - old.x) < 1 && Math.abs(q.w - old.w) < .5, `飛ぶ ${at}`); old = q; near(q.part * q.w * q.h, t > 90 ? -b * c * kosd(t) : 0, 1e-8, at); }
    const p = m.piece(r, k, 0), z = m.piece(r, k, 1); near(p.h, L, 1e-9, at); near(p.x, k === 'c' ? r.AH : X.b, 1e-9, at); near(z.h, r.a, 1e-9, at); near(z.x, k === 'c' ? X.a : X.a + r.BD, 1e-9, at); near(z.x + z.w, k === 'c' ? X.a + r.BD : X.a + r.a, 1e-9, at); }
  near(m.piece(r, 'c', 1).area + m.piece(r, 'b', 1).area, r.a ** 2, 1e-8, at); near(b * b + c * c - r.a ** 2, 2 * b * c * kosd(t), 1e-8, at); near(r.d, 2 * b * c * kosd(t), 1e-9, at);
}));
test('段階の説明：鋭角・直角・鈍角で8段階ずつ。見せる範囲に、その段階の正方形が入る', () => { const p = T0.params.find(x => x.type === 'step'); for (const t of MA.range(55, 125, 5)) { const L = p.steps({ t }), r = m.tri(t), X = m.slot(r); assert.equal(L.length, 8); assert.match(L[7], /三平方|2bc/); assert.equal(/三平方/.test(L[7]), t === 90);
  for (const [i, ks] of [[0, 'cab'], [1, 'c'], [2, 'c'], [3, 'b'], [4, 'c'], [5, 'ca'], [6, 'ab'], [7, 'cab']]) { const v = m.view(r, i); for (const k of ks) assert.ok(v.x[0] <= X[k] && v.x[1] >= X[k] + r[k] && v.y[0] <= -r[k], `${t} 段階${i} ${k}`); } } });
test('表：2つの計算ボタンの値はいつも同じ表示。60°・90°・120° は正確な整数', () => { const rg = T0.params.find(x => x.key === 't'), b = m.b, c = m.c; for (const t of MA.range(rg.min, rg.max, rg.step)) {
  const s = { t, st: 0 }, R = T0.table(s, () => true).rows, x = R[2][1].value, y = R[3][1].value; assert.equal(x, y, `${t}`); near(+x.replace(/[約$ ]/g, ''), 2 * b * c * kosd(t), .005 + 1e-9); near(+R[1][1].replace(/[約$ ]/g, ''), dist(polar(c, 0), polar(b, t)) ** 2, .005 + 1e-9);
  assert.equal(/約/.test(x), ![60, 90, 120].includes(t)); assert.equal(T0.cases(s).map(i => i.on).join(), [t < 90, t === 90, t > 90].join()); } });
test('点 A を動かしたときの角', () => all((r, t, b, c, at) => near(m.angleOf(m.pos(r).A[1], b, c), t, 1e-6, at)));
test('練習1 a=√5', () => near(dist(polar(3, 45), [2 * sq(2), 0]), sq(5), 1e-12));
test('練習2 A=120°', () => { const [A, B, C] = sss(3, sq(19), 2); near(measure(A, B, C), 120, 1e-9); });
test('練習3 鈍角三角形になる x', () => { for (let i = 1; i <= 1200; i++) { const x = i / 100, ok = x > 2 && x < 10; let ob = false; if (ok) { const [P, Q, R] = sss(4, 6, x); ob = Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)) > 90 + 1e-9; } assert.equal(ob, (x > 2 && x < 2 * sq(5)) || (x > 2 * sq(13) && x < 10), `x=${x}`); }
  for (const x of [2 * sq(5), 2 * sq(13)]) { const [P, Q, R] = sss(4, 6, x); near(Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)), 90, 1e-6); } });
test('練習4 cosB=11/14, AM=√21', () => { const [B, C, A] = sss(8, 5, 7); near(Math.cos(measure(B, C, A) * D), 11 / 14, 1e-12); near(dist(A, [4, 0]), sq(21), 1e-12); });
test('練習5 B=60°, AC=√31', () => { // 別の方法：円の半径を二分法で探し、4つの弦の中心角の和が360°になるように円周上へ並べる
  const L = [5, 6, 5, 1], ce = r => L.map(l => 2 * Math.asin(l / 2 / r)), sum = r => ce(r).reduce((x, y) => x + y, 0); let lo = 3, hi = 20; for (let i = 0; i < 200; i++) { const r = (lo + hi) / 2; sum(r) > 2 * Math.PI ? lo = r : hi = r; }
  let th = 0; const p = [[lo, 0]]; for (const w of ce(lo)) { th += w; p.push([lo * Math.cos(th), lo * Math.sin(th)]); } near(dist(p[4], p[0]), 0, 1e-9); near(measure(p[1], p[0], p[2]), 60, 1e-7); near(dist(p[0], p[2]), sq(31), 1e-9); });
