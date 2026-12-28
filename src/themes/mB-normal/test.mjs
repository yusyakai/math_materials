import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mB-normal');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：密度の式をここで書き直し、シンプソンの公式で面積を求める */
const dens = (x, mu, sd) => (1 / Math.sqrt(2 * Math.PI * sd * sd)) * Math.exp(-((x - mu) * (x - mu)) / (2 * sd * sd));
const simpson = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const area = (a, b, mu = 0, sd = 1) => { const l = Math.max(a, mu - 10 * sd), h = Math.min(b, mu + 10 * sd); return h > l ? simpson(x => dens(x, mu, sd), l, h, Math.max(200, 2 * Math.ceil((h - l) / sd * 40))) : 0; };
const r4 = v => Math.round(v * 1e4) / 1e4, std = (a, b) => r4(area(a, b));
const ms = MA.range(4, 8, .5), sds = MA.range(1.5, 3, .5);

test('正規分布表の代表値と一致', () => { const T = { 0: 0, .5: .1915, 1: .3413, 1.5: .4332, 1.64: .4495, 1.96: .475, 2: .4772, 2.5: .4938, 2.58: .4951, 3: .4987 }; for (const u in T) assert.equal(m.table(+u), T[u], `u=${u}`); });
test('表のすべての z（0〜4、0.01きざみ）が数値積分と一致', () => { for (const u of MA.range(0, 4, .01)) { near(m.half(u), area(0, u), 1e-9, `z=${u}`); assert.equal(m.table(u), std(0, u), `表 z=${u}`); assert.equal(m.table(-u), m.table(u)); } near(m.half(7.9), .5, 1e-12); near(m.half(12), .5, 1e-12); });
test('m, σ を変えても曲線の下の面積は1、曲線の値も一致', () => { for (const mu of ms) for (const sd of sds) { near(simpson(x => m.pdf(x, mu, sd), mu - 9 * sd, mu + 9 * sd), 1, 1e-9); for (const x of [-2, 0, mu, 9.5, 15]) near(m.pdf(x, mu, sd), dens(x, mu, sd), 1e-15); } });
test('m±σ, ±2σ, ±3σ：どの m, σ でも、もとの曲線の面積は同じで表の値とも合う', () => { for (const mode of ['1', '2', '3']) for (const mu of ms) for (const sd of sds) { const r = m.solve({ mode, m: mu, sd, a: 0, b: 0 }), A = area(r.lo, r.hi, mu, sd); near(A, [.6826895, .9544997, .9973002][mode - 1], 1e-6); near(r.P, A, 1.01e-4); assert.equal(r.zr[1], +mode); assert.equal(r.zr[0], -mode); assert.equal(r.how, 'both'); if (mode < 3) assert.ok(r.lo >= m.LO && r.hi <= m.HI); } });
/** 両端の z の四捨五入のずれは 1か所 0.005×0.3989 まで、表の値の四捨五入は 1か所 0.00005 まで */
const tol = 2 * (.005 * .39895 + .00005) + 1e-9;
const check = s => { const r = m.solve(s), A = area(s.a, s.mode === 'u' ? 1e9 : s.b, s.m, s.sd), at = JSON.stringify(s); near(r.P, A, r.exact ? 1.01e-4 : tol, at); assert.ok(r.P >= 0 && r.P <= 1, at); // 丸めた z の範囲を直接積分しても一致
  near(r.P, area(r.zr[0], r.zr[1] === null ? 1e9 : r.zr[1]), 1.01e-4, at); };
test('a≦X≦b：もとの曲線の面積の数値積分と一致（a, b の全目盛り）', () => { for (const [mu, sd] of ms.flatMap(x => sds.map(y => [x, y]))) { for (const a of MA.range(-2, 14.5, .5)) for (const b of [a + .5, a + 2, a + 5, 15]) if (b <= 15) check({ mode: 'f', m: mu, sd, a, b }); } });
test('m, σ の全目盛りと X≧a', () => { for (const mu of ms) for (const sd of sds) for (const a of [-2, 4.5, mu - sd, mu, mu + .5, mu + 1.5 * sd, 14.5]) { check({ mode: 'u', m: mu, sd, a, b: 15 }); if (a + 1 <= 15) check({ mode: 'f', m: mu, sd, a, b: a + 1 }); } });
test('表のボタン：上の図の面積と下の図の面積がそろい、もとの曲線の数値積分とも一致', () => { for (const mode of ['f', 'u', '1', '2']) for (const mu of ms) for (const sd of sds) for (const [a, b] of [[-2, 15], [4, 9], [6, 6.5], [mu, mu + 2]]) { const s = MA.fix(t, { ...MA.initState(t), st: 5, mode, m: mu, sd, a, b }), [up, dn, tab] = t.table(s, () => true).rows.map(r => +r[1].value.replace(/\$/g, '')), k = +mode, A = k ? area(mu - k * sd, mu + k * sd, mu, sd) : area(s.a, mode === 'u' ? 1e9 : s.b, mu, sd); near(up, A, 5.1e-5, '上'); assert.equal(up, dn); near(tab, A, tol, '表'); } });
test('表の使い方の境目：範囲の端が平均に来るとき', () => { const h = (mode, a, b) => m.solve({ mode, m: 50, sd: 5, a, b }).how; assert.equal(h('f', 50, 55), 'both'); assert.equal(h('f', 45, 50), 'both'); assert.equal(h('f', 50.5, 55), 'right'); assert.equal(h('f', 45, 49.5), 'left'); assert.equal(h('u', 50, 90), 'tail'); assert.equal(h('u', 49.5, 90), 'big'); assert.equal(m.solve({ mode: 'u', m: 50, sd: 5, a: 50 }).P, .5); });
test('発問の答え：σが2倍で高さ半分、固定した範囲の確率、z=1.5 どうし', () => { near(m.pdf(50, 50, 10) * 2, m.pdf(50, 50, 5), 1e-15); near(area(40, 60, 50, 5), .9544, 2e-4); near(area(40, 60, 50, 10), .6826, 2e-4); near(area(65, 1e9, 50, 10), area(49, 1e9, 40, 6), 1e-9); near(area(65, 1e9, 50, 10), .0668, 5e-5); });
test('制約：a は b より必ず小さい', () => { for (const o of [{ a: 9, b: 5 }, { a: 14.5, b: 0 }]) { const s = MA.fix(t, { ...MA.initState(t), ...o }); assert.ok(s.b - s.a >= .5 && s.b <= 15); } });

