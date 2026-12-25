// Listens to a song and writes down what the media player's pictures dance to:
// how loud 16 bands are 25 times a second, and when the drums hit.
// Needs ffmpeg. For a whole song, and for the short preview Spotify plays to
// people who are not signed in:
//   node scripts/beats.js song.mp3 public/beats/<spotify track id>.json
//   node scripts/beats.js preview.mp3 public/beats/<spotify track id>-preview.json
const { execFileSync } = require('child_process')
const { writeFileSync } = require('fs')

const RATE = 22050
const SIZE = 1024
const HOP = 128 // 5.8 ms, so a hit is in the right place
const FPS = 25
const BANDS = 16

const [input, output] = process.argv.slice(2)
if (!output) {
	console.error('node scripts/beats.js <song> <file.json>')
	process.exit(1)
}

const raw = execFileSync(
	'ffmpeg',
	['-v', 'error', '-i', input, '-ac', '1', '-ar', RATE, '-f', 'f32le', '-'],
	{ maxBuffer: 1 << 30 }
)
const sound = new Float32Array(
	raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3))
)

const hann = Float64Array.from(
	{ length: SIZE },
	(_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE)
)

// how much of each frequency there is around one moment
const spectrum = (middle) => {
	const re = new Float64Array(SIZE)
	const im = new Float64Array(SIZE)
	for (let i = 0, j = 0; i < SIZE; i += 1) {
		re[j] = (sound[middle - SIZE / 2 + i] || 0) * hann[i]
		let bit = SIZE >> 1
		for (; j & bit; bit >>= 1) j ^= bit
		j ^= bit
	}
	for (let len = 2; len <= SIZE; len <<= 1) {
		const turn = (-2 * Math.PI) / len
		for (let i = 0; i < SIZE; i += len) {
			for (let k = 0; k < len / 2; k += 1) {
				const c = Math.cos(turn * k)
				const s = Math.sin(turn * k)
				const a = i + k
				const b = a + len / 2
				const x = re[b] * c - im[b] * s
				const y = re[b] * s + im[b] * c
				re[b] = re[a] - x
				im[b] = im[a] - y
				re[a] += x
				im[a] += y
			}
		}
	}
	return Float64Array.from({ length: SIZE / 2 }, (_, i) =>
		Math.hypot(re[i], im[i])
	)
}

const bin = (hz) => Math.round((hz * SIZE) / RATE)
const power = (s, from, to) => {
	let total = 0
	for (let i = from; i < to; i += 1) total += s[i] * s[i]
	return total
}
const at = (list, share) =>
	[...list].sort((a, b) => a - b)[
		Math.min(list.length - 1, Math.floor(list.length * share))
	]

const frames = Math.floor(sound.length / HOP)
const spectra = Array.from({ length: frames }, (_, i) => spectrum(i * HOP))

const step = RATE / HOP
const most = (list, from, to) => {
	let best = 0
	for (let i = Math.max(0, from); i < Math.min(list.length, to); i += 1) {
		best = Math.max(best, list[i])
	}
	return best
}
const least = (list, from, to) => {
	let best = Infinity
	for (let i = Math.max(0, from); i < Math.min(list.length, to); i += 1) {
		best = Math.min(best, list[i])
	}
	return best
}

// how suddenly the sound between two frequencies gets louder, from 0 to 1
// against the loudest moments of the seconds around it
const attack = (low, high, reach) => {
	const from = bin(low)
	const to = bin(high)
	const loud = spectra.map((s) => Math.sqrt(power(s, from, to)))
	const rise = loud.map((_, n) =>
		Math.max(0, most(loud, n, n + reach) - least(loud, n - 5, n + 1))
	)
	const near = Math.round(step * 2.5)
	const quiet = at(rise, 0.99) * 0.3
	return rise.map((v, n) => v / Math.max(quiet, most(rise, n - near, n + near)))
}

