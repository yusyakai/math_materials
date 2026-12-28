import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-quadratic-ineq');
const OK = { gt: y => y > 0, ge: y => y >= 0, lt: y => y < 0, le: y => y <= 0 }, OPS = Object.keys(OK);
/** 別の方法：1/64 刻みの x（2進小数なので丸め誤差なし）で式の符号を1つずつ調べる */
const XS = []; for (let i = -384; i <= 512; i++) XS.push(i / 64);
const inSol = (sol, x) => sol.some(([l, h, a, b]) => (x > l || (a && x === l)) && (x < h || (b && x === h)));
/** 画面に出る解の文字を読みとって、x が入るかどうかの関数にする */
const read = h => {
  const T = h.replace(/<\/?b>/g, ''); if (T === 'すべての実数') return () => true; if (T === '解なし') return () => false;
  const val = u => Function('return ' + u.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/(\d)\\sqrt/g, '$1*\\sqrt').replace(/\\sqrt\{(\d+)\}/g, 'Math.sqrt($1)'))();
  let q = T.match(/^\$x=(.+)\$ 以外のすべての実数$/); if (q) { const v = val(q[1]); return x => x !== v; } q = T.match(/^\$x=(.+)\$ だけ$/); if (q) { const v = val(q[1]); return x => x === v; }
  const P = T.replace(/\$/g, '').split(',\\ ').map(p => { const e = p.includes('\\leqq'), u = p.split(e ? '\\leqq' : '<').map(w => w.trim()).map(w => w === 'x' ? 'x' : val(w)); return x => u.slice(1).every((w, i) => { const a = u[i] === 'x' ? x : u[i], b = w === 'x' ? x : w; return e ? a <= b : a < b; }); }); return x => P.some(f => f(x));
};
for (const a of [1, -1]) test(`解が細かい点での符号の調べ上げと一致（${a > 0 ? '下' : '上'}に凸・4種の不等号・全目盛り）。画面の文字も同じ`, () => {
  const seen = new Set();
  for (const c of a > 0 ? MA.range(-5, 4, .25) : MA.range(-4, 5, .25)) for (const op of OPS) {
    const r = m.solve(a, c, op), s = { ...MA.initState(t), st: 3, a, op, [a > 0 ? 'c' : 'd']: c }, shown = read(t.readout(s)[2][1]); seen.add(r.row + op);
    for (const x of XS) { const y = a > 0 ? x * x - 2 * x + c : -x * x + 2 * x + c, w = OK[op](y); assert.equal(inSol(r.sol, x), w, `a=${a} c=${c} ${op} x=${x}`); assert.equal(shown(x), w, `表示 a=${a} c=${c} ${op} x=${x} ${t.readout(s)[2][1]}`); }
  }
  assert.equal(seen.size, 12);
});
test('共有点：符号が変わる所を二分法で求めた値と一致し、個数が D の符号と合う', () => {
  for (const a of [1, -1]) for (const c0 of MA.range(-5, 4, .25)) { const c = a * c0, f = x => a * x * x - 2 * a * x + c, r = m.solve(a, c, 'gt'), z = [];
    for (const [l0, h0] of [[-9, 1], [1, 11]]) { let l = l0, h = h0; if (f(l) * f(h) >= 0) continue; for (let i = 0; i < 80; i++) { const k = (l + h) / 2; f(l) * f(k) <= 0 ? h = k : l = k; } z.push((l + h) / 2); }
    if (f(1) === 0) z.push(1); assert.equal(r.x.length, z.length, `個数 c=${c}`); z.forEach((v, i) => assert.ok(Math.abs(v - r.x[i]) < 1e-9, `c=${c}`)); assert.equal(r.D > 0 ? 2 : r.D === 0 ? 1 : 0, z.length); }
});
test('場合が変わるのは c=1（下に凸）、c=-1（上に凸）だけ。向きを変えて -1 倍しても解は同じ', () => {
  assert.deepEqual([.75, 1, 1.25].map(c => m.solve(1, c, 'gt').kind), ['two', 'except', 'all']); assert.deepEqual([-.75, -1, -1.25].map(c => m.solve(-1, c, 'ge').kind), ['between', 'point', 'none']);
  const F = { gt: 'lt', ge: 'le', lt: 'gt', le: 'ge' }; for (const c of MA.range(-5, 4, .25)) for (const o of OPS) assert.deepEqual(m.solve(1, c, o).sol, m.solve(-1, -c, F[o]).sol);
});
test('発問4 幅は c=-3 で 4、c=0 で 2（刻んで数えた幅）', () => { const w = c => XS.filter(x => x * x - 2 * x + c < 0).length / 64; assert.ok(Math.abs(w(-3) - 4) < .04 && Math.abs(w(0) - 2) < .04 && w(-1) > 2.7); });
const same = (f, g, msg) => { for (const x of XS) assert.equal(f(x), g(x), `${msg} x=${x}`); };
test('練習1 因数分解できる2問', () => { same(x => x * x - 5 * x + 4 <= 0, x => 1 <= x && x <= 4, '(1)'); same(x => x * x - x - 6 > 0, x => x < -2 || 3 < x, '(2)'); });
test('練習2 軸に触れる・触れない', () => { same(x => x * x - 6 * x + 9 > 0, x => x !== 3, '(1)'); same(x => x * x - 6 * x + 9 <= 0, x => x === 3, '(2)'); same(x => x * x - 6 * x + 11 > 0, () => true, '(3)'); same(x => x * x - 6 * x + 11 < 0, () => false, '(4)'); });
test('練習3 上に凸', () => same(x => -x * x + 4 * x - 1 > 0, x => 2 - Math.sqrt(3) < x && x < 2 + Math.sqrt(3), ''));
test('練習4 すべての実数で正となる k', () => { for (let i = -80; i <= 80; i++) { const k = i / 16; assert.equal(XS.every(x => x * x + 2 * k * x + k + 6 > 0), -2 < k && k < 3, `k=${k}`); } });
test('練習5 係数の決定と後半の不等式', () => { same(x => x * x - 3 * x - 10 < 0, x => -2 < x && x < 5, '前半'); same(x => -10 * x * x - 3 * x + 1 > 0, x => -.5 < x && x < .2, '後半'); });
test('段階の説明と図：場合ごとの文が、点の調べ上げの結果と合う（全目盛り・4種の不等号・途中の段階も）', () => {
  const ps = t.params.find(p => p.type === 'step');
  for (const a of [1, -1]) for (const op of OPS) for (const c of a > 0 ? MA.range(-5, 4, .25) : MA.range(-4, 5, .25)) {
    const f = x => a * x * x - 2 * a * x + c, s = MA.fix(t, { ...MA.initState(t), a, op, [a > 0 ? 'c' : 'd']: c }), L = ps.steps(s), hit = XS.filter(x => OK[op](f(x))), zero = XS.some((x, i) => f(x) === 0 || i && f(x) * f(XS[i - 1]) < 0); assert.equal(L.length, 4);
    assert.equal(L[2].includes('解はない'), hit.length === 0, `解なし a=${a} c=${c} ${op}`); assert.equal(L[1].includes('1点だけ'), hit.length === 1, `1点 a=${a} c=${c} ${op}`); assert.equal(L[3].includes('共有点がない'), !zero, `端 a=${a} c=${c}`); assert.equal(L[3].includes('どの $x$ も解'), !zero && hit.length === XS.length, `すべて a=${a} c=${c} ${op}`);
    if (hit.length > 1) assert.ok(L[1].includes(op[0] === 'g' ? '軸より上' : '軸より下')); if (zero) assert.equal(L[3].includes('黒丸'), op[1] === 'e');
    for (const st of [0, .5, 1, 1.5, 2, 2.5, 3]) { assert.doesNotMatch(MA.render(t, 0, { ...s, st }, 366, 300, 15).svg(), /NaN|undefined/); assert.equal(t.readout({ ...s, st }).length, st < 3 ? 0 : 3, '答えは最後の段階で'); }
  }
});
