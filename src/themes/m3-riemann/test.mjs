import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m3-riemann');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：シンプソンの公式（端で傾きが無限大になる √x は x=u² と置いてから） */
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
const raw = { sq: x => x ** 2, root: x => x ** .5, inv: x => (1 + x) ** -1, sin: x => Math.cos(Math.PI * (x - .5)) };
const H = n => { let s = 0; for (let i = n; i >= 1; i--) s += 1 / i; return s; };
/** 右端の和を、たし算をせずに表した式 */
const closed = {
  sq: n => (n + 1) * (2 * n + 1) / (6 * n * n), inv: n => H(2 * n) - H(n), sin: n => n === 1 ? 0 : 1 / Math.tan(Math.PI / (2 * n)) / n,
  root: n => 2 / 3 + 1 / (2 * n) - .2078862249773545 / n ** 1.5 + 1 / (24 * n * n) - 1 / (1920 * n ** 4) // オイラー・マクローリン展開
};
const ns = MA.range(1, 50), keys = Object.keys(m.F);
test('定積分の値が数値積分と一致', () => { for (const k of keys) near(m.F[k].I, k === 'root' ? simpson(u => 2 * u * u, 0, 1) : simpson(raw[k], 0, 1), 1e-10, k); });
test('右端・左端の和が、たし算を使わない式と一致（n=1〜50）', () => { for (const k of keys) for (const n of ns) { const e = k === 'root' ? 2e-4 / n ** 5 + 1e-12 : 1e-12, r = closed[k](n), d = (raw[k](1) - raw[k](0)) / n; near(m.sum(k, n, 'right'), r, e, `右 ${k} n=${n}`); near(m.sum(k, n, 'left'), r - d, e, `左 ${k} n=${n}`); } });
test('差が (f(1)-f(0))/n で、積んだ柱の面積と等しい', () => { for (const k of keys) for (const n of ns) { const d = m.sum(k, n, 'right') - m.sum(k, n, 'left'); near(m.gap(k, n), d, 1e-12, `${k} ${n}`); const c = m.column(k, n); if (k === 'sin') assert.equal(c, null); else near(c.w * (c.hi - c.lo), Math.abs(d), 1e-12, `柱 ${k} ${n}`); } });
test('増加・減少の関数では左右の和が定積分をはさみ、sin ではどちらも下回る', () => { for (const k of keys) for (const n of ns) { const R = m.sum(k, n, 'right'), L = m.sum(k, n, 'left'), I = m.F[k].I; if (m.F[k].dir > 0) assert.ok(L < I && I < R, k + n); else if (m.F[k].dir < 0) assert.ok(R < I && I < L, k + n); else assert.ok(R < I && L < I, k + n); } });
test('増加・減少の判定が細かい刻みの比較と一致', () => { for (const k of keys) { let up = 0, dn = 0; for (let i = 0; i < 1000; i++) raw[k]((i + 1) / 1000) > raw[k](i / 1000) ? up++ : dn++; assert.equal(m.F[k].dir, dn === 0 ? 1 : up === 0 ? -1 : 0, k); } });
test('n を大きくすると定積分に近づく', () => { for (const k of keys) for (const d of ['right', 'left']) near(m.sum(k, 100000, d), m.F[k].I, 1.1e-5, k + d); });
test('強調する番号は n 以下に直り、図の点を動かしても範囲内（全部の n）。12本をこえたら強調しない', () => { for (const n of ns) for (const mode of ['right', 'left']) for (const st of [1, 2, 3]) { const s = MA.fix(t, { ...MA.initState(t), n, mode, st, k: 50 }), hs = t.plots[0].handles(s); assert.equal(s.k, Math.min(n, 12)); assert.equal(hs.length, n <= 12 ? 1 : 0); if (!hs.length) continue; const h = hs[0]; for (const x of [-1, 0, .33, 1, 2]) { const z = MA.fix(t, { ...s, ...h.move(x, 0, s) }); assert.ok(z.k >= 1 && z.k <= n); const back = MA.fix(t, { ...s, ...h.move(h.x, h.y, s) }); assert.equal(back.k, s.k); } } });
const nums = rows => rows.map(r => Number(r[1].value.replace(/\\cdots/, '').replace(/^.*=/, '').replace(/\$/g, '')));
const exactSum = (f, n, mode) => closed[f](n) - (mode === 'left' ? (raw[f](1) - raw[f](0)) / n : 0);
test('表の値：長方形の面積の合計が、別に求めた値の小数第4位までと一致（全部の n、右端・左端）', () => { for (const f of keys) for (const mode of ['right', 'left']) for (const n of ns) { const v = exactSum(f, n, mode), [x] = nums(t.table(MA.fix(t, { ...MA.initState(t), f, n, mode, st: 3 }), () => true).rows), e = f === 'root' ? 2e-4 / n ** 5 : 0; assert.ok(v - x > -e - 1e-9 && v - x < 1e-4 + e + 1e-9, `${f} ${mode} n=${n}: ${x} ${v}`); } });
test('最後の段階の表：n=10, 100, 1000 の和と定積分が別に求めた値と一致し、ずれが約10分の1ずつになる（sin は約100分の1）', () => { for (const f of keys) for (const mode of ['right', 'left']) { const x = nums(t.table(MA.fix(t, { ...MA.initState(t), f, mode, st: 5 }), () => true).rows), I = f === 'root' ? simpson(u => 2 * u * u, 0, 1) : simpson(raw[f], 0, 1); [10, 100, 1000].forEach((n, i) => assert.ok(Math.abs(exactSum(f, n, mode) - x[i]) < 1.01e-4, `${f} ${n}`)); assert.ok(I - x[3] > -1e-9 && I - x[3] < 1e-4);
  const g = [10, 100, 1000].map(n => Math.abs(m.sum(f, n, mode) - I)); g.slice(1).forEach((v, i) => { const r = g[i] / v; assert.ok(f === 'sin' ? r > 90 && r < 110 : r > 8 && r < 16, `${f} ${r}`); }); } });
