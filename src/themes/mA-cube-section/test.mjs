import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mA-cube-section');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** 別の方法1：6つの面ごとに、面の正方形を平面で切った線分を求め（面の中の直線の式を2つの不等式で切りつめる）、端どうしをつなぐ */
const byFaces = (n, d, s) => { const segs = [];
  for (let i = 0; i < 3; i++) for (const k of [0, s]) { const u = (i + 1) % 3, v = (i + 2) % 3, a = n[u], b = n[v], c = d - n[i] * k, q = a * a + b * b; if (q < 1e-15) continue; // 面の上の直線 a u + b v = c
    const o = [a * c / q, b * c / q], w = [-b, a]; let lo = -1e9, hi = 1e9; for (let j = 0; j < 2; j++) if (Math.abs(w[j]) < 1e-12) { if (o[j] < -1e-9 || o[j] > s + 1e-9) hi = -1e10; } else { const x = -o[j] / w[j], y = (s - o[j]) / w[j]; lo = Math.max(lo, Math.min(x, y)); hi = Math.min(hi, Math.max(x, y)); }
    if ((hi - lo) * Math.sqrt(q) > 1e-7) segs.push([lo, hi].map(z => { const p = [0, 0, 0]; p[i] = k; p[u] = o[0] + w[0] * z; p[v] = o[1] + w[1] * z; return p; })); }
  const uniq = segs.filter((e, i) => !segs.slice(0, i).some(f => (dist(e[0], f[0]) < 1e-6 && dist(e[1], f[1]) < 1e-6) || (dist(e[0], f[1]) < 1e-6 && dist(e[1], f[0]) < 1e-6)));
  if (!uniq.length) return []; const rest = uniq.slice(1), path = [uniq[0][0], uniq[0][1]];
  while (rest.length) { const e = path[path.length - 1], j = rest.findIndex(f => dist(f[0], e) < 1e-6 || dist(f[1], e) < 1e-6); assert.ok(j >= 0, 'つながらない'); const f = rest.splice(j, 1)[0]; path.push(dist(f[0], e) < 1e-6 ? f[1] : f[0]); }
  assert.ok(dist(path[0], path[path.length - 1]) < 1e-6, '閉じない'); return path.slice(0, -1); };
