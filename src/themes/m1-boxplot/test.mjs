import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-boxplot');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${msg}: ${a} ≠ ${b}`);
const eq = (a, b, msg) => assert.deepEqual([...a], [...b], msg);
/** 別の方法：外側から1個ずつ取り除いていき、最後に残った1個か2個の平均を中央値とする */
const peel = a => { let b = [...a]; while (b.length > 2) { b.splice(b.indexOf(Math.min(...b)), 1); b.splice(b.indexOf(Math.max(...b)), 1); } return b.reduce((u, v) => u + v, 0) / b.length; };
const five = a => { const h = a.length >> 1, take = f => { const b = [...a], r = []; for (let i = 0; i < h; i++) r.push(b.splice(b.indexOf(f(...b)), 1)[0]); return r; }; return [Math.min(...a), peel(take(Math.min)), peel(a), peel(take(Math.max)), Math.max(...a)]; };
const balance = a => { let l = -1e3, h = 1e3; for (let i = 0; i < 80; i++) { const c = (l + h) / 2; if (a.reduce((u, v) => u + v - c, 0) > 0) l = c; else h = c; } return (l + h) / 2; };
const all5 = r => [r.min, r.q1, r.q2, r.q3, r.max], cnt = (a, f) => { let n = 0; for (const v of a) if (f(v)) n++; return n; };
/** 40人のデータに共通の検査 */
const people = (a, w) => {
  assert.equal(a.length, 40, w); for (let i = 1; i < 40; i++) assert.ok(a[i] > a[i - 1], `同じ値がなく、小さい順 ${w} ${i}`);
  const f = five([...a].reverse()), s = m.summary(a), P = m.parts(a); all5(s).forEach((v, i) => near(v, f[i], `${w} 五数${i}`));
  P.forEach((p, i) => { near(p.len, f[i + 1] - f[i], w); assert.equal(p.n, 10, `どの区間もちょうど10人 ${w}`); assert.equal(cnt(a, v => v > f[i] - 1e-9 && v < f[i + 1] + 1e-9), 10, w); if (i) assert.ok(a[i * 10 - 1] < f[i] && f[i] < a[i * 10], `四分位数は色の境目 ${w}`); });
  return { f, P };
};
const par = k => t.params.find(p => p.key === k), all = k => MA.range(par(k).min, par(k).max, par(k).step);
test('分布と箱ひげ図：全部の目盛りで、どの区間も10人・最小値と最大値は同じ', () => { for (const p of all('p')) for (const c of all('c')) { const { f } = people(m.people(p, c), `p=${p} c=${c}`); eq([f[0], f[4]], [5, 75]); } });
test('一様なら4つの区間の長さが等しい。集まると、山のある箱は短くひげは長い', () => {
  for (const p of all('p')) { people(m.people(p, 1), 'c=1').P.forEach(e => near(e.len, 17.5, `一様 p=${p}`, 1e-6)); let prev = 99; for (const c of all('c')) { const s = m.summary(m.people(p, c)); assert.ok(s.iqr <= prev + .11, `集まるほど箱は短い p=${p} c=${c}`); prev = s.iqr; } }
  for (const c of all('c')) { const s = m.summary(m.people(40, c)); near(s.q2, 40, '対称', .06); near(s.q3 - 40, 40 - s.q1, '対称', .11); } });
test('分布の式：密度を細かく足し合わせた割合と一致し、山は m の所', () => {
  for (const M of [1 / 7, .3, .5, 6 / 7]) for (const c of [1, 1.7, 3, 5]) { const f = x => c * (x < M ? (x / M) ** (c - 1) : ((1 - x) / (1 - M)) ** (c - 1)), n = 40000; let S = 0, j = 1; for (let i = 0; i < n; i++) { S += f((i + .5) / n) / n; while (j < 20 && S >= j / 20) { near(m.level(M, c, j / 20), (i + 1) / n, `m=${M} c=${c} ${j}`, 2e-3); j++; } } near(S, 1, '全体', 1e-3); assert.ok(j >= 20); if (c > 1) assert.ok(f(M - .01) < f(M) + 1e-9 && f(M + .01) < f(M)); } });
test('同じ箱ひげ図：五数は変わらず、箱の中は20人、35〜45分の人数は変わる', () => {
  const mid = []; for (const k of all('t')) { const a = m.same(k), { f } = people(a, `t=${k}`); [5, 30, 40, 50, 75].forEach((v, i) => near(f[i], v, `t=${k}`)); assert.equal(m.count(a, 30, 50), 20); assert.equal(cnt(a, v => Math.abs(v - 40) <= 10), 20); mid.push(m.count(a, 35, 45)); assert.equal(mid.at(-1), cnt(a, v => Math.abs(v - 40) <= 5)); }
  for (let i = 1; i < mid.length; i++) assert.ok(mid[i] <= mid[i - 1]); assert.ok(mid[0] >= 10 && mid.at(-1) === 0, mid.join());
  // 山の数：10分ごとの人数の増減
  const h = k => MA.range(5, 65, 10).map(l => cnt(m.same(k), v => v >= l && v < l + 10 + (l === 65 ? 1 : 0))), peaks = b => b.filter((v, i) => v > (b[i - 1] ?? -1) && v >= (b[i + 1] ?? -1)).length; assert.equal(peaks(h(0)), 1, h(0).join()); assert.equal(peaks(h(10)), 2, h(10).join()); });
