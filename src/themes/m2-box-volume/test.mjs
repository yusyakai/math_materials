import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-box-volume');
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
test('折り上げる途中：側面の辺の長さは変わらず、始めは厚紙の上、終わりは角がぴったり合う高さ x の箱（全目盛り）', () => { const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [k, A, B] of [['sq', 12, 12], ['re', 24, 15]]) for (const x of MA.range(.1, B / 2 - .1, .1)) for (const th of [0, .4, .9, 1.3, Math.PI / 2]) { const F = m.flaps(k, x, th), p = A - 2 * x, q = B - 2 * x; [q, p, p, q].forEach((L, i) => { near(D(F[i][0], F[i][1]), L, 1e-9, '底の辺'); near(D(F[i][2], F[i][3]), L, 1e-9, '上の辺'); near(D(F[i][1], F[i][2]), x, 1e-9, '高さの辺'); near(D(F[i][0], F[i][3]), x, 1e-9, '高さの辺'); near(D(F[i][0], F[i][2]), Math.hypot(L, x), 1e-9, '直角'); });
    const all = F.flat(); if (th === 0) { near(Math.max(...all.map(v => v[0])) - Math.min(...all.map(v => v[0])), A, 1e-9, '厚紙の横'); near(Math.max(...all.map(v => v[1])) - Math.min(...all.map(v => v[1])), B, 1e-9, '厚紙の縦'); assert.ok(all.every(v => Math.abs(v[2]) < 1e-12)); }
    if (th === Math.PI / 2) { const T = F.flatMap(f => f.slice(2)); T.forEach(v => { near(v[2], x, 1e-9, '高さ'); assert.equal(T.filter(w => D(v, w) < 1e-9).length, 2, '角が合う'); }); } } });
test('段階の式：画面に書いた V・展開した式・微分した式・定義域が、箱の寸法と差の商から求めた値に一致', () => { const p = t.params.find(x => x.type === 'step');
  const ev = (T, x) => Function('x', 'return ' + T.replace(/(\d|x|\))(?=[x(])/g, '$1*').replace(/\^/g, '**'))(x);
  for (const [k, A, B] of [['sq', 12, 12], ['re', 24, 15]]) { const L = p.steps({ k }), V = /=([x(][^$]*)\$。/.exec(L[2])[1], P = /\$V=([^$]*)\$/.exec(L[3])[1], D = /V'=([^$]*)\$/.exec(L[3])[1], e = +/<x<([\d.]+)\$/.exec(L[2])[1], x0 = +/だから \$x=([\d.]+)\$ で最大/.exec(L[4])[1]; near(e, B / 2, 1e-12, '定義域'); assert.equal(L.length, 5);
    for (const x of MA.range(0, e, .25)) { const w = (A - 2 * x) * (B - 2 * x) * x, h = 1e-4, g = z => (A - 2 * z) * (B - 2 * z) * z; near(ev(V, x), w, 1e-9, V); near(ev(P, x), w, 1e-9, P); near(ev(D, x), (g(x + h) - g(x - h)) / 2 / h, 1e-5, D); } near(best(box(A, B), 0, e, 7500)[0], x0, 1e-9, '最大');
    for (const st of [0, 1, 1.5, 2, 3, 4]) { const s = { k, x: x0, y: x0, st }; assert.equal(t.readout(s).length, st < 1.01 ? 0 : st < 2.01 ? 1 : 2); assert.equal(/最大/.test(JSON.stringify(t.readout(s))), st > 3); assert.equal(!t.cases(s).groups, st > 3); } } });
