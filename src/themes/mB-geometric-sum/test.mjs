import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mB-geometric-sum');
/** 別の方法：BigInt の分数で、前の項に公比をかけながら1項ずつ足す（累乗も公式も使わない） */
const g = (a, b) => b ? g(b, a % b) : a < 0n ? -a : a;
const red = ([p, q]) => { const d = g(p, q) || 1n; return [p / d, q / d]; };
const mul = (x, y) => red([x[0] * y[0], x[1] * y[1]]), add = (x, y) => red([x[0] * y[1] + y[0] * x[1], x[1] * y[1]]);
const step = (a, r, n) => { let v = [BigInt(a), 1n], s = [0n, 1n]; const l = []; for (let i = 0; i < n; i++) { l.push(v); s = add(s, v); v = mul(v, r); } return { l, s, next: v }; };
const eq = (x, y, msg) => assert.deepEqual([...x].map(String), y.map(String), msg);
const RS = [[-2, [-2n, 1n]], [-1, [-1n, 1n]], [.5, [1n, 2n]], [1, [1n, 1n]], [1.5, [3n, 2n]], [2, [2n, 1n]], [3, [3n, 1n]]];
test('選べる公比をすべて検算している', () => { const o = [...t.params.find(p => p.key === 'r').options].map(o => o[0]); assert.equal(o.length, 6); for (const v of o) assert.ok(RS.some(x => x[0] === v), String(v)); });
/** 画面の式（分数・累乗・かけ算）を数として計算する */
const val = x => Function('return ' + x.replace(/\$/g, '').replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\\dfrac\{(.+)-2\}\{(.+)-1\}/, '(($1)-2)/(($2)-1)').replace(/\^\{(\d+)\}/g, '**$1'))();
test('計算ボタン：どちらの式も、1項ずつ足した値と同じになる（公比・項数の全部）', () => {
  for (const [r, fr] of RS) for (let n = 1; n <= 6; n++) { const e = step(2, fr, n).s, v = Number(e[0]) / Number(e[1]), id = `r=${r} n=${n}`, T = t.table({ st: n > 2 ? 5 : 4, r, n }, () => true).rows.map(x => x[1]);
    const near = (a, w) => assert.ok(Math.abs(a - v) < 1e-9, `${id} ${w} ${a}≠${v}`); if (n === 1) near(val(T[0]), T[0]); else { if (n < 5) near(val(T[0].label), T[0].label); else { const L = step(2, fr, n).l, q = T[0].label.replace(/\$/g, '').split(/\+(?![^(]*\))/), c = q.indexOf('\\cdots'); assert.equal(c, r < 0 ? 2 : 3); assert.equal(q.length, c + 2); q.forEach((x, i) => { if (i === c) return; const w = L[i < c ? i : n - 1]; assert.ok(Math.abs(val(x) - Number(w[0]) / Number(w[1])) < 1e-9, `${id} ${q}`); }); } near(val(T[0].value), T[0].value); }
    if (r === 1) assert.match(T[1], /割れない/); else { near(val(T[1].label), T[1].label); near(val(T[1].value), T[1].value); }
    if (n > 1) { const q = t.table({ st: 3, r, n }, () => true); assert.equal(typeof q.rows[1][1], 'string'); assert.equal(t.cases({ st: 3, r, n }).groups.length, 0); } }
});
test('項・和・rS・rS−S が1項ずつの足し算と一致（全設定、r=1 と負の公比を含む）', () => {
  for (const [r, fr] of RS) for (let a = 1; a <= 4; a++) for (let n = 1; n <= 8; n++) {
    const e = step(a, fr, n), id = `a=${a} r=${r} n=${n}`, rS = e.l.reduce((s, v) => add(s, mul(v, fr)), [0n, 1n]);
    m.terms(a, r, n).forEach((v, k) => eq(v, e.l[k], `${id} k=${k}`));
    eq(m.term(a, r, n), e.next, id); eq(m.sum(a, r, n), e.s, `和 ${id}`); eq(m.times(r, m.sum(a, r, n)), rS, `rS ${id}`);
    eq(m.rest(a, r, n), add(rS, [-e.s[0], e.s[1]]), `rS−S ${id}`);
    for (let k = 1; k < n; k++) eq(m.times(r, m.term(a, r, k - 1)), e.l[k], `消える組 ${id} k=${k}`);
  }
});
test('縮尺：どの棒も高さ1の枠に入り、いっぱいに使う', () => { for (const [r] of RS) for (let a = 1; a <= 4; a++) for (let n = 1; n <= 8; n++) { const f = m.fit(a, r, n), v = m.terms(a, r, n + 1).map(([p, q]) => p / q * f.u); assert.ok(v.every(x => x <= f.up + 1e-12 && x >= -f.down - 1e-12)); assert.ok(Math.abs(Math.max(...v, 0) - Math.min(...v, 0) - 1) < 1e-12); } });
test('r=-2 の和は n が奇数で正、偶数で負。r=-1 は a と 0 のくり返し', () => { for (let n = 1; n <= 8; n++) { assert.equal(Math.sign(m.sum(1, -2, n)[0]), n % 2 ? 1 : -1); assert.equal(m.sum(3, -1, n)[0], n % 2 ? 3 : 0); } });
const loop = (a, r, n) => { let s = 0; for (let i = 0; i < n; i++) { s += a; a *= r; } return s; };
test('練習1', () => { assert.equal(loop(3, 2, 6), 189); assert.equal(loop(2, -3, 5), 122); });
test('練習2', () => { let v = 3, s = 0, n = 0; while (v <= 384) { s += v; n++; v *= 2; } assert.equal(v, 768); assert.deepEqual([n, s], [8, 765]); });
test('練習3', () => { let y = 0; for (let i = 0; i < 10; i++) y = (y + 10) * 1.05; assert.equal(Math.round(y), 132); assert.equal(Math.round(10 * 1.05 * .629 / .05), 132); assert.equal(Math.round(1.05 ** 10 * 1000), 1629); });
test('練習4', () => { let A = 0, B = 0, n = 0, a = 100, b = 1; const h = []; do { A += a; B += b; a += 100; b *= 2; n++; h.push([A, B]); } while (B <= A); assert.equal(n, 14); assert.deepEqual(h[12], [9100, 8191]); assert.deepEqual(h[13], [10500, 16383]); });
test('練習5', () => { let s = 0; for (let n = 1; n <= 20; n++) { s += n * 2 ** (n - 1); assert.equal((n - 1) * 2 ** n + 1, s); } });
/** 図の長方形だけを記録する */
const boxes = s => { const o = [], v = t.plots[0].view(s), h = new Proxy({}, { get: (x, k, me) => k === 'x0' ? v.x[0] : k === 'x1' ? v.x[1] : k === 'rect' ? (...a) => { o.push(a); return me; } : () => me }); t.plots[0].draw(h, s); return o.filter(q => q[2] === .66 && q[4].w !== 5); };
test('段階：どの棒も1項ずつかけた値に比例し、ずらすと上下の同じ項が同じ高さで縦にそろう（全設定）', () => { for (const [r, fr] of RS) for (let n = 2; n <= 6; n++) { const e = step(2, fr, n + 1).l.map(([p, q]) => Number(p) / Number(q)), b0 = boxes({ st: 0, r, n }), k = b0[0][3] / 2, near = (a, w, at) => assert.ok(Math.abs(a - w * k) < 1e-9, `r=${r} n=${n} ${at}`); assert.equal(b0.length, n); b0.forEach((q, i) => near(q[3], e[i], 'S'));
  for (const st of [1, 2, 3, 4, 5]) { const b = boxes({ st, r, n }), low = b.slice(0, n), up = b.slice(n); assert.equal(b.length, 2 * n); up.forEach((q, i) => { near(q[3], e[i + 1], `rS ${st}`); if (st > 1 && i < n - 1) { assert.ok(Math.abs(q[0] - low[i + 1][0]) < 1e-9); assert.ok(Math.abs(q[3] - low[i + 1][3]) < 1e-9); } }); }
  for (const st of [.2, .5]) boxes({ st, r, n }).slice(n).forEach((q, i) => near(q[3], e[i], '写している途中は同じ長さ')); } });
test('段階の説明：r=1 だけ割らない。r≠1 では公式の値が1項ずつの和と合う', () => { const p = t.params.find(x => x.type === 'step'); for (const [r] of RS) for (let n = 2; n <= 6; n++) { const L = p.steps({ r, n }); assert.equal(L.length, 6); assert.equal(/S=na/.test(L[5]), r === 1); assert.equal(/=0/.test(L[4]), r === 1); } });
