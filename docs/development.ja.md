# ビルダーの内部構成と変更手順

[ホーム](../README.ja.md) · [生成仕様](spec.ja.md) · [検証記録](verification.ja.md) · [開発計画](PLAN.ja.md) · [引き継ぎ](../HANDOFF.ja.md)

ビルダー本体を変更する人向けの説明です。生成されたキットの使い方は[ホーム](../README.ja.md)にあります。

## ビルドと試験

![src の 5 ファイルを build.py が standalone.html にまとめ、3 種類の試験がその HTML を対象にする](build.ja.svg)

| コマンド | 必要なもの | 確かめること |
| --- | --- | --- |
| `make standalone` | Python 3.12 以降 | `src/` から `dist/standalone.html` を作る |
| `make check` | 上に加えて Node.js（22 系は 22.24.0 以降、24 系は 24.24.0 以降、または 26.15.0 以降）、Bash | HTML が `src/` と一致すること、入力検査、24 通りの ZIP、`generate.py` の追加、拒否、エラー表示 |
| `make ui` | Python と Chrome か Chromium | 画面の入力、エラー、タブ、コピー、チェックリスト、ダウンロード、リセット |
| `make integration TEMPLATE=...` | `make check` の環境、`KIRIMASIM`、`UVM_HOME`、テンプレートの Git クローン | 6 条件の実シミュレーションと、Make からの再現 |
| `make pages` | Python | 配信用の `dist/pages/index.html` を作る |

`make ui` は `google-chrome`、`chromium` などを PATH から探します。別の場所にある場合は `CHROME` に実行ファイルを指定します。外部への接続は止めた状態で動かします。

変更した場所に応じて、次の試験を実行します。

| 変更した場所 | `make standalone` | `make check` | `make ui` | `make integration` |
| --- | :-: | :-: | :-: | :-: |
| `src/builder.js` | ○ | ○ | ○ | ○ |
| `src/app.js`、`src/index.html`、`src/app.css` | ○ | ○ | ○ | — |
| `src/license.js`、`LICENSE` | ○ | ○ | ○ | — |
| `scripts/build.py` | ○ | ○ | ○ | — |
| `tests/generate.mjs`、`tests/check.py` | — | ○ | — | ○ |
| `tests/ui.js`、`tests/ui.py` | — | — | ○ | — |
| 文書と図だけ | — | — | — | — |

## ファイルと責務

| 場所 | 内容 |
| --- | --- |
| `src/index.html` | 画面の骨組みと入力欄。`id` は設定のキー（`top`、`dut`、`seed` など）を兼ねる |
| `src/app.css` | 明るい配色、暗い配色、画面幅ごとの配置 |
| `src/license.js` | ZIP に入れる `LICENSE` の写し。`scripts/build.py` が `LICENSE` との一致を確かめる |
| `src/builder.js` | 画面に依存しない処理。Node.js からも呼び出せる |
| `src/app.js` | 画面の状態、プレビュー、コピー、保存 |
| `scripts/build.py` | CSS と JavaScript を HTML に埋め込む |
| `tests/generate.mjs`、`tests/check.py` | `make check` と `make integration` |
| `tests/ui.js`、`tests/ui.py` | `make ui` |

`src/builder.js` の主な要素は次のとおりです。

| 名前 | 入力 | 出力 |
| --- | --- | --- |
| `designs` | なし | 回路ごとの名前、RTL の式、期待値の式、ランダム入力の上限 |
| `validate(c)` | 設定 | 欄ごとのエラー。空なら合格 |
| `notice` | なし | 生成ファイルの先頭に入れる著作権と SPDX の表記 |
| `generate(c, done)` | 設定と、印を付けた項目の番号 | `files`（パスと中身の組）、コマンド、画面に出す文章 |
| `installer(project, overlay)` | 案件名と追加するファイル | `generate.py` の中身 |
| `pack(entries)` | パスと中身の組 | 無圧縮 ZIP の `Blob` |

画面で入力が変わるたびに、`update()` が `validate`、`generate` の順に呼び、結果をまとめて描き直します。プレビューとダウンロードは同じ `files` を使うので、内容が食い違うことはありません。

![入力の変更を検査し、合格なら全ファイルを作り直す。プレビュー、文書、ZIP は同じ files を使う](update.ja.svg)

