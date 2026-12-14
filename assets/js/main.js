const COPY_RESET_MS = 2000

/**
 * Wraps a code block with a header bar (optional language label + copy button).
 * The bar sits outside the `<pre>` so controls stay put while the code scrolls sideways.
 * @param {HTMLPreElement} pre Code block to enhance.
 * @returns {void}
 */
const addCopyButton = (pre) => {
	const wrapper = document.createElement('div')
	wrapper.className = 'code-block'
	pre.replaceWith(wrapper)

	const bar = document.createElement('div')
	bar.className = 'code-block__bar'

	const rawLang = (pre.dataset.language ?? '').trim().toLowerCase()
	if (rawLang && rawLang !== 'plaintext' && rawLang !== 'text') {
		const lang = document.createElement('span')
		lang.className = 'code-block__lang'
		lang.textContent = rawLang
		bar.append(lang)
	}

	const button = document.createElement('button')
	button.type = 'button'
	button.className = 'code-copy'
	button.textContent = 'copy'
	button.setAttribute('aria-label', 'Copy code to clipboard')
	bar.append(button)

	wrapper.append(bar, pre)

	let resetTimer
	button.addEventListener('click', async () => {
		const text = (pre.querySelector('code') ?? pre).textContent ?? ''
		try {
			await navigator.clipboard.writeText(text)
			button.textContent = 'copied'
			button.dataset.state = 'copied'
		} catch {
			button.textContent = 'failed'
			button.dataset.state = 'failed'
		}
		clearTimeout(resetTimer)
		resetTimer = setTimeout(() => {
			button.textContent = 'copy'
			delete button.dataset.state
		}, COPY_RESET_MS)
	})
}

document.addEventListener('DOMContentLoaded', () => {
	if (navigator.clipboard) {
		document.querySelectorAll('main pre').forEach(addCopyButton)
	}
})

document.addEventListener('DOMContentLoaded', () => {
	const scroll = document.querySelector('[data-nav-scroll]')
	if (!scroll) return

	const update = () => {
		const { scrollLeft, scrollWidth, clientWidth } = scroll
		const overflow = scrollWidth > clientWidth + 1
		const atEnd = scrollLeft + clientWidth >= scrollWidth - 2

		scroll.classList.toggle('nav-scroll--overflow', overflow && !atEnd)
		scroll.classList.toggle('nav-scroll--at-end', atEnd)
	}

	scroll.addEventListener('scroll', update, { passive: true })
	window.addEventListener('resize', update)
	update()
})
