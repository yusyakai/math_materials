import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: th, MA } = load('m3-concavity');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
// 式を展開した形・別の書き方で書き直した関数（math.js の f' や f'' は使わない）
const G = { cubic: x => (x - 1) ** 3 - 3 * (x - 1), xexp: x => x / Math.exp(x), gauss: x => 1 / Math.sqrt(Math.exp(x * x)), quartic: x => (x * x) ** 2 };
const D1 = (f, x, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h), D2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
/** 差分の符号が変わる x を総当たりで探す（刻みの途中に来るよう半端な点から始める） */
const flips = (g, a, b, n = 4000) => { const r = [], d = (b - a) / n; let p = Math.sign(g(a + d * .37)); for (let i = 1; i < n; i++) { const x = a + d * (i + .37), s = Math.sign(g(x)); if (s !== p) r.push(x - d / 2); p = s; } return r; };
const same = (a, b, e, msg) => { assert.equal(a.length, b.length, `${msg} 個数 ${a}`); a.forEach((v, i) => near(v, b[i], e, msg)); };
const keys = { cubic: 'a', xexp: 'b', gauss: 'c', quartic: 'e' };
for (const k of Object.keys(G)) {
  const F = m.F[k], p = th.params.find(q => q.key === keys[k]), ts = MA.range(p.min, p.max, p.step), g = G[k];
  test(`${k}：f' と f'' が差分と一致（全目盛り）`, () => { assert.equal(p.min, F.lo); assert.equal(p.max, F.hi); for (const t of ts) { near(F.f(t), g(t), 1e-9, `f ${t}`); near(F.d1(t), D1(g, t), 1e-5, `f' ${t}`); near(F.d2(t), D2(g, t), 1e-4, `f'' ${t}`); } });
  test(`${k}：接線の上下が総当たりと一致（全目盛り、境目を含む）`, () => { for (const t of ts) { const r = m.at(k, t), sl = D1(g, t, 1e-5); for (let i = 1; i <= 20; i++) { const h = .02 + .002 * i; assert.equal(Math.sign(g(t - h) - g(t) + sl * h), r.left, `左 t=${t} h=${h}`); assert.equal(Math.sign(g(t + h) - g(t) - sl * h), r.right, `右 t=${t} h=${h}`); } } });
  test(`${k}：極値と変曲点が符号変化の探索と一致し、目盛りに乗る`, () => {
    const a = F.lo - .3, b = F.hi + .3;
    same(flips(x => D1(g, x), a, b), F.ext.map(e => e[0]), .003, '極値'); same(flips(x => D2(g, x), a, b), F.infl, .003, '変曲点');
    for (const [x, w] of F.ext) assert.equal(g(x) > g(x + .05) && g(x) > g(x - .05) ? 'max' : 'min', w);
    for (const x of [...F.infl, ...F.ext.map(e => e[0])]) assert.ok(ts.includes(x), `目盛り ${x}`);
    assert.deepEqual([...ts.filter(t => m.at(k, t).infl)], [...F.infl]);
  });
  test(`${k}：4つの型が値の比べ方で決めた型と一致`, () => { for (const t of ts) { const r = m.at(k, t), up = g(t + .001) > g(t - .001), cv = g(t + .01) + g(t - .01) > 2 * g(t); const border = [...F.infl, ...F.ext.map(e => e[0])].some(x => Math.abs(x - t) < 1e-9); assert.equal(r.pat, border ? 4 : up ? (cv ? 0 : 1) : (cv ? 2 : 3), `t=${t}`); } });
  test(`${k}：凹凸の色分けが区間内のすべての点で2階差分の符号と一致`, () => { const [x0, x1] = th.plots[0].view({ ...MA.initState(th), fn: k }).x, q = m.pieces(k, x0, x1); assert.equal(q[0][0], x0); assert.equal(q.at(-1)[1], x1); for (const [a, b, s] of q) for (let i = 1; i < 40; i++) assert.equal(Math.sign(D2(g, a + (b - a) * i / 40)), s, `x=${a + (b - a) * i / 40}`); });
  test(`${k}：塗り分けの区間がつながり、区間の中で上下が一定`, () => { for (const t of ts) { const q = m.parts(k, t), r = m.at(k, t), sl = D1(g, t, 1e-5); near(q[0][0], t - F.w, 1e-9, '左端'); near(q.at(-1)[1], t + F.w, 1e-9, '右端'); q.forEach(([a, b, s], i) => { if (i) near(a, q[i - 1][1], 1e-9, 'つなぎ'); const x = (a + b) / 2; assert.equal(Math.sign(g(x) - g(t) - sl * (x - t)), s, `t=${t}`); }); const j = q.findIndex(e => Math.abs(e[1] - t) < 1e-9); assert.equal(q[j][2], r.left); assert.equal(q[j + 1][2], r.right); } });
}
for (const k of Object.keys(G)) test(`${k}：増減表の列が、差分の符号の変わり目と区間の中の符号に一致`, () => {
  const F = m.F[k], g = G[k], L = m.cols(k), e = .3, X = [...flips(x => D1(g, x), F.lo - e, F.hi + e), ...flips(x => D2(g, x), F.lo - e, F.hi + e)].sort((a, b) => a - b);
  const V = L.filter(c => c.x !== null); assert.equal(L.length, 2 * V.length + 1); same(V.map(c => c.x), X, .003, '列の x'); const E = [F.lo, ...V.map(c => c.x), F.hi];
  L.forEach((c, i) => { if (c.x === null) { const a = E[i / 2], b = E[i / 2 + 1]; for (let j = 1; j < 30; j++) { const x = a + (b - a) * j / 30; assert.equal(Math.sign(D1(g, x)), c.s1, `f' ${x}`); assert.equal(Math.sign(D2(g, x)), c.s2, `f'' ${x}`); } }
    else { assert.equal(c.s1, Math.abs(D1(g, c.x)) < 1e-6 ? 0 : Math.sign(D1(g, c.x)), `f' ${c.x}`); assert.equal(c.s2, Math.abs(D2(g, c.x)) < 1e-5 ? 0 : Math.sign(D2(g, c.x)), `f'' ${c.x}`); } });
  for (const t of MA.range(F.lo, F.hi, .1)) { const c = L[m.colAt(k, t)]; if (c.x !== null) near(c.x, t, 1e-9, '点の列'); else { const i = L.indexOf(c) / 2; assert.ok(t > E[i] - 1e-9 && t < E[i + 1] + 1e-9 && !V.some(v => Math.abs(v.x - t) < 1e-9), `t=${t}`); } } });
