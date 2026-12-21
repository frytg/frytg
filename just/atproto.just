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
