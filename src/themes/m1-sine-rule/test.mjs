import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-sine-rule');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), D = Math.PI / 180, sq = Math.sqrt;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** 別の方法：座標だけから、2つのベクトルの向きの差で角を測る（円周角も正弦定理も使わない） */
const measure = (V, P, Q) => { const u = [P[0] - V[0], P[1] - V[1]], v = [Q[0] - V[0], Q[1] - V[1]]; return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) / D; };
/** 別の方法：3点から等距離の点を連立方程式で求める外接円の半径 */
const circum = (A, B, C) => { const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])), s = p => p[0] ** 2 + p[1] ** 2, x = (s(A) * (B[1] - C[1]) + s(B) * (C[1] - A[1]) + s(C) * (A[1] - B[1])) / d, y = (s(A) * (C[0] - B[0]) + s(B) * (A[0] - C[0]) + s(C) * (B[0] - A[0])) / d; return dist([x, y], A); };
const all = k => { const p = t.params.find(p => p.key === k); return MA.range(p.min, p.max, p.step); }, ds = all('d'), Rs = all('R'), as = R => all('a').filter(a => a <= 2 * R);
/** 別の方法：座標から求めた面積 S（外積）で、abc/(2S) = 2R */
const area = (A, B, C) => Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2;
test('座標から測った辺・角と一致し、3つの比がどれも abc/2S＝2R（全目盛り・全R）', () => {
  let none = []; const seen = new Set();
  for (const R of Rs) for (const a of as(R)) for (const d of ds) { const r = m.tri(a, d, R), at = `R=${R} a=${a} d=${d}`; near(dist(r.B, r.C), a, 1e-9, at); seen.add(r.kind);
    if (r.kind === 'none') { none.push(`${a / R},${d}`); near(dist(r.A, r.C), 0, 1e-6, at); continue; }
    const A = measure(r.A, r.B, r.C), B = measure(r.B, r.C, r.A), C = measure(r.C, r.A, r.B), b = dist(r.C, r.A), c = dist(r.A, r.B);
    near(r.angA, A, 1e-6, at); near(r.angB, B, 1e-6, at); near(r.angC, C, 1e-6, at); near(A + B + C, 180, 1e-6, at); near(r.b, b, 1e-12); near(r.c, c, 1e-12);
    if (Math.min(b, c) > .01) { near(circum(r.A, r.B, r.C), R, 1e-6, at); near(a * b * c / 2 / area(r.A, r.B, r.C), 2 * R, 1e-6, at); }
    for (const [k, x] of [[a, A], [b, B], [c, C]]) near(k / Math.sin(x * D), 2 * R, 1e-6, at); assert.equal(r.kind, A < 90 - 1e-6 ? 'acute' : A > 90 + 1e-6 ? 'obtuse' : 'right', at); }
  assert.deepEqual([...new Set(none)].sort(), ['1,120', '2,0']); assert.equal(none.length, 2 * Rs.length); assert.equal(seen.size, 4); // a=R で d=120、a=2R で d=0 のときだけ A が C に重なる
});
test('A が A′ に来ると BA が直径で C が直角。A と A′ の角は等しいか和が180°で、sin A′=a/2R', () => { for (const R of Rs) for (const a of as(R)) if (a < 2 * R) { const r = m.tri(a, 0, R); near(dist(r.A, r.B), 2 * R, 1e-9); near(measure(r.C, r.A, r.B), 90, 1e-6); assert.ok(r.rightC); near(Math.sin(measure(r.P, r.B, r.C) * D), a / 2 / R, 1e-9);
  for (const d of ds) { const q = m.tri(a, d, R); if (q.kind !== 'none') { const x = measure(q.A, q.B, q.C), p = measure(q.P, q.B, q.C); near(q.kind === 'acute' ? x : 180 - x, p, 1e-6, `${a} ${d}`); } } } });
