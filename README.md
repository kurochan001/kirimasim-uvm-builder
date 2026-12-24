# kirimasim-uvm-builder

[日本語](README.ja.md) · [Standalone HTML](dist/standalone.html) · [Interface specification (JA)](docs/spec.ja.md) · [Verification (JA)](docs/verification.ja.md) · [Roadmap (JA)](docs/PLAN.ja.md) · [Handoff (JA)](HANDOFF.ja.md)

[![CI](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml)
[![Offline HTML](https://img.shields.io/badge/HTML-offline-245fe5)](dist/standalone.html)
[![kirimasim 0.7.1](https://img.shields.io/badge/kirimasim-0.7.1-1f497d)](https://github.com/kurochan001/kirimasim/releases/tag/v0.7.1)
[![UVM 2020.3.2](https://img.shields.io/badge/UVM-2020.3.2-21734d)](docs/verification.ja.md)
[![License](https://img.shields.io/badge/license-Apache--2.0%20WITH%20LLVM--exception-44546a)](LICENSE)

Generate a ZIP with example RTL, a self-checking UVM test, VS Code tasks and a run guide. The Japanese UI previews the files, commands, checklist and two repository-specific Claude Code briefs. The browser builds the ZIP locally.

![From browser configuration to a local simulation](docs/workflow.svg)

## Try the offline app

Download [dist/standalone.html](dist/standalone.html) using **Download raw file** on GitHub or open it from a checkout. No server or package installation is required. Pick the counter, register or adder. Toggle constrained randomization to switch between 32 directed inputs and 32 directed plus 64 randomized inputs. Download the ZIP and extract it with its hidden `.vscode` directory.

## Run the counter example

Use a trusted [template checkout](https://github.com/kurochan001/kirimasim-uvm-template) and desktop VS Code with Git, Python 3.12+, Bash and [kirimasim 0.7.1](https://github.com/kurochan001/kirimasim-uvm-template/blob/main/docs/learn/00-run-template.md). Set `KIRIMASIM` to the executable before starting VS Code. On Windows keep the project and tools in WSL2.

1. Use [New UVM Project](https://github.com/kurochan001/kirimasim-vscode/blob/main/docs/uvm.md) to create `counter_uvm` beside `counter_kit`. Alternatively place the clone named `kirimasim-uvm-template` beside the kit and let the generator preview and create the project.
2. Open **counter_kit**. Review the tasks and run **UVM: Generate**. Confirm the destination and enter `APPLY`. The generator refuses to replace existing files.
3. Run **UVM: Prepare** and **UVM: Run** from the kit. Initial library retrieval requires network access. For an offline run, supply UVM from a local archive using `python3 scripts/dv.py fetch-uvm --archive /path/to/uvm.tar.gz` in the project, then run `python3 scripts/dv.py doctor`.
4. Inspect `counter_uvm/work/counter_test_1/run.json` and `run.log`. Move the prior output before rerunning the task.

Equivalent commands from the generated project root use separate output directories.

```sh
python3 scripts/dv.py sim --file tb/builder.toml --test counter_test --seed 1 --out work/first
make run FILE=tb/builder.toml TEST=counter_test SEED=1 OUT=work/replay
```

The design name changes the example module name. Adapting a real DUT requires port mapping and a matching reference model. Xcelium and VCS commands are unverified examples.

## Develop

Edit `src/`. Use Python 3.12+, Node.js 22+, Bash and GNU Make. No npm dependencies are required.

```sh
make standalone
make check
make integration TEMPLATE=../kirimasim-uvm-template
make pages
```

For integration, set `KIRIMASIM` and `UVM_HOME` to the executable and UVM 2020.3.2 root. The offline checks cover 24 configurations. The integration suite runs six real tests with FST capture and repeats each with Make. The Pages target stages `dist/pages/index.html` locally. Hosting and the existing Sites deployment are managed separately.

[Apache-2.0 WITH LLVM-exception](LICENSE)
