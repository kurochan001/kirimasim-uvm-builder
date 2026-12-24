// Copyright (c) 2026 The kirimasim-uvm-builder Authors
// SPDX-License-Identifier: Apache-2.0 WITH LLVM-exception
// tests/ui.py adds this script to a copy of the standalone app. The title of the page reports the result.
(async () => {
  const check = (ok, what) => {
    if (!ok) throw new Error(what);
  };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const click = (selector) => document.querySelector(selector).click();
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el.type === "checkbox") el.checked = value;
    else el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const value = (id) => document.getElementById(id).value;
  const has = (file) => !!document.querySelector(`[data-file="${file}"]`);
  let copied, saved;
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: async (text) => (copied = text) },
  });
  URL.createObjectURL = (blob) => {
    saved = blob;
    return "#saved";
  };
  try {
    check(has("tb/tb_top.sv") && has("tb/constraints.svh"), "initial files");
    click('[data-file="LICENSE"]');
    const shown = document.querySelector(".editor").textContent;
    check(shown.includes("LLVM Exceptions") && !shown.includes("undefined"), "LICENSE in the preview");
    set("random", false);
    check(!has("tb/constraints.svh"), "constraints.svh without randomization");
    set("random", true);

    set("template", "register");
    check(value("dut") === "data_reg" && value("test") === "data_reg_test", "names follow the template");
    set("dut", "my_block");
    set("template", "adder");
    check(value("dut") === "my_block" && value("test") === "adder_test", "a name of the user stays");
    check(has("rtl/my_block.sv"), "files follow the DUT name");

    set("test", "constraints");
    check(document.getElementById("download").disabled, "download with an internal name");
    check(!document.getElementById("errors").hidden, "error message");
    set("test", "adder_test");
    check(!document.getElementById("download").disabled, "download after the correction");

    set("waves", true);
    set("sim", "VCS");
    check(document.getElementById("waves").disabled, "FST with another simulator");
    check(!document.getElementById("waves").checked, "FST switched off");
    set("sim", "kirimasim");

    click('[data-tab="1"]');
    click('[data-do="make"]');
    check(document.getElementById("runline").textContent.includes("make run FILE="), "Make command");

    click('[data-tab="3"]');
    click('[data-check="0"]');
    check(model.files["CHECKLIST.md"].includes("- [x] "), "a tick in CHECKLIST.md");
    set("seed", "7");
    check(!model.files["CHECKLIST.md"].includes("- [x] "), "ticks after a change");

    click('[data-tab="2"]');
    const button = document.querySelector('[data-do="doccopy"]');
    const label = button.innerHTML;
    button.click();
    await wait(500);
    check(copied === model.files["README.md"], "copied text");
    check(button.textContent === "コピー済み", "label after a click");
    button.click();
    await wait(2500);
    check(button.innerHTML === label, "label after two clicks");

    click("#download");
    const head = new Uint8Array(await saved.arrayBuffer());
    check(String.fromCharCode(...head.slice(0, 2)) === "PK", "ZIP signature");

    click("#reset");
    check(value("dut") === "counter" && has("tb/tb_top.sv"), "reset");
    document.title = "UI PASS";
  } catch (error) {
    document.title = "UI FAIL: " + error.message;
  }
})();
