import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, MA, t } = load('mB-recurrence');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${msg}: ${a} ≠ ${b}`);
/** 別の方法：p=P/10, q=Q/2, a1=A/2 として、漸化式を整数だけで1項ずつ進める（誤差なし）。a_n = X/(2·10^(n-1)) */
const exact = (P, Q, A, N) => { let X = BigInt(A), T = 1n; const r = [A / 2]; for (let i = 1; i < N; i++) { T *= 10n; X = BigInt(P) * X + BigInt(Q) * T; r.push(Number(X) / Number(2n * T)); } return r; };
/** 漸化式をそのまま使う（練習問題用） */
const rec = (f, a1, N) => { const r = [a1]; while (r.length < N) r.push(f(r[r.length - 1])); return r; };
const each = f => { for (let P = -15; P <= 20; P++) for (let Q = -12; Q <= 12; Q++) for (let A = -12; A <= 20; A++) f(P, Q, A); };
test('一般項と図の点が、整数で1項ずつ進めた値と一致（p,q,a1 の全目盛り、n=1〜12）', () => {
  each((P, Q, A) => { const e = exact(P, Q, A, 12), g = m.terms(P / 10, Q / 2, A / 2, 12); e.forEach((v, i) => { const at = `p=${P / 10} q=${Q / 2} a1=${A / 2} n=${i + 1}`; near(m.term(P / 10, Q / 2, A / 2, i + 1), v, at, 1e-8); near(g[i], v, at, 1e-8); }); });
});
test('α は2直線の交点（二分法で探した位置と一致）、p=1 では交点がない', () => {
  for (let P = -15; P <= 20; P++) for (let Q = -12; Q <= 12; Q++) { const p = P / 10, q = Q / 2, h = x => p * x + q - x, al = m.alpha(p, q); if (P === 10) { assert.equal(al, null); near(h(-50), h(80), '平行'); continue; }
    let a = -100, b = 100; assert.ok(h(a) * h(b) < 0); for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (h(a) * h(c) <= 0) b = c; else a = c; } near(al, (a + b) / 2, `p=${p} q=${q}`); }
});
test('折れ線の頂点は y=px+q と y=x に交互に乗り、線は縦と横だけ', () => { for (const [p, q, a] of [[.5, 2, -4], [-.7, 3, 6], [1, -2, 5], [0, 3, -1], [2, -1, 1.5], [-1, 4, 1]]) { const w = m.web(p, q, a, 8); assert.deepEqual([...w[0]], [a, 0]); assert.equal(w.length, 15); for (let i = 1; i < w.length; i++) { const [x, y] = w[i]; near(y, i % 2 ? p * x + q : x, `${p} ${i}`); assert.equal(i % 2 ? x : y, w[i - 1][i % 2 ? 0 : 1]); } } });
test('場合分けが、実際の項の並びの特徴と合う（全目盛り）', () => {
  each((P, Q, A) => { const a = exact(P, Q, A, 10), d = a.slice(1).map((v, i) => v - a[i]), at = `p=${P / 10} q=${Q / 2} a1=${A / 2}`, k = m.kind(P / 10);
    if (m.still(P / 10, Q / 2, A / 2)) { a.forEach(v => near(v, a[0], at)); return; } assert.ok(Math.abs(d[0]) > 1e-12, at);
    // となりの項との差だけで判定する：向きが同じか交互か、幅が広がるか縮むか
    const turn = d[1] * d[0], wide = Math.abs(d[1]) - Math.abs(d[0]), z = Math.abs(d[1]) < 1e-12, eq = Math.abs(wide) < 1e-9;
    assert.equal(k, z ? 3 : turn > 0 ? (eq ? 1 : wide > 0 ? 0 : 2) : eq ? 5 : wide > 0 ? 6 : 4, at); });
});
/** 画面で動かせる「一般項」の全目盛り（p は 0.5 刻み） */
const gens = f => { for (let P = -15; P <= 20; P += 5) for (let Q = -4; Q <= 8; Q++) for (let A = -8; A <= 16; A++) f(P, Q, A, { ask: 'gen', c: P / 10, q: Q / 2, a: A / 2 }); };
const val = x => { const f = x.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/); return f ? (f[1] ? -1 : 1) * f[2] / f[3] : Number(x); }, un = x => x.replace(/\$/g, '');
test('画面に出す一般項の式：係数を読み取って代入した値が漸化式の値と一致', () => {
  const N = '-?(?:\\\\frac\\{\\d+\\}\\{\\d+\\}|\\d+)'; let seen = 0;
  gens((P, Q, A, s) => { if (P === 10 || P === 0 || m.still(P / 10, Q / 2, A / 2)) return; const g = t.table(s, () => true).note.replace('一般項：', ''), at = `${JSON.stringify(s)}: ${g}`;
    const r = g.match(new RegExp(`^\\$a_n=(${N}(?=[+-]))?\\+?(-?)(?:(${N.slice(2)})\\\\cdot )?(?:\\\\left\\((${N})\\\\right\\)|(\\d+))\\^\\{n-1\\}\\$$`)); assert.ok(r, at); seen++;
    const al = r[1] ? val(r[1]) : 0, c = (r[2] ? -1 : 1) * (r[3] ? val(r[3]) : 1), b = val(r[4] ?? r[5]); exact(P, Q, A, 6).forEach((v, i) => near(al + c * b ** i, v, at, 1e-9)); });
  assert.ok(seen > 1700);
});
test('表の項・αとの差・計算ボタンの値が、整数で1項ずつ進めた値と一致し、比はいつも p（p=1 では差がいつも q）', () => {
  gens((P, Q, A, s) => { const e = exact(P, Q, A, 4), d = t.table(s, () => true), at = JSON.stringify(s); assert.equal(d.rows.length, 4); d.rows.forEach((r, i) => near(val(un(r[0]).split('=')[1]), e[i], at));
    if (P === 10) { d.rows.slice(1).forEach((r, i) => { near(val(un(r[1].value)), e[i + 1] - e[i], at); near(val(un(r[1].value)), Q / 2, at); }); return; }
    const al = 5 * Q / (10 - P); near(val(un(d.title).match(/\\alpha=([^=]*)$/)[1]), al, at); near(P / 10 * al + Q / 2, al, at);
    d.rows.forEach((r, i) => { near(val(un(r[1])), e[i] - al, at); if (!i) return; const g0 = e[i - 1] - al; if (Math.abs(g0) < 1e-9) assert.equal(r[2], '―', at); else { near(val(un(r[2].value)), (e[i] - al) / g0, at); near(val(un(r[2].value)), P / 10, at); } }); });
});
test('ボタンを全部押すまで、一般項は出ない', () => gens((P, Q, A, s) => { if (m.still(P / 10, Q / 2, A / 2)) return; const all = t.table(s, () => true).rows.flat().filter(x => x.calc).map(x => x.calc); assert.ok(all.length >= 1); for (const k of all) assert.equal(t.table(s, x => x !== k).note, ''); }));
test('問いを切り替えても p の場合が変わらない', () => { for (let P = -15; P <= 20; P++) { const h = m.half(P / 10); assert.equal(m.kind(h), m.kind(P / 10)); assert.ok(Number.isInteger(h * 2) && h >= -1.5 && h <= 2); } });
test('画面に出す一般項の式：p=1, p=0, 動かない場合', () => {
  const G = o => t.table({ ask: 'gen', ...o }, () => true).note.replace('一般項：', '');
  assert.equal(G({ c: 1, q: -3, a: 7 }), '$a_n=7-3(n-1)$'); assert.equal(G({ c: 1, q: 1, a: 0 }), '$a_n=(n-1)$'); assert.equal(G({ c: 1, q: 2, a: -4 }), '$a_n=-4+2(n-1)$'); assert.match(G({ c: 0, q: 3, a: 5 }), /a_1=5.*n\\geqq 2.*a_n=3/); assert.match(G({ c: 1, q: 0, a: 5 }), /a_n=5/); assert.match(G({ c: .5, q: 2, a: 4 }), /a_n=4/);
});
const same = (r, f, msg) => r.forEach((v, i) => near(f(i + 1), v, `${msg} n=${i + 1}`));
test('練習1 a_n=3^n+2', () => same(rec(x => 3 * x - 4, 5, 12), n => 3 ** n + 2, '練習1'));
test('練習2 等差数列と、くり返す数列', () => { same(rec(x => x - 3, 7, 12), n => -3 * n + 10, '(1)'); same(rec(x => -x + 4, 7, 12), n => 2 + 5 * (-1) ** (n - 1), '(2)'); });
test('練習3 一般項と、5.9 を超える最小の n', () => { const r = rec(x => x / 3 + 4, 1, 40); same(r, n => 6 - 5 * (1 / 3) ** (n - 1), '練習3'); assert.equal(r.findIndex(v => v > 5.9) + 1, 5); near(r[39], 6, '近づく値'); });
test('練習4 p,q の組は1つで、一般項が合う', () => { const hit = []; for (let p = -10; p <= 10; p += .5) for (let q = -20; q <= 20; q += .5) { const r = rec(x => p * x + q, 2, 3); if (r[1] === 5 && r[2] === 11) hit.push([p, q]); } assert.deepEqual(hit, [[2, 1]]); same(rec(x => 2 * x + 1, 2, 12), n => 3 * 2 ** (n - 1) - 1, '練習4'); });
test('練習5 水の量を1日ずつ計算', () => { const r = [100]; for (let i = 0; i < 60; i++) { const rest = r[i] - r[i] * 20 / 100; r.push(rest + 30); } same(r, n => 150 - 50 * .8 ** (n - 1), '練習5'); assert.equal(r.findIndex(v => v > 140) + 1, 9); assert.ok(r.every(v => v < 150)); near(.8 ** 7, .21, '0.8^7', 5e-4); near(.8 ** 8, .168, '0.8^8', 5e-4); });
/** 左の図の線分だけを記録する */
const segs = s => { const o = [], h = new Proxy({ kx: 30, ky: 30, fs: 18, u: 1, x0: -5, x1: 9, y0: -5, y1: 9 }, { get: (x, k, me) => k in x ? x[k] : k === 'seg' ? (...a) => { o.push(a); return me; } : k === 'svg' ? undefined : () => me }); t.plots[0].draw(h, MA.fix(t, { ...MA.initState(t), ...s })); return o; };
test('段階：図の横 a_n−α と縦 a_{n+1}−α が、1項ずつ進めた値と合い、縦は横の p 倍（全設定）。赤は動く途中も長さが同じ', () => gens((P, Q, A, s) => { if (P === 10 || m.still(P / 10, Q / 2, A / 2)) return; const e = exact(P, Q, A, 3), al = 5 * Q / (10 - P), at = JSON.stringify(s), D = (st, c) => segs({ ...s, st }).filter(q => q[2].color === c && q[2].w === 6).map(([u, v]) => [v[0] - u[0], v[1] - u[1]]);
  for (const [st, i, c, d] of [[4, 0, '#a16207', '#d9480f'], [6, 1, '#d9480f', '#7c3aed']]) { const [hz] = D(st, c), vt = D(st, d)[0]; near(hz[0], e[i] - al, at); near(hz[1], 0, at); const y = e[i + 1] - al; if (Math.abs(y) < 1e-9) assert.equal(vt, undefined, at); else { near(vt[1], y, at); near(vt[1], P / 10 * hz[0], at); } }
  if (P) for (const st of [4.3, 4.45, 4.55, 4.8]) { const r = D(st, '#d9480f').at(-1); near(Math.hypot(...r), Math.abs(e[1] - al), `${at} ${st}`); } }));
test('段階の数と結論：p=1 は等差、a_1=α は動かない、それ以外は等比', () => { const f = t.params.find(p => p.type === 'step').steps; gens((P, Q, A, s) => { const L = f(s), z = L.at(-1), still = m.still(P / 10, Q / 2, A / 2); assert.equal(L.length, P === 10 ? (Q ? 4 : 3) : still ? 4 : 7); assert.match(z, P === 10 ? (Q ? /公差/ : /同じ値/) : still ? /a_n=\\alpha/ : P ? /p\^\{n-1\}/ : /\\alpha=q/); }); });
