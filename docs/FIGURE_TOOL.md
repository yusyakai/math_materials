# 図形ツールの設計
図形問題の図を、①注目する部分だけ長さ・角度ごと取り出す ②補助線・長さ・内接円などを計算で正確に書き込む ③模試・テストのPDF（や画像）から取り込んで①②を使う、の1画面のツール。`dist/tools/figure/index.html`。テーマと同じく外部通信なし・`file://` でも動く・PC投影とスマホの両方。

## ファイル（`src/tools/figure/`）
| ファイル | 役割 | DOM |
|---|---|---|
| `model.js` | 図の形式、作図の計算、取り出し。`globalThis.Fig` | 使わない |
| `app.js` `style.css` | 画面と操作。`globalThis.FigApp.boot(el)` | 使う |
| `import.js` | PDFの線・文字、画像の線を読み取り、図の形式へ直す。`globalThis.FigImport` | 使わない（画素の配列と pdf.js の結果を受け取る） |
| `import-ui.js` | 取り込みの画面（ページ選び→範囲指定→確認・なぞって修正）。`FigImport.open({ onDone })` | 使う |
| `*.test.mjs` | 検査 | |
どれも `(function(root){...})(globalThis)` の普通のスクリプト（ESモジュールにしない）。

## 図の形式（model.js・import.js の共通の約束）
座標は左下が原点・y が上向き。取り込んだ図は長い辺が 100 になるように拡大縮小する。
```js
{ v: 1, title: '',
  points:  [{ id:'p1', name:'A', x, y,            // 自由な点
              def?: { type, of:[id...], k? } }],  // def があれば、ほかの点から計算で決まる点
  segs:    [{ id:'s1', a:'p1', b:'p2', style:'solid'|'dash'|'aux', color?, ext? }], // ext:true は直線として両側へのばす
  circles: [{ id:'c1', o:'p5', r?, through?:'p1', arc?:[t0,t1], style, def?:{type:'incircle'|'circum', of:[a,b,c]} }],
  labels:  [{ id:'l1', kind:'len',   a:'p1', b:'p2', text:'5' },     // 長さ（a-b の間）
            { id:'l2', kind:'angle', v:'p2', a:'p1', b:'p3', text:'60°' },   // 角 a-v-b
            { id:'l3', kind:'right', v, a, b },  { id:'l4', kind:'tick', a, b, n:1 },   // 直角の印、等しい長さの印
            { id:'l5', kind:'para', a, b, n:1 }, { id:'l6', kind:'eqang', v, a, b, n:1 }, // 平行の印、等しい角の印
            { id:'l7', kind:'text', x, y, text }],                    // そのほかの文字
  bg?: { src:'data:image/png;base64,...', x, y, w, h, op } }          // 下絵（取り込み元の画像）
```
線分 a-b の途中にほかの点が乗っていてよい（A-D-B と並ぶとき、segs は A-B の1本でも、A-D・D-B でもよい）。model.js 側がどちらも同じに扱う。

追加の任意項目：labels に `meas:true`（図から測った値）と `ox, oy`（文字を手で動かした位置）。`points.def.type` は mid, foot, inter, onseg, bisfoot, incenter, circum, centroid, ortho, linecircle, touch, para, reflect, perp, oncirc など（一覧は model.js）。知らない項目は `Fig.normalize` が落とす。

## 取り込みの約束
`FigImport.open({ onDone(fig){} })` は、最後に上の形式の図を1つ返す。自動で読めなかったものは空のまま返し、画面で直せる。実在の模試の紙面・図・文章は、リポジトリにも見本にもテストにも入れない。見本のPDFは自作する。
