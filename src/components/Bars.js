import React, { useRef } from 'react'

// Ten bars, ten notes of a C minor pentatonic scale, low to high.
// Everything visual comes from the theme's css: --h0 to --h9 for the heights,
// --c0 to --c9 for the colours and --k0 to --k9 for the note names.
const BARS = [
	{ note: 'C', octave: 3, freq: 130.81 },
	{ note: 'E♭', octave: 3, freq: 155.56 },
	{ note: 'F', octave: 3, freq: 174.61 },
	{ note: 'G', octave: 3, freq: 196.0 },
	{ note: 'B♭', octave: 3, freq: 233.08 },
	{ note: 'C', octave: 4, freq: 261.63 },
	{ note: 'E♭', octave: 4, freq: 311.13 },
	{ note: 'F', octave: 4, freq: 349.23 },
	{ note: 'G', octave: 4, freq: 392.0 },
	{ note: 'B♭', octave: 4, freq: 466.16 },
]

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

function playNote(freq) {
	const a = getAudio()
	if (!a) return
	const now = a.ctx.currentTime
	const osc = a.ctx.createOscillator()
	const filter = a.ctx.createBiquadFilter()
	const amp = a.ctx.createGain()
	osc.type = 'triangle'
	osc.frequency.value = freq
	filter.type = 'lowpass'
	filter.frequency.setValueAtTime(freq * 8, now)
	filter.frequency.exponentialRampToValueAtTime(freq * 2, now + 0.5)
	amp.gain.setValueAtTime(0.0001, now)
	amp.gain.exponentialRampToValueAtTime(0.9, now + 0.01)
	amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.9)
	osc.connect(filter)
	filter.connect(amp)
	amp.connect(a.out)
	osc.start(now)
	osc.stop(now + 1)
}

function flash(el) {
	el.classList.remove('is-hit')
	void el.offsetWidth // restart the animation
	el.classList.add('is-hit')
}

const Bars = () => {
	const dragging = useRef(false)

	const hit = (el, bar) => {
		flash(el)
		playNote(bar.freq)
	}

	return (
		<div
			className="bars"
			role="group"
			aria-label="Playable notes"
			onPointerLeave={() => (dragging.current = false)}
			onPointerUp={() => (dragging.current = false)}
			onPointerCancel={() => (dragging.current = false)}
		>
			{BARS.map((bar, i) => (
				<button
					key={bar.freq}
					type="button"
					className="bar"
					aria-label={`Play ${bar.note.replace('♭', ' flat')} ${bar.octave}`}
					style={{
						'--h': `var(--h${i})`,
						'--color': `var(--c${i})`,
						'--key': `var(--k${i}, var(--bar-ink))`,
						'--i': i,
					}}
					onPointerDown={(e) => {
						// Touch captures the pointer; release it so a drag
						// can run across the other bars.
						if (e.target.hasPointerCapture?.(e.pointerId)) {
							e.target.releasePointerCapture(e.pointerId)
						}
						dragging.current = true
						hit(e.currentTarget, bar)
					}}
					onPointerEnter={(e) => {
						if (dragging.current) hit(e.currentTarget, bar)
					}}
					onClick={(e) => {
						// detail is 0 when the click came from the keyboard
						if (e.detail === 0) hit(e.currentTarget, bar)
					}}
				>
					<span className="bar-fill" />
					<span className="bar-note" aria-hidden="true">
						{bar.note}
					</span>
				</button>
			))}
		</div>
	)
}

export default Bars
