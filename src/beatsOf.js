// The beats of a song, from its sound file. It is listened to on this computer.
const beatsOf = async (file, longest = Infinity) => {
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
	if (sound.duration > longest) {
		throw new Error(`Choose a song of up to ${longest / 60} minutes.`)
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

export default beatsOf
