import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mA-two-circles');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const N = 7200, PHI = Array.from({ length: N }, (_, i) => (i + .5) * 2 * Math.PI / N);
/** 1周で符号が変わる回数。0回でも値が0に触れる（接する）なら1と数える */
const zeros = f => { let c = 0, lo = Infinity; const v = PHI.map(f); v.forEach((x, i) => { if (x * v[(i + 1) % N] < 0) c++; lo = Math.min(lo, Math.abs(x)); }); return c || (lo < 1e-5 ? 1 : 0); };
/** 別の方法：円1の接線を1周回し、円2にも触れる向きを数える（外：同じ側、内：反対側） */
const count = (r1, r2, d) => ({ ext: zeros(p => (r1 - d * Math.cos(p)) - r2), int: zeros(p => (r1 - d * Math.cos(p)) + r2) });
/** 円1の周上を1周し、円2の内外が入れかわる回数で位置関係を決める */
const rel = (r1, r2, d) => { const f = p => Math.hypot(r1 * Math.cos(p) - d, r1 * Math.sin(p)) - r2, c = zeros(f), out = f(1) > 0; if (PHI.every(p => Math.abs(f(p)) < 1e-9)) return -1; if (c === 2) return 2;
  const inside = !out || d < r1; return c === 1 ? (inside ? 1 : 3) : inside ? 0 : 4; };
const dist = (P, T, u) => (P[0] - T[0]) * u[1] - (P[1] - T[1]) * u[0]; // 符号つき距離
const R = MA.range(1, 4, .5), D = MA.range(0, 8, .5);
const G = [...R.flatMap(r => D.map(d => [3, r, d])), [5, 2, 7], [2, 5, 3], [1.5, 1.5, 0]];
test('位置関係が、円周を1周して内外を調べた結果と一致（全目盛り・境目を含む）', () => { const seen = new Set(); for (const [a, b, d] of G) { const k = m.relation(a, b, d); seen.add(k); assert.equal(k, rel(a, b, d), `${a},${b},${d}`); } assert.equal(seen.size, 6); });
test('接線の本数が、接線を1周回して数えた結果と一致', () => { for (const [a, b, d] of G) { if (m.relation(a, b, d) < 0) { assert.equal(m.tangents(a, b, d).length, 0); continue; } const T = m.tangents(a, b, d), c = count(a, b, d); for (const k of ['ext', 'int']) assert.equal(T.filter(x => x.kind === k).length, c[k], `${k} ${a},${b},${d}`); assert.equal(T.length, m.relation(a, b, d)); } });
test('各接線は両方の円の中心から半径だけ離れ、接点は円周と接線の上にある。長さは接点間の距離と一致', () => {
  for (const [a, b, d] of G) for (const x of m.tangents(a, b, d)) { const at = `${x.kind} ${a},${b},${d}`, h1 = dist([0, 0], x.T1, x.u), h2 = dist([d, 0], x.T1, x.u);
    near(Math.abs(h1), a, 1e-9, at); near(Math.abs(h2), b, 1e-9, at); assert.equal(h1 * h2 > 0, x.kind === 'ext', at);
    near(Math.hypot(...x.T1), a, 1e-9, at); near(Math.hypot(x.T2[0] - d, x.T2[1]), b, 1e-9, at); near(dist(x.T2, x.T1, x.u), 0, 1e-9, at);
    near(Math.hypot(x.T1[0] - x.T2[0], x.T1[1] - x.T2[1]), Math.sqrt(m[x.kind === 'ext' ? 'ext2' : 'int2'](a, b, d)), 1e-7, at); } });
test('補助線の三角形：Hで直角、残る辺は接線の長さに等しい', () => {
  for (const [a, b, d] of G) for (const k of ['ext', 'int']) { const f = m.foot(k, a, b, d); if (!f) continue; const u = [f.o[0] - f.H[0], f.o[1] - f.H[1]], v = [f.p[0] - f.H[0], f.p[1] - f.H[1]]; near(u[0] * v[0] + u[1] * v[1], 0, 1e-9, k);
    near(Math.hypot(...v), Math.hypot(f.t.T1[0] - f.t.T2[0], f.t.T1[1] - f.t.T2[1]), 1e-9, k); near(Math.hypot(...u), k === 'ext' ? Math.abs(a - b) : a + b, 1e-9, k); near(Math.hypot(f.o[0] - f.p[0], f.o[1] - f.p[1]), d, 1e-9, k); } });
