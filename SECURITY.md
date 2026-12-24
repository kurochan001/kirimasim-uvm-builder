# Security policy

[日本語](SECURITY.ja.md) · This English text is the main version; the Japanese version follows it, and where they differ, this text holds.

## Reporting a vulnerability

Please report security vulnerabilities privately through GitHub's private vulnerability reporting: open the **Security** tab of [this repository](https://github.com/kurochan001/kirimasim-uvm-builder) and choose **Report a vulnerability**. Do not open a public issue for a security problem.

We will acknowledge the report, investigate, and coordinate a fix and disclosure with you.

## Scope

This policy covers the builder page and the contents of the generated ZIP, including `generate.py` and the VS Code tasks. Report a vulnerability in the simulator under the [security policy of kirimasim](https://github.com/kurochan001/kirimasim/blob/main/SECURITY.md). If you are not sure where a problem belongs, report it here.

## Supported versions

This repository has no tagged releases. Fixes go to the `main` branch. Download `dist/standalone.html` again and generate a new kit to receive them. Projects that already exist are not updated.

When reporting a vulnerability, include the commit from `git rev-parse HEAD`. If you downloaded only the HTML file, include its SHA-256 instead. Remove personal data and local paths from logs before you attach them.
