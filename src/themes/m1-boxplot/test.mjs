import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-boxplot');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${msg}: ${a} ≠ ${b}`);
const eq = (a, b, msg) => assert.deepEqual([...a], [...b], msg), J = x => JSON.parse(JSON.stringify(x));
/** 別の方法：外側から1個ずつ取り除いていき、最後に残った1個か2個の平均を中央値とする */
const peel = a => { let b = [...a]; while (b.length > 2) { b.splice(b.indexOf(Math.min(...b)), 1); b.splice(b.indexOf(Math.max(...b)), 1); } return b.reduce((u, v) => u + v, 0) / b.length; };
const five = a => { const h = a.length >> 1, take = f => { const b = [...a], r = []; for (let i = 0; i < h; i++) r.push(b.splice(b.indexOf(f(...b)), 1)[0]); return r; }; return [Math.min(...a), peel(take(Math.min)), peel(a), peel(take(Math.max)), Math.max(...a)]; };
const cnt = (a, f) => { let n = 0; for (const v of a) if (f(v)) n++; return n; }, sum = a => a.reduce((u, v) => u + v, 0);
const VER = m.CLAIMS, num = o => Object.keys(o).map(Number), strip = h => h.replace(/\$|<[^>]+>/g, '');

/** 五数が F になる n 人（整数）のデータを、四分位数を決める人の値の組で全部分ける。どの組でも、ほかの人は「下の人の値〜上の人の値」を自由に動ける。
    各組について [決まっている値の列, 自由な人の [下限, 上限, 人数] の列] を返す（n は4の倍数で、4等分した人数が偶数か奇数でも、四分位数は2人の平均） */
function families(F, n) {
  const q = n / 4, out = [], D = i => F[i] - F[i - 1];
  const pairs = i => { const r = []; for (let e = 0; e <= Math.max(D(i), 200) && 2 * F[i] % 1 === 0; e++) { const lo = F[i] - e, hi = F[i] + e; if (lo < F[0] || hi > F[4]) break; r.push([lo, hi]); } return r; };
  for (const a of pairs(1)) for (const b of pairs(2)) { if (a[1] > b[0]) continue; for (const c of pairs(3)) { if (b[1] > c[0]) continue;
    out.push([[F[0], ...a, ...b, ...c, F[4]], [[F[0], a[0], q - 2], [a[1], b[0], q - 2], [b[1], c[0], q - 2], [c[1], F[4], q - 2]]]); } }
  return out;
}
const fill = ([pin, free], pick) => [...pin, ...free.flatMap(([l, h, k], i) => Array.from({ length: k }, (_, j) => pick(l, h, i, j)))].sort((x, y) => x - y);
/** 条件に合う人数のあり得る範囲 [最小, 最大]。自由な人は1人ずつ独立に選べるので、合う値・合わない値があるかだけで決まる */
const extent = (F, n, f) => { let lo = 1e9, hi = -1; for (const [pin, free] of families(F, n)) { let a = cnt(pin, f), b = a; for (const [l, h, k] of free) { let any = false, all = true; for (let v = l; v <= h; v++) f(v) ? any = true : all = false; if (all) a += k; if (any) b += k; } lo = Math.min(lo, a); hi = Math.max(hi, b); } return [lo, hi]; };
const meanExtent = (F, n) => { let lo = 1e9, hi = -1e9; for (const x of families(F, n)) { lo = Math.min(lo, sum(fill(x, l => l)) / n); hi = Math.max(hi, sum(fill(x, (l, h) => h)) / n); } return [lo, hi]; };
let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, ri = (l, h) => l + Math.floor(rnd() * (h - l + 1));
/** 同じ箱ひげ図になるデータをたくさん作る：端に寄せたもの・でたらめなもの */
const many = (F, n, N) => { const f = families(F, n), out = []; for (let i = 0; i < N; i++) { const x = f[i % 7 ? ri(0, f.length - 1) : [0, f.length - 1][i % 2]], w = i % 5, side = [0, 1, 2, 3].map(() => rnd() < .5); out.push(fill(x, w === 0 ? l => l : w === 1 ? (l, h) => h : w === 2 ? (l, h, k) => side[k] ? l : h : ri)); } return out; };

