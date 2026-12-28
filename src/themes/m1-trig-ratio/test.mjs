import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-trig-ratio');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const all = [...MA.range(0, 180, 5)], rs = [...MA.range(1, 2.4, .1)];
/** 別の方法：三角関数を使わず、半円の弧の中点を求める操作（座標の足し算と平方根）だけで角 d° の点を求める */
const byBisect = d => { let lo = 0, hi = 180, A = [1, 0], B = [-1, 0]; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; let M = i ? [A[0] + B[0], A[1] + B[1]] : [0, 1]; const l = Math.sqrt(M[0] ** 2 + M[1] ** 2); M = [M[0] / l, M[1] / l]; if (mid <= d) { lo = mid; A = M; } else { hi = mid; B = M; } } return A; };
test('点Pの座標と三角比が、弧の二等分で求めた点と一致（全目盛り・全半径）', () => {
  for (const d of all) { const [x, y] = byBisect(d), q = m.ratio(d); near(q.cos.v, x, 1e-9, `cos${d}`); near(q.sin.v, y, 1e-9, `sin${d}`);
    if (d === 90) assert.equal(q.tan.v, null); else near(q.tan.v, y / x, 1e-6, `tan${d}`);
    for (const r of rs) { const P = m.point(d, r); near(P[0] ** 2 + P[1] ** 2, r * r, 1e-9, 'Pは半円上'); assert.ok(P[1] >= 0); near(P[1] / r, y, 1e-9, '比はrによらない'); near(P[0] / r, x, 1e-9, '比はrによらない'); } }
});
test('√で書いた値が数値と一致', () => { let n = 0; for (const d of all) { const q = m.ratio(d), chk = (c, den) => { if (c.sq !== undefined) { n++; near(c.sg * Math.sqrt(c.sq / den), c.v, 1e-12, d); } }; chk(q.sin, 4); chk(q.cos, 4); chk(q.tan, 3); } assert.equal(n, 9 + 9 + 8); });
test('180°−θ：sin は同じ、cos・tan は符号が逆', () => { for (const d of all) { const [x, y] = byBisect(d), q = m.ratio(180 - d); near(q.sin.v, y, 1e-9, d); near(q.cos.v, -x, 1e-9, d); if (d !== 90) near(q.tan.v, -y / x, 1e-6, d); } });
/** 別の方法：1°刻みの全部の角を調べて、方程式に合う角を数える */
const scan = f => [...MA.range(0, 180, 1)].filter(d => Math.abs(f(...byBisect(d))) < 1e-9);
test('sinθ=k, cosθ=k の解が総当たりと一致', () => { for (let n = -4; n <= 4; n++) { const k = m.kOf(n); assert.deepEqual([...m.solveCos(n)], scan(x => x - k), `cos ${n}`); assert.deepEqual([...m.solveSin(n)], scan((x, y) => y - k), `sin ${n}`); } });
test('鋭角・直角・鈍角の分類は cos の符号と一致', () => { for (const d of all) { const x = byBisect(d)[0], k = m.kind(d); assert.equal(k < 2 ? 1 : k === 2 ? 0 : -1, Math.abs(x) < 1e-9 ? 0 : Math.sign(x)); } });
/** 表示の TeX を数に直す */
const ev = x => { const q = x.replace(/<[^>]+>|\$|約|\s/g, '').replace(/\\sqrt\{(\d)\}/g, 'Math.sqrt($1)').replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); return Function('return ' + q)(); };
test('表の座標・計算ボタンの結果が、弧の二等分で求めた点の比と一致（全目盛り・全半径）', () => {
  for (const d of all) { const [x, y] = byBisect(d), [u, v] = byBisect(180 - d), chk = (c, want, k) => { if (want === null) assert.equal(c.value, 'なし', k); else near(ev(c.value), want, c.value.includes('約') ? 5.1e-5 : 1e-9, `${k} ${d}`); };
    for (const r of rs) { const T = t.table({ ...MA.initState(t), mode: 'def', th: d, r, st: 2 }, () => false), [X, Y, R] = T.title.replace(/\$/g, '').split(',\\quad').map(e => ev(e.split(/=|\\fallingdotseq/)[1])); near(X, r * x, 5.1e-5, 'x'); near(Y, r * y, 5.1e-5, 'y'); assert.equal(R, r); [y, x, d === 90 ? null : y / x].forEach((w, i) => chk(T.rows[i][1], w, 'def')); }
    const T = t.table({ ...MA.initState(t), mode: 'sym', th: d, st: 3 }, () => true); [v, u, d === 90 ? null : v / u].forEach((w, i) => chk(T.rows[i][2], w, 'sym')); [y, x, d === 90 ? null : y / x].forEach((w, i) => { const e = T.rows[i][1].split(/=|\\fallingdotseq/)[1]; if (w === null) assert.equal(T.rows[i][1], 'なし'); else near(ev(e), w, 5.1e-5, 'もとの値'); }); }
});
test('図の文字は、全目盛り・全段階で決まった側にあり、つまみ・ほかの文字と重ならない', () => {
  const S = all.flatMap(th => [...[0, 1, 2, 3, 4].flatMap(st => [1, 1.5, 2.4].map(r => ({ mode: 'def', th, r, st }))), ...[0, 1, 2, 3, 4].map(st => ({ mode: 'sym', th, st }))]).concat([0, 1, 2, 3, 4].flatMap(st => [...MA.range(0, 4, 1).map(ks => ({ mode: 'sin', ks, st })), ...MA.range(-4, 4, 1).map(kc => ({ mode: 'cos', kc, st }))]));
  for (const o of S) for (const [w, h, fs] of [[366, 242, 15], [890, 548, 23.3]]) {
    const eq = o.mode === 'sin' || o.mode === 'cos', s = MA.fix(t, { ...MA.initState(t), ...o }), at = JSON.stringify([o, w]), g = MA.render(t, 0, s, w, h, fs); g.svg(); const L = g.labs.map(l => ({ ...l, c: [l.x + l.w / 2, l.y + l.h / 2] })), get = k => L.filter(l => l.t === k), O = [g.X(0), g.Y(0)];
    assert.equal(get('O').length, 1, at); if (o.mode === 'sin' && o.st > 1) assert.equal(get('y=k').length, 1, at); if (o.mode === 'cos' && o.st > 1) assert.equal(get('x=k').length, 1, at);
    L.forEach((a, i) => L.slice(i + 1).forEach(b => assert.ok(Math.abs(a.c[0] - b.c[0]) > (a.w + b.w) / 2 - 3 || Math.abs(a.c[1] - b.c[1]) > (a.h + b.h) / 2 * .72, `「${a.t}」と「${b.t}」が重なる ${at}`)));
    for (const p of t.plots[0].handles(s)) { const P = [g.X(p.x), g.Y(p.y)]; for (const l of L) if (!eq || !/^−?1$/.test(l.t)) { const dx = Math.max(0, Math.abs(P[0] - l.c[0]) - l.w / 2), dy = Math.max(0, Math.abs(P[1] - l.c[1]) - l.h * .36); assert.ok(Math.hypot(dx, dy) > 17, `つまみと重なる「${l.t}」 ${at}`); } }
    if (eq) { if (o.st === 3 || o.st === 4) { const sol = o.mode === 'sin' ? scan((x, y) => y - m.kOf(o.ks)) : scan(x => x - m.kOf(o.kc)), txt = L.map(l => l.t).filter(x => /^\d+°$/.test(x)).map(x => +x.slice(0, -1)); if (o.st === 4) for (const d of sol) if (d) assert.ok(txt.includes(d) || d === 180 && o.mode === 'cos', `解 ${d}° が図にない ${at}`); } continue; }
    const p = t.plots[0].handles(s)[0], P = [g.X(p.x), g.Y(p.y)], xy = o.mode === 'sym' ? o.st === 0 || o.st > 1 : o.st > 1; assert.equal(get('P').length + get('P=P′').length, 1, `P がない ${at}`); if (o.mode === 'def') assert.equal(get('θ').length, o.th ? 1 : 0, `θ ${at}`); else assert.ok(!o.th || get('θ').length >= 1, `θ ${at}`);
    const ghost = o.mode === 'def' && o.st === 3 && o.th < 90 || o.mode === 'sym', y = ghost ? get('y').filter(l => l.t === 'y' && l.c[1] < O[1] && l.c[1] > 30 && (l.c[0] > O[0]) === (o.th <= 90)) : get('y'); if (xy && o.th !== 90 && O[1] - P[1] > fs * 1.6) { assert.equal(y.length, 1, `y がない ${at}`); assert.ok(o.th <= 90 ? y[0].c[0] > P[0] : y[0].c[0] < P[0], `y が三角形の外側にない ${at}`); }
    for (const l of get('x')) assert.ok(l.c[1] > O[1], `x が軸の下にない ${at}`);
    for (const l of get('r').filter(l => (l.c[0] > O[0]) === (P[0] > O[0]) || o.th === 90)) { const n = o.th <= 90 ? 1 : -1; assert.ok(n * ((P[0] - O[0]) * (O[1] - l.c[1]) - (O[1] - P[1]) * (l.c[0] - O[0])) > 0, `r が OP の上側にない ${at}`); }
  }
});
test('方程式の段階：P は 0° から 180° まで通り、解を通った順に印がつき、段階3で最初の解に止まる', () => { for (let n = -4; n <= 4; n++) for (const [f, sol] of [[x => x - m.kOf(n), m.solveCos(n)], [(x, y) => y - m.kOf(n), m.solveSin(n)]]) { if (!sol.length) continue; let old = 0; for (const st of MA.range(1.25, 2, .01)) { const w = m.walk(st, sol[0]); assert.ok(w >= old - 1e-9); old = w; for (const d of sol) assert.equal(m.passed(st, d), w >= d - 1e-9, `${st} ${d}`); } near(m.walk(1.25, 0), 0, 1e-9, '始め'); near(m.walk(2, 0), 180, 1e-9, '終わり'); for (const d of sol) assert.ok(!m.passed(1.2, d)); near(f(...byBisect(m.walk(3, sol[0]))), 0, 1e-9, '解'); near(m.walk(4, sol[0]), sol[0], 1e-9, '止まる'); } });
test('段階の説明の角・符号・辺の比が、総当たりと一致', () => { const S = o => MA.stepsOf(t.params.find(p => p.type === 'step'), { ...MA.initState(t), ...o });
  for (const th of all) for (const mode of ['def', 'sym']) assert.equal(S({ mode, th }).length, 5); for (const th of all) { const x = byBisect(th)[0], q = S({ mode: 'def', th })[3]; if (th % 90) assert.match(q, x < 0 ? /左にある/ : /鈍角でも/); }
  const nums = q => [...q.matchAll(/(\d+)\^/g)].map(x => +x[1]), rat = (q, hyp, leg) => { const r = q.match(/辺の比が \$([^$]+)\$/); if (!r) return; const v = r[1].split(':').map(z => z === '\\sqrt3' ? Math.sqrt(3) : z === '\\sqrt2' ? Math.SQRT2 : +z), o = Math.sqrt(hyp ** 2 - leg ** 2), a = [hyp, leg, o].sort((x, y) => x - y), b = v.sort((x, y) => x - y); a.forEach((z, i) => near(z / a[0], b[i] / b[0], 1e-9, q)); };
  for (let n = 0; n <= 4; n++) { const L = S({ mode: 'sin', ks: n }), sol = scan((x, y) => y - m.kOf(n)); assert.equal(L.length, 5); assert.equal(nums(L[3]).at(-1), sol[0]); if (sol[1]) assert.equal(nums(L[4]).at(-1), sol[1]); else assert.match(L[4], /解は1つ/); rat(L[3], 1, m.kOf(n)); }
  for (let n = -4; n <= 4; n++) { const L = S({ mode: 'cos', kc: n }), sol = scan(x => x - m.kOf(n)); assert.equal(nums(L[4]).at(-1), sol[0]); rat(L[3], 1, Math.abs(m.kOf(n))); } });
