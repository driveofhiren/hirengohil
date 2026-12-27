import React, { useCallback, useEffect, useRef, useState } from 'react'
import { FiPlay, FiSquare } from 'react-icons/fi'
import { KITS, play } from '../instruments'
import melody from '../melody'
import { trackUri } from '../spotify'

// A small, working version of the pipeline: a song goes in, the beat finder writes
// down what it hears, and the browser plays that back on instruments of its own.
// The songs' notes are the ones the media player skins dance to (public/beats).

const PARTS = [
	['note', 'Notes'],
	['clap', 'Claps'],
	['kick', 'Kicks'],
]
const VIEW = 6 // seconds across the picture
const HEAD = 0.22 // where in it the present is
const SHARE = { note: [0, 0.62], clap: [0.66, 0.14], kick: [0.84, 0.16] }
const LONGEST = 15 * 60

const clock = (seconds) =>
	`${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(
		2,
		'0'
	)}`

const partsOf = (notes) => ({
	note: melody(notes),
	clap: notes.snaps,
	kick: notes.kicks,
})

// just before the kicks and claps are both in, as that is the best part
const opening = ({ kick, clap }) =>
	Math.max(0, Math.max(kick[0]?.[0] || 0, clap[0]?.[0] || 0) / 1000 - 1.5)

const draw = (canvas, { parts, place, off, colors, calm }) => {
	const ctx = canvas.getContext?.('2d')
	if (!ctx || !canvas.clientWidth) return
	const scale = Math.min(2, window.devicePixelRatio || 1)
	const w = canvas.clientWidth
	const h = canvas.clientHeight
	if (canvas.width !== Math.round(w * scale)) {
		canvas.width = Math.round(w * scale)
		canvas.height = Math.round(h * scale)
	}
	ctx.setTransform(scale, 0, 0, scale, 0, 0)
	ctx.clearRect(0, 0, w, h)
	// with less motion the picture stands still and the line moves across it
	const left = calm ? Math.floor(place / VIEW) * VIEW : place - VIEW * HEAD
	const x = (seconds) => ((seconds - left) / VIEW) * w

	PARTS.forEach(([part]) => {
		const [top, share] = SHARE[part]
		const y = top * h
		const tall = share * h
		ctx.fillStyle = colors[part]
		ctx.globalAlpha = 0.16
		ctx.fillRect(0, Math.round(y + tall) - 1, w, 1)
		parts?.[part].forEach((hit) => {
			const at = hit[0] / 1000
			if (at < left - 0.5 || at > left + VIEW) return
			const ago = place - at
			const ringing = ago >= 0 && ago < 0.28 ? 1 - ago / 0.28 : 0
			const played = ago >= 0 ? 0.95 : 0.5
			ctx.globalAlpha = off[part] ? 0.14 : played
			const strength = hit[hit.length - 1] / 100
			if (part === 'note') {
				const row = tall / 16
				const grow = off[part] ? 0 : ringing * row * 0.35
				ctx.fillRect(
					x(at),
					y + (15 - hit[1]) * row + 1 - grow,
					w * 0.02 + ringing * 6,
					Math.max(3, row - 2) + grow * 2
				)
			} else {
				const size = tall * (0.35 + 0.6 * strength)
				const wide = (part === 'kick' ? 7 : 3) + (off[part] ? 0 : ringing * 5)
				ctx.fillRect(x(at), y + tall - size, wide, size)
			}
		})
	})
	ctx.globalAlpha = 1
	ctx.fillStyle = colors.line
	ctx.fillRect(Math.round(x(place)) - 1, 0, 2, h)
}

