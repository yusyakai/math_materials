import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-cubic-roots');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：刻み1/256（整数の点をちょうど通る）で符号の変化を探し、二分法で解を求める */
const search = (f, lo, hi, step = 1 / 256) => {
  const out = []; let px = lo, pv = f(lo);
  for (let i = 0; ; i++) {
    const x = lo + i * step; if (x > hi) break; const v = f(x);
    if (Math.abs(v) < 1e-10) out.push(x);
    else if (Math.abs(pv) >= 1e-10 && v * pv < 0) { let l = px, r = x, s = Math.sign(pv); for (let k = 0; k < 60; k++) { const c = (l + r) / 2; if (Math.sign(f(c)) === s) l = c; else r = c; } out.push((l + r) / 2); }
    px = x; pv = v;
  }
  return out;
};
/** 別の方法：値の増減を総当たりで見て、山と谷の点を探す */
const peaks = (f, lo, hi, step = 1 / 512) => { const r = { max: [], min: [] }; for (let x = lo; x <= hi; x += step) { const a = f(x - step), b = f(x), c = f(x + step); if (b > a && b >= c) r.max.push([x, b]); if (b < a && b <= c) r.min.push([x, b]); } return r; };
const expanded = { A: x => x ** 3 - 3 * x, B: x => x ** 3 - 6 * x * x + 9 * x, C: x => -(x ** 3) + 3 * x * x };
const same = (rs, bs, msg) => { assert.equal(rs.length, bs.length, `個数 ${msg}`); rs.forEach((r, i) => near(r.x, bs[i], 1e-7, `解 ${msg}`)); };
for (const k of ['A', 'B', 'C']) test(`${k}：実数解が符号変化＋二分法と一致（全目盛り・境目を含む）`, () => {
  const q = m.F[k], f = expanded[k];
  for (const a of MA.range(q.lo, q.hi, .1)) {
    const rs = m.roots(q, a), bs = search(x => f(x) - a, -8, 8), c = m.count(rs);
    same([...rs], bs, `a=${a}`);
    assert.deepEqual([c.pos, c.neg, c.zero], [bs.filter(x => x > 1e-9).length, bs.filter(x => x < -1e-9).length, bs.filter(x => Math.abs(x) <= 1e-9).length], `正負 a=${a}`);
    for (const r of rs) { near(f(r.x), a, 1e-9, '代入'); assert.equal(r.m === 2, Math.abs(f(r.x + 1e-4) - f(r.x - 1e-4)) < 1e-6, `重解の所では傾き0 a=${a}`); }
  }
});
test('極値が総当たりの山・谷と一致し、境目は整数', () => {
  for (const [k, M, L] of [['A', [-1, 2], [1, -2]], ['B', [1, 4], [3, 0]], ['C', [2, 4], [0, 0]]]) {
    const e = m.ext(m.F[k]), b = peaks(expanded[k], -6, 6); assert.deepEqual(b.max, [M]); assert.deepEqual(b.min, [L]);
    near(e.max.x, M[0], 1e-12, k); near(e.max.y, M[1], 1e-12, k); near(e.min.x, L[0], 1e-12, k); near(e.min.y, L[1], 1e-12, k);
    for (const x of MA.range(-4, 6, .25)) { near(m.val(m.F[k], x), expanded[k](x), 1e-9, '値'); near(m.der(m.F[k], x), (expanded[k](x + 1e-4) - expanded[k](x - 1e-4)) / 2e-4, 1e-6, '微分係数'); }
  }
});
test('p を動かす曲線：極値・増減・x軸との共有点（全目盛り）', () => {
  for (const p of MA.range(-2, 2, .1)) {
    const q = m.byP(p), f = x => x ** 3 - 3 * p * x, e = m.ext(q), b = peaks(f, -4, 4);
    assert.equal(b.max.length, p > 0 ? 1 : 0, `山 p=${p}`); assert.equal(b.min.length, p > 0 ? 1 : 0, `谷 p=${p}`); assert.equal(!!e, p > 0);
    if (e) { near(e.max.x, b.max[0][0], .003, p); near(e.max.y, b.max[0][1], 1e-4, p); near(e.min.x, b.min[0][0], .003, p); near(e.min.y, b.min[0][1], 1e-4, p); }
    same([...m.roots(q, 0)], search(f, -4, 4), `p=${p}`);
    for (const x of MA.range(-3, 3, .25)) near(m.der(q, x), (f(x + 1e-4) - f(x - 1e-4)) / 2e-4, 1e-6, '微分係数');
  }
});
const cnt = (f, lo = -16, hi = 16) => search(f, lo, hi).length;
test('練習1 x³−12x=a の個数', () => { for (const a of MA.range(-20, 20, .5)) assert.equal(Math.abs(a) < 16 ? 3 : Math.abs(a) === 16 ? 2 : 1, cnt(x => x ** 3 - 12 * x - a), a); });
test('練習2 x³−3x²−9x+5=0 は3個', () => { const f = x => x ** 3 - 3 * x * x - 9 * x + 5, b = peaks(f, -5, 6); assert.equal(cnt(f), 3); assert.deepEqual([b.max, b.min], [[[-1, 10]], [[3, -22]]]); });
test('練習3 正の解2個・負の解1個は −7<a<0', () => { const f = x => 2 * x ** 3 + 3 * x * x - 12 * x, b = peaks(f, -5, 5); assert.deepEqual([b.max, b.min], [[[-2, 20]], [[1, -7]]]); for (const a of MA.range(-10, 22, .25)) { const r = search(x => f(x) - a, -8, 8); assert.equal(a > -7 && a < 0, r.filter(x => x > 1e-9).length === 2 && r.filter(x => x < -1e-9).length === 1, a); } });
test('練習4 極値をもたない k の範囲', () => { for (const k of MA.range(-5, 5, .25)) { const b = peaks(x => x ** 3 + k * x * x + 3 * x + 1, -6, 6); assert.equal(Math.abs(k) <= 3, b.max.length + b.min.length === 0, k); } });
test('練習5 x³−3a²x+16=0 の個数', () => { for (const a of MA.range(.25, 4, .25)) assert.equal(a < 2 ? 1 : a === 2 ? 2 : 3, cnt(x => x ** 3 - 3 * a * a * x + 16), a); });
const D1 = { A: x => 3 * (x + 1) * (x - 1), B: x => 3 * (x - 1) * (x - 3), C: x => -3 * x * (x - 2) }, F1 = { A: '3(x+1)(x-1)', B: '3(x-1)(x-3)', C: '-3x(x-2)' };
test('段階の説明：f′(x) の因数分解・極値の場所と値・境目が、差の商と総当たりの山・谷に合う', () => {
  const ps = t.params.find(p => p.type === 'step');
  for (const k of ['A', 'B', 'C']) { const L = ps.steps({ ...MA.initState(t), f: k }), b = peaks(expanded[k], -6, 6), nums = L[2].match(/-?\d+/g).map(Number); assert.ok(L[1].includes(F1[k])); for (const x of MA.range(-4, 6, .25)) near(D1[k](x), (expanded[k](x + 1e-4) - expanded[k](x - 1e-4)) / 2e-4, 1e-5, '微分'); assert.deepEqual(nums, [...b.max[0], ...b.min[0]]); assert.deepEqual(L[4].match(/-?\d+/g).map(Number), [b.max[0][1], b.min[0][1]]); assert.equal(L.length, 5); }
  for (const p of MA.range(-2, 2, .1)) { const L = ps.steps({ ...MA.initState(t), f: 'P', p }), b = peaks(x => x ** 3 - 3 * p * x, -4, 4), z = search(x => 3 * x * x - 3 * p, -4, 4).length; assert.equal(L.length, 4); assert.equal(L[3].includes('極大・極小'), b.max.length === 1, p); assert.ok(L[1].includes(z === 2 ? '2点で交わる' : z ? '接する' : '交わらない'), `${p} ${L[1]}`); }
  for (const q of [m.F.A, m.F.B, m.F.C, ...MA.range(.1, 2, .1).map(m.byP)]) { const g = [...m.spots(q)].map(x => Math.sign(m.val(q, x + 1e-5) - m.val(q, x - 1e-5))); assert.deepEqual(g, [q.s, -q.s, q.s], '接線の見本は、増・減・増の区間に1つずつ'); }
});
test('表：傾きの値が差の商と一致し、増・減・増（または逆）の区間に1つずつある', () => {
  for (const k of ['A', 'B', 'C']) { const R = t.table({ ...MA.initState(t), f: k, st: 1 }, () => true).rows, g = R.map(r => { const x = +r[0].match(/x=(-?\d+)/)[1], v = +r[1].value.replace(/\$/g, ''); near(v, (expanded[k](x + 1e-4) - expanded[k](x - 1e-4)) / 2e-4, 1e-5, `${k} ${x}`); return Math.sign(v); }); assert.deepEqual([...g], k === 'C' ? [-1, 1, -1] : [1, -1, 1]); }
  for (const st of [0, 3, 4]) assert.equal(t.table({ ...MA.initState(t), st }, () => true), null);
});
test('段階×値×関数の全部で図がかける。解・場合分けは、理由を見た段階から出る', () => {
  for (const [f, key, a, b] of [['A', 'a', -4, 4], ['B', 'b', -2, 6], ['C', 'c', -2, 6], ['P', 'p', -2, 2]]) for (const v of MA.range(a, b, .2)) for (const st of MA.range(0, f === 'P' ? 3 : 4, .25)) {
    const s = MA.fix(t, { ...MA.initState(t), f, [key]: v, st }); t.plots.forEach((d, i) => { if (!d.when || d.when(s)) assert.doesNotMatch(MA.render(t, i, s, 366, 300, 15).svg(), /NaN|undefined/, JSON.stringify(s)); });
    const c = t.cases(s).groups; assert.equal(c.length, st < (f === 'P' ? 3 : 4) ? 0 : 1); assert.equal(t.readout(s).length, st < 3 ? 0 : 2); if (c.length && f !== 'P') assert.ok(c[0].items.find(x => x.on).then.startsWith(`${search(x => expanded[f](x) - v, -8, 8).length}個`), `${f} ${v}`);
  }
});
