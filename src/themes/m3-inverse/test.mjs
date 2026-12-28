import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m3-inverse');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const Q = { R: MA.range(-1, 3, .25), L: MA.range(-1, 3, .25), F: MA.range(-1, 3, .5) }, K = MA.range(-1, 5, .5);
const all = cb => { for (const fn of 'RLF') for (const q of Q[fn]) cb(fn, q); };
/** 別の方法の下地：展開した式と定義域を、ここで書き直したもの */
const g = { R: x => x * x - 2 * x + 1, L: x => x * x - 2 * x + 1, F: (x, p) => (p * x - p + 2) / (x - 1) };
const pieces = (fn, q) => fn === 'R' ? [[q, q + 11]] : fn === 'L' ? [[q - 11, q]] : [[-40, 1 - 1e-7], [1 + 1e-7, 40]];
/** 二次関数は幅 0.005 の刻みなので、接する点 x=1（重解）も刻みに乗る。
    単調な小区間に刻み、符号の変化と二分法で h(x)=0 の解をすべて数える（端の0も数える） */
const roots = (h, a, b, n = 2200) => { const o = [], add = x => { if (!o.some(v => Math.abs(v - x) < 1e-5)) o.push(x); }; let u = a, hu = h(a); if (Math.abs(hu) < 1e-10) add(a);
  for (let i = 1; i <= n; i++) { const v = a + (b - a) * i / n, hv = h(v); if (Math.abs(hv) < 1e-10) add(v); else if (Math.abs(hu) >= 1e-10 && hu * hv < 0) { let l = u, r = v; for (let j = 0; j < 60; j++) { const c = (l + r) / 2; h(l) * h(c) <= 0 ? r = c : l = c; } add((l + r) / 2); } u = v; hu = hv; } return o.sort((x, y) => x - y); };
test('横線 y=k との交点が、刻みと二分法で数えた解と一致（全目盛り・頂点 k=0・漸近線 k=p を含む）', () => all((fn, q) => { for (const k of K) {
  const b = pieces(fn, q).flatMap(([l, h]) => roots(x => g[fn](x, q) - k, l, h, 2200)), r = m.hits(fn, q, k);
  assert.equal(r.length, b.length, `${fn} ${q} k=${k}: ${r} / ${b}`); r.forEach((x, i) => near(x, b[i], 1e-6, `${fn} ${q} ${k}`)); } }));
/** 0.25刻みの格子で、違う x が同じ値になる組を総当たりで探す */
const X = MA.range(-10, 12, .25);
test('逆関数があるかどうかが、同じ値になる組の総当たりと一致（境目 c=1 を含む）', () => all((fn, q) => {
  const D = X.filter(x => fn === 'R' ? x >= q : fn === 'L' ? x <= q : x !== 1), V = new Map(); let dup = 0; for (const x of D) { const v = g[fn](x, q).toFixed(9); if (V.has(v)) dup = Math.max(dup, +v); V.set(v, x); }
  assert.equal(m.inj(fn, q), dup === 0, `${fn} ${q}`); if (dup) near(m.twice(fn, q), dup, 1e-9, '2つある範囲の端'); else assert.equal(m.twice(fn, q), null);
  if (fn !== 'F') near(m.low(fn, q), Math.min(...D.map(x => g[fn](x, q))), 1e-9, '値域の端'); }));
test('共有点が、折り返しの曲線をたどって求めた点と一致（全目盛り）', () => all((fn, q) => {
  const S = m.shared(fn, q); if (!m.inj(fn, q)) return assert.equal(S, null);
  const h = (x) => { const y = g[fn](x, q); return fn === 'F' && Math.abs(y - 1) < 1e-12 || !m.inDom(fn, q, y) ? NaN : g[fn](y, q) - x; };   // f(f(x))=x
  if (S === 'all') { for (const x of X.filter(x => x !== 1)) near(h(x), 0, 1e-9, x); return; }
  const L = pieces(fn, q).flatMap(([l, u]) => roots(x => h(x), l, u, 8800)).filter(x => Math.abs(h(x)) < 1e-6);
  assert.equal(S.length, L.length, `${fn} ${q}: ${S} / ${L}`); [...S].sort((a, b) => a[0] - b[0]).forEach((p, i) => { near(p[0], L[i], 1e-5, `${fn} ${q}`); near(g[fn](p[0], q), p[1], 1e-9, 'yも一致'); }); }));
test('画面の逆関数の式に値を入れると元に戻り、場合分けは1つだけ on', () => all((fn, q) => {
  const s = { ...MA.initState(t), fn, c: q, p: q, st: 6 }, on = t.cases(s).filter(c => c.on); assert.equal(on.length, 1); if (fn !== 'F') assert.equal(/ない/.test(on[0].then), !m.inj(fn, q));
  if (m.inj(fn, q)) for (const x of X.filter(x => m.inDom(fn, q, x))) { const y = g[fn](x, q); if (fn === 'F') near(2 / (y - q) + 1, x, 1e-9, x); else near(fn === 'R' ? 1 + Math.sqrt(y) : 1 - Math.sqrt(y), x, 1e-9, x); } }));
