// Runs the site, or builds it: node scripts/site.js start | build
// First it makes what comes from src/content.json: the resume PDF, the page's
// title, and beats for the previews of songs that have none yet.
const { spawnSync } = require('child_process')
const { existsSync, readFileSync, writeFileSync } = require('fs')
const lib = require('pdf-lib')
const fontkit = require('@pdf-lib/fontkit')
const { MPEGDecoder } = require('mpg123-decoder')
const content = require('../src/content.json')
const derive = require('../src/derive')
const listen = require('../src/listen')
const resumePdf = require('../src/resumePdf')

process.chdir(`${__dirname}/..`)
const data = derive(content)

const resume = async () => {
	const font = (name) => readFileSync(`public/fonts/ResumeSans-${name}.ttf`)
	const fonts = { regular: font('Regular'), bold: font('Bold') }
	writeFileSync(
		`public${data.cv}`,
		await resumePdf(data, { lib, fontkit, fonts })
	)
	console.log(`Made public${data.cv}`)
}

const get = async (url) => {
	const answer = await fetch(url, { signal: AbortSignal.timeout(15000) })
	if (!answer.ok) throw new Error(`${answer.status} from ${url}`)
	return answer
}

// Spotify plays a short part of a song to people who are not signed in. Its sound is
// only listened to here, and not kept.
const preview = async ({ name, url }) => {
	const id = url.split('?')[0].split('/').pop()
	const file = `public/beats/${id}-preview.json`
	if (existsSync(file)) return
	const decoder = new MPEGDecoder()
	try {
		const page = await get(`https://open.spotify.com/embed/track/${id}`)
		const [address] = /https:\/\/p\.scdn\.co\/mp3-preview\/\w+/.exec(
			await page.text()
		)
		const mp3 = await (await get(address)).arrayBuffer()
		await decoder.ready
		const sound = decoder.decode(new Uint8Array(mp3))
		const { notes } = listen(listen.mono(sound.channelData, sound.sampleRate))
		writeFileSync(file, JSON.stringify(notes))
		console.log(`Listened to the preview of ${name}`)
	} catch (error) {
		// the song still plays, its pictures only do not know the beat
		console.log(`No beats for the preview of ${name}: ${error.message}`)
	} finally {
		decoder.free()
	}
}

const run = async () => {
	await resume()
	await Promise.all(data.music.map(preview))
	const plain = (text) =>
		text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
	const { status } = spawnSync(
		process.execPath,
		[
			require.resolve('react-scripts/bin/react-scripts.js'),
			...process.argv.slice(2),
		],
		{
			stdio: 'inherit',
			env: {
				...process.env,
				REACT_APP_NAME: plain(data.name),
				REACT_APP_TITLE: plain(data.pageTitle),
				REACT_APP_DESCRIPTION: plain(data.pageDescription),
				// where the dashboard saves: a preview changes only its own branch
				REACT_APP_BRANCH: process.env.VERCEL_GIT_COMMIT_REF || 'main',
			},
		}
	)
	process.exit(status === null ? 1 : status)
}

run().catch((error) => {
	console.error(error)
	process.exit(1)
})
