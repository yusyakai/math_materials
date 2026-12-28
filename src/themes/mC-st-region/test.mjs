import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mC-st-region');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), E = 1e-7;
const cross = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
/** 別の方法：s,t を使わず、xy座標の点と頂点だけから内外を決める（外積の符号・直線からの距離） */
const geo = (kind, v, P) => {
  if (kind === 'poly') { const c = v.map((p, i) => cross(p, v[(i + 1) % v.length], P)); return c.every(x => x >= -E) || c.every(x => x <= E); }
  const [p, q] = v, L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (Math.abs(cross(p, q, P)) / L > E) return false;
  return kind === 'line' || Math.hypot(P[0] - p[0], P[1] - p[1]) + Math.hypot(P[0] - q[0], P[1] - q[1]) <= L + E;
};
const add = (u, a, v, b) => [a * u[0] + b * v[0], a * u[1] + b * v[1]];
const P = Object.fromEntries(t.params.map(p => [p.key, p])), all = k => MA.range(P[k].min, P[k].max, P[k].step), ABs = [];
for (const ax of MA.range(2, 3.5, .5)) for (const ay of MA.range(-1, 1, .5)) for (const bx of MA.range(-1, 1.5, .5)) for (const by of MA.range(2, 3, .5)) ABs.push([[ax, ay], [bx, by]]);
/** 図形の頂点を、図形の言葉（OAの何倍の点など）で書き直したもの */
const shape = { line: (A, B) => [A, B], seg: (A, B) => [A, B], tri: (A, B) => [[0, 0], A, B], par: (A, B) => [[0, 0], A, [A[0] + B[0], A[1] + B[1]], B], half: (A, B) => [[0, 0], [A[0] / 2, A[1] / 2], B] };
test('検査に使う OA と OB は平行でない（A,B を変えても成り立つことを見る）', () => { for (const [A, B] of ABs) { const th = Math.atan2(B[1], B[0]) - Math.atan2(A[1], A[0]); assert.ok(th > .3 && th < Math.PI - .3, `${A} ${B} ${th}`); } });
for (const id of Object.keys(shape)) test(`条件 ${id}：格子の全部の点で、式の判定と図形の内外が一致（A,B の全位置）`, () => {
  const c = m.cond(id); let yes = 0, no = 0;
  for (const [A, B] of ABs) { const v = shape[id](A, B); for (let i = -10; i <= 30; i++) for (let j = -10; j <= 40; j++) { const s = i / 20, u = j / 20, X = add(A, s, B, u), a = m.inside(c, s, u); a ? yes++ : no++; if (a !== geo(c.kind, v, X)) assert.fail(`${id} A=${A} B=${B} s=${s} t=${u}`); } 
    [...c.st].forEach((p, i) => { const q = m.at(A, B, ...p); near(q[0], v[i][0], 1e-12, '頂点x'); near(q[1], v[i][1], 1e-12, '頂点y'); }); }
  assert.ok(yes > 0 && no > 0);
});
test('s+t=k：全目盛りで kOA, kOB の終点を通り AB に平行（k=0 を含む）', () => {
  for (const [A, B] of ABs.filter((_, i) => i % 7 === 0)) for (const k of all('k')) { const c = m.cond('k', k), v = c.st.map(p => m.at(A, B, ...p)), d = [B[0] - A[0], B[1] - A[1]];
    near((v[1][0] - v[0][0]) * d[1] - (v[1][1] - v[0][1]) * d[0], 0, 1e-9, '平行'); near(cross(...v, add(A, k, B, 0)), 0, 1e-9, "A'"); near(cross(...v, add(A, 0, B, k)), 0, 1e-9, "B'");
    for (const s of all('s')) for (const u of all('t')) assert.equal(m.inside(c, s, u), geo('line', v, add(A, s, B, u)), `k=${k} s=${s} t=${u}`); }
});
test("線分 s+t=k, s≧0, t≧0：全目盛りで線分 A'B' の内外と一致し、k=0 は点 O だけ", () => {
  for (const [A, B] of ABs.filter((_, i) => i % 7 === 0)) for (const k of all('k')) { const c = m.cond('ks', k), v = [add(A, k, B, 0), add(A, 0, B, k)]; c.st.forEach((p, i) => { const q = m.at(A, B, ...p); near(q[0], v[i][0], 1e-12, 'x'); near(q[1], v[i][1], 1e-12, 'y'); });
    for (const s of all('s')) for (const u of all('t')) { const X = add(A, s, B, u); assert.equal(m.inside(c, s, u), k ? geo('seg', v, X) : Math.hypot(...X) < E, `k=${k} s=${s} t=${u}`); } }
});
test('線分 s+t=k（0≦k≦1）を集めると三角形 OAB とちょうど一致', () => {
  const key = (s, u) => `${Math.round(s * 20)},${Math.round(u * 20)}`, sw = new Set(); for (let k = 0; k <= 20; k++) for (let i = 0; i <= k; i++) sw.add(key(i / 20, (k - i) / 20));
  const c = m.cond('tri'), tr = new Set(); for (let i = -10; i <= 30; i++) for (let j = -10; j <= 40; j++) if (m.inside(c, i / 20, j / 20)) tr.add(key(i / 20, j / 20));
  assert.deepEqual([...sw].sort(), [...tr].sort());
});
test('ドラッグ：点の座標から s,t を戻せる。平行なら戻さない', () => { for (const [A, B] of ABs.filter((_, i) => i % 5 === 0)) for (const s of all('s')) for (const u of all('t')) { const q = m.coord(A, B, ...add(A, s, B, u)); near(q[0], s, 1e-9, 's'); near(q[1], u, 1e-9, 't'); } assert.equal(m.coord([2, 1], [4, 2], 1, 1), null); });
test('t を固定したときの線分：格子の数え上げと一致。集めると範囲の全部になる', () => { for (const id of ['tri', 'par', 'half']) { const c = m.cond(id); let seen = 0;
  for (const u of all('t')) { const ok = MA.range(-2, 3, .05).filter(s => m.inside(c, s, u)), r = m.slice(c, u); if (!ok.length) { assert.equal(r, null, `${id} ${u}`); continue; } seen++; near(r[0], ok[0], 1e-9, `${id} ${u} 下`); near(r[1], ok.at(-1), 1e-9, `${id} ${u} 上`); } assert.equal(seen, 11, id); } });
