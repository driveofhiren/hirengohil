import React, { useEffect, useRef } from 'react'
import { loudness, ring } from '../beats'

const BANDS = 32

// the three pictures of the full player; a skin has a look of its own
export const LOOKS = [
	{ mode: 'Swirl' },
	{ mode: 'Bars', bars: ['#0a5fd8', '#27b7e8', '#b8f56a'] },
	{ mode: 'Scope' },
]

// Fills in how loud each bar is and says how hard the drums hit just now. With
// notes about the song, that is what is really heard at "at" seconds into it.
// Without, the bars drift along and there is no beat to be wrong about. Before the
// first song it hums.
const hear = (levels, t, dt, playing, idle, notes, at) => {
	const known = playing && notes
	const kick = known ? ring(notes.kicks, at, 0.13) : 0
	const snap = known ? ring(notes.snaps, at, 0.09) : 0
	for (let i = 0; i < BANDS; i += 1) {
		const x = i / (BANDS - 1)
		let want = 0
		if (known) {
			want =
				loudness(notes, at, x) * 0.82 +
				kick * 0.3 * Math.exp(-x * 6) +
				snap * 0.16 * x
		} else if (playing) {
			want =
				0.42 -
				x * 0.16 +
				0.16 * Math.sin(t * (0.9 + x) + i * 1.3) +
				0.1 * Math.sin(t * (1.7 - x) + i * 2.9)
		} else if (idle) {
			want = 0.18 + 0.1 * Math.sin(t * 0.9 + i * 0.7)
		}
		const speed = want > levels[i] ? (known ? 45 : 8) : known ? 13 : 7
		levels[i] += (Math.min(1, want) - levels[i]) * Math.min(1, dt * speed)
	}
	return { kick, snap }
}

const wave = (levels, x, t) =>
	levels[2] * 0.55 * Math.sin(x * 7 + t * 5) +
	levels[9] * 0.4 * Math.sin(x * 19 - t * 8) +
	levels[20] * 0.35 * Math.sin(x * 43 + t * 13)

const drawBars = (g, w, h, { levels, peaks }, dt, look) => {
	const { bars, paper = '#000', light = Math.max(5, h / 34) } = look
	g.fillStyle = paper
	g.fillRect(0, 0, w, h)
	const step = w / BANDS
	const paint = g.createLinearGradient(0, h, 0, 0)
	bars.forEach((color, i) => paint.addColorStop([0, 0.55, 1][i], color))
	for (let i = 0; i < BANDS; i += 1) {
		const level = levels[i]
		peaks[i] = Math.max(level, (peaks[i] || 0) - dt * 0.45)
		g.fillStyle = paint
		g.fillRect(i * step + 1, h * (1 - level * 0.94), step - 2, h)
		g.fillStyle = look.paper ? bars[0] : '#ffffff'
		if (peaks[i] > 0.01) {
			g.fillRect(i * step + 1, h * (1 - peaks[i] * 0.94) - 2, step - 2, 2)
		}
	}
	// cut into lights, like the front of a hi-fi
	g.fillStyle = paper
	for (let y = h; y > 0; y -= light) g.fillRect(0, y - 1, w, 1)
}

const drawScope = (g, w, h, { levels, t }) => {
	g.fillStyle = 'rgba(0, 8, 20, 0.28)'
	g.fillRect(0, 0, w, h)
	g.lineWidth = Math.max(2, h / 130)
	g.lineJoin = 'round'
	g.strokeStyle = '#6dff8a'
	g.beginPath()
	for (let i = 0; i <= 160; i += 1) {
		const x = i / 160
		const fade = Math.sin(Math.PI * x)
		g.lineTo(x * w, h / 2 + wave(levels, x, t) * fade * h * 0.42)
	}
	g.stroke()
}

