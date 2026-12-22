import React from 'react'
import ReactDOM from 'react-dom'
import { act, Simulate } from 'react-dom/test-utils'
import App from '../App'

const html = document.documentElement
let root

const start = () => {
	root = document.createElement('div')
	document.body.appendChild(root)
	act(() => {
		ReactDOM.render(<App />, root)
	})
}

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
	act(() => {
		root.querySelector('.theme-toggle').click()
	})
	const hr = root.querySelector('input[value="hr"]')
	act(() => {
		Simulate.change(hr, { target: { value: 'hr', checked: true } })
	})
	expect(html.dataset.theme).toBe('hr')
	expect(localStorage.getItem('theme')).toBe('hr')
})
