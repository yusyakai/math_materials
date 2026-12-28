import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mA-repeated-trials');
/** 別の方法：○×の並び 2^n 通りを全部作る（nCk の公式も p^k の式も使わない） */
const all = n => Array.from({ length: 2 ** n }, (_, b) => Array.from({ length: n }, (_, i) => !(b >> i & 1)));
/** 並び1つの重み：1回ごとに成功なら a、失敗なら b-a をかける。確率は 重み/b^n */
const weight = (s, a, b) => s.reduce((w, x) => w * (x ? a : b - a), 1);
/** 条件 ok に合う並びの重みの和 */
const total = (n, a, b, ok) => all(n).filter(ok).reduce((t, s) => t + weight(s, a, b), 0);
const wins = s => s.filter(Boolean).length;
const same = (N, D, a, b) => assert.equal(N * b, a * D);
for (const p of ['1/6', '1/3', '1/2', '2/3']) test(`k回成功する確率・本数・頂上が全数え上げと一致 p=${p}`, () => {
  const [a, b] = p.split('/').map(Number);
  for (let n = 1; n <= 6; n++) { const N = Array(n + 1).fill(0), cnt = Array(n + 1).fill(0); for (const s of all(n)) { N[wins(s)] += weight(s, a, b); cnt[wins(s)]++; }
    for (let k = 0; k <= n; k++) { const seen = new Set();
      for (let j = 1; j <= cnt[k]; j++) { const r = m.solve({ p, n, k, j }); assert.deepEqual([...r.N], N); assert.equal(r.count, cnt[k]); assert.equal(r.seq.length, n); assert.equal(wins([...r.seq]), k);
        assert.equal(weight([...r.seq], a, b), r.one, 'どの道も積が同じ'); assert.deepEqual([...r.pts[n]], [k, n - k]); seen.add([...r.seq].join());
        const M = Math.max(...N); assert.deepEqual([...r.modes], N.flatMap((v, i) => v === M ? [i] : [])); assert.equal(r.side === 1, N[k] === M); if (r.side === 0) assert.ok(N[k + 1] > N[k]); if (r.side === 2) assert.ok(N[k - 1] > N[k]); }
      assert.equal(seen.size, cnt[k], '番号ごとに違う道'); }
    assert.equal(N.reduce((x, y) => x + y), b ** n); } });
test('表の計算ボタンの結果が全数え上げと一致し、道を変えても1本の確率は同じ', () => { const val = c => { const x = c.value.replace(/\$/g, ''), z = x.match(/^\\frac\{(\d+)\}\{(\d+)\}$/); return z ? z[1] / z[2] : Number(x); }, near = (x, y) => assert.ok(Math.abs(x - y) < 1e-12, `${x} ${y}`);
  for (const p of ['1/6', '1/3', '1/2', '2/3']) for (let n = 1; n <= 6; n++) for (let k = 0; k <= n; k++) { const [a, b] = p.split('/').map(Number), A = all(n).filter(s => wins(s) === k); for (let j = 1; j <= A.length; j++) { const R = t.table({ p, n, k, j, st: 4 }, () => true).rows.map(r => r[1]); near(val(R[0]), weight(A[0], a, b) / b ** n); near(val(R[1]), A.length); near(val(R[2]), total(n, a, b, s => wins(s) === k) / b ** n); near(R[0].label.match(/\{\d+\}\{\d+\}/g).reduce((w, f) => { const [x, y] = f.match(/\d+/g); return w * x / y; }, 1), val(R[0])); } } });
