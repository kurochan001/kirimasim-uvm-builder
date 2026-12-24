# Claude Code への引き継ぎ

[利用手順](README.ja.md) · [仕様](docs/spec.ja.md) · [内部構成と変更手順](docs/development.ja.md) · [試験記録](docs/verification.ja.md) · [今後の候補](docs/PLAN.ja.md)

## 現在の構成

- `src/index.html` と `src/app.css` が日本語 UI、`src/app.js` がプレビュー、コピー、ダウンロード、チェックの状態を管理します。
- `src/builder.js` の validate、generate、installer、pack が入力検査、ファイル生成、Python スクリプトの構成、ZIP 化を担当します。
- `scripts/build.py` がスタイルと 3 本のスクリプト（`license.js`、`builder.js`、`app.js`）を埋め込みます。`license.js` は ZIP に入れる `LICENSE` の写しで、内容が違うとビルドが止まります。単一 HTML を直接編集すると再生成時に失われます。
- 生成 ZIP 内の `handoff/` には、選択した回路の条件を含む拡張機能用とテンプレート用の依頼文があります。この文書はビルダー本体の開発用です。

## 次の作業に使える依頼文

> AGENTS.md と docs/spec.ja.md を読み、まず make check で現状を確認してください。VS Code で「UVM プロジェクトを新規作成」から始め、キット側の Generate、Prepare、Run を順に実行できるかを検証してください。空白を含むパス、プレビュー取消、出力先の衝突、同一シードでの再現を含めます。実行できた OS と未確認の OS を分け、問題があれば最小の再現手順と回帰テストを追加してください。関連リポジトリの変更が必要なら対象と契約案を提示してください。

## 確認方法

```sh
make standalone
make check
make ui
make integration TEMPLATE=../kirimasim-uvm-template
git diff --check
```

オフライン試験には追加の npm パッケージは不要です。`make ui` には Chrome か Chromium を使います。結合試験では信頼できるテンプレートの Git クローン、実行可能な KIRIMASIM、src/uvm_pkg.sv を含む UVM_HOME が必要です。成果物の生成、シミュレーションの合否、外部への配信を分けて報告してください。
