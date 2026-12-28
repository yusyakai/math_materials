import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mB-confidence');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 標準正規分布の確率を台形公式で（0から z まで） */
const phi = (z, N = 20000) => { let s = 0; for (let i = 0; i <= N; i++) s += (i && i < N ? 1 : .5) * Math.exp(-((z * i / N) ** 2) / 2); return s * z / N / Math.sqrt(2 * Math.PI); };
const NS = MA.range(m.NMIN, m.NMAX, 1);
test('係数 1.96 と 2.58 が 95%・99% に対応する（数値積分）', () => { near(2 * phi(m.Z[95]), .95, 5e-4, '95'); near(2 * phi(m.Z[99]), .99, 5e-4, '99'); });
test('標本平均の分布の曲線：全面積1、帯の外が5%・1%（数値積分）', () => { for (const n of [16, 25, 64, 100]) for (const lv of [95, 99]) { const h = m.half(n, m.Z[lv]), I = (a, b) => { let s = 0; for (let i = 0; i < 4000; i++) s += m.pdf(a + (b - a) * (i + .5) / 4000, n); return s * (b - a) / 4000; }; near(I(20, 80), 1, 1e-6, n); near(I(m.m - h, m.m + h), lv / 100, 5e-4, n); } });
test('区間の幅：両端の差・4倍で半分・全スライダー値', () => { for (const lv of [95, 99]) for (const n of NS) { const r = m.set(1, n, lv); for (const q of r.rows) near((q.hi - q.lo) ** 2 * n, (2 * m.Z[lv] * m.sd) ** 2, 1e-6, `n=${n}`); }
  near(2 * m.set(1, 25, 95).h, 7.84, 1e-12); near(2 * m.set(1, 100, 95).h, 3.92, 1e-12); near(m.set(1, 16, 95).h / m.set(1, 64, 95).h, 2, 1e-12); near(m.set(1, 25, 99).h / m.set(1, 25, 95).h, 1.32, .005); });
test('含む・含まない：もとのデータから平均を計算し直し、標準化した値の大きさで判定した結果と一致（全50回・全n）', () => {
  for (let k = 1; k <= m.SETS; k++) { const D = Array.from({ length: m.L }, (_, i) => m.obs(k, i)); for (const n of k <= 5 ? NS : [16, 25, 50, 100]) for (const lv of [95, 99]) { const r = m.set(k, n, lv); let c = 0;
    D.forEach((d, i) => { const x = d.slice(0, n).reduce((a, v) => a + v, 0) / n, q = r.rows[i]; near(q.x, x, 1e-9, `k=${k} i=${i}`); const z = Math.abs(x - 50) * Math.sqrt(n) / 10, hit = z <= m.Z[lv]; assert.equal(q.hit, hit); c += hit; }); assert.equal(r.hits, c); } } });
test('境目：端がちょうど m なら含む、少しでも外れたら含まない', () => { assert.equal(m.covers(50, 57.84), true); assert.equal(m.covers(42.16, 50), true); assert.equal(m.covers(50.001, 57.841), false); assert.equal(m.covers(42.159, 49.999), false); });
test('同じ番号ならいつも同じ標本（再現する）', () => { const o = load('mB-confidence').m; assert.deepEqual([...m.obs(7, 3)], [...o.obs(7, 3)]); assert.notDeepEqual([...m.obs(7, 3)], [...m.obs(8, 3)]); });
test('母集団の値 20万個：平均50・標準偏差10・1σと1.96σの割合が正規分布に合う', () => { let s = 0, q = 0, c1 = 0, c2 = 0, N = 0; for (let k = 1; k <= m.SETS; k++) for (let i = 0; i < m.L; i++) for (const v of m.obs(k, i)) { const u = v - 50; s += u; q += u * u; c1 += Math.abs(u) <= 10; c2 += Math.abs(u) <= 19.6; N++; } assert.equal(N, 200000); near(s / N, 0, .1, '平均'); near(Math.sqrt(q / N), 10, .1, '標準偏差'); near(c1 / N, 2 * phi(1), .005); near(c2 / N, .95, .003); });
/** 画面とは別の作り方：一様乱数12個の和で正規分布に近い値を作り、2万本の区間を調べる */
test('別の乱数で2万本：含む割合が95%・99%前後、n によらない', () => {
  let a = 20251; const u = () => (a = (a * 48271) % 2147483647) / 2147483647;
  for (const n of [16, 64]) { const N = 20000; let c5 = 0, c9 = 0; for (let j = 0; j < N; j++) { let s = 0; for (let i = 0; i < n; i++) { let w = -6; for (let q = 0; q < 12; q++) w += u(); s += 50 + 10 * w; } const x = s / n, h = m.half(n, 1.96), H = m.half(n, 2.58); c5 += x - h <= 50 && 50 <= x + h; c9 += x - H <= 50 && 50 <= x + H; } near(c5 / N, .95, .006, `95 n=${n}`); near(c9 / N, .99, .003, `99 n=${n}`); } });
