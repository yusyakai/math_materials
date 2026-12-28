import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m2-exp-log');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const A = MA.range(.2, 4, .1), P = MA.range(-2, 3, .25), KS = MA.range(.5, 5, .5), XS = MA.range(-1, 7, .25);
/** 別の方法：a^(j/4) を、平方根を2回とった数のかけ算だけで求める（** も log も使わない） */
const power = (a, p) => { const r = Math.sqrt(Math.sqrt(a)), n = Math.round(Math.abs(p) * 4); let v = 1; for (let i = 0; i < n; i++) v *= r; return p < 0 ? 1 / v : v; };
/** 別の方法：log_a x を ∫(1/t)dt の比（シンプソンの公式）で求める */
const area = (x, n = 2000) => { const h = (x - 1) / n; let s = 1 + 1 / x; for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) / (1 + i * h); return s * h / 3; };
const lg = (a, x) => area(x) / area(a), is1 = a => Math.abs(a - 1) < 1e-9;
test('a^p がかけ算の繰り返しと一致し、P と Q は y=x に関して対称（全目盛り）', () => { for (const a of A) for (const p of P) {
  const r = m.pair(a, p), v = power(a, p); near(r.v, v, 1e-9 * Math.max(1, v), `${a}^${p}`);
  // y=x への対称移動を、方向ベクトル (1,1)/√2 への正射影で計算し直す
  const d = (p + v) / Math.SQRT2, F = [d / Math.SQRT2, d / Math.SQRT2]; near(r.Q[0], 2 * F[0] - p, 1e-9 * Math.max(1, v), 'Qx'); near(r.Q[1], 2 * F[1] - v, 1e-9 * Math.max(1, v), 'Qy'); near(r.M[0], F[0], 1e-9 * Math.max(1, v), '中点');
} });
test('log_a x が面積の比と一致。底1・真数0以下では値なし（全目盛り）', () => { for (const a of A) for (const x of [...XS, ...KS]) { const y = m.log(a, x); if (is1(a) || x <= 0) assert.equal(y, null, `${a} ${x}`); else near(y, lg(a, x), 1e-6 * (1 + Math.abs(y)), `log_${a} ${x}`); } });
test('Q は対数のグラフの上にある', () => { for (const a of A.filter(a => !is1(a))) for (const p of P) near(m.log(a, m.pair(a, p).v), p, 1e-9, `${a} ${p}`); });
test('大小と不等式の解が、値を直接くらべた結果と一致（全目盛り・境界 x=k, a=1 を含む）', () => { for (const a of A) for (const k of KS) { const S = m.solve(a, k); if (is1(a)) { assert.equal(S, null); continue; } for (const x of XS) {
  const c = m.compare(a, x, k); if (x <= 0) { assert.equal(c, null); continue; }
  const d = lg(a, x) - lg(a, k), e = Math.abs(d) < 1e-6 ? 0 : Math.sign(d); assert.equal(c, e, `a=${a} x=${x} k=${k}`); assert.equal(x > S.lo && (S.hi === null || x < S.hi), e === 1, `解 a=${a} x=${x} k=${k}`);
} } });
test('境目：a=1 の両側で向きが反転する', () => { assert.deepEqual([.9, 1, 1.1].map(a => m.kind(a)), [0, 1, 2]); assert.equal(m.compare(.9, 5, 3), -1); assert.equal(m.compare(1.1, 5, 3), 1); assert.equal(m.compare(1, 5, 3), null); });
/** 画面の文字から数を取り出す */
const val = x => +x.replace(/\$|[a-z]|=|\\fallingdotseq /g, '');
test('不等式の表：ボタンの値・大小の結論・場合分けが、面積の比で求めた対数と一致（全目盛り）', () => { for (const a of A) for (const x of XS) { const s = MA.fix(t, { ...MA.initState(t), view: 'ineq', a, x, st: 3 }), T = t.table(s, () => true), at = `${a} ${x}`; assert.equal(t.cases(s).findIndex(c => c.on), is1(a) ? 1 : a < 1 ? 0 : 2);
  if (is1(a) || x <= 0) { assert.equal(T.rows.length, 1); assert.ok(T.rows[0].every(c => typeof c === 'string')); continue; } const [p, q] = [lg(a, x), lg(a, 2)]; near(val(T.rows[0][1].value), p, .0051, at); near(val(T.rows[1][1].value), q, .0051, at);
  if (x === 2) assert.match(T.note, /等しい/); else { assert.ok(T.note.includes(`${x > 2 ? '>' : '<'}2$ で`), at); assert.ok(T.note.includes((p > q) === (x > 2) ? '同じ' : '逆'), at); assert.ok(T.note.includes(`${p > q ? '>' : '<'}\\log`), at); } } });
