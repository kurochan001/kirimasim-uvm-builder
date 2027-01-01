# 困ったとき

[ホーム](../README.ja.md) · [生成仕様](spec.ja.md) · [テストベンチの読み方](testbench.ja.md)

ツールを使う前に、[オープンソースツールと認められた用途](OPEN_SOURCE_TOOLS.ja.md)で、期待値の根拠にできる範囲や利用条件を確認してください。

表示されたメッセージから、確認することを探せます。`counter` は DUT 名、`counter_test` はテスト名の例です。

[ブラウザ](#ブラウザ) · [必要なもの](#タスクごとに必要なもの) · [Generate](#uvm-generate) · [Prepare](#uvm-prepare) · [Run](#uvm-run) · [最初に集める情報](#最初に集める情報)

## ブラウザ

| 状況 | 原因と対処 |
| --- | --- |
| 「雛形をダウンロード」を押せない | 入力エラーがあります。設定欄の下に出る理由を直すと、プレビューも戻ります。使える名前は[生成仕様](spec.ja.md#使える名前)にあります |
| 「予約語・内部名は使用できません」と出る | SystemVerilog の予約語、`uvm_` で始まる名前、キットのファイルと重なる名前（`constraints` など）は使えません |
| 「UVM のクラスが持つメソッドと同じ名前」と出る | テスト名が `run` や `check` などと重なっています。`run_test1` のように、後ろに語を足してください |
| 波形出力を選べない | FST は kirimasim を選んだときだけ使えます |
| チェックリストの印が消えた | 設定を変えると解除されます。残す場合は、変更前に「MD 保存」を使います |
| 展開したフォルダーに `.vscode` がない | 先頭が `.` のフォルダーは、初期設定では表示されないことがあります。`ls -a` で確認し、ZIP の中身をまとめて移動してください |

## タスクごとに必要なもの

止まったタスクの列を見て、足りないものがないか確かめます。kirimasim を使う場合の表です。

| 必要なもの | Generate | Prepare | Run |
| --- | :-: | :-: | :-: |
| Python 3.12 以降 | ○ | ○ | ○ |
| 検証案件（`counter_uvm`） | なければ作る | ○ | ○ |
| Git とテンプレートのクローン | 案件を作るとき | — | — |
| kirimasim | — | ○ | ○ |
| openpyxl、et-xmlfile | — | ○ | — |
| UVM 2020.3.2 | — | なければ取得 | ○ |
| ネットワーク | — | UVM を取得するとき | — |

## UVM: Generate

![案件があれば検査し、なければテンプレートから作る。APPLY の入力後に、既存ファイルを上書きせずに追加する](generate.ja.svg)

| メッセージ | 原因と対処 |
| --- | --- |
| `Python 3.12 or later is required` | 古い `python3` が使われています。表示されたパスを確認し、Python 3.12 以降が先に見つかるシェルから VS Code を起動します。macOS に最初から入っている `python3` は古い場合があります |
| `Create counter_uvm in VS Code or clone the template to ...` | 隣に案件もテンプレートもありません。どちらかを用意します |
| `dv.py create failed with exit code ...` | 直前に表示された JSON の `errors` を読みます。`TEMPLATE_INVALID` は、テンプレートを GitHub の ZIP で取得したときにも出ます。`git clone` したものを使ってください。`TEMPLATE_CHANGED` は、プレビュー後にテンプレートが変わったことを示します。最初からやり直します |
| `Expected a matching kirimasim project.` | 隣の `counter_uvm` は、同じ名前の案件ではありません。`project.toml` の `name` と `role` を確認します |
| `Refusing existing or redirected path: ...` | 追加先に同じ名前のファイルかリンクがあります。既存の変更を守るために停止しました。差分を確認し、不要なら移動してから再実行します |
| `Cancelled.` | `APPLY` 以外が入力されました。何も変わっていません |

追加の途中でディスク不足などが起きると、一部のファイルだけが残ることがあります。その場合は次の実行が `Refusing existing` で止まります。画面に出た `Added` の行を手がかりに、残ったファイルを移動してからやり直してください。

## UVM: Prepare

![準備したシェルから code で起動すると設定が 3 つのタスクに伝わる。設定のない環境から起動すると伝わらない](environment.ja.svg)

| 状況 | 原因と対処 |
| --- | --- |
| 作業ディレクトリが見つからない | 案件がまだありません。先に `UVM: Generate` を実行します |
| `uvm-2020.3.2.tar.gz has SHA-256 ..., and the release has ...` | 取得した内容が正規の配布ファイルと違うため、使わずに停止しました。Accellera のサイトがファイルの代わりに HTML を返すことがあります。時間をおいて再実行するか、ブラウザで取得したファイルを[手動で渡します](spec.ja.md#オフラインでの準備) |
| `MISSING kirimasim ... set KIRIMASIM or PATH` | VS Code のタスクに `KIRIMASIM` が伝わっていません。VS Code をすべて閉じ、設定したシェルから `code` で起動します |
| `MISSING openpyxl`、`MISSING et-xmlfile` | テンプレートの `requirements.txt` のパッケージがありません。仮想環境に入れ、その仮想環境を有効にしたシェルから VS Code を起動します。シミュレーションの実行だけなら不要なので、`UVM: Run` へ進むこともできます |
| `DIFFERS uvm` | `UVM_HOME` の UVM が 2020.3.2 の配布ファイルと違います。意図した版でなければ `unset UVM_HOME` とします |
| `not found` の行がある | フォーマル検証や回帰などの追加ツールです。このキットでは使いません |

`doctor` は最後に `0 problem(s)` と表示すれば合格です。

## UVM: Run

![前回の結果、ツールの不足、コンパイルエラー、不合格の順に、端末の表示で見分ける](triage.ja.svg)

端末から `dv.py sim` を実行した場合は、終了コードでも見分けられます。

| 終了コード | 意味 | 次に見るもの |
| ---: | --- | --- |
| 0 | 合格 | `run.json` |
| 1 | 不合格、またはコンパイルエラー | 端末の表示、`run.json` か `build.log` |
| 2 | オプションの誤り | 端末の表示 |
| 3 | ツールやライブラリがなく、実行していない | `python3 scripts/dv.py doctor` |

| 状況 | 原因と対処 |
| --- | --- |
| `Save the prior run and move it before retrying.` | 前回の結果が `work/counter_test_1` に残っています。フォルダーを移動するか、端末から別の `--out` を指定します |
| `dv.py: not run: kirimasim is not found` | `KIRIMASIM` が未設定です。Prepare の表を確認します |
| `dv.py: not run: the UVM release is not here` | UVM を取得していないか、`UVM_HOME` が誤っています。`src/uvm_pkg.sv` があるディレクトリを指定します |
| `the build counter failed with exit code ...` | コンパイルエラーです。続く数行と `work/build/counter/build.log` を読みます |
| `FAIL counter_test` | `run.json` の `reasons` を読み、`run.log` の最初の `UVM_ERROR` を探します。`CHECK` なら番号、期待値、実際の値が出ています |
| 結果は合格だが `waves.fst` がない | 波形出力が無効です。`--waves` を付けて別の出力先に実行します |
| Xcelium や VCS で終了コードが 0 なのに結果が怪しい | UVM のエラーが終了コードに反映されない場合があります。`run.log` の UVM 集計で `UVM_ERROR` と `UVM_FATAL` が 0 件であることを確認します |

不合格を再現するときは、同じシードに `--waves` を付けて別の出力先に実行します。

```sh
python3 scripts/dv.py sim --file tb/builder.toml --test counter_test --seed 1 --waves --out work/debug
```

## 最初に集める情報

原因が分からないときは、案件のルートで次を実行し、結果を手元に残してから調べます。

```sh
python3 --version
git -C ../kirimasim-uvm-template rev-parse HEAD
"$KIRIMASIM" --version
python3 scripts/dv.py doctor
```

ビルダー側の問題なら、[Issue](https://github.com/kurochan001/kirimasim-uvm-builder/issues) に設定値、上の出力、`run.json` を添えてください。`run.log` と `result.json` には作業ディレクトリのパスが含まれます。公開前に確認してください。
