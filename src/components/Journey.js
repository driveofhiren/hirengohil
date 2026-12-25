import React, { useRef, useState } from 'react'
import { FaHeart, FaRegHeart } from 'react-icons/fa6'
import Scenery from './Scenery'
import { STOP_ICONS } from '../icons'
import useProgress from '../useProgress'

const GROUPS = [
	['Experience', ['work', 'freelance']],
	['Volunteer experience', ['volunteer']],
	['Education', ['study']],
]

const Stop = ({ stop, index, open, likes }) => {
	const Icon = STOP_ICONS[stop.id]
	const [liked, setLiked] = useState(false)
	const like = likes ? () => setLiked(true) : undefined
	return (
		<li
			id={`stop-${stop.id}`}
			className={`stop stop-${stop.kind}`}
			style={{
				'--i': index,
				'--color': `var(--c${index})`,
				'--from': stop.from,
				'--to': stop.to,
			}}
		>
			<span className="stop-mark" aria-hidden="true" />
			<p
				className="stop-year"
				aria-hidden="true"
				onDoubleClick={like}
				data-liked={(likes && liked) || undefined}
			>
				{stop.year}
			</p>
			<div className="stop-card">
				<span className="stop-icon" aria-hidden="true">
					<Icon />
				</span>
				<h3>{stop.title}</h3>
				<p className="stop-where">
					<strong>{stop.org}</strong>
					<span className="stop-place">{stop.place}</span>
				</p>
				{likes && (
					<button
						type="button"
						className="stop-like"
						aria-label={`Like ${stop.org}`}
						aria-pressed={liked}
						onClick={() => setLiked(!liked)}
					>
						{liked ? <FaHeart /> : <FaRegHeart />}
						{liked ? 'You like this' : 'Like'}
					</button>
				)}
				<p className="stop-when">{stop.when}</p>
				{/* the full list says it all when it is open from the start */}
				{!(open && stop.points) && <p className="stop-line">{stop.line}</p>}
				{stop.points && (
					<details className="stop-more" open={open}>
						<summary>What I did</summary>
						<ul>
							{stop.points.map((point) => (
								<li key={point}>{point}</li>
							))}
						</ul>
					</details>
				)}
				<span className="stop-code" aria-hidden="true">
					{stop.code}
				</span>
			</div>
		</li>
	)
}

const Journey = ({ resumeData, theme, onTheme }) => {
	const stops = resumeData.journey
	const section = useRef(null)
	useProgress(section, theme)

	// HR mode reads like a resume: by kind, latest first, nothing folded.
	if (theme.id === 'hr') {
		return (
			<section ref={section} id="journey" className="section journey">
				{GROUPS.map(([title, kinds]) => (
					<div key={title} className="stop-group">
						<h2>{title}</h2>
						<ol className="stops">
							{stops
								.filter((stop) => kinds.includes(stop.kind))
								.sort((a, b) => b.to - a.to || b.from - a.from)
								.map((stop, i) => (
									<Stop key={stop.id} stop={stop} index={i} open />
								))}
						</ol>
					</div>
				))}
			</section>
		)
	}

	return (
		<section ref={section} id="journey" className="section journey">
			<div className="journey-view">
				<div className="journey-head">
					<h2>Journey</h2>
					<p>
						Twelve years and ten stops, from building PCs in Vadodara to
						supporting enterprise AI in Ontario.{' '}
						<button type="button" onClick={() => onTheme('hr')}>
							In a hurry? Read it as a resume.
						</button>
					</p>
				</div>
				<Scenery theme={theme.id} part="journey" />
				<ol className="stops">
					{stops.map((stop, i) => (
						<Stop
							key={stop.id}
							stop={stop}
							index={i}
							likes={theme.id === 'insta'}
						/>
					))}
				</ol>
			</div>
		</section>
	)
}

export default Journey
