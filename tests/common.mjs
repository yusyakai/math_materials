// 全テーマ共通の検査。テーマ固有の計算の検査は各テーマの test.mjs にある
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { themeIds, load, read, THEMES, published } from '../scripts/lib.mjs';
// SHARDS個のファイルに分けて並列に走らせる（sweep-*.test.mjs が呼ぶ）
const only = process.env.THEME, N = 8, shard = globalThis.SHARD ?? 0, ids = themeIds().filter((id, i) => only ? id === only && shard === 0 : i % N === shard);
/** 画面に見える文字だけにする（数式は見た目の文字数で数える） */
const plain = (MA, h) => MA.html(h).replace(/<annotation.*?<\/annotation>/g, '').replace(/<math.*?<\/math>/g, '').replace(/<[^>]+>/g, '').replace(/\s/g, '');
const bad = /\$\{|NaN|undefined|Infinity|null(?!delimiter)|\[object|>-0</;
/** スライダーは最小・最大・初期・途中を、選択肢は全部を通す状態の列 */
export function states(MA, t) {
  const vals = t.params.map(p => p.type === 'choice' ? p.options.map(o => o[0]) : p.type === 'toggle' ? [false, true] : p.type === 'step' ? MA.range(0, MA.stepsOf(p, MA.initState(t)).length - 1, .25) : MA.range(p.min, p.max, p.step || .1));
  const init = MA.initState(t), out = [init], disc = t.params.map((p, i) => [p, vals[i]]).filter(([p]) => p.type === 'choice' || p.type === 'toggle');
  let combos = [{}]; for (const [p, v] of disc) combos = combos.flatMap(c => v.map(x => ({ ...c, [p.key]: x }))); if (combos.length > 48) combos = combos.filter((_, i) => i % Math.ceil(combos.length / 48) === 0);
  const all = t.params.map((p, i) => [p, vals[i]]).filter(([p]) => !p.type || p.type === 'range' || p.type === 'step');
  for (const c of combos) {
    const b = { ...init, ...c }; out.push(b); const rg = all.filter(([p]) => !p.when || p.when(MA.fix(t, { ...b })));
    for (const [p, v] of rg) { const st = Math.max(1, Math.ceil(v.length / 60)); v.forEach((x, i) => { if (i % st === 0 || i === v.length - 1) out.push({ ...b, [p.key]: x }); }); }
    for (let i = 0; i < rg.length; i++) for (let j = i + 1; j < rg.length; j++) for (const x of [0, .5, 1]) for (const y of [0, .5, 1]) out.push({ ...b, [rg[i][0].key]: rg[i][1][Math.round(x * (rg[i][1].length - 1))], [rg[j][0].key]: rg[j][1][Math.round(y * (rg[j][1].length - 1))] });
    if (rg.length > 2) for (let k = 0; k < 2 ** rg.length && k < 64; k++) out.push({ ...b, ...Object.fromEntries(rg.map(([p, v], i) => [p.key, k >> i & 1 ? v[v.length - 1] : v[0]])) });
  }
  return out.map(s => MA.fix(t, { ...s }));
}
for (const id of ids) {
  const { MA, t } = load(id);
  test(`${id}: 必要な項目がそろっている`, () => {
    assert.equal(t.id, id); assert.ok(MA.SUBJ.some(s => s[0] === t.subject)); for (const k of ['title', 'unit', 'lead']) assert.ok(t[k], k);
    assert.ok(t.problem && t.vary, '問題文 problem と、動かす値の説明 vary'); assert.ok(!t.explain && !t.questions, '長い解説と発問例は置かない'); assert.ok(Array.isArray(t.points) && t.points.length >= 1 && t.points.length <= 4, '要点は1〜4行'); for (const x of t.points) assert.ok(plain(MA, x).length <= 70, `要点が長い（1行70字まで）: ${plain(MA, x).length} ${x}`);
    assert.ok(t.exercises.length >= 3 && t.exercises.every(q => q.q && q.a), '練習問題は3問以上、解答つき');
    const src = fs.readFileSync(path.join(THEMES, id, 'test.mjs'), 'utf8'); t.exercises.forEach((_, i) => assert.match(src, new RegExp(`練習${i + 1}(?!\\d)`), `練習${i + 1}の答えの検査が test.mjs にない`));
    for (const f of ['math.js', 'view.js']) { const c = fs.readFileSync(path.join(THEMES, id, f), 'utf8'); assert.doesNotMatch(c, /https?:\/\/|fetch\(|XMLHttpRequest|import\s*\(/, `${f}: 外部通信`); if (f === 'view.js') assert.doesNotMatch(c, /÷|\\div(?![a-z])/, '割り算は ÷ でなく分数で書く'); }
  });
  test(`${id}: 答えは初期状態で隠れている・数式が全部描ける`, () => { const h = MA.body(t); assert.doesNotMatch(h, /<details[^>]*\sopen/); assert.doesNotMatch(h, /class="hb [ha]">/, 'ヒントと解答は初めは閉じておく'); assert.doesNotMatch(h, /katex-error/); assert.doesNotMatch(h.replace(/<annotation.*?<\/annotation>/g, ''), /undefined|NaN/); assert.doesNotMatch(h.replace(/<[^>]+>/g, ''), /\$/, '閉じていない $ がある'); MA.html(t.lead); MA.html(t.title); });
  test(`${id}: 全範囲で図と表示が破綻しない`, () => {
    const S = states(MA, t);
    for (const s of S) { const at = JSON.stringify(s);
      t.plots.forEach((d, i) => { if (d.when && !d.when(s)) return; for (const [w, h, fs] of [[366, 300, 15], [860, 560, 24]]) { let g, v; try { g = MA.render(t, i, s, w, h, fs); v = g.svg(); } catch (e) { e.message += ` 状態 ${at}`; throw e; } assert.doesNotMatch(v, bad, `図${i} ${at}`); if (d.handles) for (const q of d.handles(s, g)) { assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), at); const n = MA.fix(t, { ...s, ...q.move(q.x, q.y, s) }); assert.ok(n, at); } } });
      let p; try { p = MA.panel(t, s) + MA.panel(t, s, true) + MA.problem(t, s) + t.params.filter(q => q.type === 'step').map(q => MA.stepsOf(q, s).map(x => { assert.ok(plain(MA, x).length <= 90, `段階の説明が長い（90字まで）: ${x}`); return MA.html(x); }).join('')).join(''); assert.doesNotMatch(p, /katex-error/, at); assert.doesNotMatch(p.replace(/<annotation.*?<\/annotation>/g, '').replace(/<[^>]+>/g, ''), /\$/, '閉じていない $ がある'); } catch (e) { e.message += ` 状態 ${at}`; throw e; } assert.doesNotMatch(p.replace(/<annotation.*?<\/annotation>/g, ''), bad, `表示 ${at}`);
      if (t.cases) { const c = t.cases(s); for (const g of Array.isArray(c) ? [{ items: c }] : c.groups) assert.equal(g.items.filter(x => x.on).length, 1, `現在地がちょうど1つでない ${at}`); }
    }
  });
  test(`${id}: 問いを切り替えると結果を閉じて段階を最初に戻す。見くらべる問いだけ残す`, () => { const sp = t.params.find(p => p.type === 'step'); for (const p of t.params) if (p.type === 'choice') for (const [a] of p.options) for (const [b] of p.options) { const s = MA.fix(t, { ...MA.initState(t), [p.key]: a }); if (sp) s[sp.key] = MA.stepsOf(sp, s).length - 1; const last = sp && s[sp.key], hold = !p.pick || a === b || !!(typeof p.keep === 'function' ? p.keep(b, s) : p.keep), q = MA.pick(t, s, p, b), n = MA.fix(t, { ...s, ...q.set });
    assert.equal(q.close, !hold); assert.equal(n[p.key], b); if (sp && !hold) assert.equal(n[sp.key], 0, `${p.key} ${a}→${b} で段階が残る`); if (sp && p.keep && hold && !p.onset) assert.equal(n[sp.key], last); } });
  test(`${id}: 練習のボタンが示す状態は範囲内`, () => { for (const q of t.exercises) for (const o of [q.set, q.show]) if (o) { const s = MA.fix(t, { ...MA.initState(t), ...o }); for (const k in o) assert.equal(s[k], o[k], `${k}=${o[k]} がスライダーの目盛りにない`); } });
}
if (!only && shard === 0) test('一覧のテーマがすべて存在し、重複がない', () => { const p = published(); assert.equal(new Set(p).size, p.length); for (const i of p) assert.ok(themeIds().includes(i), i); });
