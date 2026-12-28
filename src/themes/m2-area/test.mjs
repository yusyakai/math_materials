import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-area');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：中点則の数値積分（原始関数も公式も使わない） */
const integ = (g, a, b, n = 4000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += g(a + (i + .5) * h); return s * h; };
/** 別の方法：符号の変わり目を刻みで探し、二分法で交点を出す */
const roots = (g, lo, hi, n = 4001) => { const r = []; for (let i = 0; i < n; i++) { let a = lo + (hi - lo) * i / n, b = lo + (hi - lo) * (i + 1) / n; if (g(a) * g(b) < 0) { for (let j = 0; j < 60; j++) { const c = (a + b) / 2; g(a) * g(c) <= 0 ? b = c : a = c; } r.push((a + b) / 2); } } return r; };
const fx = x => 3 * x * x - 12 * x + 9;
test('積み上がり：定積分・面積が数値積分と一致（全目盛り・全開始位置）', () => {
  for (const a of [0, 1, 2]) for (const x of MA.range(a, 4, .1)) {
    near(m.S(a, x), integ(fx, a, x), 1e-5, `S a=${a} x=${x}`); near(m.area(a, x), integ(t => Math.abs(fx(t)), a, x), 1e-4, `面積 a=${a} x=${x}`);
    near(m.parts(a, x).reduce((t, p) => t + p.v, 0), m.S(a, x), 1e-9, '部分の和');
  }
});
test('S の増え方が f(x)：差分商と一致し、符号と増減も一致', () => {
  for (const x of MA.range(0, 4, .1)) { const h = 1e-4; near((integ(fx, 0, x + h) - integ(fx, 0, x - h)) / (2 * h), m.f(x), 2e-2, x); assert.equal(m.sign(x), Math.abs(x - 1) < 1e-9 || Math.abs(x - 3) < 1e-9 ? 0 : x < 1 || x > 3 ? 1 : -1); }
});
test('図の要の値：S(1)=4, S(3)=0, S(4)=4、面積は 8, 12', () => { near(m.S(0, 1), 4, 1e-9, ''); near(m.S(0, 3), 0, 1e-9, ''); near(m.S(0, 4), 4, 1e-9, ''); near(m.area(0, 3), 8, 1e-9, ''); near(m.area(0, 4), 12, 1e-9, ''); assert.equal(m.area(1, 1), 0); });
const AS = [1, .5, -1], WS = MA.range(1, 4, .5), LS = MA.range(-3, 2, .5);
test('放物線と直線：直線は2点を通り、交点は二分法、面積は数値積分と一致（全目盛り）', () => {
  for (const a of AS) for (const w of WS) for (const al of LS) { const r = m.cap(a, al, w), g = x => a * x * x - r.m * x - r.n, z = roots(g, -7.013, 9.029), id = `a=${a} α=${al} w=${w}`;
    // 直線は、2点の座標から傾きを求め直したものと一致
    const [p, q] = [a * al * al, a * (al + w) ** 2]; near(r.m, (q - p) / w, 1e-9, id); near(r.lin(al), p, 1e-9, id); near(r.lin(al + w), q, 1e-9, id);
    assert.equal(z.length, 2, id); near(z[0], al, 1e-7, id); near(z[1], al + w, 1e-7, id); near(r.S, integ(x => Math.abs(g(x)), z[0], z[1]), 1e-4, id); }
});
test('底をそろえた図：どの x でも縦の長さがもとの部分と同じで、形は α によらない', () => { for (const a of AS) for (const w of WS) for (const al of LS) { const r = m.cap(a, al, w), o = m.cap(a, 0, w); for (let j = 0; j <= 16; j++) { const x = al + w * j / 16; near(r.h(x), Math.abs(r.lin(x) - r.par(x)), 1e-9, `${a} ${al} ${w}`); near(r.h(x), o.h(w * j / 16), 1e-9, '形'); } near(integ(r.h, al, al + w), r.S, 1e-4, '面積'); } });
test('幅2倍で面積8倍', () => { for (const w of [1, 1.5, 2]) near(m.cap(1, 0, 2 * w).S / m.cap(1, -1, w).S, 8, 1e-9, w); });
/** 画面の文字から数を取り出す */
const val = x => { const q = /(-?)\\frac\{(\d+)\}\{(\d+)\}/.exec(x); return q ? (q[1] ? -1 : 1) * q[2] / q[3] : +x.replace(/\$|\\textcolor\{[^}]*\}|[{}]/g, ''); };
test('表：ボタンの値が数値積分と一致（全目盛り）', () => {
  for (const x of MA.range(0, 4, .1)) { const T = t.table(MA.fix(t, { ...MA.initState(t), x }), () => true); near(val(T.rows[0][1].value), integ(fx, 0, x), 1e-5, x); near(val(T.rows[1][1].value), integ(u => Math.abs(fx(u)), 0, x), 1e-4, x); }
  for (const a of AS) for (const w of WS) for (const al of LS) { const s = MA.fix(t, { ...MA.initState(t), mode: 'line', a, w, al }), T = t.table(s, () => true), r = m.cap(a, s.al, w); assert.ok(s.al + w <= 3); assert.equal(s.w, w); const v = integ(x => Math.abs(r.lin(x) - a * x * x), s.al, s.al + w); T.rows.forEach(q => near(val(q[1].value), v, 1e-4, JSON.stringify(s))); }
});
test('練習1 定積分 0 と面積 8/3', () => { const g = x => x * x - 2 * x; near(integ(g, 0, 3), 0, 1e-5, '定積分'); near(integ(x => Math.abs(g(x)), 0, 3), 8 / 3, 1e-5, '面積'); });
test('練習2 面積 64/3', () => { const g = x => x + 6 - (2 * x * x - 3 * x), z = roots(g, -5.01, 5.02); near(z[0], -1, 1e-8, ''); near(z[1], 3, 1e-8, ''); near(integ(g, ...z), 64 / 3, 1e-4, ''); });
test('練習3 S の最小と S=0', () => { const s = x => integ(t => t * t - 4, 0, x, 2000); let b = [0, 0]; for (const x of MA.range(0, 6, .01)) { const v = s(x); if (v < b[1]) b = [x, v]; } near(b[0], 2, 1e-9, ''); near(b[1], -16 / 3, 1e-5, ''); near(s(2 * Math.sqrt(3)), 0, 1e-5, ''); });
test('練習4 面積 36 となる k=6', () => { const A = k => integ(x => Math.abs(k * x - x * x), 0, k, 2000); near(A(6), 36, 1e-3, ''); assert.deepEqual([...MA.range(.5, 12, .5)].filter(k => Math.abs(A(k) - 36) < 1e-2), [6]); });
test('練習5 (1,2) を通る直線の面積の最小は m=2 で 4/3', () => { let b = [0, 1e9]; for (const q of MA.range(-3, 7, .1)) { const g = x => q * (x - 1) + 2 - x * x, z = roots(g, -12.013, 12.027); assert.equal(z.length, 2); const v = integ(g, ...z); if (v < b[1]) b = [q, v]; } near(b[0], 2, 1e-9, ''); near(b[1], 4 / 3, 1e-5, ''); });
