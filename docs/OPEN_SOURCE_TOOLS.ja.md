# kirimasim-uvm-builder が認めているオープンソースツールと用途

[English](OPEN_SOURCE_TOOLS.md) · [README](../README.ja.md) · [AI 開発方針](../AI_POLICY.ja.md)

ブラウザ内で例題のプロジェクトを生成します。ZIP の内容を選択したテンプレートと回路に照らして確認します。例題の合格から利用者の設計の正しさは判断できません。

表では最低要件（≥）、固定版、動作確認例を区別します。ツールは記載した用途に限って使います。

| ツール | 認められている用途 | 利用条件と制限 | 根拠 |
| --- | --- | --- | --- |
| kirimasim-uvm-template | 生成したファイルを実行可能な UVM プロジェクトに組み込みます。 | テンプレートの版を記録し、コマンド実行前に展開したファイルを確認します。 | [README](../README.ja.md) · [ci.yml](../.github/workflows/ci.yml) |
| kirimasim、Accellera UVM | 連携例とその自己検査を実行します。 | シミュレータと実際の UVM の版を記録します。CI では指定した 2020.3.2 と代替の 2020.3.1 を区別します。 | [ci.yml](../.github/workflows/ci.yml) |
| Python ≥ 3.12、Node.js、Bash、GNU Make、Chromium | 単一 HTML の生成と、生成器・画面の検査を行います。 | Node.js は系列別の最低要件に従います。例題を使ってオフラインで検査し、非公開 RTL を外部に出しません。 | [Makefile](../Makefile) · [README](../README.ja.md) |

## 一覧にない用途とソースコードの扱い

一覧にないツールや用途は、名前、版、目的、根拠にしたい情報を添えて事前に[保守者に確認](https://github.com/kurochan001/kirimasim-uvm-builder/issues/new/choose)してください。CI で使用した実績だけで、出力を期待値の根拠にはできません。

ツールの実行許可はソースの閲覧や移植の許可を含みません。実装担当には GPL・LGPL のソースを渡しません。[商用 EDA ツールの制限と承認手順](../AI_POLICY.ja.md)に従ってください。
