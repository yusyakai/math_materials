import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t } = load('mA-euclid');
/** 別の方法：1から順に公約数を総当たりで探す */
const brute = (a, b) => { let g = 1; for (let d = 1; d <= Math.min(a, b); d++) if (a % d === 0 && b % d === 0) g = d; return g; };
const all = f => { for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) f(a, b); };
test('最後の正方形の1辺が公約数の総当たりと一致（1〜60の全部の組）', () => all((a, b) => assert.equal(m.cut(a, b, 9).g, brute(a, b), `${a},${b}`)));
test('割り算の式と余りの範囲、段数はスライダーの上限9以下でちょうど9もある', () => { let mx = 0; all((a, b) => { const L = m.steps(a, b); mx = Math.max(mx, L.length); L.forEach((d, i) => { assert.equal(d.a, d.b * d.q + d.r); assert.ok(d.r >= 0 && d.r < d.b); if (i) { assert.equal(d.a, L[i - 1].b); assert.equal(d.b, L[i - 1].r); } }); assert.equal(L[0].q === 0, a < b); }); assert.equal(mx, 9); assert.equal(t.params.find(p => p.key === 'k').max, mx); });
test('各段で、正方形と残りがますめを1回ずつおおう（重なり・すき間・はみ出しなし）', () => {
  const chk = (a, b) => { for (let k = 0; k <= 9; k++) { const r = m.cut(a, b, k), c = new Uint8Array(a * b); let area = 0;
    const fill = (x, y, w, h) => { assert.ok(x >= 0 && y >= 0 && x + w <= a && y + h <= b, `${a},${b},${k}`); area += w * h; for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) c[i + j * a]++; };
    r.sq.forEach(q => fill(q.x, q.y, q.s, q.s)); const sum = area; if (!r.done) fill(r.rest.x, r.rest.y, r.rest.w, r.rest.h); else assert.equal(sum, a * b);
    assert.equal(area, a * b); assert.ok(c.every(v => v === 1), `${a},${b},${k}`); if (k >= r.n) break; } };
  all((a, b) => { if ((a + 2 * b) % 5 === 0 || a === b || a === 1 || b === 1) chk(a, b); }); for (const [a, b] of [[55, 34], [34, 55], [51, 36], [36, 51], [60, 59], [60, 1]]) chk(a, b); });
test('各段の正方形は、その時の残りに入る最大の大きさで、もう入らなくなるまで切っている', () => all((a, b) => { if ((a * 7 + b) % 4) return; const n = m.steps(a, b).length; for (let k = 1; k <= n; k++) { const p = m.cut(a, b, k - 1).rest, r = m.cut(a, b, k), s = r.L[k - 1].b, w = r.done ? 0 : Math.min(r.rest.w, r.rest.h); if (r.L[k - 1].q) assert.equal(s, Math.min(p.w, p.h)); assert.ok(w < s); } }));
test('発問の数値', () => { assert.equal(m.steps(60, 59).length, 2); const L = m.steps(55, 34); assert.equal(L.length, 8); assert.ok(L.slice(0, -1).every(d => d.q === 1)); assert.equal(L[7].q, 2); assert.equal(m.steps(36, 51).length, m.steps(51, 36).length + 1); assert.equal(brute(51, 36), 3); });
test('練習1', () => assert.equal(brute(84, 30), 6));
test('練習2', () => { const g = brute(288, 126); assert.equal(g, 18); assert.equal(288 * 126 / g ** 2, 112); });
test('練習3', () => { assert.equal(brute(1001, 357), 7); assert.equal(357 * 143, 1001 * 51); assert.equal(brute(143, 51), 1); });
test('練習4 条件に合う長方形を総当たり', () => { const R = []; for (let b = 1; b <= 200; b++) for (let a = b; a <= 400; a++) { let w = a, h = b; const c = []; while (w && h) { let q = 0; if (w < h) [w, h] = [h, w]; while (w >= h) { w -= h; q++; } c.push([q, h]); } if (c.map(v => v[0]).join() === '2,3,4' && c[2][1] === 5) R.push([a, b]); } assert.deepEqual(R, [[150, 65]]); });
test('練習5', () => { const R = []; for (let n = 1; n <= 30; n++) if (brute(3 * n + 14, n + 2) === 4) R.push(n); assert.deepEqual(R, [2, 10, 18, 26]); });
