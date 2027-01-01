# kirimasim-uvm-builder

本プロジェクトの開発に AI を利用しています。人が仕様と変更の採否を判断します。[AI 開発方針](AI_POLICY.ja.md)

[English](README.md)

[単一 HTML 版](dist/standalone.html) · [テストベンチの読み方](docs/testbench.ja.md) · [困ったとき](docs/troubleshooting.ja.md) · [全文書](#文書)

[![CI](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml)
[![Offline HTML](https://img.shields.io/badge/HTML-offline-245fe5)](dist/standalone.html)
[![kirimasim 0.7.1](https://img.shields.io/badge/kirimasim-0.7.1-1f497d)](https://github.com/kurochan001/kirimasim/releases/tag/v0.7.1)
[![UVM 2020.3.2](https://img.shields.io/badge/UVM-2020.3.2-21734d)](docs/verification.ja.md)
[![License](https://img.shields.io/badge/license-Apache--2.0%20WITH%20LLVM--exception-44546a)](LICENSE)

### 商用シミュレータおよびその他の商用EDAツールの取り扱い

商用製品のライセンス契約では、リバースエンジニアリング、競合製品の開発を目的とした利用、比較・評価結果の公開などが制限されている場合があります。

本プロジェクトでは、ライセンス契約への抵触を防ぎ、開発の独立性と検証の再現性を確保するため、個々の製品のライセンス条件にかかわらず、以下の行為を禁止します。

- 本プロジェクトの開発・調査・比較・検証を目的として、商用シミュレータやその他の商用EDAツールを実行すること
- これらの製品との動作・性能・実行結果の比較
- リバースエンジニアリングや内部動作の調査
- 上記の行為を第三者に依頼すること
- これらの製品の出力や診断情報を利用・投稿すること

第三者が取得した結果や、匿名化した抜粋・要約も禁止の対象です。ファイルの添付や外部リンクによる共有も禁止します。

実装や検証の根拠には、公開された規格・仕様、自作の最小再現例、解析解、独立した参照モデル、[プロジェクトが認めたオープンソースツール](docs/OPEN_SOURCE_TOOLS.ja.md)を使用してください。

## プロジェクトの概要

ブラウザで小さな回路を選び、RTL、期待値を照合する UVM テスト、VS Code タスクを含む ZIP を作ります。入力した名前やシードは、コマンド、README、チェックリスト、Claude Code 向けの作業指示にも反映されます。

![ZIP の生成とローカルでの実行](docs/workflow.ja.svg)

## 生成できる回路

どれも 8 ビット入力・8 ビット出力の同期回路で、固定入力 32 件を照合します。「制約付きランダム検証」をオンにすると、ランダム入力 64 件が続きます。

| 回路 | 動作 | 固定入力で確かめること | ランダム入力の範囲 |
| --- | --- | --- | --- |
| カウンタ | 入力値を毎クロック加算 | 255 から 0 への桁あふれ | 0 〜 15 |
| レジスタ | bit 7 が 1 のとき下位 7 ビットを書き込み | 書き込みと保持 | 0 〜 239 |
| 加算器 | 上位 4 ビットと下位 4 ビットを加算 | 0 + 0 と 15 + 15 | 0 〜 223 |

![テストクラスが仮想インターフェースを通して DUT を動かし、結果を照合する](docs/testbench.ja.svg)

各ファイルの役割、タイミング、自分の回路への替え方は[テストベンチの読み方](docs/testbench.ja.md)にあります。

## まず試す

1. [dist/standalone.html](dist/standalone.html) を GitHub の「Download raw file」で保存し、PC のブラウザで開きます。リポジトリを取得した場合はファイルを直接開けます。
2. 初期設定のカウンタで「制約付きランダム検証」を切り替えます。オンにすると `tb/constraints.svh` が加わり、固定 32 件に続いて 64 件を生成します。
3. 「雛形をダウンロード」で `counter_kit.zip` を保存し、`.vscode` を含めて展開します。画面のチェックは手動記録です。条件変更で解除されるため必要なら先に「MD 保存」を使います。

![左で環境を設定し、右のタブで内容を確かめ、右上のボタンで ZIP を保存する](docs/screen.ja.svg)

| 番号 | 場所 | できること |
| ---: | --- | --- |
| 1 | 環境設定 | 回路、名前、シミュレータ、シード、ランダム検証、波形を選ぶ。「リセット」で初期設定に戻る |
| 2 | タブ | 「ファイル構成」「実行手順」「README」「チェックリスト」「引き継ぎ」を切り替える |
| 3 | ファイルの一覧 | ZIP に入るファイルを選ぶ |
| 4 | プレビュー | 選んだファイルの中身を確かめ、コピーする。全画面でも表示できる |
| 5 | 雛形をダウンロード | ZIP を保存する。入力エラーがある間は押せない |
| 6 | 使い方、配色 | 操作の説明を開く。明るい配色と暗い配色を切り替える |

ここまでネットワーク、AI サービス、Web サーバーは不要です。外部資料へのリンクを開くと通信が発生します。

## VS Code で実行する

| 用意するもの | 条件 |
| --- | --- |
| OS | Linux x86-64（glibc 2.38 以降）、Apple シリコンの macOS 14 以降、Windows の WSL2 |
| VS Code | デスクトップ版 1.90 以降と [kirimasim-vscode](https://github.com/kurochan001/kirimasim-vscode)。Windows ではツールとファイルを WSL2 側にそろえる |
| コマンド | Git、Bash、Python 3.12 以降 |
| [テンプレートのクローン](https://github.com/kurochan001/kirimasim-uvm-template) | `git clone` で取得したもの。GitHub の ZIP では案件を作れない |
| Python パッケージ | テンプレートの `requirements.txt`。ないと `UVM: Prepare` の `doctor` が不合格になる |
| kirimasim 0.7.1 | [セットアップの手順](https://github.com/kurochan001/kirimasim-uvm-template/blob/main/docs/learn/00-run-template.ja.md)に従う |

キットを展開した場所の隣にテンプレートのクローンを置いた場合、次のように準備します。VS Code のタスクは、起動元のシェルの `KIRIMASIM` と `python3` を引き継ぎます。

```sh
cd kirimasim-uvm-template
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install --require-hashes --only-binary :all: -r requirements.txt
export KIRIMASIM=/path/to/bin/kirimasim
code ../counter_kit
```

1. [kirimasim-vscode](https://github.com/kurochan001/kirimasim-vscode/blob/main/docs/uvm.ja.md) の「UVM プロジェクトを新規作成」で、`counter_kit` の隣に `counter_uvm` を作ります。別の方法として、同じ親に `kirimasim-uvm-template` のクローンを置けば、次のタスクから案件作成も行えます。
2. 展開した **counter_kit** を開きます。タスクの内容とクローンを確認し、「タスクの実行」で `UVM: Generate` を選びます。追加先を確認し `APPLY` と入力します。
3. 同じウィンドウから `UVM: Prepare`、`UVM: Run` の順に進めます。初回の UVM 取得には通信が必要です。オフライン環境では事前に UVM を配置し、[手動で準備](docs/spec.ja.md#オフラインでの準備)します。
4. `counter_uvm/work/counter_test_1/run.json` の `passed` と `run.log` を確認します。タスクを再実行する前に、既存の出力ディレクトリを移動してください。

| タスク | すること | 書き込む場所（案件の中） |
| --- | --- | --- |
| `UVM: Generate` | 案件がなければテンプレートから作り、RTL とテストを追加する | `rtl/`、`tb/` |
| `UVM: Prepare` | UVM を取得し、`doctor` でツールの版を確かめる | `third_party/uvm/` |
| `UVM: Run` | コンパイルして、選んだテストを 1 回実行する | `work/` |

途中で止まったときは、表示されたメッセージを[困ったとき](docs/troubleshooting.ja.md)で探せます。

生成した案件のルートから直接起動する場合も、出力先は実行ごとに分けます。

```sh
python3 scripts/dv.py sim --file tb/builder.toml --test counter_test --seed 1 --out work/first
make run FILE=tb/builder.toml TEST=counter_test SEED=1 OUT=work/replay
```

DUT 名を変えてもポートは自動解析されません。Xcelium と VCS の実行例は未検証です。

## 文書

[オープンソースツールと認められた用途](docs/OPEN_SOURCE_TOOLS.ja.md)

| 目的 | 文書 |
| --- | --- |
| 生成された RTL とテストの中身を知る、自分の回路に替える | [テストベンチの読み方](docs/testbench.ja.md) |
| エラーで止まった | [困ったとき](docs/troubleshooting.ja.md) |
| 入力の条件、ZIP の中身、テンプレートとの契約を調べる | [仕様・連携](docs/spec.ja.md) |
| どの環境で何を確かめたかを知る | [検証記録](docs/verification.ja.md) |
| ビルダー本体を変更する | [内部構成と変更手順](docs/development.ja.md) |
| 今後の予定を知る | [開発計画](docs/PLAN.ja.md) |
| Claude Code に作業を引き継ぐ | [引き継ぎ](HANDOFF.ja.md) |

## 開発

`src/` が編集元です。Node.js（22 系は 22.24.0 以降、24 系は 24.24.0 以降、または 26.15.0 以降）、Python 3.12 以降、Bash、GNU Make を使います。`make ui` には Chrome か Chromium も必要です。追加の npm パッケージは不要です。

```sh
make standalone
make check
make ui
make integration TEMPLATE=../kirimasim-uvm-template
make pages
```

結合試験には `KIRIMASIM` と `UVM_HOME` を設定します。`make pages` は配信用の `dist/pages/index.html` をローカルで作ります。GitHub Pages の公開設定と既存の Sites への配信は独立しています。構成と変更手順は[内部構成と変更手順](docs/development.ja.md)にあります。

## ライセンス

ビルダー本体も、生成される ZIP の中身も [Apache-2.0 WITH LLVM-exception](LICENSE) です。ZIP には `LICENSE` が入り、RTL、テスト、設定、`generate.py` の先頭に表記があります。
