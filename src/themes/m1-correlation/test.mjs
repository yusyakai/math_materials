import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-correlation');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const avg = a => a.reduce((u, v) => u + v, 0) / a.length;
/** 別の方法1：xyの平均−平均の積、2乗の平均−平均の2乗（偏差を使わない） */
const byMoments = pts => { const x = pts.map(p => p[0]), y = pts.map(p => p[1]), c = avg(pts.map(p => p[0] * p[1])) - avg(x) * avg(y), v = a => avg(a.map(t => t * t)) - avg(a) ** 2; return { c, r: c / Math.sqrt(v(x) * v(y)) }; };
/** 別の方法2：標準化した値の積の平均。標準偏差は「すべての2点の差の2乗の平均の半分」から求める */
const byZ = pts => { const sd = a => Math.sqrt(avg(a.flatMap(p => a.map(q => (p - q) ** 2))) / 2), z = a => { const u = avg(a), s = sd(a); return a.map(t => (t - u) / s); }, X = z(pts.map(p => p[0])), Y = z(pts.map(p => p[1])); return avg(X.map((t, i) => t * Y[i])); };
const same = (p, w) => { const s = m.stats(p), b = byMoments(p); near(s.sxy, b.c, 1e-9, w); near(s.r, b.r, 1e-9, w); near(s.r, byZ(p), 1e-9, w); near(s.pos + s.neg, b.c * p.length, 1e-9, `＋と−の合計 ${w}`); assert.ok(s.pos >= 0 && s.neg <= 0 && Math.abs(s.r) <= 1 + 1e-12, w); return s; };
const par = k => t.params.find(p => p.key === k), all = k => MA.range(par(k).min, par(k).max, par(k).step);
test('並び方：平均と標準偏差は変わらず、共分散と r だけが変わる（全目盛り）', () => { let prev = -2; for (const u of all('u')) { const p = m.cloud(u), s = same(p, `u=${u}`), x = p.map(v => v[0]), y = p.map(v => v[1]); assert.ok(p.flat().every(v => v > 1 && v < 9), `点が図の中 u=${u}`);
  near(avg(x), 5, 1e-9, '平均x'); near(avg(y), 5, 1e-9, '平均y'); near(avg(x.map(v => v * v)) - 25, 4, 1e-9, '分散x'); near(avg(y.map(v => v * v)) - 25, 2.25, 1e-9, '分散y'); near(s.r, Math.sin(u * 9 * Math.PI / 180), 1e-9, 'r'); assert.ok(s.r > prev); prev = s.r;
  // r=±1 のときだけ一直線
  const d = p.map(([a, b]) => (b - y[0]) * (x[1] - x[0]) - (a - x[0]) * (y[1] - y[0])), line = d.every(v => Math.abs(v) < 1e-9); assert.equal(line, Math.abs(u) === 10, `一直線 u=${u}`); if (Math.abs(u) === 10) near(s.r, u / 10, 1e-9, '端'); if (u === 0) near(s.r, 0, 1e-12, '中央'); } });
test('外れた1点：P の全位置で別の2通りの式と一致', () => { let lo = [2]; for (const x of all('px')) for (const y of all('py')) { const p = m.withP(x, y), s = same(p, `P=(${x},${y})`); assert.deepEqual([...p[9]], [x, y]); assert.equal(p.length, 10); if (s.r < lo[0]) lo = [s.r, x, y]; }
  assert.equal(m.nine.length, 9); near(byMoments(m.nine).r, .9, .02, '9点は強い正の相関'); assert.deepEqual(lo.slice(1), [10, 0]); near(lo[0], .23, .005, '1点で大きく下がる'); });
test('y を k 倍：共分散は k 倍、r は変わらない（全目盛り）', () => { const o = byMoments(m.TEN); for (const k of all('k')) { const p = m.times(k), s = same(p, `k=${k}`); assert.ok(p.every(v => v[0] < 10.3 && v[1] < 12.3)); near(s.sxy, k * o.c, 1e-9, k); near(s.r, o.r, 1e-12, k); near(s.sy, k * m.stats(m.TEN).sy, 1e-9, k); } });
test('標準偏差が0なら決まらない', () => { assert.equal(m.stats([[3, 1], [3, 2], [3, 5]]).r, null); assert.equal(m.stats([[1, 4], [2, 4]]).r, null); });
test('練習1', () => { const b = byMoments([[2, 3], [4, 1], [6, 5], [8, 7], [10, 9]]); near(b.c, 7.2, 1e-9, '共分散'); near(b.r, .9, 1e-9, 'r'); });
/** 平均0・標準偏差1で相関係数がrの4点データ */
const make = (r, sx, sy) => { const t = Math.sqrt(1 - r * r); return [[1, r + t], [1, r - t], [-1, -r + t], [-1, -r - t]].map(([x, y]) => [7 + sx * x, 3 + sy * y]); };
test('練習2', () => { near(byMoments(make(-.5, 4, 3)).c, -6, 1e-9, '共分散-6になるr'); near(byMoments(make(1, 4, 3)).c, 12, 1e-9, '上限'); near(byMoments(make(-1, 4, 3)).c, -12, 1e-9, '下限'); });
test('練習3', () => { const p = make(.4, 2, 5); near(byMoments(p).c, 4, 1e-9, '条件'); const b = byMoments(p.map(([x, y]) => [-2 * x + 5, 3 * y - 1])); near(b.c, -24, 1e-9, '共分散'); near(b.r, -.4, 1e-9, 'r'); });
test('練習4', () => { const x = [1, 2, 3, 4, 5], y = [5, 2, 1, 2, 5]; near(byMoments(x.map((v, i) => [v, y[i]])).r, 0, 1e-12, 'r'); x.forEach((v, i) => assert.equal(y[i], (v - 3) ** 2 + 1)); near(avg(x), 3, 1e-12, ''); near(avg(y), 3, 1e-12, ''); });
test('練習5', () => { const pop = [1, 2, 4, 5], x = [2, 6, 12, 10], y = [4, 8, 20, 25]; near(byMoments(x.map((v, i) => [v, y[i]])).r, .9, .005, '合計どうし'); const q = pop.map((n, i) => [x[i] / n, y[i] / n]); assert.deepEqual(q, [[2, 4], [3, 4], [3, 5], [2, 5]]); near(byMoments(q).r, 0, 1e-12, '1万人あたり'); });
