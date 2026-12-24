"use strict";
const designs = {
  counter: {
    name: "カウンタ",
    dut: "counter",
    desc: "入力値を毎クロック加算する 8 ビットカウンタ",
    rtl: "count + step",
    ref: "expected + item.data",
    input: "step",
    output: "count",
    limit: 15,
    check: "累積値と 255 から 0 への桁あふれを照合する",
  },
  register: {
    name: "レジスタ",
    dut: "data_reg",
    desc: "最上位ビットをイネーブルとする 7 ビットレジスタ",
    rtl: "data_in[7] ? {1'b0, data_in[6:0]} : data_out",
    ref: "item.data[7] ? {1'b0, item.data[6:0]} : expected",
    input: "data_in",
    output: "data_out",
    limit: 239,
    check: "書き込み時の更新と無効時の保持を照合する",
  },
  adder: {
    name: "加算器",
    dut: "adder",
    desc: "入力の上位と下位の 4 ビットを加算し、8 ビットで出力する加算器",
    rtl: "{4'b0, operands[7:4]} + {4'b0, operands[3:0]}",
    ref: "(item.data >> 4) + (item.data & 15)",
    input: "operands",
    output: "sum",
    limit: 223,
    check: "0 + 0 と 15 + 15 を含む加算結果を照合する",
  },
};
const reserved = new Set(
  "accept_on alias always always_comb always_ff always_latch and assert assign assume automatic before begin bind bins binsof bit break buf bufif0 bufif1 byte case casex casez cell chandle checker class clocking cmos config const constraint context continue cover covergroup coverpoint cross deassign default defparam design disable dist do edge else end endcase endchecker endclass endclocking endconfig endfunction endgenerate endgroup endinterface endmodule endpackage endprimitive endprogram endproperty endspecify endsequence endtable endtask enum event eventually expect export extends extern final first_match for force foreach forever fork forkjoin function generate genvar global highz0 highz1 if iff ifnone ignore_bins illegal_bins implements implies import incdir include initial inout input inside instance int integer interconnect interface intersect join join_any join_none large let liblist library local localparam logic longint macromodule matches medium modport module nand negedge nettype new nexttime nmos nor noshowcancelled not notif0 notif1 null or output package packed parameter pmos posedge primitive priority program property protected pull0 pull1 pulldown pullup pulsestyle_ondetect pulsestyle_onevent pure rand randc randcase randsequence rcmos real realtime ref reg reject_on release repeat restrict return rnmos rpmos rtran rtranif0 rtranif1 s_always s_eventually s_nexttime s_until s_until_with scalared sequence shortint shortreal showcancelled signed small soft solve specify specparam static string strong strong0 strong1 struct super supply0 supply1 sync_accept_on sync_reject_on table tagged task this throughout time timeprecision timeunit tran tranif0 tranif1 tri tri0 tri1 triand trior trireg type typedef union unique unique0 unsigned until until_with untyped use uwire var vectored virtual void wait wait_order wand weak weak0 weak1 while wildcard wire with within wor xnor xor run_test".split(
    " ",
  ),
);
// Files of the kit and of UVM. A test with such a name would shadow one of them in the include path.
// The comparison ignores case because the file system of macOS does by default.
const internal = new Set(["builder_pkg", "builder_if", "stimulus_item", "constraints", "uvm_macros"]);
// Methods that a test class inherits from UVM. With such a name the class cannot refer to itself.
const inherited =
  /^(build|check|clone|compare|connect|convert2string|copy|create|die|dropped|extract|flush|lookup|pack|print|raised|record|report|reseed|resume|run|sprint|suspend|unpack|end_of_elaboration|start_of_simulation|get_type|get_((full|type)_)?name|(build|connect|end_of_elaboration|start_of_simulation|run|extract|check|report|final|(pre_|post_)?(reset|configure|main|shutdown))_phase)$/;
