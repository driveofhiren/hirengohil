import React, { useRef } from 'react'
import Icon from './icons'
import useOs from './os'

// An item on the desktop or in a folder. A mouse picks it with one press and opens it
// with two, as in Windows. A finger or a keyboard opens it with one.
const File = ({ item, picked, onPick, onOpen }) => {
	const os = useOs()
	const touch = useRef(false)

	const open = (e) => {
		const from = e.currentTarget
			.querySelector('.os-icon, img')
			.getBoundingClientRect()
		if (onOpen?.(item)) return
		os.start(item, from)
	}

	return (
		<button
			type="button"
			className="file"
			data-id={item.id}
			data-picked={picked || undefined}
			onPointerDown={(e) => {
				touch.current = e.pointerType !== 'mouse'
			}}
			onClick={(e) => {
				onPick(item.id)
				if (touch.current || e.detail === 0) open(e)
			}}
			onDoubleClick={(e) => {
				if (!touch.current) open(e)
			}}
		>
			{item.picture ? (
				<img
					className="file-picture"
					src={item.picture}
					alt=""
					loading="lazy"
				/>
			) : (
				<Icon item={item} />
			)}
			<span className="file-name">{item.name}</span>
			<span className="file-type">{item.type}</span>
			<span className="file-date">{item.date}</span>
		</button>
	)
}

export default File
