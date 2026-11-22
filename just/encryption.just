# open an encrypted file in the editor
[group('ENCRYPTION')]
edit-key file:
	EDITOR=nano sops edit {{ file }}

alias ek := edit-key

# decrypt one file next to its encrypted source
[confirm('This overwrites the decrypted file. Continue?')]
[group('ENCRYPTION')]
decrypt-key file:
	sops --output $(echo {{ file }} | sed 's/\.sops//g') --decrypt {{ file }}

# list every encrypted file in the repo
_sops-files:
	@find . -name '*.sops.*' -not -name '.sops.yaml' -not -path '*/node_modules/*' -not -path '*/.git/*' | sort

# re-encrypt all files for the recipients in .sops.yaml (run after changing .sops.yaml)
[group('ENCRYPTION')]
update-keys:
	#!/usr/bin/env bash
	set -euo pipefail
	while IFS= read -r file; do
		sops updatekeys -y "$file"
	done < <(just _sops-files)

# rotate the data key of all files
[group('ENCRYPTION')]
rotate-keys:
	#!/usr/bin/env bash
	set -euo pipefail
	while IFS= read -r file; do
		sops rotate --in-place "$file"
	done < <(just _sops-files)
