import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-locus');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), d = (p, q) => Math.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2);
/** 別の方法：平面の格子の辺の上で条件の式 F の符号が変わる所を二分法でつめ、条件に合う点を集める（円の式は使わない） */
const scan = (F, x0, x1, y0, y1, h = .5) => { const out = []; const cut = (p, q) => { let a = F(...p), b = F(...q); if (a === 0) return out.push(p); if (a * b >= 0) return; for (let i = 0; i < 50; i++) { const c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], v = F(...c); if (v * a > 0) p = c; else q = c; } out.push(p); };
  const nx = Math.round((x1 - x0) / h), ny = Math.round((y1 - y0) / h); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const p = [x0 + i * h, y0 + j * h]; if (i < nx) cut(p, [p[0] + h, p[1]]); if (j < ny) cut(p, [p[0], p[1] + h]); } return out; };
/** 見つけた点が全部その円に乗り、中心から見て全方向にそろっている */
const isCircle = (pts, c, r, msg, all = true) => { assert.ok(pts.length >= 6, `${msg} 点の数 ${pts.length}`); const sec = new Set(); for (const p of pts) { near(d(p, c), r, 1e-7 * Math.max(1, r), msg); sec.add(Math.floor((Math.atan2(p[1] - c[1], p[0] - c[0]) + Math.PI) / (Math.PI / 2) - 1e-9)); } if (all) assert.ok(sec.size >= 4, `${msg} 方向 ${sec.size}`); };
const A = [-3, 0], B = [3, 0], ks = MA.range(.3, 3, .05);
test('軌跡の上の点で、距離の比を直接測ると k（全スライダー値・P の全位置）', () => { for (const k of ks) { const o = m.ratio(k); for (let w = 0; w <= 100; w++) { const P = m.P(o, w); near(d(P, A) / d(P, B), k, 1e-9, `k=${k} w=${w}`); assert.ok(Math.abs(P[0]) <= m.XL + 1e-9 && Math.abs(P[1]) <= m.YL + 1e-9, `枠の外 k=${k} w=${w} ${P}`); } } });
test('格子から探した条件に合う点が、求めた円（k=1 は直線 x=0）に乗る', () => { for (const k of ks) { const o = m.ratio(k), pts = scan((x, y) => Math.hypot(x + 3, y) - k * Math.hypot(x - 3, y), -15.13, 15.13, -8.07, 8.07, .445);
  if (k === 1) { assert.ok(o.line && pts.length > 20); pts.forEach(p => near(p[0], 0, 1e-9, 'k=1')); } else isCircle(pts, [o.cx, 0], o.r, `k=${k}`, o.full); } });
test('C, D は AB を k:1 に内分・外分し、CD が直径。∠CPD は直角', () => { for (const k of ks) { const o = m.ratio(k); near(o.c + 3, k * (3 - o.c), 1e-9, 'C'); assert.ok(o.c > -3 && o.c < 3); if (o.line) continue; near(Math.abs(o.d + 3), k * Math.abs(o.d - 3), 1e-7, 'D'); assert.ok(Math.abs(o.d) > 3); near(Math.abs(o.c - o.d), 2 * o.r, 1e-7, '直径');
  for (const w of [10, 30, 70, 90]) { const P = m.P(o, w), u = [o.c - P[0], -P[1]], v = [o.d - P[0], -P[1]]; near((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v), 0, 1e-9, `直角 k=${k}`); } } });