test('道の本数は手前の2点の和（足し算だけの表と一致）', () => { let row = [1]; for (let n = 1; n <= 8; n++) { row = [...row, 0].map((v, i) => v + (row[i - 1] || 0)); row.forEach((v, k) => assert.equal(m.comb(n, k), v)); } assert.equal(m.comb(3, 4), 0); assert.equal(m.comb(3, -1), 0); });
test('発問：n=5 はどの p でも頂上が2つ並び、n=6 では並ばない', () => { for (const p of ['1/6', '1/3', '1/2', '2/3']) { assert.equal(m.solve({ p, n: 5, k: 0 }).modes.length, 2); assert.equal(m.solve({ p, n: 6, k: 0 }).modes.length, 1); } });
test('発問：p=1/3, n=4 では1本の確率は k=0、合計は k=1 が最大', () => { const w = k => m.solve({ p: '1/3', n: 4, k }).one; assert.equal(w(0), 16); assert.equal(w(1), 8); assert.deepEqual([...m.solve({ p: '1/3', n: 4, k: 0 }).N], [16, 32, 24, 8, 1]); });
test('並べる図：全部の並びが1回ずつ出て、入れかえは○を○へ、×を×へ移すだけ', () => { for (let n = 1; n <= 6; n++) for (let k = 0; k <= n; k++) { const L = [...m.list(n, k)].map(s => [...s]), A = all(n).filter(s => wins(s) === k); assert.deepEqual(L.map(String).sort(), A.map(String).sort()); assert.ok(L[0].slice(0, k).every(Boolean), '先頭は○を前につめた並び'); const j = m.second(n, k); assert.ok(j >= 1 && j <= L.length && (j > 1) === (L.length > 1)); const o = [...m.order(L[0], L[j - 1])]; assert.deepEqual([...o].sort(), Array.from({ length: n }, (_, i) => i)); L[0].forEach((v, i) => assert.equal(L[j - 1][o[i]], v)); } });
test('並べる図：どの n, k でもカードが枠に入る（スマホとPC）', () => { for (const [W, H, f] of [[366, 395, 15], [366, 300, 15], [860, 480, 22], [860, 560, 24]]) for (let c = 1; c <= 20; c++) for (let n = 1; n <= 6; n++) { const w = m.roomy(c, W), side = w ? 3.6 * f : .8 * f, q = m.grid(c, n, W - f, H - 4.7 * f, side, w ? 2.3 * f : f); assert.ok(q, `${W}x${H} ${c}枚 n=${n}`); assert.ok(q.cols * q.rows >= c && (n * q.b + side) * q.cols <= W - f + 1e-6 && q.rows * q.b * 1.3 <= H - 4.7 * f + 1e-6 && q.b >= 12, `${W}x${H} ${c}枚 n=${n} ${q.b}`); } });
test('段階：どの n, k でも5段階。計算の表は、段階が進むと1行ずつふえる', () => { const S = t.params.find(x => x.type === 'step').steps; for (let n = 1; n <= 6; n++) for (let k = 0; k <= n; k++) { const L = S({ n, k, p: '1/6' }); assert.equal(L.length, 5); assert.equal(/1通りだけ/.test(L[2]), all(n).filter(s => wins(s) === k).length === 1); assert.deepEqual([0, 1, 2, 3, 4].map(st => (t.table({ ...MA.initState(t), n, k, st }, () => true) || { rows: [] }).rows.length), [0, 1, 1, 2, 3]); } });
test('練習1 赤1白3から戻しながら5回、赤2回', () => { let c = 0; for (let i = 0; i < 4 ** 5; i++) { let r = 0; for (let t = i, h = 0; h < 5; h++, t = Math.floor(t / 4)) r += t % 4 === 0; c += r === 2; } same(c, 4 ** 5, 135, 512); });
test('練習2 右5上3の道順、点Pを通る道', () => { const A = all(8).filter(s => wins(s) === 5); assert.equal(A.length, 56); assert.equal(A.filter(s => wins(s.slice(0, 3)) === 2).length, 30); });
test('練習3 数直線を動く点', () => { const pos = s => s.reduce((x, h) => x + (h ? 2 : -1), 0), c = f => all(6).filter(s => f(pos(s))).length; same(c(x => x === 0), 64, 15, 64); same(c(x => x > 5), 64, 11, 32); });
test('練習4 4試合目で3勝目', () => { same(total(4, 2, 3, s => wins(s) === 3 && wins(s.slice(0, 3)) === 2), 81, 8, 27); });
test('練習5 20回で1の目が最も出やすい回数', () => { let d = [1]; for (let i = 0; i < 20; i++) d = [...d, 0].map((v, k) => v * 5 / 6 + (d[k - 1] || 0) / 6); assert.equal(d.indexOf(Math.max(...d)), 3); for (let k = 1; k <= 20; k++) assert.ok(Math.abs(d[k] / d[k - 1] - (21 - k) / (5 * k)) < 1e-9); });
