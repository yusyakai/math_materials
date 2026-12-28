import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-circle-line');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：円の上を角度で1周し、直線の式 L の符号が変わる所を二分法でつめる。接する所は |L| の極小が 0 かどうかで見る（d の公式も D も使わない） */
const walk = (cx, cy, R, L, n = 3600) => { const r = Math.sqrt(R), P = t => [cx + r * Math.cos(t), cy + r * Math.sin(t)], F = t => L(...P(t)), out = [], h = 2 * Math.PI / n, o = .000123;
  for (let i = 0; i < n; i++) { let a = o + i * h, b = a + h; if (F(a) * F(b) < 0) { const s = F(a); for (let j = 0; j < 60; j++) { const c = (a + b) / 2; if (F(c) * s > 0) a = c; else b = c; } out.push(P(a)); }
    else { const l = Math.abs(F(a - h)), c = Math.abs(F(a)), e = Math.abs(F(b)); if (c <= l && c < e) { let x = a - h, y = b; for (let j = 0; j < 90; j++) { const p = x + (y - x) / 3, q = y - (y - x) / 3; if (Math.abs(F(p)) < Math.abs(F(q))) y = q; else x = p; } if (Math.abs(F((x + y) / 2)) < 1e-10) out.push(P((x + y) / 2)); } } }
  return out.filter((p, i) => out.findIndex(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6) === i); };
/** 中心から直線までの距離：直線上の点を三分探索 */
const dist = (cx, cy, p, u) => { let a = -40, b = 40; const f = t => Math.hypot(p[0] + t * u[0] - cx, p[1] + t * u[1] - cy); for (let i = 0; i < 200; i++) { const x = a + (b - a) / 3, y = b - (b - a) / 3; if (f(x) < f(y)) b = y; else a = x; } return f((a + b) / 2); };
const check = (o, L, p, u, msg) => {
  const w = walk(0, 0, o.R, L); assert.equal(o.pts.length, w.length, `個数 ${msg}`); assert.equal(o.sgn, w.length - 1, `符号 ${msg}`);
  for (const q of o.pts) assert.ok(w.some(z => Math.hypot(z[0] - q[0], z[1] - q[1]) < 2e-5), `共有点 ${msg}`);
  near(o.d, dist(0, 0, p, u), 1e-6, `d ${msg}`); near(o.d2[0] / o.d2[1], o.d ** 2, 1e-12, `d2 ${msg}`); near(Math.hypot(...o.H), o.d, 1e-12, `H ${msg}`); near(L(...o.H), 0, 1e-9, `H は直線上 ${msg}`);
  if (w.length === 2) near(Math.sqrt(o.chord2[0] / o.chord2[1]), Math.hypot(w[0][0] - w[1][0], w[0][1] - w[1][1]), 1e-8, `弦 ${msg}`); else assert.equal(o.chord2[0], 0);
  if (o.vert) return; assert.equal(Math.sign(o.D4), o.sgn, `D の符号 ${msg}`);
  const [a, b, c] = o.co, f = x => a * x * x + b * x + c, y = x => o.m * x + o.k;
  for (const x of [-2, .3, 1, 5]) near(f(x), x * x + y(x) ** 2 - o.R, 1e-8, `連立 ${msg}`); near(b * b / 4 - a * c, o.D4, 1e-7, `D/4 ${msg}`);
  near(o.D4, (1 + o.m ** 2) * (o.R - o.d ** 2), 1e-7, `D/4=(1+m²)(r²-d²) ${msg}`); near(f(o.H[0]), o.low[0] / o.low[1], 1e-9, `頂点の高さ ${msg}`); near(-b / 2 / a, o.H[0], 1e-9, `頂点のx ${msg}`); };