// The moments that stand out, at least "gap" seconds apart: [ms, strength].
// The window hears a hit a little before it lands, by "early" ms (measured on a
// drum track with known times).
const peaks = (list, gap, enough, early) => {
	const near = Math.round(step * gap)
	const found = []
	for (let n = 0; n < frames; n += 1) {
		if (list[n] >= enough && list[n] === most(list, n - near, n + near + 1)) {
			found.push([
				Math.round((n / step) * 1000 + early),
				Math.round(list[n] * 100),
			])
			n += near
		}
	}
	return found
}

// a drum is a quick push in the bass with a click on top; a bass line has no click
const click = attack(1500, 9000, 4)
const push = attack(35, 130, 9)
const kickish = push.map((v, n) => v * (0.5 + 0.5 * most(click, n - 4, n + 5)))

const seconds = Number((sound.length / RATE).toFixed(2))
let snaps = peaks(click, 0.1, 0.4, 9)
let kicks = peaks(kickish, 0.15, 0.24, 26)

// how well hits fit a grid, and where on it they sit
const fit = (hits, spacing) => {
	let x = 0
	let y = 0
	hits.forEach(([ms, weight]) => {
		x += weight * Math.cos((2 * Math.PI * ms) / spacing)
		y += weight * Math.sin((2 * Math.PI * ms) / spacing)
	})
	return {
		size: Math.hypot(x, y),
		first: (Math.atan2(y, x) / (2 * Math.PI)) * spacing,
	}
}

// The tempo that most hits agree on. Kicks and snaps each have a place of their
// own on it, as they are often a few ms apart; what is far from it is no drum.
const total = [...kicks, ...snaps].reduce((sum, h) => sum + h[1], 0)
let tempo = { score: 0 }
for (let bpm = 70; bpm < 180; bpm += 0.02) {
	const sixteenth = 15000 / bpm
	const score =
		(fit(kicks, sixteenth).size + fit(snaps, sixteenth).size) / total
	if (score > tempo.score) tempo = { score, bpm, sixteenth }
}
const onGrid = (hits) => {
	if (tempo.score < 0.5) return hits
	const { sixteenth } = tempo
	const { first } = fit(hits, sixteenth)
	return hits.filter(([ms]) => {
		const n = (ms - first) / sixteenth
		return Math.abs(n - Math.round(n)) * sixteenth < 32
	})
}
kicks = onGrid(kicks)
snaps = onGrid(snaps)

// each band goes from its own quiet to its own loud, so they all move
const edges = Array.from({ length: BANDS + 1 }, (_, i) =>
	bin(40 * (9000 / 40) ** (i / BANDS))
)
for (let i = 1; i <= BANDS; i += 1)
	edges[i] = Math.max(edges[i], edges[i - 1] + 1)
const count = Math.floor((sound.length / RATE) * FPS)
const bands = Array.from({ length: BANDS }, (_, b) => {
	const db = Array.from({ length: count }, (__, n) => {
		const s =
			spectra[Math.min(frames - 1, Math.round(((n / FPS) * RATE) / HOP))]
		return 10 * Math.log10(power(s, edges[b], edges[b + 1]) + 1e-6)
	})
	const top = at(db, 0.99)
	const bottom = Math.max(at(db, 0.1), top - 30)
	return db.map((v) =>
		Math.max(0, Math.min(1, (v - bottom) / Math.max(6, top - bottom)))
	)
})
let levels = ''
for (let n = 0; n < count; n += 1) {
	for (let b = 0; b < BANDS; b += 1) {
		levels += Math.round(bands[b][n] * 35).toString(36)
	}
}

writeFileSync(
	output,
	JSON.stringify({ seconds, fps: FPS, bands: BANDS, kicks, snaps, levels })
)
console.log(
	`${output}: ${seconds}s, ${kicks.length} kicks, ${snaps.length} snaps, sixteenths of ${tempo.bpm.toFixed(1)} bpm (${tempo.score.toFixed(2)})`
)
