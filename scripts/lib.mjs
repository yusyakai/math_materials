// ビルドと検査で共有する読み込み処理
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const THEMES = path.join(ROOT, 'src/themes');
export const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
export const themeIds = () => fs.readdirSync(THEMES).filter(d => fs.existsSync(path.join(THEMES, d, 'view.js'))).sort();
/** 一覧に載せるテーマ（検査に合格したもの）。順番もこのファイルで決める */
export const published = () => JSON.parse(read('src/published.json'));
/** ブラウザなしで core・math.js・view.js を読み込み、{MA, t, m} を返す */
export function load(...ids) {
  const ctx = vm.createContext({ console, URLSearchParams }); const run = p => vm.runInContext(read(p), ctx, { filename: p });
  run('vendor/katex/katex.min.js'); ctx.katex = ctx.katex || vm.runInContext('this.katex', ctx); run('src/common/core.js');
  for (const id of ids) { run(`src/themes/${id}/math.js`); run(`src/themes/${id}/view.js`); }
  return { MA: ctx.MA, t: ctx.MA.themes[ids[0]], m: ctx.MA.math[ids[0]] };
}