test('例1・例2：40人の整数で小さい順。五数は箱ひげ図の値と完全に一致し、例1から例2へ動かす途中でも変わらない', () => {
  for (const k of ['A', 'B']) { for (const e of m.EX) { assert.equal(e[k].length, 40); e[k].forEach((v, i) => assert.ok(Number.isInteger(v) && (!i || v >= e[k][i - 1]))); eq(five(e[k]), m.FIVE[k]); }
    for (let u = 0; u <= 100; u++) { const b = m.blend(k, u / 100), f = five(b), s = m.summary(b); f.forEach((v, i) => { near(v, m.FIVE[k][i], `${k} ${u}`); near(s.five[i], v, '別の数え方'); }); } eq(m.blend(k, 0), m.EX[0][k]); eq(m.blend(k, 1), m.EX[1][k]); }
  assert.notDeepEqual(J(m.EX[0]), J(m.EX[1])); });
/** 画面の文そのものを、view.js や math.js と別に書いた条件で */
const SAY = { 1: (a, b) => cnt(b, v => v > 54.5) > cnt(a, v => v > 54.5), 2: (a, b) => { const x = five(a), y = five(b); return y[4] - y[0] > x[4] - x[0] && y[3] - y[1] > x[3] - x[1]; }, 3: a => a.includes(50), 4: (a, b) => cnt(b, v => v < 50.5) > 14, 5: (a, b) => cnt(b, v => Math.abs(v - 62.5) <= 2.5) > 9, 6: (a, b) => sum(b) > sum(a) };
test('文の判定：同じ箱ひげ図のデータ4000組で、正しい＝いつも真、正しくない＝いつも偽、分からない＝両方ある', () => {
  const A = many(m.FIVE.A, 40, 4000), B = many(m.FIVE.B, 40, 4000), seen = {}; [...A.slice(0, 400), ...A.slice(-20)].forEach(a => eq(five(a), m.FIVE.A)); B.slice(0, 400).forEach(b => eq(five(b), m.FIVE.B));
  for (const i of num(VER)) { const r = new Set(); A.forEach((a, k) => { const v = SAY[i](a, B[k]); assert.equal(VER[i].holds(a, B[k]), v, `文${i}`); r.add(v); }); seen[i] = r.size === 2 ? 'U' : r.has(true) ? 'T' : 'F'; }
  assert.deepEqual(seen, Object.fromEntries(num(VER).map(i => [i, VER[i].verdict]))); assert.deepEqual(seen, { 1: 'T', 2: 'F', 3: 'U', 4: 'F', 5: 'T', 6: 'U' }); });
test('文の判定：四分位数を決める人の値の組を総当たりした、あり得る人数の最小と最大でも同じ', () => {
  const { A, B } = m.FIVE, a55 = extent(A, 40, m.COND[1]), b55 = extent(B, 40, m.COND[1]); assert.ok(a55[1] === 20, `A組の55点以上は20人以下 ${a55}`); assert.ok(b55[0] >= 30, `B組は30人以上 ${b55}`); assert.ok(a55[1] < b55[0]);
  assert.ok(A[4] - A[0] === 70 && B[4] - B[0] === 80 && A[3] - A[1] === 40 && B[3] - B[1] === 15);
  const x = extent(A, 40, m.COND[3]); assert.ok(x[0] === 0 && x[1] > 0, `50点の人 ${x}`);
  const y = extent(B, 40, m.COND[4]); assert.ok(y[1] <= 10, `50点以下は10人以下 ${y}`); assert.equal(extent(B, 40, m.COND[5])[0], 10, '60〜65点は10人以上');
  const p = meanExtent(A, 40), r = meanExtent(B, 40); assert.ok(p[1] > r[0] && r[1] > p[0], `平均の大小は決まらない A${p} B${r}`); for (const e of m.EX) for (const [k, w] of [['A', p], ['B', r]]) assert.ok(m.mean(e[k]) >= w[0] && m.mean(e[k]) <= w[1]); });