/** 別の方法2：正射影の面積（くつひもの公式）÷ 法線の傾き */
const byShadow = (ps, n) => { const i = [0, 1, 2].reduce((a, b) => Math.abs(n[b]) > Math.abs(n[a]) ? b : a), u = (i + 1) % 3, v = (i + 2) % 3; let A = 0; ps.forEach((p, j) => { const q = ps[(j + 1) % ps.length]; A += p[u] * q[v] - p[v] * q[u]; }); return Math.abs(A) / 2 / Math.abs(n[i]); };
/** 別の方法3：△PQR から、はみ出した角の相似な三角形を引く（重なりは足し戻す）。k=2 面積、k=3 体積 */
const byCut = (p, q, r, s, k) => { const f = v => Math.max(0, v) ** k, P = [p, q, r].map(v => s / v), W = k === 2 ? Math.sqrt((p * q) ** 2 + (q * r) ** 2 + (r * p) ** 2) / 2 : p * q * r / 6; return W * (1 - P.reduce((a, v) => a + f(1 - v), 0) + f(1 - P[0] - P[1]) + f(1 - P[1] - P[2]) + f(1 - P[2] - P[0]) - f(1 - P[0] - P[1] - P[2])); };
const same = (a, b, msg) => { assert.equal(a.length, b.length, msg + ' 頂点の数'); for (const p of a) assert.ok(b.some(q => dist(p, q) < 1e-6), msg + ' 頂点'); for (let i = 0; i < a.length; i++) { const j = b.findIndex(q => dist(q, a[i]) < 1e-6), nx = a[(i + 1) % a.length], N = b.length; if (N > 2) assert.ok([1, N - 1].some(d => dist(b[(j + d) % N], nx) < 1e-6), msg + ' つながり方'); } };
const inv = (p, q, r) => { const n = [1 / p, 1 / q, 1 / r], l = Math.hypot(...n); return [n.map(v => v / l), 1 / l]; };
const V = MA.range(1, 12, .5);
test('切り口：全目盛り（12167通り）で、面ごとにつないだ多角形・2通りの面積と一致', () => {
  for (const p of V) for (const q of V) for (const r of V) { const at = `${p},${q},${r}`, z = m.solve(p, q, r), [n, d] = inv(p, q, r); same(z.ps, byFaces(n, d, 6), at); near(z.area, byShadow(z.ps, n), 1e-8, at); near(z.area, byCut(p, q, r, 6, 2), 1e-8, at); assert.ok(z.edges.every(e => e.face), at); }
});
test('場合分けの現在地と角の数・平行の組数が一致（全目盛り）', () => {
  for (const p of V) for (const q of V) for (const r of V) { const z = m.solve(p, q, r), at = `${p},${q},${r}`, c = t.cases({ p, q, r }), i = c.findIndex(x => x.on), twelve = [p, q, r].filter(v => v === 12).length;
    if (twelve >= 2) assert.equal(i, 4, at); else { assert.equal(i, [p, q, r].filter(v => v > 6).length, at); assert.equal(z.n, 3 + i, at); assert.equal(z.par.length, i, at); }
    // 平行の組：方向ベクトルの外積が0の辺の組を数える
    let k = 0; z.edges.forEach((e, a) => z.edges.slice(a + 1).forEach(f => { const u = m.sub(e.b, e.a), v = m.sub(f.b, f.a); if (m.len(m.cross(u, v)) < 1e-7 * e.l * f.l + 1e-9) k++; })); assert.equal(k, z.par.length, at); }
});
test('作図の段階：引いた直線の中の部分と結んだ線をあわせると、面ごとに求めた切り口の辺とちょうど一致（全目盛り）', () => { const on = (x, a, b) => Math.abs(dist(a, x) + dist(x, b) - dist(a, b)) < 1e-7;
  for (const p of V) for (const q of V) for (const r of V) { const at = `${p},${q},${r}`, o = m.order(p, q, r), [n, d] = inv(p, q, r), ps = byFaces(n, d, 6), all = [...o.lines, ...o.joins]; assert.equal(o.joins.length, [p, q, r].filter(v => v > 6).length, at);
    for (const x of all) for (const e of x.ends) { near(e[x.face[0]], x.face[1] * 6, 1e-9, `面をふくむ平面の上 ${at}`); near(e.reduce((s, v, i) => s + v * n[i], 0), d, 1e-9, `切る平面の上 ${at}`); }
    for (const x of o.joins) for (const e of x.ends) { assert.ok(e.every(v => v > -1e-9 && v < 6 + 1e-9), `結ぶ点は立方体の上 ${at}`); assert.ok(ps.some(z => dist(z, e) < 1e-6), `切り口の頂点 ${at}`); assert.ok(o.lines.some(l => on(e, ...l.ends)), `前の段階の直線の上 ${at}`); }
    ps.forEach((a, i) => { const b = ps[(i + 1) % ps.length], h = all.filter(x => on(a, ...x.ends) && on(b, ...x.ends)); assert.equal(h.length, 1, `どの辺も、ちょうど1つの段階でかく ${at}`); const w = m.part({ a, b }, h[0].ends, 1); near(dist(...w), dist(a, b), 1e-9, `かき終わりの長さ ${at}`); }); } });
test('作図の途中：かいた長さは少しずつふえ、いつも直線の始めの側から', () => { const o = m.order(9, 8, 4), z = m.solve(9, 8, 4); for (const x of [...o.lines, ...o.joins]) { const e = z.edges.find(e => e.face[0] === x.face[0] && e.face[1] === x.face[1]), L = dist(...x.ends); let old = 0; for (const u of MA.range(0, 1, .05)) { const w = m.part(e, x.ends, u), l = w ? dist(...w) : 0, s = Math.min(dist(x.ends[0], e.a), dist(x.ends[0], e.b)); near(l, Math.max(0, Math.min(e.l, u * L - s)), 1e-9, `u=${u}`); assert.ok(l >= old - 1e-12); old = l; } near(old, e.l, 1e-9, '全部'); } });
test('段階の説明：いつも6段階。結論の角の数が、面ごとに求めた頂点の数と一致。途中では答えを出さない', () => { const f = t.params.find(p => p.type === 'step').steps, N = '〇一二三四五六', X = MA.range(1, 12, .5).filter(v => v % 1 === 0 || v === 6.5); for (const p of X) for (const q of X) for (const r of X) { const s = { ...MA.initState(t), p, q, r }, L = f(s), n = byFaces(...inv(p, q, r), 6).length; assert.equal(L.length, 6); assert.match(L[5], new RegExp(`${N[n]}角形`), `${p},${q},${r}`); assert.equal(/ひとまわり/.test(L[4]), Math.max(p, q, r) <= 6); } const s = MA.initState(t); assert.ok(!JSON.stringify([t.readout({ ...s, st: 4 }), t.cases({ ...s, st: 4 })]).includes('角形')); });
test('例の形', () => { const K = (...a) => m.solve(...a).kind; assert.equal(K(6, 6, 6), 'tri3'); assert.equal(K(6, 6, 12), 'isotrap'); assert.equal(K(12, 12, 6), 'rhomb'); assert.equal(K(9, 9, 9), 'hexR'); assert.equal(K(12, 12, 12), 'tri3'); assert.deepEqual([...m.solve(12, 12, 12).thru], ['C', 'F', 'H']);
  for (const e of m.solve(9, 9, 9).edges) near(e.l, 3 * Math.SQRT2, 1e-9, '正六角形の1辺'); for (const v of m.solve(9, 9, 9).ps) assert.equal([...v].filter(x => Math.abs(x - 3) < 1e-9).length, 1, '辺の中点');
  const r = m.solve(12, 12, 6).ps, d = [dist(r[0], r[2]), dist(r[1], r[3])].sort((a, b) => a - b); near(d[0], 6 * Math.SQRT2, 1e-9, '対角線'); near(d[1], 6 * Math.sqrt(3), 1e-9, '対角線');
  for (const v of MA.range(6.5, 11.5, .5)) if (v !== 9) assert.equal(K(v, v, v), 'hex', `${v}`); });
