// The beat finder writes down how loud 16 bands of a song are, 25 times a second.
// A band that suddenly gets louder is where something was played, so it becomes a
// note, and each band has a note of its own. Of every second only the clearest few
// are kept, so that it sounds like playing. -> [[ms, band, strength], ...]
const RISE = 0.24 // how much louder, of all the way from quiet to loud
const LOUD = 0.5
const A_SECOND = 6
const APART = 0.09 // seconds between two notes

const melody = ({ levels, bands, fps }) => {
	const at = (frame, band) => parseInt(levels[frame * bands + band], 36) / 35
	const frames = Math.floor(levels.length / bands)
	const found = []
	for (let start = 2; start < frames; start += fps) {
		const second = []
		for (let n = start; n < Math.min(frames, start + fps); n += 1) {
			for (let band = 0; band < bands; band += 1) {
				const loud = at(n, band)
				const rise = loud - Math.min(at(n - 1, band), at(n - 2, band))
				if (rise > RISE && loud > LOUD) second.push({ n, band, loud, rise })
			}
		}
		const kept = []
		second
			.sort((a, b) => b.rise - a.rise)
			.forEach((note) => {
				if (kept.length === A_SECOND) return
				const near = [...kept, ...found.slice(-A_SECOND)]
				if (near.some((k) => Math.abs(k.n - note.n) < APART * fps)) return
				kept.push(note)
			})
		found.push(...kept.sort((a, b) => a.n - b.n))
	}
	return found.map(({ n, band, loud }) => [
		Math.round((n / fps) * 1000),
		band,
		Math.round(loud * 100),
	])
}

export default melody