test('例1と例2の役目：正しい文はどちらでも真、正しくない文はどちらでも偽、分からない文は例1で真・例2で偽', () => { for (const i of num(VER)) eq(m.EX.map(e => SAY[i](e.A, e.B)), { T: [true, true], F: [false, false], U: [true, false] }[VER[i].verdict], `文${i}`); });
test('4つの区間：k番目の人で分けると10人ずつ、どれも区間の中にいる（区間の長さはちがう）', () => { for (const k of ['A', 'B']) for (const a of [...m.EX.map(e => e[k]), ...many(m.FIVE[k], 40, 300)]) for (let i = 0; i < 4; i++) for (const v of a.slice(10 * i, 10 * i + 10)) assert.ok(v >= m.FIVE[k][i] && v <= m.FIVE[k][i + 1], `${k} ${i} ${v}`);
  for (const k of ['A', 'B']) for (const [pin] of families(m.FIVE[k], 40)) { const F = m.FIVE[k]; assert.ok(pin[1] <= F[1] && pin[2] >= F[1] && pin[3] <= F[2] && pin[4] >= F[2] && pin[5] <= F[3] && pin[6] >= F[3], '10・20・30番目までは四分位数以下、その次からは以上'); } });
test('段階の説明に書いた人数と平均は、データを数え直した値と同じ', () => {
  const sp = t.params.find(p => p.type === 'step'), L = q => J(sp.steps({ m: 'read', q })).map(strip), n = (e, k, f) => cnt(m.EX[e][k], f);
  for (const e of [0, 1]) { assert.ok(L(1)[2 + e].includes(`A組${n(e, 'A', v => v > 54)}人、B組${n(e, 'B', v => v > 54)}人`), L(1)[2 + e]); assert.ok(L(4)[2 + e].includes(`${n(e, 'B', v => v < 51)}人`)); assert.ok(L(5)[2 + e].includes(`${n(e, 'B', v => v > 59 && v < 66)}人`)); assert.ok(L(6)[2 + e].includes(`A組 ${MA.num(sum(m.EX[e].A) / 40, 1)} 点、B組 ${MA.num(sum(m.EX[e].B) / 40, 1)} 点`)); }
  assert.deepEqual([m.EX[0].A[19], m.EX[0].A[20], m.EX[1].A[19], m.EX[1].A[20]], [50, 50, 48, 52]); assert.ok(L(3)[2].includes('21番目も 50 点')); assert.ok(L(3)[3].includes('48') && L(3)[3].includes('52')); });
test('段階の図：例1から例2へ動く間、箱ひげ図の線は1本も動かない', () => {
  const draw = (q, st) => { const g = MA.render(t, t.plots.findIndex(d => d.when({ m: 'read' })), MA.fix(t, { ...MA.initState(t), m: 'read', q, st }), 860, 560, 22); return g.b.filter(x => /stroke="#22304d"/.test(x) && !/stroke-width="2"/.test(x)).join(); };
  for (const q of [1, 3, 4, 5, 6]) { const a = draw(q, 2); assert.ok(a.length > 500); for (const st of [2.1, 2.35, 2.5, 2.75, 3]) assert.equal(draw(q, st), a, `文${q} 段階${st}`); } });
