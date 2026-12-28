import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m3-sinx-x');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const all = [...MA.range(-1, 1, .01).map(x => ['rad', x]), ...MA.range(-60, 60).map(x => ['deg', x])];
const D = Math.atan(1) / 45; // 1度の弧の長さ（tan45°=1 から）
/** 別の方法：円周上の点を、角の二等分（中点を円周へ押し出す）だけで作る。三角関数は使わない */
const mid = (p, q) => { const x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y); return [x / l, y / l]; };
/** A(1,0) から B までの弧を 2^k 等分した折れ線の長さ（刻みの2乗の誤差を消す） */
const chord = (B, k) => { let q = B; for (let i = 0; i < k; i++) q = mid([1, 0], q); return Math.hypot(q[0] - 1, q[1]) * 2 ** k; };
const arcLen = B => (4 * chord(B, 7) - chord(B, 6)) / 3;
const tri = (p, q) => Math.abs(p[0] * q[1] - p[1] * q[0]) / 2;
const nz = all.filter(([, x]) => x !== 0);
test('B は円周上にあり、弧の長さが角（弧度）に等しい', () => { for (const [u, x] of all) { const g = m.geom(u, x), w = u === 'rad' ? x : x * D; near(Math.hypot(...g.B), 1, 1e-14, x); near(arcLen(g.B), Math.abs(w), 1e-9, `${u} ${x}`); near(g.arc, Math.abs(w), 1e-14, x); assert.equal(Math.sign(g.B[1]), Math.sign(x)); } });
test('T は直線 OB と x=1 の交点、H は垂線の足', () => { for (const [u, x] of all) { const g = m.geom(u, x); near(g.T[1], g.B[1] / g.B[0], 1e-14, x); assert.equal(g.T[0], 1); assert.equal(g.H[0], g.B[0]); assert.equal(g.H[1], 0); near(g.tan, Math.abs(g.T[1]), 1e-14, x); near(g.sin, Math.abs(g.B[1]), 1e-14, x); } });
test('面積：座標と数値積分で △OAB < 扇形 < △OAT、面積は長さの半分', () => { for (const [u, x] of nz) { const g = m.geom(u, x), a = tri(g.A, g.B), c = tri(g.A, g.T), y1 = Math.abs(g.B[1]), k = g.B[0] / y1;
  let s = 0; const n = 200; for (let i = 0; i <= n; i++) { const y = y1 * i / n; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * (Math.sqrt(1 - y * y) - k * y); } s *= y1 / n / 3; // 扇形を横に切って積分
  near(a, g.sin / 2, 1e-14, x); near(s, g.arc / 2, 1e-8, x); near(c, g.tan / 2, 1e-14, x); assert.ok(a < s && s < c, `${u} ${x}`); } });
test('比の値がテイラー展開と一致し、cos と 1 の間にある。x=0 は値なし', () => { for (const [u, x] of nz) { const w = u === 'rad' ? x : x * D; let p = 1, s = 0, c = 0, q = 1; for (let k = 0; k < 12; k++) { s += p; c += q; p *= -w * w / ((2 * k + 2) * (2 * k + 3)); q *= -w * w / ((2 * k + 1) * (2 * k + 2)); }
  const L = u === 'rad' ? 1 : D, r = m.ratio(u, x), [lo, hi] = m.bounds(u, x); near(r, s * L, 1e-14, x); near(lo, c * L, 1e-14, x); near(hi, L, 1e-16, x); assert.ok(lo < r && r < hi, `${u} ${x}`); near(m.ratio(u, -x), r, 1e-16, x); } assert.equal(m.ratio('rad', 0), null); assert.equal(m.ratio('deg', 0), null); });
