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
  for (const a of AS) for (const w of WS) for (const al of LS) { const s = MA.fix(t, { ...MA.initState(t), mode: 'line', a, w, al, st: 4 }), T = t.table(s, () => true), r = m.cap(a, s.al, w); assert.ok(s.al + w <= 3); assert.equal(s.w, w); const v = integ(x => Math.abs(r.lin(x) - a * x * x), s.al, s.al + w); assert.equal(T.rows.length, 2); T.rows.forEach(q => near(val(q[1].value), v, 1e-4, JSON.stringify(s))); }
});
test('細い帯：S の変化は数値積分と一致し、横 h で割ると帯の縦の最小と最大の間。細くすると f(x) に近づく（全目盛り・段階の途中）', () => {
  assert.ok(Math.abs(m.width(0) - .3) < 1e-12 && Math.abs(m.width(1) - .03) < 1e-12);
  for (const x of MA.range(0, 3.7, .1)) { let old = 1e9; for (const q of MA.range(0, 1, .25)) { const h = m.width(q), r = m.strip(x, h), at = `${x} ${q}`; near(r.v, integ(fx, x, x + h, 400), 1e-6, at); near(r.box, fx(x) * h, 1e-9, at);
    let lo = 1e9, hi = -1e9; for (let i = 0; i <= 3000; i++) { const y = fx(x + h * i / 3000); lo = Math.min(lo, y); hi = Math.max(hi, y); } near(r.lo, lo, 1e-5, at); near(r.hi, hi, 1e-5, at); assert.ok(r.v / h >= lo - 1e-9 && r.v / h <= hi + 1e-9, at); const e = Math.abs(r.v / h - fx(x)); assert.ok(e < old + 1e-9 || x > 1.5 && x < 2, `近づく ${at}`); old = e; } assert.ok(old < .3, `${x} ${old}`); } });
test('面積を下へ移す途中：どの x でも縦の長さは |直線−放物線| のまま、最後は底が水平で左端が 0（全目盛り・途中）', () => { for (const a of AS) for (const w of WS) for (const al of LS) for (const u of [0, .3, .7, 1]) for (const v of [0, .5, 1]) { const o = m.move(a, al, w, -7, u, v), r = m.cap(a, al, w); let s = 0; const n = 200;
  for (let j = 0; j <= n; j++) { const x = al + w * j / n, [b, t] = o.at(x), g = Math.abs(a * x * x - r.m * x - r.n); near(t - b, g, 1e-9, '縦の長さ'); if (u === 1) near(b, -7, 1e-9, '底'); if (u === 0) near(b, Math.min(a * x * x, r.m * x + r.n), 1e-9, 'もとの場所'); s += (j && j < n ? 1 : .5) * (t - b) * w / n; } near(s, r.S, 2e-3, '面積'); if (v === 1) near(al + o.dx, 0, 1e-12, '左端'); if (v === 0) near(o.dx, 0, 1e-12, ''); } });
test('段階：説明は増減・符号と合い、答え（場合分け・幅の公式）は最後の段階だけ', () => { const p = t.params.find(x => x.type === 'step');
  for (const x of MA.range(0, 4, .1)) for (const st of [0, 1, 2, 3, 4, 5]) { const s = MA.fix(t, { ...MA.initState(t), x, st }), L = p.steps(s); assert.equal(L.length, 6); if (st > 0 && st < 5) assert.ok(s.x <= 3.7); else near(s.x, x, 1e-9, 'x'); assert.equal(/増える/.test(L[1]), integ(fx, s.x, s.x + .3) > 0, `${x}`); assert.equal(/なので負|下なので/.test(L[2]), fx(s.x) < -1e-9); assert.equal(t.cases(s).groups?.length === 0, st < 5); }
  for (const a of AS) for (const st of [0, 1, 2, 3, 4]) { const s = MA.fix(t, { ...MA.initState(t), mode: 'line', a, st }), L = p.steps(s); assert.equal(L.length, 5); assert.equal(t.table(s, () => true).rows.length, st < 4 ? 1 : 2); const [, d] = /=\\dfrac\{w\^3\}\{(\d+)\}\$/.exec(L[4]); near(1 / d, integ(x => Math.abs(a) * x * (1 - x), 0, 1), 1e-6, a); near(integ(x => Math.abs(a) * x * (3 - x), 0, 3), 27 / d, 1e-5, a); } });
test('練習1 定積分 0 と面積 8/3', () => { const g = x => x * x - 2 * x; near(integ(g, 0, 3), 0, 1e-5, '定積分'); near(integ(x => Math.abs(g(x)), 0, 3), 8 / 3, 1e-5, '面積'); });
test('練習2 面積 64/3', () => { const g = x => x + 6 - (2 * x * x - 3 * x), z = roots(g, -5.01, 5.02); near(z[0], -1, 1e-8, ''); near(z[1], 3, 1e-8, ''); near(integ(g, ...z), 64 / 3, 1e-4, ''); });
test('練習3 S の最小と S=0', () => { const s = x => integ(t => t * t - 4, 0, x, 2000); let b = [0, 0]; for (const x of MA.range(0, 6, .01)) { const v = s(x); if (v < b[1]) b = [x, v]; } near(b[0], 2, 1e-9, ''); near(b[1], -16 / 3, 1e-5, ''); near(s(2 * Math.sqrt(3)), 0, 1e-5, ''); });
test('練習4 面積 36 となる k=6', () => { const A = k => integ(x => Math.abs(k * x - x * x), 0, k, 2000); near(A(6), 36, 1e-3, ''); assert.deepEqual([...MA.range(.5, 12, .5)].filter(k => Math.abs(A(k) - 36) < 1e-2), [6]); });
test('練習5 (1,2) を通る直線の面積の最小は m=2 で 4/3', () => { let b = [0, 1e9]; for (const q of MA.range(-3, 7, .1)) { const g = x => q * (x - 1) + 2 - x * x, z = roots(g, -12.013, 12.027); assert.equal(z.length, 2); const v = integ(g, ...z); if (v < b[1]) b = [q, v]; } near(b[0], 2, 1e-9, ''); near(b[1], 4 / 3, 1e-5, ''); });