test('表：画面に出た辺と sin の値で割っても 2R になり、ボタンの結果も 2R。結論は3つ押したときだけ', () => {
  const val = x => +x.replace(/<[^>]*>|\\textcolor\{[^}]*\}|\\sin|\\fallingdotseq|[^\d.]/g, ''); let n = 0;
  for (const R of Rs) for (const a of as(R)) for (const d of ds) { const s = MA.fix(t, { ...MA.initState(t), a, d, R }), T = t.table(s, () => true), at = JSON.stringify(s); assert.equal(s.a, a); if (m.tri(a, d, R).kind === 'none') { assert.ok(T.rows.every(r => typeof r[2] === 'string')); continue; }
    for (const [x, y, z] of T.rows) { n++; near(val(x) / val(y) / 2 / R, 1, 1.1e-3, `${at} ${x} ${y}`); assert.equal(z.value, `$${2 * R}$`, at); } assert.match(T.note, new RegExp(`\\$${2 * R}\\$`)); assert.equal(t.table(s, k => k !== 'c').note, ''); }
  assert.ok(n > 10000);
});
test('R を小さくすると、a は直径 2R をこえない', () => { for (const R of Rs) for (const a of all('a')) { const s = MA.fix(t, { ...MA.initState(t), a, R }); assert.equal(s.a, Math.min(a, 2 * R)); assert.equal(s.R, R); } });
/** 別の方法：半直線の上を細かく歩き、C からの距離が a を横切る回数と、触れて離れる回数を数える */
const walk = (T, b, a, h = .0005) => { const C = [b * Math.cos(T * D), b * Math.sin(T * D)], f = x => dist(C, [x, 0]) - a, out = []; const x0 = 1e-4;
  for (let i = 0, p = f(x0); i < 50000; i++) { const x = x0 + (i + 1) * h, q = f(x); if (p * q < 0) out.push(x - h / 2); else if (Math.abs(q) < 1e-7 && f(x - h) > q && f(x + h) > q) { out.push(x); } p = q; } return out; };
const touch = (T, b, a) => { const C = [b * Math.cos(T * D), b * Math.sin(T * D)]; let lo = 0, hi = 30; for (let i = 0; i < 200; i++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; dist(C, [p, 0]) < dist(C, [q, 0]) ? hi = q : lo = p; } return lo > 1e-6 && Math.abs(dist(C, [lo, 0]) - a) < 1e-9 ? [lo] : null; };
const count = (T, b, a) => touch(T, b, a) || walk(T, b, a);
for (const T of [30, 150]) test(`三角形の個数と位置が距離の探索と一致 A=${T}°（境目を含む全目盛り）`, () => { for (const a of MA.range(1, 10, .5)) { const r = m.ssa(T, a), w = [...count(T, 8, a)].sort((x, y) => y - x); assert.equal(r.n, w.length, `a=${a}`);
  r.sols.forEach((q, i) => { near(q.c, w[i], 1e-3, `a=${a}`); const B = [q.c, 0], A = [0, 0]; near(dist(r.C, B), a, 1e-9); near(measure(B, r.C, A), q.B, 1e-5, `B a=${a}`); near(measure(A, B, r.C), T, 1e-6); near(a / Math.sin(T * D), 8 / Math.sin(q.B * D), 1e-6, `正弦定理 a=${a}`); }); } });
test('個数の境目は a=4 と a=8', () => { assert.deepEqual([3.5, 4, 4.5, 7.5, 8, 8.5].map(a => m.ssa(30, a).n).join(), '0,1,2,2,1,1'); assert.deepEqual([4, 8, 8.5].map(a => m.ssa(150, a).n).join(), '0,0,1'); });
/** 段階の証明：直径の端 D、直角、円周角を、座標から測った値と比べる */
test('段階1〜6：SD は直径で ∠SED=90°、sin D＝辺/2R。V の角は D と等しいか、和が180°（a・b・c、全目盛り）', () => { const seen = {};
  for (const R of Rs) for (const a of as(R)) for (const d of ds) { const r = m.tri(a, d, R); if (r.kind === 'none') continue; for (const k of 'abc') { const p = m.proof(r, k), at = `R=${R} a=${a} d=${d} ${k}`; seen[k + p.kind] = 1; near(dist(p.S, p.D), 2 * R, 1e-9, at); near(dist(p.D, [0, 0]), R, 1e-9, at); near(dist(p.S, p.E), p.len, 1e-9, at); near(measure(p.V, p.S, p.E), p.ang, 1e-6, at); near(((p.tD * D - Math.atan2(p.D[1], p.D[0])) / 2 / Math.PI + 1e3 + .5) % 1, .5, 1e-9, at);
    if (p.kind === 'right') { near(p.len, 2 * R, 1e-9, at); continue; } if (dist(p.E, p.D) < 1e-6 || p.len < .02) continue; near(measure(p.E, p.S, p.D), 90, 1e-5, at); const q = measure(p.D, p.S, p.E); near(Math.sin(q * D), p.len / 2 / R, 1e-9, at); near(p.kind === 'acute' ? p.ang - q : p.ang + q - 180, 0, 1e-6, at); } }
  assert.equal(Object.keys(seen).length, 9); });