test('両側から 1 と π/180 に近づき、0 に近いほど極限に近い', () => { for (const [u, L] of [['rad', 1], ['deg', D]]) { for (const x of [1e-4, -1e-4]) near(m.ratio(u, x), L, 1e-8, u); const v = MA.range(1, 60).map(i => m.ratio(u, u === 'rad' ? i / 60 : i)); v.forEach((r, i) => { if (i) assert.ok(r < v[i - 1]); }); } });
test('拡大した窓に A・B・H・T がいつも入り、接線が窓の高さの7割以上を使う', () => { for (const asp of [.5, .74, 1.1, 1.36, 1.8]) for (const [u, x] of nz) { const g = m.geom(u, x), z = m.zoom(g, asp); for (const p of [g.A, g.B, g.H, g.T, g.M]) assert.ok(p[0] > z.x[0] && p[0] < z.x[1] && p[1] > z.y[0] && p[1] < z.y[1], `${u} ${x}`); assert.ok(g.tan / (z.y[1] - z.y[0]) > .7); const w = m.whole(g.sg, asp); for (const p of [g.A, g.B, g.T, [0, 0]]) assert.ok(p[0] > w.x[0] && p[0] < w.x[1] && p[1] > w.y[0] && p[1] < w.y[1], `全体 ${u} ${x}`); near((w.y[1] - w.y[0]) * z.k, z.y[1] - z.y[0], 1e-12, '倍率'); } });
test('発問1：拡大図の左右のすき間は、角が小さいほど高さに比べて小さい', () => { let b = 9; for (const x of [.8, .3, .05, .01]) { const g = m.geom('rad', x), r = Math.hypot(g.A[0] - g.H[0], 0) / g.tan; assert.ok(r < b); b = r; } assert.ok(b < .006); });
test('単位の切りかえで角がほぼ保たれ、符号と 0 も保たれる', () => { for (const x of MA.range(-1, 1, .01)) { const d = m.swap('deg', x); near(d * D, x, .0088, x); assert.equal(Math.sign(d), Math.sign(x)); } for (const d of MA.range(-57, 57)) { const x = m.swap('rad', d); near(x, d * D, .0051, d); assert.equal(Math.sign(x), Math.sign(d)); } assert.equal(m.swap('rad', 60), 1); });
test('表の値：円周上の点の座標・弧の長さ・交点から求めた値と、その x 分の1 に一致（全目盛り）。3つの比は x→0 でそろう', () => {
  const cell = c => { const z = c.match(/(-?[\d.]+)(\\cdots)?\$$/); return [Number(z[1]), !!z[2], (z[1].split('.')[1] || '').length]; };
  const same = (c, v, msg) => { const [w, more, d] = cell(c), e = Math.abs(v) - Math.abs(w); assert.ok(more ? e > -1e-8 && e < 10 ** -d + 1e-8 : Math.abs(e) < 1e-8, `${msg}: ${c} ${v}`); if (w) assert.equal(Math.sign(w), Math.sign(v), msg); };
  let last = null;
  for (const [u, x] of all) { const s = MA.fix(t, { ...MA.initState(t), u, [u === 'rad' ? 'x' : 'd']: x }), T = t.table(s, () => true); if (x === 0) { assert.ok(T.rows.every(r => r[1] === '―')); continue; }
    const g = m.geom(u, x), v = [g.B[1], Math.sign(x) * arcLen(g.B), g.B[1] / g.B[0]]; v.forEach((w, i) => { same(T.rows[i][0], w, `${u} ${x} ${i}`); same(T.rows[i][1].value, w / x, `比 ${u} ${x} ${i}`); });
    const spread = (v[2] - v[0]) / x / (u === 'rad' ? 1 : D); assert.ok(spread > 0); if (x > 0) { if (last && last[0] === u) assert.ok(spread > last[1]); last = [u, spread]; } }
  for (const w of MA.range(1, 30, .5)) { const r = t.table(MA.fix(t, { ...MA.initState(t), u: 'far', w }), () => true).rows[0]; same(r[0], Math.cos(w - Math.PI / 2), w); same(r[1].value, Math.cos(w - Math.PI / 2) / w, w); } });
test('段階の図：面積の式の値の順が、座標から求めた面積の順と一致し、3つの多角形が入れ子になっている（全目盛り）', () => { for (const [u, x] of nz) { const g = m.geom(u, x), s = Math.sign(x), inTri = (p, a, b, c) => { const k = (q, r) => (r[0] - q[0]) * (p[1] - q[1]) - (r[1] - q[1]) * (p[0] - q[0]), v = [k(a, b), k(b, c), k(c, a)].map(z => z * s); return v.every(z => z > -1e-12); };
  let B = [1, 0]; for (let i = 1; i <= 8; i++) { const w = (u === 'rad' ? x : x * D) * i / 8, c = 1 / Math.hypot(1, Math.tan(w)), q = [c, c * Math.tan(w)]; assert.ok(inTri(q, [0, 0], g.A, g.T), `弧は △OAT の中 ${u} ${x}`); if (i < 8) assert.ok(!inTri(q.map(v => v * (1 - 1e-9)), [0, 0], g.A, g.B), `弧は △OAB の外 ${u} ${x}`); B = q; } near(B[1], g.B[1], 1e-12, '終わりは B'); } });