test('s+t の値が決まる条件：全目盛りで s+t=k を保ち、枠の中を動く。P は直線 AB（k 倍）の上', () => { const [A, B] = [[3, .5], [1, 2.5]]; for (const cond of ['line', 'ks']) for (const k of cond === 'line' ? [1] : all('k')) for (const u of all('t')) { const s = MA.fix(t, { ...MA.initState(t), cond, k, t: u }); near(s.s + s.t, k, 1e-9, `${cond} ${k} ${u}`); assert.ok(s.s >= P.s.min - 1e-9 && s.s <= P.s.max + 1e-9 && s.t >= P.t.min - 1e-9 && s.t <= P.t.max + 1e-9); near(cross(add(A, k, B, 0), add(A, k - 1, B, 1), add(A, s.s, B, s.t)), 0, 1e-9, '直線'); } });
test('図の点 P のドラッグで s,t が戻る（全条件）', () => { for (const [cond] of P.cond.options) for (const u of all('t')) for (const v of all('s')) { const s = MA.fix(t, { ...MA.initState(t), cond, t: u, s: v }), h = t.plots[0].handles(s)[0], n = MA.fix(t, { ...s, ...h.move(h.x, h.y, s) }); assert.deepEqual([n.s, n.t], [s.s, s.t], `${cond} ${u} ${v}`); } });
// 練習：問題文の条件から、細かい格子の点の数え上げで別に確かめる
const count = (f, s0, s1, t0, t1, h) => { let n = 0; for (let s = s0 + h / 2; s < s1; s += h) for (let u = t0 + h / 2; u < t1; u += h) if (f(s, u)) n++; return n * h * h; }; // st平面での面積
test("練習1 s+t=3 は線分 A'B'（3倍の点）", () => { const A = [2.3, .4], B = [-.7, 1.9], v = [add(A, 3, B, 0), add(A, 0, B, 3)]; for (let i = -20; i <= 50; i++) { const s = i / 10, u = 3 - s; assert.equal(s >= -1e-9 && u >= -1e-9, geo('seg', v, add(A, s, B, u)), `s=${s}`); } });
test('練習2 頂点と面積5', () => { const A = [3, 1], B = [1, 2], v = [[3, 1], [6, 2], [7, 4], [4, 3]]; for (let i = 0; i <= 60; i++) for (let j = -20; j <= 40; j++) { const s = i / 20, u = j / 20; assert.equal(s >= 1 - 1e-9 && s <= 2 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9, geo('poly', v, add(A, s, B, u))); } near(Math.abs(v.reduce((a, p, i) => a + p[0] * v[(i + 1) % 4][1] - p[1] * v[(i + 1) % 4][0], 0)) / 2, 5, 1e-12, '面積'); });
test('練習3 2倍と3倍、面積6倍', () => { const A = [2.3, .4], B = [-.7, 1.9], v = [[0, 0], add(A, 2, B, 0), add(A, 0, B, 3)]; for (let i = -10; i <= 50; i++) for (let j = -10; j <= 70; j++) { const s = i / 20, u = j / 20; assert.equal(3 * s + 2 * u <= 6 + 1e-9 && s >= -1e-9 && u >= -1e-9, geo('poly', v, add(A, s, B, u))); } near(count((s, u) => 3 * s + 2 * u <= 6, 0, 4, 0, 4, .01) / count((s, u) => s + u <= 1, 0, 4, 0, 4, .01), 6, .1, '倍'); });
test('練習4 台形の面積15', () => { near(5 * count((s, u) => s + u >= 1 && s + u <= 2, 0, 3, 0, 3, .005) / count((s, u) => s + u <= 1, 0, 3, 0, 3, .005), 15, .15, '面積'); const A = [2.3, .4], B = [-.7, 1.9], v = [A, add(A, 2, B, 0), add(A, 0, B, 2), B]; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) { const s = i / 20, u = j / 20; assert.equal(s + u >= 1 - 1e-9 && s + u <= 2 + 1e-9, geo('poly', v, add(A, s, B, u))); } });
test('練習5 最小値√5（s=1/3, t=2/3）', () => { let b = [1e9]; for (let i = -6000; i <= 6000; i++) { const u = i / 3000, d = Math.hypot(...add([5, 0], 1 - u, [-1, 3], u)); if (d < b[0]) b = [d, u]; } near(b[0], Math.sqrt(5), 1e-9, '最小'); near(b[1], 2 / 3, 1e-9, 't'); near(15 / Math.hypot(6, 3), Math.sqrt(5), 1e-12, '点と直線の距離'); });
/* 段階 */
const I0 = MA.initState(t), CONDS = P.cond.options.map(o => o[0]), caps = s => MA.stepsOf(P.st, MA.fix(t, { ...I0, ...s }));
test('値を決めた線分：格子の点の数え上げと一致し、0 から u まで集めると「通った図形」の全部になる', () => { const [A, B] = [[2.3, .4], [-.7, 1.9]];
  for (const id of ['tri', 'par', 'half']) { const c = m.cond(id), val = (s, u) => id === 'par' ? u : (id === 'half' ? 2 * s : s) + u;
    for (let i = 0; i <= 20; i++) { const w = i / 20, ends = m.slab(id, w).map(q => add(A, q[0], B, q[1])), area = m.swept(id, w).map(q => add(A, q[0], B, q[1]));
      for (let a = -4; a <= 24; a++) for (let b = -4; b <= 24; b++) { const s = a / 20, u = b / 20, X = add(A, s, B, u), ok = m.inside(c, s, u), v = val(s, u); assert.equal(ok && Math.abs(v - w) < 1e-9, w || id === 'par' ? geo('seg', ends, X) : Math.hypot(...X) < E, `線分 ${id} ${w} ${s} ${u}`); if (i) assert.equal(ok && v <= w + 1e-9, geo('poly', area, X), `通った所 ${id} ${w} ${s} ${u}`); } }
    m.swept(id, 1).forEach((q, i) => near(Math.hypot(q[0] - c.st[i][0], q[1] - c.st[i][1]), 0, 1e-12, `${id} 最後は存在範囲`)); } });
