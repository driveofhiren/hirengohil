import React, { useRef } from 'react'

// Ten bars, ten notes of a C minor pentatonic scale, low to high.
// "tall" is the height on wide screens, where the first five bars sit under
// the hero text. "short" is the height on phones, where the bars get their
// own row.
const BARS = [
	{ note: 'C', octave: 3, freq: 130.81, color: '#006466', tall: 9, short: 34 },
	{ note: 'E♭', octave: 3, freq: 155.56, color: '#065A60', tall: 15, short: 48 },
	{ note: 'F', octave: 3, freq: 174.61, color: '#0B525B', tall: 11, short: 40 },
	{ note: 'G', octave: 3, freq: 196.0, color: '#144552', tall: 18, short: 62 },
	{ note: 'B♭', octave: 3, freq: 233.08, color: '#1B3A4B', tall: 14, short: 52 },
	{ note: 'C', octave: 4, freq: 261.63, color: '#212F45', tall: 40, short: 74 },
	{ note: 'E♭', octave: 4, freq: 311.13, color: '#272640', tall: 57, short: 66 },
	{ note: 'F', octave: 4, freq: 349.23, color: '#312244', tall: 49, short: 86 },
	{ note: 'G', octave: 4, freq: 392.0, color: '#3E1F47', tall: 76, short: 78 },
	{ note: 'B♭', octave: 4, freq: 466.16, color: '#4D194D', tall: 92, short: 100 },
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
						'--tall': `${bar.tall}%`,
						'--short': `${bar.short}%`,
						'--color': bar.color,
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
