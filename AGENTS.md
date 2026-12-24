# kirimasim-uvm-builder

- Reply in Japanese. Keep code, commands and commit subjects in English. Keep the Japanese and English README instructions aligned.
- Edit src/ and regenerate dist/standalone.html with `make standalone`. Keep the browser generator offline and dependency-free.
- Run `make check` and `make ui` after changing the generator, the page or the build. For integration use `make integration TEMPLATE=../kirimasim-uvm-template` with KIRIMASIM and UVM_HOME set. Record what was actually tested.
- Keep project creation compatible with create/1 and sim/1. Preserve the preview, plan ID check, separate tb/builder.toml and exclusive file creation.
- Keep temporary kits, simulators, credentials, local machine paths and run logs outside the repository. Use a GitHub noreply address for commits.
- Changes to this repository do not deploy the separate Sites instance or publish GitHub Pages.
