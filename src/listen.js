// Finds the beats of a song. In: its sound as mono samples, 22050 a second. Out:
// how loud 16 bands are 25 times a second, and the moments the drums hit.
const RATE = 22050
const SIZE = 1024
const HOP = 128 // 5.8 ms, so a hit is in the right place
const FPS = 25
const BANDS = 16
const step = RATE / HOP

const hann = Float64Array.from(
	{ length: SIZE },
	(_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE)
)
const cos = hann.map((_, i) => Math.cos((-2 * Math.PI * i) / SIZE))
const sin = hann.map((_, i) => Math.sin((-2 * Math.PI * i) / SIZE))
const re = new Float64Array(SIZE)
const im = new Float64Array(SIZE)

// how strong each frequency is around one moment
const spectrum = (sound, middle) => {
	im.fill(0)
	for (let i = 0, j = 0; i < SIZE; i += 1) {
		re[j] = (sound[middle - SIZE / 2 + i] || 0) * hann[i]
		let bit = SIZE >> 1
		for (; j & bit; bit >>= 1) j ^= bit
		j ^= bit
	}
	for (let len = 2; len <= SIZE; len <<= 1) {
		const turn = SIZE / len
		for (let i = 0; i < SIZE; i += len) {
			for (let k = 0; k < len / 2; k += 1) {
				const c = cos[turn * k]
				const s = sin[turn * k]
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
}

const bin = (hz) => Math.round((hz * SIZE) / RATE)
// of the last spectrum
const power = (from, to) => {
	let total = 0
	for (let i = from; i < to; i += 1) total += re[i] * re[i] + im[i] * im[i]
	return total
}
const at = (list, share) =>
	[...list].sort((a, b) => a - b)[
		Math.min(list.length - 1, Math.floor(list.length * share))
	]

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

// how suddenly a sound gets louder, from 0 to 1 against the loudest moments of the
// seconds around it
const attack = (loud, reach) => {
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
	for (let n = 0; n < list.length; n += 1) {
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

// Finds the tempo that most hits agree on. Kicks and snaps each have a place of
// their own on it, as they are often a few ms apart; what is far from it is no drum.
const onTheBeat = (kicks, snaps, seconds) => {
	const total = [...kicks, ...snaps].reduce((sum, h) => sum + h[1], 0)
	let tempo = { score: 0, bpm: 0 }
	// the longer the song, the more a small mistake adds up to
	for (let bpm = 70; bpm < 180; bpm += 0.6 / Math.max(30, seconds)) {
		const sixteenth = 15000 / bpm
		const score =
			(fit(kicks, sixteenth).size + fit(snaps, sixteenth).size) / total
		if (score > tempo.score) tempo = { score, bpm, sixteenth }
	}
	// a few hits fit some tempo by luck, many do not
	const sure = 0.3 + 2 / Math.sqrt(kicks.length + snaps.length)
	const near = (hits) => {
		if (tempo.score < sure) return hits
		const { sixteenth } = tempo
		const { first } = fit(hits, sixteenth)
		return hits.filter(([ms]) => {
			const n = (ms - first) / sixteenth
			return Math.abs(n - Math.round(n)) * sixteenth < 32
		})
	}
	return { tempo, kicks: near(kicks), snaps: near(snaps) }
}

const edges = Array.from({ length: BANDS + 1 }, (_, i) =>
	bin(40 * (9000 / 40) ** (i / BANDS))
)
for (let i = 1; i <= BANDS; i += 1) {
	edges[i] = Math.max(edges[i], edges[i - 1] + 1)
}

const listen = (sound) => {
	const seconds = sound.length / RATE
	const frames = Math.floor(sound.length / HOP)
	const bass = []
	const treble = []
	for (let n = 0; n < frames; n += 1) {
		spectrum(sound, n * HOP)
		bass.push(Math.sqrt(power(bin(35), bin(130))))
		treble.push(Math.sqrt(power(bin(1500), bin(9000))))
	}
	// a drum is a quick push in the bass with a click on top; a bass line has no click
	const click = attack(treble, 4)
	const kickish = attack(bass, 9).map(
		(v, n) => v * (0.5 + 0.5 * most(click, n - 4, n + 5))
	)
	const { tempo, kicks, snaps } = onTheBeat(
		peaks(kickish, 0.15, 0.24, 26),
		peaks(click, 0.1, 0.4, 9),
		seconds
	)

	// each band goes from its own quiet to its own loud, so they all move
	const count = Math.floor(seconds * FPS)
	const bands = Array.from({ length: BANDS }, () => [])
	for (let n = 0; n < count; n += 1) {
		spectrum(sound, Math.round((n / FPS) * step) * HOP)
		bands.forEach((band, b) =>
			band.push(10 * Math.log10(power(edges[b], edges[b + 1]) + 1e-6))
		)
	}
	const heights = bands.map((band) => {
		const top = at(band, 0.99)
		const bottom = Math.max(at(band, 0.1), top - 30)
		return band.map((v) =>
			Math.max(0, Math.min(1, (v - bottom) / Math.max(6, top - bottom)))
		)
	})
	const levels = []
	for (let n = 0; n < count; n += 1) {
		levels.push(...heights.map((h) => Math.round(h[n] * 35).toString(36)))
	}
	const notes = {
		fps: FPS,
		bands: BANDS,
		kicks,
		snaps,
		levels: levels.join(''),
	}
	return { notes: { seconds: Number(seconds.toFixed(2)), ...notes }, tempo }
}

// any channels at any rate -> what listen() takes
listen.mono = (channels, rate) => {
	const length = Math.floor((channels[0].length / rate) * RATE)
	const ratio = rate / RATE
	const all = channels[0].map(
		(_, i) => channels.reduce((sum, c) => sum + c[i], 0) / channels.length
	)
	// each new sample is the mean of the ones it stands for
	return Float32Array.from({ length }, (_, i) => {
		const start = Math.floor(i * ratio)
		const end = Math.max(start + 1, Math.floor((i + 1) * ratio))
		let sum = 0
		for (let k = start; k < end; k += 1) sum += all[k]
		return sum / (end - start)
	})
}

module.exports = listen
