import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('m1-correlation');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const avg = a => a.reduce((u, v) => u + v, 0) / a.length;
/** 別の方法1：xyの平均−平均の積、2乗の平均−平均の2乗（偏差を使わない） */
const byMoments = pts => { const x = pts.map(p => p[0]), y = pts.map(p => p[1]), c = avg(pts.map(p => p[0] * p[1])) - avg(x) * avg(y), v = a => avg(a.map(t => t * t)) - avg(a) ** 2; return { c, r: c / Math.sqrt(v(x) * v(y)) }; };
/** 別の方法2：標準化した値の積の平均。標準偏差は「すべての2点の差の2乗の平均の半分」から求める */
const byZ = pts => { const sd = a => Math.sqrt(avg(a.flatMap(p => a.map(q => (p - q) ** 2))) / 2), z = a => { const u = avg(a), s = sd(a); return a.map(t => (t - u) / s); }, X = z(pts.map(p => p[0])), Y = z(pts.map(p => p[1])); return avg(X.map((t, i) => t * Y[i])); };
const grid = MA.range(0, 10, .5), kinds = Object.keys(m.DATA);
for (const d of kinds) test(`共分散と相関係数が別の2通りの式と一致 ${d}（Pの全位置・横軸の2通り）`, () => {
  for (const x of grid) for (const y of grid) { let r0; for (const tr of ['raw', 'lin']) {
    const p = m.points(d, x, y, tr), s = m.stats(p), b = byMoments(p), w = `P=(${x},${y}) ${tr}`;
    near(s.sxy, b.c, 1e-9, w); near(s.r, b.r, 1e-9, w); near(s.r, byZ(p), 1e-9, w);
    assert.ok(Math.abs(s.r) <= 1 && s.sx > .5 && s.sy > .5, w); assert.ok(s.prod.every(v => Math.abs(v) <= m.SPAN[d] * m.TR[tr][0]), `棒が図に収まる ${w}`);
    if (tr === 'raw') r0 = s; else { near(s.r, r0.r, 1e-12, `rは不変 ${w}`); near(s.sxy, 2 * r0.sxy, 1e-9, `共分散は2倍 ${w}`); } } }
});
const R = (d, x, y) => byMoments(m.points(d, x ?? m.init(d).px, y ?? m.init(d).py)).r;
test('データの性格：強い正・弱い正・ほぼ無相関・負・曲線でほぼ0', () => { assert.ok(R('pos') > .9); assert.ok(R('weak') > .3 && R('weak') < .5); assert.ok(Math.abs(R('none')) < .15); assert.ok(R('neg') < -.9); assert.ok(Math.abs(R('curve')) < .05);
  const c = m.DATA.curve.map(([x, y]) => [(x - 5) ** 2, y]); assert.ok(byMoments(c).r > .97, '曲線には沿っている'); });
test('発問の数値', () => { let best = [2]; for (const x of grid) for (const y of grid) if (R('pos', x, y) < best[0]) best = [R('pos', x, y), x, y]; assert.deepEqual([...best.slice(1)], [10, 0]); assert.ok(best[0] > 0); near(best[0], .23, .005, 'A最小'); near(R('pos'), .92, .005, 'A'); near(R('none', 10, 10), .70, .005, 'C'); });
test('標準偏差が0なら決まらない', () => { assert.equal(m.stats([[3, 1], [3, 2], [3, 5]]).r, null); assert.equal(m.stats([[1, 4], [2, 4]]).r, null); });
test('練習1', () => { const b = byMoments([[2, 3], [4, 1], [6, 5], [8, 7], [10, 9]]); near(b.c, 7.2, 1e-9, '共分散'); near(b.r, .9, 1e-9, 'r'); });
/** 平均0・標準偏差1で相関係数がrの4点データ */
const make = (r, sx, sy) => { const t = Math.sqrt(1 - r * r); return [[1, r + t], [1, r - t], [-1, -r + t], [-1, -r - t]].map(([x, y]) => [7 + sx * x, 3 + sy * y]); };
test('練習2', () => { near(byMoments(make(-.5, 4, 3)).c, -6, 1e-9, '共分散-6になるr'); near(byMoments(make(1, 4, 3)).c, 12, 1e-9, '上限'); near(byMoments(make(-1, 4, 3)).c, -12, 1e-9, '下限'); });
test('練習3', () => { const p = make(.4, 2, 5); near(byMoments(p).c, 4, 1e-9, '条件'); const b = byMoments(p.map(([x, y]) => [-2 * x + 5, 3 * y - 1])); near(b.c, -24, 1e-9, '共分散'); near(b.r, -.4, 1e-9, 'r'); });
test('練習4', () => { const five = [[0, 0], [0, 0]], base = [...make(.6, 1, 1), ...make(.6, 1, 1)].map(([x, y]) => [x - 7, y - 3]).concat(five), k = 3.3 / byMoments(base).c, p = base.map(([x, y]) => [k * x + 20, y + 8]); near(byMoments(p).c, 3.3, 1e-9, '条件'); near(byMoments(p).r, .6, 1e-9, '条件r'); const b = byMoments([...p, [20, 8]]); near(b.c, 3, 1e-9, '共分散'); near(b.r, .6, 1e-9, 'r'); });
test('練習5', () => { const pop = [1, 2, 4, 5], x = [2, 6, 12, 10], y = [4, 8, 20, 25]; near(byMoments(x.map((v, i) => [v, y[i]])).r, .9, .005, '合計どうし'); const q = pop.map((n, i) => [x[i] / n, y[i] / n]); assert.deepEqual(q, [[2, 4], [3, 4], [3, 5], [2, 5]]); near(byMoments(q).r, 0, 1e-12, '1万人あたり'); });
