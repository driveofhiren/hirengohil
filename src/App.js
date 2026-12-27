import React, { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Header from './components/Header'
import Journey from './components/Journey'
import Portfolio from './components/Portfolio'
import Resume from './components/Resume'
import Graphics from './components/Graphics'
import Music from './components/Music'
import Footer from './components/Footer'
import resumeData from './resumeData'
import themes, { DEFAULT_THEME, loadStyles } from './themes'

const find = (id) => themes.find((t) => t.id === id)

// The script in public/index.html has already put the saved theme, or the one
// from a ?theme= link, on <html> before the first paint.
const firstTheme = () =>
	find(document.documentElement.dataset.theme) || find(DEFAULT_THEME)

const loadFonts = ({ id, fonts }) => {
	if (!fonts || document.getElementById(`fonts-${id}`)) return
	const link = document.createElement('link')
	link.id = `fonts-${id}`
	link.rel = 'stylesheet'
	link.href = fonts
	document.head.appendChild(link)
}

// The section being read, if the page has been scrolled. Layouts differ in
// height, so a new theme has to scroll back to it.
const currentSection = () => {
	if (window.scrollY < 80) return null
	const sections = [...document.querySelectorAll('main > section, footer')]
	const atEnd =
		window.scrollY + window.innerHeight >
		document.documentElement.scrollHeight - 4
	return atEnd
		? sections.pop()
		: sections
				.reverse()
				.find((s) => s.getBoundingClientRect().top < window.innerHeight / 2)
}

// The new theme comes up the page the way the bars do (index.css). A browser that
// can't do that, or a visitor who wants less motion, just gets the theme.
const change = (update) => {
	const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
	if (document.startViewTransition && !calm) {
		// a quicker second choice skips the first one's motion
		document.startViewTransition(update).ready.catch(() => {})
	} else update()
}

const App = () => {
	const [theme, setTheme] = useState(firstTheme)
	const kept = useRef(null)
	const wanted = useRef(null)

	useLayoutEffect(() => {
		const html = document.documentElement
		html.dataset.theme = theme.id
		if (theme.desktop) html.dataset.desktop = theme.desktop
		else delete html.dataset.desktop
		loadFonts(theme)
		const bar = document.querySelector('meta[name="theme-color"]')
		if (bar) {
			bar.content = getComputedStyle(html)
				.getPropertyValue('--nav-solid')
				.trim()
		}
	}, [theme])

	const choose = async (id) => {
		wanted.current = id
		try {
			await loadStyles(id)
		} catch (e) {
			// Offline, most likely. The theme that is on stays.
			return
		}
		if (wanted.current === id) change(() => show(id))
	}

	const show = (id) => {
		// Near the end of a page a section can't scroll all the way up, so while
		// nobody scrolls, it stays the one that was kept for the last theme.
		const last = kept.current
		const section =
			last && Math.abs(window.scrollY - last.y) < 80
				? last.section
				: currentSection()
		flushSync(() => setTheme(find(id)))
		// before the next picture is taken, so that it is of the right place
		if (section) section.scrollIntoView({ behavior: 'instant' })
		else window.scrollTo({ top: 0, behavior: 'instant' })
		kept.current = { section, y: window.scrollY }
		try {
			localStorage.setItem('theme', id)
		} catch (e) {
			// Storage can be blocked. The theme still changes for this visit.
		}
		// A ?theme= link would win over the choice on reload, so drop it.
		const url = new URL(window.location.href)
		if (url.searchParams.has('theme')) {
			url.searchParams.delete('theme')
			window.history.replaceState(null, '', url)
		}
	}

	return (
		<>
			<Header resumeData={resumeData} theme={theme} onTheme={choose} />
			<main>
				<Journey resumeData={resumeData} theme={theme} onTheme={choose} />
				<Portfolio resumeData={resumeData} theme={theme} />
				<Resume resumeData={resumeData} theme={theme} />
				<Graphics resumeData={resumeData} />
				<Music resumeData={resumeData} theme={theme} />
			</main>
			<Footer resumeData={resumeData} />
		</>
	)
}

export default App