function validate(c) {
  let errors = {};
  for (let k of ["top", "dut", "test"]) {
    if (!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(c[k]))
      errors[k] = "英字か _ で始まる半角英数字と _ を入力してください。";
    else if (
      reserved.has(c[k]) ||
      internal.has(c[k].toLowerCase()) ||
      c[k].startsWith("uvm_")
    )
      errors[k] = "予約語・内部名は使用できません。";
    else if (k === "test" && inherited.test(c[k]))
      errors[k] = "UVM のクラスが持つメソッドと同じ名前は使用できません。";
    else if (
      ["top", "dut", "test"].some((j) => k !== j && c[k].toLowerCase() === c[j].toLowerCase())
    )
      errors[k] = "ほかの名前と区別してください。";
  }
  if (!/^[a-z][a-z0-9_]*$/.test(c.dut))
    errors.dut = "小文字の英字で始まる英小文字・数字・_ を使用してください。";
  if (!/^[1-9]\d{0,9}$/.test(c.seed) || +c.seed > 2147483647)
    errors.seed = "1 〜 2147483647 の整数を入力してください。";
  return errors;
}
const notice = [
  "Copyright (c) 2026 The kirimasim-uvm-builder Authors",
  "SPDX-License-Identifier: Apache-2.0 WITH LLVM-exception",
];
function generate(c, done = []) {
  const { top, dut, test, seed, sim, random, waves, template } = c;
  const d = designs[template],
    project = dut + "_uvm",
    kit = dut + "_kit",
    native = sim === "kirimasim";
  const rtl = `rtl/${dut}.sv`,
    tb = `tb/${top}.sv`,
    intf = "tb/builder_if.sv",
    pkg = "tb/builder_pkg.sv",
    item = "tb/stimulus_item.svh",
    tc = `tb/tests/${test}.svh`;
  const runPath = `work/${test}_${seed}`,
    file = "tb/builder.toml",
    sources = [rtl, intf, pkg, tb];
  const files = {};
  files[rtl] = `\`timescale 1ns/1ps
module ${dut} (
  input  logic       clk,
  input  logic       rst_n,
  input  logic [7:0] ${d.input},
  output logic [7:0] ${d.output}
);
  always_ff @(posedge clk) begin
    if (!rst_n)
      ${d.output} <= '0;
    else
      ${d.output} <= ${d.rtl};
  end
endmodule
`;
  files[tb] = `\`timescale 1ns/1ps

module ${top};
  import uvm_pkg::*;
  import builder_pkg::*;

  // Clock and interface
  logic clk = 0;
  always #5 clk = ~clk;
  builder_if vif(clk);

  // Device under test
  ${dut} u_dut (
    .clk   (clk),
    .rst_n (vif.rst_n),
    .${d.input} (vif.data),
    .${d.output} (vif.result)
  );

  initial begin
    uvm_config_db#(virtual builder_if)::set(
      null, "uvm_test_top", "vif", vif
    );
    run_test("${test}");
  end
endmodule
`;
  files[intf] = `\`timescale 1ns/1ps
interface builder_if(input logic clk);
  logic rst_n = 0;
  logic [7:0] data = 0;
  logic [7:0] result;
endinterface
`;
  files[pkg] = `\`timescale 1ns/1ps
package builder_pkg;
  import uvm_pkg::*;
  \`include "uvm_macros.svh"
  \`include "stimulus_item.svh"
  \`include "${test}.svh"
endpackage
`;
  files[item] = `class stimulus_item extends uvm_sequence_item;
  \`uvm_object_utils(stimulus_item)
  ${random ? "rand " : ""}bit [7:0] data;
${
  random
    ? `  \`include "constraints.svh"
`
    : ""
}
  function new(string name = "stimulus_item");
    super.new(name);
  endfunction
