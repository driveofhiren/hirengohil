import React, {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useReducer,
	useRef,
	useState,
} from 'react'
import { FaXmark } from 'react-icons/fa6'
import { Boot, Crash } from './Boot'
import File from './File'
import StartScreen from './StartScreen'
import Taskbar from './Taskbar'
import Window from './Window'
import buildApp from './apps'
import buildFiles from './files'
import { Fills } from './icons'
import { calm } from './motion'
import { Os } from './os'
import sound from './sounds'
import windows, { none, onTop, placeOf, zoneAt } from './windows'

// The sections that links to this site can name.
const SECTIONS = {
	journey: 'folder:journey',
	projects: 'folder:projects',
	skills: 'skills',
	graphics: 'folder:graphics',
	productions: 'player',
	contact: 'mail',
}

const PHONE = 700

// Each computer starts up once a visit.
const booted = (id) => {
	try {
		const seen = (sessionStorage.getItem('booted') || '').split(' ')
		if (seen.includes(id)) return true
		sessionStorage.setItem('booted', [...seen, id].join(' '))
		return false
	} catch (e) {
		return true
	}
}

// All the open windows at once: side by side, or in Windows 7 one behind the other.
const poseOf = (id, place, i, n, desk) => {
	const cx = place.x + place.w / 2
	const cy = place.y + place.h / 2
	if (id === 'win7') {
		const s = Math.min(
			(desk.w * 0.52) / place.w,
			(desk.h * 0.62) / place.h,
			0.9
		)
		const x = desk.w * 0.6 - i * desk.w * 0.075 - cx
		const y = desk.h * 0.56 - i * desk.h * 0.05 - cy
		return `translate3d(${x}px, ${y}px, ${-i * 170}px) rotateY(26deg) scale(${s})`
	}
	const cols = Math.ceil(Math.sqrt(n * (desk.w / desk.h) * 0.6))
	const rows = Math.ceil(n / cols)
	const w = desk.w / cols
	const h = desk.h / rows
	const row = Math.floor(i / cols)
	// the last row may be short
	const inRow = row === rows - 1 ? n - row * cols : cols
	const s = Math.min((w * 0.84) / place.w, (h * 0.8) / place.h, 1)
	const x = desk.w / 2 + ((i % cols) - (inRow - 1) / 2) * w - cx
	const y = (row + 0.5) * h - cy
	return `translate(${x}px, ${y}px) scale(${s})`
}

