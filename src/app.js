"use strict";
const $ = (id) => document.getElementById(id);
const icons = {
  book: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  git: "M9 22v-3.5c-4.3 1.4-4.3-2.3-6-2.8m14 6.3v-3.9c0-1-.3-1.8-.9-2.3 3-.4 6-1.5 6-6.6 0-1.4-.5-2.6-1.4-3.5.2-1.1.1-2.4-.3-3.5 0 0-1.2-.4-3.9 1.3a13 13 0 0 0-7 0C6.8 1.8 5.6 2.2 5.6 2.2a6 6 0 0 0-.3 3.5 5 5 0 0 0-1.4 3.5c0 5.1 3 6.2 6 6.6-.6.5-.9 1.3-.9 2.3v1",
  down: "m6 9 6 6 6-6",
  moon: "M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  sliders:
    "M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  reset: "M3 4v6h6M3.4 10A9 9 0 1 1 5 18",
  layers: "m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",
  chip: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  folder: "M2 19V5a1 1 0 0 1 1-1h6l2 3h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z",
  terminal: "m4 5 7 7-7 7m9 0h8",
  page: "M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h5",
  list: "M9 5H5v16h14V5h-4M9 3h6v4H9zm0 11 2 2 4-5",
  hand: "M9 5h6m-6 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 8v7q0 4 4 4h5",
  copy: "M8 8h12v13H8zM15 5V3H3v13h2",
  expand: "M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4",
  collapse: "M6 7V4h14v14h-3M3 8h13v13H3zm4 6.5h5",
  shield: "M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5zM9 12l2 2 4-4",
  x: "M6 6l12 12M6 18 18 6",
  check: "m5 12 5 5L20 6",
};
const icon = (k, cls = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="icon ${cls}" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
for (const i of document.querySelectorAll("[data-i]")) i.outerHTML = icon(i.dataset.i);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (k, title, action, label = "") =>
  `<button type="button" class="${label ? "outline" : "square"}" title="${title}" aria-label="${title}" data-do="${action}">${icon(k)}${label}</button>`;
const tabs = [
  ["folder", "ファイル構成"],
  ["terminal", "実行手順"],
  ["page", "README"],
  ["list", "チェックリスト"],
  ["hand", "引き継ぎ"],
];
$("tabs").innerHTML = tabs
  .map(([k, v], i) => `<button data-tab="${i}">${icon(k)}${v}</button>`)
  .join("");
let active = 0,
  selected = "",
  closed = new Set(["handoff", ".vscode"]),
  cfg,
  model,
  done = [],
  repo = 0,
  toastTimer,
  blocks = [],
  format = "python";
const toast = (s) => {
  clearTimeout(toastTimer);
  $("toast").textContent = s;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 2600);
};
function modal(title, content, wide = false) {
  $("modal").classList.toggle("wide", wide);
  $("title").textContent = title;
  $("body").innerHTML = content;
  $("modal").showModal();
}
$("close").onclick = () => $("modal").close();
$("modal").onclick = (e) => {
  if (e.target === $("modal")) $("modal").close();
};
function setTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  $("theme").innerHTML = icon(isDark ? "sun" : "moon");
  try {
    localStorage.setItem("uvm-theme", isDark ? "dark" : "light");
  } catch {}
}
try {
  setTheme(localStorage.getItem("uvm-theme") === "dark");
} catch {}
$("theme").onclick = () => setTheme(!document.documentElement.classList.contains("dark"));
function showLinks(yes) {
  $("links").hidden = !yes;
  $("repo").setAttribute("aria-expanded", yes);
}
$("repo").onclick = () => showLinks($("links").hidden);
document.addEventListener("click", (e) => {
  if (!e.target.closest("#repo")) showLinks(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") showLinks(false);
});
$("help").onclick = () =>
  modal(
    "使い方",
    `<ol><li>テンプレートを選び、モジュール名、DUT 名、シミュレータとテスト条件を設定します。各テンプレートには小さな同期回路と、出力を照合する UVM テストが入ります。</li><li>「ファイル構成」で内容を確認し、「雛形をダウンロード」で ZIP を保存して展開します。隠しフォルダー .vscode も残してください。</li><li>「実行手順」に従い、kirimasim-vscode で案件を作成します。キット側の VS Code タスクでファイルを追加してから、手元のシミュレータで実行します。</li><li>手動でチェックリストに記録し、必要に応じて ZIP を再取得します。設定を変えるとチェックは解除されます。</li><li>「引き継ぎ」でリポジトリ別の仕様案と作業項目をコピーできます。</li></ol><p>このサイトは設定を外部に送信しません。タブを閉じると設定とチェック内容は消えます。ブラウザからローカルの VS Code やシミュレータを直接操作することはありません。</p><div class="action"><a target="_blank" rel="noopener" href="https://github.com/kurochan001/kirimasim-vscode/blob/main/docs/uvm.ja.md">拡張機能の手順</a>　<a target="_blank" rel="noopener" href="https://github.com/kurochan001/kirimasim-uvm-template/blob/main/docs/ADAPTING.ja.md">テンプレートの手引き</a></div>`,
  );
function save(name, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(data);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("download").onclick = () => {
  if (!model) return;
  save(
    model.kit + ".zip",
    pack(Object.entries(model.files).map(([s, v]) => [model.kit + "/" + s, v])),
  );
  toast("ZIP の保存を開始しました");
};
async function copyText(text, el) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ($("modal").open ? $("body") : document.body).append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    if (!ok) {
      modal("手動でコピーしてください", '<pre class="markdown">' + esc(text) + "</pre>");
      return;
    }
  }
  // A second click within the delay must not save "コピー済み" as the original label.
  const label = (el.saved ??= { html: el.innerHTML });
  clearTimeout(label.timer);
  el.innerHTML = icon("check") + (el.textContent ? "コピー済み" : "");
  label.timer = setTimeout(() => {
    el.innerHTML = label.html;
    delete el.saved;
  }, 1500);
  if (!$("modal").open) toast("コピーしました");
}
const ext = (f) => f.split(".").pop();
const badge = (f) =>
  `<span class="ft ${ext(f)}">${{ sv: "SV", svh: "H", toml: "⚙", py: "Py", md: "M↓", json: "{ }" }[ext(f)] || "©"}</span>`;
