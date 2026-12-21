import { readFileSync } from 'node:fs'
import { unified } from '@astrojs/markdown-remark'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, fontProviders } from 'astro/config'
import { responsiveImages } from './src/integrations/responsive-images.ts'
import { rehypeEditorial } from './src/plugins/rehype-editorial.ts'
import { rehypeMarkup } from './src/plugins/rehype-markup.ts'
import { remarkImages } from './src/plugins/remark-images.ts'
import { remarkSiblingLinks } from './src/plugins/remark-sibling-links.ts'

/**
 * Build Astro local font variants from a Fontsource package's unicode.json,
 * placing the latin subset first so Astro sizes metric-matched fallbacks from it.
 * @param {string} pkg Package name in node_modules.
 * @param {string} slug Filename prefix inside `files/`.
 * @param {string} fileToken Axis or weight segment in the woff2 filename (`opsz` or `400`).
 * @param {string} weight CSS font-weight value or range.
 * @param {readonly string[]} styles Font styles to include.
 * @returns {Array<{ weight: string; style: string; unicodeRange: string[]; src: string[] }>} Local provider variants.
 */
const fontsourceVariants = (pkg, slug, fileToken, weight, styles) => {
	const { latin, ...otherSubsets } = JSON.parse(
		readFileSync(new URL(`./node_modules/${pkg}/unicode.json`, import.meta.url), 'utf8')
	)
	return Object.entries({ latin, ...otherSubsets }).flatMap(([subset, unicodeRange]) =>
		styles.map((style) => ({
			weight,
			style,
			unicodeRange: unicodeRange.split(','),
			src: [`${pkg}/files/${slug}-${subset}-${fileToken}-${style}.woff2`],
		}))
	)
}

// Self-hosted fonts from pinned Fontsource packages, one @font-face per subset and style.
// The npm font provider can't read local files in this Astro version, so the local provider points at each package.
const GEIST_VARIANTS = fontsourceVariants('@fontsource-variable/geist', 'geist', 'wght', '100 900', [
	'normal',
	'italic',
])
const INSTRUMENT_SERIF_VARIANTS = fontsourceVariants('@fontsource/instrument-serif', 'instrument-serif', '400', '400', [
	'normal',
	'italic',
])
const GEIST_MONO_VARIANTS = [
	...fontsourceVariants('@fontsource/geist-mono', 'geist-mono', '400', '400', ['normal', 'italic']),
	...fontsourceVariants('@fontsource/geist-mono', 'geist-mono', '500', '500', ['normal']),
]

export default defineConfig({
	site: 'https://www.frytg.digital',
	trailingSlash: 'always',
	output: 'static',
	outDir: 'public',
	publicDir: 'static',
	integrations: [responsiveImages()],
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Geist',
			cssVariable: '--font-geist',
			options: { variants: GEIST_VARIANTS },
		},
		{
			provider: fontProviders.local(),
			name: 'Instrument Serif',
			cssVariable: '--font-instrument-serif',
			options: { variants: INSTRUMENT_SERIF_VARIANTS },
		},
		{
			provider: fontProviders.local(),
			name: 'Geist Mono',
			cssVariable: '--font-geist-mono',
			options: { variants: GEIST_MONO_VARIANTS },
		},
	],
	markdown: {
		processor: unified({
			remarkPlugins: [remarkSiblingLinks, remarkImages],
			rehypePlugins: [rehypeMarkup, rehypeEditorial],
		}),
		// token colors come from the --astro-code-* variables in assets/css/main.css
		shikiConfig: { theme: 'css-variables' },
	},
	image: {
		service: {
			entrypoint: 'astro/assets/services/sharp',
		},
	},
	vite: {
		// Never inline scripts: the CSP has no 'unsafe-inline', and hashed /_astro/* files cache as immutable.
		build: { assetsInlineLimit: 0 },
		plugins: [tailwindcss()],
	},
})
