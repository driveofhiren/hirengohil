import React, { useEffect, useRef, useState } from 'react'
import { FiPlay, FiSquare } from 'react-icons/fi'
import Bars from './Bars'
import Scenery from './Scenery'
import ThemePicker from './ThemePicker'
import useActiveSection from '../useActiveSection'

const LINKS = [
	['#journey', 'Journey'],
	['#projects', 'Projects'],
	['#skills', 'Skills'],
	['#graphics', 'Graphics'],
	['#productions', 'Music'],
	['#contact', 'Contact'],
]

const IDS = LINKS.map(([href]) => href.slice(1))

const Header = ({ resumeData, theme, onTheme }) => {
	const [open, setOpen] = useState(false)
	const active = useActiveSection(IDS)
	// the stop last played in the hero, and how many times one was
	const [at, setAt] = useState(null)
	const [hits, setHits] = useState(0)
	const [playing, setPlaying] = useState(false)
	const bars = useRef(null)
	const stops = resumeData.journey
	const stop = stops[at]

	const onHit = (i) => {
		setAt(i)
		setHits((n) => n + 1)
	}

	useEffect(() => {
		if (!playing) return undefined
		let i = 0
		const next = () => {
			bars.current.hit(i)
			i += 1
			if (i === stops.length) setPlaying(false)
		}
		next()
		const timer = setInterval(next, 750)
		return () => clearInterval(timer)
	}, [playing, stops, theme])

	return (
		<div className="masthead">
			<nav className="nav" aria-label="Main">
				<a className="nav-name" href="#home">
					{resumeData.name}
				</a>
				<button
					type="button"
					className="nav-toggle"
					aria-expanded={open}
					aria-controls="nav-links"
					onClick={() => setOpen(!open)}
				>
					{open ? 'Close' : 'Menu'}
				</button>
				<ul id="nav-links" className={open ? 'nav-links is-open' : 'nav-links'}>
					{LINKS.map(([href, label]) => (
						<li key={href}>
							<a
								href={href}
								aria-current={href === `#${active}` ? 'true' : undefined}
								onClick={() => setOpen(false)}
							>
								{href === '#journey' && theme.id === 'hr' ? 'Experience' : label}
							</a>
						</li>
					))}
				</ul>
				<ThemePicker theme={theme} onChange={onTheme} />
			</nav>

			<header
				id="home"
				className="hero"
				style={{ '--at': at || 0, '--at-h': `var(--h${at || 0})` }}
			>
				<Scenery theme={theme.id} hits={hits} />
				<div className="hero-text">
					<h1>
						{resumeData.name.split(' ').map((word) => (
							<span key={word}>{word} </span>
						))}
					</h1>
					<p className="hero-role">{resumeData.role}</p>
					<p className="hero-intro">{resumeData.intro}</p>
					{/* the themes that show this list turn it on in their css */}
					<ul className="hero-contact">
						<li>
							<a href={`mailto:${resumeData.email}`}>{resumeData.email}</a>
						</li>
						<li>
							<a href={`tel:${resumeData.phone.replace(/[^+\d]/g, '')}`}>
								{resumeData.phone}
							</a>
						</li>
						<li>
							<a
								href={resumeData.socialLinks[0].url}
								target="_blank"
								rel="noopener noreferrer"
							>
								{resumeData.socialLinks[0].label}
							</a>
						</li>
					</ul>
					<div className="actions">
						<a className="button" href={`mailto:${resumeData.email}`}>
							Email me
						</a>
						<a
							className="button button-quiet"
							href={resumeData.cv}
							target="_blank"
							rel="noopener noreferrer"
						>
							View resume
						</a>
					</div>
					<div className="hero-hint">
						<button
							type="button"
							className="play"
							onClick={() => setPlaying(!playing)}
						>
							{playing ? (
								<FiSquare aria-hidden="true" />
							) : (
								<FiPlay aria-hidden="true" />
							)}
							{playing ? 'Stop' : 'Play my journey'}
						</button>
						<p className="hero-caption" aria-live={playing ? 'off' : 'polite'}>
							{stop ? (
								<a href={`#stop-${stop.id}`}>
									{stop.year}: {stop.short || stop.org}, {stop.brief}
								</a>
							) : (
								`Ten ${theme.keys} for ten stops. Press one to hear it.`
							)}
						</p>
					</div>
				</div>
				{/* the key makes the bars rise again when the theme changes */}
				<Bars
					key={theme.id}
					ref={bars}
					stops={stops}
					label="Stops on my journey"
					onHit={onHit}
				/>
			</header>
		</div>
	)
}

export default Header