test('平行移動：全目盛りで、円周を1周して探した共有点・距離・弦と一致', () => { for (const k of MA.range(-7, 7, .5)) check(m.slide(k), (x, y) => y - 2 * x - k, [0, k], [1, 2], `k=${k}`); });
test('回転：全目盛りで一致（縦の直線を含む）', () => m.DIR.forEach(([u, v], i) => check(m.spin(i), (x, y) => v * (x - 2) - u * (y - 1), [2, 1], [u, v], `i=${i}`)));
test('境目：接するのは k=±5 だけ／縦と傾き -3/4 だけ', () => { assert.deepEqual([...MA.range(-7, 7, .5)].filter(k => m.slide(k).sgn === 0), [-5, 5]);
  const z = m.DIR.map((_, i) => i).filter(i => m.spin(i).sgn === 0); assert.deepEqual([...z], [m.V, 28]); assert.equal(m.spin(28).m, -.75); assert.ok(m.spin(m.V).vert); });
test('向きの列は角度の順に並び、つかんだ向きが元に戻る', () => { let p = -1; m.DIR.forEach(([u, v], i) => { const t = i === 34 ? Math.PI : (Math.atan2(v, u) + Math.PI) % Math.PI; assert.ok(t > p); p = t; if (i && i < 34) assert.equal(m.near(2 + 1.1 * Math.cos(t), 1 + 1.1 * Math.sin(t)), i); }); });
const cnt = (cx, cy, R, L) => walk(cx, cy, R, L).length;
test('練習1 k の場合分け', () => { for (const k of MA.range(-13, 13, 1)) assert.equal(cnt(0, 0, 10, (x, y) => y - 3 * x - k), Math.abs(k) < 10 ? 2 : Math.abs(k) === 10 ? 1 : 0, k); });
test('練習2 弦の長さ 4', () => { const w = walk(0, 0, 9, (x, y) => x + 2 * y - 5); near(Math.hypot(w[0][0] - w[1][0], w[0][1] - w[1][1]), 4, 1e-9, '弦'); });
test('練習3 a=0,10 と接点', () => { for (const a of MA.range(-3, 13, 1)) assert.equal(cnt(3, 1, 5, (x, y) => x + 2 * y - a), a > 0 && a < 10 ? 2 : a === 0 || a === 10 ? 1 : 0, a);
  for (const [a, p] of [[0, [2, -1]], [10, [4, 3]]]) { const w = walk(3, 1, 5, (x, y) => x + 2 * y - a)[0]; near(w[0], p[0], 1e-5, 'x'); near(w[1], p[1], 1e-5, 'y'); near(p[0] ** 2 + p[1] ** 2 - 6 * p[0] - 2 * p[1] + 5, 0, 0, '円上'); } });
test('練習4 接線は x=3 と y=4x/3+5 の2本', () => { const hit = []; const L = t => (x, y) => Math.sin(t) * (x - 3) - Math.cos(t) * (y - 9), g = t => dist(0, 0, [3, 9], [Math.cos(t), Math.sin(t)]) - 3; // 向きを1周ぶん回して d-3 の符号の変わり目を探す
  for (let i = 0; i < 180; i++) { let a = (i + .37) * Math.PI / 180, b = a + Math.PI / 180; const s = g(a); if (s * g(b) < 0) { for (let j = 0; j < 40; j++) { const c = (a + b) / 2; if (g(c) * s > 0) a = c; else b = c; } hit.push(a); } }
  assert.equal(hit.length, 2); near(Math.tan(hit[0]), 4 / 3, 1e-5, '傾き'); near(hit[1], Math.PI / 2, 1e-5, '縦'); near(L(hit[0])(0, 5), 0, 1e-4, 'y切片');
  const w = [walk(0, 0, 9, (x, y) => y - 4 * x / 3 - 5), walk(0, 0, 9, x => x - 3)]; assert.deepEqual(w.map(z => z.length), [1, 1]); near(w[0][0][0], -2.4, 1e-5, '接点x'); near(w[0][0][1], 1.8, 1e-5, '接点y'); });
