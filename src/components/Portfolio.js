import React, { useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'

const Tile = ({ project: p }) => {
	const body = (
		<>
			<h3>
				{p.name}
				{p.url && <FiArrowUpRight aria-hidden="true" />}
			</h3>
			<div>
				<p>{p.description}</p>
				{/* the themes with room for these turn them on in their css */}
				{p.steps?.length > 0 && (
					<ol className="tile-steps">
						{p.steps.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
				)}
				<p className="tech">
					<span className="tile-when">{p.when}</span>
					{p.tech}
				</p>
			</div>
			{p.picture && (
				<img
					className="tile-picture"
					src={`${process.env.PUBLIC_URL}/images/projects/${p.picture}.webp`}
					alt=""
					width="1280"
					height="800"
					loading="lazy"
				/>
			)}
		</>
	)
	return p.url ? (
		<a className="tile" href={p.url} target="_blank" rel="noopener noreferrer">
			{body}
		</a>
	) : (
		<div className="tile">{body}</div>
	)
}

// the layouts have room for four large tiles
const TILES = 4
// and the rest of the list opens with a button
const ROWS = 3

const Row = ({ project: p }) => {
	const body = (
		<>
			<h4>{p.name}</h4>
			<p>{p.description}</p>
			<p className="tech">{p.tech}</p>
			{p.url && <FiArrowUpRight aria-hidden="true" />}
		</>
	)
	return p.url ? (
		<a
			className="project-row"
			href={p.url}
			target="_blank"
			rel="noopener noreferrer"
		>
			{body}
		</a>
	) : (
		<div className="project-row">{body}</div>
	)
}

const Portfolio = ({ resumeData, theme }) => {
	const [all, setAll] = useState(false)
	const { portfolio } = resumeData
	const plain = theme.id === 'hr'
	const large = portfolio.filter((p) => p.featured).slice(0, TILES)
	const rest = portfolio.filter((p) => !large.includes(p))
	const rows = all || plain ? rest : rest.slice(0, ROWS)

	return (
		<section id="projects" className="section">
			<h2>Projects</h2>

			<ul className="tiles">
				{large.map((p) => (
					<li key={p.name}>
						<Tile project={p} />
					</li>
				))}
			</ul>

			<h3 className="list-title">More projects</h3>
			<ul className="rows">
				{rows.map((p) => (
					<li key={p.name}>
						<Row project={p} />
					</li>
				))}
			</ul>
			{!plain && rest.length > ROWS && (
				<button
					type="button"
					className="button button-quiet expand"
					aria-expanded={all}
					onClick={() => setAll(!all)}
				>
					{all
						? 'Show fewer projects'
						: `Show ${rest.length - ROWS} more projects`}
				</button>
			)}
		</section>
	)
}

export default Portfolio
