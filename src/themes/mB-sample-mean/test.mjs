import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t } = load('mB-sample-mean');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const KEYS = ['flat', 'skew', 'two'], W = { flat: [1, 1, 1, 1, 1, 1], skew: [6, 1, 1, 1, 1, 0], two: [5, 4, 2, 0, 1, 4] }, MV = { flat: [7 / 2, 35 / 12], skew: [2, 2], two: [3, 4] };
/** 別の方法：n 個の値の組 6^n 通りをすべて作り、合計ごとに重みの積（整数）を足す */
const enumerate = (w, n) => { const c = {}; let all = 0; for (let i = 0; i < 6 ** n; i++) { let k = i, sum = 0, q = 1; for (let j = 0; j < n; j++) { const d = k % 6; k = (k - d) / 6; sum += d + 1; q *= w[d]; } c[sum] = (c[sum] || 0) + q; all += q; } return { c, all }; };
/** シンプソンの公式。正規分布の面積を数値で求める */
const integ = (f, a, b, N = 2000) => { const h = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
test('標本平均の分布が 6^n 通りの全数え上げと一致（n=1〜7、3種）', () => { for (const pop of KEYS) for (let n = 1; n <= 7; n++) { const r = m.solve({ pop, n }), { c, all } = enumerate(W[pop], n); assert.equal(r.D.length, 5 * n + 1); for (const q of r.D) { const k = Math.round(q.x * n); near(q.p, (c[k] || 0) / all, 1e-12, `${pop} n=${n} 合計${k}`); near(q.d / n, q.p, 1e-12, '棒の面積'); } } });
test('平均・分散が公式 m, σ²/n と一致し、面積の合計は1（全スライダー値）', () => { for (const pop of KEYS) { const [mu, v] = MV[pop]; for (let n = 1; n <= 30; n++) { const r = m.solve({ pop, n }); near(r.M.m, mu, 1e-12, '母平均'); near(r.M.v, v, 1e-12, '母分散'); near(r.X.m, mu, 1e-10, `平均 ${pop} n=${n}`); near(r.X.v, v / n, 1e-10, `分散 ${pop} n=${n}`); near(r.se ** 2, v / n, 1e-12, '標準偏差'); near(r.D.reduce((a, q) => a + q.d / n, 0), 1, 1e-10, '面積'); } } });
test('さいころ：包除原理の公式との一致（n=10 まで）', () => { const C = (a, b) => { let r = 1; for (let i = 0; i < b; i++) r = r * (a - i) / (i + 1); return r; }; for (const n of [1, 2, 3, 5, 8, 10]) for (const q of m.solve({ pop: 'flat', n }).D) { const s = Math.round(q.x * n); let c = 0; for (let j = 0; s - 6 * j >= n; j++) c += (-1) ** j * C(n, j) * C(s - 6 * j - 1, n - 1); near(q.p, c / 6 ** n, 1e-9, `n=${n} s=${s}`); } });
test('曲線の面積は1、n=30 では棒の累積確率との差が小さい', () => { for (const pop of KEYS) { const r = m.solve({ pop, n: 30 }), f = x => m.pdf(x, r.M.m, r.se); near(integ(f, r.M.m - 8 * r.se, r.M.m + 8 * r.se), 1, 1e-9, '面積'); let c = 0; for (const q of r.D) { c += q.p; near(c, integ(f, r.M.m - 9 * r.se, q.x + 1 / 60), .02, `累積 ${pop} ${q.x}`); } } });
test('発問の答え：山の数、頂上の位置、標準偏差', () => {
  const h = (pop, n) => m.humps(m.solve({ pop, n }).D); assert.equal(h('two', 1), 2); assert.equal(h('two', 2), 3); assert.ok(h('two', 8) > 1); for (let n = 9; n <= 30; n++) assert.equal(h('two', n), 1, `n=${n}`);
  for (let n = 2; n <= 30; n++) assert.equal(h('flat', n), 1);
  const top = n => m.solve({ pop: 'skew', n }).D.reduce((a, q) => q.p > a.p ? q : a).x; assert.equal(top(1), 1); assert.ok(top(30) > 1.85 && top(30) < 2, `頂上 ${top(30)}`);
  near(m.solve({ pop: 'two', n: 4 }).X.sd, 1, 1e-10, 'n=4'); near(m.solve({ pop: 'two', n: 8 }).X.sd, .71, .005, 'n=8'); near(m.solve({ pop: 'two', n: 16 }).X.sd, .5, 1e-10, 'n=16');
  assert.equal(enumerate(W.flat, 2).c[7], 6); assert.equal(enumerate(W.flat, 2).c[2], 1); });
test('棒と曲線のずれ（曲線の頂上に対する％）', () => { for (const [name, pop, row] of [['平ら', 'flat', [8.3, 3.1, 1.6, .5]], ['山が2つ', 'two', [61.2, 18.7, 6, 2.5]], ['かたよる', 'skew', [119.8, 33, 8.5, 4.7]]]) { [2, 5, 10, 30].forEach((n, i) => { const { c, all } = n <= 5 ? enumerate(W[pop], n) : { c: Object.fromEntries(m.sums(pop, n).map((p, k) => [k + n, p])), all: 1 }, [mu, v] = MV[pop], pk = 1 / Math.sqrt(2 * Math.PI * v / n); let g = 0; for (let k = n; k <= 6 * n; k++) g = Math.max(g, Math.abs((c[k] || 0) / all * n / pk - Math.exp(-((k / n - mu) ** 2) * n / 2 / v))); near(row[i], g * 100, .051, `${name} n=${n}`); near(m.solve({ pop, n }).gap, g, 1e-9, `gap ${name} n=${n}`); }); } });
test('練習1 平均50・標準偏差2', () => { /* 平均50・標準偏差12の2点分布 {38,62} を36回：二項分布で直接計算 */ let c = 1 / 2 ** 36, e = 0, v = 0; for (let k = 0; k <= 36; k++) { const x = (62 * k + 38 * (36 - k)) / 36; e += x * c; v += (x - 50) ** 2 * c; c = c * (36 - k) / (k + 1); } near(e, 50, 1e-9, '平均'); near(Math.sqrt(v), 2, 1e-9, '標準偏差'); });
test('練習2 札の全数え上げ', () => { const L = [2, 2, 5], c = {}; let e = 0, e2 = 0; for (const a of L) for (const b of L) { const x = (a + b) / 2; c[x] = (c[x] || 0) + 1; e += x / 9; e2 += x * x / 9; } assert.deepEqual(c, { 2: 4, 3.5: 4, 5: 1 }); near(e, 3, 1e-12, '平均'); near(Math.sqrt(e2 - e * e), 1, 1e-12, '標準偏差'); });
test('練習3 最小の n は 57', () => { let n = 1; while (225 / n > 4) n++; assert.equal(n, 57); });
test('練習4 0.0668', () => { const f = x => phi((x - 60) / 2) / 2; near(integ(f, 63, 90), .0668, 5e-5, '確率'); });
test('練習5 0.8664 と n=180', () => {
  near(integ(phi, -1.5, 1.5), .8664, 1e-4, '(1)'); const P = n => { const d = m.sums('flat', n); let p = 0; d.forEach((q, k) => { const x = (n + k) / n; if (x >= 3.25 - 1e-9 && x <= 3.75 + 1e-9) p += q; }); return p; };
  near(P(105), .8664, .012, '正確な分布とも近い'); let n = 1; while (.25 < 1.96 * Math.sqrt(35 / 12 / n)) n++; assert.equal(n, 180); near(P(180), .95, .01, '(2) 正確な分布とも近い'); });
