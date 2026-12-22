import React, { useState } from 'react'
import Bars from './Bars'
import ThemePicker from './ThemePicker'
import useActiveSection from '../useActiveSection'

const LINKS = [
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
								{label}
							</a>
						</li>
					))}
				</ul>
				<ThemePicker theme={theme} onChange={onTheme} />
			</nav>

			<header id="home" className="hero">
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
					<p className="hero-hint">
						Press the {theme.keys} to play them.
					</p>
				</div>
				{/* the key makes the bars rise again when the theme changes */}
				<Bars key={theme.id} />
			</header>
		</div>
	)
}

export default Header