/** 練習：答えの数値が、問題文の条件の数値積分と一致し、解答の文にもその数が書いてある */
/** 折れ線で囲んだ面積（台形の和） */
const under = p => p.slice(1).reduce((A, q, i) => A + (q[0] - p[i][0]) * (q[1] + p[i][1]) / 2, 0);
test('段階の図：平行移動では面積が同じ、横を縮めると 1/σ 倍、縦をのばすともとに戻り、標準正規分布の曲線に重なる（全目盛り）', () => { for (const mu of ms) for (const sd of sds) for (const [a, b] of [[4, 9], [-2, 15], [mu, mu + .5]]) { const A = area(a, b, mu, sd), xs = MA.range(0, 2000).map(i => a + (b - a) * i / 2000), at = `${mu} ${sd} ${a} ${b}`;
  const run = (u, v, w) => { const T = m.move({ m: mu, sd }, u, v, w); return xs.map(x => [T.X(x), T.Y(dens(x, mu, sd))]); };
  for (const u of [0, .3, 1]) near(under(run(u, 0, 0)), A, 1e-5, at); near(under(run(1, 1, 0)), A / sd, 1e-5, at); const z = run(1, 1, 1); near(under(z), A, 1e-5, at); near(under(z), area((a - mu) / sd, (b - mu) / sd), 1e-5, at); for (const [x, y] of z) near(y, dens(x, 0, 1), 1e-12, at); } });
test('細い長方形：範囲を等分し、その中にある。長方形の面積の和は曲線の面積に近い', () => { for (const mu of ms) for (const sd of sds) for (const [a, b] of [[4, 9], [-2, 15], [14.5, 15], [-2, -1.5], [mu, null], [14.5, null]]) { const c = m.cuts({ lo: a, hi: b, m: mu, sd }), e = c.list.at(-1); assert.equal(c.list.length, c.N + 1); near(c.list[1] - c.list[0], c.w, 1e-9); near(e, b ?? Math.max(a + sd, mu + 3.5 * sd), 1e-9); assert.ok(c.x >= a - 1e-9 && c.x + c.w <= e + 1e-9); near(c.h, dens(c.x + c.w / 2, mu, sd), 1e-12); if (c.w < .6 * sd) near(c.list.slice(0, -1).reduce((s, x) => s + c.w * dens(x + c.w / 2, mu, sd), 0), area(a, e, mu, sd), .008); } });
const says = (i, ...w) => w.forEach(x => assert.ok(t.exercises[i].a.includes(x), `解答に ${x} がない`));
test('練習1', () => { near(area(1.5, 1e9), .0668, 1e-4); near(area(-.5, 2), .6687, 1e-4); says(0, '0.0668', '0.6687'); });
test('練習2', () => { near(area(55, 70, 60, 5), .8185, 1.5e-4); near(area(65, 70, 60, 5), .1359, 1.5e-4); says(1, '0.8185', '0.1359'); });
test('練習3', () => { const out = 1 - area(194, 208, 200, 4); near(out, .0896, 1.5e-4); assert.equal(Math.round(1000 * out / 10) * 10, 90); says(2, '0.9104', '0.0896', '90'); });
test('練習4', () => { const A = area(76, 1e9, 58, 12), B = area(72, 1e9, 44, 16); near(A, .0668, 1e-4); near(B, .0401, 1e-4); assert.ok(B < A); says(3, '1.5', '1.75', '0.0668', '0.0401'); });
test('練習5', () => { let c = 55; while (area(c, 1e9, 55, 15) > .1) c += .001; near(c, 74.2, .05); assert.equal(Math.ceil(c), 75); assert.equal(std(0, 1.28), .3997); assert.equal(std(0, 1.29), .4015); says(4, '74.2', '75'); });