test('練習1 P(-3,4)', () => { const r = Math.sqrt((-3) ** 2 + 4 ** 2), d = Math.acos(-3 / r); assert.equal(r, 5); near(Math.sin(d), 4 / 5, 1e-12, 'sin'); near(Math.cos(d), -3 / 5, 1e-12, 'cos'); near(Math.tan(d), -4 / 3, 1e-12, 'tan'); });
test('練習2 160°の三角比', () => { const [x, y] = byBisect(160), [u, v] = byBisect(20); near(v, .3420, 5e-5, 'sin20'); near(u, .9397, 5e-5, 'cos20'); near(y, .3420, 5e-5, 'sin'); near(x, -.9397, 5e-5, 'cos'); near(y / x, -.364, 5e-4, 'tan'); near(.3420 / .9397, .364, 5e-4, '割り算'); });
test('練習3 方程式', () => { assert.deepEqual(scan((x, y) => 2 * y - Math.sqrt(3)), [60, 120]); assert.deepEqual(scan(x => Math.SQRT2 * x + 1), [135]); assert.deepEqual([...MA.range(0, 180, 1)].filter(d => d !== 90 && Math.abs(Math.sqrt(3) * Math.tan(d * Math.PI / 180) + 1) < 1e-9), [150]); });
test('練習4 鈍角で sin=5/13', () => { let lo = 90, hi = 180; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; Math.sin(c * Math.PI / 180) > 5 / 13 ? lo = c : hi = c; } const t = lo * Math.PI / 180; near(Math.cos(t), -12 / 13, 1e-9, 'cos'); near(Math.tan(t), -5 / 12, 1e-9, 'tan'); });
test('練習5 β=4α となる2つの解', () => { const h = []; for (const a of MA.range(0, 89, 1)) for (const b of MA.range(a + 1, 180, 1)) if (b === 4 * a && Math.abs(byBisect(a)[1] - byBisect(b)[1]) < 1e-9) h.push([a, b]); assert.deepEqual(h, [[36, 144]]); near(byBisect(36)[0] + byBisect(144)[0], 0, 1e-9, '和'); });