/** 表に書いた値（TeX）を数に直して、別の書き方の関数の値と比べる */
test('増減表に書いた f(x) の値が関数の値と一致し、最後の段階だけに全部の列が出る。色つきの列は t のいる列', () => { const val = s => ({ '\\dfrac{2}{e^2}': 2 / Math.E ** 2, '\\dfrac{1}{\\sqrt{e}}': Math.E ** -.5, '\\dfrac1e': 1 / Math.E })[s] ?? +s;
  for (const k of Object.keys(G)) { const s = { ...MA.initState(th), fn: k, st: 5 }, L = m.cols(k), row = th.table(s).rows[2]; assert.equal(row.length, L.length + 1); L.forEach((c, i) => { if (c.x !== null) near(val(row[i + 1].match(/\$(.*?)\$/)[1]), G[k](c.x), 1e-12, `${k} ${c.x}`); });
    for (const t of MA.range(m.F[k].lo, m.F[k].hi, .1)) { for (const st of [0, 1, 2, 3, 4, 4.5]) assert.equal(th.table({ ...s, st, [keys[k]]: t }), null); const q = th.table({ ...s, [keys[k]]: t }).rows[0].slice(1), n = m.colAt(k, t); assert.equal(q.length, L.length); q.forEach((h, i) => assert.equal(/background/.test(h), i === n)); } } });
