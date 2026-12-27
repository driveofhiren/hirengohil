// What the dashboard does with files and links, all inside the browser.
import derive from '../derive'
import resumePdf from '../resumePdf'

const toBase64 = (blob) =>
	new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = () => resolve(reader.result.split(',')[1])
		reader.onerror = () => reject(new Error('This file could not be read.'))
		reader.readAsDataURL(blob)
	})

const toImage = (blob) =>
	new Promise((resolve, reject) => {
		const image = new Image()
		image.onload = () => resolve(image)
		image.onerror = () => reject(new Error('This is not a picture I can open.'))
		image.src = URL.createObjectURL(blob)
	})

// -> { base64, url }, no larger than "size" on its long side
export const shrink = async (blob, size, square) => {
	const image = await toImage(blob)
	const { naturalWidth: w, naturalHeight: h } = image
	const side = Math.min(w, h)
	const [sw, sh] = square ? [side, side] : [w, h]
	const scale = Math.min(1, size / Math.max(sw, sh))
	const canvas = document.createElement('canvas')
	canvas.width = Math.round(sw * scale)
	canvas.height = Math.round(sh * scale)
	canvas
		.getContext('2d')
		.drawImage(
			image,
			(w - sw) / 2,
			(h - sh) / 2,
			sw,
			sh,
			0,
			0,
			canvas.width,
			canvas.height
		)
	URL.revokeObjectURL(image.src)
	const as = (type) => new Promise((done) => canvas.toBlob(done, type, 0.85))
	let small = await as('image/webp')
	// Safari cannot write webp
	if (small.type !== 'image/webp') small = await as('image/jpeg')
	return { base64: await toBase64(small), url: URL.createObjectURL(small) }
}

export const trackId = (url) =>
	/open\.spotify\.com\/(?:intl-\w+\/)?track\/(\w+)/.exec(url)?.[1]

export const videoId = (url) =>
	/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/.exec(
		url
	)?.[1] || (/^[\w-]{11}$/.test(url) ? url : undefined)

// -> { name, cover }
export const askSpotify = async (id) => {
	const answer = await fetch(
		`https://open.spotify.com/oembed?url=https://open.spotify.com/track/${id}`
	)
	if (!answer.ok) throw new Error('Spotify does not know this song.')
	const { title, thumbnail_url: picture } = await answer.json()
	return { name: title, cover: await (await fetch(picture)).blob() }
}

export const askYouTube = async (id) => {
	const answer = await fetch(
		`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`
	)
	if (!answer.ok) throw new Error('YouTube does not know this video.')
	return (await answer.json()).title
}

// The beats of a song, from its sound file. It is listened to on this computer.
export const beatsOf = async (file) => {
	const Audio = window.AudioContext || window.webkitAudioContext
	const context = new Audio()
	let sound
	try {
		sound = await context.decodeAudioData(await file.arrayBuffer())
	} catch (e) {
		throw new Error('This is not a sound file I can open. Try a WAV or an MP3.')
	} finally {
		context.close()
	}
	const channels = Array.from({ length: sound.numberOfChannels }, (_, i) =>
		sound.getChannelData(i).slice()
	)
	return new Promise((resolve, reject) => {
		const worker = new Worker(new URL('./listen.worker.js', import.meta.url))
		worker.onmessage = ({ data }) => {
			worker.terminate()
			resolve(data)
		}
		worker.onerror = () => {
			worker.terminate()
			reject(new Error('The beats of this song could not be found.'))
		}
		worker.postMessage(
			{ channels, rate: sound.sampleRate },
			channels.map((c) => c.buffer)
		)
	})
}

export const makeResume = async (content) => {
	const font = async (name) =>
		(await fetch(`/fonts/ResumeSans-${name}.ttf`)).arrayBuffer()
	const [lib, fontkit, regular, bold] = await Promise.all([
		import('pdf-lib'),
		import('@pdf-lib/fontkit'),
		font('Regular'),
		font('Bold'),
	])
	const bytes = await resumePdf(derive(content), {
		lib,
		fontkit: fontkit.default,
		fonts: { regular, bold },
	})
	return URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
}
