import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import MediaPlayer from './MediaPlayer'
import { loadSpotify } from '../spotify'

jest.mock('../spotify', () => ({
	...jest.requireActual('../spotify'),
	loadSpotify: jest.fn(),
}))

const song = (n) => ({
	id: n,
	name: `Song ${n}`,
	time: '3:00',
	url: `https://open.spotify.com/track/song${n}?si=1`,
})
const tracks = [song(1), song(2), song(3)]

let root
let listeners
let player

const api = {
	createController: (seat, options, ready) => ready(player),
}

const $ = (selector) => root.querySelector(selector)
const button = (label) => $(`[aria-label="${label}"]`)
const says = () => $('[role="status"]').textContent
const now = () => $('.wmp-list [aria-current]').textContent

// lets the promise for Spotify's script settle
const click = (el) =>
	act(async () => {
		el.click()
	})

const news = (data) =>
	act(() => {
		listeners.playback_update({
			data: { isPaused: false, isBuffering: false, duration: 180000, ...data },
		})
	})

const startSong = async () => {
	await click(button('Play'))
	act(() => listeners.ready())
	news({ position: 1000 })
}

beforeEach(() => {
	listeners = {}
	player = {
		addListener: (name, listener) => {
			listeners[name] = listener
		},
		loadUri: jest.fn(),
		play: jest.fn(),
		pause: jest.fn(),
		resume: jest.fn(),
		seek: jest.fn(),
		destroy: jest.fn(),
	}
	loadSpotify.mockReset()
	loadSpotify.mockResolvedValue(api)
	root = document.createElement('div')
	document.body.appendChild(root)
	act(() => {
		ReactDOM.render(<MediaPlayer tracks={tracks} artist="Spirit Toy" />, root)
	})
})

afterEach(() => {
	ReactDOM.unmountComponentAtNode(root)
	root.remove()
})

it('leaves Spotify alone until a song is played', async () => {
	expect(loadSpotify).not.toHaveBeenCalled()
	await startSong()
	expect(player.play).toHaveBeenCalled()
	expect(says()).toBe('Playing')
	expect($('.wmp-clock').textContent).toBe('0:01 / 3:00')
})

it('plays the song that was picked while Spotify was still loading', async () => {
	await click(button('Play'))
	await click(button('Next song'))
	expect(player.loadUri).not.toHaveBeenCalled()
	act(() => listeners.ready())
	expect(player.loadUri).toHaveBeenCalledWith('spotify:track:song2')
	expect(now()).toContain('Song 2')
})

it('pauses, goes on and stops', async () => {
	await startSong()
	await click(button('Pause'))
	expect(player.pause).toHaveBeenCalledTimes(1)
	expect(says()).toBe('Paused')
	await click(button('Play'))
	expect(player.resume).toHaveBeenCalledTimes(1)
	news({ position: 178500 })
	await click(button('Stop'))
	news({ position: 0, isPaused: true })
	expect(says()).toBe('Stopped')
	expect(now()).toContain('Song 1')
})

it('goes on to the next song, and stops after the last', async () => {
	await startSong()
	news({ position: 180000 })
	expect(player.loadUri).toHaveBeenLastCalledWith('spotify:track:song2')
	// late news about the first song changes nothing
	news({ position: 180000, playingURI: 'spotify:track:song1' })
	expect(now()).toContain('Song 2')
	news({ position: 179000 })
	news({ position: 0, isPaused: true })
	expect(now()).toContain('Song 3')
	news({ position: 180000 })
	expect(says()).toBe('Stopped')
	expect(now()).toContain('Song 3')
})

it("shows Spotify's own player when its script is blocked", async () => {
	loadSpotify.mockRejectedValue(new Error('blocked'))
	await click(button('Play'))
	expect($('iframe').src).toBe('https://open.spotify.com/embed/track/song1')
	await click(button('Next song'))
	expect($('iframe').src).toBe('https://open.spotify.com/embed/track/song2')
})
