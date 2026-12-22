import React, { useState } from 'react'
import Bars from './Bars'

const LINKS = [
	['#projects', 'Projects'],
	['#skills', 'Skills'],
	['#graphics', 'Graphics'],
	['#productions', 'Music'],
	['#contact', 'Contact'],
]

const Header = ({ resumeData }) => {
	const [open, setOpen] = useState(false)

	return (
		<>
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
							<a href={href} onClick={() => setOpen(false)}>
								{label}
							</a>
						</li>
					))}
				</ul>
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
					<p className="hero-hint">Press the bars to play them.</p>
				</div>
				<Bars />
			</header>
		</>
	)
}

export default Header
