// Copyright (c) 2026 The kirimasim-uvm-builder Authors
// SPDX-License-Identifier: Apache-2.0 WITH LLVM-exception
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import vm from "node:vm";

const out = process.argv[2];
if (!out) throw new Error("Pass a temporary output directory");
const html = await readFile(new URL("../dist/standalone.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 3);
assert.ok(html.indexOf('id="panel"') < scripts[0].index);
assert.doesNotMatch(
  html,
  /<(script|img|iframe|link)\b[^>]*(src|href)=|@import\s|url\s*\(\s*['"]?https?:/i,
);
const context = vm.createContext({ TextEncoder, Blob });
const { designs, generate, validate, pack } = vm.runInContext(
  scripts[0][1] + scripts[1][1] + "\n({designs, generate, validate, pack})",
  context,
);
new vm.Script(scripts[2][1]);
const base = {
  template: "counter",
  sim: "kirimasim",
  top: "tb_top",
  dut: "counter",
  test: "counter_test",
  seed: "1",
  random: true,
  waves: false,
};
for (const invalid of ["0", "01", "-1", "2147483648", "2; exit", "1.7", ""]) {
  assert.ok(validate({ ...base, seed: invalid }).seed);
}
for (const field of ["top", "dut", "test"]) {
  for (const invalid of [
    "1bad",
    "../unsafe",
    "a b",
    "a;b",
    "a/b",
    "end",
    "uvm_test",
    "builder_if",
    "constraints",
    "Stimulus_Item",
    "UVM_macros",
    "",
    "a".repeat(65),
    "$(touch file)",
    "a\n",
  ]) {
    assert.ok(validate({ ...base, [field]: invalid })[field], field + " accepted " + invalid);
  }
}
for (const name of ["check", "run", "get_type", "build_phase", "pre_reset_phase"]) {
  assert.ok(validate({ ...base, test: name }).test, "test accepted " + name);
  assert.equal(validate({ ...base, dut: name }).dut, undefined);
}
for (const name of ["check_test", "two_phase", "get_put"]) {
  assert.equal(validate({ ...base, test: name }).test, undefined);
}
assert.ok(validate({ ...base, top: "Counter" }).top);
assert.ok(validate({ ...base, dut: "Bad" }).dut);
assert.equal(Object.keys(validate({ ...base, seed: "2147483647" })).length, 0);
assert.equal(Object.keys(generate(base).files).length, 15);
const cases = [];
for (const [template, design] of Object.entries(designs)) {
  for (const sim of ["kirimasim", "Xcelium", "VCS"]) {
    for (const random of [true, false]) {
      for (const waves of sim === "kirimasim" ? [true, false] : [false]) {
        const c = {
          ...base,
          template,
          sim,
          random,
          waves,
          dut: design.dut,
          seed: "42",
          top: "tb_" + template,
          test: "t_" + template,
        };
        assert.equal(Object.keys(validate(c)).length, 0);
        const m = generate(c, [1]);
        assert.ok(m.readme.includes(m.exec));
        assert.equal(m.readme.includes("-r requirements.txt"), sim === "kirimasim");
        assert.ok(!m.readme.includes("undefined"));
        assert.ok(m.checks.includes("- [x]"));
        assert.equal(m.handoff.length, 2);
        for (const [i, r] of ["kirimasim-vscode", "kirimasim-uvm-template"].entries()) {
          assert.ok(m.handoff[i].includes(m.exec));
          assert.ok(m.handoff[i].includes(r));
          assert.equal(m.handoff[i], m.files["handoff/" + r + ".md"]);
        }
        assert.equal(m.files["tb/tests/" + c.test + ".svh"].includes("item.randomize()"), random);
        assert.equal("tb/constraints.svh" in m.files, random);
        assert.equal(m.exec.includes("--waves"), waves);
        assert.equal(
          m.exec.startsWith({ kirimasim: "python3 ", VCS: "vcs ", Xcelium: "xrun " }[sim]),
          true,
        );
        assert.equal(Object.keys(m.files).length, random ? 15 : 14);
        const blob = pack(Object.entries(m.files).map(([p, v]) => [m.kit + "/" + p, v]));
        const archive = "kit-" + cases.length + ".zip";
        await writeFile(join(out, archive), Buffer.from(await blob.arrayBuffer()));
        cases.push({
          c,
          archive,
          make: m.make,
          exec: m.exec,
          project: m.project,
          kit: m.kit,
          overlay: m.overlay,
        });
      }
    }
  }
}
assert.equal(cases.length, 24);
await writeFile(join(out, "cases.json"), JSON.stringify(cases));
console.log("Input validation and standalone generator passed for 24 configurations.");
