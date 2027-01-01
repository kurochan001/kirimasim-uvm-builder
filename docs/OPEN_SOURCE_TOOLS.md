# Approved open-source tools and uses for kirimasim-uvm-builder

[日本語](OPEN_SOURCE_TOOLS.ja.md) · [README](../README.md) · [AI policy](../AI_POLICY.md)

The browser creates an example project locally. Check the generated ZIP against the selected template and design. Passing the example does not establish correctness for a user design.

The table distinguishes minimum requirements (≥), pinned versions and examples of tested configurations. Use each tool only for the purpose shown.

| Tool | Approved use | Conditions and limits | Evidence |
| --- | --- | --- | --- |
| kirimasim-uvm-template | Prepare a runnable UVM project from the generated files. | Record the template revision and inspect the unpacked files before running commands. | [README](../README.md) · [ci.yml](../.github/workflows/ci.yml) |
| kirimasim, Accellera UVM | Run the integration example and its self-checks. | Record the simulator and actual UVM library. CI distinguishes the requested 2020.3.2 from the 2020.3.1 fallback. | [ci.yml](../.github/workflows/ci.yml) |
| Python ≥ 3.12, Node.js, Bash, GNU Make, Chromium | Build the standalone page and run generator and UI checks. | Follow the Node.js minimum for each supported line. Test offline with example inputs and keep private RTL local. | [Makefile](../Makefile) · [README](../README.md) |

## Other uses and source access

For an unlisted tool or a different use, [ask the maintainers](https://github.com/kurochan001/kirimasim-uvm-builder/issues/new/choose) first. Include the name, version, purpose and proposed evidence. Prior use in CI does not qualify a result as an expected value.

Running a tool grants no permission to inspect or port its source. Keep GPL or LGPL source out of implementation sessions. Follow the [commercial EDA restrictions and approval process](../AI_POLICY.md).
