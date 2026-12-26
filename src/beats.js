// Spotify keeps its sound to itself, so the songs were listened to beforehand
// (scripts/beats.js). This says what is to be heard at any moment of a song.
import { trackUri } from './spotify'

const kept = {}

// People who are not signed in to Spotify hear a preview from somewhere inside
// the song, and that has notes of its own.
const fetchNotes = (name) => {
	kept[name] =
		kept[name] ||
		fetch(`${process.env.PUBLIC_URL}/beats/${name}.json`)
			.then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
			.catch(() => {
				delete kept[name]
				return null
			})
	return kept[name]
}

// length is how long Spotify says it plays, in seconds: it tells a preview from the
// whole song. A preview has its own length, and a file of the whole song may be a
// few seconds off the one on Spotify.
export const loadBeats = async (track, length) => {
	const id = trackUri(track.url).split(':').pop()
	const near = (notes, by) => notes && Math.abs(notes.seconds - length) < by
	const preview = await fetchNotes(`${id}-preview`)
	if (near(preview, 1)) return preview
	const whole = length && track.fullBeats ? await fetchNotes(id) : null
	return near(whole, 15) ? { ...whole, shift: track.shift } : null
}

// how much of the last hit is left at a moment: 1 as it lands, then fading
export const ring = (hits, seconds, fade) => {
	const ms = seconds * 1000
	let low = 0
	let high = hits.length
	while (low < high) {
		const middle = (low + high) >> 1
		if (hits[middle][0] <= ms) low = middle + 1
		else high = middle
	}
	if (!low) return 0
	const [at, strength] = hits[low - 1]
	return (
		Math.min(1, 0.35 + strength / 100) * Math.exp((at - ms) / (fade * 1000))
	)
}

// how loud a place between the lowest (0) and highest (1) sounds is, 0 to 1
export const loudness = ({ levels, bands, fps }, seconds, place) => {
	const frame = Math.max(0, seconds * fps)
	const n = Math.floor(frame)
	const x = place * (bands - 1)
	const b = Math.min(bands - 2, Math.floor(x))
	const one = (f, band) => parseInt(levels[f * bands + band] || '0', 36) / 35
	const mix = (f) => one(f, b) + (one(f, b + 1) - one(f, b)) * (x - b)
	return mix(n) + (mix(n + 1) - mix(n)) * (frame - n)
}

// Spotify says about once a second how far the song is. In between, this clock
// goes on by itself. News is never early but can be late, so of the last few
// reports the one that is furthest ahead is the best.
export const songClock = () => {
	let ahead = []
	let told = 0
	let resting = 0
	return {
		tell(position, moving, now = performance.now() / 1000) {
			const lead = position - now
			// somebody moved along the song, or it stood still for a while
			if (Math.abs(lead - Math.max(...ahead)) > 0.3) ahead = []
			ahead = moving ? [...ahead.slice(-4), lead] : []
			told = now
			resting = position
		},
		now(now = performance.now() / 1000) {
			if (!ahead.length) return resting
			// no news for a while: it hangs
			return Math.min(now, told + 2.5) + Math.max(...ahead)
		},
	}
}
