import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t } = load('mA-ceva-menelaus');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), vs = [1, 2, 3, 4, 5];
/** 別の方法：座標で直線の交点を連立方程式から求め、長さを測る */
const meet = (p, q, r, s) => { const a = q[0] - p[0], b = q[1] - p[1], c = s[0] - r[0], d = s[1] - r[1], D = a * d - b * c; if (Math.abs(D) < 1e-9) return null; const k = ((r[0] - p[0]) * d - (r[1] - p[1]) * c) / D; return [p[0] + k * a, p[1] + k * b]; };
const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), same = (p, q, s) => { near(p[0], q[0], s); near(p[1], q[1], s); };
const on = (p, q, a, b) => [p[0] + (q[0] - p[0]) * a / (a + b), p[1] + (q[1] - p[1]) * a / (a + b)];
const area = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
const measured = (P, Q, R, A = m.A, B = m.B, C = m.C) => [len(B, P) / len(P, C), len(C, Q) / len(Q, A), len(A, R) / len(R, B)];
test('チェバ：全目盛りで、2直線の交点 O と R、測った比、面積の比が一致し、積が1', () => { for (const p of vs) for (const q of vs) {
  const r = m.ceva(p, q), s = `p=${p} q=${q}`, P = on(m.B, m.C, p, 6 - p), Q = on(m.C, m.A1, q, 6 - q), O = meet(m.A1, P, m.B, Q), R = meet(m.C, O, m.A1, m.B);
  same(r.P, P, s); same(r.Q, Q, s); same(r.O, O, s); same(r.R, R, s);
  const k = measured(P, Q, R, m.A1); k.forEach((v, i) => near(r.ratios[i][0] / r.ratios[i][1], v, s)); near(k[0] * k[1] * k[2], 1, s);
  const T = area(m.A1, m.B, m.C), { OAB, OBC, OCA } = r.area, u = T / (OAB + OBC + OCA); near(area(O, m.A1, m.B), OAB * u, s); near(area(O, m.B, m.C), OBC * u, s); near(area(O, m.C, m.A1), OCA * u, s);
} });
test('メネラウス：全目盛りで P・測った比が一致し積が1。平行は q+r=6 のときだけ。P は枠の中', () => { let par = 0; for (const r of vs) for (const q of vs) {
  const z = m.mene(r, q), s = `r=${r} q=${q}`, R = on(m.A, m.B, r, 6 - r), Q = on(m.C, m.A, q, 6 - q), P = meet(Q, R, m.B, m.C);
  same(z.Q, Q, s); same(z.R, R, s); assert.equal(z.none, P === null, s); assert.equal(z.none, q + r === 6, s);
  if (z.none) { par++; assert.equal(z.P, null); assert.equal(z.ratios[0], null); near(len(m.C, Q) / len(Q, m.A) * len(m.A, R) / len(R, m.B), 1, s); continue; }
  same(z.P, P, s); assert.ok(P[0] >= -6 - 1e-9 && P[0] <= 12 + 1e-9, s); assert.ok(z.side === 'C' ? P[0] > 6 : P[0] < 0, s);
  const k = measured(P, Q, R); k.forEach((v, i) => near(z.ratios[i][0] / z.ratios[i][1], v, s)); near(k[0] * k[1] * k[2], 1, s);
  const [V, W] = z.side === 'C' ? [m.C, m.B] : [m.B, m.C]; same(z.D, meet(V, [V[0] + Q[0] - R[0], V[1] + Q[1] - R[1]], m.A, W), s + ' D'); near(len(m.A, z.D) + len(z.D, W), len(m.A, W), s + ' D は辺の上');
  if (z.side === 'C') { near(k[0], len(m.B, R) / len(R, z.D), s); near(k[1], len(z.D, R) / len(R, m.A), s); } else { near(k[0], len(z.D, Q) / len(Q, m.C), s); near(k[2], len(m.A, Q) / len(Q, z.D), s); }
} assert.equal(par, 5); });
test('表：ボタンの答えが、座標で測った比と、その3つの積に一致（平行のときはボタンなし）', () => { for (const a of vs) for (const b of vs) for (const mode of ['ceva', 'mene']) { const s = mode === 'ceva' ? { mode, p: a, q: b } : { mode, r: a, q: b }, T = t.table(s, () => true), z = mode === 'ceva' ? m.ceva(a, b) : m.mene(a, b);
  if (mode === 'mene' && a + b === 6) { assert.equal(T.rows.length, 1); assert.match(T.note, /parallel/); continue; } const k = measured(z.P, z.Q, z.R, mode === 'ceva' ? m.A1 : m.A), [x, y] = T.rows[1][0].value.match(/\d+/g); near(x / y, mode === 'ceva' ? k[2] : k[0], `${mode} ${a},${b}`); assert.equal(T.rows[2][0].value, '$1$'); near(k[0] * k[1] * k[2], 1, '積'); } });
