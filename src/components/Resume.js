import React from 'react'

const Resume = ({ resumeData }) => (
	<section id="skills" className="section">
		<h2>Skills</h2>
		<div className="skills">
			{resumeData.skills.map((s) => (
				<div key={s.group}>
					<h3>{s.group}</h3>
					<ul>
						{s.items.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</div>
			))}
		</div>
	</section>
)

export default Resume