const Desktop = ({ data, theme, onTheme }) => {
	const [state, dispatch] = useReducer(windows, none)
	const [desk, setDesk] = useState({ w: 1280, h: 740 })
	const [names, setNames] = useState({})
	const [picked, setPicked] = useState([])
	const [hint, setHint] = useState(null)
	const [band, setBand] = useState(null)
	const [menu, setMenu] = useState(null)
	const [overview, setOverview] = useState(false)
	const [crashed, setCrashed] = useState(false)
	const [booting, setBooting] = useState(
		() => !calm() && !window.location.hash && !booted(theme.id)
	)
	const [tip, setTip] = useState(false)
	const [blink, setBlink] = useState(false)
	const ground = useRef(null)
	const from = useRef(null)
	const files = useMemo(() => buildFiles(data), [data])
	const describe = useCallback(
		(spec) => buildApp(spec, { files, data }),
		[files, data]
	)

	const screen = theme.id === 'win8'
	const full = screen || desk.w < PHONE
	const snaps = {
		snap: theme.id !== 'xp',
		quarters: theme.id === 'win10' || theme.id === 'win11',
	}
	const top = onTop(state)

	useLayoutEffect(() => {
		const measure = () => {
			const { clientWidth: w, clientHeight: h } = ground.current
			if (w) setDesk({ w, h })
		}
		measure()
		// the theme's sizes arrive just after the first drawing
		if (window.ResizeObserver) {
			const watch = new ResizeObserver(measure)
			watch.observe(ground.current)
			return () => watch.disconnect()
		}
		window.addEventListener('resize', measure)
		return () => window.removeEventListener('resize', measure)
	}, [])

	const size = useRef(desk)
	size.current = desk

	const open = useCallback(
		(spec, rect) => {
			if (spec === 'crash') {
				sound('bang')
				setCrashed(true)
				return
			}
			from.current = rect || null
			sound('open')
			setOverview(false)
			dispatch({
				type: 'open',
				spec,
				size: describe(spec).size,
				desk: size.current,
			})
		},
		[describe]
	)

	const os = useMemo(
		() => ({
			data,
			files,
			theme,
			onTheme,
			open,
			start: (item, rect) => {
				setTip(false)
				if (item.open) open(item.open, rect)
				else if (item.url) {
					window.open(item.url, '_blank', 'noopener,noreferrer')
				}
			},
			close: (id) => dispatch({ type: 'leave', id, phase: 'close' }),
			become: (id, spec) => dispatch({ type: 'become', id, spec }),
			name: (id, name, icon) =>
				setNames((n) => ({ ...n, [id]: { name, look: { icon } } })),
		}),
		[data, files, theme, onTheme, open]
	)

	// The welcome is there at the start, or what the link asked for.
	const begin = useCallback(() => {
		const hash = decodeURIComponent(window.location.hash.slice(1))
		const stop =
			hash.startsWith('stop-') &&
			data.journey.find((s) => s.id === hash.slice(5))
		if (stop) open(`stop:${stop.id}`)
		else if (SECTIONS[hash]) open(SECTIONS[hash])
		else if (!screen) open('welcome')
	}, [data, open, screen])

	useEffect(() => {
		if (booting) return undefined
		begin()
		if (screen) return undefined
		setTip(true)
		const timer = setTimeout(() => setTip(false), 9000)
		return () => clearTimeout(timer)
	}, [booting, begin, screen])

	useEffect(() => {
		window.addEventListener('hashchange', begin)
		return () => window.removeEventListener('hashchange', begin)
	}, [begin])

	useEffect(() => {
		if (!overview && !menu) return undefined
		const onKey = (e) => {
			if (e.key !== 'Escape') return
			setOverview(false)
			setMenu(null)
		}
		const onPress = (e) => {
			if (!e.target.closest('.desk-menu')) setMenu(null)
		}
		document.addEventListener('keydown', onKey)
		document.addEventListener('pointerdown', onPress)
		return () => {
			document.removeEventListener('keydown', onKey)
			document.removeEventListener('pointerdown', onPress)
		}
	}, [overview, menu])

	const arrive = useCallback(() => setBooting(false), [])
	const restart = useCallback(() => {
		setCrashed(false)
		dispatch({ type: 'reset' })
		setOverview(false)
		setNames({})
		if (calm()) begin()
		else setBooting(true)
	}, [begin])

	const taskOf = useCallback((id) => {
		const task = document.querySelector(`[data-task="${id}"]`)
		return task?.getBoundingClientRect() || null
	}, [])

	const send = useCallback((action) => {
		if (action.type === 'leave') {
			sound(action.phase === 'min' ? 'min' : 'close')
		}
		dispatch(action)
	}, [])

	const onDrag = (e, win, place, was) => {
		const bar = e.currentTarget
		const box = ground.current.getBoundingClientRect()
		const begun = { x: e.clientX, y: e.clientY }
		let grab = { x: e.clientX - place.x, y: e.clientY - place.y }
		let zone = win.zone
		let moving = false
		let drop = null
		bar.setPointerCapture(e.pointerId)
		const move = (m) => {
			if (!moving && Math.hypot(m.clientX - begun.x, m.clientY - begun.y) < 5) {
				return
			}
			if (!moving && zone) {
				// it comes loose at its own size, under the pointer
				grab = {
					x: box.left + ((begun.x - box.left - place.x) / place.w) * win.w,
					y: e.clientY - place.y,
				}
				was.current.zone = null
				zone = null
			}
			moving = true
			send({
				type: 'place',
				id: win.id,
				to: { zone: null, x: m.clientX - grab.x, y: m.clientY - grab.y },
			})
			drop = zoneAt(m.clientX - box.left, m.clientY - box.top, desk, snaps)
			setHint(drop)
		}
		const up = () => {
			bar.removeEventListener('pointermove', move)
			bar.removeEventListener('pointerup', up)
			bar.removeEventListener('pointercancel', up)
			setHint(null)
			// back where it was, so that it returns there later
			if (drop) {
				send({
					type: 'place',
					id: win.id,
					to: { zone: drop, x: win.x, y: win.y },
				})
			}
		}
		bar.addEventListener('pointermove', move)
		bar.addEventListener('pointerup', up)
		bar.addEventListener('pointercancel', up)
	}

	// a frame drawn on the desktop picks the icons in it
	const onBand = (e) => {
		if (e.target.closest('.file') || e.button) return
		setPicked([])
		if (e.pointerType !== 'mouse') return
		const list = e.currentTarget
		const box = ground.current.getBoundingClientRect()
		const start = { x: e.clientX, y: e.clientY }
		list.setPointerCapture(e.pointerId)
		const move = (m) => {
			const a = {
				left: Math.min(start.x, m.clientX),
				top: Math.min(start.y, m.clientY),
				right: Math.max(start.x, m.clientX),
				bottom: Math.max(start.y, m.clientY),
			}
			setBand({
				left: a.left - box.left,
				top: a.top - box.top,
				width: a.right - a.left,
				height: a.bottom - a.top,
			})
			setPicked(
				[...list.querySelectorAll('.file')]
					.filter((f) => {
						const r = f.getBoundingClientRect()
						return (
							r.left < a.right &&
							r.right > a.left &&
							r.top < a.bottom &&
							r.bottom > a.top
						)
					})
					.map((f) => f.dataset.id)
			)
		}
		const up = () => {
			setBand(null)
			list.removeEventListener('pointermove', move)
			list.removeEventListener('pointerup', up)
			list.removeEventListener('pointercancel', up)
		}
		list.addEventListener('pointermove', move)
		list.addEventListener('pointerup', up)
		list.addEventListener('pointercancel', up)
	}

	const tasks = state.list
		.filter((w) => w.phase !== 'close')
		.map((w) => {
			const app = describe(w.spec)
			return { ...w, name: app.name, look: app.look, ...names[w.id] }
		})
	const shown = [...state.order]
		.reverse()
		.filter((id) => tasks.some((t) => t.id === id && !t.min))

	const choices = [
		[
			'Refresh',
			() => {
				setBlink(true)
				setTimeout(() => setBlink(false), 120)
			},
		],
		['Open the welcome', () => open('welcome')],
		['Open the command prompt', () => open('prompt')],
		[
			'Personalise',
			() => {
				document.querySelector('.tray .theme-toggle').click()
			},
		],
		['About this computer', () => open('readme')],
	]

	return (
		<Os.Provider value={os}>
			<main className="os" id="home">
				<Fills />
				<div
					ref={ground}
					className="desk"
					data-overview={overview || undefined}
					onContextMenu={(e) => {
						if (screen || e.target.closest('.win, .file, .desk-menu')) return
						e.preventDefault()
						const box = ground.current.getBoundingClientRect()
						setMenu({
							left: Math.min(e.clientX - box.left, desk.w - 240),
							top: Math.min(e.clientY - box.top, desk.h - 210),
						})
					}}
				>
					{screen ? (
						<StartScreen />
					) : (
						<ul
							className="desk-files"
							data-blink={blink || undefined}
							onPointerDown={onBand}
						>
							{files.desk.map((item) => (
								<li key={item.id}>
									<File
										item={item}
										picked={picked.includes(item.id)}
										onPick={(id) => setPicked([id])}
									/>
								</li>
							))}
						</ul>
					)}
					{band && <div className="desk-band" style={band} />}
					{hint && (
						<div
							className="desk-hint"
							style={{
								left: `${hint[0] * 100}%`,
								top: `${hint[1] * 100}%`,
								width: `${hint[2] * 100}%`,
								height: `${hint[3] * 100}%`,
							}}
						/>
					)}
					{state.list.map((win) => {
						const app = describe(win.spec)
						const place = placeOf(win, desk, full)
						const i = shown.indexOf(win.id)
						return (
							<Window
								key={win.id}
								win={win}
								app={app}
								name={names[win.id]?.name || app.name}
								place={place}
								depth={state.order.indexOf(win.id)}
								active={win.id === top && !overview}
								full={full}
								theme={theme}
								from={from.current}
								pose={
									overview && i >= 0
										? poseOf(theme.id, place, i, shown.length, desk)
										: undefined
								}
								onDrag={onDrag}
								dispatch={send}
								taskOf={taskOf}
							/>
						)
					})}
					{overview && (
						<div
							className="overview"
							// the wheel turns the stack
							onWheel={(e) => {
								if (theme.id === 'win7' && e.deltaY > 0 && shown.length > 1) {
									dispatch({ type: 'back', id: shown[0] })
								}
							}}
							onClick={() => setOverview(false)}
						>
							{!shown.length && <p>No windows are open.</p>}
							{shown.map((id, i) => {
								const win = tasks.find((t) => t.id === id)
								const place = placeOf(win, desk, full)
								return (
									<button
										key={id}
										type="button"
										aria-label={`Go to ${win.name}`}
										style={{
											left: place.x,
											top: place.y,
											width: place.w,
											height: place.h,
											zIndex: shown.length - i,
											transform: poseOf(theme.id, place, i, shown.length, desk),
										}}
										onClick={() => dispatch({ type: 'focus', id })}
									>
										<span>{win.name}</span>
									</button>
								)
							})}
						</div>
					)}
					{menu && (
						<ul className="desk-menu" style={menu}>
							{choices.map(([label, act]) => (
								<li key={label}>
									<button
										type="button"
										onClick={() => {
											setMenu(null)
											act()
										}}
									>
										{label}
									</button>
								</li>
							))}
						</ul>
					)}
					{tip && !crashed && (
						<div className="tip" role="status">
							<strong>Welcome to {theme.name}</strong>
							<p>
								{desk.w < PHONE ? 'Tap' : 'Double-click'} an icon to open it, or
								press Start.
							</p>
							<button
								type="button"
								aria-label="Close the tip"
								onClick={() => setTip(false)}
							>
								<FaXmark aria-hidden="true" />
							</button>
						</div>
					)}
				</div>
				<Taskbar
					theme={theme}
					tasks={tasks}
					top={top}
					describe={describe}
					onTouch={() => setTip(false)}
					onTask={(t) => {
						setOverview(false)
						if (t.id === top && !overview) {
							send({ type: 'leave', id: t.id, phase: 'min' })
						} else dispatch({ type: 'focus', id: t.id })
					}}
					onOpen={open}
					onTheme={onTheme}
					onHome={() => {
						setOverview(false)
						dispatch({ type: 'clear' })
					}}
					onOverview={
						['win7', 'win10', 'win11'].includes(theme.id)
							? () => setOverview(!overview)
							: null
					}
					onRestart={restart}
					overview={overview}
				/>
				{booting && <Boot theme={theme} data={data} onDone={arrive} />}
				{crashed && <Crash data={data} onDone={restart} />}
			</main>
		</Os.Provider>
	)
}

export default Desktop
