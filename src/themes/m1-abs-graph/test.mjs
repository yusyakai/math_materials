import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-abs-graph');
/** 別の方法：山・谷・とがった点がすべて目盛りに乗る刻みで値の符号を調べ、0になる点と符号変化を数えて二分法で解を出す */
const roots = (h, lo = -12, hi = 12, st = .25) => { const out = [];
  for (let x = lo; x < hi; x += st) { const a = h(x), b = h(x + st); if (a === 0) out.push(x); else if (a * b < 0) { let l = x, r = x + st; for (let i = 0; i < 60; i++) { const c = (l + r) / 2; if (h(c) * a > 0) l = c; else r = c; } out.push((l + r) / 2); } }
  return out; };
const same = (a, b, msg) => { assert.equal(a.length, b.length, `${msg} 個数 [${a}] / [${b}]`); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-8, `${msg}: ${v} ≠ ${b[i]}`)); };
const piece = { whole: x => (x <= -2 || x >= 2 ? x * x - 4 : 4 - x * x), inner: x => (x >= 0 ? x * x - 4 * x : x * x + 4 * x) };
for (const [mode, a, b] of [['whole', -2, 7], ['inner', -6, 4]]) test(`解と個数が総当たりと一致 ${mode}（境目を含む全目盛り）`, () => {
  for (const k of MA.range(a, b, .5)) { const r = roots(x => piece[mode](x) - k); same([...m.solve(mode, k)], r, `k=${k}`); assert.equal(m.COUNT[m.zone(mode, k)], r.length, `場合 k=${k}`); }
  for (const x of MA.range(-5, 5, .25)) assert.ok(Math.abs(m.f(mode)(x) - piece[mode](x)) < 1e-12);
});
test('境目のすぐ両側でも個数が正しい', () => { for (const mode of ['whole', 'inner']) { const [l, h] = m.borders(mode); assert.deepEqual([l - .001, l, l + .001, h - .001, h, h + .001].map(k => m.solve(mode, k).length), [0, 2, 4, 4, 3, 2]); } });
const count = (F, ks, want) => ks.forEach(k => assert.equal(roots(x => F(x) - k).length, want(k), `k=${k}`));
const ks = MA.range(-6, 12, .25);
test('練習1 絶対値をはずす', () => { for (const x of MA.range(-6, 6, .25)) assert.equal(Math.abs(x * x - 9), x <= -3 || x >= 3 ? x * x - 9 : -x * x + 9); });
test('練習2 |x^2-9|=5', () => same(roots(x => Math.abs(x * x - 9) - 5), [-Math.sqrt(14), -2, 2, Math.sqrt(14)], '解'));
test('練習3 |x^2-2x-3|=k の個数', () => count(x => Math.abs(x * x - 2 * x - 3), ks, k => k < 0 ? 0 : k === 0 ? 2 : k < 4 ? 4 : k === 4 ? 3 : 2));
test('練習4 x^2-6|x|+5=k の個数', () => count(x => x * x - 6 * Math.abs(x) + 5, ks, k => k < -4 ? 0 : k === -4 ? 2 : k < 5 ? 4 : k === 5 ? 3 : 2));
test('練習5 正の解3個・負の解1個は 5<k<9', () => { for (const k of ks) { const r = roots(x => Math.abs(x * x - 4 * x - 5) - k), p = r.filter(x => x > 0).length, n = r.filter(x => x < 0).length; assert.equal(p === 3 && n === 1, k > 5 && k < 9, `k=${k}`); }
  assert.ok(roots(x => Math.abs(x * x - 4 * x - 5) - 5).includes(0)); assert.equal(roots(x => Math.abs(x * x - 4 * x - 5) - 9).length, 3); });
test('段階：折り返しの始めはもとの曲線、終わりは絶対値つきの式の値。軸からの長さは変わらない', () => {
  for (const x of MA.range(-2, 2, .125)) { const [a, b] = m.flip('whole', x, 0), [c, d] = m.flip('whole', x, 1); assert.ok(a === x && c === x && Math.abs(b - (x * x - 4)) < 1e-12 && Math.abs(d - Math.abs(x * x - 4)) < 1e-9, `x=${x}`); for (const u of [.25, .5, .75]) assert.ok(Math.abs(m.flip('whole', x, u)[1]) <= Math.abs(x * x - 4) + 1e-12); }
  for (const x of MA.range(0, 6, .125)) { const [a, b] = m.flip('inner', x, 0), [c, d] = m.flip('inner', x, 1); assert.ok(Math.abs(a - x) < 1e-12 && Math.abs(c + x) < 1e-9 && b === d && Math.abs(d - piece.inner(c)) < 1e-6, `x=${x}`); }
});
test('表：もとの式の値と絶対値つきの式の値が、絶対値を場合に分けた式と一致', () => {
  const n = c => +c.replace(/\$/g, ''); for (const mode of ['whole', 'inner']) { const R = t.table({ ...MA.initState(t), mode }, () => true).rows; for (const r of R) { const x = n(r[0]); assert.equal(n(r[2].value), piece[mode](x)); assert.equal(n(r[1]), mode === 'whole' ? x * x - 4 : x < 0 ? -x : x); } }
  assert.equal(t.table({ ...MA.initState(t), st: 3 }, () => true), null);
});
test('段階×k×左辺の全部で図がかける。解と場合分けは、理由を見た段階から出る', () => {
  for (const [mode, key, a, b] of [['whole', 'k', -2, 7], ['inner', 'j', -6, 4]]) for (const k of MA.range(a, b, .5)) for (const st of MA.range(0, 4, .25)) {
    const s = MA.fix(t, { ...MA.initState(t), mode, [key]: k, st }), h = MA.render(t, 0, s, 366, 348, 15).svg(); assert.doesNotMatch(h, /NaN|undefined/); assert.equal(t.readout(s).length, st < 3 ? 0 : 2);
    const c = t.cases(s); assert.equal(c.groups ? 0 : c.filter(x => x.on).length, st < 4 ? 0 : 1); if (st === 4) assert.equal(c.find(x => x.on).then, `$${roots(x => piece[mode](x) - k).length}$ 個`, `k=${k}`);
  }
});
