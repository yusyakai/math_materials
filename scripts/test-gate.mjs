// commit 前の検査。全テストを走らせ、失敗なら終了コード1。
// テストは作業フォルダの中身を読むので、前回合格したときと1文字も変わっていなければ結果を使い回す（1テーマずつ続けて commit するため）
import { spawnSync } from 'node:child_process'; import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './lib.mjs';
const h = crypto.createHash('sha256'); const walk = p => { const s = fs.statSync(p); if (s.isDirectory()) fs.readdirSync(p).sort().forEach(f => walk(path.join(p, f))); else h.update(p).update(fs.readFileSync(p)); };
for (const d of ['src', 'tests', 'scripts', 'vendor', 'package.json']) walk(path.join(ROOT, d));
const k = h.digest('hex'), f = path.join(ROOT, '.git/tests-passed'); if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === k) { console.log('前回の合格から変更なし'); process.exit(0); }
const env = { ...process.env }; for (const e in env) if (/^GIT_/.test(e) || e === 'THEME') delete env[e];
const r = spawnSync('npm', ['test', '--silent'], { cwd: ROOT, encoding: 'utf8', env }); if (r.status !== 0) { console.error((r.stdout + r.stderr).slice(-3000)); process.exit(1); } fs.writeFileSync(f, k); console.log('全テスト合格');
