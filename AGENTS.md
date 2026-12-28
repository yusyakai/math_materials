# Codex への案内
このリポジトリは、Claude Code と Codex の2つで作る。決まりは両方で同じものを使い、ここには Codex だけに要ることを書く。

## 始める前に
1. `git fetch origin` で最新を取り、`origin/main` から作業ブランチ `codex/<内容>` を作る。
2. 一度だけ設定する：`git config core.hooksPath .githooks`、`git config user.name "unknown"`、`git config user.email "unknown@example.invalid"`。公開のリポジトリなので、本名とメールアドレスを履歴に入れない。
3. 次のファイルを**自分で開いて読む**（自動では読み込まれない）。
   - いつも：`CLAUDE.md`（構成・実行・共通の決まり）
   - `src/themes/` を作る・直すとき：`.claude/rules/theme-files.md`（書き方の決まり）と `.claude/skills/build-theme/SKILL.md`（手順）
   - 図形ツールを直すとき：`docs/FIGURE_TOOL.md`
   - 今までの決定を変えそうなとき：`docs/DECISIONS.md`（先生の指示とその理由）
   - レビューするとき：`docs/reviews/README.md`

## Claude Code とぶつからない分け方
- `main` へ直接 push せず、Pull Request を出す。種類の違う仕事（教材づくり、共通部品、図形ツール）は、ブランチと Pull Request を分ける。
- 新しい教材は、`docs/TASKS.md` の「未着手」から選び、`src/themes/<ID>/` の中だけを変える。一覧（`src/published.json`）、`docs/TASKS.md`、`docs/tasks.json` は、取り込むときに Claude Code が更新する。
- 手順にある「git には触らない」は、`main` と一覧の話。作業ブランチへの commit と Pull Request はしてよい。
- 共通部品（`src/common/`、`tests/`、`scripts/`）は全テーマに効く。変えるときは `npm test` と `node scripts/roundtrip.mjs` の結果を書く。
- 先生が保留にしているもの（いまは `m1-boxplot` の問題と図）は、頼まれるまで変えない。

## 教材をまとめて作るとき
- **1教材＝1 commit**。1つの commit に、ほかの教材や共通のファイルの変更を混ぜない。取り込むときに、合格した教材の commit だけを1つずつ選ぶため。あとから直すときは、その教材だけの commit を足す。
- 1つ目ができたら push して Draft の Pull Request を出し、そのあとは1教材ごとに push する。全部終わったら Draft を外す。Pull Request を出せない環境なら、push だけして、書く内容を最後の報告に載せる。
- 1教材ごとに、手順の検査を全部通してから次へ進む。始める前に決まりと見本を読み直し、前の教材の形をそのまま写さない。
- 3回直しても検査に通らない教材は保留にし、フォルダを commit しないで、理由を Pull Request に書いて次へ進む。テストを緩めたり消したりしない。
- 迷ったら、決まりと `docs/DECISIONS.md` に合う案を選び、選んだ理由を Pull Request に書いて進む。共通部品の変更や、保留中のものの変更が要ると分かったら、変えないで Pull Request に書く。

## Pull Request に書くこと
教材ごとに表の1行で、ID、commit、状態（完成・保留）、検算の方法、実行した検査と結果、残る弱点。ブラウザがなくて画面の検査（`shots.mjs`、`labels.mjs`、`roundtrip.mjs`）ができないときは、合格と書かず「画面は未確認」と書く。取り込む前に Claude Code が画面を確かめる。
