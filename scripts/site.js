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

const plain = (text) =>
	text
		.replace(/&/g, '&amp;')
		.replace(/"/g, '&quot;')
		.replace(/</g, '&lt;')
		// react-scripts would read it as a pattern
		.replace(/\$/g, '&#36;')

const site = data.website.replace(/\/$/, '')

// the page for a browser or a search engine that runs no scripts
const page = () => {
	const list = (items) =>
		`<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
	const a = (url, text) => `<a href="${plain(url)}">${plain(text)}</a>`
	return `<main style="max-width:44rem;margin:0 auto;padding:2rem 1.25rem">
<h1>${plain(data.name)}</h1>
<p>${plain(data.role)}</p>
<p>${plain(data.intro)}</p>
<p>${a(`mailto:${data.email}`, data.email)}, ${a(data.cv, 'resume (PDF)')}</p>
<h2>Journey</h2>
${[...data.journey]
	.reverse()
	.map(
		(j) =>
			`<h3>${plain(j.title)}, ${plain(j.org)}</h3><p>${plain(j.when)}</p><p>${plain(j.line)}</p>`
	)
	.join('\n')}
<h2>Projects</h2>
${list(data.portfolio.map((p) => `${p.url ? a(p.url, p.name) : plain(p.name)}: ${plain(p.description)}`))}
<h2>Skills</h2>
${list(data.skills.map((s) => `${plain(s.group)}: ${plain(s.items.join(', '))}`))}
<h2>Profiles</h2>
${list(data.socialLinks.map((s) => a(s.url, s.label)))}
</main>`
}

// the same facts for search engines
const person = () => {
	const job = data.jobs
		.filter((j) => j.kind === 'work' && !j.end)
		.sort((x, y) => y.from - x.from)[0]
	return JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: data.name,
		url: `${site}/`,
		jobTitle: job && job.title,
		worksFor: job && { '@type': 'Organization', name: job.org },
		description: data.pageDescription,
		knowsAbout: data.skills.slice(0, 3).flatMap((s) => s.items),
		alumniOf: data.jobs
			.filter((j) => j.kind === 'study')
			.map((j) => ({ '@type': 'CollegeOrUniversity', name: j.org })),
		sameAs: data.socialLinks.map((s) => s.url),
	})
		.replace(/</g, '\\u003c')
		.replace(/\$/g, '\\u0024')
}

const forSearch = () => {
	writeFileSync(
		'public/robots.txt',
		`User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`
	)
	writeFileSync(
		'public/sitemap.xml',
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${plain(site)}/</loc></url></urlset>\n`
	)
}

const run = async () => {
	await resume()
	forSearch()
	await Promise.all(data.music.map(preview))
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
				REACT_APP_WEBSITE: plain(site),
				REACT_APP_PLAIN: page(),
				REACT_APP_PERSON: person(),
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
