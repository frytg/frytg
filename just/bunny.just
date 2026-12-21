# rclone remote `bunny` + bucket for the S3-compatible Bunny storage zone
S3_SOPS_FILE := '.env.s3.sops.yaml'

# sync public/ to the S3 bunny storage zone (called by `just publish`; pass --dry-run to preview)
_bunny-sync *flags:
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
