# kirimasim-uvm-builder

- Reply in Japanese. Keep code, commands and commit subjects in English. Keep the Japanese and English README instructions aligned.
- Edit src/ and regenerate dist/standalone.html with `make standalone`. Keep the browser generator offline and dependency-free.
- Run `make check` and `make ui` after changing the generator, the page or the build. For integration use `make integration TEMPLATE=../kirimasim-uvm-template` with KIRIMASIM and UVM_HOME set. Record what was actually tested.
- Keep project creation compatible with create/1 and sim/1. Preserve the preview, plan ID check, separate tb/builder.toml and exclusive file creation.
- Keep temporary kits, simulators, credentials, local machine paths and run logs outside the repository. Use a GitHub noreply address for commits.
- Changes to this repository do not deploy the separate Sites instance or publish GitHub Pages.

## AI assistance and verification evidence

Follow the [AI policy](AI_POLICY.md). Record AI assistance with `Assisted-by: <tool>:<model and version>`. Do not credit AI as a co-author. Separate changes to existing test expectations from implementation.

Commercial software licenses may restrict reverse engineering, use of a product to develop competing products, or publication of benchmark results. To avoid license violations, keep development independent and make verification reproducible, we apply the following rules even when a particular license permits these activities.

For commercial simulators and other commercial programs used to investigate behavior, compare results or verify a design or implementation, the following actions are prohibited.

- Running the products or comparing their behavior, performance or results
- Reverse engineering the products or inspecting their internals
- Asking someone else to do any of the above

Do not use or post output or diagnostics from these products. This includes third-party results, anonymized excerpts and summaries. Do not share this material through attachments or external links.

When reporting a problem, cite the relevant clause or specification section and provide your own minimal example.
