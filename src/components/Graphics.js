import React, { useEffect, useRef, useState } from 'react'

const src = (file, small) =>
	`${process.env.PUBLIC_URL}/images/graphics/${file}${small ? '-sm' : ''}.webp`

const Graphics = ({ resumeData }) => {
	const all = resumeData.graphics.flatMap((set) => set.items)
	const [index, setIndex] = useState(null)
	const dialog = useRef(null)
	const current = index === null ? null : all[index]

	useEffect(() => {
		if (current && !dialog.current.open) dialog.current.showModal()
	}, [current])

	const step = (by) => setIndex((index + by + all.length) % all.length)

	return (
		<section id="graphics" className="section">
			<h2>Graphics</h2>

			{resumeData.graphics.map((set) => (
				<div key={set.id} className="set">
					<div className="set-title">
						<h3>{set.title}</h3>
						<p>{set.description}</p>
					</div>
					<div className={`sheet sheet-${set.id}`}>
						{set.items.map((item) => (
							<button
								key={item.file}
								type="button"
								className={`art art-${item.file}`}
								aria-label={`View ${item.name}`}
								onClick={() => setIndex(all.indexOf(item))}
							>
								<img src={src(item.file, true)} alt="" loading="lazy" />
							</button>
						))}
					</div>
				</div>
			))}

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
							<button
								type="button"
								onClick={() => dialog.current.close()}
							>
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
