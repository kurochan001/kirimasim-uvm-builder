# 検証記録

[ホーム](../README.ja.md) · [連携仕様](spec.ja.md) · [テストコード](../tests/check.py)

2026年12月24日、Linux x86-64、Python 3.12.16、Node.js 24.24.0 で確認しました。実行には [テンプレートの 1f7377a](https://github.com/kurochan001/kirimasim-uvm-template/commit/1f7377a7775c5b635ce525cd62d85350350363e7)、kirimasim 0.7.1（e7a1e0c8ec14）、Accellera UVM 2020.3.2 を使いました。配布アーカイブの SHA-256 はテンプレートの指定と一致しました。

## 生成試験

`make check` は単一 HTML と編集元の一致を検査し、HTML に埋め込んだ生成処理を Node.js で呼び出します。3 回路 × ランダム有無 × 4 条件（kirimasim の波形有無、Xcelium、VCS）の 24 通りが合格しました。

- ZIP の CRC、パス、13 または 14 ファイルの構成
- テスト名、制約、コマンド、タスク JSON、実行シェルの構文
- TOML のファイル参照、README、チェックリスト、2 種類の引き継ぎ資料
- 生成を取り消した場合、案件名の不一致、シンボリックリンク、既存の編集内容の保護

## 実シミュレーション

`KIRIMASIM` と `UVM_HOME` を設定し、`make integration TEMPLATE=../kirimasim-uvm-template` を実行しました。各条件で実際のクローンから新しい案件を作り、シード 42 で dv.py を起動しました。同じシードを GNU Make から再実行しました。

| 回路 | 固定のみ | 固定＋制約付きランダム | Make での再現 |
| --- | ---: | ---: | --- |
| カウンタ | 32 件合格 | 96 件合格 | 両方一致 |
| レジスタ | 32 件合格 | 96 件合格 | 両方一致 |
| 加算器 | 32 件合格 | 96 件合格 | 両方一致 |

初回 6 実行と再現 6 実行で、各 run.json の passed、テスト名、シードを確認しました。SAMPLE 全件を Python でも再計算し、入力、結果、順番を比較しました。初回は空でない waves.fst があり、波形を無効にした再現時にはありませんでした。

kirimasim のビルドログには UVM ライブラリ内のエスケープ文字と表示書式に関する警告がありました。波形の内容の目視確認、実際の VS Code ウィンドウからのタスク起動、Xcelium と VCS の実行は未確認です。