test('点を直接つかんだときの位置が元に戻る', () => { for (const k of ks) { const o = m.ratio(k); for (let w = 1; w < 100; w += 3) near(m.wOf(o, ...m.P(o, w)), w, 1e-6, `k=${k}`); } });
test('比の整数表示', () => { for (const k of ks) { const [a, b] = m.pair(k); near(a / b, k, 1e-12, k); } for (let j = 2; j <= 10; j++) { const [a, b, c] = m.pair12(j); near(a / b, j / (12 - j), 1e-12, j); assert.equal(a + b, c); } });
test('内分点 M：比を直接測る・格子から探した点が縮んだ円に乗る（全スライダー値）', () => { for (let j = 2; j <= 10; j++) for (let ax = -9; ax <= 9; ax++) { let o;
  for (let q = 0; q <= 360; q += 15) { o = m.div(j, ax, q); near(d(o.A, o.M) * (12 - j), d(o.M, o.Q) * j, 1e-9, '比'); near(d(o.A, o.M) + d(o.M, o.Q), d(o.A, o.Q), 1e-9, '線分上'); near(Math.hypot(...o.Q), 5, 1e-9, 'Q'); near(d(o.M, o.O), o.r, 1e-9, '円上'); }
  // M から逆に延ばした Q が円 x²+y²=25 に乗る、という条件だけで M を探す
  isCircle(scan((x, y) => { const e = (12 - j) / j, X = x + e * (x - ax), Y = y + e * (y - 3); return Math.hypot(X, Y) - 5; }, -13.03, 13.03, -8.05, 8.05, .37), o.O, o.r, `j=${j} ax=${ax}`);
  assert.equal(o.pos, ax * ax + 9 > 25 ? 0 : ax * ax + 9 === 25 ? 1 : 2); } });
const ap = (A, B, k) => (x, y) => d([x, y], A) - k * d([x, y], B);
test('練習1 中心(-2,0) 半径4', () => isCircle(scan(ap([0, 0], [6, 0], .5), -8.1, 8.1, -8.1, 8.1), [-2, 0], 4, '練習1'));
test('練習2 直線 y=-2x+5', () => { const p = scan(ap([-1, 2], [3, 4], 1), -6.1, 6.1, -6.1, 6.1); assert.ok(p.length > 20); p.forEach(([x, y]) => near(y, -2 * x + 5, 1e-8, '練習2')); });
/** Q を1周させて M を実際に作り、3点から円を求めて比べる */
const follow = (A, c, r, s, ans, R) => { const M = Array.from({ length: 24 }, (_, i) => { const t = i * Math.PI / 12, Q = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; return [A[0] * (1 - s) + Q[0] * s, A[1] * (1 - s) + Q[1] * s]; }); M.forEach(p => near(d(p, ans), R, 1e-9, '円上')); near(Math.max(...M.map(p => p[0])) - Math.min(...M.map(p => p[0])), 2 * R, 1e-9, '幅'); };
test('練習3 中心(3,-1) 半径2', () => follow([6, -2], [0, 0], 4, 1 / 2, [3, -1], 2));
test('練習4 中心(1,2) 半径2', () => follow([-3, 6], [3, 0], 3, 2 / 3, [1, 2], 2));
test('練習5 円と除く2点、面積の最大3', () => { const F = ap([-2, 0], [2, 0], 3), p = scan(F, -1.03, 5.03, -3.03, 3.03, .02); isCircle(p, [2.5, 0], 1.5, '練習5'); near(F(1, 0), 0, 1e-12, 'C'); near(F(4, 0), 0, 1e-12, 'D'); near(Math.max(...p.map(q => 4 * Math.abs(q[1]) / 2)), 3, 1e-3, '面積'); });

/** 画面の文字から数を取り出す */
const val = x => +x.replace(/<[^>]*>|\\textcolor\{[^}]*\}|\\mathrm\{[A-Z]+\}|[^\d.]/g, ''), fr = c => { const q = /frac\{(\d+)\}\{(\d+)\}/.exec(c.value); return q ? q[1] / q[2] : +c.value.replace(/\$/g, ''); };
test('表：画面に出た2つの長さの比が、ボタンの結果と一致し、どの行も同じ値（全目盛り）', () => { let n = 0;
  const look = (o, k, rows) => { const s = MA.fix(t, { ...MA.initState(t), ...o }), T = t.table(s, () => true), at = JSON.stringify(o); assert.equal(T.rows.length, rows, at); for (const [x, y, z] of T.rows) { n++; assert.ok(Math.abs(val(x) - k * val(y)) <= .0051 * (1 + k), `${at} ${x} ${y}`); near(fr(z), k, 1e-9, at); } };
  for (const st of [0, 1, 2, 3, 4, 5]) { for (const k of ks) for (let p = 0; p <= 100; p += 4) look({ mode: 'ratio', st, k, p }, k, st < 1 ? 1 : k === 1 ? 2 : 3); if (st < 5) for (let j = 2; j <= 10; j++) for (let ax = -9; ax <= 9; ax++) for (let q = 0; q <= 360; q += 30) look({ mode: 'div', st, j, ax, q }, j / 12, st < 3 ? 1 : 2); }
  assert.ok(n > 9000); });
