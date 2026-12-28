import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mC-roots-unity');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), nearZ = (a, b, e, msg) => { near(a[0], b[0], e, msg + ' 実部'); near(a[1], b[1], e, msg + ' 虚部'); };
/** 別の方法：偏角を使わず、成分の掛け算だけをくり返す */
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], pow = (z, n) => { let p = [1, 0]; for (let i = 0; i < n; i++) p = mul(p, z); return p; };
const is1 = z => Math.hypot(z[0] - 1, z[1]) < 1e-7, same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-7;
/** (x-z0)(x-z1)… を展開した係数（高次から） */
const expand = zs => zs.reduce((c, z) => { const r = [...c, [0, 0]]; c.forEach((v, i) => { const q = mul(v, z); r[i + 1] = [r[i + 1][0] - q[0], r[i + 1][1] - q[1]]; }); return r; }, [[1, 0]]);
const NS = MA.range(2, 12), RS = MA.range(1, 16), TH = MA.range(0, 360, 15);

test('1 の n 乗根：n 回の掛け算で 1、差の積の展開が x^n-1、すべて異なる', () => { for (const n of NS) { const { z } = m.roots(n); assert.equal(z.length, n); nearZ(z[0], [1, 0], 1e-12, 'z0');
  z.forEach((v, j) => { nearZ(pow(v, n), [1, 0], 1e-9, `n=${n} k=${j}`); z.forEach((w, i) => i !== j && assert.ok(!same(v, w))); });
  expand(z).forEach((c, i) => nearZ(c, [i === 0 ? 1 : i === n ? -1 : 0, 0], 1e-9, `係数 n=${n} ${i}`)); } });
test('正 n 角形：となりどうしの辺の長さがすべて等しく、1 つおきの長さも等しい', () => { for (const n of NS) { const { z } = m.roots(n), d = s => z.map((v, j) => Math.hypot(v[0] - z[(j + s) % n][0], v[1] - z[(j + s) % n][1])); for (const s of [1, 2]) d(s).forEach(v => near(v, d(s)[0], 1e-9, `n=${n}`)); } });
test('くり返しかける道すじ・初めて 1 に戻る回数・通る頂点の数（全部の n,k,m）', () => { for (const n of NS) for (let k = 0; k < n; k++) { const { z } = m.roots(n), P = m.path(n, k, n); let p = [1, 0], first = 0; const seen = new Set();
  for (let i = 0; i <= n; i++) { nearZ(z[P[i]], p, 1e-9, `n=${n} k=${k} m=${i}`); seen.add(z.findIndex(v => same(v, p))); if (i && !first && is1(p)) first = i; p = mul(p, z[k]); }
  assert.equal(m.order(n, k), first); assert.equal(m.first(n, k), first); assert.equal(seen.size, first); assert.equal(P[n], 0); } });
test('α の n 乗根：掛け算・多項式・実数解の個数（全目盛り）', () => { for (const n of NS) for (const r of RS) for (const th of TH) { const { z, R } = m.roots(n, r, th), a = m.polar(r, th); 
  z.forEach(v => { nearZ(pow(v, n), a, 1e-7, `n=${n} r=${r} θ=${th}`); near(Math.hypot(...v), R, 1e-9, '半径'); });
  expand(z).forEach((c, i) => nearZ(c, i === 0 ? [1, 0] : i === n ? [-a[0], -a[1]] : [0, 0], 1e-7, '係数'));
  assert.equal(m.reals(n, th), z.filter(v => Math.abs(v[1]) < 1e-7).length, `実数解 n=${n} θ=${th}`); } });
test('正確な値：n=3,4,6,8,12 は全部あり、小数と一致する', () => { for (const n of [2, 3, 4, 6, 8, 12]) m.roots(n).z.forEach((v, k) => { const e = m.exact(1, 360 * k / n); assert.ok(e); e.forEach((c, i) => near(c.s * Math.sqrt(c.N) / 2, v[i], 1e-9, `n=${n} k=${k}`)); });
  for (const n of NS) for (const r of RS) for (const th of TH) { const o = m.roots(n, r, th); o.z.forEach((v, k) => { const e = m.exact(o.R ** 2, o.deg[k]); if (e) e.forEach((c, i) => near(c.s * Math.sqrt(c.N) / 2, v[i], 1e-7, 'α')); }); }
  assert.equal(m.exact(1, 72), null); });
test('画面の式：8i, -16, 1 の n 乗根', () => { const R = o => { const s = MA.fix(t, { ...MA.initState(t), ...o }); return t.readout(s).map(r => r[1]).join(' ') + ' ' + (t.table(s, () => true).note || ''); };
  assert.ok(R({ mode: 'alpha', n: 3, r: 8, th: 90, k: 0 }).includes('z_{0}=\\sqrt{3}+i$')); assert.ok(R({ mode: 'alpha', n: 3, r: 8, th: 90, k: 2 }).includes('z_{2}=-2i$')); assert.ok(R({ mode: 'alpha', n: 4, r: 16, th: 180, k: 1 }).includes('z_{1}=-\\sqrt{2}+\\sqrt{2}\\,i$')); assert.ok(R({ mode: 'alpha', n: 4, r: 16, th: 180, k: 1 }).includes('\\alpha=-16$'));
  assert.ok(R({ n: 8, k: 3, mode: 'alpha', r: 1, th: 0 }).includes('z_{3}=-\\frac{\\sqrt{2}}{2}+\\frac{\\sqrt{2}}{2}\\,i$')); assert.ok(R({ n: 12, k: 1, mode: 'alpha', r: 1, th: 0 }).includes('z_{1}=\\frac{\\sqrt{3}}{2}+\\frac{1}{2}i$')); assert.ok(R({ n: 3, k: 0, mode: 'alpha', r: 1, th: 0 }).includes('z_{0}=1$')); assert.ok(R({ n: 4, k: 3, mode: 'alpha', r: 1, th: 0 }).includes('z_{3}=-i$')); });
