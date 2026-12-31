import React, { useRef, useState } from 'react'
import { FaHeart, FaRegHeart } from 'react-icons/fa6'
import Scenery from './Scenery'
import { stopIcon } from '../icons'
import useProgress from '../useProgress'
import inWords from '../inWords'

const upper = (s) => s[0].toUpperCase() + s.slice(1)

const GROUPS = [
	['Experience', ['work', 'freelance']],
	['Volunteer experience', ['volunteer']],
	['Education', ['study']],
]

// Instagram shows the work itself, where there is a picture of it.
const POSTS = {
	nullzec: 'nullzec-grandoreiro',
	'new-my4fw5zu': 'prakarsh-tshirt',
	'new-my4g1cyn': 'prakarsh-logo',
}

const Stop = ({ stop, index, open, likes }) => {
	const Icon = stopIcon(stop)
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
				data-post={(likes && POSTS[stop.id]) || undefined}
				style={
					likes && POSTS[stop.id]
						? {
								backgroundImage: `url(${process.env.PUBLIC_URL}/images/graphics/${
									POSTS[stop.id]
								}.webp)`,
							}
						: undefined
				}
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
				{!(open && stop.points.length) && (
					<p className="stop-line">{stop.line}</p>
				)}
				{/* the themes with room for these turn them on in their css */}
				{!open && stop.wins?.length > 0 && (
					<ul className="stop-wins">
						{stop.wins.map((win) => (
							<li key={win}>{win}</li>
						))}
					</ul>
				)}
				{stop.points.length > 0 && (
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
							{resumeData.jobs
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

	const first = stops[0].year
	const last = Math.ceil(Math.max(...stops.map((stop) => stop.to)))
	const list = stops.map((stop, i) => (
		<Stop key={stop.id} stop={stop} index={i} likes={theme.id === 'insta'} />
	))
	if (theme.newestFirst) list.reverse()

	return (
		<section ref={section} id="journey" className="section journey">
			<div className="journey-view">
				<div className="journey-head">
					<h2>Journey</h2>
					<p>
						{upper(inWords(last - first - 1))} years and {inWords(stops.length)}{' '}
						stops, {resumeData.journeyLine}.{' '}
						<button type="button" onClick={() => onTheme('hr')}>
							In a hurry? Read it as a resume.
						</button>
					</p>
				</div>
				<Scenery theme={theme.id} part="journey" />
				<ol
					className="stops"
					style={{ '--first': first, '--span': last - first }}
				>
					{list}
				</ol>
			</div>
		</section>
	)
}

export default Journey
