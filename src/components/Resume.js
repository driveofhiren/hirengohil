import React, { useState } from 'react'

// the rest opens with a button
const GROUPS = 4
const ITEMS = 6
// nobody should have to press a button for one more
const short = (items) =>
	items.length > ITEMS + 1 ? items.slice(0, ITEMS) : items

const Resume = ({ resumeData, theme }) => {
	const [all, setAll] = useState(false)
	const { skills } = resumeData
	const plain = theme.id === 'hr'
	const open = all || plain
	return (
		<section id="skills" className="section">
			<h2>Skills</h2>
			<div className="skills">
				{(open ? skills : skills.slice(0, GROUPS)).map((s) => (
					<div key={s.group}>
						<h3>{s.group}</h3>
						<ul>
							{(open ? s.items : short(s.items)).map((item) => (
								<li key={item}>{item}</li>
							))}
							{!open && short(s.items) !== s.items && (
								<li className="skills-rest">
									and {s.items.length - ITEMS} more
								</li>
							)}
						</ul>
					</div>
				))}
			</div>
			{!plain && skills.length > GROUPS && (
				<button
					type="button"
					className="button button-quiet expand"
					aria-expanded={all}
					onClick={() => setAll(!all)}
				>
					{all
						? 'Show fewer skills'
						: `Show all ${skills.length} groups of skills`}
				</button>
			)}

			<div className="certs">
				<h3 className="certs-title">Certifications</h3>
				<ul className="certs-list">
					{resumeData.certifications.map((c) => (
						<li key={c.name}>
							<h4>
								<Certificate {...c} />
							</h4>
							<ul>
								{c.courses.map((course) => (
									<li key={course.name}>
										<Certificate {...course} />
									</li>
								))}
							</ul>
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}

const Certificate = ({ name, url }) =>
	url ? (
		<a href={url} target="_blank" rel="noopener noreferrer">
			{name}
		</a>
	) : (
		name
	)

export default Resume
