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

const Portfolio = ({ resumeData }) => (
	<section id="projects" className="section">
		<h2>Projects</h2>

		<ul className="tiles">
			{resumeData.portfolio
				.filter((p) => p.featured)
				.map((p) => (
					<li key={p.name}>
						<Tile project={p} />
					</li>
				))}
		</ul>

		<h3 className="list-title">More projects</h3>
		<ul className="rows">
			{resumeData.portfolio
				.filter((p) => !p.featured)
				.map((p) => (
					<li key={p.name}>
						<a
							className="project-row"
							href={p.url}
							target="_blank"
							rel="noopener noreferrer"
						>
							<h4>{p.name}</h4>
							<p>{p.description}</p>
							<p className="tech">{p.tech}</p>
							<FiArrowUpRight aria-hidden="true" />
						</a>
					</li>
				))}
		</ul>
	</section>
)

export default Portfolio
