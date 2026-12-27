// Plays a list of drum hits and notes with sounds made in the browser. There is no
// recording in here: every sound is a few oscillators or some noise.

// C minor pentatonic, the same as the bars at the top of the page
const SCALE = [0, 3, 5, 7, 10]
export const pitch = (band) =>
	65.41 * 2 ** ((SCALE[band % 5] + 12 * Math.floor(band / 5)) / 12)

const noise = (ctx, hold = 1) => {
	const buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
	const data = buffer.getChannelData(0)
	let v = 0
	for (let i = 0; i < data.length; i += 1) {
		if (i % hold === 0) v = Math.random() * 2 - 1
		data[i] = v
	}
	return buffer
}

// a gain that jumps to "loud" and fades away in "length" seconds
const fade = (ctx, out, at, loud, length) => {
	const gain = ctx.createGain()
	gain.gain.setValueAtTime(0.0001, at)
	gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, loud), at + 0.004)
	gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
	gain.connect(out)
	return gain
}

const tone = (
	ctx,
	out,
	at,
	{ type = 'sine', from, to, bend, loud, length }
) => {
	const osc = ctx.createOscillator()
	osc.type = type
	osc.frequency.setValueAtTime(from, at)
	if (to) osc.frequency.exponentialRampToValueAtTime(to, at + bend)
	osc.connect(fade(ctx, out, at, loud, length))
	osc.start(at)
	osc.stop(at + length + 0.02)
}

const hiss = (ctx, out, at, { buffer, around, width = 1, loud, length }) => {
	const source = ctx.createBufferSource()
	const filter = ctx.createBiquadFilter()
	source.buffer = buffer
	filter.type = 'bandpass'
	filter.frequency.value = around
	filter.Q.value = width
	source.connect(filter)
	filter.connect(fade(ctx, out, at, loud, length))
	source.start(at)
	source.stop(at + length + 0.02)
}

// each has the three things the beat finder can tell apart
export const KITS = {
	machine: {
		name: 'Drum machine',
		kick: (ctx, out, at, loud) =>
			tone(ctx, out, at, {
				from: 160,
				to: 46,
				bend: 0.09,
				loud: loud * 0.95,
				length: 0.34,
			}),
		clap: (ctx, out, at, loud, { white }) =>
			[0, 0.011, 0.024].forEach((late, i) =>
				hiss(ctx, out, at + late, {
					buffer: white,
					around: 1700,
					width: 0.9,
					loud: loud * 0.5,
					length: i === 2 ? 0.17 : 0.03,
				})
			),
		note: (ctx, out, at, loud, band) => {
			const f = pitch(band)
			tone(ctx, out, at, { from: f, loud: loud * 0.24, length: 0.55 })
			tone(ctx, out, at, { from: f * 4, loud: loud * 0.05, length: 0.12 })
		},
	},
	tabla: {
		name: 'Tabla and strings',
		kick: (ctx, out, at, loud) => {
			tone(ctx, out, at, {
				from: 82,
				to: 124,
				bend: 0.2,
				loud: loud * 0.85,
				length: 0.5,
			})
			tone(ctx, out, at, { from: 190, loud: loud * 0.16, length: 0.09 })
		},
		// a tabla rings in whole steps, more like a string than a drum
		clap: (ctx, out, at, loud, { white }) => {
			;[1, 2, 3].forEach((n) =>
				tone(ctx, out, at, {
					from: 392 * n,
					loud: (loud * 0.3) / n,
					length: 0.32 / n,
				})
			)
			hiss(ctx, out, at, {
				buffer: white,
				around: 3200,
				loud: loud * 0.25,
				length: 0.03,
			})
		},
		note: (ctx, out, at, loud, band) => {
			const f = pitch(band)
			const filter = ctx.createBiquadFilter()
			filter.type = 'lowpass'
			filter.Q.value = 5
			filter.frequency.setValueAtTime(f * 9, at)
			filter.frequency.exponentialRampToValueAtTime(f * 1.6, at + 0.5)
			filter.connect(out)
			;[1, 1.004].forEach((off) =>
				tone(ctx, filter, at, {
					type: 'sawtooth',
					from: f * off,
					loud: loud * 0.09,
					length: 0.8,
				})
			)
		},
	},
	arcade: {
		name: 'Arcade',
		kick: (ctx, out, at, loud) =>
			tone(ctx, out, at, {
				type: 'square',
				from: 210,
				to: 40,
				bend: 0.11,
				loud: loud * 0.4,
				length: 0.17,
			}),
		clap: (ctx, out, at, loud, { rough }) =>
			hiss(ctx, out, at, {
				buffer: rough,
				around: 2400,
				width: 0.4,
				loud: loud * 0.42,
				length: 0.11,
			}),
		note: (ctx, out, at, loud, band) =>
			tone(ctx, out, at, {
				type: 'square',
				from: pitch(band) * 2,
				loud: loud * 0.075,
				length: 0.16,
			}),
	},
}

const AHEAD = 0.3 // seconds of sound given to the browser at a time
const EVERY = 60 // ms

const firstAfter = (list, ms) => {
	let low = 0
	let high = list.length
	while (low < high) {
		const middle = (low + high) >> 1
		if (list[middle][0] < ms) low = middle + 1
		else high = middle
	}
	return low
}

let shared
const open = () => {
	const Audio = window.AudioContext || window.webkitAudioContext
	if (!Audio) return null
	if (!shared) {
		const ctx = new Audio()
		const limit = ctx.createDynamicsCompressor()
		limit.connect(ctx.destination)
		shared = { ctx, limit, white: noise(ctx), rough: noise(ctx, 14) }
	}
	shared.ctx.resume()
	return shared
}

// parts is { kick, clap, note }: lists of [ms, ..., strength], in order of time.
// settings() is asked all the time, so the sounds and the parts that are off can
// change while it plays. Returns { now(), stop() }, or null without sound.
export const play = (parts, from, settings) => {
	const sound = open()
	if (!sound) return null
	const { ctx, limit, white, rough } = sound
	const out = ctx.createGain()
	out.gain.value = 0.8
	out.connect(limit)
	const start = ctx.currentTime + 0.08 - from
	const next = {}
	Object.keys(parts).forEach((part) => {
		next[part] = firstAfter(parts[part], from * 1000)
	})
	const give = () => {
		const { kit, off } = settings()
		const until = (ctx.currentTime - start + AHEAD) * 1000
		Object.entries(parts).forEach(([part, list]) => {
			while (next[part] < list.length && list[next[part]][0] < until) {
				const hit = list[next[part]]
				next[part] += 1
				const at = start + hit[0] / 1000
				// a tab in the background gets its turn late: what was missed stays silent
				if (!off[part] && at > ctx.currentTime - 0.05) {
					const loud = 0.35 + (hit[hit.length - 1] / 100) * 0.65
					const extra = part === 'note' ? hit[1] : { white, rough }
					KITS[kit][part](ctx, out, Math.max(at, ctx.currentTime), loud, extra)
				}
			}
		})
	}
	give()
	const timer = setInterval(give, EVERY)
	return {
		now: () => Math.max(from, ctx.currentTime - start),
		stop: () => {
			clearInterval(timer)
			out.gain.setTargetAtTime(0, ctx.currentTime, 0.02)
			setTimeout(() => out.disconnect(), 300)
		},
	}
}