test('全部の問い・文・段階の途中で、図と表が描ける', () => {
  const st = MA.range(0, 6, .1); let n = 0; const go = s0 => { for (const v of st) { const s = MA.fix(t, { ...MA.initState(t), ...s0, st: v }); t.plots.forEach((d, i) => { if (d.when(s)) for (const [w, h, f] of [[366, 330, 15], [860, 460, 22]]) { const x = MA.render(t, i, s, w, h, f).svg(); assert.doesNotMatch(x, /NaN|undefined|Infinity/); n++; } }); } assert.doesNotMatch(MA.panel(t, MA.fix(t, { ...MA.initState(t), ...s0 }), true), /katex-error|NaN|undefined/); };
  for (let q = 1; q <= 6; q++) for (const a of ['', 'T', 'F', 'U']) go({ m: 'read', q, a }); for (let h = 1; h <= 3; h++) go({ m: 'hist', h }); for (let k = 0; k < 4; k++) go({ m: 'make', r: k }); assert.ok(n > 2000); });
test('判定ボタン：表の答えと、選んだ判断との照合', () => { const N = { T: '正しい', F: '正しくない', U: '分からない' }; for (const i of num(VER)) for (const a of ['', 'T', 'F', 'U']) { const s = { ...MA.initState(t), m: 'read', q: i, a }, d = t.table(s, () => true), c = t.table(s, () => false); assert.equal(d.rows[0][1].value, N[VER[i].verdict]); assert.equal(c.note, '', '押すまで理由は出ない'); assert.equal(/○/.test(d.note), a === VER[i].verdict); assert.equal(/×/.test(d.note), a !== '' && a !== VER[i].verdict); } });

/* ---- ヒストグラムとの対応 ---- */
test('ヒストグラム：各階級の全員を左端・右端に寄せた2つの場合で五数をはさみ、合う候補はちょうど1つ', () => {
  const got = []; for (const h of num(m.HIST)) { const f = m.HIST[h], put = e => f.flatMap((k, i) => Array(k).fill(m.CLS[i] + e)), lo = five(put(0)), hi = five(put(10)); assert.equal(sum(f), 40);
    const ok = Object.keys(m.CAND).filter(c => m.CAND[c].every((v, i) => v >= lo[i] && v < hi[i])); assert.equal(ok.length, 1); eq(m.answer(f), ok); got.push(ok[0]);
    const qc = m.quartClass(f); for (let k = 1; k <= 3; k++) { const each = put(0).slice(10 * k - 1, 10 * k + 1); assert.ok(each[0] === each[1] && each[0] === m.CLS[qc[k - 1]], '10・11番目などは同じ階級'); for (const c in m.CAND) assert.equal(m.fits(m.CAND[c], f, k), m.CAND[c][k] >= lo[k] && m.CAND[c][k] < hi[k]); }
    // 実例：答えの箱ひげ図とヒストグラムの両方に合う40人がいる
    const a = put(4), F = m.CAND[ok[0]]; a[0] = F[0]; a[39] = F[4]; [10, 20, 30].forEach((r, i) => { a[r - 1] = a[r] = F[i + 1]; const b = m.CLS[qc[i]], n = f.slice(0, qc[i]).reduce((u, v) => u + v, 0); for (let j = n; j < r - 1; j++) a[j] = Math.min(a[j], F[i + 1]); for (let j = r + 1; j < n + f[qc[i]]; j++) a[j] = Math.max(a[j], F[i + 1]); assert.ok(b <= F[i + 1]); });
    eq(five(a), F, `実例 ${h}`); eq(f, m.CLS.slice(0, -1).map(c => cnt(a, v => v >= c && v < c + 10)), `実例の度数 ${h}`); }
  eq(got, ['イ', 'ア', 'ウ']); assert.equal(new Set(got).size, 3); });

/* ---- 四分位数から箱ひげ図へ ---- */
const line = (v, f) => f.slice(1, 4).findIndex(q => Math.abs(q - v) < 1e-9), sec = (v, f) => f.slice(1, 4).filter(q => v > q).length;
test('作り方のデータ：4通りとも整数で小さい順、個数は 4n〜4n+3、四分位数は別の数え方と一致', () => { m.SETS.forEach((a, r) => { assert.equal(a.length, 4 * m.PER + r); a.forEach((v, i) => assert.ok(Number.isInteger(v) && (!i || v > a[i - 1]))); const s = m.summary(a), f = five(a); s.five.forEach((v, i) => near(v, f[i], `r=${r} ${i}`)); f.forEach(v => assert.ok(Number.isInteger(v), '線の位置は整数')); near(s.iqr, f[3] - f[1], r); assert.equal(s.seats.h, Math.floor(a.length / 2)); });
  eq(m.SETS.map(a => { const s = m.seats(a.length); return `${s.q2.length}${s.q1.length}`; }), ['22', '12', '21', '11'], '四分位数の取り方は4通り'); });
