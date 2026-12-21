import 'just/setup.just' # install and update tools, dependencies, and git hooks
import 'just/local.just' # lint, format, typecheck, test, and pre-push checks
import 'just/dev.just' # local Astro dev server and production preview
import 'just/build.just' # production build, verification, and full publish pipeline
import 'just/atproto.just' # ATProto (Standard.site) publishing and verification
import 'just/bunny.just' # Bunny Storage S3 sync, listing, and pull-zone purge
import 'just/encryption.just' # sops key recipes (edit, decrypt, update, rotate)

# use a default sops file, or allow override via SOPS_ENV_FILE
DEFAULT_SOPS_FILE := '.env.sops.yaml'
SELECTED_SOPS_FILE := env('SOPS_ENV_FILE', DEFAULT_SOPS_FILE)

# run `just` in the CLI to see the list of shortcuts
_default:
	@just --list

# run a command with the selected sops file (injecting environment variables)
_env *args:
	@echo "Running command with SOPS > {{ args }}"
	@sops exec-env {{ SELECTED_SOPS_FILE }} "{{ args }}"
