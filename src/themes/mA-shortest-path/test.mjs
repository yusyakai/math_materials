import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m: M, MA, t: TH } = load('mA-shortest-path');
/** 別の方法：矢印の列 2^(m+n) 通りを全部作り、→がちょうど m 個のものを経路とする（足し算の表も nCk も使わない） */
const all = (m, n) => { const L = m + n, r = []; for (let b = 0; b < 2 ** L; b++) { const s = Array.from({ length: L }, (_, i) => !(b >> i & 1)); if (s.filter(Boolean).length === m) r.push(s); } return r; };
const pts = s => { let x = 0, y = 0; return [[0, 0], ...s.map(v => v ? [++x, y] : [x, ++y])]; };
const key = s => s.map(v => v ? 'r' : 'u').join('');
const has = (s, a, b) => pts(s).some(p => p[0] === a && p[1] === b);
/** 条件つきで S→(i,j) の行き方：全数え上げの列を数える。via は P が (i,j) の先にあるときは P まで行けること */
const count = (i, j, mode, a, b) => { const l = all(i, j); if (mode === 'look') return l.length; if (mode === 'block') return l.filter(s => !has(s, a, b)).length; return i <= a && j <= b ? l.length : l.filter(s => has(s, a, b)).length; };
test('スライダーの番号はいつも 1〜N で、N≦70 なら全部の道に1つずつ当たる', () => {
  for (let N = 1; N <= 924; N++) { const v = MA.range(1, M.T, 1).map(t => M.pick(t, N)); assert.ok(v.every(x => Number.isInteger(x) && x >= 1 && x <= N)); assert.equal(new Set(v).size, Math.min(N, M.T)); if (N > M.T) assert.equal(v[M.T - 1], N); } assert.equal(M.pick(5, 0), 0); });
for (let m = 1; m <= 6; m++) test(`交差点の数・道の総数・選んだ道が全数え上げと一致 横${m}（縦1〜6、P は端と S,G を含む全位置）`, () => {
  for (let n = 1; n <= 6; n++) { const A = all(m, n), K = A.map(key), PT = A.map(s => new Set(pts(s).map(String)));
    for (const mode of ['look', 'via', 'block']) for (let a = 0; a <= m; a++) for (let b = 0; b <= n; b++) {
      const good = new Set(K.filter((_, i) => mode === 'look' || PT[i].has(`${a},${b}`) === (mode === 'via'))), r = M.solve({ m, n, mode, px: a, py: b, t: 1 });
      assert.equal(r.N, good.size); assert.equal(r.total, A.length); assert.equal(r.via, PT.filter(p => p.has(`${a},${b}`)).length); assert.equal(mode === 'block' ? r.total - r.via : mode === 'via' ? r.via : r.total, r.N);
      if (mode === 'look' && a + b) assert.equal(r.left + r.below, r.up[a][b]);
      const seen = new Set(); for (const t of MA.range(1, M.T, r.N > M.T ? 23 : 1)) { const q = M.solve({ m, n, mode, px: a, py: b, t }); if (!r.N) { assert.equal(q.seq.length, 0); continue; } const k = key([...q.seq]); assert.ok(good.has(k)); assert.deepEqual([...q.pts].map(p => [...p]), pts([...q.seq])); seen.add(k); }
      if (r.N <= M.T) assert.equal(seen.size, r.N, 'どの道も1回は出る'); } } });
test('途中の交差点の数が全数え上げと一致', () => { for (const [m, n] of [[4, 3], [3, 5], [1, 4], [5, 5]]) for (const mode of ['look', 'via', 'block']) for (let a = 0; a <= m; a++) for (let b = 0; b <= n; b++) { const r = M.solve({ m, n, mode, px: a, py: b }); for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) assert.equal(r.up[i][j], count(i, j, mode, a, b), `${m}x${n} ${mode} P(${a},${b}) (${i},${j})`); } });
test('表の2つの数え方が、どちらも全数え上げの数になる（全部の m, n, 条件, P）', () => { const num = c => Number(c.value.replace(/\$/g, '')); for (let m = 1; m <= 6; m++) for (let n = 1; n <= 6; n++) for (const mode of ['look', 'via', 'block']) for (let px = 0; px <= m; px++) for (let py = 0; py <= n; py++) {
  if (m + n > 8 && (px + 2 * py) % 5) continue; const N = count(m, n, mode, px, py), R = TH.table({ m, n, mode, px, py, t: 1 }, () => true).rows, at = `${m},${n},${mode},${px},${py}`; assert.equal(num(R[0][0]), N, at); if (typeof R[0][1] === 'string') assert.ok(mode === 'block' && px === m && py === n && N === 0, at); else assert.equal(num(R[0][1]), N, at); } });
test('境目：P が S,G と重なる', () => { for (const [px, py] of [[0, 0], [4, 3]]) { assert.equal(M.solve({ m: 4, n: 3, mode: 'via', px, py }).N, 35); assert.equal(M.solve({ m: 4, n: 3, mode: 'block', px, py }).N, 0); } });
test('P が町の外に残らない', () => { const s = MA.fix(TH, { ...MA.initState(TH), px: 6, py: 6, m: 2, n: 1 }); assert.deepEqual([s.px, s.py], [2, 1]); });
test('発問3：3歩で着く4点を通る道', () => { const A = all(4, 3), v = [0, 1, 2, 3].map(a => A.filter(s => has(s, a, 3 - a)).length); assert.deepEqual(v, [1, 12, 18, 4]); assert.equal(A.length, 35); });
test('発問4：数が変わるのは P から先の交差点だけ', () => { for (let i = 0; i <= 4; i++) for (let j = 0; j <= 3; j++) assert.equal(count(i, j, 'block', 2, 1) !== count(i, j, 'look'), i >= 2 && j >= 1); assert.equal(count(4, 3, 'block', 2, 1), 17); });
test('練習1', () => { assert.equal(all(5, 2).length, 21); });
test('練習2', () => { const A = all(5, 4); assert.equal(A.length, 126); assert.equal(A.filter(s => has(s, 2, 2)).length, 60); assert.equal(A.filter(s => !has(s, 2, 2)).length, 66); });
test('練習3', () => { const A = all(5, 3), one = s => s.slice(0, 4).filter(v => !v).length === 1; assert.equal(A.filter(one).length, 24); assert.ok(A.every(s => one(s) === has(s, 3, 1))); });
test('練習4', () => { const A = all(4, 4), edge = s => pts(s).some((p, i, q) => String(p) === '2,2' && String(q[i + 1]) === '3,2'); assert.equal(A.filter(edge).length, 18); assert.equal(A.filter(s => !edge(s)).length, 52); assert.equal(A.filter(s => !edge(s) && !has(s, 1, 3)).length, 36); });
test('練習5（表の途中の数も）', () => { const f = (m, n) => all(m, n).filter(s => pts(s).every(([x, y]) => x >= y)).length; assert.equal(f(5, 3), 28); assert.deepEqual([3, 4, 5].map(x => f(x, 3)), [5, 14, 28]); assert.deepEqual([2, 3, 4, 5].map(x => f(x, 2)), [2, 5, 9, 14]); assert.deepEqual([1, 2, 3, 4, 5].map(x => f(x, 1)), [1, 2, 3, 4, 5]); });
