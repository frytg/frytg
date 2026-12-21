import type { EditorialNode } from './rehype-editorial.ts'
import { test } from '@cross/test'
import { assertEquals, assertStrictEquals } from '@std/assert'
import { rehypeEditorial } from './rehype-editorial.ts'
import { rehypeMarkup } from './rehype-markup.ts'

/**
 * Create a text-bearing element fixture.
 * @param tagName Element tag.
 * @param value Visible text, including optional heading attributes.
 * @returns Source element node.
 */
const element = (tagName: string, value: string): EditorialNode => ({
	type: 'element',
	tagName,
	children: [{ type: 'text', value }],
})

/**
 * Run the production heading and section transforms.
 * @param children Source nodes.
 * @returns Composed root nodes.
 */
const compose = (children: EditorialNode[]): EditorialNode[] => {
	const tree = { type: 'root', children }
	rehypeMarkup()(tree)
	rehypeEditorial()(tree)
	return tree.children
}

/**
 * Check section structure and return its content body.
 * @param section Composed section.
 * @param id Expected heading id and accessible section label.
 * @returns Body children.
 */
const bodyOf = (section: EditorialNode | undefined, id: string): EditorialNode[] => {
	assertStrictEquals(section?.tagName, 'section')
	assertStrictEquals(section?.properties?.ariaLabelledBy, id)
	assertStrictEquals(section?.children?.[0]?.properties?.id, id)
	assertStrictEquals(section?.children?.[1]?.tagName, 'div')
	assertEquals(section?.children?.[1]?.properties?.className, ['editorial-body'])
	return section?.children?.[1]?.children ?? []
}

/**
 * Read the inferred class of a paragraph, or null when it keeps default styling.
 * @param node Body child.
 * @returns Inferred class name.
 */
const inferred = (node: EditorialNode | undefined): string | null => {
	assertStrictEquals(node?.tagName, 'p')
	const classes = (node?.properties?.className as string[] | undefined) ?? []
	return classes.length ? classes[0] : null
}

test('ordinary headings and paragraphs stay untouched', () => {
	const ordinary = [element('h2', 'ordinary heading'), element('p', 'unchanged content')]
	const result = compose(ordinary)
	assertStrictEquals(result[0], ordinary[0])
	assertStrictEquals(result[1], ordinary[1])
	assertStrictEquals(result[0]?.properties?.id, 'ordinary-heading')
})

test('row bodies infer summary on first paragraph and note on last across paragraph counts', () => {
	for (const [count, expected] of [
		[0, []],
		[1, ['editorial-summary']],
		[2, ['editorial-summary', 'editorial-note']],
		[3, ['editorial-summary', null, 'editorial-note']],
	] as const) {
		const paragraphs = Array.from({ length: count }, (_, i) => element('p', `paragraph ${i}`))
		const result = compose([
			element('h2', 'flexible section {#stable-link .editorial-row}'),
			...paragraphs,
			element('h2', 'next section'),
		])
		const body = bodyOf(result[0], 'stable-link')
		assertEquals(
			body.map((node) => inferred(node)),
			[...expected]
		)
		assertStrictEquals(result[1]?.tagName, 'h2')
		assertStrictEquals(result[1]?.properties?.id, 'next-section')
	}
})

test('page opening infers path, intro, context, and first section summary', () => {
	const opening = compose([
		element('p', '`/services`'),
		element('h1', 'page headline'),
		element('p', 'opening sentence'),
		element('p', 'buttons\n{.cta-row}'),
		element('p', 'location line'),
		element('h2', 'first section {.editorial-row}'),
		element('p', 'section body'),
	])
	const openingBody = bodyOf(
		opening.find((node) => node.tagName === 'section' && node.properties?.ariaLabelledBy === 'first-section'),
		'first-section'
	)
	assertStrictEquals(inferred(opening[0]), 'editorial-path')
	assertStrictEquals(inferred(opening[2]), 'editorial-intro')
	assertStrictEquals(inferred(opening[4]), 'editorial-context')
	assertStrictEquals(inferred(openingBody[0]), 'editorial-summary')
})

