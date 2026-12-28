import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m3-mean-value');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：導関数の式を使わず、左右の差分商がそろう所だけを「接線の傾き」とし、傾きの差の符号変化を二分法で追う */
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const smooth = (f, x, h = 1e-5) => Math.abs((f(x + h) - f(x)) - (f(x) - f(x - h))) / h < 1e-2;
function bisect(f, a, b, n = 997) {
  const M = (f(b) - f(a)) / (b - a), g = x => slope(f, x) - M, out = [], e = (b - a) * 2e-4, X = i => a + e + (b - a - 2 * e) * i / n;
  for (let i = 0; i < n; i++) { let l = X(i), r = X(i + 1), gl = g(l); if (gl * g(r) > 0) continue; for (let k = 0; k < 40; k++) { const c = (l + r) / 2, v = g(c); if (gl * v <= 0) r = c; else { l = c; gl = v; } } const c = (l + r) / 2; if (smooth(f, c)) out.push(c); }
  return out;
}
const src = { cubic: x => x * x * x / 3 - x, exp: x => Math.E ** x, log: x => Math.log2(x) * Math.LN2, sqrt: x => x ** .5, abs: x => Math.max(x, -x) };
for (const k of Object.keys(src)) test(`解いた式の c が二分法の c と一致：${k}（b の全目盛り）`, () => {
  const { a, b0, b1 } = m.T[k];
  for (const b of MA.range(b0, b1, .1)) { const r = m.solve(k, b), z = bisect(src[k], a, b); assert.equal(r.cs.length, z.length, `個数 b=${b} ${r.cs} / ${z}`); r.cs.forEach((c, i) => { near(c, z[i], 1e-4, `b=${b}`); assert.ok(c > a && c < b); near(r.df(c), r.m, 1e-9); }); if (k !== 'abs') assert.ok(r.cs.length >= 1); }
});
test('境目：3次関数は b=1 で直線ABがBで接し、個数が2から1へ', () => { const r = m.solve('cubic', 1); near(r.df(1), r.m, 1e-12); assert.equal(r.cs.length, 1); assert.equal(m.solve('cubic', 1.1).cs.length, 2); assert.equal(m.solve('cubic', .9).cs.length, 1); });
test('差 F は両端で0、細かい刻みで調べた最大・最小が c（または角）の値と一致', () => { for (const k of Object.keys(src)) for (const b of MA.range(m.T[k].b0, m.T[k].b1, .1)) { const r = m.solve(k, b); near(r.F(r.a), 0, 1e-12); near(r.F(b), 0, 1e-12); let lo = 0, hi = 0; for (let i = 0; i <= 3000; i++) { const x = r.a + (b - r.a) * i / 3000, v = src[k](x) - (src[k](r.a) * (b - x) + src[k](b) * (x - r.a)) / (b - r.a); lo = Math.min(lo, v); hi = Math.max(hi, v); } near(lo, r.Fmin, 2e-3, `${k} ${b}`); near(hi, r.Fmax, 2e-3, `${k} ${b}`); } });
test('どの b でも、すべての c はスライダーの目盛りで「平行」と出る。|x| では出ない', () => { for (const k of Object.keys(src)) { const p = t.params.find(p => p.key === 'c_' + k); for (const b of MA.range(m.T[k].b0, m.T[k].b1, .1)) { const r = m.solve(k, b), hits = new Set(MA.range(p.min, p.max, p.step).filter(c => c < b - 1e-9).map(c => m.hit(r.cs, c)).filter(v => v !== null)); assert.equal(hits.size, r.cs.length, `${k} b=${b}`); } } });
test('c は b を超えない（b を小さくすると c も下がる）', () => { const s = MA.fix(t, { ...MA.initState(t), b_cubic: -1, c_cubic: 2 }); near(s.c_cubic, -1.05, 1e-9); });
test('表の2つの傾き：差分で求めた値と一致し、「平行」と出る目盛りでは同じ値になる', () => { for (const k of Object.keys(src)) { const p = t.params.find(p => p.key === 'c_' + k), { a, b0, b1 } = m.T[k]; for (const b of MA.range(b0, b1, .1)) for (const c of MA.range(p.min, p.max, p.step).filter(c => c < b - .02)) {
  const s = MA.fix(t, { ...MA.initState(t), f: k, ['b_' + k]: b, ['c_' + k]: c }), T = t.table(s, () => true), v = i => +T.rows[i][1].value.replace(/[約 $]/g, ''), h = m.hit(m.solve(k, b).cs, c); near(v(0), (src[k](b) - src[k](a)) / (b - a), 6e-4, `AB ${k} ${b}`);
  if (k === 'abs' && Math.abs(c) < 1e-9) { assert.equal(typeof T.rows[1][1], 'string'); continue; } near(v(1), slope(src[k], h ?? c), 6e-4, `接線 ${k} ${b} ${c}`); assert.equal(/等しい/.test(T.note), h !== null); if (h !== null) assert.equal(v(0), v(1)); } } });
