import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import App from './App'
import resumeData from './resumeData'

let root

beforeEach(() => {
	window.localStorage.clear()
	window.HTMLElement.prototype.scrollIntoView = jest.fn()
	root = document.createElement('div')
	document.body.appendChild(root)
	act(() => {
		ReactDOM.render(<App />, root)
	})
})

afterEach(() => {
	ReactDOM.unmountComponentAtNode(root)
	root.remove()
})

const click = (el) =>
	act(() => {
		el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
	})
const button = (text) =>
	[...root.querySelectorAll('button')].find((b) => b.textContent.includes(text))

it('has a bar and a stop for every part of the journey', () => {
	const stops = resumeData.journey
	expect(root.querySelectorAll('.bar')).toHaveLength(stops.length)
	stops.forEach((stop) => {
		expect(root.querySelector(`#stop-${stop.id} h3`).textContent).toBe(
			stop.title
		)
	})
})

it('starts with a few graphics and folds the rest away again', () => {
	const count = () => root.querySelectorAll('#graphics .art').length
	const all = resumeData.graphics.flatMap((set) => set.items)
	expect(count()).toBe(6)
	click(button('Show all'))
	expect(count()).toBe(all.length)
	click(button('Show fewer graphics'))
	expect(count()).toBe(6)
})

it('loads one player for the song that is picked, and all when expanded', () => {
	const players = () => root.querySelectorAll('.tracks iframe').length
	expect(root.querySelectorAll('iframe')).toHaveLength(0)
	click(button(resumeData.music[1].name))
	expect(players()).toBe(1)
	click(button('Show all players'))
	expect(players()).toBe(resumeData.music.length)
})

it('shows every video and plays the one that is picked', () => {
	const clips = root.querySelectorAll('button.clip')
	expect(clips).toHaveLength(resumeData.videos.length)
	expect(root.querySelector('.video')).toBeNull()
	click(clips[2])
	expect(root.querySelector('.video').src).toContain(
		`/embed/${resumeData.videos[2].id}?`
	)
	click(clips[2])
	expect(root.querySelector('.video')).toBeNull()
})

it('turns the journey into a resume', () => {
	click(button('Read it as a resume'))
	expect(document.documentElement.dataset.theme).toBe('hr')
	expect(root.querySelectorAll('.stop')).toHaveLength(resumeData.journey.length)
	expect(root.querySelector('details:not([open])')).toBeNull()
})

it('puts a Start menu on the Windows themes that leads to every section', () => {
	expect(root.querySelector('.start')).toBeNull()
	click(root.querySelector('.theme-toggle'))
	click(root.querySelector('input[value="xp"]'))
	expect(document.documentElement.dataset.desktop).toBe('windows')
	click(root.querySelector('.start-button'))
	const links = [...root.querySelectorAll('.start-main a')]
	expect(links.length).toBeGreaterThan(0)
	links.forEach((a) => {
		expect(root.querySelector(a.getAttribute('href'))).not.toBeNull()
	})
	click(button('Shut down'))
	expect(document.documentElement.dataset.theme).toBe('boot')
	expect(document.documentElement.dataset.desktop).toBeUndefined()
})

it('lets a visitor like a stop on the Instagram theme', () => {
	expect(root.querySelector('.stop-like')).toBeNull()
	click(root.querySelector('.theme-toggle'))
	click(root.querySelector('input[value="insta"]'))
	const like = root.querySelector('.stop-like')
	expect(like.getAttribute('aria-pressed')).toBe('false')
	click(like)
	expect(like.getAttribute('aria-pressed')).toBe('true')
})
