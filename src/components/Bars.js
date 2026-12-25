import React, {
	forwardRef,
	useEffect,
	useImperativeHandle,
	useRef,
} from 'react'
import { STOP_ICONS } from '../icons'

// Ten bars, one for each stop on the journey, playing ten notes of a C minor
// pentatonic scale, low to high. Everything visual comes from the theme's css:
// --h0 to --h9 for the heights, --c0 to --c9 for the colours and --k0 to --k9
// for the years.
const NOTES = [
	130.81, 155.56, 174.61, 196.0, 233.08, 261.63, 311.13, 349.23, 392.0, 466.16,
]

const NEXT = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

let audio

function getAudio() {
	const AudioContext = window.AudioContext || window.webkitAudioContext
	if (!AudioContext) return null
	if (!audio) {
		const ctx = new AudioContext()
		const out = ctx.createGain()
		const echo = ctx.createDelay()
		const feedback = ctx.createGain()
		out.gain.value = 0.3
		echo.delayTime.value = 0.27
		feedback.gain.value = 0.3
		out.connect(ctx.destination)
		out.connect(echo)
		echo.connect(feedback)
		feedback.connect(echo)
		feedback.connect(ctx.destination)
		audio = { ctx, out }
	}
	if (audio.ctx.state === 'suspended') audio.ctx.resume()
	return audio
}

function playNote(freq, voice) {
	const a = getAudio()
	if (!a) return
	const now = a.ctx.currentTime
	const horn = voice === 'horn'
	const filter = a.ctx.createBiquadFilter()
	const amp = a.ctx.createGain()
	filter.type = 'lowpass'
	filter.frequency.setValueAtTime(freq * 8, now)
	filter.frequency.exponentialRampToValueAtTime(
		freq * (horn ? 5 : 2),
		now + 0.5
	)
	amp.gain.setValueAtTime(0.0001, now)
	if (horn) {
		// holds the note, the way a truck does
		amp.gain.exponentialRampToValueAtTime(0.22, now + 0.03)
		amp.gain.setValueAtTime(0.22, now + 0.32)
		amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)
	} else {
		amp.gain.exponentialRampToValueAtTime(0.9, now + 0.01)
		amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.9)
	}
	filter.connect(amp)
	amp.connect(a.out)
	// a horn is two notes, a third apart
	const parts = horn ? [freq * 1.5, freq * 1.89] : [freq]
	parts.forEach((f) => {
		const osc = a.ctx.createOscillator()
		osc.type = horn ? 'sawtooth' : 'triangle'
		osc.frequency.value = f
		osc.connect(filter)
		osc.start(now)
		osc.stop(now + 1)
	})
}

function flash(el) {
	el.classList.remove('is-hit')
	void el.offsetWidth // restart the animation
	el.classList.add('is-hit')
}

const Bars = forwardRef(({ stops, label, voice, onHit }, ref) => {
	const dragging = useRef(false)
	const tapping = useRef(false)
	const root = useRef(null)

	const hit = (i) => {
		flash(root.current.children[i])
		playNote(NOTES[i], voice)
		onHit(i)
	}

	// Some themes have more bars than fit, in a row that scrolls.
	const swipes = () => root.current.scrollWidth > root.current.clientWidth + 1

	// The tour brings each bar into view.
	const visit = (i) => {
		hit(i)
		const row = root.current
		const bar = row.children[i]
		if (swipes()) {
			row.scrollTo({
				left: bar.offsetLeft - (row.clientWidth - bar.offsetWidth) / 2,
				behavior: 'smooth',
			})
		}
	}

	useImperativeHandle(ref, () => ({ hit: visit }))

	// A press can end anywhere on the page.
	useEffect(() => {
		const stop = () => (dragging.current = false)
		window.addEventListener('pointerup', stop)
		return () => window.removeEventListener('pointerup', stop)
	}, [])

	return (
		<div
			ref={root}
			className="bars"
			role="group"
			aria-label={label}
			onPointerLeave={() => (dragging.current = false)}
			onPointerCancel={() => (dragging.current = false)}
			onKeyDown={(e) => {
				const next = e.target.parentNode.children
				const i = [...next].indexOf(e.target) + NEXT[e.key]
				if (!next[i]) return
				e.preventDefault()
				next[i].focus()
			}}
		>
			{stops.map((stop, i) => {
				const Icon = STOP_ICONS[stop.id]
				return (
					<button
						key={stop.id}
						type="button"
						className={`bar bar-${stop.kind}`}
						aria-label={`${stop.year}: ${stop.org}, ${stop.brief}`}
						style={{
							'--h': `var(--h${i})`,
							'--color': `var(--c${i})`,
							'--key': `var(--k${i}, var(--bar-ink))`,
							'--i': i,
						}}
						onPointerDown={(e) => {
							// A finger on a row that scrolls may be about to
							// swipe, so wait for the tap to finish.
							tapping.current = e.pointerType === 'touch' && swipes()
							if (tapping.current) return
							// Touch captures the pointer; release it so a drag
							// can run across the other bars.
							if (e.target.hasPointerCapture?.(e.pointerId)) {
								e.target.releasePointerCapture(e.pointerId)
							}
							dragging.current = true
							hit(i)
						}}
						onPointerEnter={() => {
							if (dragging.current) hit(i)
						}}
						onClick={(e) => {
							// detail is 0 when the click came from the keyboard
							if (e.detail === 0 || tapping.current) hit(i)
							tapping.current = false
						}}
					>
						<span className="bar-fill" />
						{/* the icon, the name and the brief show only in the themes with
					    room for them */}
						<span className="bar-icon">
							<Icon aria-hidden="true" />
						</span>
						<span className="bar-note">
							<span className="bar-century">
								{String(stop.year).slice(0, 2)}
							</span>
							{String(stop.year).slice(2)}
						</span>
						<span className="bar-name">{stop.short || stop.org}</span>
						<span className="bar-brief">{stop.brief}</span>
					</button>
				)
			})}
		</div>
	)
})

export default Bars
