// dist/ を作る：一覧、テーマごとのページ、全部入りの1ファイル
import fs from 'node:fs'; import path from 'node:path'; import { ROOT, read, load, published } from './lib.mjs';
const D = path.join(ROOT, process.env.OUT || 'dist'), ids = process.argv.slice(2).length ? process.argv.slice(2) : published();
fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(path.join(D, 'assets/fonts'), { recursive: true });
const w = (p, s) => { fs.mkdirSync(path.dirname(path.join(D, p)), { recursive: true }); fs.writeFileSync(path.join(D, p), s); };
const fonts = fs.readdirSync(path.join(ROOT, 'vendor/katex/fonts'));
let kcss = read('vendor/katex/katex.min.css').replace(/,url\([^)]*\.(woff|ttf)\) format\("(woff|truetype)"\)/g, '');
kcss = kcss.replace(/@font-face\{[^}]*\}/g, f => { const m = f.match(/fonts\/([\w-]+\.woff2)/); return m && fonts.includes(m[1]) ? f : ''; });
for (const f of fonts) fs.copyFileSync(path.join(ROOT, 'vendor/katex/fonts', f), path.join(D, 'assets/fonts', f));
w('assets/katex.css', kcss); w('assets/katex.js', read('vendor/katex/katex.min.js')); w('assets/KATEX-LICENSE.txt', read('vendor/katex/LICENSE'));
w('assets/style.css', read('src/common/style.css')); w('assets/core.js', read('src/common/core.js'));
const code = id => `${read(`src/themes/${id}/math.js`)}\n${read(`src/themes/${id}/view.js`)}`;
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline' file:; style-src 'self' 'unsafe-inline' file:; font-src 'self' data: file:; img-src 'self' data: file:">`;
const head = (t, d) => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${CSP}<title>${t}</title><meta name="description" content="${d}">`;
const { MA } = ids.length ? load(...ids) : { MA: null }; const strip = s => s.replace(/\$([^$]+)\$/g, (_, t) => t.replace(/\\\w+|[{}]/g, ''));
const thumb = t => { const s = MA.fix(t, { ...MA.initState(t), ...(t.thumb || {}) }); return MA.render(t, t.thumbPlot || 0, s, 300, 190, 15, true).svg().replace('role="img"', 'aria-hidden="true"').replace(/ width="300" height="190"/, ''); };
const index = (href, tool) => { const g = MA ? MA.SUBJ.map(([k, n]) => [k, n, ids.map(i => MA.themes[i]).filter(t => t.subject === k)]).filter(x => x[2].length) : [];
  return `<div class="index"><h1>高校数学 動く図の教材</h1><p>スライダーや点を動かすと、図と式が一緒に変わります。各画面に発問例・解説・練習問題があります。</p>${tool && fs.existsSync(path.join(ROOT, 'src/tools/figure/app.js')) ? `<a class="toolcard" href="${tool}"><b>図形ツール</b><span>図の中の三角形を長さや角度ごと取り出す・補助線や内接円を書き込む・PDFや画像から図を取り込む</span></a>` : ''}<nav class="jump">${g.map(([k, n, l]) => `<a class="s${k}" href="#sub-${k}">${n}（${l.length}）</a>`).join('')}</nav>${g.map(([k, n, l]) => `<h2 id="sub-${k}"><span class="sb s${k}">${n}</span></h2><div class="cards">${l.map(t => `<a class="card" href="${href(t.id)}">${thumb(t)}<b>${t.title}</b><span>${t.unit}</span></a>`).join('')}</div>`).join('')}</div>`; };
for (const id of ids) { const t = MA.themes[id]; w(`${id}/index.html`, `${head(`${t.title}｜${MA.subjName(t.subject)}`, strip(t.lead).replace(/"/g, ''))}<link rel="stylesheet" href="../assets/katex.css"><link rel="stylesheet" href="../assets/style.css"></head><body><div id="app"></div><script src="../assets/katex.js"></script><script src="../assets/core.js"></script><script>${code(id).replace(/<\/script/g, '<\\/script')}\nMA.boot({id:'${id}',home:'../index.html'});</script></body></html>`); }
w('index.html', `${head('高校数学 動く図の教材', '高校数学の授業用に、値を動かすと図が変わる教材の一覧')}<link rel="stylesheet" href="assets/style.css"></head><body>${index(i => `${i}/index.html`, 'tools/figure/index.html')}</body></html>`);
const b64 = kcss.replace(/url\(fonts\/([\w-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'vendor/katex/fonts', f)).toString('base64')})`);
const js = s => `<script>${s.replace(/<\/script/g, '<\\/script')}</script>`;
w('all-in-one.html', `${head('高校数学 動く図の教材', '全テーマが入った1ファイル版')}<style>${b64}</style><style>${read('src/common/style.css')}</style></head><body><div id="list">${index(i => `#/${i}`)}</div><div id="app" hidden></div>${js(read('vendor/katex/katex.min.js'))}${js(read('src/common/core.js'))}${js(ids.map(code).join('\n'))}<script>MA.boot({});</script></body></html>`);
// 図形ツール：フォルダ版と1ファイル版（figure-tool.html）。PDFを読む部品とCMapも同梱し、通信しない
const F = 'src/tools/figure', has = f => fs.existsSync(path.join(ROOT, F, f)); let tool = '';
if (has('app.js')) {
  const cm = fs.readdirSync(path.join(ROOT, 'vendor/pdfjs/cmaps')), cmaps = `globalThis.PDF_CMAPS={${cm.map(f => `${JSON.stringify(f.replace('.bcmap', ''))}:"${fs.readFileSync(path.join(ROOT, 'vendor/pdfjs/cmaps', f)).toString('base64')}"`).join(',')}};`;
  const parts = [['katex.js', read('vendor/katex/katex.min.js')], ['core.js', read('src/common/core.js')], ['pdf.js', read('vendor/pdfjs/pdf.min.js')], ['pdf.worker.js', read('vendor/pdfjs/pdf.worker.min.js')], ['cmaps.js', cmaps], ...['model.js', 'import.js', 'import-ui.js', 'app.js'].filter(has).map(f => [f, read(`${F}/${f}`)])];
  const css = has('style.css') ? read(`${F}/style.css`) : '', sample = has('samples') ? fs.readdirSync(path.join(ROOT, F, 'samples')) : [], csp = head('図形ツール｜取り出す・書き込む・取り込む', '図形問題の図から三角形などを取り出し、補助線や長さを書き込み、PDFから図を取り込む').replace("img-src 'self' data: file:", "img-src 'self' data: blob: file:").replace("font-src 'self' data: file:", "font-src 'self' data: blob: file:; worker-src 'none'");
  for (const [n, c] of parts) w(`tools/figure/${n}`, c); w('tools/figure/style.css', css); for (const f of sample) { fs.mkdirSync(path.join(D, 'tools/figure/samples'), { recursive: true }); fs.copyFileSync(path.join(ROOT, F, 'samples', f), path.join(D, 'tools/figure/samples', f)); } w('tools/figure/PDFJS-LICENSE.txt', read('vendor/pdfjs/LICENSE'));
  w('tools/figure/index.html', `${csp}<link rel="stylesheet" href="../../assets/katex.css"><link rel="stylesheet" href="../../assets/style.css"><link rel="stylesheet" href="style.css"></head><body class="figure-tool"><div id="app"></div>${parts.map(([n]) => `<script src="${n}"></script>`).join('')}<script>FigApp.boot(document.getElementById('app'),{home:'../../index.html'});</script></body></html>`);
  w('figure-tool.html', `${csp}<style>${b64}</style><style>${read('src/common/style.css')}\n${css}</style></head><body class="figure-tool"><div id="app"></div>${parts.map(([, c]) => js(c)).join('')}<script>FigApp.boot(document.getElementById('app'),{home:''});</script></body></html>`); tool = `、図形ツール figure-tool.html ${Math.round(fs.statSync(path.join(D, 'figure-tool.html')).size / 1024)}KB`;
}
console.log(`ビルド成功: ${ids.length}テーマ → ${path.relative(ROOT, D)}/（一覧 index.html、全部入り all-in-one.html ${Math.round(fs.statSync(path.join(D, 'all-in-one.html')).size / 1024)}KB${tool}）`);
