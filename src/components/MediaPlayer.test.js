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
let uri

// every song gets a player of its own
const api = {
	createController: (seat, options, ready) => {
		uri = options.uri
		listeners = {}
		player = {
			addListener: (name, listener) => {
				listeners[name] = listener
			},
			play: jest.fn(),
			pause: jest.fn(),
			resume: jest.fn(),
			restart: jest.fn(),
			seek: jest.fn(),
			destroy: jest.fn(),
		}
		ready(player)
	},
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

const news = (data, from = listeners) =>
	act(async () => {
		from.playback_update({
			data: { isPaused: false, isBuffering: false, duration: 180000, ...data },
		})
	})

const startSong = async () => {
	await click(button('Play'))
	await news({ position: 1000 })
}

beforeEach(() => {
	localStorage.clear()
	global.fetch = jest.fn().mockResolvedValue({ ok: false })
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
	expect(uri).toBe('spotify:track:song1')
	expect(player.play).toHaveBeenCalledTimes(1)
	expect(says()).toBe('Playing')
	expect($('.wmp-clock').textContent).toBe('0:01 / 3:00')
})

it('asks again when Spotify misses the first play, but not forever', async () => {
	await click(button('Play'))
	await news({ position: 0, duration: 0 })
	expect(player.play).toHaveBeenCalledTimes(2)
	for (let i = 0; i < 5; i += 1) {
		await news({ position: 0, isPaused: true })
	}
	expect(player.play).toHaveBeenCalledTimes(3)
})

it('plays only the last song picked while Spotify is loading', async () => {
	let arrive
	loadSpotify.mockReturnValue(
		new Promise((resolve) => {
			arrive = resolve
		})
	)
	await click(button('Play'))
	await click(button('Next song'))
	await act(async () => arrive(api))
	expect(uri).toBe('spotify:track:song2')
	expect(now()).toContain('Song 2')
})

it('pauses, goes on and stops', async () => {
	await startSong()
	await click(button('Pause'))
	expect(player.pause).toHaveBeenCalledTimes(1)
	expect(says()).toBe('Paused')
	await click(button('Play'))
	expect(player.resume).toHaveBeenCalledTimes(1)
	await news({ position: 178500 })
	await click(button('Stop'))
	await news({ position: 0, isPaused: true })
	expect(says()).toBe('Stopped')
	expect(now()).toContain('Song 1')
	await click(button('Play'))
	expect(player.restart).toHaveBeenCalledTimes(1)
})

it('stays where you skip to while Spotify still tells the old place', async () => {
	await startSong()
	const bar = $('.wmp-seek input')
	const value = Object.getOwnPropertyDescriptor(
		HTMLInputElement.prototype,
		'value'
	)
	act(() => {
		value.set.call(bar, '90')
		bar.dispatchEvent(new Event('input', { bubbles: true }))
	})
	expect(player.seek).toHaveBeenCalledWith(90)
	await news({ position: 5200 })
	expect(bar.value).toBe('90')
	await news({ position: 91000 })
	expect(bar.value).toBe('91')
	// it did not skip after all
	act(() => {
		value.set.call(bar, '150')
		bar.dispatchEvent(new Event('input', { bubbles: true }))
	})
	const later = Date.now() + 3000
	const clock = jest.spyOn(Date, 'now').mockReturnValue(later)
	await news({ position: 95000 })
	clock.mockRestore()
	expect(bar.value).toBe('95')
})

it('goes on to the next song, and stops after the last', async () => {
	await startSong()
	const first = { player, listeners }
	await news({ position: 180000 })
	expect(first.player.destroy).toHaveBeenCalled()
	expect(uri).toBe('spotify:track:song2')
	// late news about the first song changes nothing
	await news({ position: 180000 }, first.listeners)
	expect(now()).toContain('Song 2')
	// back to the start is another way to end
	await news({ position: 179000 })
	await news({ position: 0, isPaused: true })
	expect(now()).toContain('Song 3')
	await news({ position: 180000 })
	expect(says()).toBe('Stopped')
	expect(now()).toContain('Song 3')
})

it("points at Spotify's own button when a song will not start", async () => {
	await click(button('Play'))
	await act(async () => listeners.error({ data: { code: 'playback_error' } }))
	expect(says()).toBe('Press play on the Spotify bar to start')
	await news({ position: 1000 })
	expect(says()).toBe('Playing')
})

it("shows Spotify's plain player when its script is blocked", async () => {
	loadSpotify.mockRejectedValue(new Error('blocked'))
	await click(button('Play'))
	expect($('iframe').src).toBe('https://open.spotify.com/embed/track/song1')
	await click(button('Next song'))
	expect($('iframe').src).toBe('https://open.spotify.com/embed/track/song2')
})

it('changes skins without stopping the song, and keeps the last one', async () => {
	await startSong()
	await click($('.wmp-skin'))
	const skins = [...root.querySelectorAll('.wmp-skins button')]
	expect(skins).toHaveLength(7)
	for (const skin of skins) {
		await click(skin)
		expect(skin.getAttribute('aria-pressed')).toBe('true')
		expect(root.querySelectorAll('.wmp-deck > button')).toHaveLength(6)
		expect(says()).toBe('Playing')
	}
	expect(player.destroy).not.toHaveBeenCalled()
	expect($('.wmp').dataset.skin).toBe('jelly')
	await click($('.wmp-skin'))
	expect($('.wmp').dataset.skin).toBe('full')
	await click($('.wmp-skin'))
	expect($('.wmp').dataset.skin).toBe('jelly')

	ReactDOM.unmountComponentAtNode(root)
	act(() => {
		ReactDOM.render(<MediaPlayer tracks={tracks} artist="Spirit Toy" />, root)
	})
	expect($('.wmp').dataset.skin).toBe('jelly')
})