test('解の和は 0：矢印のつなぎ目が出発点に戻る', () => { for (const n of NS) for (const [r, th] of [[1, 0], [8, 90], [16, 180], [5, 345]]) { const { z } = m.roots(n, r, th), p = m.chain(z); assert.equal(p.length, n + 1); nearZ(p[n], [0, 0], 1e-9, `n=${n}`); nearZ(z.reduce((a, v) => [a[0] + v[0], a[1] + v[1]], [0, 0]), [0, 0], 1e-9, '和'); } });
const tex = v => +v.replace(/[約 $°{}]|\^\\circ/g, ''), st = o => MA.fix(t, { ...MA.initState(t), ...o });
test('表の計算ボタン（z^m=1）：数えた m、最大公約数、n/d が、掛け算をくり返した結果と一致（全部の n,k）', () => { for (const n of NS) for (let k = 0; k < n; k++) { const w = [Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n)]; let p = w, i = 1; while (!is1(p)) { p = mul(p, w); i++; }
  const r = t.table(st({ n, k, m: 1 }), () => true).rows.map(r => r[1].value); let d = n; while (n % d || k % d) d--; assert.equal(tex(r[1]), i, `m ${n},${k}`); assert.equal(tex(r[2]), d, 'd'); assert.equal(tex(r[3]), i, 'n/d'); } });
test('表の計算ボタン（z^n=α）：絶対値と偏角から作った数を n 回かけると α（全目盛り）', () => { for (const n of NS) for (const r of RS) for (const th of TH) for (const k of [0, 1, n - 1]) { const [R, A] = t.table(st({ mode: 'alpha', n, r, th, k }), () => true).rows.map(q => tex(q[1].value)), a = m.polar(r, th), z = [R * Math.cos(A * Math.PI / 180), R * Math.sin(A * Math.PI / 180)]; nearZ(pow(z, n), a, .03 * r, `${n},${r},${th},${k}`); } });
test('解の和：つないだ矢印の先は、直接たした値と一致し、n 本で 0（全部の n と本数）', () => { for (const n of NS) for (let j = 1; j <= n; j++) { let a = 0, b = 0; for (let i = 0; i < j; i++) { a += Math.cos(2 * Math.PI * i / n); b += Math.sin(2 * Math.PI * i / n); } const p = m.chain(m.roots(n).z)[j]; nearZ(p, [a, b], 1e-9, `${n},${j}`); if (j === n) assert.equal(t.table(st({ mode: 'sum', n, j }), () => true).rows[0][0].value, '$0$'); } });
test('点を動かすと最も近い解が選ばれる（距離の総当たり）', () => { for (const n of NS) for (const th of [0, 90, 200, 360]) for (let d = 1; d < 360; d += 7.3) { const p = m.polar(1, d), { z } = m.roots(n, 1, th), D = z.map(v => Math.hypot(v[0] - p[0], v[1] - p[1])); near(D[m.nearest(p[0], p[1], n, th)], Math.min(...D), 1e-9, `n=${n} ${d}`); } });
const q3 = Math.sqrt(3), solves = (zs, n, a) => { assert.equal(zs.length, n); zs.forEach((z, i) => { nearZ(pow(z, n), a, 1e-9, `代入 ${z}`); zs.forEach((w, j) => i !== j && assert.ok(!same(z, w))); }); };
test('練習1 36回で初めて戻る', () => { const w = [Math.cos(50 * Math.PI / 180), Math.sin(50 * Math.PI / 180)]; let p = w, i = 1; while (!is1(p) && i < 999) { p = mul(p, w); i++; } assert.equal(i, 36); });
test('練習2 z^6=64', () => solves([[2, 0], [-2, 0], [1, q3], [1, -q3], [-1, q3], [-1, -q3]], 6, [64, 0]));
test('練習3 z^3=-27i', () => solves([[0, 3], [-3 * q3 / 2, -1.5], [3 * q3 / 2, -1.5]], 3, [0, -27]));
test('練習4 z^4=-8+8√3i と面積', () => { const z = [[q3, 1], [-1, q3], [-q3, -1], [1, -q3]]; solves(z, 4, [-8, 8 * q3]); near(Math.abs(z.reduce((a, p, i) => a + p[0] * z[(i + 1) % 4][1] - z[(i + 1) % 4][0] * p[1], 0)) / 2, 8, 1e-9, '面積'); });
test('練習5 cos72°と差の積', () => { const c = Math.cos(72 * Math.PI / 180), z = [c, Math.sin(72 * Math.PI / 180)]; near(c, (Math.sqrt(5) - 1) / 4, 1e-12, 'cos72°'); near(2 * c, (-1 + Math.sqrt(5)) / 2, 1e-12, 't'); nearZ([1, 2, 3, 4].reduce((a, k) => { const p = pow(z, k); return mul(a, [1 - p[0], -p[1]]); }, [1, 0]), [5, 0], 1e-9, '積'); });
