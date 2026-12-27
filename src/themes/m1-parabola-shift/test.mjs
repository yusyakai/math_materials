import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('m1-parabola-shift');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const AS = [-2, -1, -.5, .5, 1, 2], R = MA.range(-3, 3, .5), U = MA.range(-1.5, 1.5, .5);
const PR = MA.range(-4, 4, .5);
/** 3点の値から係数を決める（展開を使わない） */
const fit = f => { const [l, o, r] = [f(-1), f(0), f(1)]; return [(l + r) / 2 - o, (r - l) / 2, o]; };
/** 三分探索で頂点を探す（平方完成を使わない） */
const top = (f, s) => { let l = -20, h = 20; for (let i = 0; i < 200; i++) { const a = l + (h - l) / 3, b = h - (h - l) / 3; s * f(a) < s * f(b) ? h = b : l = a; } return [(l + h) / 2, f((l + h) / 2)]; };
test('もとの点を実際に移した点が、頂点の形・展開した式の両方にのる（全目盛り）', () => {
  for (const a of AS) for (const p of PR) for (const q of R) { const [A, B, C] = m.expand(a, p, q);
    for (const u of [...U, ...m.marks(a)]) { const { from, to } = m.move(a, p, q, u); near(from[1], a * u * u, 'もとの点'); near(to[0] - from[0], p, '横のずれ'); near(to[1] - from[1], q, '縦のずれ'); near(m.value(a, p, q, to[0]), to[1], '頂点の形'); near(A * to[0] ** 2 + B * to[0] + C, to[1], '展開'); } }
});
test('展開の係数が3点の値から決めた係数と一致し、平方完成で p, q に戻る', () => {
  for (const a of AS) for (const p of PR) for (const q of R) { const e = m.expand(a, p, q); fit(x => m.value(a, p, q, x)).forEach((v, i) => near(e[i], v, '係数')); const v = m.vertex(...e); near(v.p, p, 'p'); near(v.q, q, 'q'); }
});
test('b, c を動かしたときの頂点が探索と一致し、y=-ax²+c の上にある', () => {
  for (const a of AS) for (const b of R) for (const c of R) { const f = x => a * x * x + b * x + c, [x, y] = top(f, Math.sign(a)), v = m.vertex(a, b, c); near(v.p, x, '頂点x', 1e-5); near(v.q, y, '頂点y', 1e-8); near(m.path(a, c)(x), y, '通り道', 1e-4); near(f(x - 1), f(x + 1), '軸で対称', 1e-4); }
});
test('c を動かすと上下だけ、b を動かしても (0, c) は動かない', () => { for (const a of AS) for (const b of R) { const v = m.vertex(a, b, 0); for (const c of R) { const w = m.vertex(a, b, c); near(w.p, v.p, '横'); near(w.q - v.q, c, '縦'); near(m.value(a, w.p, w.q, 0), c, 'y切片'); } } });
test('練習1', () => [-2, 0, 1, 3].forEach(u => { const X = u - 3, Y = 2 * u * u + 1; near(2 * (X + 3) ** 2 + 1, Y, '頂点の形'); near(2 * X * X + 12 * X + 19, Y, '展開'); }));
test('練習2', () => { const f = x => -x * x + 6 * x - 5, [x, y] = top(f, -1); near(x, 3, '軸', 1e-5); near(y, 4, '頂点'); near(f(1), 0, '共有点'); near(f(5), 0, '共有点'); });
test('練習3', () => [-2, 0, 1, 4].forEach(x => near((x - 3) ** 2 + 2 * (x - 3) + 5, x * x - 4 * x + 1 + 7, '移した点')));
test('練習4', () => { [-2, 0, 1, 4].forEach(u => near((u + 1) ** 2 - 4, u * u + 2 * u - 3, '移した点')); });
test('練習5', () => { const d = k => { const [x, y] = top(t => t * t + 2 * k * t + 3, 1); return y - 2 * x; }; assert.deepEqual([...MA.range(-10, 10, .5)].filter(k => Math.abs(d(k)) < 1e-4), [-1, 3]); for (const k of [-2, -1, 0, 3]) { const [x, y] = top(t => t * t + 2 * k * t + 3, 1); near(y, -x * x + 3, '曲線', 1e-4); } });