test('退化：一直線・交わらない・頂点だけ・辺だけ・面に重なる・対角面', () => {
  assert.equal(m.plane([0, 0, 0], [1, 1, 1], [2, 2, 2]), null); assert.equal(m.section(null).length, 0);
  const s = (a, b, c) => m.section(m.plane(a, b, c)); assert.equal(s([19, 0, 0], [0, 19, 0], [0, 0, 19]).length, 0); const g = s([18, 0, 0], [0, 18, 0], [0, 0, 18]); assert.equal(g.length, 1); assert.ok(dist(g[0], [6, 6, 6]) < 1e-9);
  assert.equal(s([12, 0, 0], [0, 12, 0], [12, 0, 5]).length, 2); const f = s([0, 0, 6], [6, 0, 6], [0, 6, 6]); assert.equal(f.length, 4); near(m.area(f), 36, 1e-9, '面'); const k = s([0, 0, 0], [6, 6, 0], [0, 0, 6]); assert.equal(k.length, 4); near(m.area(k), 36 * Math.SQRT2, 1e-9, '対角面'); });
test('いろいろな平面（頂点を通る・辺に平行を含む）でも面ごとの方法と一致', () => { const G = [0, 2, 6].flatMap(a => [0, 2, 6].flatMap(b => [0, 3, 6].map(c => [a, b, c]))); let n = 0;
  for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) for (let k = j + 1; k < G.length; k++) { const p = m.plane(G[i], G[j], G[k]); if (!p) continue; const z = m.section(p); if (z.length < 3) continue; same(z, byFaces([...p.n], p.d, 6), `${G[i]}|${G[j]}|${G[k]}`); near(m.area(z), byShadow(z, p.n), 1e-8, '面積'); n++; } assert.ok(n > 1000); });
test('正面図：平面上の座標にうつしても長さが変わらず、Q左・P右・R下', () => { for (const p of [1, 5, 9, 12]) for (const q of [1, 6, 12]) for (const r of [1, 7, 12]) { const z = m.solve(p, q, r), F = m.flat(z.P, z.Q, z.R), a = [...z.ps, z.P, z.Q, z.R]; for (const u of a) for (const v of a) near(Math.hypot(F(u)[0] - F(v)[0], F(u)[1] - F(v)[1]), dist(u, v), 1e-9, 'dist'); assert.ok(F(z.P)[0] > F(z.Q)[0] && F(z.R)[1] < 0); } });
test('線のかくれ方：見る人のほうへ少しずつ進んで立方体の中に入るかどうかと一致し、線分の外の部分をもれなく分ける', () => {
  const inside = X => X.every(v => v > 1e-6 && v < 6 - 1e-6), len = v => Math.hypot(...v); let hid = 0, vis = 0;
  for (const az of MA.range(-175, 180, 35)) { const e = .47, a = (45 + az) * Math.PI / 180, v = [-Math.cos(e) * Math.cos(a), -Math.cos(e) * Math.sin(a), -Math.sin(e)];
    for (const [p, q, r] of [[9, 8, 4], [12, 12, 12], [7, 1, 11], [9, 9, 9], [6, 6, 12]]) { const T = [[p, 0, 0], [0, q, 0], [0, 0, r]]; for (const [A, B] of [[T[0], T[1]], [T[1], T[2]], [T[2], T[0]]]) { const o = m.outer(A, B, v);
      for (let i = 0; i < 97; i++) { const X = A.map((x, j) => x + (B[j] - x) * (i + .37) / 97), out = X.some(x => x > 6 + .06), on = o.filter(([s, t]) => Math.abs(len(m.sub(s, X)) + len(m.sub(t, X)) - len(m.sub(s, t))) < 1e-9); if (!out) continue; assert.equal(on.length, 1); let h = false; for (let s = .01; s < 30 && !h; s += .01) h = inside(X.map((x, j) => x + v[j] * s)); if (h) hid++; else vis++;
        if (m.hidden([...X], v) !== h) assert.fail(`${az} ${X} ${h}`); const L = len(m.sub(on[0][0], on[0][1])), z = Math.min(len(m.sub(on[0][0], X)), len(m.sub(on[0][1], X))); if (z > .08 && L > .2) assert.equal(on[0][2], h, `${az} ${p},${q},${r}`); } } } }
  assert.ok(hid > 50 && vis > 500, `${hid},${vis}`); });