test('段階：接線をずらす途中も長さと向きは同じで、最後は中心と H に重なる。長方形と、半径の差・和（全目盛り）', () => { let n = 0; const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), far = (P, A, B) => Math.abs((B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0])) / L(A, B);
  for (const [a, b, d] of G) for (const k of ['ext', 'int']) { const f = m.foot(k, a, b, d); if (!f) continue; n++; const at = `${k} ${a},${b},${d}`, l = L(f.t.T1, f.t.T2), small = f.p[0] === 0 ? a : b, big = f.p[0] === 0 ? b : a, z1 = m.slide(f, 1);
    for (const u of MA.range(0, 1, .1)) { const z = m.slide(f, u); near(L(z.A, z.B), l, 1e-9, `長さ ${at}`); near((z.B[0] - z.A[0]) * (z.b[1] - z.a[1]) - (z.B[1] - z.A[1]) * (z.b[0] - z.a[0]), 0, 1e-9, `平行 ${at}`); near(L(z.a, z.A), small * u, 1e-9, `ずらす長さは短い半径（内接線は r2） ${at}`); near(far(z.A, z.a, z.b), small * u, 1e-9, `垂直にずらす ${at}`); }
    near(L(z1.A, f.H), 0, 1e-9, `H ${at}`); near(L(z1.B, f.p), 0, 1e-9, `中心 ${at}`); near(L(f.o, z1.a), big, 1e-9, at); near(L(f.o, f.H), k === 'ext' ? big - small : big + small, 1e-9, at); near(L(z1.a, f.o) + (k === 'ext' ? -1 : 1) * L(z1.a, f.H), L(f.o, f.H), 1e-9, `H は半径の上／延長の上 ${at}`); } assert.ok(n > 100, String(n)); });
test('段階の説明：5段階。引けない・重なるときは理由だけ、半径の大小で文字が入れかわる', () => { const f = t.params.find(p => p.type === 'step').steps; for (const r of R) for (const d of D) for (const v of ['ext', 'int']) { const S = f({ v, r, d, st: 0 }), k = m.relation(3, r, d); assert.equal(S.length, 5); if (!m.foot(v, 3, r, d)) { assert.match(S[4], k < 0 ? /一致/ : (v === 'ext' ? k === 1 : k === 3) ? /ell=0/ : /引けない/); continue; } assert.ok(S[4].includes(v === 'int' ? 'd^2-(r_1+r_2)^2' : r === 3 ? '\\ell=d' : r > 3 ? 'd^2-(r_2-r_1)^2' : 'd^2-(r_1-r_2)^2'), S[4]); } });
test('交点は両方の円の上にある', () => { for (const [a, b, d] of G) for (const p of m.meet(a, b, d)) { near(Math.hypot(...p), a, 1e-9, 'O1'); near(Math.hypot(p[0] - d, p[1]), b, 1e-9, 'O2'); } });
test('表示する根号の長さが、接点間の距離の小数と一致', () => { for (const r of R) for (const d of D) { const s = { r, d }, T = m.tangents(3, r, d); ['ext', 'int'].map(v => t.table({ ...s, v }, () => true)).forEach((b, i) => { const x = T.find(z => z.kind === ['ext', 'int'][i]); if (!x) return assert.equal(b, null); const h = b.rows[0][1].value, w = b.rows[0][0].split('<br>')[1].match(/=([\d.]+)/)[1]; near(+w, i ? 3 + r : Math.abs(3 - r), 1e-9, '半径の差・和'); const js = h.match(/^\$(.*?)\$/)[1].replace(/^\\frac\{(.*)\}\{2\}$/, '($1)/2').replace(/(\d*)\\sqrt\{(\d+)\}/, (_, k, n) => `${k || 1}*Math.sqrt(${n})`); near(Function(`return ${js}`)(), Math.hypot(x.T1[0] - x.T2[0], x.T1[1] - x.T2[1]), 1e-7, h); }); } });
test('練習1 位置関係と本数', () => { [[8, 4], [7, 3], [4, 2], [3, 1], [1, 0]].forEach(([d, k]) => { assert.equal(rel(5, 2, d), k); const c = count(5, 2, d); assert.equal(c.ext + c.int, k); }); });
/** 接線を1周回して見つけた向きから、接点間の距離を座標で求める */
const lenBy = (r1, r2, d, sg) => { const f = p => r1 - d * Math.cos(p) - sg * r2; let a = 0, b = Math.PI; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; f(c) < 0 ? a = c : b = c; } return Math.hypot(r1 * Math.cos(a) - d - sg * r2 * Math.cos(a), r1 * Math.sin(a) - sg * r2 * Math.sin(a)); };
test('練習2 外接線の長さ12', () => near(lenBy(7, 2, 13, 1), 12, 1e-9, ''));
test('練習3 外接線4√6・内接線6', () => { near(lenBy(5, 3, 10, 1), 4 * Math.sqrt(6), 1e-9, '外'); near(lenBy(5, 3, 10, -1), 6, 1e-9, '内'); });
test('練習4 5<r<13', () => { for (const r of MA.range(.5, 20, .5)) assert.equal(rel(4, r, 9) === 2, r > 5 && r < 13, `r=${r}`); assert.equal(rel(4, 5, 9), 3); assert.equal(rel(4, 13, 9), 1); });
test('練習5 AB=12, x=36/25', () => { // 直線 m を x 軸に置き、中心の座標だけで確かめる
  const X = (a, b) => { let l = 0, h = 100; for (let i = 0; i < 80; i++) { const c = (l + h) / 2; Math.hypot(c, a - b) < a + b ? l = c : h = c; } return l; }; near(X(9, 4), 12, 1e-9, 'AB');
  let l = .001, h = 4; for (let i = 0; i < 80; i++) { const x = (l + h) / 2, c = X(9, x); Math.hypot(12 - c, 4 - x) > 4 + x ? l = x : h = x; } near(l, 36 / 25, 1e-9, 'x'); });