test('段階2の色：傾きを順に比べた増減と、接線の色を決める符号が一致。段階4に書いた変曲点の座標も関数の値と一致', () => { const p = th.params.find(q => q.type === 'step'); for (const k of Object.keys(G)) { const F = m.F[k], X = MA.range(F.lo, F.hi, (F.hi - F.lo) / 20), g = G[k]; for (const x of X) { const e = .004; if (F.infl.some(q => Math.abs(q - x) < 1e-9)) continue; assert.equal(m.at(k, x).right, Math.sign(D1(g, x + e) - D1(g, x)), `${k} ${x}`); }
  const L = p.steps({ fn: k }); assert.equal(L.length, 6); assert.equal(/変曲点ではない/.test(L[4]), flips(x => D2(g, x), F.lo - .3, F.hi + .3).length === 0); } near(G.cubic(1), 0, 1e-12, '3次'); near(G.xexp(2), 2 / Math.E ** 2, 1e-12, 'xe^-x'); for (const x of [-1, 1]) near(G.gauss(x), 1 / Math.sqrt(Math.E), 1e-12, '山'); });
test('漸近線：遠くで0に近づき、符号は正のまま', () => { for (const x of [20, 25]) assert.ok(G.xexp(x) > 0 && G.xexp(x) < 1e-6 && G.gauss(x) > 0 && G.gauss(x) < 1e-6 && G.gauss(-x) < 1e-6); });
test('発問2・4：山の坂は x=-1 で最も急、x^4 の接線 y=0 はまたがない', () => { const xs = MA.range(-3, 3, .001), b = xs.reduce((p, x) => D1(G.gauss, x) > D1(G.gauss, p) ? x : p); near(b, -1, .002, '急'); const r = m.at('quartic', 0); assert.equal(r.infl, false); assert.equal(r.c, 0); assert.equal(r.left, 1); });
test('解説：3次の接線がもう一度曲線と交わる点は、接点が変曲点に近づくと変曲点に近づく', () => { let p = Infinity; for (const t of [0, .3, .6, .9]) { const s = D1(G.cubic, t), c = flips(x => G.cubic(x) - G.cubic(t) - s * (x - t), t + .05, 4)[0]; assert.ok(c - 1 > 0 && c - 1 < p); p = c - 1; } });
test('練習1', () => { const f = x => x ** 3 - 6 * x * x + 9 * x - 1; same(flips(x => D2(f, x), -3, 7), [2], .003, 'x'); near(f(2), 1, 1e-9, 'y'); assert.ok(D2(f, 1) < 0 && D2(f, 3) > 0); });
test('練習2', () => { const f = x => x ** 4 - 6 * x * x + 4; same(flips(x => D2(f, x), -4, 4), [-1, 1], .003, 'x'); near(f(1), -1, 1e-9, 'y'); near(f(-1), -1, 1e-9, 'y'); assert.ok(D2(f, 0) < 0 && D2(f, 2) > 0); });
test('練習3', () => { const f = x => x * x * Math.exp(-x); same(flips(x => D1(f, x), -2, 8), [0, 2], .003, '極値'); near(f(2), 4 / Math.E ** 2, 1e-12, '極大'); assert.ok(f(2) > f(1.9) && f(2) > f(2.1) && f(0) === 0 && f(.1) > 0 && f(-.1) > 0); same(flips(x => D2(f, x), -2, 8), [2 - Math.SQRT2, 2 + Math.SQRT2], .003, '変曲点'); });
test('練習4', () => { const f = x => Math.log(x * x + 4); same(flips(x => D2(f, x), -6, 6.1), [-2, 2], .004, 'x'); near(f(2), 3 * Math.log(2), 1e-12, 'y'); near(D1(f, 2), .5, 1e-7, '傾き'); near(D1(f, -2), -.5, 1e-7, '傾き'); for (const x of MA.range(-9, 9, .1)) assert.ok(Math.abs(D1(f, x)) <= .5 + 1e-7); });
test('練習5', () => { for (const a of MA.range(-6, 6, .25)) { const f = x => x ** 4 + a * x ** 3 + 6 * x * x, h = 1e-3, n = flips(x => { const v = D2(f, x, h); return Math.abs(v) < 1e-5 ? 1 : v; }, -7, 7.1).length; assert.equal(n === 0, a >= -4 && a <= 4, `a=${a} ${n}`); } });