test('4つの区切り：値を四分位数と比べて数えると、どの個数でも n 個ずつ。線の上は 0, 1, 2, 3 個', () => {
  m.SETS.forEach((a, r) => { const f = five(a), k = [0, 0, 0, 0]; let on = 0; const to = m.place(a.length); a.forEach((v, i) => { const l = line(v, f); if (l >= 0) { on++; assert.equal(to[i].line, l + 1); assert.equal(to[i].part, undefined); } else { k[sec(v, f)]++; assert.equal(to[i].part, sec(v, f)); assert.equal(to[i].line, undefined); } }); eq(k, Array(4).fill(m.PER), `r=${r}`); assert.equal(on, r); });
  for (let n = 1; n <= 12; n++) for (let r = 0; r < 4; r++) { const N = 4 * n + r; if (N < 4) continue; const a = Array.from({ length: N }, (_, i) => i * i + 3 * i), f = five(a), k = [0, 0, 0, 0]; let on = 0; for (const v of a) line(v, f) >= 0 ? on++ : k[sec(v, f)]++; eq(k, Array(4).fill(n), `${N}個`); assert.equal(on, r); const p = m.place(N); for (let i = 0; i < 4; i++) assert.equal(p.filter(x => x.part === i).length, n); } });
test('作り方の図：線は四分位数・最小値・最大値の所に下り、ボールは自分の区切りの中（四分位数と同じ値は線の上）', () => {
  for (const [w, h, fs] of [[366, 293, 15], [890, 480, 22], [1200, 760, 24]]) m.SETS.forEach((a, r) => { const f = five(a), n = a.length, s = MA.fix(t, { ...MA.initState(t), m: 'make', r, st: 6 }), i = t.plots.findIndex(d => d.when(s)), g = MA.render(t, i, s, w, h, fs), at = `${w} r=${r}`;
    const V = [...g.b.join('').matchAll(/<path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)].map(q => q.slice(1).map(Number)).filter(q => q[0] === q[2] && Math.abs(q[1] - q[3]) > h * .15).map(q => q[0]).sort((x, y) => x - y);
    assert.equal(V.length, 5, `縦線は5本 ${at}`); V.forEach((x, k) => near(x, g.X(f[k]), `縦線 ${at}`, .06));
    const B = [...g.top.join('').matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map(q => q.slice(1).map(Number)); assert.equal(B.length, n, `ボールは${n}個`);
    B.forEach(([x, y, q], k) => { const l = line(a[k], f); if (l >= 0) { near(x, V[l + 1], `線の上 ${at}`, .06); return; } const j = sec(a[k], f); assert.ok(x - q > V[j] && x + q < V[j + 1], `${a[k]} が区切りからはみ出す ${at}`); assert.ok(Math.abs(x - g.X(a[k])) <= q + 5 * g.u, `${a[k]} が値の位置から遠い ${at}`); });
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) assert.ok(Math.hypot(B[p][0] - B[q][0], B[p][1] - B[q][1]) > B[p][2] + B[q][2] - .3, `ボールが重なる ${a[p]} ${a[q]} ${at}`); }); });
test('作り方の説明：何番目・中央値・個数は、並べて数えた値と同じ', () => { const sp = t.params.find(p => p.type === 'step'); m.SETS.forEach((a, r) => { const L = J(sp.steps({ m: 'make', r })).map(strip), f = five(a), n = a.length; assert.equal(L.length, 7); assert.ok(L[0].includes(` ${n} 個`)); assert.ok(L[1].includes(n % 2 ? `${a.indexOf(f[2]) + 1}番目。中央値は ${f[2]}` : `${n / 2}番目と${n / 2 + 1}番目の間`) && L[1].includes(` ${f[2]}。`), L[1]); assert.equal(L[2].includes('1個を除いて'), n % 2 === 1); assert.equal(L[5].includes('線の上にのる'), r > 0); assert.ok(L[6].includes(' 3 個')); }); });
test('席の番号：下位・上位は同じ個数で、奇数個なら真ん中を除く', () => { for (let n = 4; n <= 40; n++) { const a = Array.from({ length: n }, (_, i) => i + 1), f = five(a), s = m.summary(a); s.five.forEach((v, i) => near(v, f[i], n)); } });

