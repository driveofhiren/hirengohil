// Listens to a song and writes down what the media player's pictures dance to:
// how loud 16 bands are 25 times a second, and when the drums hit.
// Needs ffmpeg. For a whole song, with its length on Spotify in seconds, and for the
// short preview Spotify plays to people who are not signed in:
//   node scripts/beats.js song.mp3 public/beats/<spotify track id>.json 239.82
//   node scripts/beats.js preview.mp3 public/beats/<spotify track id>-preview.json
const { execFileSync } = require('child_process')
const { writeFileSync } = require('fs')
const listen = require('../src/listen')

const [input, output, length] = process.argv.slice(2)
if (!output) {
	console.error('node scripts/beats.js <song> <file.json>')
	process.exit(1)
}

const raw = execFileSync(
	'ffmpeg',
	['-v', 'error', '-i', input, '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'],
	{ maxBuffer: 1 << 30 }
)
const sound = new Float32Array(
	raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3))
)

const { notes, tempo } = listen(sound)
if (length) notes.seconds = Number(length)
writeFileSync(output, JSON.stringify(notes))
console.log(
	`${output}: ${notes.seconds}s, ${notes.kicks.length} kicks, ${notes.snaps.length} snaps, sixteenths of ${tempo.bpm.toFixed(1)} bpm (${tempo.score.toFixed(2)})`
)
