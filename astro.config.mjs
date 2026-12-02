import { readFileSync } from 'node:fs'
import { unified } from '@astrojs/markdown-remark'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, fontProviders } from 'astro/config'
import { responsiveImages } from './src/integrations/responsive-images.ts'
import { rehypeEditorial } from './src/plugins/rehype-editorial.ts'
import { rehypeMarkup } from './src/plugins/rehype-markup.ts'
import { remarkImages } from './src/plugins/remark-images.ts'
import { remarkSiblingLinks } from './src/plugins/remark-sibling-links.ts'

// Inter (opsz + wght axes) from the pinned Fontsource package, one @font-face per subset and style.
// The npm font provider can't read local files in this Astro version, so the local provider points at the package.
// unicode.json maps each subset to its unicode-range, so browsers only download the subsets a page uses.
// Latin goes first: Astro sizes the metric-matched fallback font from the first variant.
const { latin, ...INTER_OTHER_SUBSETS } = JSON.parse(
	readFileSync(new URL('./node_modules/@fontsource-variable/inter/unicode.json', import.meta.url), 'utf8')
)
const INTER_VARIANTS = Object.entries({ latin, ...INTER_OTHER_SUBSETS }).flatMap(([subset, unicodeRange]) =>
	['normal', 'italic'].map((style) => ({
		weight: '100 900',
		style,
		unicodeRange: unicodeRange.split(','),
		src: [`@fontsource-variable/inter/files/inter-${subset}-opsz-${style}.woff2`],
	}))
)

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
			name: 'Inter',
			cssVariable: '--font-inter',
			options: { variants: INTER_VARIANTS },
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
