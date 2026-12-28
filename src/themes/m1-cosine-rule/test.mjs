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
test('三角形：3辺と角が与えた b, c, A に合う。D, E, F は垂線の足で、∠B, ∠C は鋭角（全目盛り）', () => all((r, t, b, c, at) => {
  const w = 37, B = polar(c, w), C = polar(b, w + t); // 図とは別の向きに置いて a を測る
  near(dist(r.C, r.A), b, 1e-9, at); near(dist(r.A, r.B), c, 1e-9, at); near(dist(r.B, r.C), dist(B, C), 1e-9, at); near(r.a2, dist(B, C) ** 2, 1e-9, at); near(measure(r.A, r.B, r.C), t, 1e-7, at);
  assert.ok(measure(r.B, r.C, r.A) < 90 && measure(r.C, r.A, r.B) < 90, at);
  for (const [V, H, P, Q] of [[r.A, r.D, r.B, r.C], [r.B, r.E, r.C, r.A], [r.C, r.F, r.A, r.B]]) { near((V[0] - H[0]) * (P[0] - Q[0]) + (V[1] - H[1]) * (P[1] - Q[1]), 0, 1e-8, at); near(shoe([H, P, Q]), 0, 1e-8, at); }
}));
test('正方形：1辺が三角形の辺、面積は靴ひも公式で a², b², c²、三角形の外側、枠の中', () => all((r, t, b, c, at) => {
  const f = m.frame(b, c), g = [(r.A[0] + r.B[0] + r.C[0]) / 3, (r.A[1] + r.B[1] + r.C[1]) / 3];
  for (const [k, L, P, Q] of [['a', r.a, r.B, r.C], ['b', b, r.C, r.A], ['c', c, r.A, r.B]]) { const q = m.square(r, k); near(shoe(q), L * L, 1e-8, at); q.forEach((p, i) => near(dist(p, q[(i + 1) % 4]), L, 1e-8, at)); near(dist(q[0], q[2]), L * sq(2), 1e-8, at); same([P, Q], q, at); assert.ok(!inside(g, q), at); q.forEach(p => assert.ok(p[0] >= f.x[0] - 1e-9 && p[0] <= f.x[1] + 1e-9 && p[1] >= f.y[0] - 1e-9 && p[1] <= f.y[1] + 1e-9, at)); }
}));
test('注目の長方形：靴ひも公式の面積がどちらも bc|cos A|。鋭角なら b², c² の中、鈍角なら a² の中、直角ならなし', () => all((r, t, b, c, at) => {
  for (const k of 'bc') { const q = m.rest(r, k); if (t === 90) { assert.equal(q, null); continue; } near(shoe(q), Math.abs(b * c * kosd(t)), 1e-8, at); near(dist(q[0], q[2]), dist(q[1], q[3]), 1e-8, at); q.forEach(p => assert.ok(inside(p, m.square(r, t < 90 ? k : 'a')), at)); }
}));
test('移す部分：途中のどの形でも面積は同じ。始めは b²・c² の中、終わりは a² の中の長方形', () => all((r, t, b, c, at) => {
  const a = dist(polar(c, 0), polar(b, t)), cB = kosd(measure(r.B, r.C, r.A)), cC = kosd(measure(r.C, r.A, r.B)), want = t < 90 ? { c: c * a * cB, b: a * b * cC } : { c: c * c, b: b * b };
  for (const k of 'bc') {
    let old = null; for (const u of [...MA.range(0, 1, .02), .34 - 1e-9, .34 + 1e-9, .66 - 1e-9, .66 + 1e-9].sort((x, y) => x - y)) { const q = m.moved(r, k, u); near(shoe(q), want[k], 1e-8, `${at} ${k} u=${u}`); near(dist(q[0], k === 'c' ? r.B : r.C), 0, 1e-9, at); if (old) q.forEach((p, i) => assert.ok(dist(p, old[i]) < 1, `飛ぶ ${at} u=${u}`)); old = q; }
    m.moved(r, k, 0).forEach(p => assert.ok(inside(p, m.square(r, k)), at)); const z = m.moved(r, k, 1); z.forEach(p => assert.ok(inside(p, m.square(r, 'a')), at)); near(dist(z[0], z[2]), dist(z[1], z[3]), 1e-8, at); if (t <= 90) same(z, [[0, 0], [0, -a], [k === 'c' ? r.B[0] : r.C[0], 0], [k === 'c' ? r.B[0] : r.C[0], -a]], at);
  }
}));
test('ならべて数える：b²+c² と a² の差は、残る（足りない）長方形2つ分', () => all((r, t, b, c, at) => {
  const A = k => shoe(m.moved(r, k, 1)), R = k => { const q = m.rest(r, k); return q ? shoe(q) : 0; }, a2 = shoe(m.square(r, 'a'));
  if (t <= 90) { near(A('b') + A('c'), a2, 1e-8, at); for (const [k, L] of [['b', b], ['c', c]]) near(A(k) + R(k), L * L, 1e-8, at); near(b * b + c * c - a2, R('b') + R('c'), 1e-8, at); }
  else { near(A('b') + A('c') + R('b') + R('c'), a2, 1e-8, at); near(a2 - b * b - c * c, R('b') + R('c'), 1e-8, at); }
  near(b * b + c * c - a2, 2 * b * c * kosd(t), 1e-8, at); near(r.d, 2 * b * c * kosd(t), 1e-9, at);
  // 取り出した図で使う寸法：注目の長方形は b×c|cos A| と c×b|cos A|
  near(b - m.part(r, 'b').W, c * kosd(t), 1e-9, at); near(c - m.part(r, 'c').W, b * kosd(t), 1e-9, at);
}));
test('表：2つの計算ボタンの値はいつも同じ表示。60°・90°・120° は正確な整数', () => { const p = T0.params.find(x => x.key === 'k'), rg = T0.params.find(x => x.key === 't'); for (const [k] of p.options) for (const t of MA.range(rg.min, rg.max, rg.step)) {
  const b = +k[0], c = +k[1], s = { t, k, m: 0 }, R = T0.table(s, () => true).rows, x = R[2][1].value, y = R[3][1].value, v = 2 * b * c * kosd(t); assert.equal(x, y, `${k} ${t}`); near(+x.replace(/[約$ ]/g, ''), v, .005 + 1e-9); near(+R[1][1].replace(/[約$ ]/g, ''), dist(polar(c, 0), polar(b, t)) ** 2, .005 + 1e-9);
  assert.equal(/約/.test(x), ![60, 90, 120].includes(t)); assert.equal(T0.cases(s).map(i => i.on).join(), [t < 90, t === 90, t > 90].join()); assert.equal(Math.sign(MA.round(b * b + c * c - dist(polar(c, 0), polar(b, t)) ** 2, 8)), Math.sign(90 - t)); } });