test('段階と x のどの組でも、必要な点が枠に入り、拡大の途中も飛ばない', () => { for (const [W, H] of [[366, 242], [650, 390], [320, 390]]) for (const [u, x] of nz.filter((_, i) => i % 7 === 0)) { let old = null; for (const st of MA.range(0, 7, .05)) { const s = { ...MA.initState(t), u, [u === 'rad' ? 'x' : 'd']: x, st }, v = MA.render(t, 0, s, W, H, 15), g = m.geom(u, x); for (const p of [g.A, g.B, g.H, g.T]) assert.ok(p[0] > v.x0 && p[0] < v.x1 && p[1] > v.y0 && p[1] < v.y1, `${u} ${x} ${st}`); if (old) assert.ok(v.kx / old < 1.6, `急に拡大 ${u} ${x} ${st}`); old = v.kx; } } });
test('x→∞ の段階：x で割る途中でも、曲線は上下の線の間にあり、最後は (sin x)/x', () => { for (const w of MA.range(1, 30, .5)) for (const st of MA.range(0, 3, .25)) { const s = { ...MA.initState(t), u: 'far', w, st }, y = t.plots[1].handles(s)[0].y, k = st >= 2 ? 1 / w : 1; assert.ok(Math.abs(y) <= 1); if (st <= 1 || st >= 2) near(y, Math.cos(w - Math.PI / 2) * k, 1e-12, `${w} ${st}`); } });
test('段階の説明：x の符号で不等式の符号がそろい、0 では比べない', () => { const p = t.params.find(q => q.type === 'step'); for (const [u, x] of all) { const L = p.steps({ u, x, d: x }); assert.equal(L.length, 8); if (x === 0) { assert.match(L[4], /つぶれる/); continue; } const q = L[4].match(/\$([^$]*)\$$/)[1].split('<'); assert.equal(q.length, 3); q.forEach(z => assert.equal(z.startsWith('-'), x < 0, z)); } assert.equal(p.steps({ u: 'far', w: 5 }).length, 4); });
test('図の点をその場に動かしても値が変わらず、どこへ動かしても範囲内', () => { for (const [u, x] of nz) for (const i of [0, 1]) { const s = MA.fix(t, { ...MA.initState(t), st: 5, u, [u === 'rad' ? 'x' : 'd']: x }), k = u === 'rad' ? 'x' : 'd', h = t.plots[i].handles(s)[0]; near(MA.fix(t, { ...s, ...h.move(h.x, h.y, s) })[k], x, 1e-9, `${u} ${x} 図${i}`); for (const [a, b] of [[-1, .1], [0, 0], [1, -2], [900, 5]]) assert.ok(Number.isFinite(MA.fix(t, { ...s, ...h.move(a, b, s) })[k])); } });
/** x と x/2 の値から誤差の主な項を消して、x→0 の極限を見積もる */
const lim0 = (f, p = 2, h = 1e-3) => (2 ** p * f(h / 2) - f(h)) / (2 ** p - 1);
test('練習1 sin3x/x と sin2x/sin5x', () => { for (const h of [1e-3, -1e-3]) { near(lim0(x => Math.sin(3 * x) / x, 2, h), 3, 1e-9, '(1)'); near(lim0(x => Math.sin(2 * x) / Math.sin(5 * x), 2, h), 2 / 5, 1e-9, '(2)'); } });
test('練習2 (1-cos3x)/x^2', () => { for (const h of [1e-2, -1e-2]) near(lim0(x => (1 - Math.cos(3 * x)) / (x * x), 2, h), 9 / 2, 1e-6, '極限'); });
test('練習3 (x+tan3x)/sin2x', () => { for (const h of [1e-3, -1e-3]) near(lim0(x => (x + Math.tan(3 * x)) / Math.sin(2 * x), 2, h), 2, 1e-8, '極限'); });
test('練習4 x→∞', () => { for (const x of [1e6, 3.3e6, 1e7 + .4]) { near(Math.sin(3 * x) / x, 0, 1e-6, '(1)'); near(x * Math.sin(3 / x), 3, 1e-9, '(2)'); } });
test('練習5 扇形の内接円：距離の条件から二分法で求めた半径と一致', () => {
  const solve = th => { let a = 0, b = 1; for (let i = 0; i < 100; i++) { const r = (a + b) / 2, p = [(1 - r) * Math.cos(th / 2), (1 - r) * Math.sin(th / 2)]; p[1] > r ? a = r : b = r; } return a; }; // P から OA（x軸）までの距離と r を比べる
  for (const th of [.01, .3, 1, Math.PI / 3, 2, 3]) near(solve(th), Math.sin(th / 2) / (1 + Math.sin(th / 2)), 1e-12, th); near(lim0(th => solve(th) / th, 1), 1 / 2, 1e-6, '極限'); });
