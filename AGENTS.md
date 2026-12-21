# AGENTS.md

Personal site for [frytg.digital](https://www.frytg.digital/) — Astro static site, Tailwind CSS v4. Runtime is Node; bun
is the package manager and bin runner; tools are pinned in `mise.toml`.

## Dev environment

Task runner: [just](https://github.com/casey/just). The root `justfile` imports topic files in `just/*.just` — run `just` to list all commands.

- Install toolchain + deps: `just install` (mise + bun), then `just hooks-install` once per clone
- ATProto cover prep needs `magick` from `brew install imagemagick` (not mise — see `WEB.md`)
- Run locally: `just dev` (Astro server)
- Production build: `just build`
- Checks: `just lint`, `just format-check`, `just typecheck`, `just test`, `just test-node` (all: `just pre-push`)

## Project layout

- `justfile` & `just/*.just` — task runner entry point and topic recipe files (`setup`, `local`, `dev`, `build`, `atproto`, `bunny`, `encryption`)
- `hk.pkl` — git hooks (pre-commit format/lint/secret scan, commit-msg, pre-push)
- `.tangled/workflows/` — CI (`lint.yml`, `test.yml`) and the GitHub mirror
- `content/` — Markdown pages and blog posts
- `src/` — Astro layouts, pages, collections, and image pipeline
- `assets/css/` — Tailwind theme and styles (`main.css` is the source of truth for tokens)
- `static/` — files copied as-is into the build
- `public/` — build output (do not edit by hand)
- `.agents/skills/` — project skills. `seo-summaries` drafts five `seo_description` teasers from a blog post path and does not edit the file

## Docs

Website documentation — content authoring, editorial layout, image pipeline, deploy — lives in `WEB.md`. Write new docs about the site there, not here.

`README.md` is the public GitHub index for the profile; keep it free of repo docs.

## Design

Read [DESIGN.md](https://tangled.org/frytg.digital/dotfiles/blob/main/docs/DESIGN.md) before changing UI, colors, typography, or layout. Match existing tokens and patterns; do not introduce new accent colors, shadows, or rounded components unless DESIGN.md is updated first.

## Code style

- Lint with oxlint (`.oxlintrc.json`), format with oxfmt (`.oxfmtrc.json`)
- Keep changes scoped; this is a small static site, not a component library
- Do not commit secrets (`.env.sops.yaml`, decrypted env files)