test('画面と同じ疑似乱数で2万本：95%・99%前後', () => { const g = m.normals(2024), N = 20000, n = 25; let c5 = 0, c9 = 0; for (let j = 0; j < N; j++) { let s = 0; for (let i = 0; i < n; i++) s += 50 + 10 * g(); const x = s / n; c5 += Math.abs(x - 50) <= 3.92; c9 += Math.abs(x - 50) <= 5.16; } near(c5 / N, .95, .005); near(c9 / N, .99, .003); });
test('画面の2000本：どの n でも含む割合が95%・99%に近く、合計は各回の和', () => { for (const n of NS) for (const [lv, e] of [[95, .017], [99, .008]]) { const T = m.total(m.SETS, n, lv); near(T[49] / 2000, lv / 100, e, `n=${n}`); let c = 0; T.forEach((v, i) => { c += m.set(i + 1, n, lv).hits; assert.equal(v, c); }); } });
test('丸が帯の中にあることと、区間が m を含むことは同じ（全50回・全n）', () => { for (let k = 1; k <= m.SETS; k++) for (const n of k <= 5 ? NS : [16, 25, 64, 100]) for (const [lv, z] of [[95, 1.96], [99, 2.58]]) for (const q of m.set(k, n, lv).rows) assert.equal(q.hit, (q.x - 50) ** 2 * n <= (10 * z) ** 2); });
/** 表のボタンの値：もとのデータから含まない本数を数え直す（どの k でも、画面の文字と一致） */
const cell = (s, i) => t.table(MA.fix(t, { ...MA.initState(t), ...s }), () => true).rows[i][1];
test('表の本数と平均：データから数え直した値と一致', () => { for (const [n, lv, z] of [[25, 95, 1.96], [100, 95, 1.96], [16, 99, 2.58]]) { let c = 0; for (let k = 1; k <= m.SETS; k++) { let now = 0; for (let i = 0; i < m.L; i++) { const x = m.obs(k, i).slice(0, n).reduce((a, v) => a + v, 0) / n; if (Math.abs(x - 50) * Math.sqrt(n) / 10 > z) now++; } c += now;
  assert.equal(cell({ k, n, lv }, 0).value, `$${now}$ 本`); const v = cell({ k, n, lv }, 1).value; assert.ok(v.startsWith(`$\\dfrac{${c}}{${k}}`), v); near(+v.match(/([\d.]+)\$ 本$/)[1], c / k, .005001); } } });
test('50回くり返した平均の本数は、どの n でも目安の 2本・0.4本に近い', () => { for (const n of NS) for (const [lv, y, e] of [[95, 2, .3], [99, .4, .2]]) near((2000 - m.total(50, n, lv).pop()) / 50, y, e, `n=${n} ${lv}`); near((2000 - m.total(50, 25, 95).pop()) / 50, 2, .05); });
test('グラフの点が枠に入る（1回ごとの本数の最大）', () => { for (const lv of [95, 99]) for (const n of NS) for (let k = 1; k <= m.SETS; k++) assert.ok(m.L - m.set(k, n, lv).hits <= 8, `k=${k} n=${n}`); });
test('全部の区間と点が図の枠に入る', () => { const [a, b] = t.plots[0].view.x; for (let k = 1; k <= m.SETS; k++) for (const n of NS) for (const q of m.set(k, n, 99).rows) assert.ok(q.lo > a && q.hi < b, `k=${k} n=${n}: ${q.lo}〜${q.hi}`); });
test('練習1 袋の重さ', () => { const s = Math.sqrt(36 / 144); near(202.5 - 1.96 * s, 201.52, 1e-9); near(202.5 + 1.96 * s, 203.48, 1e-9); });
/** 二次不等式 n(R-p)^2 ≦ z^2 R(1-R) を満たす p の範囲を細かく走査する */
test('練習2 母比率', () => { const ok = MA.range(.1, .3, .0001).filter(p => 400 * (.2 - p) ** 2 <= 1.96 ** 2 * .16 + 1e-12); near(ok[0], .161, 5e-4); near(ok[ok.length - 1], .239, 5e-4); const r = m.ratio(.2, 400, 1.96); assert.equal(r.map(v => v.toFixed(3)).join(), '0.161,0.239'); });
test('練習3 幅を6以下にする最小の n（1つずつ調べる）', () => { let n = 1; while (2 * 1.96 * Math.sqrt(225 / n) > 6) n++; assert.equal(n, 97); });
test('練習4 20人の区間（二項分布を全部たす）', () => { let P = [1]; for (let i = 0; i < 20; i++) { const Q = Array(P.length + 1).fill(0); P.forEach((v, j) => { Q[j] += v * .95; Q[j + 1] += v * .05; }); P = Q; } near(P.reduce((s, v, j) => s + v * j, 0), 1, 1e-9); near(P[0], .36, .005); near(P.slice(1).reduce((a, b) => a + b), .64, .005); near(.95 ** 10, .599, 5e-4); near(.599 ** 2, .36, .005); });
test('練習5 どんな標本比率でも幅0.05以下（R を走査）', () => { const w = n => Math.max(...MA.range(0, 1, .001).map(R => { const [a, b] = m.ratio(R, n, 1.96); return b - a; })); assert.ok(w(1537) <= .05); assert.ok(w(1536) > .05); });
