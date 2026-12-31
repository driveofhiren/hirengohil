import React, { useEffect, useState } from 'react'
import {
	FaArrowLeft,
	FaArrowRight,
	FaArrowUp,
	FaGrip,
	FaList,
} from 'react-icons/fa6'
import File from './File'
import Icon from './icons'
import useOs from './os'

// A folder window with a way back, a way up and an address.
const Explorer = ({ arg, id }) => {
	const os = useOs()
	const [trail, setTrail] = useState([arg])
	const [at, setAt] = useState(0)
	const [picked, setPicked] = useState(null)
	const [views, setViews] = useState({})
	const here = trail[at]
	const folder = os.files.folders[here]
	const view = views[here] || folder.view || 'icons'

	useEffect(() => {
		os.name(id, folder.name, folder.icon)
		setPicked(null)
	}, [os, id, folder])

	const go = (to) => {
		if (to === here) return
		setTrail([...trail.slice(0, at + 1), to])
		setAt(at + 1)
	}
	// folders open in this window
	const onOpen = (item) => {
		if (!item.open?.startsWith('folder:')) return false
		go(item.open.slice(7))
		return true
	}
	const item = folder.items.find((i) => i.id === picked)
	const n = folder.items.length

	return (
		<div className="explorer">
			<div className="explorer-bar">
				<button
					type="button"
					className="explorer-back"
					disabled={!at}
					onClick={() => setAt(at - 1)}
				>
					<FaArrowLeft aria-hidden="true" />
					<span>Back</span>
				</button>
				<button
					type="button"
					aria-label="Forward"
					disabled={at === trail.length - 1}
					onClick={() => setAt(at + 1)}
				>
					<FaArrowRight aria-hidden="true" />
				</button>
				<button
					type="button"
					aria-label="Up"
					disabled={here === 'computer'}
					onClick={() => go('computer')}
				>
					<FaArrowUp aria-hidden="true" />
				</button>
				<nav className="explorer-path" aria-label="Address">
					<Icon item={folder} />
					<button type="button" onClick={() => go('computer')}>
						Computer
					</button>
					{here !== 'computer' && (
						<button type="button" aria-current="page">
							{folder.name}
						</button>
					)}
				</nav>
				<button
					type="button"
					aria-label={view === 'details' ? 'Show icons' : 'Show details'}
					onClick={() =>
						setViews({
							...views,
							[here]:
								view !== 'details'
									? 'details'
									: folder.view === 'pictures'
										? 'pictures'
										: 'icons',
						})
					}
				>
					{view === 'details' ? (
						<FaGrip aria-hidden="true" />
					) : (
						<FaList aria-hidden="true" />
					)}
				</button>
			</div>

			<div className="explorer-side">
				<div className="explorer-box">
					<h2>Places</h2>
					<ul>
						{os.files.places.map((place) => (
							<li key={place.id}>
								<button
									type="button"
									aria-current={place.id === here ? 'true' : undefined}
									onClick={() => go(place.id)}
								>
									<Icon item={place} />
									{place.name}
								</button>
							</li>
						))}
					</ul>
				</div>
				<div className="explorer-box explorer-about">
					<h2>Details</h2>
					<p>
						<strong>{(item || folder).name}</strong>
						{item ? item.type : `${n} ${n === 1 ? 'item' : 'items'}`}
						{item?.date && <span>{item.date}</span>}
					</p>
				</div>
			</div>

			<ul
				key={here}
				className="files"
				data-view={view}
				onClick={(e) => {
					if (e.target === e.currentTarget) setPicked(null)
				}}
			>
				{folder.items.map((i) => (
					<li key={i.id}>
						<File
							item={i}
							picked={i.id === picked}
							onPick={setPicked}
							onOpen={onOpen}
						/>
					</li>
				))}
			</ul>
			<p className="explorer-foot">
				{n} {n === 1 ? 'item' : 'items'}
			</p>
		</div>
	)
}

export default Explorer
