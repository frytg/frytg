# lint JS/TS with oxlint
[group('LOCAL')]
lint:
	bun x --no-install oxlint

# lint specific files (called by the pre-commit hook)
[group('LOCAL')]
lint-files *files:
	bun x --no-install oxlint {{ files }}

# auto-fix lint issues and format with oxfmt
[group('LOCAL')]
format:
	bun x --no-install oxlint --fix
	bun x --no-install oxfmt

# format specific files (called by the pre-commit hook)
[group('LOCAL')]
format-files *files:
	bun x --no-install oxfmt {{ files }}

# fail when a file needs formatting
[group('LOCAL')]
format-check:
	bun x --no-install oxfmt --check

# check formatting of specific files (called by the hook check)
[group('LOCAL')]
format-check-files *files:
	bun x --no-install oxfmt --check {{ files }}

# generate Astro types, then type-check the project
[group('LOCAL')]
typecheck:
	ASTRO_TELEMETRY_DISABLED=1 bun x --no-install astro sync
	bun check

# run the tests in random order
[group('LOCAL')]
test *args:
	bun test --randomize {{ args }}

# run the tests under Node (production runtime)
[group('LOCAL')]
test-node *args:
	node --test {{ args }}

# run the checks CI runs (lint, format-check, typecheck, test, test-node)
[group('LOCAL')]
pre-push: lint format-check typecheck test test-node
