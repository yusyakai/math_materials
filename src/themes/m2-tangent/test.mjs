import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-tangent');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const as = [...MA.range(-1.5, 1.5, .1)], hs = [...MA.range(-1, 1, .01)];
// 別の方法：約分した後の式（手計算で展開したもの）
const G = { sq: x => x * x, cap: x => 4 - x * x, cub: x => x * (x * x - 3), half: x => x * x * x / 2 };
const reduced = { sq: (a, h) => 2 * a + h, cap: (a, h) => -2 * a - h, cub: (a, h) => 3 * a * a - 3 + 3 * a * h + h * h, half: (a, h) => (3 * a * a + 3 * a * h + h * h) / 2 };
/** 微分係数を差の商だけから求める：右側と左側を別々に、h を半分にしながら外挿する */
const oneSided = (f, a, sg) => { const q = h => (f(a + sg * h) - f(a)) / (sg * h); let r = Array.from({ length: 5 }, (_, i) => q(.5 / 2 ** i)); for (let k = 1; r.length > 1; k++) r = r.slice(1).map((v, i) => (2 ** k * v - r[i]) / (2 ** k - 1)); return r[0]; };
for (const k of Object.keys(G)) {
  test(`${k} 平均変化率：差の商と約分後の式が全目盛りで一致、h=0 は「決まらない」`, () => { for (const a of as) for (const h of hs) { const r = m.rate(k, a, h); if (h === 0) assert.equal(r, null); else near(r, reduced[k](a, h), 1e-9, `a=${a} h=${h}`); } });
  test(`${k} 微分係数：右側・左側の極限（差の商の外挿）がどちらも f'(a) と一致`, () => { for (const a of as) for (const sg of [1, -1]) near(oneSided(G[k], a, sg), m.df(k, a), 1e-9, `a=${a} ${sg}`); });
  test(`${k} 接線：曲線との差が (x-a)^2 で割り切れる`, () => {
    for (const a of as) { const { m: p, b } = m.tangent(k, a), cs = [...m.F[k]], n = cs.length; cs[n - 2] -= p; cs[n - 1] -= b;
      for (let i = 0; i < 2; i++) { let r = 0; const q = cs.map(c => r = r * a + c); near(q.pop(), 0, 1e-9, `余り a=${a}`); cs.length = 0; cs.push(...q); } } });
  test(`${k} 虫めがね：A と B がいつも枠の中、縦横の比は元の図と同じ`, () => { const V = t.plots[0].view({ fn: k }), W = V.x[1] - V.x[0], H = V.y[1] - V.y[0]; for (const a of as) for (const h of hs) { const L = m.lens(k, a, h, W, H); for (const x of [a, a + h]) assert.ok(x >= L.x[0] && x <= L.x[1] && G[k](x) >= L.y[0] && G[k](x) <= L.y[1]); near((L.y[1] - L.y[0]) / (L.x[1] - L.x[0]), H / W, 1e-6, '比'); assert.ok(L.zoom > 1 && isFinite(L.zoom), `倍率 ${L.zoom}`); } });
}
test('表示：h=0 で決まらないと示し、全目盛りで NaN が出ない', () => { for (const fn of Object.keys(G)) for (const a of as) for (const h of [-1, -.01, 0, .01, 1]) { const r = JSON.stringify(t.readout({ fn, a, h, v: 'zoom', d: false })); assert.ok(!/NaN|Infinity|undefined/.test(r)); assert.equal(r.includes('決まらない'), h === 0); } });
test('発問3 x=0.5 での曲線と接線の縦のずれは h が 1/10 で 1/100', () => { const { m: p, b } = m.tangent('sq', .5), e = h => G.sq(.5 + h) - (p * (.5 + h) + b); near(e(1) / e(.1), 100, 1e-6, '比'); });
test('練習1 平均変化率7・微分係数4', () => { const f = x => x * x + 2 * x; near((f(4) - f(1)) / 3, 7, 1e-12, '(1)'); for (const s of [1, -1]) near(oneSided(f, 1, s), 4, 1e-9, '(2)'); });
test('練習2 微分係数12、途中式 12+3h', () => { const f = x => 3 * x * x; for (const h of [-1, -.1, .1, 1]) near((f(2 + h) - f(2)) / h, 12 + 3 * h, 1e-9, h); near(oneSided(f, 2, 1), 12, 1e-9, '極限'); });
test('練習3 接線 y=8x-15 と平行な接線 y=8x+17（曲線との差が因数分解される）', () => { const f = x => x ** 3 - 4 * x + 1; for (const x of MA.range(-5, 5, .25)) { near(f(x) - (8 * x - 15), (x - 2) ** 2 * (x + 4), 1e-9, x); near(f(x) - (8 * x + 17), (x + 2) ** 2 * (x - 4), 1e-9, x); } });
test('練習4 (1,-1) を通り放物線と重解をもつ直線の傾きは ±4 だけ', () => { // y=k(x-1)-1 と連立した判別式
  const D = k => (k + 2) ** 2 - 4 * (5 + k); assert.deepEqual([...MA.range(-20, 20, .5)].filter(k => Math.abs(D(k)) < 1e-9), [-4, 4]);
  for (const [k, b] of [[-4, 3], [4, -5]]) near(k + b, -1, 1e-12, '点を通る'); });
test('練習5 真ん中の微分係数との差は x^2 で 0、x^3 で h^2/4', () => { for (const a of [-2, 0, 1.3]) for (const h of [-1, .4, 2]) { const q = f => (f(a + h) - f(a)) / h; near(q(x => x * x), oneSided(x => x * x, a + h / 2, 1), 1e-8, 'x^2'); near(q(x => x ** 3) - oneSided(x => x ** 3, a + h / 2, 1), h * h / 4, 1e-8, 'x^3'); } });
test('表：6つの傾きが約分後の式の値と一致し、h が小さいほど微分係数に近い。結論は 0.1 と 0.01 を両側とも押したときだけ出る', () => {
  const val = c => +c.value.replace(/\$/g, '');
  for (const k of Object.keys(G)) for (const a of as) { const s = { fn: k, a, h: 1 }, R = t.table(s, () => false).rows, lim = oneSided(G[k], a, 1);
    assert.equal(t.table(s, () => false).note, '');
    [1, .1, .01].forEach((h, i) => [h, -h].forEach((q, j) => near(val(R[i][j + 1]), reduced[k](a, q), 5.1e-5, `${k} a=${a} h=${q}`)));
    for (const j of [1, 2]) assert.ok(Math.abs(val(R[2][j]) - lim) <= Math.abs(val(R[1][j]) - lim) + 1e-4, '近づく');
    near(+t.table(s, () => true).note.match(/=(-?[\d.]+)\$/)[1], lim, 5.1e-5, '近づく値'); }
});