test('四分位数の求め方：9〜12個の全部で別の数え方と一致', () => { for (const n of all('n')) { const a = m.LIST.slice(0, n), s = m.summary(a), f = five(a); all5(s).forEach((v, i) => near(v, f[i], `n=${n} ${i}`)); near(s.iqr, f[3] - f[1], n); assert.equal(s.seats.h, Math.floor(n / 2)); }
  eq([9, 10, 11, 12].map(n => { const s = m.seats(n); return `${s.q2.length}${s.q1.length}`; }), ['12', '21', '11', '22'], '取り方は4通り'); });
test('席の番号：下位・上位は同じ個数で、奇数個なら真ん中を除く', () => { for (let n = 4; n <= 40; n++) { const a = Array.from({ length: n }, (_, i) => i + 1), f = five(a), s = m.summary(a); all5(s).forEach((v, i) => near(v, f[i], n)); } });
test('練習1', () => { const a = [7, 3, 12, 5, 9, 15, 4, 8, 10]; eq(five(a), [3, 4.5, 8, 11, 15]); near(11 - 4.5, 6.5, '四分位範囲'); });
/** 練習2：40個の小さい順の値を、五数要約が合うように作る */
const make = rnd => { const u = (l, h) => l + Math.floor(rnd() * (h - l + 1)), a = [], fix = { 1: 20, 40: 95 }; const e1 = u(0, 8), e2 = u(0, 6), e3 = u(0, 6); fix[10] = 45 - e1; fix[11] = 45 + e1; fix[20] = 60 - e2; fix[21] = 60 + e2; fix[30] = 70 - e3; fix[31] = 70 + e3;
  const ks = Object.keys(fix).map(Number).sort((p, q) => p - q); ks.forEach((k, i) => { a.push(fix[k]); const nx = ks[i + 1]; if (nx) for (let j = k + 1; j < nx; j++) a.push(u(fix[k], fix[nx])); }); return a.sort((p, q) => p - q); };
test('練習2', () => { let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, c = (a, f) => a.filter(f).length; let not1 = 0, not4 = 0, tight = [99, 99], n = 0;
  for (const g of [...Array(3000).fill(rnd), () => 0, () => .9999]) { const a = make(g); if (a.length !== 40 || five(a).join() !== '20,45,60,70,95') continue; n++;
    const x = c(a, v => v >= 60), y = c(a, v => v >= 45 && v <= 70); assert.ok(x >= 20); assert.ok(y >= 20); tight = [Math.min(tight[0], x), Math.min(tight[1], y)]; if (Math.abs(balance(a) - 60) > .5) not1++; if (c(a, v => v >= 45 && v < 60) <= c(a, v => v >= 60 && v < 70)) not4++; }
  assert.ok(n > 1000); assert.ok(not1 > 0 && not4 > 0, '①④には反例がある'); eq(tight, [20, 20], '20人ちょうどの例がある'); });
test('練習3', () => { const fr = [3, 9, 12, 8, 5, 3], fill = e => fr.flatMap((n, i) => Array(n).fill(10 * i + e)), lo = five(fill(0)), hi = five(fill(10)); assert.equal(fill(0).length, 40); // 全員が階級の左端・右端のときの値が、四分位数の下限と上限
  const ok = c => c.every((v, i) => v >= lo[i + 1] && v < hi[i + 1]), opt = { ア: [16, 26, 37], イ: [22, 27, 36], ウ: [14, 24, 43], エ: [17, 33, 38] }; eq(Object.keys(opt).filter(k => ok(opt[k])), ['ア']);
  const a = fill(3); [[10, 12, 16], [20, 24, 26], [30, 32, 37]].forEach(([i, j, v]) => a.fill(v, i - 1, j)); eq(five(a).slice(1, 4), opt.ア, '実例がある'); eq(fr.map((_, i) => a.filter(v => Math.floor(v / 10) === i).length), fr); });
test('練習4', () => { const a = [25, 6, 20, 28, 23, 18, 38, 24, 21, 26], f = five(a), d = f[3] - f[1]; eq(f, [6, 20, 23.5, 26, 38]); eq([f[1] - 1.5 * d, f[3] + 1.5 * d], [11, 35]); eq(a.filter(v => v < 11 || v > 35), [6, 38]); });
test('練習5', () => { const sol = []; for (let a = -60; a <= 120; a++) { const f = five([3, 6, 8, 11, 13, 16, 20, a]); if (Math.abs(f[3] - f[1] - 9) < 1e-9) sol.push(a); } eq(sol, [5, 16]); });