| 画面の状態（`src/app.js`） | 内容 | 変わるとき |
| --- | --- | --- |
| `cfg` | 入力欄の値 | 入力の変更、リセット |
| `model` | `generate` の結果。エラーがあると `null` | 入力の変更、チェックの操作 |
| `done` | 印を付けたチェック項目の番号 | チェックの操作。入力を変えると空になる |
| `active`、`repo` | 開いているタブと、引き継ぎ先のリポジトリ | タブの操作、リセット |
| `selected`、`closed` | 表示中のファイルと、折りたたんだフォルダー | 一覧の操作、リセット。名前を変えると `selected` も追従する |
| `format` | 実行手順のコマンド（`dv.py` か Make） | 切り替えの操作、リセット |

## 回路を追加する

1. `src/builder.js` の `designs` に項目を足します。入力と出力は 8 ビットで、クロックとリセットは共通です。
2. 同じファイルの `directed` に固定入力の式を足します。32 件で境界の値を通るようにします。
3. `src/index.html` の `template` に選択肢を足します。
4. `tests/check.py` の `samples()` に、期待値を Python で計算する式とランダム入力の上限を足します。生成側の式を写さず、仕様から書きます。
5. `tests/generate.mjs` と `tests/check.py` にある条件の数（24）を直します。
6. [テストベンチの読み方](testbench.ja.md#入力と期待値)と[生成仕様](spec.ja.md#回路の動作)の表に行を足します。
7. `make standalone`、`make check`、`make ui`、`make integration` の順に実行します。

## 変えるときに守ること

| 対象 | 理由 |
| --- | --- |
| `dist/standalone.html` を直接編集しない | 次の `make standalone` で失われ、`make check` が不一致として止まる |
| 外部のスクリプト、画像、フォントを読み込まない | オフラインで動くことが前提。`tests/generate.mjs` が検査する |
| 生成ファイルの著作権と SPDX の表記を残す | 利用者がライセンスを確認できるようにする。`tests/check.py` が検査する |
| `create/1` と `sim/1` の契約に従う | テンプレートと拡張機能が同じ形式を使う |
| `generate.py` のプレビュー、計画 ID の照合、排他作成を残す | 既存の案件を壊さないため |
| 日本語版と英語版の README の手順をそろえる | 片方だけ古くなるのを防ぐ |

## CI

[ci.yml](../.github/workflows/ci.yml) は main へのプッシュと PR で、2 つのジョブを実行します。

![1 つ目のジョブは生成と画面を検査し、2 つ目は UVM を取得して実シミュレーションを行う](ci.ja.svg)

| ジョブ | 内容 |
| --- | --- |
| Offline generator and ZIPs | `make check`、`make ui`、`make pages` |
| Real UVM and Make replay | 固定した版の kirimasim とテンプレートで `make integration` |

UVM は Accellera から取得し、SHA-256 を照合してキャッシュします。Accellera が配布ファイルの代わりに HTML を返して 3 回とも取得できないときは、GitHub の公式リリース 2020.3.1（コミットで固定）に切り替え、警告とジョブの概要に実際の版を残します。2020.3.2 で確認できたかどうかは、ジョブの概要で判断してください。

## 図を直す

図は手で編集できる SVG です。次のファイルを変えたら、対応する図と本文も確認してください。

| 図 | 使う文書 | 元になるもの |
| --- | --- | --- |
| `workflow.svg`、`workflow.ja.svg` | README | 利用の流れ |
| `screen.svg`、`screen.ja.svg` | README | `src/index.html` の配置と名前 |
| `testbench.svg`、`testbench.ja.svg` | README、テストベンチの読み方 | 生成される `tb/` の構成 |
| `timing.ja.svg`、`latency.ja.svg` | テストベンチの読み方 | テストクラスの駆動と照合 |
| `stimulus.ja.svg` | テストベンチの読み方 | `directed` の式と実行ログ |
| `layout.ja.svg`、`create.ja.svg` | 生成仕様 | ZIP の中身、`installer`、`create/1` |
| `generate.ja.svg` | 困ったとき | `installer` |
| `environment.ja.svg`、`triage.ja.svg` | 困ったとき | 生成されるタスク、`dv.py` の表示 |
| `build.ja.svg`、`update.ja.svg` | この文書 | `scripts/build.py`、`src/app.js` |
| `ci.ja.svg` | この文書 | `.github/workflows/ci.yml` |
| `matrix.ja.svg` | 検証記録 | `tests/generate.mjs`、`tests/check.py` |

- 幅は 1020、背景は `#f4f7fc` にそろえます。背景を塗るので、GitHub の暗い配色でも読めます。
- `<title>` と `<desc>`、本文の代替テキストで、図の結論が分かるようにします。
- 外部のフォントや画像は読み込みません。フォントの幅は環境で変わるので、箱の中の文字に余裕を残します。