endclass
`;
  if (random)
    files["tb/constraints.svh"] = `constraint legal_data {
  data inside {[0:${d.limit}]};
}
`;
  const directed =
    template === "counter"
      ? "((i < 17) ? 15 : (i == 17) ? 1 : i % 16)"
      : template === "register"
        ? "((i % 2) ? 8'h01 : (8'h80 | i))"
        : "((i == 0) ? 0 : (i == 1) ? 255 : i * 7)";
  files[tc] = `class ${test} extends uvm_test;
  \`uvm_component_utils(${test})
  virtual builder_if vif;

  function new(string name, uvm_component parent);
    super.new(name, parent);
  endfunction

  virtual function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual builder_if)::get(
          this, "", "vif", vif))
      \`uvm_fatal("CFG", "Missing interface")
  endfunction

  virtual task run_phase(uvm_phase phase);
    stimulus_item item;
    logic [7:0] expected;
    phase.raise_objection(this);
    item = stimulus_item::type_id::create("item");
    expected = 0;
    repeat (3) @(negedge vif.clk);
    if (vif.result !== 0)
      \`uvm_error("RESET", "Nonzero reset value")
    vif.rst_n = 1;
    for (int i = 0; i < ${random ? 96 : 32}; i++) begin
${
  random
    ? `      if (i >= 32) begin
        if (!item.randomize())
          \`uvm_fatal("RAND", "Randomization failed")
      end else`
    : ""
}
      ${random ? "  " : ""}item.data = ${directed};
      vif.data = item.data;
      expected = ${d.ref};
      @(negedge vif.clk);
      \`uvm_info("SAMPLE", $sformatf(
        "i=%0d data=%0d result=%0d",
        i, item.data, vif.result), UVM_LOW)
      if (vif.result !== expected)
        \`uvm_error("CHECK", $sformatf(
          "i=%0d expected=%0d actual=%0d",
          i, expected, vif.result))
    end
    phase.drop_objection(this);
  endtask
endclass
`;
  files[file] = `schema = "kirimasim-uvm-template.sim/1"

[[build]]
name = "${dut}"
top = "${top}"
include = ["tb", "tb/tests"]
files = [
${sources.map((s) => `  "${s}",`).join("\n")}
]
scope = "${top}.u_dut"

[[test]]
name = "${test}"
build = "${dut}"
kind = "uvm"
`;
  const overlay = Object.keys(files);
  const prepare = native
    ? ["python3 scripts/dv.py fetch-uvm", "python3 scripts/dv.py doctor"]
    : [sim === "VCS" ? "command -v vcs" : "command -v xrun"];
  const args = `-timescale=1ns/1ps +incdir+tb +incdir+tb/tests ${sources.join(" ")} -top ${top}`;
  const exec = native
    ? `python3 scripts/dv.py sim --file ${file} --test ${test} --seed ${seed}${waves ? " --waves" : ""} --out ${runPath}`
    : sim === "VCS"
      ? `vcs -full64 -sverilog -ntb_opts uvm-1.2 ${args} -o simv && ./simv +UVM_TESTNAME=${test} +ntb_random_seed=${seed} -l run.log`
      : `xrun -64bit -sv -uvm ${args.replace("-timescale=", "-timescale ")} +UVM_TESTNAME=${test} -svseed ${seed} -l run.log`;
  const make = `make run FILE=${file} TEST=${test} SEED=${seed}${waves ? " WAVES=1" : ""} OUT=${runPath}`;
  const path = "../" + project,
    clone =
      "git clone https://github.com/kurochan001/kirimasim-uvm-template.git ../kirimasim-uvm-template";
  // The tasks inherit KIRIMASIM and python3 from the shell that starts VS Code.
  const launch = native
    ? [
        "cd ../kirimasim-uvm-template",
        "python3 -m venv .venv",
        ". .venv/bin/activate",
        "python3 -m pip install --require-hashes --only-binary :all: -r requirements.txt",
        "export KIRIMASIM=/path/to/bin/kirimasim",
        "code ../" + kit,
      ].join("\n")
    : "";
  const launchNote =
    "Python パッケージを仮想環境に入れ、KIRIMASIM に実行ファイルの絶対パスを設定し、同じシェルから VS Code を起動します。パッケージがないと UVM: Prepare の doctor が不合格になります。";
  const command = "python3 generate.py",
    mode = random ? "固定 32 件と制約付きランダム 64 件" : "固定 32 件";
  const check = [
    `VS Code で ${project} の project.toml と scripts/dv.py を確認する`,
    `${top}.u_dut のポートが ${dut} の仕様と一致することを確認する`,
    `${sim} で ${test} をシード ${seed} で起動し、実行ログのテスト名を照合する`,
    `同期リセット中の出力が 0 であることを確認する`,
    d.check,
    ...(random
      ? [
          `ランダム 64 件の data が 0 〜 ${d.limit} に収まることを確認する`,
          `同じシード ${seed} で再実行し、SAMPLE の入力列が一致することを確認する`,
        ]
      : []),
    ...(waves ? [`${runPath}/waves.fst で clk と rst_n、出力を確認する`] : []),
    `SAMPLE が ${random ? 96 : 32} 件あり、UVM_ERROR と UVM_FATAL がともに 0 件であることを確認する`,
    ...(native ? [`${runPath}/run.json の passed が true であることを確認する`] : []),
  ];
  const setup = `VS Code の Kirimasim ビューで「プロジェクト」→「UVM プロジェクトを新規作成」を開きます。テンプレートのクローンを指定し、名前を ${project}、保存先を ${kit} の親フォルダーにします。プレビューで出力先とリビジョンを確認してから作成します。`;
  const install = `展開した ${kit} を VS Code で開き、「タスクの実行」から UVM: Generate を選びます。追加先とファイルを確認し、APPLY と入力します。既存ファイルがあると停止します。`;
  const prereq = `デスクトップ版 VS Code 1.90 以降、kirimasim-vscode、Python 3.12 以降、Git、kirimasim-uvm-template の信頼できるクローンを用意します。${native ? "対応環境は Linux x86-64（glibc 2.38 以降、WSL2 可）と Apple シリコンの macOS 14 以降です。kirimasim 0.7.1 と、テンプレートの requirements.txt にある Python パッケージも必要です。" : "商用シミュレータの対応環境、ライセンス、付属 UVM が必要です。コマンドは直接起動する参考例です。導入版に合わせて調整してください。"}`;
  const result = native
    ? `${runPath}/run.log と run.json を確認します。${waves ? "波形は同じ場所の waves.fst です。" : ""}タスクで再実行する前に既存の出力先を移動してください。CLI で再実行するときは --out を変えてログを分けます。`
    : "run.log の UVM 集計を確認します。ログを保存してから次を実行してください。";
  const settings = `- テンプレート　${d.name}（${d.desc}）
- 案件　${project}
- トップ　${top}
- DUT　${dut}
- シミュレータ　${sim}
- テスト　${test}
- 刺激　${mode}、シード ${seed}${random ? `、制約範囲 0 〜 ${d.limit}` : ""}
- 波形　${waves ? "FST" : "なし"}`;
  const fence = (s) => "\`\`\`sh\n" + s + "\n\`\`\`";
  const readme = `# ${project} の UVM 検証

${settings}

## 必要な環境

${prereq}
${
  native
    ? `
