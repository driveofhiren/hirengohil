import React, { useRef, useState } from 'react'
import {
	FaMagnifyingGlass,
	FaPowerOff,
	FaRotateRight,
	FaShuffle,
} from 'react-icons/fa6'
import Icon from './icons'
import useOs from './os'
import { search } from './files'
import { surprise } from '../themes'

const Entry = ({ item, onGo }) => (
	<button type="button" onClick={() => onGo(item)}>
		<Icon item={item} />
		<span>
			{item.name}
			<small>{item.type}</small>
		</span>
	</button>
)

const StartMenu = ({ onDone, onRestart }) => {
	const os = useOs()
	const { data, files, theme } = os
	const [text, setText] = useState('')
	const list = useRef(null)
	const found = search(files.all, text)

	const go = (item) => {
		onDone()
		os.start(item)
	}

	// down from the search and through the list
	const walk = (e) => {
		const by = { ArrowDown: 1, ArrowUp: -1 }[e.key]
		if (!by) return
		const all = [...list.current.querySelectorAll('input, button')].filter(
			(b) => b.offsetParent
		)
		const next = all[all.indexOf(document.activeElement) + by]
		if (!next) return
		e.preventDefault()
		next.focus()
	}

	return (
		<div ref={list} id="start-menu" className="start-menu" onKeyDown={walk}>
			<button
				type="button"
				className="start-user"
				onClick={() => go(files.programs[0])}
			>
				<span className="avatar" aria-hidden="true">
					HG
				</span>
				{data.name}
			</button>

			<form
				className="start-search"
				onSubmit={(e) => {
					e.preventDefault()
					if (found[0]) go(found[0])
				}}
			>
				<FaMagnifyingGlass aria-hidden="true" />
				<input
					type="search"
					aria-label="Search this computer"
					placeholder="Search skills, projects, jobs"
					value={text}
					onChange={(e) => setText(e.target.value)}
				/>
			</form>

			{text.trim() ? (
				<ul className="start-found" aria-live="polite">
					{found.map((item) => (
						<li key={item.id}>
							<Entry item={item} onGo={go} />
						</li>
					))}
					{!found.length && <li>Nothing here matches “{text}”.</li>}
				</ul>
			) : (
				<>
					<ul className="start-main">
						{files.programs.map((item) => (
							<li key={item.id}>
								<Entry item={item} onGo={go} />
							</li>
						))}
					</ul>
					<ul className="start-side">
						{files.more.map((item) => (
							<li key={item.id}>
								<Entry item={item} onGo={go} />
							</li>
						))}
					</ul>
				</>
			)}

			<div className="start-foot">
				<button type="button" onClick={() => os.onTheme(surprise(theme.id))}>
					<FaShuffle aria-hidden="true" />
					Switch theme
				</button>
				<button type="button" onClick={onRestart}>
					<FaRotateRight aria-hidden="true" />
					Restart
				</button>
				<button type="button" onClick={() => os.onTheme('boot')}>
					<FaPowerOff aria-hidden="true" />
					Shut down
				</button>
			</div>
		</div>
	)
}

export default StartMenu
