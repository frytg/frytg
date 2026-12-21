# install pinned tools (mise) and package dependencies (bun)
[group('DEV-SETUP')]
install:
	mise install
	bun install

# bump tool pins and dependencies, then format
[group('DEV-SETUP')]
update:
	mise upgrade --bump -y --local
	mise outdated --quiet
	bun update
	just format
	-bun outdated

# install the git hooks (pre-commit, commit-msg, pre-push)
[group('DEV-SETUP')]
hooks-install:
	hk install
