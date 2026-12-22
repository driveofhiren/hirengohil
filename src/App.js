import React, { useLayoutEffect, useState } from 'react'
import Header from './components/Header'
import Portfolio from './components/Portfolio'
import Resume from './components/Resume'
import Graphics from './components/Graphics'
import Music from './components/Music'
import Footer from './components/Footer'
import resumeData from './resumeData'
import themes, { DEFAULT_THEME } from './themes'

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

const App = () => {
	const [theme, setTheme] = useState(firstTheme)

	useLayoutEffect(() => {
		document.documentElement.dataset.theme = theme.id
		loadFonts(theme)
		const bar = document.querySelector('meta[name="theme-color"]')
		if (bar) {
			bar.content = getComputedStyle(document.documentElement)
				.getPropertyValue('--nav-solid')
				.trim()
		}
	}, [theme])

	const choose = (id) => {
		const section = currentSection()
		setTheme(find(id))
		requestAnimationFrame(() => {
			if (section) section.scrollIntoView({ behavior: 'instant' })
			else window.scrollTo({ top: 0, behavior: 'instant' })
		})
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
				<Portfolio resumeData={resumeData} />
				<Resume resumeData={resumeData} />
				<Graphics resumeData={resumeData} />
				<Music resumeData={resumeData} />
			</main>
			<Footer resumeData={resumeData} />
		</>
	)
}

export default App
