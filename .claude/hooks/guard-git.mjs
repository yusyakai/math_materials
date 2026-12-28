// Claude Code の PreToolUse フック：yusyakai/math_materials 以外への git push を拒否し、テストに失敗しているときの git commit を拒否する（終了コード2で拒否）
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
let s = ''; for await (const c of process.stdin) s += c;
const input = JSON.parse(s || '{}'), cmd = (input.tool_input?.command || ''), git = String.raw`\bgit\b(?:\s+(?:-[cC]\s+\S+|--?[\w-]+(?:=\S+)?))*\s+`;
const deny = m => { console.error(m); process.exit(2); };
// push：送り先を文字どおりに書いたものだけ通す（git push [-u] <origin か URL> <枝>）。送り先は .githooks/pre-push がもう一度確かめる
const OK = /^(?:https:\/\/github\.com\/|git@github\.com:)yusyakai\/math_materials(?:\.git)?$/;
for (const m of cmd.matchAll(new RegExp(git + 'push\\b([^;&|\\n]*)', 'g'))) {
  if (/--no-verify|core\.hooksPath|pushurl|insteadOf/i.test(cmd)) deny('検査を飛ばす push は禁止です。');
  const to = m[1].replace(/\s\d?>+\s*\S+/g, '').trim().split(/\s+/).filter(a => a !== '-u' && a !== '--set-upstream')[0] || '';
  const url = OK.test(to) ? to : /^[\w-]+$/.test(to) ? spawnSync('git', ['remote', 'get-url', '--push', '--all', to], { cwd: input.cwd || process.cwd(), encoding: 'utf8' }).stdout.trim() : '';
  if (!OK.test(url)) deny('git push の先は yusyakai/math_materials だけです（git push -u origin main の形で書く）。');
}
if (new RegExp(git + 'commit\\b').test(cmd)) {
  if (/--no-verify|\s-n\b|core\.hooksPath/.test(cmd)) deny('検査を飛ばす commit は禁止です。');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), r = spawnSync('node', ['scripts/test-gate.mjs'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) deny('テストが失敗しているので commit を拒否しました。\n' + (r.stdout + r.stderr).slice(-3000));
}
