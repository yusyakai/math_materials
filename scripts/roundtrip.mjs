// 一覧と教材を行き来したときの検査。使い方: node scripts/roundtrip.mjs
// ビルドした全部入り版・Web版・個別版をブラウザで開き、同じ画面を使い回しても、ヒント・解答・「図で確かめる」が1回だけ働き、
// 前の教材の描画や例外が残らないことを確かめる。ブラウザは shots.mjs と同じく環境変数 PW_DIR から使う（npm test には入れない）
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
import { ROOT, published } from './lib.mjs';
const PW = process.env.PW_DIR || '/tmp/pw', req = createRequire(path.join(PW, 'x.js')), { chromium } = req('playwright'), spart = (await import(pathToFileURL(req.resolve('@sparticuz/chromium')).href)).default;
const tmp = `.preview/rt-${process.pid}`, base = path.join(ROOT, tmp); execFileSync('node', [path.join(ROOT, 'scripts/build.mjs')], { env: { ...process.env, OUT: tmp }, stdio: 'ignore' }); process.on('exit', () => fs.rmSync(base, { recursive: true, force: true }));
const b = await chromium.launch({ executablePath: process.env.CHROME || await spart.executablePath(), args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'], headless: true });
let bad = 0; const say = (name, ng, all, note = '') => { bad += ng.length; console.log(`${ng.length ? '×' : '○'} ${name}：${all - ng.length}/${all}${note}`); ng.slice(0, 6).forEach(x => console.log('   ' + x)); };
const FLOW = ['m1-quadratic-a', 'm1-root-location', 'm1-correlation', 'm1-sine-rule'];
/** ページの中で動かす。ids の順に「一覧→教材→一覧」と移り、練習 n 問の開閉で hidden が書き換わった回数を数える */
const trip = async ([ids, single]) => {
  const out = [], frames = n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f(); }), visit = async a => { const c = new Promise(r => addEventListener('hashchange', r, { once: true })); a.click(); await c; };
  for (const id of ids) {
    if (!single) await visit(document.querySelector(`a[href="#/${id}"],a[href="#${id}"]`));
    const w = document.querySelector('.pr .ha'), see = t => w.querySelector('.hb.' + t), shown = () => ['h', 'a'].filter(t => see(t) && see(t).getClientRects().length).join('');
    for (const [t, want] of see('h') ? [['h', 'h'], ['a', 'ha'], ['h', 'a'], ['a', '']] : [['a', 'a'], ['a', '']]) { const q = w.querySelector(`.tg[data-t="${t}"]`), o = new MutationObserver(() => {}); o.observe(see(t), { attributeFilter: ['hidden'] }); q.click(); const n = o.takeRecords().length; o.disconnect();
      out.push({ id, t, n, ok: n === 1 && shown() === want && q.getAttribute('aria-expanded') === String(!see(t).hidden) }); }
    if (!single) { await visit(document.querySelector('#app .home')); await frames(2); }
  } return out; };
/** 「図で確かめる」：今の教材に show の値がそのまま入り、画面の移動は1回だけ */
const show = async () => { const n = document.querySelector('.pr [data-set]'); if (!n) return null; const w = n.closest('.ha'), want = JSON.parse(n.dataset.set), f = Element.prototype.scrollIntoView; let k = 0; Element.prototype.scrollIntoView = function () { k++; }; w.querySelector('.tg[data-t="a"]').click(); n.click(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); Element.prototype.scrollIntoView = f; const s = MA.current.s; return { id: MA.current.t.id, k, ok: k === 1 && Object.keys(want).every(q => s[q] === want[q]) && !!document.querySelector('.fig svg'), want: n.dataset.set }; };
/** 動いている途中で一覧へ戻る。遅れて動く描画が、消えた画面や次の教材に触らないか */
const quick = async ids => { const out = [], frames = n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f(); }), visit = h => { const c = new Promise(r => addEventListener('hashchange', r, { once: true })); h.click(); return c; };
  for (const id of ids) for (const sel of ['.sn', '.play', '[data-d="1"]', '.choice button:last-child', '.tg']) { await visit(document.querySelector(`a[href="#/${id}"],a[href="#${id}"]`)); const q = [...document.querySelectorAll('#app ' + sel)].find(e => e.getClientRects().length && !e.disabled); if (q) q.click(); await visit(document.querySelector('#app .home')); await frames(3); if (document.querySelector('#app').innerHTML !== '') { out.push(`${id} ${sel} のあと一覧へ戻れない`); await visit(document.querySelector('#app .home')); await frames(3); } } return out; };
for (const [name, file] of [['全部入り版', 'all-in-one.html'], ['Web版', 'web/index.html']]) {
  const open = async () => { const c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(), errs = [], net = []; p.on('pageerror', e => errs.push(e.message)); p.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) net.push(r.url()); }); await p.goto(pathToFileURL(path.join(base, file)).href); return { c, p, errs, net }; };
  { const { c, p, errs, net } = await open(), r = await p.evaluate(trip, [FLOW, false]); say(`${name} ヒントと解答の開閉（4教材）`, r.filter(x => !x.ok).map(x => `${x.id} ${x.t} 書き換え${x.n}回`), r.length); await p.click('a[href$="m1-sine-rule"]'); await p.waitForSelector('#app .fig svg'); const q = await p.evaluate(show); say(`${name} 図で確かめる（往復のあと）`, q && q.ok ? [] : [JSON.stringify(q)], 1, ` ${q ? q.want : ''}`); say(`${name} 往復中の例外・外部通信`, [...errs, ...net], errs.length + net.length); await c.close(); }
  { const { c, p, errs } = await open(), ids = published(), r = await p.evaluate(trip, [ids, false]); say(`${name} 全${ids.length}教材を続けて往復`, r.filter(x => !x.ok).map(x => `${x.id} ${x.t} 書き換え${x.n}回`), r.length); say(`${name} 全教材の往復中の例外`, errs, errs.length); await c.close(); }
  { const { c, p, errs } = await open(); const r = await p.evaluate(quick, FLOW); await p.waitForTimeout(300); say(`${name} 動きの途中で一覧へ戻る（20回）`, r, 20); say(`${name} 動きの途中で戻ったときの例外`, errs, errs.length); await c.close(); }
}
for (const id of FLOW) { const c = await b.newContext(), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(pathToFileURL(path.join(base, id, 'index.html')).href); const r = await p.evaluate(trip, [[id], true]), q = await p.evaluate(show); say(`個別版 ${id}`, [...r.filter(x => !x.ok).map(x => `${x.t} 書き換え${x.n}回`), ...(q && !q.ok ? [JSON.stringify(q)] : []), ...errs], r.length + (q ? 1 : 0)); await c.close(); }
await b.close(); console.log(bad ? `要確認 ${bad}件` : '問題なし'); process.exit(bad ? 1 : 0);
