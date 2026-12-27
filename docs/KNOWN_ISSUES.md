# 既知の弱点と、まだ確かめていないこと（12/28 時点）

## 確かめていないこと
- 本物のスマホ（iPhone・Android）、Safari、Firefox。画面の確認は Chromium をスマホの幅（390×844）とPCの幅（1366×768、1920×1080）にして行った。
- 本物の模試・テストのPDF、TeX（dvipdfmx）で作ったPDF、実際のスキャナーやスマホで撮った紙面。取り込みの確認は自作のPDFと画像だけ。
- Claude Code のフックが、このフォルダで開いたときに自動で読み込まれること。命令を直接渡して拒否されることと、git 自身のフックが拒否することは確認した。
- 「結果をかくす」にした画面は、直したあとは一部のテーマだけ目で見た。

## 図形ツール
- スキャンや写真の文字（長さ・角度）は読み取らない。先生が押して入力する。
- 円・直線以外の曲線、写真の遠近のゆがみ、輪郭線に変換された文字は扱えない。
- 図が混み合うと、角度の文字が線に重なることがある。「動かす」で文字を動かす。
- 「角を入れる」で、小さい図だと隣の角が選ばれることがある。

## テーマ（12/28 問題文を最初にした形で見直し）
| テーマ | 弱点 |
|---|---|
| m3-sinx-x, m3-inverse, m2-trig-compose, m1-sine-rule, m3-revolution | スマホでは、主なスライダーが最初の画面の下端ぎりぎりになる |
| m2-cubic-roots, mC-st-region | スマホでは、問題を選ぶボタンが2段になる |
| mA-ceva-menelaus, mC-dot, mC-polar-conic, m3-sinx-x, mB-confidence | スマホでは、問題文が4行になる |
| mB-normal | 正規分布表は画面にない。教科書の表を使う |
| mA-conditional | 「結果をかくす」を押しても、下の帯の割合は図で見える（数値は出ない） |
| m2-locus | 「通った所だけ」でも、結果の欄に軌跡の式が出る。予想させるときは「結果をかくす」を使う |
| m3-concavity | 変曲点の座標は「凹凸で色分けし、極値と変曲点を示す」を入れたときだけ出る |
| mC-dot | 成分で表す式は、要点と練習問題だけで扱う |
| m1-correlation | x を「2倍して3を足す」にしても、スライダーの P の x はもとの値のまま |
| mB-binomial, m3-riemann の k, mA-repeated-trials の並び, mC-roots-unity の k, mB-geometric-sum の打ち消した組 | スライダーの途中で値が止まる（n などで上限が決まるため） |
| mB-confidence | m をぎりぎり含む区間と含まない区間は、色と破線だけで見分ける |
| mC-conics | c=0 では F と F' が重なる（円になる場合として扱う） |
| mB-sigma-square | スマホで n=7 にすると、数字が小さい |
| mA-cube-section, m2-tangent, mA-power-point, mA-inscribed-angle | 点が近づく値では、点の名前が線やほかの文字に近づく |
| m1-cosine-rule, m1-sine-rule, mC-polar-curves | PCで図の上下に余白が残る |
