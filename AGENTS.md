# kirimasim-uvm-builder

- Reply in Japanese. Keep code, commands and commit subjects in English. Keep the Japanese and English README instructions aligned.
- Edit src/ and regenerate dist/standalone.html with `make standalone`. Keep the browser generator offline and dependency-free.
- Run `make check` and `make ui` after changing the generator, the page or the build. For integration use `make integration TEMPLATE=../kirimasim-uvm-template` with KIRIMASIM and UVM_HOME set. Record what was actually tested.
- Keep project creation compatible with create/1 and sim/1. Preserve the preview, plan ID check, separate tb/builder.toml and exclusive file creation.
- Keep temporary kits, simulators, credentials, local machine paths and run logs outside the repository. Use a GitHub noreply address for commits.
- Changes to this repository do not deploy the separate Sites instance or publish GitHub Pages.

## AI assistance and verification evidence

Follow the [AI policy](AI_POLICY.md). Record AI assistance with `Assisted-by: <tool>:<model and version>`. Do not credit AI as a co-author. Separate changes to existing test expectations from implementation.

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

When reporting a problem, cite the relevant clause or specification section and provide your own minimal example.
