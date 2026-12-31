import React, { useRef, useState } from 'react'
import { FaVolumeHigh, FaVolumeXmark } from 'react-icons/fa6'
import { LuLayers } from 'react-icons/lu'
import Clock from '../components/Clock'
import ThemePicker from '../components/ThemePicker'
import useDismiss from '../useDismiss'
import Icon from './icons'
import StartMenu from './StartMenu'
import { isOn, turn } from './sounds'

// what stays on the taskbar while it is closed
const PINNED = ['folder:journey', 'folder:projects', 'player', 'mail']

export const Flag = () => (
	<span className="start-flag" aria-hidden="true">
		<i />
		<i />
		<i />
		<i />
	</span>
)

const Taskbar = ({
	theme,
	tasks,
	top,
	describe,
	onTouch,
	onTask,
	onOpen,
	onTheme,
	onHome,
	onOverview,
	onRestart,
	overview,
}) => {
	const [open, setOpen] = useState(false)
	const [loud, setLoud] = useState(isOn)
	const root = useRef(null)
	const button = useRef(null)
	useDismiss(open, setOpen, root, button)

	const xp = theme.id === 'xp'
	const screen = theme.id === 'win8'
	const pins = PINNED.map((spec) => {
		const task = xp ? null : tasks.find((t) => t.spec === spec)
		return { spec, task, ...describe(spec) }
	})
	const rest = tasks.filter((t) => xp || !PINNED.includes(t.spec))

	const toTask = (t, look, name) => (
		<li key={t.id}>
			<button
				type="button"
				className="task"
				data-task={t.id}
				title={name}
				aria-label={name}
				aria-pressed={t.id === top}
				onClick={() => onTask(t)}
			>
				<Icon item={look} />
				<span>{name}</span>
			</button>
		</li>
	)

	return (
		<div className="taskbar" onPointerDown={onTouch}>
			<div ref={root} className="start">
				<button
					ref={button}
					type="button"
					className="start-button"
					aria-label={screen ? 'Start screen' : 'Start menu'}
					{...(!screen && {
						'aria-expanded': open,
						'aria-controls': 'start-menu',
					})}
					onClick={() => (screen ? onHome() : setOpen(!open))}
				>
					<Flag />
				</button>
				{open && (
					<StartMenu
						onDone={() => {
							setOpen(false)
							button.current.focus({ preventScroll: true })
						}}
						onRestart={() => {
							setOpen(false)
							onRestart()
						}}
					/>
				)}
			</div>
			{onOverview && (
				<button
					type="button"
					className="tray-button overview-button"
					aria-label="Show all windows"
					title="Show all windows"
					aria-pressed={overview}
					onClick={onOverview}
				>
					<LuLayers aria-hidden="true" />
				</button>
			)}
			<ul className="pins">
				{pins.map((p) =>
					p.task ? (
						toTask(p.task, p.look, p.task.name)
					) : (
						<li key={p.spec}>
							<button
								type="button"
								className="pin"
								title={p.name}
								aria-label={`Open ${p.name}`}
								onClick={(e) =>
									onOpen(p.spec, e.currentTarget.getBoundingClientRect())
								}
							>
								<Icon item={p.look} />
							</button>
						</li>
					)
				)}
			</ul>
			<ul className="tasks">{rest.map((t) => toTask(t, t.look, t.name))}</ul>
			<div className="tray">
				<button
					type="button"
					className="tray-button"
					aria-label="Sounds"
					title={loud ? 'Turn the sounds off' : 'Turn the sounds on'}
					aria-pressed={loud}
					onClick={() => {
						turn(!loud)
						setLoud(!loud)
					}}
				>
					{loud ? (
						<FaVolumeHigh aria-hidden="true" />
					) : (
						<FaVolumeXmark aria-hidden="true" />
					)}
				</button>
				<ThemePicker theme={theme} onChange={onTheme} />
				<Clock />
			</div>
			<button
				type="button"
				className="show-desktop"
				aria-label="Show the desktop"
				title="Show the desktop"
				onClick={onHome}
			/>
		</div>
	)
}

export default Taskbar
