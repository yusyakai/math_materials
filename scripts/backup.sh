#!/bin/sh
# 履歴とビルド結果の控えを、引数のフォルダへ保存する
set -e
cd "$(dirname "$0")/.."; D="$1"; [ -n "$D" ] || { echo '保存先を指定してください'; exit 1; }
mkdir -p "$D"; git bundle create /tmp/math-app.bundle --all 2>/dev/null; cp /tmp/math-app.bundle "$D/math-app.bundle"
npm run -s build; cp dist/all-in-one.html "$D/all-in-one.html"
