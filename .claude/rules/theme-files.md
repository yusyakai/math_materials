---
paths:
  - "src/themes/**"
---
# テーマのファイルの書き方

## 3つのファイル
- `math.js`：`MA.math['ID'] = (() => { ... return { ... }; })();` 計算だけ。DOMも表示文も書かない
- `view.js`：`(() => { const { C, num, poly } = MA, M = MA.math['ID']; MA.define({ ... }); })();` `document` に触れない
- `test.mjs`：`import { load } from '../../../scripts/lib.mjs'; const { m, t, MA } = load('ID');`

## MA.define の項目
| 項目 | 内容 |
|---|---|
| `id, subject, unit, title, lead` | subject は `'1','A','2','B','3','C'`。title は文字だけ、20字くらいまで。lead は1文 |
| `params` | 下の「操作」 |
| `plots` | `[{ title, ratio, view, draw(g,s), handles(s,g), when(s) }]` 1〜2枚。ratio はスマホでの 高さ÷幅（1枚 .8〜1、2枚 .55〜.75） |
| `layout` | 図が2枚のときPCで `'row'`（横並び）か `'col'`（縦並び） |
| `formula(s)` | いまの式。`'$...$'` を含む文字列 |
| `readout(s)` | `[[見出し, 値, 色], ...]` 5行まで |
| `cases(s)` | `[{ when, then, on }]`、または `{ groups:[{ title, items }] }`。on は常にちょうど1つ。場合分けのないテーマでは省略 |
| `questions` | 3〜4個 `{ q, a, set, show }`。set は「図をこの状態にする」、show は答えの中の「図で確かめる」 |
| `explain` | 解説のHTML（h3, p, ul, table） |
| `exercises` | 4〜5問 `{ level:'基本'/'標準'/'発展', q, hint, a, show }` |
| `normalize(s)` | 値どうしの制約があるとき、直す差分を返す（省略可） |
| `thumb, thumbPlot` | 一覧の小さい絵に使う状態と図の番号（省略可） |

## 操作（params）
- スライダー `{ key, label:'$a$', name:'a', min, max, step, init, marks:[0,1] または [[0.5,'½']], show:v=>TeX, when:s=>真偽 }`。marks には境目の値を置く。境目が必ず目盛りに乗る step にする
- 選択 `{ key, type:'choice', label, init, options:[[値,'表示'],...], onset:(値,s)=>({他の値}) }`
- 切替 `{ key, type:'toggle', label, init:false }`
- 図の点を直接動かす：`handles:(s,g)=>[{ x, y, name, move:(x,y,s)=>({ a: x }) }]`。スライダーでも同じ操作ができるようにしておく

## 作図 g（座標は数学の座標。メソッドはつなげて書ける）
`view: { x:[最小,最大], y:[最小,最大], equal:true }`。equal は縦横の目盛をそろえる（円・図形・ベクトルでは必須）。`pad:[上,右,下,左]`px。
- 下地：`g.grid({step:[1,1]})` `g.axes({x:'x',y:'y',xticks,yticks,origin})`（ticks は `true/false/[[値,'文字'],...]`。例 `[[Math.PI/2,'\\frac{π}{2}']]`）`g.vband(a,b,{fill,fop})`
- 線：`g.fn(f,{from,to,color,w,dash,n})` `g.param(t=>[x,y],{from,to,fill,fop})` `g.seg(p,q,o)` `g.line(p,q,o)`（枠いっぱい）`g.vline(x,o)` `g.hline(y,o)` `g.arrow(p,q,{color,w})` `g.poly([点...],{fill,fop,close,color})` `g.rect(x,y,w,h,o)` `g.circle([x,y],r,o)` `g.arc([x,y],r,t0,t1,o)` `g.angle(頂点,p,q,{label,right,r})` `g.drop(x,y,{color,x:false})`（軸へ破線）
- 塗り：`g.area(f,g,a,b,{fill,fop})`
- 点と文字：`g.pt(x,y,{label,color,r,open,dir,bold})` `g.text(x,y,'文字',{color,size,bold,dir})`。どちらも重なりを避けて自動で置く。固定したいときだけ `{fixed:true,anchor:'l'|'m'|'r',dx,dy}`（dx,dy は px）
- 答えになる部分：`g.secret(g => { ... })` の中で描いた線・点・文字は、「結果をかくす」を押すと図からも消える。文字1つなら `g.text(..., { secret:true })`。発問の答えが図の数値や印から読めるときに使う
- 図の文字で使える記法：`_{1}` `^{2}` `\\frac{a}{2}` `\\sqrt{3}` `\\vec{a}` `\\bar{x}`。小文字は斜体、大文字は立体に自動でなる。`$` は書かない
- 文字の大きさは `g.fs`(px)、`g.u` は線の太さの倍率。画面座標は `g.X(x) g.Y(y)`、枠は `g.x0 g.x1 g.y0 g.y1`
- 立体：`const p = MA.cam(横角, 仰角)` → `p([x,y,z])` が `[u, v, 奥行き]`。u,v を図の座標に使う

## 文章と数
- 文中の数式は `$...$`（KaTeX）。view.js の文字列では `\\frac` のように `\` を重ねる。不等号は `\\leqq \\geqq`、日本の教科書の表記に合わせる。ベクトルは `\\vec{a}`、`\\overrightarrow{AB}`、組合せは `{}_n\\mathrm{C}_r`、点の名前は `\\mathrm{P}`
- 数の表示は `num(v,桁)`、分数は `MA.frac(v)`、`MA.sqrtTex(12)`→2√3、多項式は `poly([1,-2,3])`、符号つき `MA.signed(v)`、`MA.shift('x',p)`→x-p
- 色は意味で使う：`C.main` 主役、`C.max` 最大・注目、`C.min` 最小・対比、`C.sub` 補助の対象、`C.accent` 角・動かす点、`C.gold` 定義域・範囲、`C.gray` 補助線。色だけで区別せず、名前か線の種類も変える
- 人の名前や実在の商品名は使わない