${launchNote}次のコマンドはキット直下から始めます。

${fence(launch)}
`
    : ""
}
## 案件を作成する

${setup}

${install}

案件がない場合は、キットの隣に kirimasim-uvm-template を置き、UVM: Generate からプレビューと作成を続けて実行できます。CLI からはキット直下で次を実行します。

${fence(command)}

## テストを実行する

キットで UVM: Prepare、UVM: Run の順に実行します。ターミナルでは以下を使えます。初回の UVM 取得には通信が必要です（kirimasim の場合）。

${fence("cd " + path + "\n" + prepare.join("\n") + "\n" + exec)}
${
  native
    ? `
GNU Make を使う場合は、最後の sim コマンドを次の行に置き換えられます。

${fence(make)}
`
    : ""
}
${result}

## 追加ファイル

${overlay.map((x) => "- " + x).join("\n")}

## ライセンス

このキットのライセンスは Apache-2.0 WITH LLVM-exception です。全文は LICENSE にあります。案件に追加するファイルと generate.py の先頭には、著作権とライセンスの表記があります。UVM ライブラリとシミュレータはキットに含まれず、それぞれのライセンスに従います。

## 自分の設計に使う場合

このキットの RTL は動作例です。実設計への移植時は接続、入力制約、期待値計算を見直してください。tb/builder.toml はこのキット専用の一覧です。既存の tb/sim.toml は変更しません。
`;
  const checks = `# ${project} の検証チェックリスト\n\n${check.map((x, i) => "- [" + (done.includes(i) ? "x" : " ") + "] " + x).join("\n")}\n`;
  const handoff = ["kirimasim-vscode", "kirimasim-uvm-template"].map(
    (repo, i) => `# Claude Code 引き継ぎ · ${repo}

${repo} の作業ツリーだけを対象に、AGENTS.md、README、${i ? "docs/integration/PLAN.ja.md と schemas/create-1.schema.json" : "docs/uvm.ja.md と docs/acceptance.ja.md"} を読み、現行の実装と以下の差を確認してください。U0〜U3 の連携を維持し、計画の前提が整った段階から着手してください。

## 再現条件

${settings}

## 実装案と作業項目

${
  i
    ? `- [ ] U5 で設定ファイルのスキーマと検証エラーを定義する。create/1 の既存入力は維持し、未対応の項目は明示的に拒否する。
- [ ] U6 の前提を確認し、${d.name}用の RTL、インターフェース、テストクラスを生成する。追加予定のファイルをプレビューと planId に含める。
- [ ] ${file} の scope を ${top}.u_dut とし、sim/1 の build と test を scripts/sim.py で読み込む。${random ? `data を 0 〜 ${d.limit} に制約し、固定シードで入力列を比較する。` : "固定入力だけを出力し、randomize を呼ばない。"}
- [ ] U8 向けにテスト一覧と実行結果の契約を整理する。${native ? "dv.py と Makefile が同じテスト・波形設定を渡すことを試験する。" : "商用ツールの起動例と kirimasim 専用の判定を分離し、非対応時に代替実行しない。"}
- [ ] 空の出力先と既存の出力先、古い planId、途中失敗でテンプレートや既存ファイルが変わらないことを回帰試験する。`
    : `- [ ] U5 の New UVM Project に上記の項目を追加し、テンプレートの対応機能を確認してから項目を有効にする。
- [ ] 信頼済みワークスペースのみで実行し、入力変更で古いプレビューを無効化する。プロセス起動時は引数配列を使い、出力先・リビジョン・警告を再確認する。
- [ ] U6 でテンプレートが返す生成ファイルを開けるようにし、上記の名前とディレクトリの一致を確認する。
- [ ] U8 の前提を確認し、${native ? `${test} の実行、停止、シード再現、run.json の表示を追加する。${waves ? "waves.fst を Surfer で開く。" : ""}` : "商用ツールの未対応を明示し、未検証のコマンドは自動実行しない。"} 欠損ログを合格にしない。
- [ ] 制限モード、WSL2、空白を含むパス、キャンセル、生成先衝突のテストを追加する。`
}

## 受け入れ条件

${overlay.map((s) => "- " + s).join("\n")}

${check.map((x) => "- [ ] " + x).join("\n")}

生成後の案件での実行${native ? "" : "例（導入版で要確認）"}

${fence(exec)}

リポジトリ内での確認

${fence(i ? "python3 tools/local_ci.py" : "npm ci\n./check.sh\nnpm run test:vscode")}

既存コマンドへの未実装の引数追加を前提にしないでください。変更箇所、試験結果、未実施項目、相手側に必要な契約変更を日本語で報告してください。
`,
  );
  const task = (label, cmd, cwd = false) => ({
    label: "UVM: " + label,
    type: "process",
    command: cmd[0],
    args: cmd.slice(1),
    ...(cwd ? { options: { cwd: "$" + "{workspaceFolder}/" + path } } : {}),
    problemMatcher: [],
  });
  const tasks = [
    task("Generate", ["python3", "generate.py"]),
    task("Prepare", ["bash", "-ec", prepare.join("\n")], true),
    task(
      "Run",
      [
        "bash",
        "-ec",
        `if [ -e ${native ? runPath : "run.log"} ]; then echo 'Save the prior run and move it before retrying.' >&2; exit 1; fi\n${exec}`,
      ],
      true,
    ),
  ];
  files[".vscode/tasks.json"] = JSON.stringify({ version: "2.0.0", tasks }, null, 2) + "\n";
  files["generate.py"] = installer(project, overlay);
  files["README.md"] = readme;
  files["CHECKLIST.md"] = checks;
  files["handoff/kirimasim-vscode.md"] = handoff[0];
  files["handoff/kirimasim-uvm-template.md"] = handoff[1];
  for (const name of Object.keys(files)) {
    const mark = { sv: "//", svh: "//", toml: "#", py: "#" }[name.split(".").pop()];
    if (mark) files[name] = notice.map((line) => mark + " " + line + "\n").join("") + files[name];
  }
  files.LICENSE = licenseText;
  return {
    files,
    overlay,
    exec,
    make,
    native,
    readme,
    checks,
    handoff,
    check,
    setup,
    prereq,
    launch,
    launchNote,
    install,
    prepare,
    command,
    result,
    project,
    kit,
    path,
    tb,
    clone,
    settings,
  };
}

