import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('m1-trig-ratio');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const all = [...MA.range(0, 180, 5)], rs = [...MA.range(1, 2.4, .1)];
/** 別の方法：三角関数を使わず、半円の弧の中点を求める操作（座標の足し算と平方根）だけで角 d° の点を求める */
const byBisect = d => { let lo = 0, hi = 180, A = [1, 0], B = [-1, 0]; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; let M = i ? [A[0] + B[0], A[1] + B[1]] : [0, 1]; const l = Math.sqrt(M[0] ** 2 + M[1] ** 2); M = [M[0] / l, M[1] / l]; if (mid <= d) { lo = mid; A = M; } else { hi = mid; B = M; } } return A; };
test('点Pの座標と三角比が、弧の二等分で求めた点と一致（全目盛り・全半径）', () => {
  for (const d of all) { const [x, y] = byBisect(d), q = m.ratio(d); near(q.cos.v, x, 1e-9, `cos${d}`); near(q.sin.v, y, 1e-9, `sin${d}`);
    if (d === 90) assert.equal(q.tan.v, null); else near(q.tan.v, y / x, 1e-6, `tan${d}`);
    for (const r of rs) { const P = m.point(d, r); near(P[0] ** 2 + P[1] ** 2, r * r, 1e-9, 'Pは半円上'); assert.ok(P[1] >= 0); near(P[1] / r, y, 1e-9, '比はrによらない'); near(P[0] / r, x, 1e-9, '比はrによらない'); } }
});
test('√で書いた値が数値と一致', () => { let n = 0; for (const d of all) { const q = m.ratio(d), chk = (c, den) => { if (c.sq !== undefined) { n++; near(c.sg * Math.sqrt(c.sq / den), c.v, 1e-12, d); } }; chk(q.sin, 4); chk(q.cos, 4); chk(q.tan, 3); } assert.equal(n, 9 + 9 + 8); });
test('180°−θ：sin は同じ、cos・tan は符号が逆', () => { for (const d of all) { const [x, y] = byBisect(d), q = m.ratio(180 - d); near(q.sin.v, y, 1e-9, d); near(q.cos.v, -x, 1e-9, d); if (d !== 90) near(q.tan.v, -y / x, 1e-6, d); } });
/** 別の方法：1°刻みの全部の角を調べて、方程式に合う角を数える */
const scan = f => [...MA.range(0, 180, 1)].filter(d => Math.abs(f(...byBisect(d))) < 1e-9);
test('sinθ=k, cosθ=k の解が総当たりと一致', () => { for (let n = -4; n <= 4; n++) { const k = m.kOf(n); assert.deepEqual([...m.solveCos(n)], scan(x => x - k), `cos ${n}`); assert.deepEqual([...m.solveSin(n)], scan((x, y) => y - k), `sin ${n}`); } });
test('鋭角・直角・鈍角の分類は cos の符号と一致', () => { for (const d of all) { const x = byBisect(d)[0], k = m.kind(d); assert.equal(k < 2 ? 1 : k === 2 ? 0 : -1, Math.abs(x) < 1e-9 ? 0 : Math.sign(x)); } });
test('練習1 P(-3,4)', () => { const r = Math.sqrt((-3) ** 2 + 4 ** 2), d = Math.acos(-3 / r); assert.equal(r, 5); near(Math.sin(d), 4 / 5, 1e-12, 'sin'); near(Math.cos(d), -3 / 5, 1e-12, 'cos'); near(Math.tan(d), -4 / 3, 1e-12, 'tan'); });
test('練習2 160°の三角比', () => { const [x, y] = byBisect(160), [u, v] = byBisect(20); near(v, .3420, 5e-5, 'sin20'); near(u, .9397, 5e-5, 'cos20'); near(y, .3420, 5e-5, 'sin'); near(x, -.9397, 5e-5, 'cos'); near(y / x, -.364, 5e-4, 'tan'); near(.3420 / .9397, .364, 5e-4, '割り算'); });
test('練習3 方程式', () => { assert.deepEqual(scan((x, y) => 2 * y - Math.sqrt(3)), [60, 120]); assert.deepEqual(scan(x => Math.SQRT2 * x + 1), [135]); assert.deepEqual([...MA.range(0, 180, 1)].filter(d => d !== 90 && Math.abs(Math.sqrt(3) * Math.tan(d * Math.PI / 180) + 1) < 1e-9), [150]); });
test('練習4 鈍角で sin=5/13', () => { let lo = 90, hi = 180; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; Math.sin(c * Math.PI / 180) > 5 / 13 ? lo = c : hi = c; } const t = lo * Math.PI / 180; near(Math.cos(t), -12 / 13, 1e-9, 'cos'); near(Math.tan(t), -5 / 12, 1e-9, 'tan'); });
test('練習5 β=4α となる2つの解', () => { const h = []; for (const a of MA.range(0, 89, 1)) for (const b of MA.range(a + 1, 180, 1)) if (b === 4 * a && Math.abs(byBisect(a)[1] - byBisect(b)[1]) < 1e-9) h.push([a, b]); assert.deepEqual(h, [[36, 144]]); near(byBisect(36)[0] + byBisect(144)[0], 0, 1e-9, '和'); });
