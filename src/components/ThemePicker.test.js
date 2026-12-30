import React from 'react'
import ReactDOM from 'react-dom'
import { act, Simulate } from 'react-dom/test-utils'
import App from '../App'
import themes, { loadStyles } from '../themes'

const html = document.documentElement
let root

const start = () => {
	root = document.createElement('div')
	document.body.appendChild(root)
	act(() => {
		ReactDOM.render(<App />, root)
	})
}

const press = (selector) =>
	act(() => {
		root.querySelector(selector).click()
	})

beforeEach(() => {
	window.scrollTo = jest.fn()
})

afterEach(() => {
	ReactDOM.unmountComponentAtNode(root)
	root.remove()
	localStorage.clear()
	delete html.dataset.theme
})

it('starts on the default look, even when the saved one is unknown', () => {
	html.dataset.theme = 'nope'
	start()
	expect(html.dataset.theme).toBe('spectrum')
})

it('applies and remembers the look a visitor picks', async () => {
	start()
	press('.theme-toggle')
	await act(async () => {
		Simulate.change(root.querySelector('input[value="hr"]'), {
			target: { value: 'hr', checked: true },
		})
		// it waits for its css
		await loadStyles()
	})
	expect(html.dataset.theme).toBe('hr')
	expect(localStorage.getItem('theme')).toBe('hr')
})

it('shows a drawing for every theme and closes on Escape', () => {
	start()
	press('.theme-toggle')
	const thumbs = [...root.querySelectorAll('.theme-thumb')]
	// one for each theme, and one for Surprise me
	expect(thumbs).toHaveLength(themes.length + 1)
	thumbs.forEach((t) => expect(t.childElementCount).toBeGreaterThan(0))
	act(() => {
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
	})
	expect(root.querySelector('.theme-panel')).toBeNull()
})

it('closes once a look is pressed, and not while the arrow keys try them', async () => {
	start()
	press('.theme-toggle')
	await act(async () => {
		// what an arrow key does
		root.querySelector('input[value="hr"]').click()
		await loadStyles()
	})
	expect(html.dataset.theme).toBe('hr')
	expect(root.querySelector('.theme-panel')).not.toBeNull()
	await act(async () => {
		root.querySelector('input[value="pop"]').parentNode.lastChild.click()
		await loadStyles()
	})
	expect(html.dataset.theme).toBe('pop')
	expect(root.querySelector('.theme-panel')).toBeNull()
	expect(document.activeElement).toBe(root.querySelector('.theme-toggle'))
})

it('has Surprise me in the list, which picks another theme', async () => {
	start()
	press('.theme-toggle')
	const before = html.dataset.theme
	const last = [...root.querySelectorAll('.theme-options > *')].pop()
	expect(last.textContent).toBe('Surprise me')
	await act(async () => {
		last.click()
		await loadStyles()
	})
	expect(html.dataset.theme).not.toBe(before)
	expect(themes.map((t) => t.id)).toContain(html.dataset.theme)
})
