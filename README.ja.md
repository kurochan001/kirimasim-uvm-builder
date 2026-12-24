# kirimasim-uvm-builder

[English](README.md) · [単一 HTML 版](dist/standalone.html) · [仕様・連携](docs/spec.ja.md) · [試験結果](docs/verification.ja.md) · [開発計画](docs/PLAN.ja.md) · [引き継ぎ](HANDOFF.ja.md)

[![CI](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml)
[![Offline HTML](https://img.shields.io/badge/HTML-offline-245fe5)](dist/standalone.html)
[![kirimasim 0.7.1](https://img.shields.io/badge/kirimasim-0.7.1-1f497d)](https://github.com/kurochan001/kirimasim/releases/tag/v0.7.1)
[![UVM 2020.3.2](https://img.shields.io/badge/UVM-2020.3.2-21734d)](docs/verification.ja.md)
[![License](https://img.shields.io/badge/license-Apache--2.0%20WITH%20LLVM--exception-44546a)](LICENSE)

ブラウザで小さな回路を選び、RTL、期待値を照合する UVM テスト、VS Code タスクを含む ZIP を作ります。入力した名前やシードは、コマンド、README、チェックリスト、Claude Code 向けの作業指示にも反映されます。

![ZIP の生成とローカルでの実行](docs/workflow.ja.svg)

## まず試す

1. [dist/standalone.html](dist/standalone.html) を GitHub の「Download raw file」で保存し、PC のブラウザで開きます。リポジトリを取得した場合はファイルを直接開けます。
2. 初期設定のカウンタで「制約付きランダム検証」を切り替えます。オンにすると `tb/constraints.svh` が加わり、固定 32 件に続いて 64 件を生成します。
3. 「雛形をダウンロード」で `counter_kit.zip` を保存し、`.vscode` を含めて展開します。画面のチェックは手動記録です。条件変更で解除されるため必要なら先に「MD 保存」を使います。

ここまでネットワーク、AI サービス、Web サーバーは不要です。外部資料へのリンクを開くと通信が発生します。

## VS Code で実行する

VS Code デスクトップ版、Git、Python 3.12 以降、Bash と [テンプレートのクローン](https://github.com/kurochan001/kirimasim-uvm-template) を用意します。Windows ではツールとファイルを WSL2 側にそろえます。[シミュレータのセットアップ](https://github.com/kurochan001/kirimasim-uvm-template/blob/main/docs/learn/00-run-template.ja.md) に従い、`KIRIMASIM` を設定して VS Code を起動します。

1. [kirimasim-vscode](https://github.com/kurochan001/kirimasim-vscode/blob/main/docs/uvm.ja.md) の「UVM プロジェクトを新規作成」で、`counter_kit` の隣に `counter_uvm` を作ります。別の方法として、同じ親に `kirimasim-uvm-template` のクローンを置けば、次のタスクから案件作成も行えます。
2. 展開した **counter_kit** を開きます。タスクの内容とクローンを確認し、「タスクの実行」で `UVM: Generate` を選びます。追加先を確認し `APPLY` と入力します。
3. 同じウィンドウから `UVM: Prepare`、`UVM: Run` の順に進めます。初回の UVM 取得には通信が必要です。オフライン環境では事前に UVM を配置し、[手動で準備](docs/spec.ja.md)します。
4. `counter_uvm/work/counter_test_1/run.json` の `passed` と `run.log` を確認します。タスクを再実行する前に、既存の出力ディレクトリを移動してください。

生成した案件のルートから直接起動する場合も、出力先は実行ごとに分けます。

```sh
python3 scripts/dv.py sim --file tb/builder.toml --test counter_test --seed 1 --out work/first
make run FILE=tb/builder.toml TEST=counter_test SEED=1 OUT=work/replay
```

雛形はカウンタ、書き込みイネーブル付きレジスタ、加算器の 3 種類です。DUT 名を変えてもポートは自動解析されません。Xcelium と VCS の実行例は未検証です。

## 開発

`src/` が編集元です。Node.js 22 以降と Python 3.12、Bash、GNU Make を使います。追加の npm パッケージは不要です。

```sh
make standalone
make check
make integration TEMPLATE=../kirimasim-uvm-template
make pages
```

結合試験には `KIRIMASIM` と `UVM_HOME` を設定します。`make pages` は配信用の `dist/pages/index.html` をローカルで作ります。GitHub Pages の公開設定と既存の Sites への配信は独立しています。

[Apache-2.0 WITH LLVM-exception](LICENSE)
