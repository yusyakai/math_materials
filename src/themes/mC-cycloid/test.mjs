import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA } = load('mC-cycloid');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), near2 = (p, q, e, msg) => { near(p[0], q[0], e, msg + ' x'); near(p[1], q[1], e, msg + ' y'); };
const PI = Math.PI, TH = MA.range(0, 48, 1), th = k => k * PI / 12, BS = MA.range(0, 2, .1);
const rot = ([x, y], [px, py], t) => { const c = Math.cos(t), s = Math.sin(t); return [px + (x - px) * c + (y - py) * s, py - (x - px) * s + (y - py) * c]; }; // 支点のまわりに時計回り
/** 別の方法：円を正N角形とみなし、地面についた頂点を支点に少しずつ倒していく（式も弧の長さも使わない）。
    1歩ごとに、次の頂点が本当に地面 y=0 につくことも確かめる */
const N = 2400, roll = (a, bs) => {
  let C = [0, a], pivot = [0, 0], Ps = bs.map(b => [0, a - b]); const h = PI / N, out = [[C, pivot, Ps]];
  for (let k = 1; k <= 2 * N; k++) {
    let next = rot(pivot, C, h * 2); next = [2 * C[0] - next[0], next[1]];              // 進む側のとなりの頂点
    const turn = t => { C = rot(C, pivot, t); Ps = Ps.map(p => rot(p, pivot, t)); };
    const nx = rot(next, pivot, h); turn(h); assert.ok(Math.abs(nx[1]) < 1e-9 && nx[0] > pivot[0]); pivot = nx; turn(h);
    if (k % (N / 24) === 0) out.push([C, pivot, Ps]);
  }
  return out;
};
for (const a of [1, 2.5]) test(`すべらず転がす動きを1歩ずつ積み重ねた位置と式が一致 a=${a}（θの全目盛り・bの全目盛り）`, () => {
  const R = roll(a, BS.map(b => a * b)); assert.equal(R.length, 49);
  TH.forEach(k => { const [C, A, Ps] = R[k]; near2(m.center(a, th(k)), C, 1e-4, `C ${k}`); near(A[0], a * th(k), 1e-4, `OA ${k}`); BS.forEach((b, i) => near2(m.pos(a, a * b, th(k)), Ps[i], 1e-4, `P k=${k} b=${b}`)); });
});
test('OA＝弧APの長さ（弧を折れ線で測る。2回転目を含む）', () => { for (const k of TH) { const C = m.center(1, th(k)), n = 5000; let L = 0, p = [C[0], 0]; for (let i = 1; i <= n; i++) { const q = rot([C[0], 0], C, th(k) * i / n); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } near(L, C[0], 1e-4, k); near2(p, m.pos(1, 1, th(k)), 1e-9, '弧の終点がP'); const t = m.turns(th(k)); near(t.full * 2 * PI + t.rest, th(k), 1e-9); assert.ok(t.rest >= 0 && t.rest <= 2 * PI + 1e-9); } assert.equal(m.turns(th(24)).full, 0); assert.equal(m.turns(th(25)).full, 1); assert.equal(m.turns(th(48)).full, 1); });
test('速度の矢印が、位置の差から求めた速度と一致し、接地点とPを結ぶ線に垂直', () => { const h = 1e-5; for (const k of TH) for (const b of BS) { const t = th(k), p = m.pos(1, b, t + h), q = m.pos(1, b, t - h), v = m.vel(1, b, t); near2(v, [(p[0] - q[0]) / 2 / h, (p[1] - q[1]) / 2 / h], 1e-8, `${k},${b}`); const P = m.pos(1, b, t); near(v[0] * (P[0] - t) + v[1] * P[1], 0, 1e-12, '垂直'); near(m.speed(1, b, t), Math.hypot(P[0] - t, P[1]), 1e-12, '速さ＝AP'); } });
test('とがるのは b=a のときだけ：接地で速さ0、前後で上下の向きが逆', () => { near(m.speed(1, 1, 2 * PI), 0, 1e-12); assert.ok(m.vel(1, 1, 2 * PI - .01)[1] < 0 && m.vel(1, 1, 2 * PI + .01)[1] > 0);
  for (const b of BS) { let mn = 9, back = false; for (let i = 0; i <= 4800; i++) { const p = m.pos(1, b, 4 * PI * i / 4800), q = m.pos(1, b, 4 * PI * (i + 1) / 4800); mn = Math.min(mn, Math.hypot(p[0] - q[0], p[1] - q[1])); if (q[0] < p[0] - 1e-9) back = true; } assert.equal(back, b > 1, `後戻り b=${b}`); if (b !== 1) assert.ok(mn > 1e-4, `止まらない b=${b}`); } });
