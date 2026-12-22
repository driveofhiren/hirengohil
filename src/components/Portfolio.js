import React from 'react'
import { FiArrowUpRight } from 'react-icons/fi'

const Portfolio = ({ resumeData }) => {
	const live = resumeData.portfolio.filter((p) => p.live)
	const code = resumeData.portfolio.filter((p) => !p.live)

	return (
		<section id="projects" className="section">
			<h2>Projects</h2>

			<ul className="tiles">
				{live.map((p) => (
					<li key={p.name}>
						<a
							className="tile"
							href={p.url}
							target="_blank"
							rel="noopener noreferrer"
						>
							<h3>
								{p.name}
								<FiArrowUpRight aria-hidden="true" />
							</h3>
							<div>
								<p>{p.description}</p>
								{p.tech && <p className="tech">{p.tech}</p>}
							</div>
						</a>
					</li>
				))}
			</ul>

			<h3 className="list-title">More on GitHub</h3>
			<ul className="rows">
				{code.map((p) => (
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
}

export default Portfolio