test('点 A を動かしたときの角、移す順（c² → b²）', () => { all((r, t, b, c, at) => near(m.angleOf(r.A[1], b, c), t, 1e-6, at)); for (const [v, c, b] of [[0, 0, 0], [.5, .5, 0], [1, 1, 0], [1.5, 1, .5], [2, 1, 1]]) { near(m.steps(v).c, c, 1e-12); near(m.steps(v).b, b, 1e-12); } });
test('練習1 a=√5', () => near(dist(polar(3, 45), [2 * sq(2), 0]), sq(5), 1e-12));
test('練習2 A=120°', () => { const [A, B, C] = sss(3, sq(19), 2); near(measure(A, B, C), 120, 1e-9); });
test('練習3 鈍角三角形になる x', () => { for (let i = 1; i <= 1200; i++) { const x = i / 100, ok = x > 2 && x < 10; let ob = false; if (ok) { const [P, Q, R] = sss(4, 6, x); ob = Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)) > 90 + 1e-9; } assert.equal(ob, (x > 2 && x < 2 * sq(5)) || (x > 2 * sq(13) && x < 10), `x=${x}`); }
  for (const x of [2 * sq(5), 2 * sq(13)]) { const [P, Q, R] = sss(4, 6, x); near(Math.max(measure(P, Q, R), measure(Q, R, P), measure(R, P, Q)), 90, 1e-6); } });
test('練習4 cosB=11/14, AM=√21', () => { const [B, C, A] = sss(8, 5, 7); near(Math.cos(measure(B, C, A) * D), 11 / 14, 1e-12); near(dist(A, [4, 0]), sq(21), 1e-12); });
test('練習5 B=60°, AC=√31', () => { // 別の方法：円の半径を二分法で探し、4つの弦の中心角の和が360°になるように円周上へ並べる
  const L = [5, 6, 5, 1], ce = r => L.map(l => 2 * Math.asin(l / 2 / r)), sum = r => ce(r).reduce((x, y) => x + y, 0); let lo = 3, hi = 20; for (let i = 0; i < 200; i++) { const r = (lo + hi) / 2; sum(r) > 2 * Math.PI ? lo = r : hi = r; }
  let th = 0; const p = [[lo, 0]]; for (const w of ce(lo)) { th += w; p.push([lo * Math.cos(th), lo * Math.sin(th)]); } near(dist(p[4], p[0]), 0, 1e-9); near(measure(p[1], p[0], p[2]), 60, 1e-7); near(dist(p[0], p[2]), sq(31), 1e-9); });
