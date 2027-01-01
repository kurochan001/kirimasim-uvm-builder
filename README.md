# kirimasim-uvm-builder

We use AI to assist development. People decide specifications and acceptance. [AI policy](AI_POLICY.md)

[日本語](README.ja.md)

[Standalone HTML](dist/standalone.html) · [Testbench guide (JA)](docs/testbench.ja.md) · [Troubleshooting (JA)](docs/troubleshooting.ja.md) · [All documents](#documents)

[![CI](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/kurochan001/kirimasim-uvm-builder/actions/workflows/ci.yml)
[![Offline HTML](https://img.shields.io/badge/HTML-offline-245fe5)](dist/standalone.html)
[![kirimasim 0.7.1](https://img.shields.io/badge/kirimasim-0.7.1-1f497d)](https://github.com/kurochan001/kirimasim/releases/tag/v0.7.1)
[![UVM 2020.3.2](https://img.shields.io/badge/UVM-2020.3.2-21734d)](docs/verification.ja.md)
[![License](https://img.shields.io/badge/license-Apache--2.0%20WITH%20LLVM--exception-44546a)](LICENSE)

### Use of commercial simulators and other commercial EDA tools

Commercial software licenses may restrict reverse engineering, use of a product to develop competing products, and publication of comparisons and evaluation results.

To avoid license violations, keep development independent and make verification reproducible, this project prohibits the following activities regardless of the license terms of any individual product.

- Running commercial simulators or other commercial electronic design automation (EDA) tools for the purpose of development, investigation, comparison, or verification within this project
- Comparing behavior, performance or results with those of these products
- Reverse engineering these products or investigating how they work internally
- Asking a third party to perform any of the above activities
- Using or posting output or diagnostics from these products

This prohibition also covers third-party results, anonymized excerpts and summaries. Sharing this material through file attachments or external links is also prohibited.

Base implementation and verification on published standards and specifications, minimal examples you create to reproduce the behavior, analytical solutions, independent reference models and [open-source tools approved by the project](docs/OPEN_SOURCE_TOOLS.md).

## Project overview

Generate a ZIP with example RTL, a self-checking UVM test, VS Code tasks and a run guide. The Japanese UI previews the files, commands, checklist and two repository-specific Claude Code briefs. The browser builds the ZIP locally.

![From browser configuration to a local simulation](docs/workflow.svg)

## Example designs

Each design is a synchronous circuit with an 8-bit input and an 8-bit output. The test checks 32 directed inputs, and 64 randomized inputs follow when constrained randomization is on.

| Design | Behavior | What the directed inputs cover | Random range |
| --- | --- | --- | --- |
| Counter | Adds the input on every clock | Wraparound from 255 to 0 | 0 to 15 |
| Register | Stores the lower 7 bits while bit 7 is 1 | Write and hold | 0 to 239 |
| Adder | Adds the upper and the lower 4 bits | 0 + 0 and 15 + 15 | 0 to 223 |

![The test class drives the DUT through a virtual interface and checks the results](docs/testbench.svg)

The test class drives and checks by itself. There is no separate driver, monitor, scoreboard or functional coverage.

## Try the offline app

Download [dist/standalone.html](dist/standalone.html) using **Download raw file** on GitHub or open it from a checkout. No server or package installation is required. Pick the counter, register or adder. Toggle constrained randomization to switch between 32 directed inputs and 32 directed plus 64 randomized inputs. Download the ZIP and extract it with its hidden `.vscode` directory.

![Settings on the left, tabs with the content on the right, and the download button at the top](docs/screen.svg)

| No. | Part of the page | What it does |
| ---: | --- | --- |
| 1 | Settings (環境設定) | Selects the design, names, simulator, seed, randomization and waveforms. リセット restores the defaults |
| 2 | Tabs | Switch between the files, the steps, the README, the checklist and the handoff briefs |
| 3 | File list | Selects a file of the ZIP |
| 4 | Preview | Shows and copies the selected file, also in full screen |
| 5 | Download (雛形をダウンロード) | Saves the ZIP. It is disabled while an input has an error |
| 6 | Help (使い方) and theme | Explains the page and switches between light and dark colors |

## Run the counter example

| Requirement | Condition |
| --- | --- |
| OS | Linux x86-64 with glibc 2.38 or later, macOS 14 or later on Apple silicon, or WSL2 on Windows |
| VS Code | Desktop 1.90 or later with [kirimasim-vscode](https://github.com/kurochan001/kirimasim-vscode). On Windows keep the project and tools in WSL2 |
| Commands | Git, Bash, Python 3.12+ |
| [Template clone](https://github.com/kurochan001/kirimasim-uvm-template) | A trusted `git clone`. The ZIP of GitHub cannot create a project |
| Python packages | `requirements.txt` of the template. Without them, `doctor` fails in **UVM: Prepare** |
| kirimasim 0.7.1 | See the [setup guide](https://github.com/kurochan001/kirimasim-uvm-template/blob/main/docs/learn/00-run-template.md) |

With the template clone beside the extracted kit, prepare as follows. The VS Code tasks inherit `KIRIMASIM` and `python3` from the shell that starts VS Code.

```sh
cd kirimasim-uvm-template
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install --require-hashes --only-binary :all: -r requirements.txt
export KIRIMASIM=/path/to/bin/kirimasim
code ../counter_kit
```

1. Use [New UVM Project](https://github.com/kurochan001/kirimasim-vscode/blob/main/docs/uvm.md) to create `counter_uvm` beside `counter_kit`. Alternatively place the clone named `kirimasim-uvm-template` beside the kit and let the generator preview and create the project.
2. Open **counter_kit**. Review the tasks and run **UVM: Generate**. Confirm the destination and enter `APPLY`. The generator refuses to replace existing files.
3. Run **UVM: Prepare** and **UVM: Run** from the kit. Initial library retrieval requires network access. For an offline run, supply UVM from a local archive using `python3 scripts/dv.py fetch-uvm --archive /path/to/uvm.tar.gz` in the project, then run `python3 scripts/dv.py doctor`.
4. Inspect `counter_uvm/work/counter_test_1/run.json` and `run.log`. Move the prior output before rerunning the task.

| Task | What it does | Where it writes in the project |
| --- | --- | --- |
| `UVM: Generate` | Creates the project from the template if there is none, then adds the RTL and the test | `rtl/`, `tb/` |
| `UVM: Prepare` | Gets the UVM library and checks the tool versions with `doctor` | `third_party/uvm/` |
| `UVM: Run` | Compiles, then runs the selected test once | `work/` |

| Symptom | Action |
| --- | --- |
| `uvm-2020.3.2.tar.gz has SHA-256 ...` | accellera.org returned something else, such as an HTML page. Retry later or use `--archive` |
| `MISSING kirimasim` in `doctor` | Close VS Code and start it from the shell that sets `KIRIMASIM` |
| `MISSING openpyxl` in `doctor` | Install the packages above. **UVM: Run** itself does not need them |
| `Refusing existing or redirected path` | A file with that name exists. Compare and move it, then retry |
| `Save the prior run and move it before retrying.` | Move `work/counter_test_1`, or use the CLI with another `--out` |

Equivalent commands from the generated project root use separate output directories.

```sh
python3 scripts/dv.py sim --file tb/builder.toml --test counter_test --seed 1 --out work/first
make run FILE=tb/builder.toml TEST=counter_test SEED=1 OUT=work/replay
```

The design name changes the example module name. Adapting a real DUT requires port mapping and a matching reference model. Xcelium and VCS commands are unverified examples.

## Documents

[Open-source tools and approved uses](docs/OPEN_SOURCE_TOOLS.md)

The detailed documents are in Japanese.

| Purpose | Document |
| --- | --- |
| Read the generated RTL and test, or adapt them | [Testbench guide](docs/testbench.ja.md) |
| Find the cause of an error | [Troubleshooting](docs/troubleshooting.ja.md) |
| Look up inputs, ZIP contents and the template contract | [Specification](docs/spec.ja.md) |
| See what was tested, and where | [Verification](docs/verification.ja.md) |
| Change the builder itself | [Internals](docs/development.ja.md) |
| See the roadmap, or hand work to Claude Code | [Roadmap](docs/PLAN.ja.md), [handoff](HANDOFF.ja.md) |

## Develop

Edit `src/`. Use Python 3.12+, Node.js (22.24.0+ on 22.x, 24.24.0+ on 24.x, or 26.15.0+), Bash and GNU Make. `make ui` also needs Chrome or Chromium. No npm dependencies are required.

```sh
make standalone
make check
make ui
make integration TEMPLATE=../kirimasim-uvm-template
make pages
```

For integration, set `KIRIMASIM` and `UVM_HOME` to the executable and UVM 2020.3.2 root. The offline checks cover 24 configurations. The integration suite runs six real tests with FST capture and repeats each with Make. The Pages target stages `dist/pages/index.html` locally. Hosting and the existing Sites deployment are managed separately.

## License

The builder and the contents of the generated ZIP are licensed under [Apache-2.0 WITH LLVM-exception](LICENSE). The ZIP includes `LICENSE`, and the RTL, the test, the settings and `generate.py` start with the notice.