test('explicit markers win over inference and keep cta-row explicit', () => {
	const explicit = compose([element('h2', 'section {.editorial-section}'), element('p', 'buttons\n{.cta-row}')])
	const explicitBody = bodyOf(explicit[0], 'section')
	assertEquals(explicitBody[0]?.properties?.className, ['cta-row'])
})

test('section bodies infer list leads, media paragraphs, and closing notes', () => {
	const imageNode: EditorialNode = {
		type: 'element',
		tagName: 'p',
		children: [{ type: 'element', tagName: 'img', properties: { src: '/example.webp' } }],
	}
	const chartNode: EditorialNode = {
		type: 'element',
		tagName: 'p',
		children: [
			{
				type: 'element',
				tagName: 'a',
				properties: { href: 'https://example.com' },
				children: [{ type: 'element', tagName: 'img', properties: { src: 'https://example.com/chart.svg' } }],
			},
		],
	}
	const section = compose([
		element('h2', 'chapter {.editorial-section}'),
		element('p', 'three ways to work'),
		element('ul', 'list content'),
		element('p', 'supporting text'),
		imageNode,
		element('p', 'closing line'),
		element('h2', 'outro {.editorial-section}'),
		chartNode,
		element('p', 'contact hint'),
	])
	const chapter = bodyOf(section[0], 'chapter')
	assertStrictEquals(inferred(chapter[0]), 'editorial-list-lead')
	assertStrictEquals(inferred(chapter[2]), null)
	assertStrictEquals(inferred(chapter[4]), 'editorial-note')
	const outro = bodyOf(section[1], 'outro')
	assertStrictEquals(inferred(outro[0]), 'editorial-media')
	assertStrictEquals(inferred(outro[1]), 'editorial-note')
})

test('nested sections, full-width media, and horizontal rules end split rows', () => {
	const image: EditorialNode = {
		type: 'raw',
		value: '<div class="content-column"><picture><img src="/example.webp" alt="example"></picture></div>',
	}
	const separator = element('hr', '')
	const detail = element('p', 'project detail')
	const nested = compose([
		element('h2', 'chapter {.editorial-section}'),
		element('h3', 'project {.editorial-row}'),
		detail,
		image,
		element('h3', 'another project {.editorial-row}'),
		element('ul', 'list content'),
		separator,
		element('h2', 'closing {.editorial-section}'),
		element('p', 'contact'),
	])
	const chapterBody = bodyOf(nested[0], 'chapter')
	assertEquals(bodyOf(chapterBody[0], 'project'), [detail])
	assertStrictEquals(chapterBody[1], image)
	assertStrictEquals(bodyOf(chapterBody[2], 'another-project')[0]?.tagName, 'ul')
	assertStrictEquals(nested[1], separator)
	assertStrictEquals(inferred(bodyOf(nested[2], 'closing')[0]), null)
})

test('inline headings with custom ids and anchors preserve code children and href', () => {
	const inlineHeading: EditorialNode = {
		type: 'element',
		tagName: 'h3',
		children: [element('code', 'sample-tool'), { type: 'text', value: ' {#custom-id .editorial-row}' }],
	}
	const inlineResult = compose([inlineHeading])
	bodyOf(inlineResult[0], 'custom-id')
	assertStrictEquals(inlineHeading.children?.[0]?.children?.[0]?.value, 'sample-tool')
	assertStrictEquals(inlineHeading.children?.at(-1)?.properties?.href, '#custom-id')
})

test('duplicate heading ids get unique suffixes', () => {
	const duplicate = compose([
		element('h2', 'same heading {.editorial-row}'),
		element('h2', 'same heading {.editorial-row}'),
	])
	bodyOf(duplicate[0], 'same-heading')
	bodyOf(duplicate[1], 'same-heading-1')
})
