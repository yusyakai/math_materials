import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mC-complex-rotate');
const near = (a, b, msg = '', e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), same = (p, q, msg, e) => { near(p[0], q[0], `${msg} 実部`, e); near(p[1], q[1], `${msg} 虚部`, e); };
const P = k => t.params.find(p => p.key === k), vals = k => MA.range(P(k).min, P(k).max, P(k).step), rad = d => d * Math.PI / 180;
/** 別の方法：極形式。大きさどうしの積・商と、偏角の和・差だけから点を作る */
const byPolar = (z, k, turn) => { const R = Math.sqrt(z[0] ** 2 + z[1] ** 2) * k, a = Math.atan2(z[1], z[0]) + rad(turn); return [R * Math.cos(a), R * Math.sin(a)]; };
/** 別の方法：中心 c、向きつきの角 turn（外積と内積の符号から求める） */
const turned = (c, p, q) => { const a = [p[0] - c[0], p[1] - c[1]], b = [q[0] - c[0], q[1] - c[1]]; return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]); };
test('積：成分の掛け算と極形式が一致（全スライダー値）', () => { for (const x of vals('x')) for (const y of vals('y')) for (const r of vals('r')) for (const th of vals('th')) same(m.act('mul', [x, y], r, th).out, byPolar([x, y], r, th), `${x},${y},${r},${th}`); });
test('商：分母の実数化と極形式が一致し、w をかけるともとに戻る（全スライダー値）', () => { for (const x of vals('x')) for (const y of vals('y')) for (const r of vals('q')) for (const th of vals('th')) { const o = m.act('div', [x, y], r, th); same(o.out, byPolar([x, y], 1 / r, -th), `${x},${y},${r},${th}`); same(m.mul(o.out, o.w), [x, y], '戻る'); } });
test('三角形 0,1,w と 0,z,zw（わるときは 0,w,1 と 0,z,z/w）は3辺の比がどれも |z| に比例', () => { const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), O = [0, 0], I = [1, 0];
  for (const op of ['mul', 'div']) for (const x of vals('x')) for (const y of vals('y')) for (const r of vals(op === 'mul' ? 'r' : 'q')) for (const th of vals('th')) { const o = m.act(op, [x, y], r, th), [a, b] = op === 'mul' ? [I, o.w] : [o.w, I], k = d(O, o.z) / d(O, a); near(d(O, o.out), k * d(O, b), '辺'); near(d(o.z, o.out), k * d(a, b), '向かいの辺'); } });
test('中心 α の回転：中心からの距離が等しく、向きつきの角が θ（全スライダー値）', () => {
  for (const p of vals('p')) for (const q of vals('p')) for (const x of vals('x')) for (const y of vals('y')) for (const th of vals('th')) { const o = m.about([p, q], [x, y], th), c = [p, q]; near(Math.hypot(o.out[0] - p, o.out[1] - q), Math.hypot(x - p, y - q), '距離');
    if (o.fixed) same(o.out, c, '動かない'); else { const e = turned(c, [x, y], o.out) - rad(th); near(Math.cos(e), 1, '角'); near(Math.sin(e), 0, '角'); } } });
test('特別な位置：i・-1・-i をかける、z=0', () => { for (const [x, y] of [[2, 1], [-1.5, .5], [0, 2]]) { same(m.act('mul', [x, y], 1, 90).out, [-y, x], 'i'); same(m.act('mul', [x, y], 1, 180).out, [-x, -y], '-1'); same(m.act('mul', [x, y], 1, -180).out, [-x, -y], '-1'); same(m.act('mul', [x, y], 1, -90).out, [y, -x], '-i'); }
  assert.deepEqual([90, 180, -180, -90, 0, 45].map(d => m.kind(m.polar(1, d))), [1, 2, 2, 3, 0, 4]); assert.equal(m.kind(m.polar(1.5, 90)), 4); assert.equal(m.arg([0, 0]), null); same(m.act('mul', [0, 0], 1.5, 45).out, [0, 0], '0'); assert.equal(m.div([1, 1], [0, 0]), null); for (const [d, v] of [[180, 180], [-180, 180], [270, -90], [-200, 160], [0, 0]]) near(m.norm(d), v); });
