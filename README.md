# みえる字幕

話した言葉が、その場で受講生のスマホに大きな文字で出るWebアプリです。
耳の聞こえない方がセミナーに参加できるように作りました。インストール不要、ブラウザで開くだけ。

**アプリ：** https://maesato333.github.io/mieru-jimaku/

- 講師：「🎤 話す人」→ QRコードを見せる →「▶ 字幕スタート」
- 受講生：QRコードを読むだけ

使い方の詳細は [docs/つかいかた.md](docs/つかいかた.md)、開発の引き継ぎは [docs/引き継ぎ資料.md](docs/引き継ぎ資料.md) を見てください。

## ファイル
- `index.html` … 公開されるアプリ本体（ライブラリ埋め込み済み・1ファイル完結）
- `src/app.src.html` … 編集用の元ファイル。`cd src && npm i && node build.js` で `index.html` を作り直す
- `src/e2e-test.js` … Playwrightでの動作確認スクリプト（ローカルのPeerJSサーバーを使用）