// Each picture is drawn again a little larger and turned a little, so the ring
// in the middle leaves a tunnel of colour behind it.
const drawSwirl = (g, w, h, state, dt, look) => {
	const { levels, t, kick, frames } = state
	const { canvas } = g
	// a pair of eyes gets one each
	const pane = look.pair ? w / 2 : w
	const hue = (t * 26) % 360
	const size = Math.min(pane, h)
	const grow = 1 + dt * (1.1 + kick * 1.4)
	for (let left = 0; left < w; left += pane) {
		g.save()
		g.beginPath()
		g.rect(left, 0, pane, h)
		g.clip()
		g.translate(left + pane / 2, h / 2)
		g.save()
		g.rotate(Math.sin(t * 0.23) * dt * 0.9)
		g.scale(grow, grow)
		g.globalAlpha = 0.965
		g.drawImage(canvas, left, 0, pane, h, -pane / 2, -h / 2, pane, h)
		g.restore()
		// a little at a time would never get all the way back to black
		if (frames % 4 === 0) {
			g.fillStyle = 'rgba(0, 0, 0, 0.2)'
			g.fillRect(-pane / 2, -h / 2, pane, h)
		}
		g.globalCompositeOperation = 'lighter'
		for (let hoop = 0; hoop < 2; hoop += 1) {
			g.strokeStyle = `hsla(${hue + hoop * 140}, 95%, 58%, ${0.14 + levels[2] * 0.24 + kick * 0.6})`
			g.lineWidth = 1.5 + kick * size * 0.012
			g.beginPath()
			for (let i = 0; i <= 120; i += 1) {
				const a = (i / 120) * Math.PI * 2
				const r =
					size *
					(0.1 + hoop * 0.07 + levels[2] * 0.05 + kick * 0.07) *
					(1 + 0.55 * wave(levels, (a / Math.PI) * (hoop + 1), t))
				g.lineTo(Math.cos(a + t * 0.4) * r * 1.5, Math.sin(a + t * 0.4) * r)
			}
			g.stroke()
		}
		g.restore()
	}
}

const DRAW = { Bars: drawBars, Scope: drawScope, Swirl: drawSwirl }

// "stage" is what gets --kick and --snap, so the skins can move to the drums; notes
// and clock are from beats.js
const Visualizer = ({ look, playing, idle, style, notes, clock, stage }) => {
	const ref = useRef(null)
	const state = useRef({
		levels: new Float32Array(BANDS),
		peaks: [],
		t: 0,
		frames: 0,
	})

	useEffect(() => {
		const canvas = ref.current
		const g = canvas.getContext('2d')
		if (!g) return undefined
		const still = window.matchMedia?.(
			'(prefers-reduced-motion: reduce)'
		).matches
		const s = state.current
		let frame = 0
		let last = 0
		let seen = true

		const fit = () => {
			const scale = Math.min(window.devicePixelRatio || 1, 1.5)
			const w = Math.max(1, Math.round(canvas.clientWidth * scale))
			const h = Math.max(1, Math.round(canvas.clientHeight * scale))
			if (canvas.width === w && canvas.height === h) return
			canvas.width = w
			canvas.height = h
		}

		const draw = (dt) => {
			fit()
			s.t += dt
			s.frames += 1
			const { kick, snap } = hear(
				s.levels,
				s.t,
				dt,
				playing,
				idle,
				notes,
				// shift: this many ms later than in the file that was listened to
				clock.now() - (notes?.shift || 0) / 1000
			)
			s.kick = kick
			if (!still) {
				stage.current.style.setProperty('--kick', kick.toFixed(2))
				stage.current.style.setProperty('--snap', snap.toFixed(2))
			}
			DRAW[look.mode](g, canvas.width, canvas.height, s, dt, look)
		}

		const loop = (now) => {
			draw(last ? Math.min(0.05, (now - last) / 1000) : 0.016)
			last = now
			// nothing left to see once the last bar has landed
			const quiet =
				!playing &&
				!idle &&
				Math.max(...s.levels, ...s.peaks.map((p) => p || 0)) < 0.004
			frame = seen && !quiet ? requestAnimationFrame(loop) : 0
		}

		if (still) {
			// one picture instead of a moving one
			for (let i = 0; i < 40; i += 1) draw(0.03)
			return undefined
		}
		g.fillStyle = look.paper || '#000'
		g.fillRect(0, 0, canvas.width, canvas.height)
		frame = requestAnimationFrame(loop)
		if (!window.IntersectionObserver) return () => cancelAnimationFrame(frame)
		const watch = new IntersectionObserver((entries) => {
			// a quick scroll can bring more than one; the last is how it is now
			const { isIntersecting } = entries[entries.length - 1]
			const back = isIntersecting && !seen
			seen = isIntersecting
			last = 0
			if (back && !frame) frame = requestAnimationFrame(loop)
		})
		watch.observe(canvas)
		return () => {
			watch.disconnect()
			cancelAnimationFrame(frame)
		}
	}, [look, playing, idle, notes, clock, stage])

	return <canvas ref={ref} style={style} aria-hidden="true" />
}

export default Visualizer
