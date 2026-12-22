import React, { useEffect, useState } from 'react'
import Header from './components/Header'
import Portfolio from './components/Portfolio'
import Resume from './components/Resume'
import Graphics from './components/Graphics'
import Music from './components/Music'
import Footer from './components/Footer'
import ThemePicker from './components/ThemePicker'
import resumeData from './resumeData'
import themes, { DEFAULT_THEME } from './themes'

// The script in public/index.html has already put the saved theme, or the one
// from a ?theme= link, on <html> before the first paint.
const firstTheme = () => {
	const id = document.documentElement.dataset.theme
	return themes.some((t) => t.id === id) ? id : DEFAULT_THEME
}

const loadFonts = ({ id, fonts }) => {
	if (!fonts || document.getElementById(`fonts-${id}`)) return
	const link = document.createElement('link')
	link.id = `fonts-${id}`
	link.rel = 'stylesheet'
	link.href = fonts
	document.head.appendChild(link)
}

const App = () => {
	const [theme, setTheme] = useState(firstTheme)

	useEffect(() => {
		document.documentElement.dataset.theme = theme
		loadFonts(themes.find((t) => t.id === theme))
		const bar = document.querySelector('meta[name="theme-color"]')
		if (bar) {
			bar.content = getComputedStyle(document.documentElement)
				.getPropertyValue('--nav-solid')
				.trim()
		}
	}, [theme])

	const choose = (id) => {
		setTheme(id)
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
			<Header resumeData={resumeData} theme={theme} />
			<ThemePicker theme={theme} onChange={choose} />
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