test('見る向き：見える面の見取り図は、Aの側から左にD・右にB・下にE', () => { const p = MA.cam(Math.PI / 4, .47), at = ([a, b, c]) => p([3 - a, 3 - b, 3 - c]), A = at([0, 0, 0]); assert.ok(at([6, 0, 0])[0] > A[0] && at([0, 6, 0])[0] < A[0] && at([0, 0, 6])[1] < A[1]); for (const v of Object.values(m.vert())) assert.ok(at(v)[2] <= A[2] + 1e-9, 'Aがいちばん手前'); });
const cut = (P, Q, R, s) => { const u = P.map((v, i) => Q[i] - v), w = P.map((v, i) => R[i] - v), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n), k = n.map(v => v / l), ps = byFaces(k, k.reduce((t, v, i) => t + v * P[i], 0), s); return { ps, A: byShadow(ps, k), l: ps.map((p, i) => dist(p, ps[(i + 1) % ps.length])) }; };
test('練習1 正三角形 8√3', () => { const z = cut([4, 0, 0], [0, 4, 0], [0, 0, 4], 4); assert.equal(z.ps.length, 3); z.l.forEach(l => near(l, 4 * Math.SQRT2, 1e-9, '辺')); near(z.A, 8 * Math.sqrt(3), 1e-9, '面積'); });
test('練習2 等脚台形 18', () => { const z = cut([2, 0, 0], [0, 2, 0], [4, 0, 4], 4); assert.equal(z.ps.length, 4); assert.ok(z.ps.some(p => dist(p, [0, 4, 4]) < 1e-9)); const l = [...z.l].sort((a, b) => a - b); [2 * Math.SQRT2, 2 * Math.sqrt(5), 2 * Math.sqrt(5), 4 * Math.SQRT2].forEach((v, i) => near(l[i], v, 1e-9, '辺')); near(z.A, 18, 1e-9, '面積'); });
test('練習3 ひし形 8√6', () => { const z = cut([0, 0, 0], [4, 4, 4], [4, 0, 2], 4); assert.equal(z.ps.length, 4); z.l.forEach(l => near(l, 2 * Math.sqrt(5), 1e-9, '辺')); assert.ok(z.ps.some(p => dist(p, [0, 4, 2]) < 1e-9)); near(z.A, 8 * Math.sqrt(6), 1e-9, '面積'); });
test('練習4 五角形、BS=4', () => { const z = cut([12, 6, 0], [6, 12, 0], [0, 0, 12], 12); assert.equal(z.ps.length, 5); assert.ok(z.ps.some(p => dist(p, [12, 0, 4]) < 1e-9)); assert.ok(z.ps.some(p => dist(p, [0, 12, 4]) < 1e-9)); });
test('練習5 面積 12√3、体積 32', () => { const z = cut([6, 0, 0], [0, 6, 0], [0, 0, 6], 4); assert.equal(z.ps.length, 6); near(z.A, 12 * Math.sqrt(3), 1e-9, '面積'); near(byCut(6, 6, 6, 4, 3), 32, 1e-9, '体積');
  // 体積は断面積（xを固定した切り口）の積分でも求める
  let V = 0; const N = 400; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) V += Math.min(4, Math.max(0, 6 - (i + .5) * 4 / N - (j + .5) * 4 / N)) * (4 / N) ** 2; near(V, 32, 1e-3, '柱に分けた体積'); });