test('段階2・3：直線 AB を平行にずらした直線は、c（|x| では角）でふれ、AB 間の曲線はすべて同じ側にある（b の全目盛り）', () => { for (const k of Object.keys(src)) for (const b of MA.range(m.T[k].b0, m.T[k].b1, .1)) { const r = m.solve(k, b), M = (src[k](b) - src[k](r.a)) / (b - r.a), pts = r.cs.length ? r.cs : [r.corner]; assert.ok(pts.length >= 1);
  for (const c of pts) { const h = src[k](c) - src[k](r.a) - M * (c - r.a), sg = Math.sign(h); assert.ok(sg !== 0, `${k} ${b}`); near(r.F(c), h, 1e-9); for (let i = 0; i <= 400; i++) { const x = r.a + (b - r.a) * i / 400, g = (src[k](r.a) + M * (x - r.a) + h - src[k](x)) * sg; assert.ok(g > -1e-9, `${k} b=${b} c=${c} x=${x}`); if (Math.abs(x - c) > .05 * (b - r.a)) assert.ok(g > 1e-6, 'ふれるのは1点'); } }
  if (pts.length === 2) assert.ok(r.F(pts[0]) * r.F(pts[1]) < 0, '上と下'); } });
test('段階：5つ。c の個数と値は最後の段階だけに出て、個数が二分法の個数と一致', () => { const p = t.params.find(q => q.type === 'step'); for (const k of Object.keys(src)) for (const b of MA.range(m.T[k].b0, m.T[k].b1, .1)) { const s = MA.fix(t, { ...MA.initState(t), f: k, ['b_' + k]: b }), L = p.steps(s), n = bisect(src[k], m.T[k].a, b).length; assert.equal(L.length, 5); assert.ok(n ? L[4].includes(`、${n}個`) : /ない/.test(L[4]), `${k} ${b}`);
  for (const st of [1, 2, 3, 3.5]) assert.equal(t.readout({ ...s, st }).length, 0); assert.equal((t.readout({ ...s, st: 4 })[0][1].match(/=|fallingdotseq/g) || []).length, n); assert.equal(t.table({ ...s, st: 3 }, () => true).rows.length, 1 + Math.max(1, n)); } });
test('練習1', () => { const z = bisect(x => x ** 3 - 2 * x, -1, 2); assert.equal(z.length, 1); near(z[0], 1, 1e-4); });
test('練習2', () => { const z = bisect(x => 1 / x, 2, 8); assert.equal(z.length, 1); near(z[0], 4, 1e-4); });
test('練習3', () => { for (let n = 1; n <= 200; n++) { let I = 0; for (let i = 0; i < 200; i++) I += 1 / (n + (i + .5) / 200) / 200; assert.ok(1 / (n + 1) < I && I < 1 / n); near(I, Math.log(n + 1) - Math.log(n), 1e-5); } });
test('練習4', () => { assert.equal(bisect(x => Math.abs(x - 1), 0, 3).length, 0); const z = bisect(x => Math.abs(x * x - 1), 0, 3); assert.equal(z.length, 1); near(z[0], 7 / 6, 1e-4); });
test('練習5', () => { for (const x of [1e3, 1e4, 1e5]) near(x * (Math.log(2 * x + 5) - Math.log(2 * x + 1)), 2, 4 / x, x); });
