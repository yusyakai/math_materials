import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m3-geometric-series');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${msg}: ${a} ≠ ${b}`);
/** 別の方法：かけ算をくり返して1項ずつ足す */
const add = (a, r, n) => { let t = a, s = 0; for (let i = 0; i < n; i++) { s += t; t *= r; } return s; };
const as = MA.range(0, 3, .5), rs = MA.range(-1.3, 1.3, .05);
test('部分和の公式が、1項ずつの足し算と一致（全目盛り）', () => { for (const a of as) for (const r of rs) for (let n = 1; n <= 20; n++) near(m.sum(a, r, n), add(a, r, n), 1e-8, `a=${a} r=${r} n=${n}`); });
test('和と収束・発散が、長く足した結果のふるまいと一致（全目盛り・境目を含む）', () => {
  for (const a of as) for (const r of rs) { const at = `a=${a} r=${r}`, v = []; let t = a, s = 0; for (let i = 0; i < 1500; i++) { s += t; t *= r; v.push(s); }
    const tail = v.slice(-200), w = Math.max(...tail) - Math.min(...tail), settled = w < 1e-9; assert.equal(m.conv(a, r), settled, at); assert.equal(m.total(a, r) !== null, settled, at);
    if (settled) near(m.total(a, r), v.at(-1), 1e-8, at);
    // 場合の番号を、数列の動き方だけから決める
    const h = v.slice(0, 9), d = h.slice(1).map((x, i) => x - h[i]), up = d.every(x => x > 0), alt = d.every((x, i) => i === 0 || x * d[i - 1] < 0), last = Math.abs(d.at(-1)), first = Math.abs(d[0]);
    const k = v.every(x => x === 0) ? 0 : settled ? (alt ? 4 : 3) : up ? (Math.abs(last - first) < 1e-9 ? 2 : 1) : Math.abs(last - first) < 1e-9 ? 5 : 6; assert.equal(m.kind(a, r), k, at); } });
test('残りは、後ろの項を直接足したものと一致し、全体の r^n 倍', () => { for (const a of as) for (const r of rs) for (const n of [1, 2, 7, 20]) { if (!m.conv(a, r)) { assert.equal(m.rest(a, r, n), null); continue; } let t = a, s = 0; for (let i = 0; i < 1500; i++) { if (i >= n) s += t; t *= r; } near(m.rest(a, r, n), s, 1e-8, `a=${a} r=${r} n=${n}`); near(m.rest(a, r, n), m.total(a, r) * r ** n, 1e-8, '倍'); } });
test('表の値：足し算でためた和、x=a+rx の解と一致。n を増やして近づくのは収束するときだけ（全目盛り）', () => {
  const read = v => { const z = v.match(/^\$(-?[\d.]+)(\\cdots)?\$$/); return [Number(z[1]), !!z[2], (z[1].split('.')[1] || '').length]; }, same = (c, v, msg) => { const [w, more, d] = read(c), e = Math.abs(v) - Math.abs(w); assert.ok(more ? e > -2e-7 && e < 10 ** -d + 2e-7 : Math.abs(e) < 1e-7, `${msg}: ${c} ${v}`); if (w) assert.equal(Math.sign(w), Math.sign(v), msg); };
  for (const a of [0, 2]) for (const r of rs) { let lo = -100, hi = 100; const h = x => a + r * x - x, up = h(hi) > h(lo); for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; (h(c) > 0) === up ? hi = c : lo = c; } // x=a+rx を二分法で解く
    for (let n = 1; n <= 20; n++) { const T = t.table(MA.fix(t, { ...MA.initState(t), a, r, n }), () => true); same(T.rows[0][1].value, add(a, r, n), `a=${a} r=${r} n=${n}`); if (r === 1) assert.equal(typeof T.rows[1][1], 'string'); else same(T.rows[1][1].value, lo, `式 a=${a} r=${r}`); assert.equal(/に近づく。/.test(T.note), a > 0 && Math.abs(r) < 1, `r=${r}`); if (!a) assert.match(T.note, /いつも/); }
    if (a && r !== 1) assert.equal(Math.abs(add(a, r, 400) - lo) < Math.abs(add(a, r, 40) - lo) || Math.abs(add(a, r, 400) - lo) < 1e-9, Math.abs(r) < 1, `近づき方 r=${r}`); } });
test('長方形の角が1直線上に並び、|r|<1 ではその直線と横軸の交点が和', () => { for (const a of as.slice(1)) for (const r of rs) { const B = m.boxes(a, r, 20), P = B.map(b => [b.x0, b.t]), [p, q] = P;
  P.forEach(c => { const cr = (q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]); assert.ok(Math.abs(cr) <= 1e-7 * Math.max(1, Math.abs(c[0]), Math.abs(c[1])), `r=${r}`); });
  B.forEach(b => near(b.x1 - b.x0, b.t, 1e-7, '横の長さ')); if (m.conv(a, r)) near(p[0] - p[1] * (q[0] - p[0]) / (q[1] - p[1]), m.total(a, r), 1e-8, '交点'); } });
test('参考：調和級数は 2^k 項で 1+k/2 以上', () => { let s = 0, n = 0; for (let k = 0; k <= 16; k++) { while (n < 2 ** k) s += 1 / ++n; assert.ok(s >= 1 + k / 2 - 1e-9); } });
test('練習1 和 18/5 と発散', () => { near(-4 / 6, 8 / 3 / -4, 1e-12, '公比'); near(add(6, -2 / 3, 200), 18 / 5, 1e-12, '和'); near(2 / -Math.SQRT2, -Math.SQRT2, 1e-12, '公比'); assert.ok(Math.abs(add(1, -Math.SQRT2, 60)) > 1e8); });
test('練習2 13/55 の割り算の筆算で 0.2363636…', () => { let r = 13, d = ''; for (let i = 0; i < 13; i++) { r *= 10; d += Math.floor(r / 55); r %= 55; } assert.equal(d, '2363636363636'); });
test('練習3 収束する x と和', () => { for (const x of MA.range(-1, 5, .05)) { const v = add(x, 3 - x, 3000), w = add(x, 3 - x, 3001), c = Number.isFinite(v) && Math.abs(v - w) < 1e-9; assert.equal(c, x === 0 || (x > 2 && x < 4), `x=${x}`); if (c) near(v, x === 0 ? 0 : x / (x - 2), 1e-8, `x=${x}`); } });
test('練習4 座標で正方形を1つずつ切り取る', () => { let x = 0, s = 0; const top = u => 2 - u / 3; for (let i = 0; i < 300; i++) { let lo = 0, hi = 6 - x; for (let j = 0; j < 60; j++) { const c = (lo + hi) / 2; top(x + c) > c ? lo = c : hi = c; } if (i === 0) near(lo, 1.5, 1e-9, '1辺'); s += lo * lo; x += lo; } near(s, 36 / 7, 1e-9, '面積'); });
test('練習5 最小の n は 26', () => { const S = add(4, .75, 2000); near(S, 16, 1e-12, 'S'); let n = 1; while (S - add(4, .75, n) >= .01) n++; assert.equal(n, 26); assert.equal(Math.floor(3.204 / .1249), 25); });
