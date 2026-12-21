# run Astro dev server locally
[group('DEV')]
dev:
	ASTRO_TELEMETRY_DISABLED=1 bun x --no-install astro dev

# preview the production build locally
[group('DEV')]
preview:
	ASTRO_TELEMETRY_DISABLED=1 bun x --no-install astro preview