test('図の枠：結果の点は必ず枠に入る', () => { for (const x of [-2, 2]) for (const y of [-2, 2]) { assert.ok(m.abs(m.act('mul', [x, y], 1.5, 0).out) < 4.6 && m.abs(m.act('div', [x, y], .75, 0).out) < 4.6); for (const p of [-1, 1]) for (const q of [-1, 1]) for (const th of vals('th')) assert.ok(m.about([p, q], [x, y], th).steps.every(v => Math.abs(v[0]) < 5.9 && Math.abs(v[1]) < 5.9)); } });
test('表の計算ボタン：|zw|・arg zw（商も）が、別の方法で作った点の絶対値・偏角と一致（全スライダー値）', () => { const n = v => +v.replace(/[$°]|\^\\circ/g, '');
  for (const mode of ['mul', 'div']) for (const x of vals('x')) for (const y of vals('y')) for (const r of [P(mode === 'mul' ? 'r' : 'q').min, 1, P(mode === 'mul' ? 'r' : 'q').max]) for (const th of vals('th')) { const s = MA.fix(t, { ...MA.initState(t), mode, x, y, th, [mode === 'mul' ? 'r' : 'q']: r }), row = t.table(s, () => true).rows[2], p = byPolar([x, y], mode === 'mul' ? r : 1 / r, mode === 'mul' ? th : -th), at = `${mode},${x},${y},${r},${th}`;
    near(n(row[1].value), Math.hypot(p[0], p[1]), at, 6e-4); if (!x && !y) { assert.equal(row[2].value, '決まらない'); continue; } const e = rad(n(row[2].value)), R = Math.hypot(p[0], p[1]); same([R * Math.cos(e), R * Math.sin(e)], p, at, 5e-3 * R); } });
test('中心 α の手順：①で α が原点に、②は原点からの距離が同じ、③は②を α だけずらした点（全スライダー値）', () => { for (const p of vals('p')) for (const q of vals('v')) for (const x of vals('x')) for (const y of vals('y')) for (const th of vals('th')) { const [b, d, e, o] = m.about([p, q], [x, y], th).steps; same(b, [x, y], '①前'); same([d[0] + p, d[1] + q], b, '①'); same(e, byPolar([x - p, y - q], 1, th), '②'); same([o[0] - e[0], o[1] - e[1]], [p, q], '③'); } });
/* 練習：条件（距離・角・計算の逆）から確かめる */
const R3 = Math.sqrt(3), O = [0, 0], isTurn = (c, p, q, deg, k = 1) => { near(turned(c, p, q), rad(deg), '角'); near(Math.hypot(q[0] - c[0], q[1] - c[1]), k * Math.hypot(p[0] - c[0], p[1] - c[1]), '距離'); };
test('練習1 3+i を90°・-90°回転', () => { isTurn(O, [3, 1], [-1, 3], 90); isTurn(O, [3, 1], [1, -3], -90); });
test('練習2 2+6i を60°回転し1/2倍', () => isTurn(O, [2, 6], [(1 - 3 * R3) / 2, (3 + R3) / 2], 60, .5));
test('練習3 √3+i が -2+2√3i へ移る w=2i', () => { isTurn(O, [R3, 1], [-2, 2 * R3], 90, 2); same([R3 * 0 - 1 * 2, R3 * 2 + 1 * 0], [-2, 2 * R3], '2i 倍'); });
test('練習4 1+2i を中心に 4+4i を90°回転', () => isTurn([1, 2], [4, 4], [-1, 5], 90));
test('練習5 正三角形の残りの頂点', () => { const A = [1, 1], B = [5, 3], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); for (const s of [1, -1]) { const c = [3 - s * R3, 2 + s * 2 * R3]; near(d(A, c), d(A, B), 'AC'); near(d(B, c), d(A, B), 'BC'); } });