const Rebuild = ({ project, songs, theme }) => {
	const [song, setSong] = useState(songs[0])
	const [loaded, setLoaded] = useState(null) // { name, seconds, parts }
	const [playing, setPlaying] = useState(false)
	const [kit, setKit] = useState('machine')
	const [off, setOff] = useState({})
	const [state, setState] = useState('')
	const root = useRef(null)
	const canvas = useRef(null)
	const slider = useRef(null)
	const file = useRef(null)
	const swatches = useRef({})
	const colors = useRef({})
	const place = useRef(0)
	const player = useRef(null)
	const settings = useRef({})
	const job = useRef(0)
	settings.current = { kit, off }

	const paint = useCallback(() => {
		draw(canvas.current, {
			parts: loaded?.parts,
			place: place.current,
			off: settings.current.off,
			colors: colors.current,
			calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
		})
		if (slider.current) {
			slider.current.value = place.current
			const says = clock(place.current)
			if (slider.current.dataset.says !== says) {
				slider.current.dataset.says = says
				slider.current.setAttribute('aria-valuetext', says)
				slider.current.nextSibling.textContent = says
			}
		}
	}, [loaded])

	const stop = useCallback(() => {
		player.current?.stop()
		player.current = null
		setPlaying(false)
	}, [])

	const show = useCallback((name, notes) => {
		const parts = partsOf(notes)
		place.current = opening(parts)
		const next = { name, seconds: notes.seconds, parts }
		setLoaded(next)
		setState('')
		return next
	}, [])

	const fetchSong = useCallback(
		async (track) => {
			const mine = (job.current += 1)
			setState(`Getting the notes of ${track.name}...`)
			try {
				const id = trackUri(track.url).split(':').pop()
				const answer = await fetch(`${process.env.PUBLIC_URL}/beats/${id}.json`)
				if (!answer.ok) throw new Error(answer.status)
				const notes = await answer.json()
				return mine === job.current ? show(track.name, notes) : null
			} catch (e) {
				if (mine === job.current) {
					setState(`The notes of ${track.name} did not load. Try again.`)
				}
				return null
			}
		},
		[show]
	)

	// not before somebody comes near, as it is most of the page's data
	useEffect(() => {
		if (!('IntersectionObserver' in window)) return undefined
		const watch = new IntersectionObserver(
			(seen) => {
				if (!seen.some((s) => s.isIntersecting)) return
				watch.disconnect()
				if (!job.current) fetchSong(songs[0])
			},
			{ rootMargin: '400px' }
		)
		watch.observe(root.current)
		return () => watch.disconnect()
	}, [fetchSong, songs])

	useEffect(() => () => player.current?.stop(), [])

	// the colours are the theme's, and the canvas can't read css by itself
	useEffect(() => {
		const read = () => {
			PARTS.forEach(([part]) => {
				colors.current[part] = getComputedStyle(swatches.current[part]).color
			})
			colors.current.line = getComputedStyle(canvas.current).color
			paint()
		}
		read()
		const dark = window.matchMedia?.('(prefers-color-scheme: dark)')
		dark?.addEventListener?.('change', read)
		window.addEventListener('resize', paint)
		return () => {
			dark?.removeEventListener?.('change', read)
			window.removeEventListener('resize', paint)
		}
	}, [theme, paint])

	useEffect(paint, [paint, off])

	useEffect(() => {
		if (!playing || !loaded) return undefined
		let frame
		const tick = () => {
			place.current = player.current.now()
			if (place.current >= loaded.seconds) {
				place.current = opening(loaded.parts)
				stop()
				paint()
				return
			}
			paint()
			frame = requestAnimationFrame(tick)
		}
		tick()
		return () => cancelAnimationFrame(frame)
	}, [playing, loaded, paint, stop])

	const start = (what) => {
		player.current?.stop()
		player.current = play(what.parts, place.current, () => settings.current)
		if (player.current) setPlaying(true)
		else setState('This browser cannot make sound.')
	}

	const toggle = async () => {
		if (playing) {
			stop()
			return
		}
		const ready = loaded || (await fetchSong(song || songs[0]))
		if (ready) start(ready)
	}

	const choose = async (track) => {
		const again = playing
		stop()
		setSong(track)
		const ready = await fetchSong(track)
		if (ready && again) start(ready)
	}

	const own = async (picked) => {
		const mine = (job.current += 1)
		const name = picked.name.replace(/\.\w+$/, '')
		stop()
		setState(`Listening to ${name}. This takes a few seconds...`)
		try {
			const { default: beatsOf } = await import('../beatsOf')
			const notes = await beatsOf(picked, LONGEST)
			if (mine !== job.current) return
			setSong(null)
			show(name, notes)
			setState(`${name} is ready. Press play.`)
		} catch (error) {
			if (mine === job.current) setState(error.message)
		}
	}

	const count = (part) =>
		loaded ? loaded.parts[part].length.toLocaleString('en') : ''

	return (
		<div ref={root} className="rebuild">
			<div className="rebuild-text">
				<h3>{project.name}</h3>
				<p>{project.description}</p>
				<p>
					This is a small version you can play. My beat finder heard the song
					once and wrote down every kick, clap and note it was sure of. There is
					no recording here: your browser plays the drums and notes from that
					list.
				</p>
				<p className="tech">{project.tech}</p>
			</div>

			<div className="rebuild-player">
				<div className="rebuild-score">
					<div
						className="rebuild-parts"
						role="group"
						aria-label="Parts of the song"
					>
						{PARTS.map(([part, label]) => (
							<button
								key={part}
								type="button"
								className={`rebuild-${part}`}
								aria-pressed={!off[part]}
								onClick={() => setOff({ ...off, [part]: !off[part] })}
							>
								<span
									ref={(el) => {
										if (el) swatches.current[part] = el
									}}
									className="rebuild-swatch"
									aria-hidden="true"
								/>
								<span>{label}</span> <span>{count(part)}</span>
							</button>
						))}
					</div>
					<canvas ref={canvas} aria-hidden="true" />
				</div>

				<div className="rebuild-place">
					<input
						ref={slider}
						type="range"
						aria-label="Place in the song"
						min="0"
						max={Math.ceil(loaded?.seconds || 1)}
						step="0.1"
						defaultValue="0"
						disabled={!loaded}
						onChange={(e) => {
							place.current = Number(e.target.value)
							if (playing) start(loaded)
							paint()
						}}
					/>
					<span>0:00</span>
				</div>

				<div className="rebuild-controls">
					<button type="button" className="rebuild-play" onClick={toggle}>
						{playing ? (
							<FiSquare aria-hidden="true" />
						) : (
							<FiPlay aria-hidden="true" />
						)}
						{playing ? 'Stop' : 'Play'}
					</button>
					<label>
						<span>Song</span>
						<select
							value={song ? song.id : 'own'}
							onChange={(e) =>
								choose(songs.find((s) => s.id === e.target.value))
							}
						>
							{!song && (
								<option value="own" disabled>
									{loaded.name}
								</option>
							)}
							{songs.map((s) => (
								<option key={s.id} value={s.id}>
									{s.name}
								</option>
							))}
						</select>
					</label>
					<label>
						<span>Instruments</span>
						<select value={kit} onChange={(e) => setKit(e.target.value)}>
							{Object.entries(KITS).map(([id, { name }]) => (
								<option key={id} value={id}>
									{name}
								</option>
							))}
						</select>
					</label>
				</div>

				<div className="rebuild-own">
					<button type="button" onClick={() => file.current.click()}>
						Try it with your own song
					</button>
					<input
						ref={file}
						type="file"
						accept="audio/*"
						hidden
						onChange={(e) => {
							if (e.target.files[0]) own(e.target.files[0])
							e.target.value = ''
						}}
					/>
					<p role="status">{state || 'The file stays on your device.'}</p>
				</div>
			</div>
		</div>
	)
}

export default Rebuild
