import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import App from './App'
import resumeData from './resumeData'
import { loadStyles } from './themes'

let root

beforeEach(() => {
	window.localStorage.clear()
	delete document.documentElement.dataset.theme
	window.HTMLElement.prototype.scrollIntoView = jest.fn()
	window.scrollTo = jest.fn()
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
// a theme waits for its css
const pick = (el) =>
	act(async () => {
		el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
		await loadStyles()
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

it('keeps the phone number for the resume', () => {
	expect(resumeData.phone).toBeTruthy()
	expect(root.textContent).not.toContain(resumeData.phone)
	expect(root.querySelector('a[href^="tel:"]')).toBe(null)
})

it('starts with a few graphics and folds the rest away again', () => {
	const count = () => root.querySelectorAll('#graphics .art').length
	const all = resumeData.graphics.flatMap((set) => set.items)
	expect(count()).toBe(6)
	click(button(`Show all ${all.length} graphics`))
	expect(count()).toBe(all.length)
	click(button('Show fewer graphics'))
	expect(count()).toBe(6)
})

it('plays the song that is picked, under its row', () => {
	const rows = () => root.querySelectorAll('.media-songs li')
	expect(root.querySelectorAll('iframe')).toHaveLength(0)
	expect(rows()).toHaveLength(5)
	click(button('Show all 10 songs'))
	expect(rows()).toHaveLength(resumeData.music.length)
	click(button(resumeData.music[8].name))
	expect(rows()[8].querySelector('iframe').title).toContain(
		resumeData.music[8].name
	)
	click(button('Show fewer songs'))
	expect(rows()).toHaveLength(5)
	expect(root.querySelector('iframe')).toBeNull()
})

it('shows every video and plays the one that is picked', () => {
	click(button('Show all 11 videos'))
	const rows = root.querySelectorAll('.media-videos .media-row')
	expect(rows).toHaveLength(resumeData.videos.length)
	expect(root.querySelector('.video')).toBeNull()
	click(rows[2])
	expect(root.querySelector('.video').src).toContain(
		`/embed/${resumeData.videos[2].id}?`
	)
	click(rows[2])
	expect(root.querySelector('.video')).toBeNull()
})

it('turns the journey into a resume', async () => {
	await pick(button('Read it as a resume'))
	expect(document.documentElement.dataset.theme).toBe('hr')
	expect(root.querySelectorAll('.stop')).toHaveLength(resumeData.jobs.length)
	expect(root.querySelector('details:not([open])')).toBeNull()
})

it('puts a Start menu on the Windows themes that leads to every section', async () => {
	expect(root.querySelector('.start')).toBeNull()
	click(root.querySelector('.theme-toggle'))
	await pick(root.querySelector('input[value="xp"]'))
	expect(document.documentElement.dataset.desktop).toBe('windows')
	click(root.querySelector('.start-button'))
	const links = [...root.querySelectorAll('.start-main a')]
	expect(links.length).toBeGreaterThan(0)
	links.forEach((a) => {
		expect(root.querySelector(a.getAttribute('href'))).not.toBeNull()
	})
	await pick(button('Shut down'))
	expect(document.documentElement.dataset.theme).toBe('boot')
	expect(document.documentElement.dataset.desktop).toBeUndefined()
})

it('lets a visitor like a stop on the Instagram theme', async () => {
	expect(root.querySelector('.stop-like')).toBeNull()
	click(root.querySelector('.theme-toggle'))
	await pick(root.querySelector('input[value="insta"]'))
	const like = root.querySelector('.stop-like')
	expect(like.getAttribute('aria-pressed')).toBe('false')
	click(like)
	expect(like.getAttribute('aria-pressed')).toBe('true')
})

it('tells the latest first, and HR mode shows everything', async () => {
	const last = resumeData.journey[resumeData.journey.length - 1]
	expect(root.querySelector('.stop').id).toBe(`stop-${last.id}`)
	expect(root.querySelectorAll('.skills h3')).toHaveLength(4)
	click(button('groups of skills'))
	expect(root.querySelectorAll('.skills h3')).toHaveLength(
		resumeData.skills.length
	)
	click(button('more projects'))
	const names = [...root.querySelectorAll('.tile h3, .project-row h4')].map(
		(h) => h.textContent
	)
	expect(names.sort()).toEqual(resumeData.portfolio.map((p) => p.name).sort())
	await pick(button('Read it as a resume'))
	expect(root.querySelectorAll('.tile, .project-row')).toHaveLength(
		resumeData.portfolio.length
	)
})
