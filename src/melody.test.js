import melody from './melody'

// two seconds of four bands, where one gets loud at the given frames
const song = (hits) => {
	const frames = Array.from({ length: 50 }, () => [2, 2, 2, 2])
	hits.forEach(([frame, band, level]) => {
		frames[frame][band] = level
		frames[frame + 1][band] = level
	})
	return {
		fps: 25,
		bands: 4,
		levels: frames
			.flat()
			.map((v) => v.toString(36))
			.join(''),
	}
}

it('writes a note where a band gets loud, and one only', () => {
	expect(
		melody(
			song([
				[10, 1, 35],
				[30, 3, 28],
			])
		)
	).toEqual([
		[400, 1, 100],
		[1200, 3, 80],
	])
})

it('hears nothing in what stays quiet', () => {
	expect(melody(song([[10, 1, 12]]))).toEqual([])
})

it('keeps the clearest of the notes that come at once', () => {
	expect(
		melody(
			song([
				[10, 0, 24],
				[10, 2, 34],
			])
		).map(([, band]) => band)
	).toEqual([2])
})
