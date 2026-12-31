import React, {
	memo,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react'
import Icon from './icons'
import { FULL } from './windows'
import * as motion from './motion'

const EDGES = ['n', 'e', 's', 'w', 'ne', 'se', 'sw', 'nw']

// the zones in the little window over Windows 11's maximise button
const LAYOUTS = [
	[
		[0, 0, 0.5, 1],
		[0.5, 0, 0.5, 1],
	],
	[
		[0, 0, 0.65, 1],
		[0.65, 0, 0.35, 1],
	],
	[
		[0, 0, 0.5, 1],
		[0.5, 0, 0.5, 0.5],
		[0.5, 0.5, 0.5, 0.5],
	],
	[
		[0, 0, 0.5, 0.5],
		[0.5, 0, 0.5, 0.5],
		[0, 0.5, 0.5, 0.5],
		[0.5, 0.5, 0.5, 0.5],
	],
]

const same = (a, b) => String(a) === String(b)

const Glyph = ({ d }) => (
	<svg viewBox="0 0 12 12" aria-hidden="true">
		<path d={d} />
	</svg>
)

// so that moving a window doesn't draw what is in it again
const Body = memo(({ View, arg, id }) => <View arg={arg} id={id} />)

const Window = ({
	win,
	app,
	name,
	place,
	depth,
	active,
	full,
	theme,
	from,
	pose,
	onDrag,
	dispatch,
	taskOf,
}) => {
	const el = useRef(null)
	const { id, zone, min, phase } = win
	const os = theme.id
	const was = useRef({ min, zone, place, born: false })
	const [resizing, setResizing] = useState(false)
	const big = full || same(zone, FULL)

	// in, back up from the taskbar, or to another size
	useLayoutEffect(() => {
		const last = was.current
		was.current = { min, zone, place, born: true }
		if (min) return
		if (!last.born) motion.enter(os, el.current, from)
		else if (last.min) motion.restore(os, el.current, taskOf(id))
		else if (!same(last.zone, zone) && last.zone !== undefined && !full) {
			const now = el.current.getBoundingClientRect()
			const x = now.left - place.x
			const y = now.top - place.y
			motion.resize(os, el.current, {
				left: last.place.x + x,
				top: last.place.y + y,
				width: last.place.w,
				height: last.place.h,
			})
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [min, zone])
	was.current.place = place

	// out
	useEffect(() => {
		if (!phase) return
		const play =
			phase === 'min'
				? motion.minimise(os, el.current, taskOf(id))
				: motion.close(os, el.current)
		play.then((a) => {
			dispatch({ type: 'left', id })
			a?.cancel()
		})
	}, [phase, os, id, dispatch, taskOf])

	useEffect(() => {
		if (!active || el.current.contains(document.activeElement)) return
		const first = el.current.querySelector('[data-focus]')
		;(first || el.current).focus({ preventScroll: true })
	}, [active])

	const leave = (how) => dispatch({ type: 'leave', id, phase: how })
	const fill = () =>
		dispatch({ type: 'place', id, to: { zone: big ? null : FULL } })

	const pull = (edge) => (e) => {
		if (e.button) return
		e.preventDefault()
		const start = { x: e.clientX, y: e.clientY }
		const handle = e.currentTarget
		handle.setPointerCapture(e.pointerId)
		setResizing(true)
		// it keeps the size that it was snapped to
		if (zone) was.current.zone = undefined
		const move = (m) => {
			const dx = m.clientX - start.x
			const dy = m.clientY - start.y
			const to = { x: place.x, y: place.y, w: place.w, h: place.h, zone: null }
			if (edge.includes('e')) to.w = Math.max(280, place.w + dx)
			if (edge.includes('s')) to.h = Math.max(180, place.h + dy)
			if (edge.includes('w')) {
				to.w = Math.max(280, place.w - dx)
				to.x = place.x + place.w - to.w
			}
			if (edge.includes('n')) {
				to.h = Math.max(180, Math.min(place.h - dy, place.y + place.h))
				to.y = place.y + place.h - to.h
			}
			dispatch({ type: 'place', id, to })
		}
		const up = () => {
			setResizing(false)
			handle.removeEventListener('pointermove', move)
			handle.removeEventListener('pointerup', up)
			handle.removeEventListener('pointercancel', up)
		}
		handle.addEventListener('pointermove', move)
		handle.addEventListener('pointerup', up)
		handle.addEventListener('pointercancel', up)
	}

	return (
		<section
			ref={el}
			className="win"
			role="dialog"
			aria-label={name}
			tabIndex="-1"
			hidden={min}
			data-active={active || undefined}
			data-big={big || undefined}
			data-busy={resizing || undefined}
			data-kind={win.spec.split(':')[0]}
			style={{
				left: place.x,
				top: place.y,
				width: place.w,
				height: place.h,
				zIndex: depth + 1,
				transform: pose,
			}}
			onPointerDownCapture={() => {
				if (!active) dispatch({ type: 'focus', id })
			}}
		>
			<div
				className="win-top"
				onPointerDown={(e) => {
					if (e.target.closest('button') || e.button || full) return
					onDrag(e, win, place, was)
				}}
				onDoubleClick={(e) => {
					if (!e.target.closest('button') && !full) fill()
				}}
			>
				{/* two presses close the window, as they always did */}
				<span className="win-icon" onDoubleClick={() => leave('close')}>
					<Icon item={app.look} />
				</span>
				<span className="win-name">{name}</span>
				<div className="win-buttons">
					<button
						type="button"
						className="win-min"
						aria-label="Minimise"
						onClick={() => leave('min')}
					>
						<Glyph d="M1 9.500h7" />
					</button>
					<span className="win-snap">
						<button
							type="button"
							className="win-max"
							aria-label={big ? 'Restore' : 'Maximise'}
							disabled={full}
							onClick={fill}
						>
							<Glyph
								d={
									big
										? 'M1.500 4.500h6v6h-6zM4 4.500v-3h6.500v6.500H7.500'
										: 'M1.500 1.500h9v9h-9z'
								}
							/>
						</button>
						{os === 'win11' && !full && (
							<span className="snaps" aria-hidden="true">
								{LAYOUTS.map((zones, i) => (
									<span key={i} className="snaps-one">
										{zones.map((z) => (
											<button
												key={z}
												type="button"
												tabIndex="-1"
												style={{
													left: `${z[0] * 100}%`,
													top: `${z[1] * 100}%`,
													width: `${z[2] * 100}%`,
													height: `${z[3] * 100}%`,
												}}
												onClick={() =>
													dispatch({ type: 'place', id, to: { zone: z } })
												}
											/>
										))}
									</span>
								))}
							</span>
						)}
					</span>
					<button
						type="button"
						className="win-close"
						aria-label="Close"
						onClick={() => leave('close')}
					>
						<Glyph d="M1.500 1.500l9 9M10.500 1.500l-9 9" />
					</button>
				</div>
			</div>
			<div className="win-body">
				<Body View={app.View} arg={app.arg} id={id} />
			</div>
			{!big &&
				EDGES.map((edge) => (
					<span
						key={edge}
						className={`win-edge win-${edge}`}
						onPointerDown={pull(edge)}
					/>
				))}
		</section>
	)
}

export default Window
