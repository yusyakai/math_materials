import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-trig-graph'), PI = Math.PI;
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const N = MA.range(-6, 30);
/** 別の方法：円周を細かい折れ線でたどり、弧の長さが |θ| になった点の座標を求める（Math.sin を使わない） */
const walk = (th, K = 40000) => { const h = th / K; let x = 1, y = 0; for (let i = 0; i < K; i++) { const mx = x - y * h / 2, my = y + x * h / 2; x -= my * h; y += mx * h; const r = Math.hypot(x, y); x /= r; y /= r; } return [x, y]; };
/** TeX の式を数に直す */
const ev = s => Function('return ' + s.replace(/\\left|\\right/g, '').replace(/\\sqrt\{(\d)\}/g, 'Math.sqrt($1)').replace(/\\frac\{((?:[^{}])*)\}\{((?:[^{}])*)\}/g, '(($1)/($2))').replace(/(\d)\\pi/g, '$1*Math.PI').replace(/\\pi/g, 'Math.PI'))();
test('sin・cos は、円周を弧の長さθだけ進んだ点の座標と一致（全目盛り）', () => { for (const n of N) { const [x, y] = walk(n * PI / 12); near(m.cos(n).v, x, 1e-7, `cos n=${n}`); near(m.sin(n).v, y, 1e-7, `sin n=${n}`); } });
test('tan は直線OPと x=1 の交点の高さと一致し、x座標が0のときだけ値なし', () => { for (const n of N) { const [x, y] = walk(n * PI / 12), T = m.tan(n); if (Math.abs(x) < 1e-6) assert.equal(T, null, `n=${n}`); else near(T.v, y / x, 1e-5, `tan n=${n}`); } assert.deepEqual([...N.filter(n => m.tan(n) === null)], [-6, 6, 18, 30]); });
test('√を使った表示の式が値と一致（全目盛り）', () => { for (const n of N) for (const f of ['sin', 'cos', 'tan']) { const v = m.value(f, n); if (v) { near(ev(v.tex), v.v, 1e-12, `${f} ${n} ${v.tex}`); near(ev(v.tex), Math[f](n * PI / 12), 1e-9, `${f} ${n}`); } } });
test('操作欄の角・結果の欄の値の表示が数として正しい', () => { for (const n of N) { near(ev(t.params.find(p => p.key === 'n').show(n)), n * PI / 12, 1e-12, `角 ${n}`); for (const fn of ['sin', 'cos', 'tan']) { const v = t.readout({ ...MA.initState(t), n, fn, st: 2 })[0][1]; if (fn === 'tan' && m.tan(n) === null) assert.match(v, /^なし/); else near(ev(v.match(/\$([^$]+)\$/)[1]), Math[fn](n * PI / 12), 1e-9, `${fn} ${n}`); } } });
const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan }, G = MA.range(-3, 9, .0371);
/** 別の方法：候補を小さい順に試し、f(x+T)=f(x) が全点で成り立つ最小の T（π/36 刻み） */
const period = f => { for (let i = 1; i <= 180; i++) { const T = i * PI / 36; if (G.every(x => { const a = f(x), b = f(x + T); return Math.abs(a) > 50 || Math.abs(a - b) < 1e-6 * (1 + a * a); })) return T; } };
test('変形：周期・振幅・平行移動・式の表示が、値の総当たりと一致（全目盛り）', () => {
  for (const fn of ['sin', 'cos', 'tan']) for (const b of [.5, 1, 2, 3]) for (const a of MA.range(.5, 3, .5)) for (const c of MA.range(-6, 6)) {
    const w = m.wave(fn, a, b, c), at = `${fn} ${a} ${b} ${c}`, f = x => a * F[fn](b * x - c * PI / 12), g = x => a * F[fn](b * x);
    for (const x of [-1.3, .2, .77, 2.9]) { near(w.f(x), f(x), 1e-9, at); near(f(x), g(x - w.shift * PI / 12), 1e-7 * (1 + f(x) ** 2), `平行移動 ${at}`); }
    if (a === 2 && c % 2 === 0) near(period(f), w.period * PI / 12, 1e-9, `周期 ${at}`);
    if (fn !== 'tan') { let M = -9; for (let i = 0; i <= 2000; i++) M = Math.max(M, f(4 * PI * i / 2000)); near(M, w.amp, 1e-4, `振幅 ${at}`); } else assert.equal(w.amp, null);
    // 表示した式（両辺）に数を入れて比べる
    const q = { ...MA.initState(t), view: 'wave', fn, a, b, c, st: 3 }, T = t.table(q, () => true); near(ev(T.rows[0][1].value.replace(/\$/g, '')), w.period * PI / 12, 1e-12, `表の周期 ${at}`); near(ev(T.rows[1][1].value.replace(/\$/g, '')), c * PI / 12 / b, 1e-12, `表の移動 ${at}`); assert.equal(!!T.note, c !== 0 && b !== 1);
    [T.title.replace(/<[^>]+>/g, ''), T.note].filter(Boolean).map(e => e.replace(/\$|y=/g, '')).forEach(e => { const js = e.replace(/\\left|\\right/g, '').replace(/\\frac\{1\}\{2\}/g, '.5 ').replace(/\\frac\{(\d*)\\pi\}\{(\d+)\}/g, (_, k, q) => `${k || 1}*PI/${q}`).replace(/\\pi/g, 'PI').replace(new RegExp(`^([\\d.]*)\\s*\\\\${fn}\\s*(.*)$`), (_, k, r) => `${k || 1}*F(${r})`).replace(/([\d.])\s*(\\theta|\()/g, '$1*$2').replace(/\\theta/g, 'x');
      for (const x of [.3, 1.9]) near(Function('F', 'PI', 'x', 'return ' + js)(F[fn], PI, x), f(x), 1e-7 * (1 + f(x) ** 2), `式 ${at} ${js}`); });
  }
});
test('点Pのドラッグ：全目盛りの向きで同じ角に戻り、1周の境目でも連続', () => { for (const n of N) { assert.equal(m.unwrap(Math.atan2(Math.sin(n * PI / 12), Math.cos(n * PI / 12)), n, -6, 30), n); if (n < 30) assert.equal(m.unwrap(Math.atan2(Math.sin((n + 1) * PI / 12), Math.cos((n + 1) * PI / 12)), n, -6, 30), n + 1); } });
test('図の文字：P と θ はいつも出ていて、つまみの輪・値の文字と重ならない（全目盛り・全段階）', () => {
  for (const fn of ['sin', 'cos', 'tan']) for (const st of [0, 1, 2, 3, 4, 5]) for (const n of N) for (const [w, h, fs] of [[366, fn === 'tan' ? 300 : 205, 15], [890, 548, 23.3]]) {
    const i = fn === 'tan' ? 1 : 0, s = MA.fix(t, { ...MA.initState(t), fn, n, st }), g = MA.render(t, i, s, w, h, fs), at = `${fn} n=${n} 段階${s.st} 幅${w}`; g.svg(); const c = l => [l.x + l.w / 2, l.y + l.h / 2], H = t.plots[i].handles(s, g)[0], P = [g.X(H.x), g.Y(H.y)], L = g.labs, p = L.filter(l => l.t === 'P'); assert.equal(p.length, 1, `P ${at}`);
    const O = [g.X(1.24), g.Y(0)], d = c(p[0]); assert.ok(Math.hypot(d[0] - O[0], d[1] - O[1]) > g.kx + 6, `P が円の外側にない ${at}`); assert.ok(Math.hypot(d[0] - P[0], d[1] - P[1]) > 24, `P がつまみと重なる ${at}`);
    if (n) assert.ok(L.some(l => l.t === 'θ' && Math.hypot(c(l)[0] - O[0], c(l)[1] - O[1]) < g.kx * .85), `θ ${at}`);
    const v = L.filter(l => l.t === fn + 'θ'); if (fn !== 'tan' && s.st >= (fn === 'sin' ? 2 : 3)) assert.equal(v.length, 1, at); for (const a of v) for (const b of L) if (b !== a) assert.ok(Math.abs(c(a)[0] - c(b)[0]) > (a.w + b.w) / 2 - 4 || Math.abs(c(a)[1] - c(b)[1]) > (a.h + b.h) / 2 * .6, `値の文字と「${b.t}」が重なる ${at}`);
  }
});
test('段階：cos は点を 90° 回した点の高さと同じ。1周は 0 から 2π まで抜けなく進み、もとの θ にもどる', () => { for (const n of N) { const [x, y] = walk(n * PI / 12), q = walk(n * PI / 12 + PI / 2); near(q[1], x, 1e-6, `Q の高さ ${n}`); near(q[0], -y, 1e-6, `Q の横 ${n}`); near(m.cos(n).v, m.sin(n + 6).v, 1e-12, n);
  let old = null; for (const z of MA.range(0, 1, .002)) { const w = m.sweep(z, n); if (old) { assert.ok(Math.abs(w.n - old.n) < 1.1, `飛ぶ ${n} ${z}`); assert.ok(w.max >= old.max - 1e-9); } if (w.max > 0 && w.max < 24) near(w.n, w.max, 1e-9, 'かいた所の先に P がある'); old = w; } assert.deepEqual({ ...m.sweep(0, n) }, { n, max: 0 }); assert.deepEqual({ ...m.sweep(1, n) }, { n, max: 24 }); } });
test('段階の説明：数は sin 5・cos 6・tan 6・変形 4。tan の値がないときだけ「ない」、c=0 のときだけ「平行移動はない」', () => { const S = o => MA.stepsOf(t.params.find(p => p.type === 'step'), { ...MA.initState(t), ...o }); for (const n of N) { assert.equal(S({ n }).length, 5); assert.equal(S({ n, fn: 'cos' }).length, 6); const L = S({ n, fn: 'tan' }); assert.equal(L.length, 6); assert.equal(/ない/.test(L[1] + L[2] + L[3]), Math.abs(walk(n * PI / 12)[0]) < 1e-6, `tan ${n}`); } for (const fn of ['sin', 'cos', 'tan']) for (const c of MA.range(-6, 6)) { const L = S({ view: 'wave', fn, c }); assert.equal(L.length, 4); assert.equal(/移動はない/.test(L[3]), c === 0); assert.equal(L[2].includes('dfrac{2\\pi}'), fn !== 'tan'); } });
test('練習1 三つの値', () => { const [x, y] = walk(7 * PI / 6); near(y, -1 / 2, 1e-7, '(1)'); near(walk(-PI / 4)[0], 1 / Math.sqrt(2), 1e-7, '(2)'); const p = walk(4 * PI / 3); near(p[1] / p[0], Math.sqrt(3), 1e-6, '(3)'); });
/** f=0 の解を、符号の変化と二分法で全部探す */
const roots = (f, a, b, n = 5000) => { const r = []; for (let i = 0; i < n; i++) { let l = a + (b - a) * i / n, h = a + (b - a) * (i + 1) / n; if (f(l) === 0) { r.push(l); continue; } if (f(l) * f(h) < 0) { for (let k = 0; k < 60; k++) { const c = (l + h) / 2; f(l) * f(c) <= 0 ? h = c : l = c; } r.push(l); } } return r; };
test('練習2 cosθ=-1/√2', () => { const r = roots(x => Math.cos(x) + 1 / Math.sqrt(2), 0, 2 * PI); assert.equal(r.length, 2); near(r[0], 3 * PI / 4, 1e-9, ''); near(r[1], 5 * PI / 4, 1e-9, ''); });
test('練習3 周期と値の範囲', () => { const f = x => 3 * Math.cos(x / 2); near(period(f), 4 * PI, 1e-9, ''); const v = MA.range(0, 13, .001).map(f); near(Math.max(...v), 3, 1e-5, ''); near(Math.min(...v), -3, 1e-5, ''); near(period(x => Math.tan(3 * x)), PI / 3, 1e-9, ''); });
test('練習4 平行移動の量と y=2 の解', () => { const f = x => 2 * Math.sin(3 * x - PI / 2); for (const x of G) near(f(x), 2 * Math.sin(3 * (x - PI / 6)), 1e-9, x); const pk = []; for (let i = 0; i <= 3600; i++) if (f(PI * i / 3600) > 2 - 1e-9) pk.push(i / 3600); assert.equal(pk.length, 2); near(pk[0], 1 / 3, 1e-9, ''); near(pk[1], 1, 1e-9, ''); });
test('練習5 条件に合う a, b, c はただ1組', () => { // 条件どおりか、曲線を細かく刻んで調べる
  const hit = []; for (let b = .5; b <= 8; b += .5) for (let c = 1; c < 24; c++) { const f = x => 4 * Math.sin(b * x - c * PI / 24), p = PI / 3, q = 5 * PI / 6; if (Math.abs(f(p) - 4) < 1e-9 && Math.abs(f(q) + 4) < 1e-9) { let ok = true; for (let i = 1; i < 200; i++) if (f(p + (q - p) * i / 200) <= f(p + (q - p) * (i + 1) / 200)) ok = false; if (ok) hit.push([b, c]); } }
  assert.deepEqual(hit, [[2, 4]]); });
