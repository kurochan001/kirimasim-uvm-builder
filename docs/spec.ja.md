# 生成仕様とリポジトリ間の連携

[ホーム](../README.ja.md) · [テストベンチの読み方](testbench.ja.md) · [困ったとき](troubleshooting.ja.md) · [試験](verification.ja.md) · [計画](PLAN.ja.md)

## ブラウザで決める内容

| 入力 | 条件と出力 |
| --- | --- |
| テンプレート | 下表の回路を選びます。初期の DUT 名とテスト名は、利用者が変更するまで選択に追従します。 |
| トップモジュール名 | `tb/<top>.sv` と build.top、scope の `<top>.u_dut` に反映します。 |
| DUT 名 | `rtl/<dut>.sv`、案件名 `<dut>_uvm`、ZIP 名 `<dut>_kit.zip` に使います。 |
| テスト名 | `tb/tests/<test>.svh`、テストクラス、run_test と実行引数に使います。 |
| シード | 1 〜 2147483647 の十進整数です。先頭の 0 は認めません。 |
| 制約付きランダム | 有効時のみ `tb/constraints.svh` を出力し、32 件の後で randomize を 64 回呼びます。 |
| シミュレータ | kirimasim では dv.py と GNU Make を選べます。Xcelium と VCS は直接起動する参考コマンドです。 |
| 波形 | kirimasim でのみ FST を選択できます。ほかのツールに切り替えるとオフになります。 |

名前は半角英字かアンダースコアで始まる英数字とアンダースコアの 1 〜 64 文字です。DUT は先頭を英小文字、以降を英小文字、数字、アンダースコアに限定します。エラー時は出力を停止します。

| 使えない名前 | 例 | 理由 |
| --- | --- | --- |
| SystemVerilog の予約語 | `end`、`logic` | 識別子にできない |
| `uvm_` で始まる名前、`run_test` | `uvm_test` | UVM の名前と紛れる |
| キットの内部名（大小文字を区別しない） | `builder_if`、`builder_pkg`、`stimulus_item`、`constraints`、`uvm_macros` | `include` が別のファイルを読み、コンパイルできなくなる |
| テスト名だけの制限。UVM のクラスが持つメソッドと同じ名前 | `run`、`check`、`build_phase` | テストクラスが自分の型を参照できない |
| ほかの欄と同じ名前（大小文字を区別しない） | `counter` と `Counter` | macOS などでファイル名が重なる |

| 回路 | 入力 | 動作 | ランダム時の入力範囲 |
| --- | --- | --- | --- |
| カウンタ | step | 8 ビットで累積。固定入力で 255 から 0 への遷移を確認 | 0 〜 15 |
| レジスタ | data_in | bit 7 が 1 のとき下位 7 ビットを書き込み、0 のとき保持 | 0 〜 239 |
| 加算器 | operands | 上位と下位の 4 ビットを加算して 8 ビットで出力 | 0 〜 223 |

周期は 10 ns、リセットは同期・アクティブ Low です。立ち下がりで入力を駆動し、次の立ち下がりで結果を照合します。テストが virtual interface に直接アクセスします。独立したドライバ、モニタ、スコアボード、機能カバレッジは含みません。構成図、波形、固定入力の一覧は[テストベンチの読み方](testbench.ja.md)にあります。

## ZIP と生成先の境界

![検証キットの 8 ファイルを、テンプレートから作った検証案件に追加する](layout.ja.svg)

| 位置 | 内容 |
| --- | --- |
| キットから案件に追加 | `rtl/<dut>.sv`、`tb/<top>.sv`、`tb/builder_if.sv`、`tb/builder_pkg.sv`、`tb/stimulus_item.svh`、`tb/tests/<test>.svh`、`tb/builder.toml`、有効時の `tb/constraints.svh` |
| キットに残るもの | `generate.py`、`.vscode/tasks.json`、`LICENSE`、`README.md`、`CHECKLIST.md`、`handoff/kirimasim-vscode.md`、`handoff/kirimasim-uvm-template.md` |
| テンプレートが用意 | `project.toml`、`scripts/dv.py`、`Makefile`、共通ライブラリなど |

生成物のライセンスは `Apache-2.0 WITH LLVM-exception` です。全文はキットの `LICENSE` にあり、案件に追加するファイルと `generate.py` の先頭には著作権と SPDX の表記が入ります。案件にはテンプレートから同じ `LICENSE` が入るので、キットからは追加しません。UVM ライブラリとシミュレータは ZIP に含みません。

初期設定なら `counter_kit`、`counter_uvm`、`kirimasim-uvm-template` を同じ親ディレクトリに置きます。拡張機能で既に案件を作成していれば、生成時のテンプレートの場所は自由です。

1. `kirimasim-vscode` の New UVM Project は名前と出力先を受け取り、案件を作成します。フォームの追加項目は ZIP 経由で渡します。
2. 案件がない場合は `generate.py` が隣のクローンで `dv.py create --json` をプレビューします。表示した計画に同意すると `--expect-plan-id` と `--apply` を渡します。契約は [create/1](https://github.com/kurochan001/kirimasim-uvm-template/blob/main/schemas/create-1.schema.json) です。
3. 案件の role、name、schema、dv.py と追加先を検査します。判断の流れは[困ったときの図](troubleshooting.ja.md#uvm-generate)にあります。衝突や出力先のシンボリックリンクは拒否し、各ファイルを排他作成します。途中で書き込みに失敗すると追加済みファイルが残り得ます。復旧時は差分を確認してください。
4. `tb/builder.toml` は [sim/1 の記述例](https://github.com/kurochan001/kirimasim-uvm-template/blob/main/tests/reuse/sim.toml) と同じ形式です。`--file` または `FILE=` で指定し、既存の `tb/sim.toml` を保ちます。
5. 実行タスクはキットから隣の案件に作業場所を移します。出力先が存在する場合は停止します。CLI は別の出力先を明示してください。

## オフラインでの準備

ネットワークを利用できる環境で、対象 OS 用の kirimasim と UVM の配布ファイル、`requirements.txt` の Python パッケージ、Git 履歴を含むテンプレートをそろえます。配布元とハッシュはテンプレートの `tools.lock.json` を参照します。生成済み案件のルートで次を実行します。

```sh
export KIRIMASIM=/path/to/bin/kirimasim
python3 scripts/dv.py fetch-uvm --archive /path/to/uvm.tar.gz
python3 scripts/dv.py doctor
```

`UVM_HOME` で既存の UVM ルートを指定する場合、`src/uvm_pkg.sv` があることを確認します。通信を避ける場合は `UVM: Prepare` を省き、手動で doctor を実行します。ブラウザで ZIP を作るだけならこれらのツールは不要です。