test('段階3：A を円周にそって動かす途中も、∠BAC の大きさは同じ（鋭角・直角）。終わりは A′', () => { for (const R of [3, 5, 6]) for (const a of as(R)) for (const d of ds) { const r = m.tri(a, d, R); if (r.kind === 'none' || r.kind === 'obtuse') continue; for (const u of MA.range(0, 1, .05)) { const z = m.slide(r, u), at = `R=${R} a=${a} d=${d} u=${u}`; near(dist(z.p, [0, 0]), R, 1e-9, at); if (dist(z.p, r.B) > 1e-3 && dist(z.p, r.C) > 1e-3) near(measure(z.p, r.B, r.C), r.angA, 1e-5, at); if (u === 0) near(dist(z.p, r.A), 0, 1e-9, at); if (u === 1 && r.kind === 'acute') near(dist(z.p, r.P), 0, 1e-9, at); } } });
test('個数の段階：棒は長さ a のまま動き、終わりに C と B を結ぶ。届かないときは真下を向く', () => { for (const T of [30, 150]) for (const e of MA.range(1, 10, .5)) { const r = m.ssa(T, e), K = [8 * Math.cos(T * D), 4]; for (let i = 0; i < Math.max(1, r.n); i++) { for (const u of [0, .4, 1]) for (const v of [0, .3, 1]) for (const w of [0, .5, 1]) { const z = m.stick(r, u, v, w, i); near(dist(z.p, z.q), e, 1e-9); if (u === 1) near(dist(z.p, K), 0, 1e-9); } const z = m.stick(r, 1, 0, 1, i).q, B = r.n ? [[...count(T, 8, e)].sort((x, y) => y - x)[i], 0] : [K[0], 4 - e]; near(dist(z, B), 0, 1e-3, `${T} ${e}`); } if (r.n === 2) near(r.sols[0].B + r.sols[1].B, 180, 1e-9); } });
test('段階の説明が、角の種類・個数と合う', () => { const S = o => MA.stepsOf(t.params.find(p => p.type === 'step'), { ...MA.initState(t), ...o });
  for (const a of as(5)) for (const d of ds) { const L = S({ a, d }), r = m.tri(a, d, 5); assert.equal(L.length, 7); if (r.kind === 'none') continue; const A = measure(r.A, r.B, r.C); assert.equal(/180/.test(L[3]), A > 90 + 1e-6); assert.equal(/90\^/.test(L[3]), Math.abs(A - 90) < 1e-6); const RB = Math.abs(dist(r.C, r.A) - 10) < 1e-9; assert.equal(/CA/.test(L[6]), RB); assert.equal(/180/.test(L[6]), !RB && measure(r.B, r.C, r.A) > 90); }
  for (const k of [30, 150]) for (const e of MA.range(1, 10, .5)) { const L = S({ mode: 'ssa', k, e }), n = count(k, 8, e).length; assert.equal(L.length, 6); assert.match(L[2], n ? new RegExp(`${n}個`) : /0\$ 個/); }
});
/** 角A・Bと1辺aから、座標で三角形を作る（B=(0,0), C=(a,0)、2直線の交点） */
const build = (A, B, a) => { const C = 180 - A - B, t = a * Math.tan(C * D) / (Math.tan(B * D) + Math.tan(C * D)); return [[t, t * Math.tan(B * D)], [0, 0], [a, 0]]; };
test('練習1 R=7', () => { for (const B of [40, 80, 120]) { const p = build(30, B, 7); near(measure(p[0], p[1], p[2]), 30, 1e-8); near(circum(...p), 7, 1e-8); } });
test('練習2 b=2√6', () => { const p = build(60, 45, 6); near(dist(p[0], p[2]), 2 * sq(6), 1e-9); });
test('練習3 a=4√2, b=4', () => { const p = build(135, 30, 4 * sq(2)); near(measure(...p), 135, 1e-8); near(circum(...p), 4, 1e-8); near(dist(p[0], p[2]), 4, 1e-8); });
test('練習4 3√2<a<6 のときだけ2つ', () => { for (const a of [2, 3, 4.2, 3 * sq(2), 4.3, 5, 5.9, 6, 6.1, 8]) assert.equal(count(45, 6, a).length === 2, a > 3 * sq(2) + 1e-12 && a < 6, `a=${a}`); });
test('練習5 C=120°, 7√3, 8√3, 13√3', () => { const [a, b, c] = [7, 8, 13].map(k => k * sq(3)), x = (a * a + c * c - b * b) / (2 * a), A = [x, sq(c * c - x * x)], B = [0, 0], C = [a, 0]; near(dist(A, C), b, 1e-9); near(measure(C, A, B), 120, 1e-8); near(circum(A, B, C), 13, 1e-9); const s = [measure(A, B, C), measure(B, A, C), measure(C, A, B)].map(t => Math.sin(t * D)); near(s[0] / s[1], 7 / 8, 1e-9); near(s[1] / s[2], 8 / 13, 1e-9); });