function installer(project, overlay) {
  return `"""Create or populate a kirimasim verification project without overwrites."""
import json
from pathlib import Path
import subprocess
import sys

if sys.version_info < (3, 11):  # tomllib. The first python3 of macOS is older.
    raise SystemExit(f"Python 3.11 or later is required. Found {sys.version.split()[0]} at {sys.executable}")

import tomllib

ROOT = Path(__file__).resolve().parent
NAME = "${project}"
TARGET = ROOT.parent / NAME
TEMPLATE = ROOT.parent / "kirimasim-uvm-template"
FILES = ${JSON.stringify(overlay, null, 4)}


def create(*extra):
    cmd = [sys.executable, "scripts/dv.py", "create",
           "--name", NAME, "--output", str(TARGET), "--json", *extra]
    proc = subprocess.run(cmd, cwd=TEMPLATE, text=True, stdout=subprocess.PIPE)
    print(proc.stdout)
    if proc.returncode:
        raise SystemExit(f"dv.py create failed with exit code {proc.returncode}. See the errors above.")
    reply = json.loads(proc.stdout)
    if (reply["schema"] != "kirimasim-uvm-template.create/1"
            or reply["status"] != ("created" if extra else "preview")
            or reply["project"]["name"] != NAME
            or Path(reply["project"]["output"]) != TARGET):
        raise SystemExit("Unexpected response from dv.py create.")
    return reply["planId"]


def inspect_project():
    if TARGET.is_symlink() or not TARGET.is_dir():
        raise SystemExit("Invalid project directory.")
    info = tomllib.loads((TARGET / "project.toml").read_text(encoding="utf-8"))
    if (info.get("role") != "project" or info.get("name") != NAME
            or info.get("schema") != "kirimasim-uvm-template.project/1"
            or not (TARGET / "scripts/dv.py").is_file()):
        raise SystemExit("Expected a matching kirimasim project.")
    for rel in FILES:
        path = TARGET / rel
        if path.exists() or path.is_symlink() or path.resolve() != path:
            raise SystemExit(f"Refusing existing or redirected path: {path}")


def main():
    data = {rel: (ROOT / rel).read_bytes() for rel in FILES}
    print("Project:", TARGET)
    print("Files to add:", *FILES, sep="\\n  ")
    if TARGET.exists() or TARGET.is_symlink():
        inspect_project()
        plan = None
    else:
        if not (TEMPLATE / "scripts/dv.py").is_file():
            raise SystemExit(f"Create {NAME} in VS Code or clone the template to {TEMPLATE}.")
        print("Template:", TEMPLATE)
        if input("Preview this trusted template? [y/N] ").lower() != "y":
            return
        plan = create()
    if input("Type APPLY to continue: ") != "APPLY":
        print("Cancelled.")
        return
    if plan is not None:
        create("--expect-plan-id", plan, "--apply")
    inspect_project()
    for rel, content in data.items():
        dest = TARGET / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("xb") as stream:
            stream.write(content)
        print("Added", dest)
    print("Ready. Run UVM: Prepare, then UVM: Run from the kit.")


if __name__ == "__main__":
    main()
`;
}