/* ---- 練習 ---- */
test('練習1', () => { const a = [7, 3, 12, 5, 9, 15, 4, 8, 10]; eq(five(a), [3, 4.5, 8, 11, 15]); near(11 - 4.5, 6.5, '四分位範囲'); });
test('練習2', () => { const p = [12, 30, 44, 58, 80], q = [18, 40, 52, 56, 74]; eq([p[4] - p[0], q[4] - q[0], p[3] - p[1], q[3] - q[1]], [68, 56, 28, 16]); many(p, 20, 60).forEach(a => { assert.equal(a.length, 20); eq(five(a), p); }); many(q, 20, 60).forEach(a => eq(five(a), q));
  assert.equal(extent(q, 20, v => v >= 40)[0], 15, '②は必ず15人以上'); const w = meanExtent(q, 20); assert.ok(w[0] < 52 && w[1] > 52); const ms = new Set(many(q, 20, 3000).map(a => Math.sign(sum(a) / 20 - 52))); assert.ok(ms.has(1) && ms.has(-1), '③ 高い例も低い例もある');
  const F = families(q, 20)[0], S = [sum(fill(F, l => l)), sum(fill(F, (l, h) => h))]; assert.ok(S[0] <= 1040 && S[1] >= 1040, '③ ちょうど52点の例もある（自由な人を1点ずつ動かせば、間の合計は全部作れる）'); assert.equal(extent(p, 20, v => v >= 44 && v <= 58)[0], 5, '④'); });
test('練習3', () => { const fr = [3, 9, 12, 8, 5, 3], put = e => fr.flatMap((n, i) => Array(n).fill(10 * i + e)), lo = five(put(0)), hi = five(put(10)); assert.equal(put(0).length, 40); // 全員が階級の左端・右端のときの値が、四分位数の下限と上限
  const ok = c => c.every((v, i) => v >= lo[i + 1] && v < hi[i + 1]), opt = { ア: [16, 26, 37], イ: [22, 27, 36], ウ: [14, 24, 43], エ: [17, 33, 38] }; eq(Object.keys(opt).filter(k => ok(opt[k])), ['ア']);
  const a = put(3); [[10, 12, 16], [20, 24, 26], [30, 32, 37]].forEach(([i, j, v]) => a.fill(v, i - 1, j)); eq(five(a).slice(1, 4), opt.ア, '実例がある'); eq(fr.map((_, i) => a.filter(v => Math.floor(v / 10) === i).length), fr); });
test('練習4', () => { const a = [25, 6, 20, 28, 23, 18, 38, 24, 21, 26], f = five(a), d = f[3] - f[1]; eq(f, [6, 20, 23.5, 26, 38]); eq([f[1] - 1.5 * d, f[3] + 1.5 * d], [11, 35]); eq(a.filter(v => v < 11 || v > 35), [6, 38]); });
test('練習5', () => { const sol = []; for (let a = -60; a <= 120; a++) { const f = five([3, 6, 8, 11, 13, 16, 20, a]); if (Math.abs(f[3] - f[1] - 9) < 1e-9) sol.push(a); } eq(sol, [5, 16]); });
