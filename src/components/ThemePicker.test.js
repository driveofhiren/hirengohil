import React from 'react'
import ReactDOM from 'react-dom'
import { act, Simulate } from 'react-dom/test-utils'
import App from '../App'
import themes from '../themes'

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

it('applies and remembers the look a visitor picks', () => {
	start()
	press('.theme-toggle')
	act(() => {
		Simulate.change(root.querySelector('input[value="hr"]'), {
			target: { value: 'hr', checked: true },
		})
	})
	expect(html.dataset.theme).toBe('hr')
	expect(localStorage.getItem('theme')).toBe('hr')
})

it('shows a drawing for every theme and closes on Escape', () => {
	start()
	press('.theme-toggle')
	const thumbs = [...root.querySelectorAll('.theme-thumb')]
	expect(thumbs).toHaveLength(themes.length)
	thumbs.forEach((t) => expect(t.childElementCount).toBeGreaterThan(0))
	act(() => {
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
	})
	expect(root.querySelector('.theme-panel')).toBeNull()
})