// ZIP, stored entries, UTF-8 names.
function pack(entries) {
  const encoder = new TextEncoder(),
    local = [],
    central = [];
  const table = Array.from({ length: 256 }, (_, i) => {
    let n = i;
    for (let j = 0; j < 8; j++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
    return n;
  });
  let pos = 0,
    size = 0;
  const u16 = (x) => [x & 255, (x >>> 8) & 255],
    u32 = (x) => [...u16(x), ...u16(x >>> 16)];
  const now = new Date(),
    time = now.getHours() * 2048 + now.getMinutes() * 32 + (now.getSeconds() >> 1),
    date = (now.getFullYear() - 1980) * 512 + (now.getMonth() + 1) * 32 + now.getDate();
  for (const [key, body] of entries) {
    const name = encoder.encode(key),
      bytes = encoder.encode(body);
    let crc = -1;
    for (const b of bytes) crc = (crc >>> 8) ^ table[(crc ^ b) & 255];
    const fields = [
      20,
      0,
      0,
      8,
      0,
      0,
      ...u16(time),
      ...u16(date),
      ...u32(~crc),
      ...u32(bytes.length),
      ...u32(bytes.length),
      ...u16(name.length),
      0,
      0,
    ];
    const head = Uint8Array.from([80, 75, 3, 4, ...fields, ...name]);
    const entry = Uint8Array.from([
      80,
      75,
      1,
      2,
      20,
      0,
      ...fields,
      ...Array(10).fill(0),
      ...u32(pos),
      ...name,
    ]);
    local.push(head, bytes);
    central.push(entry);
    pos += head.length + bytes.length;
    size += entry.length;
  }
  return new Blob(
    [
      ...local,
      ...central,
      Uint8Array.from([
        80,
        75,
        5,
        6,
        0,
        0,
        0,
        0,
        ...u16(entries.length),
        ...u16(entries.length),
        ...u32(size),
        ...u32(pos),
        0,
        0,
      ]),
    ],
    { type: "application/zip" },
  );
}
