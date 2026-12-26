import { existsSync, readFileSync } from 'fs'
import { loadBeats, loudness, ring, songClock } from './beats'
import resumeData from './resumeData'

const file = (url) => `public${url}`

beforeEach(() => {
	global.fetch = jest.fn((url) =>
		Promise.resolve({
			ok: existsSync(file(url)),
			json: async () => JSON.parse(readFileSync(file(url), 'utf8')),
		})
	)
})

it('has notes for what Spotify plays of every song', async () => {
	for (const track of resumeData.music) {
		const id = track.url.split('/').pop()
		const { seconds } = JSON.parse(
			readFileSync(`public/beats/${id}-preview.json`, 'utf8')
		)
		const notes = await loadBeats(track, seconds + 0.04)
		expect(notes.levels).toHaveLength(
			Math.floor(seconds * notes.fps) * notes.bands
		)
		expect(notes.kicks.length).toBeGreaterThan(10)
		// some other length is some other music
		expect(await loadBeats(track, 100)).toBe(null)
	}
})

it('has notes for whole songs', async () => {
	const whole = resumeData.music.filter((track) => track.fullBeats)
	expect(whole).toHaveLength(10)
	for (const track of whole) {
		const [minutes, seconds] = track.time.split(':').map(Number)
		const notes = await loadBeats(track, minutes * 60 + seconds)
		expect(notes.kicks.length).toBeGreaterThan(100)
		// all the way through, not only at the start
		expect(notes.levels.length / notes.bands / notes.fps).toBeGreaterThan(
			notes.seconds - 10
		)
	}
})

it('rings when a drum hits, and fades', () => {
	const hits = [
		[1000, 100],
		[2000, 65],
	]
	expect(ring(hits, 0.999, 0.1)).toBe(0)
	expect(ring(hits, 1, 0.1)).toBe(1)
	expect(ring(hits, 1.1, 0.1)).toBeCloseTo(0.37)
	expect(ring(hits, 2, 0.1)).toBe(1)
	expect(ring([], 2, 0.1)).toBe(0)
})

it('reads the loudness between the notes', () => {
	const notes = { fps: 1, bands: 2, levels: '0z' + 'zz' }
	expect(loudness(notes, 0, 0)).toBe(0)
	expect(loudness(notes, 0, 0.5)).toBeCloseTo(0.5)
	expect(loudness(notes, 0.5, 0)).toBeCloseTo(0.5)
	expect(loudness(notes, 1, 1)).toBe(1)
	// past the end there is nothing
	expect(loudness(notes, 9, 1)).toBe(0)
})

it('keeps time between reports, and does not mind a late one', () => {
	const clock = songClock()
	expect(clock.now(100)).toBe(0)
	clock.tell(10, true, 100)
	expect(clock.now(100.5)).toBeCloseTo(10.5)
	clock.tell(11, true, 101.2)
	expect(clock.now(101.5)).toBeCloseTo(11.5)
	// moved along the song
	clock.tell(60, true, 102)
	expect(clock.now(102.25)).toBeCloseTo(60.25)
	// paused
	clock.tell(60.4, false, 102.4)
	expect(clock.now(110)).toBe(60.4)
	clock.tell(60.4, true, 111)
	expect(clock.now(111.5)).toBeCloseTo(60.9)
	// lost touch
	expect(clock.now(200)).toBeCloseTo(62.9)
})