test('段階4のずれ：曲線と長方形の間の面積は、積んだ柱の面積より小さい（全部の n）', () => { for (const k of keys) for (const n of ns) { const f = raw[k], G = k === 'sin' ? x => (1 - Math.cos(Math.PI * x)) / Math.PI : k === 'sq' ? x => x ** 3 / 3 : k === 'root' ? x => 2 / 3 * x ** 1.5 : x => Math.log(1 + x); for (const mode of ['right', 'left']) { let e = 0; for (let i = 1; i <= n; i++) e += Math.abs(f(m.node(n, i, mode)) / n - (G(i / n) - G((i - 1) / n))); const c = m.column(k, n); assert.ok(e < (c ? c.w * (c.hi - c.lo) : 2 / n), `${k} ${n}`); } } });
test('段階の説明：6つで、選んだ端の x と合う。定積分の値は最後だけに出る', () => { const p = t.params.find(q => q.type === 'step'); for (const f of keys) for (const mode of ['right', 'left']) { const L = p.steps({ ...MA.initState(t), f, mode }); assert.equal(L.length, 6); assert.equal(/k-1/.test(L[1]), mode === 'left'); L.forEach((x, i) => assert.equal(/int/.test(x), i === 5)); } });
test('発問1の数値', () => { [[5, .1067], [10, .0517], [20, .0254]].forEach(([n, v]) => near(closed.sq(n) - 1 / 3, v, 5e-5, n)); });
/** 問題文のとおりに和を計算し、n と 2n から誤差の主な項を消して極限を見積もる */
const limit = (S, n = 20000) => 2 * S(2 * n) - S(n);
const sig = (a, b, f) => { let s = 0; for (let k = a; k <= b; k++) s += f(k); return s; };
test('練習1 立方の和', () => near(limit(n => sig(1, n, k => (k / n) ** 3 / n)), 1 / 4, 1e-8, '極限'));
test('練習2 1/(2n+k)', () => near(limit(n => sig(1, n, k => 1 / (2 * n + k))), Math.log(3 / 2), 1e-8, '極限'));
test('練習3 √(n+k)', () => near(limit(n => sig(n + 1, 2 * n, j => Math.sqrt(j)) / (n * Math.sqrt(n))), 2 * (2 * Math.SQRT2 - 1) / 3, 1e-8, '極限'));
test('練習4 k が 2n まで', () => near(limit(n => sig(1, 2 * n, k => n / (n + k) ** 2)), 2 / 3, 1e-8, '極限'));
test('練習5 はさみうちと最小の n', () => { const f = x => 1 / (1 + 2 * x), R = n => sig(1, n, k => f(k / n)) / n, L = n => sig(0, n - 1, k => f(k / n)) / n, I = Math.log(3) / 2; near(simpson(f, 0, 1), I, 1e-10, '定積分'); for (let n = 1; n <= 200; n++) assert.ok(R(n) < I && I < L(n)); let n = 1; while (L(n) - R(n) > .01) n++; assert.equal(n, 67); });
