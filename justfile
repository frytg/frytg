import 'just/encryption.just' # sops key recipes (edit, decrypt, update, rotate)

# run `just` in the CLI to see the list of shortcuts
_default:
	@just --list

# use a default sops file, or allow to be overridden by SOPS_ENV_FILE environment variable
DEFAULT_SOPS_FILE := '.env.sops.yaml'
SELECTED_SOPS_FILE := env('SOPS_ENV_FILE', DEFAULT_SOPS_FILE)

# rclone remote `bunny` + bucket for the S3-compatible Bunny storage zone
S3_SOPS_FILE := '.env.s3.sops.yaml'

# run a command with the selected sops file (injecting environment variables)
_env *args:
	@echo "Running command with SOPS > {{ args }}"
	@sops exec-env {{ SELECTED_SOPS_FILE }} "{{ args }}"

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

# build the site for production
[group('BUILD')]
build:
	just test
	rm -rf public
	rm -f .astro/data-store.json node_modules/.astro/data-store.json
	ASTRO_TELEMETRY_DISABLED=1 bun x --no-install astro build
	just verify-build
	node .scripts/verify-site.ts

# verify public/ contains no dev-server URLs
[group('BUILD')]
verify-build:
	node .scripts/verify-production-build.ts

# initialize Standard.site publication (one-time; requires ATP credentials in SOPS)
[group('ATP')]
atproto-init:
	just _env "node .scripts/atproto-init.ts"

# verify Sequoia paths match blog filename slugs
[group('ATP')]
atproto-verify-paths:
	node .scripts/verify-atproto-paths.ts

# preview ATProto publish (paths + Sequoia dry-run when credentials exist)
[group('ATP')]
atproto-dry-run:
	just atproto-prepare-covers
	just atproto-verify-paths
	just _env "bun x --no-install sequoia publish --dry-run"

# verify built HTML contains ATProto verification tags
[group('ATP')]
atproto-verify-build:
	node .scripts/verify-atproto-build.ts

# prepare cover images for ATProto records
[group('ATP')]
atproto-prepare-covers:
	node .scripts/prepare-atproto-covers.ts

# publish blog posts to ATProto (Standard.site)
[group('ATP')]
atproto-publish:
	just atproto-prepare-covers
	just atproto-verify-paths
	just _env "bun x --no-install sequoia publish"

# update the site.standard.publication icon on the PDS (Bluesky embed-card favicon)
[group('ATP')]
atproto-update-publication-icon:
	just _env "node .scripts/atproto-update-publication-icon.ts"

# full publish pipeline: ATProto publish → build → deploy → purge → verify
[group('BUILD')]
publish:
	# just atproto-init
	just atproto-publish
	just build
	just deploy
	just purge
	just atproto-verify-build

# sync public/ to the S3 bunny storage zone (pass --dry-run to preview)
[group('BUNNY')]
deploy *flags:
	just verify-build
	@sops exec-env {{ S3_SOPS_FILE }} 'rclone sync ./public "bunny:$BUNNY_S3_BUCKET" --checksum --fast-list --delete-after --stats-one-line -v {{ flags }}'

# list files in the S3 bunny storage zone
[group('BUNNY')]
ls-s3:
	@sops exec-env {{ S3_SOPS_FILE }} 'rclone lsl "bunny:$BUNNY_S3_BUCKET"'

# purge bunny pull zone cache
[group('BUNNY')]
purge:
	just _env "node .scripts/purge-bunny-pull-zone.ts"

# preview the production build locally
[group('DEV')]
preview:
	ASTRO_TELEMETRY_DISABLED=1 bun x --no-install astro preview

# run Astro dev server locally
[group('DEV')]
dev:
	ASTRO_TELEMETRY_DISABLED=1 bun x --no-install astro dev