test('比は約分ずみの正の整数', () => { for (const a of vs) for (const b of vs) for (const x of [...m.ceva(a, b).ratios, ...m.mene(a, b).ratios].filter(Boolean)) { assert.ok(x.every(v => Number.isInteger(v) && v > 0)); for (let g = 2; g <= 36; g++) assert.ok(x[0] % g || x[1] % g, String(x)); } });
test('代表の値', () => {
  const v = x => x[0] / x[1]; near(v(m.ceva(2, 2).ratios[2]), 4, 'a'); near(v(m.ceva(4, 2).ratios[2]), 1, 'b');
  assert.equal(m.mene(4, 2).none, true); assert.equal(m.mene(3, 2).side, 'C'); assert.equal(m.mene(5, 2).side, 'B');
  near(v(m.mene(3, 2).ratios[0]), 2, 'c'); near(v(m.ceva(4, 2).ratios[0]), 2, 'd'); near(v(m.ceva(4, 2).ratios[2]), v(m.mene(3, 2).ratios[2]), 'e');
});
const A = [2, 7], B = [-1, 0], C = [8, 1];
test('練習1', () => { const P = on(B, C, 3, 4), Q = on(C, A, 2, 5), R = meet(C, meet(A, P, B, Q), A, B); near(len(A, R) / len(R, B), 10 / 3, 'AR/RB'); });
test('練習2', () => { const P = [C[0] + (C[0] - B[0]) * 2 / 3, C[1] + (C[1] - B[1]) * 2 / 3], R = on(A, B, 2, 3), Q = meet(P, R, C, A); near(len(B, C) / len(C, P), 1.5, 'BC:CP'); near(len(C, Q) / len(Q, A), 3 / 5, 'CQ/QA'); });
test('練習3', () => { const R = on(A, B, 3, 2), Q = on(A, C, 2, 1), O = meet(B, Q, C, R), P = meet(A, O, B, C); near(len(B, P) / len(P, C), 4 / 3, 'BP/PC'); near(len(A, O) / len(O, P), 7 / 2, 'AO/OP'); near(area(O, B, C) / area(A, B, C), 2 / 9, '面積'); });
/** 内心を角の二等分ベクトルの交点から求める */
const bis = (v, p, q) => [0, 1].map(i => (p[i] - v[i]) / len(v, p) + (q[i] - v[i]) / len(v, q)), add = (p, u) => [p[0] + u[0], p[1] + u[1]];
const foot = (x, p, q) => { const d = [q[0] - p[0], q[1] - p[1]], k = ((x[0] - p[0]) * d[0] + (x[1] - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return [p[0] + k * d[0], p[1] + k * d[1]]; };
test('練習4 内接円の接点への3直線は1点で交わる', () => { const I = meet(A, add(A, bis(A, B, C)), B, add(B, bis(B, C, A))), P = foot(I, B, C), Q = foot(I, C, A), R = foot(I, A, B), O = meet(A, P, B, Q); near(area(C, O, R), 0, '共点', 1e-9); const k = measured(P, Q, R, A, B, C); near(k[0] * k[1] * k[2], 1, '積'); near(len(A, R), len(A, Q), '接線'); });
test('練習5 外角と内角の二等分線の3交点は一直線上', () => { const e = bis(A, B, C), P = meet(A, add(A, [-e[1], e[0]]), B, C), Q = meet(B, add(B, bis(B, C, A)), C, A), R = meet(C, add(C, bis(C, A, B)), A, B); assert.ok(len(A, B) !== len(A, C)); near(area(P, Q, R), 0, '共線', 1e-7); near(len(B, P) / len(P, C), len(A, B) / len(A, C), '外角'); });
