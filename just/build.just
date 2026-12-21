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

# full publish pipeline: ATProto publish → build → deploy → purge → verify
[group('BUILD')]
publish:
	# just atproto-init
	just atproto-publish
	just build
	just _bunny-sync
	just purge
	just atproto-verify-build