test('N は AO を m:n に内分し、NM と OQ は平行（全目盛り）', () => { for (let j = 2; j <= 10; j++) for (let ax = -9; ax <= 9; ax++) for (let q = 0; q < 360; q += 15) { const o = m.div(j, ax, q); near(d(o.A, o.O) * (12 - j), d(o.O, [0, 0]) * j, 1e-9, 'N'); near(d(o.A, o.O) + d(o.O, [0, 0]), d(o.A, [0, 0]), 1e-9, '線分上'); near((o.M[0] - o.O[0]) * o.Q[1] - (o.M[1] - o.O[1]) * o.Q[0], 0, 1e-9, '平行'); } });
test('答え（軌跡の式・場合分け）は最後の段階だけに出る。段階の数は 6 と 5 で、どの設定でも同じ', () => { const p = t.params.find(x => x.type === 'step'); for (const [mode, last] of [['ratio', 5], ['div', 4]]) for (let st = 0; st <= last; st += .5) { const s = MA.fix(t, { ...MA.initState(t), mode, st }), z = st > last - 1; assert.equal(s.st, st); assert.equal(t.readout(s).length, z ? 1 : 0, `${mode} ${st}`); assert.equal(t.cases(s).groups.length, z ? 1 : 0); }
  for (const k of ks) for (let w = 0; w <= 100; w += 5) assert.equal(p.steps({ mode: 'ratio', k, p: w }).length, 6); for (let j = 2; j <= 10; j++) for (const ax of [-9, 0, 9]) for (const q of [0, 90, 200]) assert.equal(p.steps({ mode: 'div', j, ax, q }).length, 5); });
/** 別の方法：3点の座標から、内積と外積で角を測る（度） */
const ang = (V, P, Q) => { const u = [P[0] - V[0], P[1] - V[1]], v = [Q[0] - V[0], Q[1] - V[1]]; return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI; };
test('段階の理由：PC は ∠APB を、PD は外角を2等分し、∠CPD=90°。延長の点 E は一直線上（全スライダー値・P の全位置）', () => { let n = 0; for (const k of ks) for (let w = 0; w <= 100; w++) { const o = m.ratio(k), P = m.P(o, w), c = m.corner(o, P), C = [o.c, 0], at = `k=${k} w=${w}`; if (c.flat) { assert.ok(Math.abs(P[1]) < .35, at); continue; } n++;
  near(ang(P, A, C), ang(P, B, C), 1e-6, `内角 ${at}`); assert.ok(Math.abs(ang(P, A, C) + ang(P, C, B) - ang(P, A, B)) < 1e-6, at);
  if (o.line) { near(ang(C, P, B), 90, 1e-9, at); near(d(A, C), d(B, C), 1e-12, at); continue; }
  const D = [o.d, 0]; near(ang(P, c.far, c.E), 180, 1e-5, `延長 ${at}`); near(ang(P, c.near, D), ang(P, D, c.E), 1e-6, `外角 ${at}`); near(ang(P, c.near, D) + ang(P, D, c.E), ang(P, c.near, c.E), 1e-5, at); near(ang(P, C, D), 90, 1e-6, `直角 ${at}`); near(ang(P, A, C) + ang(P, c.near, D), 90, 1e-6, `●＋○ ${at}`); } assert.ok(n > 4000); });
test('段階の理由：△ANM と △AOQ は、2組の辺の比と間の角が等しい（全目盛り）', () => { for (let j = 2; j <= 10; j++) for (let ax = -9; ax <= 9; ax++) for (let q = 0; q < 360; q += 15) { const o = m.div(j, ax, q), O = [0, 0]; near(d(o.A, o.O) * d(o.A, o.Q), d(o.A, o.M) * d(o.A, O), 1e-9, '辺の比'); if (d(o.A, o.Q) > .01) near(ang(o.A, o.O, o.M), ang(o.A, O, o.Q), 1e-5, '間の角'); near(d(o.O, o.M), 5 * j / 12, 1e-9, 'NM'); } });