test('対称の表：q は a の p 乗、ボタンで p に戻る。P と Q はいつも図の中（全目盛り）', () => { for (const a of A) for (const p of P) { const s = MA.fix(t, { ...MA.initState(t), a, p }), T = t.table(s, () => true), v = power(a, s.p), at = `${a} ${p}`; assert.ok(v <= 5.2 && s.p >= -2 && s.p <= 3, at); if (power(a, p) <= 5.2) assert.equal(s.p, p); else assert.ok(power(a, s.p + (a > 1 ? .25 : -.25)) > 5.2, at);
  near(val(T.rows[0][1].value), v, .0051, at); near(val(T.rows[1][0]), v, .0051, at); if (is1(a)) assert.equal(typeof T.rows[1][1], 'string'); else near(val(T.rows[1][1].value), lg(a, v), 1e-6 * (2 + Math.abs(p)), at); } });
const G = MA.range(-9, 12, .01);
test('練習1 大小', () => { const o = (b, n) => [['5', lg(b, 5)], ['7', lg(b, 7)], ['n', n]].sort((p, q) => p[1] - q[1]).map(v => v[0]).join(); assert.equal(o(3, 2), '5,7,n'); assert.equal(o(1 / 3, -2), 'n,7,5'); near(lg(3, 9), 2, 1e-6, ''); near(lg(1 / 3, 9), -2, 1e-6, ''); });
test('練習2 方程式の解は x=3 だけ', () => { const f = x => Math.log2(x - 1) + Math.log2(x + 5) - 4; assert.deepEqual([...G.filter(x => Math.abs(f(x)) < 1e-9)], [3]); let n = 0; const H = G.filter(x => x > 1); for (let i = 1; i < H.length; i++) if (f(H[i - 1]) <= 0 && f(H[i]) > 0) n++; assert.equal(n, 1); assert.equal((-7 - 1) * (-7 + 5), 16); assert.ok(Number.isNaN(f(-7))); });
test('練習3 底が1より小さい不等式', () => { const L = x => x > 1e-12 ? -Math.log2(x) : NaN; for (const x of G) assert.equal(L(2 * x - 1) > L(x + 4) + 1e-12, x > .5 && x < 5, `x=${x}`); });
test('練習4 けた数', () => { assert.equal(String(5n ** 40n).length, 28); near(40 * (1 - .3010), 27.96, 1e-9, ''); assert.ok(10n ** 27n < 5n ** 40n && 5n ** 40n < 10n ** 28n); });
test('練習5 底が文字の不等式', () => { for (const a of [.2, .5, .9, 1.1, 2, 7]) { const L = x => x > 1e-12 ? Math.log(x) / Math.log(a) : NaN; for (const x of G) assert.equal(2 * L(x - 1) < L(7 - x) - 1e-9, a > 1 ? x > 1 && x < 3 : x > 3 && x < 7, `a=${a} x=${x}`); } });
test('折り返し：途中も y=x からの足は動かず、直線に垂直な向きだけに動く。終わりは座標の入れかえ', () => { for (const a of A) for (const p of P) { const v = power(a, p); if (v > 60) continue; const s = (p + v) / Math.SQRT2; for (const u of MA.range(0, 1, .125)) { const [x, y] = m.fold([p, v], u); near((x + y) / Math.SQRT2, s, 1e-9, '足'); assert.ok(Math.abs(x - y) <= Math.abs(p - v) + 1e-9, '遠ざからない'); } const [x, y] = m.fold([p, v], 1); near(x, v, 1e-9, 'x'); near(y, p, 1e-9, 'y'); } });
test('横棒：高さが 1 上がるごとに長さが a 倍。a>1 で長く、a<1 で短くなり、対数のグラフの上で終わる（全目盛り）', () => { for (const a of A) { const R = m.rungs(a, 6.4); assert.ok(R.length >= 4, a); R.forEach(([n, v], i) => { near(v, power(a, n), 1e-9 * Math.max(1, v), `${a}^${n}`); if (i) { near(v / R[i - 1][1], a, 1e-9, 'a倍'); assert.equal(Math.sign(MA.round(v - R[i - 1][1], 9)), is1(a) ? 0 : a > 1 ? 1 : -1); } if (!is1(a)) near(lg(a, v), n, 1e-5, 'グラフの高さ'); }); } });
test('段階：右上がり・右下がりと解の説明が、面積の比で求めた対数と合う。答えは最後の段階だけ（全目盛り）', () => { const p = t.params.find(x => x.type === 'step');
  for (const a of A) { const L = p.steps({ view: 'ineq', a }), Z = p.steps({ view: 'mirror', a }); assert.equal(L.length, 4); assert.equal(Z.length, 5); if (is1(a)) { assert.match(L[0], /底が \$1\$ の対数はない/); assert.match(Z[3], /決まらない/); continue; }
    const up = lg(a, 3) > lg(a, 2); assert.equal(/右上がり/.test(L[1]) && /右上がり/.test(L[2]), up); assert.equal(/右下がり/.test(L[1]) && /右下がり/.test(L[2]), !up); assert.equal(/解は \$x>2\$/.test(L[3]), lg(a, 5) > lg(a, 2)); assert.equal(/解は \$0<x<2\$/.test(L[3]), lg(a, .5) > lg(a, 2)); }
  for (const st of [0, 1, 1.5, 2, 3, 4]) { assert.equal(!t.cases({ view: 'mirror', a: 2, st }).groups, st > 3); if (st < 4) assert.equal(!t.cases({ view: 'ineq', a: 2, st }).groups, st > 2); } });
