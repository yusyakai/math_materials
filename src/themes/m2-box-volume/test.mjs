import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('m2-box-volume');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 展開した三次式（math.js は図形の量から計算している） */
const cubic = { sq: x => 4 * x ** 3 - 48 * x ** 2 + 144 * x, re: x => 4 * x ** 3 - 78 * x ** 2 + 360 * x };
/** 開区間 (a,b) を n 等分した内側の点の総当たり */
const best = (f, a, b, n) => { let v = -Infinity, x; for (let i = 1; i < n; i++) { const t = a + (b - a) * i / n, y = f(t); if (y > v) { v = y; x = t; } } return [x, v]; };
for (const [k, end, x0, v0] of [['sq', 6, 2, 128], ['re', 7.5, 3, 486]]) test(`容積・V'・最大 ${k}（全目盛りと両端）`, () => {
  const f = cubic[k];
  for (const x of MA.range(0, end, .1)) {
    const r = m.at(k, x), h = 1e-4; near(r.V, f(x), 1e-9, `V x=${x}`); near(r.d, (f(x + h) - f(x - h)) / (2 * h), 1e-5, `V' x=${x}`);
    assert.equal(r.end, x === 0 || x === end); if (r.end) near(r.V, 0, 1e-9, '端');
    assert.equal(r.c, r.end ? 3 : x < x0 ? 0 : x === x0 ? 1 : 2, `場合 x=${x}`);
    if (!r.end) near(r.base + r.side + 4 * x * x, r.A * r.B, 1e-9, '底面＋側面＋切り取り＝厚紙');
  }
  const [x, v] = best(f, 0, end, 7500); near(x, x0, 1e-9, '最大のx'); near(v, v0, 1e-9, '最大値'); near(m.roots(k)[0], x0, 1e-12, '解'); assert.ok(m.roots(k)[1] >= end); near(m.roots(k)[1], k === 'sq' ? 6 : 10, 1e-12, 'もう1つの解');
});
test('発問の数値', () => { const a = m.at('sq', 3), b = m.at('sq', 2), c = m.at('re', 2.5); assert.equal(a.V, 108); assert.equal(b.base, 64); assert.equal(b.side, 64); assert.equal(c.V, 475); assert.equal(m.at('re', 3).base, 162); assert.equal(m.at('re', 3).side, 162); });
const box = (A, B) => x => (A - 2 * x) * (B - 2 * x) * x;
test('練習1 18cmの正方形', () => { const [x, v] = best(box(18, 18), 0, 9, 9000); near(x, 3, 1e-9, 'x'); near(v, 432, 1e-9, 'V'); });
test('練習2 定義域つきの三次関数', () => { const f = x => x ** 3 - 6 * x ** 2 + 9 * x + 1, X = MA.range(0, 5, .001), Y = X.map(f), M = Math.max(...Y), L = Math.min(...Y); near(M, 21, 1e-9, '最大'); near(L, 1, 1e-6, '最小'); assert.deepEqual([...X.filter(x => Math.abs(f(x) - M) < 1e-9)], [5]); assert.deepEqual([...X.filter(x => Math.abs(f(x) - L) < 1e-9)], [0, 3]); });
test('練習3 16×10 の厚紙', () => { const [x, v] = best(box(16, 10), 0, 5, 5000); near(x, 2, 1e-9, 'x'); near(v, 144, 1e-9, 'V'); });
test('練習4 円錐に内接する円柱', () => { /* 円錐の母線 (6,0)-(0,9) を動く点 P が円柱の上の角 */
  let v = 0, R, H; for (let i = 1; i < 3000; i++) { const t = i / 3000, r = 6 * (1 - t), h = 9 * t, w = r * r * h; if (w > v) { v = w; R = r; H = h; } } near(R, 4, 1e-9, 'r'); near(H, 3, 1e-9, 'h'); near(v, 48, 1e-9, 'V/π'); });
test('練習5 表面積108の箱', () => { /* 高さ h から底の1辺を二分法で求める */
  const side = h => { let a = 0, b = 20; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (c * c + 4 * c * h > 108) b = c; else a = c; } return a; }; const [h, v] = best(h => side(h) ** 2 * h, 0, 20, 20000); near(h, 3, 1e-9, 'h'); near(side(h), 6, 1e-9, 'x'); near(v, 108, 1e-9, 'V'); });
