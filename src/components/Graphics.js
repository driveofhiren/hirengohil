import React, { useEffect, useRef, useState } from 'react'

const src = (file, small) =>
	`${process.env.PUBLIC_URL}/images/graphics/${file}${small ? '-sm' : ''}.webp`

// the sets with a layout of their own in index.css
const LAID_OUT = ['nullzec', 'prakarsh']

const Graphics = ({ resumeData }) => {
	const all = resumeData.graphics.flatMap((set) => set.items)
	const [index, setIndex] = useState(null)
	const [expanded, setExpanded] = useState(false)
	const dialog = useRef(null)
	const section = useRef(null)
	const current = index === null ? null : all[index]

	useEffect(() => {
		if (current && !dialog.current.open) dialog.current.showModal()
	}, [current])

	// Folding the sets away would leave the page far below this section.
	const toggle = () => {
		if (expanded) section.current.scrollIntoView({ behavior: 'instant' })
		setExpanded(!expanded)
	}

	const art = (item) => (
		<button
			key={item.file}
			type="button"
			className={`art art-${item.file}`}
			aria-label={`View ${item.name}`}
			onClick={() => setIndex(all.indexOf(item))}
		>
			<img src={src(item.file, true)} alt="" loading="lazy" />
		</button>
	)

	const step = (by) => setIndex((index + by + all.length) % all.length)

	return (
		<section ref={section} id="graphics" className="section">
			<h2>Graphics</h2>

			{expanded ? (
				resumeData.graphics.map((set) => (
					<div key={set.id} className="set">
						<div className="set-title">
							<h3>{set.title}</h3>
							<p>{set.description}</p>
						</div>
						<div
							className={`sheet sheet-${
								LAID_OUT.includes(set.id) ? set.id : 'more'
							}`}
						>
							{set.items.map(art)}
						</div>
					</div>
				))
			) : (
				<div className="peek">{all.filter((item) => item.peek).map(art)}</div>
			)}

			<button
				type="button"
				className="button button-quiet expand"
				aria-expanded={expanded}
				onClick={toggle}
			>
				{expanded ? 'Show fewer graphics' : `Show all ${all.length} graphics`}
			</button>

			<dialog
				ref={dialog}
				className="viewer"
				aria-label="Graphic viewer"
				onClose={() => setIndex(null)}
				onClick={(e) => {
					if (e.target === dialog.current) dialog.current.close()
				}}
				onKeyDown={(e) => {
					if (e.key === 'ArrowRight') step(1)
					if (e.key === 'ArrowLeft') step(-1)
				}}
			>
				{current && (
					<figure>
						<img
							key={current.file}
							src={src(current.file)}
							alt={current.name}
						/>
						<figcaption>
							<span>{current.name}</span>
							<button type="button" onClick={() => step(-1)}>
								Previous
							</button>
							<button type="button" onClick={() => step(1)}>
								Next
							</button>
							<button type="button" onClick={() => dialog.current.close()}>
								Close
							</button>
						</figcaption>
					</figure>
				)}
			</dialog>
		</section>
	)
}

export default Graphics
