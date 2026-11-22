const COPY_RESET_MS = 2000

/**
 * Wraps a code block and adds a button that copies its text to the clipboard.
 * The button sits outside the `<pre>` so it stays put while the code scrolls sideways.
 * @param {HTMLPreElement} pre Code block to enhance.
 * @returns {void}
 */
const addCopyButton = (pre) => {
	const wrapper = document.createElement('div')
	wrapper.className = 'code-block'
	pre.replaceWith(wrapper)
	wrapper.append(pre)

	const button = document.createElement('button')
	button.type = 'button'
	button.className = 'code-copy'
	button.textContent = 'copy'
	button.setAttribute('aria-label', 'Copy code to clipboard')
	wrapper.append(button)

	let resetTimer
	button.addEventListener('click', async () => {
		const text = (pre.querySelector('code') ?? pre).textContent ?? ''
		try {
			await navigator.clipboard.writeText(text)
			button.textContent = 'copied'
		} catch {
			button.textContent = 'failed'
		}
		clearTimeout(resetTimer)
		resetTimer = setTimeout(() => {
			button.textContent = 'copy'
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
