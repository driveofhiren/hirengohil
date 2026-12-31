// Short sounds made on the spot, none of them from Windows. They are off until the
// visitor turns them on in the tray.
let on = false
let ctx

export const isOn = () => on
export const turn = (to) => {
	on = to
	play('hello')
}

// [Hz, start, length]
const SOUNDS = {
	hello: [
		[392, 0, 0.5],
		[523.25, 0.12, 0.5],
		[659.25, 0.24, 0.5],
		[783.99, 0.36, 1.1],
	],
	open: [
		[523.25, 0, 0.09],
		[783.99, 0.05, 0.14],
	],
	close: [
		[783.99, 0, 0.09],
		[523.25, 0.05, 0.14],
	],
	min: [[440, 0, 0.12]],
	bang: [
		[110, 0, 0.5],
		[82, 0.03, 0.7],
	],
	win: [
		[523.25, 0, 0.2],
		[659.25, 0.1, 0.2],
		[783.99, 0.2, 0.2],
		[1046.5, 0.3, 0.6],
	],
}

const play = (name) => {
	const AudioContext = window.AudioContext || window.webkitAudioContext
	if (!on || !AudioContext) return
	ctx = ctx || new AudioContext()
	if (ctx.state === 'suspended') ctx.resume()
	SOUNDS[name].forEach(([hz, start, length]) => {
		const osc = ctx.createOscillator()
		const amp = ctx.createGain()
		const t = ctx.currentTime + start
		osc.type = 'triangle'
		osc.frequency.value = hz
		amp.gain.setValueAtTime(0.0001, t)
		amp.gain.exponentialRampToValueAtTime(0.16, t + 0.015)
		amp.gain.exponentialRampToValueAtTime(0.0001, t + length)
		osc.connect(amp).connect(ctx.destination)
		osc.start(t)
		osc.stop(t + length + 0.05)
	})
}

export default play
