// 全テーマ共通の検査。テーマ固有の計算の検査は各テーマの test.mjs にある
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { themeIds, load, read, THEMES, published } from '../scripts/lib.mjs';
// SHARDS個のファイルに分けて並列に走らせる（sweep-*.test.mjs が呼ぶ）
const only = process.env.THEME, N = 8, shard = globalThis.SHARD ?? 0, ids = themeIds().filter((id, i) => only ? id === only && shard === 0 : i % N === shard);
// まだ新しい形（問題文が最初・要点だけ）に直していないテーマ
const OLD = fs.existsSync(new URL('./old-form.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('./old-form.json', import.meta.url), 'utf8')) : [];
/** 画面に見える文字だけにする（数式は見た目の文字数で数える） */
const plain = (MA, h) => MA.html(h).replace(/<annotation.*?<\/annotation>/g, '').replace(/<math.*?<\/math>/g, '').replace(/<[^>]+>/g, '').replace(/\s/g, '');
const bad = /NaN|undefined|Infinity|null(?!delimiter)|\[object|>-0</;
/** スライダーは最小・最大・初期・途中を、選択肢は全部を通す状態の列 */
export function states(MA, t) {
  const vals = t.params.map(p => p.type === 'choice' ? p.options.map(o => o[0]) : p.type === 'toggle' ? [false, true] : MA.range(p.min, p.max, p.step || .1));
  const init = MA.initState(t), out = [init], disc = t.params.map((p, i) => [p, vals[i]]).filter(([p]) => p.type === 'choice' || p.type === 'toggle');
  let combos = [{}]; for (const [p, v] of disc) combos = combos.flatMap(c => v.map(x => ({ ...c, [p.key]: x }))); if (combos.length > 48) combos = combos.filter((_, i) => i % Math.ceil(combos.length / 48) === 0);
  const all = t.params.map((p, i) => [p, vals[i]]).filter(([p]) => !p.type || p.type === 'range');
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
    if (OLD.includes(id)) assert.ok(t.explain); else { assert.ok(t.problem && t.vary, '問題文 problem と、動かす値の説明 vary'); assert.ok(!t.explain, '長い解説は置かない'); assert.ok(Array.isArray(t.points) && t.points.length >= 1 && t.points.length <= 4, '要点は1〜4行'); for (const x of t.points) assert.ok(plain(MA, x).length <= 70, `要点が長い（1行70字まで）: ${plain(MA, x).length} ${x}`); for (const q of t.questions) assert.ok(plain(MA, q.a).length <= 110, `発問の答えが長い（110字まで）: ${plain(MA, q.a).length} ${q.a}`); }
    assert.ok(t.questions.length >= 3 && t.questions.every(q => q.q && q.a), '発問例は3つ以上、答えつき'); assert.ok(t.exercises.length >= 3 && t.exercises.every(q => q.q && q.a), '練習問題は3問以上、解答つき');
    const src = fs.readFileSync(path.join(THEMES, id, 'test.mjs'), 'utf8'); t.exercises.forEach((_, i) => assert.match(src, new RegExp(`練習${i + 1}(?!\\d)`), `練習${i + 1}の答えの検査が test.mjs にない`));
    for (const f of ['math.js', 'view.js']) { const c = fs.readFileSync(path.join(THEMES, id, f), 'utf8'); assert.doesNotMatch(c, /https?:\/\/|fetch\(|XMLHttpRequest|import\s*\(/, `${f}: 外部通信`); }
  });
  test(`${id}: 答えは初期状態で隠れている・数式が全部描ける`, () => { const h = MA.body(t); assert.doesNotMatch(h, /<details[^>]*\sopen/); assert.doesNotMatch(h, /katex-error/); assert.doesNotMatch(h.replace(/<annotation.*?<\/annotation>/g, ''), /undefined|NaN/); assert.doesNotMatch(h.replace(/<[^>]+>/g, ''), /\$/, '閉じていない $ がある'); MA.html(t.lead); MA.html(t.title); });
  test(`${id}: 全範囲で図と表示が破綻しない`, () => {
    const S = states(MA, t);
    for (const s of S) { const at = JSON.stringify(s);
      t.plots.forEach((d, i) => { if (d.when && !d.when(s)) return; for (const [w, h, fs] of [[366, 300, 15], [860, 560, 24]]) { let g, v; try { g = MA.render(t, i, s, w, h, fs); v = g.svg(); } catch (e) { e.message += ` 状態 ${at}`; throw e; } assert.doesNotMatch(v, bad, `図${i} ${at}`); if (d.handles) for (const q of d.handles(s, g)) { assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), at); const n = MA.fix(t, { ...s, ...q.move(q.x, q.y, s) }); assert.ok(n, at); } } });
      let p; try { p = MA.panel(t, s) + MA.problem(t, s); assert.doesNotMatch(p, /katex-error/, at); assert.doesNotMatch(p.replace(/<annotation.*?<\/annotation>/g, '').replace(/<[^>]+>/g, ''), /\$/, '閉じていない $ がある'); } catch (e) { e.message += ` 状態 ${at}`; throw e; } assert.doesNotMatch(p.replace(/<annotation.*?<\/annotation>/g, ''), bad, `表示 ${at}`);
      if (t.cases) { const c = t.cases(s); for (const g of Array.isArray(c) ? [{ items: c }] : c.groups) assert.equal(g.items.filter(x => x.on).length, 1, `現在地がちょうど1つでない ${at}`); }
    }
  });
  test(`${id}: 発問・練習のボタンが示す状態は範囲内`, () => { for (const q of [...t.questions, ...t.exercises]) for (const o of [q.set, q.show]) if (o) { const s = MA.fix(t, { ...MA.initState(t), ...o }); for (const k in o) assert.equal(s[k], o[k], `${k}=${o[k]} がスライダーの目盛りにない`); } });
}
if (!only && shard === 0) test('一覧のテーマがすべて存在し、重複がない', () => { const p = published(); assert.equal(new Set(p).size, p.length); for (const i of p) assert.ok(themeIds().includes(i), i); });