test('段階の式：どの P でも、書き直した式が同じ点を表す（全目盛り）', () => { const [A, B] = [[3, .5], [1, 2.5]], AB = [B[0] - A[0], B[1] - A[1]], eq = (p, q, w) => { near(p[0], q[0], 1e-9, w); near(p[1], q[1], 1e-9, w); };
  for (const u of all('t')) { eq(add(A, 1 - u, B, u), add(A, 1, AB, u), 'OA+tAB'); for (const k of all('k')) if (k) { const s = k - u; eq(add(A, s, B, u), add(add(A, k, B, 0), s / k, add(A, 0, B, k), u / k), 'kOA,kOB'); near(s / k + u / k, 1, 1e-9, '係数の和'); } for (const s of all('s')) eq(add(A, s, B, u), add([A[0] / 2, A[1] / 2], 2 * s, B, u), '半分'); } });
test('段階の説明：結論の図形の名前が条件ごとに正しい', () => { for (const [c, re] of [['line', /線分<\/b> \$\\mathrm\{AB\}/], ['tri', /triangle\\mathrm\{OAB\}/], ['par', /OACB/], ['half', /triangle\\mathrm\{OA'B\}/]]) assert.match(caps({ cond: c }).at(-1), re, c); assert.match(caps({ cond: 'line' })[2], /直線/);
  for (const k of all('k')) { const L = caps({ cond: 'ks', k }); assert.equal(L.length, 4); assert.match(L[3], k === 0 ? /だけ/ : k === 1 ? /線分 \$\\mathrm\{AB\}/ : /線分<\/b> \$\\mathrm\{A'B'\}/, `k=${k}`); } });
test('段階の途中（0.1きざみ）と s,t,k の組で図がかける', () => { for (const cond of CONDS) for (const st of MA.range(0, caps({ cond }).length - 1, .1)) for (const u of all('t')) for (const v of cond === 'line' ? [0] : [0, .1, .4, .7, 1, 1.4, -.4]) { const s = MA.fix(t, { ...I0, cond, st, t: u, s: v, k: Math.max(0, v) }); assert.doesNotMatch(MA.render(t, 0, s, 520, 360, 17).svg(), /NaN|undefined/, JSON.stringify(s)); } });
