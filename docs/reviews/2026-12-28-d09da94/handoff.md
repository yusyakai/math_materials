# Claude Code への初回依頼

以下をそのまま渡せます。レビュー資料を置いたブランチで開始してください。

```text
高校数学「動く図の教材」の相互レビューを試します。
CLAUDE.md、docs/reviews/README.md、docs/reviews/2026-12-28-d09da94/codex.md を読み、
現在の HEAD とレビュー対象 d09da94 の差分を確認してください。
今回の実装対象は R01 だけです。他の指摘も妥当性を判断し、異論・保留理由を短く残してください。

1. npm run build 後、全部入り版と Web 版で下記の往復試験を実行し、修正前の結果を記録してください。
2. src/common/core.js の MA.mount と終了処理を調べ、同じ #app を再利用しても
   ヒント、解答、図で確かめるの各操作が1回だけ処理されるよう、最小の変更をしてください。
   マウント終了後に予約済みの draw が古い画面を更新する問題も同時に確認してください。
   再現しない場合は、版の差や既存修正を調べ、根拠なしにコードを変更しないでください。
3. ブラウザの回帰検査を追加してください。既存の scripts/shots.mjs の PW_DIR 運用を尊重し、
   通常の npm test にブラウザ依存を追加せず、教材の外部通信なし・個別版・1ファイル版を保ってください。
4. npm test、npm run build、往復試験を実施。未実行のものは理由とともに明記してください。
5. docs/reviews/2026-12-28-d09da94/claude.md に対象版、判断、変更ファイル、
   修正前後の結果と残件を書いてください。codex.md と生成物 docs/TASKS.md は編集しないでください。
この依頼だけでは push や PR 作成はしないでください。
```

## 往復試験

1. `dist/all-in-one.html` を一覧から開始。下の順に1ページ内で移動する。教材ごとに再読込すると再現しない。
2. `m1-quadratic-a` → 一覧 → `m1-root-location` → 一覧 → `m1-correlation` → 一覧 → `m1-sine-rule`。各教材の練習1で、ヒントと解答を順に押す。両方表示され、片方を閉じても他方が残り、もう一度閉じると両方消えること。`aria-expanded` と表示状態も一致させる。
3. 正弦定理の「図で確かめる」がある練習で解答を開き、図に戻る。現在のテーマの `show` の値が反映され、以前のテーマの描画・余分なスクロール・例外が発生しないこと。
4. `dist/web/index.html` でも同じ順を確認。個別版 `dist/m1-root-location/index.html` でも単独の開閉を試す。

### 反転の重複を検出する最小例

ビルド後に全部入り版または Web 版の一覧を新規に開き、以下をブラウザの実行コンテキストで評価する。Playwright の `page.evaluate` でも使える。1クリックで属性が書き換わった回数を記録するので、3回反転して見た目だけ正常な場合も判別できる。これは上の試験のうち開閉部分の補助。

```js
async () => {
  const results = [];
  const visit = async link => {
    const changed = new Promise(resolve =>
      window.addEventListener('hashchange', resolve, { once: true }));
    link.click();
    await changed;
  };
  for (const id of ['m1-quadratic-a', 'm1-root-location', 'm1-correlation', 'm1-sine-rule']) {
    await visit(document.querySelector('a[href="#/' + id + '"],a[href="#' + id + '"]'));
    for (const type of ['h', 'a', 'h', 'a']) {
      const button = document.querySelector('.pr .tg[data-t="' + type + '"]');
      const panel = button.parentElement.querySelector('.hb.' + type);
      const wasHidden = panel.hidden;
      const observer = new MutationObserver(() => {});
      observer.observe(panel, { attributeFilter: ['hidden'] });
      button.click();
      const changes = observer.takeRecords().length;
      observer.disconnect();
      const ok = changes === 1 && panel.hidden !== wasHidden &&
        button.getAttribute('aria-expanded') === String(!panel.hidden);
      results.push({ id, type, changes, ok });
    }
    await visit(document.querySelector('#app .home'));
  }
  return results;
}
```

Playwright では pageerror も記録し、一覧へ戻った後に描画を2フレーム以上待って例外がないことも確認する。合格は各版16操作すべてで `changes === 1` かつ `ok === true`。関数を直接コンソールで実行する場合は式全体を丸括弧で囲んで末尾に `()` を付ける。