function tree() {
  let root = {};
  for (const file of Object.keys(model.files)) {
    let node = root;
    for (const p of file.split("/")) node = node[p] ??= {};
  }
  function walk(node, level = 0, dir = "") {
    return Object.entries(node)
      .map(([k, n]) => {
        let id = dir + k,
          folder = Object.keys(n).length > 0,
          fold = closed.has(id);
        return (
          `<button title="${id}" class="row ${level ? "" : "root"} ${fold ? "collapsed" : ""} ${id === selected ? "chosen" : ""}" style="padding-left:${11 + level * 13 + (folder ? 0 : 16)}px" ${folder ? `aria-expanded="${!fold}" data-dir="${id}"` : `data-file="${id}"`}>${folder ? icon("down", "angle") + icon("folder", "dir") : badge(k)}${k}</button>` +
          (folder && !fold ? walk(n, level + 1, level ? id + "/" : "") : "")
        );
      })
      .join("");
  }
  const total = Object.keys(model.files).length;
  return (
    `<div class="treetitle">${total} ファイル${button("collapse", closed.size >= 5 || closed.has(model.kit) ? "すべて展開" : "すべて折りたたむ", "fold")}</div>` +
    walk({ [model.kit]: root })
  );
}
function syntax(raw, file) {
  const type = ext(file);
  if (type === "md" || file === "LICENSE") return esc(raw);
  const re =
    /\/\/.*|# .*|"(?:\\.|[^"\\])*"|`[a-zA-Z_]\w*|\b(?:module|endmodule|package|endpackage|class|endclass|extends|import|initial|begin|end|always|always_ff|input|output|virtual|logic|bit|function|endfunction|task|endtask|interface|endinterface|if|else|int|void|rand|constraint|inside|repeat|for|return|def|from|as|with|or|and|not|is|None|raise|in|True|False)\b|\b(?:uvm_\w+|builder_pkg|builder_if|stimulus_item)\b|\b\d+\b|\b\w+(?=\s*\()|[A-Za-z_]\w*(?=::)/g;
  let out = "",
    pos = 0;
  for (let m of raw.matchAll(re)) {
    const t = m[0],
      cls = /^(\/\/|# )/.test(t)
        ? "note"
        : t[0] === '"'
          ? "str"
          : /^\d/.test(t)
            ? "op"
            : /^(uvm_|builder_|stimulus_item)/.test(t)
              ? "typ"
              : /^\s*\(/.test(raw.slice(m.index + t.length)) && !/^(if|for|repeat)$/.test(t)
                ? "call"
                : "kw";
    out += esc(raw.slice(pos, m.index)) + `<span class="${cls}">${esc(t)}</span>`;
    pos = m.index + t.length;
  }
  return out + esc(raw.slice(pos));
}
function editor(wide = false) {
  const content = model.files[selected],
    lines = content.trimEnd().split("\n");
  return `<div class="editor"><div class="edhead"><div class="path">${badge(selected)}<span title="${selected}">${selected.split("/").pop()}</span></div>${button("copy", "ファイル内容をコピー", "filecopy")}${wide ? "" : button("expand", "全画面で表示", "expand")}</div><pre class="code" tabindex="0">${lines.map((l, i) => `<span class="line"><span class="num">${i + 1}</span>${syntax(l, selected)}</span>`).join("")}</pre><div class="edfoot"><span>${lines.length} 行</span><span class="spacer"></span>UTF-8<span>${{ sv: "SystemVerilog", svh: "SystemVerilog", toml: "TOML", py: "Python", md: "Markdown", json: "JSON" }[ext(selected)] || "Text"}</span></div></div>`;
}
function snippet(raw) {
  const n = blocks.push(raw) - 1;
  return `<div class="snippet"><pre>${esc(raw)}</pre>${button("copy", "コマンドをコピー", "block" + n)}</div>`;
}
function steps() {
  const m = model;
  blocks = [];
  return `<h2>VS Code から生成・実行する</h2>
 <h3>1. 開発環境とキットを準備</h3><p>${m.prereq}</p>
 <p>ZIP を展開し、ターミナルで ${m.kit} に移動します。以下はキット直下からの操作です。クローンがまだない場合は次を実行します。</p>${snippet(m.clone)}
 ${m.native ? `<p>${m.launchNote}</p>${snippet(m.launch)}` : ""}
 <h3>2. 検証プロジェクトを作成</h3><p>${m.setup}</p>
 <p><a href="https://github.com/kurochan001/kirimasim-vscode/blob/main/docs/uvm.ja.md" target="_blank" rel="noopener">拡張機能のセットアップと新規作成の手順</a></p>
 <h3>3. 設定済みの雛形を追加</h3><p>${m.install} 同じ操作をコマンドでも実行できます。</p>${snippet(m.command)}
 <p>手順 2 を省き、キットの隣のクローンから dv.py create を呼ぶ場合は、プレビューに y と答えてから作成を承認してください。</p>
 <h3>4. ${cfg.sim} を準備</h3><p>キット側のタスク UVM: Prepare を実行します。${m.native ? "初回の UVM 取得には通信が必要です。" : "ライセンスと対応する UVM の版も確認してください。"}ターミナルを使う場合は、以下を同じシェルで順に実行します。</p>${snippet("cd " + m.path + "\n" + m.prepare.join("\n"))}
 <h3>5. ${cfg.test} を実行</h3><p>キット側のタスク UVM: Run または次のコマンドを使います。${m.native ? "タスクは dv.py を使用します。" : "このコマンドは導入版での確認が必要な参考例です。"}</p>
 ${m.native ? `<div class="subnav"><button data-do="python" class="${format === "python" ? "active" : ""}">dv.py</button><button data-do="make" class="${format === "make" ? "active" : ""}">Makefile</button></div>` : ""}
 <div id="runline">${snippet(format === "make" && m.native ? m.make : m.exec)}</div><p>${m.result}</p>
 <h3>ファイルの扱い</h3><p>ZIP には追加する ${m.overlay.length} ファイルとキット用のタスク・資料が入ります。project.toml、scripts/dv.py、Makefile などの共通ファイルはローカルのテンプレートから作成されます。</p>`;
}
function showDoc() {
  const m = model;
  const name =
    active === 2
      ? "README.md"
      : active === 3
        ? "CHECKLIST.md"
        : ["handoff/kirimasim-vscode.md", "handoff/kirimasim-uvm-template.md"][repo];
  const actions = `<div class="action">${button("copy", "全文をコピー", "doccopy", "コピー")}${button("download", "Markdown を保存", "docsave", "MD 保存")}</div>`;
  let html = "";
  if (active === 1) html = steps();
  if (active === 2 || active === 4)
    html = `<div class="subcap"><h2>${active === 2 ? "README.md" : "Claude Code への引き継ぎ"}</h2>${actions}</div>${active === 4 ? `<div class="subnav">${["kirimasim-vscode", "kirimasim-uvm-template"].map((r, i) => `<button data-repo="${i}" class="${repo === i ? "active" : ""}">${r}</button>`).join("")}</div>` : ""}<pre class="markdown">${esc(m.files[name])}</pre>`;
  if (active === 3)
    html = `<div class="subcap"><h2>検証チェックリスト</h2>${actions}</div><div class="subcap"><span id="count"></span><button data-do="clear">${icon("reset")}チェックを解除</button></div><div class="progress"><div id="meter"></div></div>${m.check.map((s, i) => `<label class="check"><input data-check="${i}" type="checkbox" ${done.includes(i) ? "checked" : ""}>${esc(s)}</label>`).join("")}<p>手動の確認記録です。設定の変更でリセットされます。</p>`;
  $("panel").innerHTML = `<section class="doc" data-name="${name}">${html}</section>`;
  if (active === 3) progress();
}
function progress() {
  $("count").textContent = `${done.length} / ${model.check.length} 件を確認済み`;
  $("meter").style.width = (100 * done.length) / model.check.length + "%";
}
function render() {
  for (const el of $("tabs").children) {
    el.classList.toggle("active", +el.dataset.tab === active);
    el.setAttribute("aria-pressed", +el.dataset.tab === active);
  }
  if (!model) {
    $("panel").innerHTML =
      '<div class="doc"><h2>設定を確認してください</h2><p>入力エラーを修正すると、プレビューとダウンロードが再開されます。</p></div>';
    return;
  }
  if (active === 0) {
    $("panel").innerHTML = `<div class="files"><div class="tree">${tree()}</div>${editor()}</div>`;
  } else showDoc();
}
function update(e) {
  if (e?.target === $("template")) {
    const last = designs[cfg.template].dut;
    if ($("test").value === last + "_test")
      $("test").value = designs[$("template").value].dut + "_test";
    if ($("dut").value === last) $("dut").value = designs[$("template").value].dut;
  }
  $("waves").disabled = $("sim").value !== "kirimasim";
  if ($("waves").disabled) $("waves").checked = false;
  $("waves").parentElement.title = $("waves").disabled
    ? "FST 出力は kirimasim 選択時のみ利用できます"
    : "";
  const prev = model,
    old = cfg;
  cfg = Object.fromEntries(
    [...$("form").elements].map((el) => [el.id, el.type === "checkbox" ? el.checked : el.value]),
  );
  done = [];
  const errors = validate(cfg),
    bad = Object.keys(errors).length > 0;
  for (const key in cfg) $(key).setAttribute("aria-invalid", !!errors[key]);
  $("errors").hidden = !bad;
  $("errors").innerHTML = Object.entries(errors)
    .map(
      ([k, s]) => ({ top: "トップ", dut: "DUT", test: "テスト", seed: "シード値" })[k] + "　" + s,
    )
    .join("<br>");
  $("download").disabled = bad;
  model = bad ? null : generate(cfg);
  if (model) {
    if (prev && selected === `rtl/${old.dut}.sv`) selected = `rtl/${cfg.dut}.sv`;
    if (prev && selected === `tb/tests/${old.test}.svh`) selected = `tb/tests/${cfg.test}.svh`;
    if (!model.files[selected]) selected = model.tb;
  }
  render();
}
$("form").oninput = update;
$("form").onsubmit = (e) => e.preventDefault();
$("reset").onclick = () => {
  $("form").reset();
  $("template").value = "counter";
  $("sim").value = "kirimasim";
  closed = new Set(["handoff", ".vscode"]);
  selected = "";
  active = 0;
  repo = 0;
  format = "python";
  update();
  toast("初期設定に戻しました");
};
$("panel").onchange = (e) => {
  if (e.target.dataset.check === undefined) return;
  const i = +e.target.dataset.check;
  done = done.filter((x) => x !== i);
  if (e.target.checked) done.push(i);
  model = generate(cfg, done);
  progress();
};
document.addEventListener("click", (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const a = el.dataset;
  if (a.tab !== undefined) {
    active = +a.tab;
    render();
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
    return;
  }
  if (!model) return;
  if (a.repo !== undefined) {
    repo = +a.repo;
    showDoc();
    return;
  }
  if (a.dir || a.file || a.do === "fold") {
    const treeEl = document.querySelector(".tree");
    if (a.dir) closed.has(a.dir) ? closed.delete(a.dir) : closed.add(a.dir);
    if (a.do === "fold")
      closed =
        closed.size >= 5 || closed.has(model.kit)
          ? new Set()
          : new Set(["rtl", "tb", "tb/tests", ".vscode", "handoff"]);
    if (a.file) {
      selected = a.file;
      document.querySelector(".files .editor").outerHTML = editor();
      treeEl.querySelector(".chosen")?.classList.remove("chosen");
      el.classList.add("chosen");
      return;
    }
    const pos = treeEl.scrollTop;
    treeEl.innerHTML = tree();
    treeEl.scrollTop = pos;
    if (a.dir) treeEl.querySelector('[data-dir="' + a.dir + '"]')?.focus({ preventScroll: true });
    return;
  }
  if (a.do === "filecopy") copyText(model.files[selected], el);
  if (a.do === "expand") modal(selected, editor(true), true);
  if (a.do?.startsWith("block")) copyText(blocks[+a.do.slice(5)], el);
  if (a.do === "make" || a.do === "python") {
    format = a.do;
    for (const b of el.parentElement.children) b.classList.toggle("active", b === el);
    $("runline").innerHTML = snippet(format === "make" ? model.make : model.exec);
  }
  if (a.do === "clear") {
    done = [];
    model = generate(cfg);
    showDoc();
  }
  if (a.do === "doccopy" || a.do === "docsave") {
    const name = document.querySelector(".doc").dataset.name;
    if (a.do === "doccopy") copyText(model.files[name], el);
    else
      save(
        name.split("/").pop(),
        new Blob([model.files[name]], { type: "text/markdown;charset=utf-8" }),
      );
  }
});
update();