test('段階の説明：交点の数・逆関数の有無・共有点の数が、刻みで数えた結果と合う（全目盛り）', () => { const p = t.params.find(x => x.type === 'step'); all((fn, q) => { for (const k of K) { const L = p.steps({ ...MA.initState(t), fn, c: q, p: q, k }), n = pieces(fn, q).flatMap(([l, h]) => roots(x => g[fn](x, q) - k, l, h, 2200)).length; assert.equal(L.length, 7); assert.equal(/2回/.test(L[1]), n === 2, `${fn} ${q} ${k}`); assert.equal(/交点がない/.test(L[1]), n === 0); if (n === 2) assert.match(L[2], /ない/); assert.equal(/逆関数がある/.test(L[2]), m.inj(fn, q)); if (fn !== 'F' && m.inj(fn, q)) assert.ok(L[6].includes(`${m.shared(fn, q).length}個`)); if (fn === 'F') assert.equal(/一致する。/.test(L[6]), q === 1); } }); });
test('表示する値域と逆関数の定義域の端は、刻みで調べた最小の値と正確に一致', () => { for (const fn of 'RL') for (const q of Q[fn].filter(q => m.inj(fn, q))) { const rows = t.readout({ ...MA.initState(t), fn, c: q, st: 5 }), v = rows.map(r => { const z = r[1].match(/geqq (?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))/); return z[3] !== undefined ? +z[3] : z[1] / z[2]; }), lo = Math.min(...MA.range(...(fn === 'R' ? [q, q + 9] : [q - 9, q]), .25).map(x => g[fn](x))); assert.equal(v.length, 2); v.forEach(z => near(z, lo, 1e-12, `${fn} ${q}`)); } });
test('段階2の範囲：その高さでは x が2つ、すぐ外では1つ。段階0〜1では場合分けを出さない', () => { for (const fn of 'RL') for (const q of Q[fn]) { const w = m.twice(fn, q); if (w === null) continue; const n = k => pieces(fn, q).flatMap(([l, h]) => roots(x => g[fn](x, q) - k, l, h, 2200)).length; assert.equal(n(w * .5), 2); assert.equal(n(w + .01), 1); } for (const st of [0, 1]) assert.equal(t.cases({ ...MA.initState(t), st }).groups.length, 0); });
test('発問の数値', () => { assert.deepEqual([...m.hits('R', 0, 4)], [3]); assert.equal(m.hits('R', 0, .5).length, 2); assert.equal(m.hits('R', 0, 1).length, 2); assert.equal(m.hits('R', 0, 1.5).length, 1); assert.deepEqual([1, 2, 3].map(c => m.low('R', c)), [0, 1, 4]); assert.equal(m.shared('L', 1).length, 3); });
const uni = (f, a, b, n = 2000) => MA.range(0, n, 1).map(i => f(a + (b - a) * i / n));
test('練習1 一次関数', () => { const f = x => 2 * x - 6, v = uni(f, 1, 4); near(Math.min(...v), -4, 1e-9, ''); near(Math.max(...v), 2, 1e-9, ''); for (const y of v) near(f(y / 2 + 3), y, 1e-9, ''); });
test('練習2 二次関数（左側）', () => { const f = x => x * x - 4 * x + 1; for (const x of uni(x => x, -8, 2)) { const y = f(x); assert.ok(y >= -3 - 1e-9); near(2 - Math.sqrt(Math.max(0, y + 3)), x, 1e-6, x); } });
test('練習3 一次分数関数と合成', () => { const f = x => (3 * x + 1) / (x - 2), h = x => (2 * x + 1) / (x - 3); for (const x of X.filter(x => x !== 2)) { assert.notEqual(f(x), 3); near(h(f(x)), x, 1e-9, x); } near(h(f(5)), 5, 1e-9, ''); near(h(-1), .25, 1e-12, ''); near(f(h(-1)), -1, 1e-9, ''); });
test('練習4 f(f(x))=x となる a は 3 だけ', () => { const ok = a => [0, 1, 7, 10].every(x => { const y = (a * x + 2) / (x - 3); return Math.abs(a * y + 2 - x * (y - 3)) < 1e-9; }) && Math.abs(-3 * a - 2) > 1e-9; assert.deepEqual([...MA.range(-10, 10, .25).filter(ok)], [3]); });
test('練習5 共有点と面積', () => { const f = x => Math.sqrt(3 * x - 2), h = x => (x * x + 2) / 3; const r = roots(x => f(x) - h(x), 2 / 3, 8, 7000); assert.equal(r.length, 2); near(r[0], 1, 1e-6, ''); near(r[1], 2, 1e-6, ''); let S = 0; const n = 20000; for (let i = 0; i < n; i++) { const x = 1 + (i + .5) / n; S += (f(x) - h(x)) / n; } near(S, 1 / 9, 1e-7, '面積'); });
