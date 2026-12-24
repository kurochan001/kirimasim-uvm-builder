PYTHON ?= python3
.DEFAULT_GOAL := check
.PHONY: standalone check ui integration pages

standalone:
	$(PYTHON) scripts/build.py

check:
	$(PYTHON) tests/check.py

ui:
	$(PYTHON) tests/ui.py

integration:
	@test -n "$(TEMPLATE)" || { echo "Set TEMPLATE to a trusted Git clone" >&2; exit 2; }
	$(PYTHON) tests/check.py --template "$(TEMPLATE)"

pages: standalone
	mkdir -p dist/pages
	cp dist/standalone.html dist/pages/index.html
