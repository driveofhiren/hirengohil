import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import App from '../App'
import data from '../resumeData'
import { loadStyles } from '../themes'
import buildFiles, { search } from './files'
import buildApp from './apps'
import { lay, MINES, outcome, reveal } from './mines'
import windows, { FULL, none, onTop, placeOf, zoneAt } from './windows'

const desk = { w: 1200, h: 700 }
const open = (state, spec) =>
	windows(state, { type: 'open', spec, size: [600, 400], desk })

it('opens, stacks, minimises and closes windows', () => {
	let s = open(open(none, 'mail'), 'mines')
	expect(onTop(s)).toBe(2)
	// the same thing never opens twice
	s = open(s, 'mail')
	expect(s.list).toHaveLength(2)
	expect(onTop(s)).toBe(1)
	s = windows(s, { type: 'leave', id: 1, phase: 'min' })
	expect(onTop(s)).toBe(2)
	s = windows(s, { type: 'left', id: 1 })
	expect(s.list[0].min).toBe(true)
	s = windows(s, { type: 'leave', id: 2, phase: 'close' })
	s = windows(s, { type: 'left', id: 2 })
	expect(s.list).toHaveLength(1)
	expect(onTop(s)).toBeUndefined()
	expect(onTop(windows(s, { type: 'focus', id: 1 }))).toBe(1)
})

it('snaps at the edges and never loses a title bar', () => {
	const all = { snap: true, quarters: true }
	expect(zoneAt(600, 0, desk, all)).toBe(FULL)
	expect(zoneAt(0, 350, desk, all)).toEqual([0, 0, 0.5, 1])
	expect(zoneAt(1200, 690, desk, all)).toEqual([0.5, 0.5, 0.5, 0.5])
	expect(zoneAt(0, 350, desk, { snap: false })).toBe(null)
	const lost = { x: 5000, y: -300, w: 600, h: 400, zone: null }
	expect(placeOf(lost, desk)).toMatchObject({ x: 1120, y: 0 })
})

it('has a window for every file, and finds them all', () => {
	const files = buildFiles(data)
	const items = [
		...files.all,
		...files.programs,
		...files.more,
		...Object.values(files.folders).flatMap((f) => f.items),
	]
	items.forEach((item) => {
		expect(item.name).toBeTruthy()
		if (!item.open) expect(item.url).toBeTruthy()
		else if (item.open !== 'crash') {
			const app = buildApp(item.open, { files, data })
			expect(app.name).toBeTruthy()
			expect(app.View).toBeTruthy()
		}
	})
	expect(search(files.all, 'accenture')[0].open).toBe('stop:accenture')
	expect(search(files.all, 'zzzz')).toHaveLength(0)
})

it('plays Minesweeper by the rules', () => {
	const board = lay(40)
	expect(board.filter((c) => c.mine)).toHaveLength(MINES)
	expect(board[40]).toMatchObject({ mine: false, near: 0 })
	expect(reveal(board, 40).filter((c) => c.open).length).toBeGreaterThan(8)
	const mine = board.findIndex((c) => c.mine)
	expect(outcome(reveal(board, mine))).toBe('lost')
	const won = board.reduce((b, c, i) => (c.mine ? b : reveal(b, i)), board)
	expect(outcome(won)).toBe('won')
})

it('runs a computer in the Windows themes', async () => {
	window.scrollTo = jest.fn()
	localStorage.clear()
	await loadStyles()
	document.documentElement.dataset.theme = 'xp'
	const root = document.createElement('div')
	document.body.appendChild(root)
	act(() => {
		ReactDOM.render(<App />, root)
	})
	const click = (el) =>
		act(() => {
			el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
		})
	const names = () =>
		[...root.querySelectorAll('.win')].map((w) => w.getAttribute('aria-label'))
	expect(names()).toEqual(['Welcome'])
	expect(root.textContent).not.toContain(data.phone)
	click(root.querySelector('.start-button'))
	click(
		[...root.querySelectorAll('.start-main button')].find((b) =>
			b.textContent.includes('My journey')
		)
	)
	expect(names()).toEqual(['Welcome', 'My journey'])
	expect(root.querySelectorAll('.files .file')).toHaveLength(
		data.journey.length
	)
	click(root.querySelector('.files .file'))
	expect(names()).toHaveLength(3)
	await act(async () => {
		root
			.querySelector('.win[data-active] .win-close')
			.dispatchEvent(new MouseEvent('click', { bubbles: true }))
	})
	expect(names()).toEqual(['Welcome', 'My journey'])
	ReactDOM.unmountComponentAtNode(root)
	root.remove()
})
