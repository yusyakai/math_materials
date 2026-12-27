// commit 前の検査。失敗なら終了コード1。対象は一覧に載っているテーマと、いま commit しようとしているテーマ（制作途中のものは含めない）。
// テーマごとに「そのテーマのファイル＋共通部品＋共通検査」の中身が、前に合格したときと1文字も変わっていなければ結果を使い回す。
// 変わったテーマは、固有の検算と共通の全範囲検査を必ず走らせる。全部を最初から走らせるのは npm test
import { spawn, execFileSync } from 'node:child_process'; import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT, themeIds, published } from './lib.mjs';
const hash = (...ps) => { const h = crypto.createHash('sha256'); const walk = p => { const s = fs.statSync(p); if (s.isDirectory()) fs.readdirSync(p).sort().forEach(f => walk(path.join(p, f))); else h.update(p).update(fs.readFileSync(p)); }; ps.forEach(p => walk(path.join(ROOT, p))); return h.digest('hex'); };
const f = path.join(ROOT, '.git/tests-passed.json'), old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, base = hash('src/common', 'tests', 'scripts/lib.mjs', 'vendor'), staged = execFileSync('git', ['diff', '--cached', '--name-only'], { cwd: ROOT, encoding: 'utf8' }), ids = themeIds().filter(i => published().includes(i) || staged.includes(`src/themes/${i}/`)), now = {}; let bad = '';
const pub = published(); if (new Set(pub).size !== pub.length || pub.some(i => !ids.includes(i))) bad += 'published.json に重複か、存在しないテーマがある\n';
const env = { ...process.env }; for (const e in env) if (/^GIT_|^NODE_TEST/.test(e)) delete env[e];
const run = (args, E) => new Promise(r => { let o = ''; const p = spawn('node', args, { cwd: ROOT, env: { ...env, ...E } }); p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { o += d; }); p.on('close', c => r([c, o])); });
const todo = ids.filter(i => { now[i] = base + hash(`src/themes/${i}`); return old[i] !== now[i]; }), Q = todo.flatMap(i => [[i, ['--test', '--test-reporter=dot', `src/themes/${i}/test.mjs`]], [i, ['--test', '--test-reporter=dot', 'tests/sweep-0.test.mjs']]]);
// 図形ツールも同じ扱い（ツール本体・作図の共通部品・PDFの部品が変わったら走らせる）
if (fs.existsSync(path.join(ROOT, 'src/tools/figure/model.js'))) { const k = 'tool:figure'; now[k] = hash('src/tools/figure', 'src/common/core.js', 'vendor/pdfjs'); if (old[k] !== now[k]) { todo.push(k); for (const t of fs.readdirSync(path.join(ROOT, 'src/tools/figure')).filter(x => x.endsWith('.test.mjs'))) Q.unshift([k, ['--test', '--test-reporter=dot', `src/tools/figure/${t}`]]); } }
await Promise.all([0, 1, 2, 3].map(async () => { for (let q; (q = Q.shift());) { const [c, o] = await run(q[1], { THEME: q[0] }); if (c !== 0) { bad += `${q[0]}:\n${o.slice(-1500)}\n`; delete now[q[0]]; } } }));
fs.writeFileSync(f, JSON.stringify(now)); if (bad) { console.error(bad); process.exit(1); } console.log(`検査合格（今回走らせた ${todo.length}、前回から変更なし ${Object.keys(now).length - todo.length}）`);
