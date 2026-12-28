import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA, t } = load('mA-conditional');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法1：100×100人を正方形に並べ、1人ずつ「病気か」「陽性か」を見て数え上げる */
const count = (p, q, r, neg) => { let a = 0, b = 0; for (let x = 0; x < 100; x++) for (let y = 0; y < 100; y++) { const sick = x < p, pos = y < (sick ? q : r); if (pos !== neg) sick ? a++ : b++; } return [a, b]; };
test('1人ずつの数え上げと人数・割合が一致（端の0%と100%を含む）', () => {
  const Q = [0, 1, 10, 37, 50, 90, 99, 100];
  for (const p of [...MA.range(0, 10), 20, 33, 50, 77, 98, 99, 100]) for (const q of Q) for (const r of Q) for (const neg of [false, true]) {
    const [a, b] = count(p, q, r, neg), z = m.solve(p, q, r, neg), at = `${p},${q},${r},${neg}`;
    assert.equal(z.a, a, at); assert.equal(z.b, b, at); assert.equal(z.rest, 10000 - a - b, at);
    if (a + b === 0) { assert.equal(z.rate, null, at); assert.equal(z.kind, 'none', at); } else near(z.rate, a / (a + b), 1e-12, at);
  }
});
/** 別の方法2：オッズ（病気:病気でない の比）に尤度の比をかける。スライダーの全目盛り */
test('全目盛り：オッズの計算と一致し、割合の上がり下がりが場合分けと合う', () => {
  for (let p = 0; p <= 100; p++) for (let q = 0; q <= 100; q++) for (let r = 0; r <= 100; r++) {
    const z = m.solve(p, q, r); if (z.rate === null) { if (!((p === 0 || q === 0) && (p === 100 || r === 0))) assert.fail(`${p},${q},${r}`); continue; }
    if (p < 100 && r > 0) { const o = p / (100 - p) * (q / r); if (Math.abs(z.rate - o / (1 + o)) > 1e-12) assert.fail(`${p},${q},${r}`); } else if (z.rate !== 1) assert.fail(`${p},${q},${r}`);
    const d = z.rate - p / 100, k = p === 0 || p === 100 ? 'edge' : Math.abs(d) < 1e-12 ? 'same' : d > 0 ? 'up' : 'down'; if (z.kind !== k) assert.fail(`${p},${q},${r}: ${z.kind} ${k}`);
  }
});
test('表の値と計算ボタンの結果が、1人ずつの数え上げと一致', () => { const n = x => Number(String(x).replace(/[^\d.]/g, ''));
  for (const p of [1, 5, 20, 45, 99]) for (const q of [1, 40, 90, 100]) for (const r of [0, 10, 40, 99]) { const R = t.table({ p, q, r, neg: false }, () => true); [false, true].forEach((neg, i) => { const [a, b] = count(p, q, r, neg), c = R.rows[i + 1]; near(n(c[1]), a / 1e4, 1e-12, '病気'); near(n(c[2]), b / 1e4, 1e-12, '病気でない'); near(n(c[3].value), a / (a + b), 5.1e-4, `割合 ${p},${q},${r},${neg}`); }); assert.equal(R.note !== '', q === r); } });
test('発問の数値', () => { const f = (...a) => { const [x, y] = count(...a, false); return x / (x + y); }; near(f(50, 90, 10), .9, 1e-12, 'p50'); near(f(1, 90, 10), .083, 5e-4, 'p1'); near(f(10, 90, 10), .5, 1e-12, '半分'); near(f(1, 100, 10), .092, 5e-4, '見落としなし'); near(f(1, 90, 1), .476, 5e-4, '誤り1%'); });
test('練習1 クラスの全員を並べて数える', () => { const c = Array.from({ length: 40 }, (_, i) => ({ dog: i < 16, cat: i < 6 || (i >= 16 && i < 19) })); const cat = c.filter(x => x.cat); near(cat.filter(x => x.dog).length / cat.length, 2 / 3, 1e-12, '練習1'); });
test('練習2 製品5000個を並べて数える', () => { let X = 0, Y = 0; for (let i = 0; i < 5000; i++) { const y = i >= 3500, bad = y ? (i - 3500) % 25 === 0 : i % 50 === 0; if (bad) y ? Y++ : X++; } near(Y / (X + Y), 6 / 13, 1e-12, '練習2'); });
test('練習3 くじの引き方90通りの数え上げ', () => { let all = 0, both = 0; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (i !== j && j < 3) { all++; if (i < 3) both++; } near(both / all, 2 / 9, 1e-12, '練習3'); });
test('練習4 陽性と陰性', () => { const [a, b] = count(2, 95, 10, false), [c, d] = count(2, 95, 10, true); assert.deepEqual([a, b, c, d], [190, 980, 10, 8820]); near(a / (a + b), 19 / 117, 1e-12, '(1)'); near(c / (c + d), 1 / 883, 1e-12, '(2)'); });
test('練習5 2回検査：1回ずつ更新した値と、1万人の数え上げの両方', () => {
  const up = x => { const o = x / (1 - x) * 9; return o / (1 + o); }; near(up(.01), 1 / 12, 1e-12, '1回'); near(up(up(.01)), 9 / 20, 1e-12, '2回');
  let s = 0, w = 0; for (let g = 0; g < 100; g++) for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const k = g < 1 ? 9 : 1; if (i < k && j < k) g < 1 ? s++ : w++; } near(s / (s + w), 9 / 20, 1e-12, '数え上げ'); });
