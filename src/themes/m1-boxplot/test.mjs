import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('m1-boxplot');
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} ≠ ${b}`);
const eq = (a, b, msg) => assert.deepEqual([...a], [...b], msg);
/** 別の方法1：並べ替えずに、k番目の値を「それ以下の個数」を数えて決める */
const kth = (a, k) => Math.min(...a.filter(v => a.filter(t => t <= v).length >= k));
/** 別の方法2：外側から1個ずつ取り除いていき、最後に残った1個か2個の平均を中央値とする */
const peel = a => { let b = [...a]; while (b.length > 2) { b.splice(b.indexOf(Math.min(...b)), 1); b.splice(b.indexOf(Math.max(...b)), 1); } return b.reduce((u, v) => u + v, 0) / b.length; };
const five = a => { const h = a.length >> 1, take = f => { const b = [...a], r = []; for (let i = 0; i < h; i++) r.push(b.splice(b.indexOf(f(...b)), 1)[0]); return r; }; return [Math.min(...a), peel(take(Math.min)), peel(a), peel(take(Math.max)), Math.max(...a)]; };
/** 偏差の合計が0になる所を二分法で探す（合計÷個数を使わない平均） */
const balance = a => { let l = -1e3, h = 1e3; for (let i = 0; i < 80; i++) { const c = (l + h) / 2; if (a.reduce((u, v) => u + v - c, 0) > 0) l = c; else h = c; } return (l + h) / 2; };
const clamp = (x, l, h) => Math.max(l, Math.min(h, x)), xs = MA.range(0, 32, 1), data = (n, x) => [x, ...m.BASE[n]].reverse();
for (const n of [11, 12]) test(`五数要約・平均・外れ値が別の数え方と一致 ${n}個（全スライダー値）`, () => {
  assert.equal(m.BASE[n].length, n - 1);
  for (const x of xs) {
    const a = data(n, x), r = m.solve(n, x), f = five(a), w = `x=${x}`;
    [r.min, r.q1, r.q2, r.q3, r.max].forEach((v, i) => near(v, f[i], `${w} 五数${i}`));
    r.items.forEach((t, i) => near(t.v, kth(a, i + 1), `${w} ${i + 1}番目`));
    near(r.mean, balance(a), `${w} 平均`); near(r.lo, f[1] - 1.5 * (f[3] - f[1]), w); near(r.hi, f[3] + 1.5 * (f[3] - f[1]), w);
    // 外れ値：箱の端からの距離が 1.5×四分位範囲 より遠いか（場合分けをしない判定）
    const far = a.filter(v => Math.max(f[1] - v, v - f[3]) > 1.5 * (f[3] - f[1])); eq(r.out, far.sort((p, q) => p - q), w);
    assert.ok(far.every(v => v === x), `外れ値になるのはPだけ ${w}`); assert.equal(r.pOut, far.length > 0);
    assert.equal(r.pOut, x < (n === 11 ? 2 : 3) || x > 28, `境目 ${w}`);
    const inn = a.filter(v => !far.includes(v)); near(r.wl, Math.min(...inn), w); near(r.wr, Math.max(...inn), w);
    assert.ok(r.wl <= r.q1 && r.wr >= r.q3 && r.iqr > 0, w);
    assert.equal(r.items[r.rank - 1].p, true); assert.equal(r.same, a.filter(v => v === x).length); assert.equal(r.rank, a.filter(v => v <= x).length);
    r.items.forEach((t, i) => assert.equal(t.k, r.items.slice(0, i).filter(u => u.v === t.v).length));
  }
});
test('席の番号：下位・上位は同じ個数で、奇数個なら真ん中を除く', () => { for (let n = 4; n <= 20; n++) { const a = Array.from({ length: n }, (_, i) => i + 1), f = five(a), s = m.summary(a); near(s.q1, f[1], n); near(s.q2, f[2], n); near(s.q3, f[3], n); } });
test('動く区間：Pのとなりの値ではさんだ式と一致（発問・解説の数値）', () => { for (const x of xs) { let r = m.solve(11, x); near(r.q1, clamp(x, 11, 13), x); near(r.q2, clamp(x, 13, 16), x); near(r.q3, clamp(x, 17, 19), x); near(r.mean, (150 + x) / 11, x);
  r = m.solve(12, x); near(r.q2, 14.5 + (clamp(x, 13, 17) - 13) / 2, x); near(r.mean, (169 + x) / 12, x); } });
test('発問の数値', () => { const a = m.solve(11, 24), b = m.solve(11, 32); near(b.mean - a.mean, 8 / 11, '平均'); for (const k of ['q1', 'q2', 'q3', 'min', 'hi']) near(a[k], b[k], k); assert.equal(b.max, 32); eq([a.q1, a.q3, a.hi], [13, 19, 28], '境目'); assert.equal(m.solve(11, 28).pOut, false); assert.equal(m.solve(11, 29).pOut, true); assert.equal(m.solve(11, 15).rank, 6); near(m.solve(12, 15).q2, 15.5, '12個'); near(m.solve(12, 16).q2, 16, '12個'); });
test('練習1', () => { const a = [7, 3, 12, 5, 9, 15, 4, 8, 10]; eq(five(a), [3, 4.5, 8, 11, 15]); near(11 - 4.5, 6.5, '四分位範囲'); });
test('練習2', () => { const a = [25, 6, 20, 28, 23, 18, 38, 24, 21, 26], f = five(a), d = f[3] - f[1]; eq(f, [6, 20, 23.5, 26, 38]); eq([f[1] - 1.5 * d, f[3] + 1.5 * d], [11, 35]); const o = a.filter(v => v < 11 || v > 35); eq(o, [6, 38]); const i = a.filter(v => !o.includes(v)); eq([Math.min(...i), Math.max(...i)], [18, 28]); });
test('練習3', () => { const a = [41, 50, 52, 57, 58, 62, 65, 71, 76, 88], b = a.map(v => v === 88 ? 98 : v), f = five(a), g = five(b); near(balance(a), 62, '条件：平均'); eq(f, [41, 52, 60, 71, 88], '条件'); near(balance(b), 63, '平均'); eq(g.slice(0, 4), f.slice(0, 4), '最大値以外は同じ'); assert.equal(g[4] - g[0], 57); assert.equal(f[4] - f[0], 47); });
/** 練習4：40個の小さい順の値を、五数要約が合うように作る */
const make = rnd => { const u = (l, h) => l + Math.floor(rnd() * (h - l + 1)), a = [], fix = { 1: 20, 40: 95 }; const e1 = u(0, 8), e2 = u(0, 6), e3 = u(0, 6); fix[10] = 45 - e1; fix[11] = 45 + e1; fix[20] = 60 - e2; fix[21] = 60 + e2; fix[30] = 70 - e3; fix[31] = 70 + e3;
  const ks = Object.keys(fix).map(Number).sort((p, q) => p - q); ks.forEach((k, i) => { a.push(fix[k]); const nx = ks[i + 1]; if (nx) for (let j = k + 1; j < nx; j++) a.push(u(fix[k], fix[nx])); }); return a.sort((p, q) => p - q); };
test('練習4', () => { let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, c = (a, f) => a.filter(f).length; let not1 = 0, not4 = 0, tight = [99, 99], n = 0;
  for (const g of [...Array(3000).fill(rnd), () => 0, () => .9999]) { const a = make(g); if (a.length !== 40 || five(a).join() !== '20,45,60,70,95') continue; n++;
    const x = c(a, v => v >= 60), y = c(a, v => v >= 45 && v <= 70); assert.ok(x >= 20); assert.ok(y >= 20); tight = [Math.min(tight[0], x), Math.min(tight[1], y)]; if (Math.abs(balance(a) - 60) > .5) not1++; if (c(a, v => v >= 45 && v < 60) <= c(a, v => v >= 60 && v < 70)) not4++; }
  assert.ok(n > 1000); assert.ok(not1 > 0 && not4 > 0, '①④には反例がある'); eq(tight, [20, 20], '20人ちょうどの例がある'); });
test('練習5', () => { const o = [4, 6, 9, 11, 13, 17]; const sol = []; for (let a = -40; a <= 80; a++) { const d = [...o, a], md = peel(d); near(md, a <= 9 ? 9 : a >= 11 ? 11 : a, `a=${a}`); if (Math.abs(balance(d) - md) < 1e-9) sol.push(a); } eq(sol, [3, 10, 17]); });