test('練習5 個数と弦の最大', () => { let best = [0, 0]; for (const a of MA.range(.25, 6, .25)) { const w = walk(0, 0, 2 * a, (x, y) => x + y - a); assert.equal(w.length, a < 4 ? 2 : a === 4 ? 1 : 0, a); if (w.length === 2) { const l = Math.hypot(w[0][0] - w[1][0], w[0][1] - w[1][1]); if (l > best[0] + 1e-9) best = [l, a]; } } assert.equal(best[1], 2); near(best[0], 2 * Math.SQRT2, 1e-9, '最大'); });

test('表：2つのボタンの値の大小が、円周を1周して数えた共有点の個数といつも合う（全目盛り）', () => {
  const v = c => +c.value.replace(/\$/g, ''), side = (x, y) => Math.abs(x - y) < .006 ? 0 : x > y ? 1 : -1;
  const all = [...[...MA.range(-7, 7, .5)].map(k => [{ mode: 'slide', k }, walk(0, 0, 5, (x, y) => y - 2 * x - k).length, Math.sqrt(5)]), ...m.DIR.map(([a, b], i) => [{ mode: 'spin', i }, walk(0, 0, 4, (x, y) => b * (x - 2) - a * (y - 1)).length, 2])];
  for (const [o, n, r] of all) { const s = MA.fix(t, { ...MA.initState(t), ...o }), T = t.table(s, () => true), at = JSON.stringify(o); assert.equal(side(r, v(T.rows[0][1])), n - 1, at); if (o.i === m.V) assert.equal(typeof T.rows[1][1], 'string'); else assert.equal(side(v(T.rows[1][1]), 0), n - 1, at);
    assert.match(T.note, new RegExp(['共有点なし', '接する', '2点で交わる'][n])); assert.equal(t.table(s, k => k === 'D').note, ''); if (o.mode === 'spin') assert.equal(t.readout(s)[0][0], n === 1 ? '接線' : '今の直線'); }
});
test('段階の理由：HA²=r²−d²、H は直線の上で O に最も近い点、境目の直線は接線（別に数えた共有点と合う）', () => {
  for (const o of [...MA.range(-7, 7, .5).map(k => m.slide(k)), ...m.DIR.map((_, i) => m.spin(i))]) { const w = walk(0, 0, o.R, (x, y) => o.b * (x - o.H[0]) - o.a * (y - o.H[1])); for (const p of w) near((p[0] - o.H[0]) ** 2 + (p[1] - o.H[1]) ** 2, o.R - o.d ** 2, 1e-5, 'HA²'); for (const q of [-2, -.1, .1, 3]) assert.ok(Math.hypot(o.H[0] + q * o.a, o.H[1] + q * o.b) > o.d, 'H が最も近い'); }
  assert.equal(walk(0, 0, 4, (x, y) => y + 3 * x / 4 - 5 / 2).length, 1); assert.equal(walk(0, 0, 4, x => x - 2).length, 1); near(-3 / 4 * 2 + 5 / 2, 1, 1e-12, '(2,1)');
  let n = []; for (const k of MA.range(-20, 20, .25)) if (Math.abs(Math.abs(1 - 2 * k) / Math.sqrt(k * k + 1) - 2) < 1e-12) n.push(k); assert.deepEqual([...n], [-.75]); });
test('段階：説明は共有点の個数と合い、答え（場合分け）は途中まで出ない（全目盛り）', () => { const p = t.params.find(x => x.type === 'step');
  for (const k of MA.range(-7, 7, .5)) { const L = p.steps({ mode: 'slide', k }), c = walk(0, 0, 5, (x, y) => y - 2 * x - k).length; assert.equal(L.length, 6); assert.match(L[2], [/共有点はない/, /接する/, /両側/][c]); for (const st of [0, .5, 1, 2, 2.5, 3, 4, 5]) assert.equal(t.cases({ mode: 'slide', k, st }).groups.length, st > 2 ? 1 : 0); }
  m.DIR.forEach((_, i) => { assert.equal(p.steps({ mode: 'spin', i }).length, 4); assert.equal(t.cases({ mode: 'spin', i, st: 0 }).groups.length, 0); }); });