const R2 = roll(2, [2]), R1 = roll(1, [1]);
test('練習1 半径2、θ=π/3', () => { near2(R2[4][0], [2 * PI / 3, 2], 1e-4, 'C'); near2(R2[4][2][0], [2 * PI / 3 - Math.sqrt(3), 1], 1e-4, 'P'); });
test('練習2 高さが3/2になる所', () => { const hit = R1.slice(0, 25).map((r, k) => [k, r[2][0]]).filter(([, p]) => Math.abs(p[1] - 1.5) < 1e-4); assert.deepEqual([...hit.map(h => h[0])], [8, 16]); near(hit[0][1][0], 2 * PI / 3 - Math.sqrt(3) / 2, 1e-4); near(hit[1][1][0], 4 * PI / 3 + Math.sqrt(3) / 2, 1e-4); let c = 0; for (let i = 0; i < 6283; i++) if ((m.pos(1, 1, i / 1000)[1] - 1.5) * (m.pos(1, 1, (i + 1) / 1000)[1] - 1.5) < 0) c++; assert.equal(c, 2); });
test('練習3 反射板（半径30cm、中心から20cm）', () => { const R = roll(30, [20]); near(R[24][0][0], 60 * PI, 1e-2); const ys = R.map(r => r[2][0][1]); near(Math.max(...ys), 50, 1e-3); near(Math.min(...ys), 10, 1e-3); R.forEach((r, k) => near2(r[2][0], [30 * th(k) - 20 * Math.sin(th(k)), 30 - 20 * Math.cos(th(k))], 1e-2, k)); });
test('練習4 最高点から始める', () => { const R = roll(1, [-1]); R.forEach((r, k) => near2(r[2][0], [th(k) + Math.sin(th(k)), 1 + Math.cos(th(k))], 1e-4, k)); assert.equal(R.findIndex(r => r[2][0][1] < 1e-6), 12); near(R[12][2][0][0], PI, 1e-4); });
test('練習5 θ=π/3 の接線が円の最高点を通る', () => { const h = 1e-5, p = m.pos(1, 1, PI / 3 + h), q = m.pos(1, 1, PI / 3 - h), k = (p[1] - q[1]) / (p[0] - q[0]); near(k, Math.sqrt(3), 1e-6); const P = m.pos(1, 1, PI / 3); near2(P, [PI / 3 - Math.sqrt(3) / 2, .5], 1e-12, 'P'); near(P[1] + k * (PI / 3 - P[0]), 2, 1e-5); near(Math.sqrt(3) * (P[0] - PI / 3) + 2, P[1], 1e-12, '答えの式'); });
test('表：C の座標と CP のずれを足すと P の座標になる（全目盛り）', () => { const { t } = load('mC-cycloid'), ev = (x, a, b, u) => Function('a', 'b', 'u', 'return ' + x.replace(/\$/g, '').replace(/\\sin\\theta/g, '*Math.sin(u)').replace(/\\cos\\theta/g, '*Math.cos(u)').replace(/\\theta/g, '*u').replace(/\(\*u/g, '(u').replace(/a\(/g, 'a*(').replace(/([-(+])\*/g, '$1'))(a, b, u);
  for (const kind of ['on', 'b']) { const R = t.table({ ...MA.initState(t), st: 4, kind }).rows; for (const k of TH) for (const b of kind === 'on' ? [1.7] : BS) { const P = m.pos(1.7, b, th(k)); R.forEach((r, i) => { const c = ev(r[1], 1.7, b, th(k)), q = ev(r[2], 1.7, b, th(k)), z = ev(r[3].value, 1.7, b, th(k)); near(c, m.center(1.7, th(k))[i], 1e-9, 'C'); near(c + q, z, 1e-9, '和'); near(z, P[i], 1e-9, `P ${kind} ${k} ${b}`); }); } } });
/* 段階 */
const TT = load('mC-cycloid').t, SP = TT.params.find(p => p.type === 'step'), I0 = MA.initState(TT), cp = o => MA.stepsOf(SP, { ...I0, ...o });
test('段階：地面にふれた点は、転がり終わったとき弧 AP の上の同じ長さの所にある（転がすシミュレーションと比べる）', () => { // α だけ転がったときの接地点を円に印し、θ まで転がす。印の位置＝中心＋(-sin(θ-α), -cos(θ-α))
  for (const k of TH.filter(k => k % 3 === 0)) for (let a = 0; a <= k; a += 2) { const n = 400, d = (th(k) - th(a)) / n; let C = [th(a), 1], Q = [th(a), 0]; for (let i = 0; i < n; i++) { Q = rot(Q, C, d); C = [C[0] + d, 1]; Q = [Q[0] + d, Q[1]]; } near2(Q, [th(k) - Math.sin(th(k) - th(a)), 1 - Math.cos(th(k) - th(a))], 1e-9, `θ=${k} α=${a}`); } });
test('段階3の説明：PH, CH の符号と角が、P の座標から測った長さと一致（全目盛り）', () => { for (const kind of ['on', 'b']) for (const k of TH.filter(k => k)) { const b = kind === 'on' ? 1 : .5, L = cp({ kind, b, n: k })[3], [x, y] = m.pos(1, b, th(k)), PH = Math.abs(x - th(k)), CH = Math.abs(y - 1), S = Math.sin(th(k)), K = Math.cos(th(k)), r = k % 24, name = kind === 'on' ? 'a' : 'b';
  if (r % 6 === 0) { assert.match(L, new RegExp(`真${{ 0: '下', 6: '左', 12: '上', 18: '右' }[r]}`)); near(+L.match(/sin\\theta=(-?\d)/)[1], S, 1e-9); near(+L.match(/cos\\theta=(-?\d)/)[1], K, 1e-9); near(x < th(k) - 1e-9 ? 1 : x > th(k) + 1e-9 ? -1 : 0, S, 1e-9, '向き'); continue; }
  const sg = re => L.match(re)[1] === '-' ? -1 : 1, sp = k > 24 || r < 6 ? [sg(/PH\}=(-?)[ab]\\sin/), sg(/CH\}=(-?)[ab]\\cos/)] : [sg(/\)=(-?)[ab]\\sin\\theta/), sg(/\)=(-?)[ab]\\cos\\theta/)]; near(sp[0] * b * S, PH, 1e-9, `PH ${k}`); near(sp[1] * b * K, CH, 1e-9, `CH ${k}`); assert.ok(L.includes(`=${name}`));
  if (k < 24 && r > 6) { const g = L.match(/角は \$([^$]+)\$/)[1], v = Function('p', 't', 'return ' + g.replace('2\\pi', '2*p').replace(/\\pi/, 'p').replace('\\theta', 't'))(PI, th(k)); assert.ok(v > 0 && v < PI / 2, `鋭角 ${k}`); near(b * Math.sin(v), PH, 1e-9); near(b * Math.cos(v), CH, 1e-9); } } });
test('段階5の説明：b と a の大小で曲線の形の名前が変わる', () => { for (const b of BS) { const L = cp({ kind: 'b', b })[5]; assert.match(L, b < 1 ? /とがらない/ : b > 1 ? /輪/ : /とがる/, b); } });
test('段階の途中（0.2きざみ）と全部の角で図がかける。答えの表は段階4から', () => { for (const st of MA.range(0, 5, .2)) for (const n of TH.filter(k => k % 3 < 2)) for (const [kind, b] of [['on', .5], ['b', 0], ['b', .5], ['b', 2]]) { const s = MA.fix(TT, { ...I0, st, n, kind, b }); assert.doesNotMatch(MA.render(TT, 0, s, 520, 360, 17).svg(), /NaN|undefined/, JSON.stringify(s)); assert.equal(TT.table(s) === null, st < 4); } });
