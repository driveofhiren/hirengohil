import React from 'react'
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
				<p className="tech">
					<span className="tile-when">{p.when}</span>
					{p.tech}
				</p>
			</div>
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

const Portfolio = ({ resumeData }) => {
	const large = resumeData.portfolio.filter((p) => p.featured).slice(0, TILES)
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
				{resumeData.portfolio
					.filter((p) => !large.includes(p))
					.map((p) => (
						<li key={p.name}>
							<Row project={p} />
						</li>
					))}
			</ul>
		</section>
	)
}

export default Portfolio
