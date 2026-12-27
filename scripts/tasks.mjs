// docs/tasks.json（順番と保留の理由）と published.json から docs/TASKS.md を作る
import fs from 'node:fs'; import path from 'node:path'; import { ROOT, read, published } from './lib.mjs';
const T = JSON.parse(read('docs/tasks.json')), P = published(); let o = '# テーマの一覧と状態\n科目ごとに効果の高い順。効果は「動かして初めて気づくことがあるか」「教科書の二次元コード教材にあるか」「つまずきやすいか」で決めた。\n\n'; const sum = [];
for (const [k, l] of Object.entries(T)) { const st = x => P.includes(x[0]) ? '完成' : x[2] ? '保留' : '未着手', c = s => l.filter(x => st(x) === s).length; sum.push(`| ${k} | ${c('完成')} | ${c('保留')} | ${c('未着手')} |`); o += `## ${k}\n| 順 | テーマ | ID | 状態 |\n|---|---|---|---|\n${l.map((x, i) => `| ${i + 1} | ${x[1]} | ${x[0]} | ${st(x)}${x[2] ? '：' + x[2] : ''} |`).join('\n')}\n\n`; }
o = o.replace('\n\n## ', `\n\n| 科目 | 完成 | 保留 | 未着手 |\n|---|---|---|---|\n${sum.join('\n')}\n\n## `); o += `## 図形ツール（追加依頼）\n設計は docs/FIGURE_TOOL.md。状態は docs/tasks-tool.json に書く。\n\n| 機能 | 状態 | 確かめたこと・残ること |\n|---|---|---|\n${JSON.parse(read('docs/tasks-tool.json')).map(x => `| ${x.join(' | ')} |`).join('\n')}\n`;
fs.writeFileSync(path.join(ROOT, 'docs/TASKS.md'), o); console.log(['科目 | 完成 | 保留 | 未着手', ...sum].join('\n'));
