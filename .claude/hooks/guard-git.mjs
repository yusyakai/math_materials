// Claude Code の PreToolUse フック：git push を常に拒否し、テストに失敗しているときの git commit を拒否する（終了コード2で拒否）
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
let s = ''; for await (const c of process.stdin) s += c;
const cmd = (JSON.parse(s || '{}').tool_input?.command || ''), git = String.raw`\bgit\b(?:\s+(?:-[cC]\s+\S+|--?[\w-]+(?:=\S+)?))*\s+`;
const deny = m => { console.error(m); process.exit(2); };
if (new RegExp(git + 'push\\b').test(cmd)) deny('git push はこのプロジェクトでは禁止です。');
if (new RegExp(git + 'commit\\b').test(cmd)) {
  if (/--no-verify|\s-n\b|core\.hooksPath/.test(cmd)) deny('検査を飛ばす commit は禁止です。');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), r = spawnSync('node', ['scripts/test-gate.mjs'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) deny('テストが失敗しているので commit を拒否しました。\n' + (r.stdout + r.stderr).slice(-3000));
}
