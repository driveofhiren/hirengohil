import React, { useEffect, useRef, useState } from 'react'
import {
	FaBackwardStep,
	FaCaretLeft,
	FaCaretRight,
	FaCompress,
	FaExpand,
	FaForwardStep,
	FaPause,
	FaPlay,
	FaRepeat,
	FaShuffle,
	FaStop,
} from 'react-icons/fa6'
import { loadBeats, songClock } from '../beats'
import SKINS, { SkinArt, SkinPaints, spot } from './skins'
import Visualizer, { LOOKS } from './Visualizer'
import { coverUrl, embedUrl, loadSpotify, trackUri } from '../spotify'

// The seven strokes of a digit on an old display, from the top, clockwise, with
// the one in the middle last.
const STROKES = [
	'M2 1h8L8 3H4z',
	'M10.500 1.500v8L8.500 8V3.500z',
	'M10.500 10.500v8l-2-2V12z',
	'M2 19h8l-2-2H4z',
	'M1.500 10.500v8l2-2V12z',
	'M1.500 1.500v8L3.500 8V3.500z',
	'M2.500 10l1.500-1h4l1.500 1L8 11H4z',
]
const LIT = {
	0: [0, 1, 2, 3, 4, 5],
	1: [1, 2],
	2: [0, 1, 6, 4, 3],
	3: [0, 1, 6, 2, 3],
	4: [5, 6, 1, 2],
	5: [0, 5, 6, 2, 3],
	6: [0, 5, 6, 4, 2, 3],
	7: [0, 1, 2],
	8: [0, 1, 2, 3, 4, 5, 6],
	9: [0, 1, 2, 3, 5, 6],
}

const clock = (seconds) =>
	`${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const Led = ({ seconds, style }) => (
	<span className="wmp-led" style={style} aria-hidden="true">
		{clock(seconds)
			.padStart(5, '0')
			.split('')
			.map((c, i) =>
				c === ':' ? (
					<svg key={i} viewBox="0 0 4 20">
						<path d="M1 6h2v2H1zM1 12h2v2H1z" />
					</svg>
				) : (
					<svg key={i} viewBox="0 0 12 20">
						{STROKES.map((d, n) => (
							<path key={d} d={d} opacity={LIT[c].includes(n) ? 1 : 0.14} />
						))}
					</svg>
				)
			)}
	</span>
)

const SAYS = {
	ready: 'Ready',
	loading: 'Connecting to Spotify…',
	buffering: 'Buffering…',
	playing: 'Playing',
	paused: 'Paused',
	stopped: 'Stopped',
	waiting: 'Press play on the Spotify bar to start',
}

const toSeconds = (time) => {
	const [m, s] = time.split(':')
	return m * 60 + Number(s)
}

// The media player everyone had. The buttons work Spotify's own player, which
// sits under the screen, so the songs and the plays stay on Spotify.
// the skin of the last visit, or '' for the full player
const savedSkin = () => {
	try {
		const id = localStorage.getItem('skin')
		return SKINS.some((s) => s.id === id) ? id : ''
	} catch (e) {
		return ''
	}
}

const MediaPlayer = ({ tracks, artist }) => {
	const [at, setAt] = useState(0)
	const [status, setStatus] = useState('ready')
	const [position, setPosition] = useState(0)
	// what Spotify says; people who are not signed in may get a short preview
	const [length, setLength] = useState(null)
	const [mode, setMode] = useState(0)
	const [skinId, setSkinId] = useState(savedSkin)
	// the one to go back to from the full player
	const lastSkin = useRef(skinId || SKINS[0].id)
	const [shuffle, setShuffle] = useState(false)
	const [repeat, setRepeat] = useState(false)
	// Spotify's script did not load: show its plain player instead
	const [plain, setPlain] = useState(false)
	const slot = useRef(null)
	const spotify = useRef({ player: null, turn: 0, tries: 0 })
	const nudge = useRef(0)
	const [heard] = useState(songClock)
	const [notes, setNotes] = useState(null)
	const body = useRef(null)
	const finish = useRef(null)

	const track = tracks[at]
	const playing = status === 'playing'
	const full = length || toSeconds(track.time)

	useEffect(() => {
		let here = true
		setNotes(null)
		if (length) loadBeats(track, length).then((n) => here && setNotes(n))
		return () => {
			here = false
		}
	}, [track, length])

	const remove = () => {
		const s = spotify.current
		s.turn += 1
		s.player?.destroy()
		s.player = null
	}

	useEffect(
		() => () => {
			clearTimeout(nudge.current)
			remove()
		},
		[]
	)

	// Spotify can miss a "play" that comes while it is still fetching the song, so
	// it is asked again when it reports back, a few times at most.
	const ask = () => {
		const s = spotify.current
		if (s.tries < 1) return
		s.tries -= 1
		s.player.play()
	}

	const onUpdate = ({ data }) => {
		const s = spotify.current
		// until the song is there, the numbers are all nought
		if (!data.duration) {
			if (!data.isBuffering) ask()
			return
		}
		const now = data.position / 1000
		// after a skip, the first report is still about the old place
		if (s.aim && Date.now() < s.aim.until && Math.abs(now - s.aim.to) > 2) {
			return
		}
		s.aim = null
		const resting = data.isPaused && !data.isBuffering
		if (resting) ask()
		const end = data.duration / 1000
		// Spotify does not say that a song is over: it stops at the end, or goes
		// back to the start.
		const over = now > end - 0.4 || (resting && now < 1 && s.last > end - 2.5)
		s.last = now
		if (over) {
			s.last = 0
			if (s.over) return
			s.over = true
			finish.current()
			return
		}
		setLength(end)
		setPosition(now)
		heard.tell(now, !data.isPaused && !data.isBuffering)
		if (resting) {
			setStatus((was) =>
				was === 'playing' || was === 'buffering' ? 'paused' : was
			)
			return
		}
		s.tries = 0
		s.over = false
		clearTimeout(nudge.current)
		setStatus(data.isBuffering ? 'buffering' : 'playing')
	}

	// Its own button is there when ours can't start the song. Some phones only
	// make a sound when the player itself is pressed.
	const wait = () => {
		spotify.current.tries = 0
		clearTimeout(nudge.current)
		setStatus('waiting')
	}

	// Each song gets a new player. Loading them all in one would add a step to the
	// browser's Back button for every song.
	const connect = (api, uri) => {
		const s = spotify.current
		// Spotify swaps this for its frame
		const seat = document.createElement('div')
		slot.current.appendChild(seat)
		api.createController(seat, { uri, width: '100%', height: 80 }, (player) => {
			const mine = (listener) => (e) => s.player === player && listener(e)
			s.player = player
			player.addListener('playback_update', mine(onUpdate))
			player.addListener('error', mine(wait))
			ask()
		})
	}

	const play = (i) => {
		const s = spotify.current
		setAt(i)
		setPosition(0)
		setLength(null)
		if (plain) return
		remove()
		const { turn } = s
		s.tries = 3
		s.last = 0
		s.over = false
		s.aim = null
		setStatus('loading')
		// so they are here when the song is
		loadBeats(tracks[i])
		clearTimeout(nudge.current)
		nudge.current = setTimeout(wait, 9000)
		loadSpotify()
			.then((api) => s.turn === turn && connect(api, trackUri(tracks[i].url)))
			.catch(() => {
				if (s.turn !== turn) return
				setPlain(true)
				wait()
			})
	}

	const step = (by) => {
		if (shuffle && tracks.length > 1) {
			const others = tracks.map((_, i) => i).filter((i) => i !== at)
			return play(others[Math.floor(Math.random() * others.length)])
		}
		return play((at + by + tracks.length) % tracks.length)
	}

	const hush = () => {
		const s = spotify.current
		s.tries = 0
		s.last = 0
		clearTimeout(nudge.current)
		if (length) s.player.pause()
		// it was still on its way
		else remove()
	}

	const stop = () => {
		if (plain || status === 'ready') return
		hush()
		if (length) spotify.current.player.seek(0)
		setPosition(0)
		setStatus('stopped')
	}

	const busy = playing || status === 'buffering' || status === 'loading'

	const toggle = () => {
		if (busy) {
			hush()
			setStatus('paused')
		} else if (length && status === 'paused') {
			spotify.current.player.resume()
		} else if (length && status === 'stopped') {
			spotify.current.player.restart()
		} else play(at)
	}

	// what comes after the end of a song
	finish.current = () => {
		if (shuffle || repeat || at < tracks.length - 1) step(1)
		else stop()
	}

	const seek = (seconds) => {
		const s = spotify.current
		setPosition(seconds)
		heard.tell(seconds, false)
		s.last = seconds
		s.over = false
		s.aim = { to: seconds, until: Date.now() + 2500 }
		s.player.seek(seconds)
	}

	const short = length && length < toSeconds(track.time) - 5
	const says =
		playing && short
			? 'Playing a preview. Sign in to Spotify to hear it all'
			: SAYS[status]

	const skin = SKINS.find((s) => s.id === skinId)
	const done = Math.min(1, position / full)

	const wear = (id) => {
		if (id) lastSkin.current = id
		setSkinId(id)
		try {
			localStorage.setItem('skin', id)
		} catch (e) {
			// private windows may not keep it
		}
	}

	return (
		<div
			className="wmp"
			data-skin={skin ? skin.id : 'full'}
			data-on={playing || undefined}
			data-rest={status === 'ready' || status === 'stopped' || undefined}
			data-long={track.name.length > 16 || undefined}
			style={{ '--at': done.toFixed(4) }}
		>
			<div className="wmp-top">
				<span className="wmp-tab">{skin ? 'Skin chooser' : 'Now playing'}</span>
				<button
					type="button"
					className="wmp-skin"
					onClick={() => wear(skin ? '' : lastSkin.current)}
				>
					{skin ? (
						<FaExpand aria-hidden="true" />
					) : (
						<FaCompress aria-hidden="true" />
					)}
					{skin ? 'Full mode' : 'Skins'}
				</button>
			</div>

			{skin && <SkinPaints />}
			{skin && (
				<div className="wmp-skins" role="group" aria-label="Skins">
					{SKINS.map((s) => (
						<button
							key={s.id}
							type="button"
							aria-pressed={s === skin}
							onClick={() => wear(s.id)}
						>
							<span className="wmp-thumb">
								<span style={{ width: `${Math.min(1, 400 / s.h) * 100}%` }}>
									<SkinArt skin={s} keys />
								</span>
							</span>
							{s.name}
						</button>
					))}
				</div>
			)}

			<div className="wmp-body" ref={body}>
				{skin && <SkinArt skin={skin} />}
				<div className="wmp-screen">
					<Visualizer
						look={skin ? skin.look : LOOKS[mode]}
						playing={playing}
						idle={status === 'ready'}
						notes={notes}
						clock={heard}
						stage={body}
						style={spot(skin, 'canvas')}
					/>
					<Led seconds={position} style={spot(skin, 'led')} />
					<img
						className="wmp-cover"
						src={coverUrl(track)}
						alt=""
						style={spot(skin, 'cover')}
					/>
					<p className="wmp-title" style={spot(skin, 'title')}>
						<span>
							<span className="wmp-artist">{artist}</span> {track.name}
						</span>
					</p>
				</div>

				{!skin && (
					<div className="wmp-mode">
						<button
							type="button"
							aria-label="Previous picture"
							onClick={() => setMode((mode + LOOKS.length - 1) % LOOKS.length)}
						>
							<FaCaretLeft aria-hidden="true" />
						</button>
						<button
							type="button"
							aria-label="Next picture"
							onClick={() => setMode((mode + 1) % LOOKS.length)}
						>
							<FaCaretRight aria-hidden="true" />
						</button>
						<span aria-live="polite">{LOOKS[mode].mode}</span>
					</div>
				)}

				<div className="wmp-seek" style={spot(skin, 'seek')}>
					<input
						type="range"
						min="0"
						max={Math.max(1, Math.floor(full))}
						value={Math.min(Math.floor(position), Math.floor(full))}
						disabled={!length}
						aria-label="Position in the song"
						aria-valuetext={`${clock(position)} of ${clock(full)}`}
						style={{ '--done': `${done * 100}%` }}
						onChange={(e) => seek(Number(e.target.value))}
					/>
				</div>

				<div className="wmp-deck">
					<button
						type="button"
						className="wmp-play"
						style={spot(skin, 'play')}
						aria-label={busy ? 'Pause' : 'Play'}
						onClick={toggle}
					>
						{busy ? (
							<FaPause aria-hidden="true" />
						) : (
							<FaPlay aria-hidden="true" />
						)}
					</button>
					<button
						type="button"
						className="wmp-stop"
						style={spot(skin, 'stop')}
						aria-label="Stop"
						onClick={stop}
					>
						<FaStop aria-hidden="true" />
					</button>
					<button
						type="button"
						className="wmp-prev"
						style={spot(skin, 'prev')}
						aria-label="Previous song"
						onClick={() => step(-1)}
					>
						<FaBackwardStep aria-hidden="true" />
					</button>
					<button
						type="button"
						className="wmp-next"
						style={spot(skin, 'next')}
						aria-label="Next song"
						onClick={() => step(1)}
					>
						<FaForwardStep aria-hidden="true" />
					</button>
					<button
						type="button"
						className="wmp-switch"
						style={spot(skin, 'shuffle')}
						aria-label="Shuffle"
						aria-pressed={shuffle}
						onClick={() => setShuffle(!shuffle)}
					>
						<FaShuffle aria-hidden="true" />
					</button>
					<button
						type="button"
						className="wmp-switch"
						style={spot(skin, 'repeat')}
						aria-label="Repeat"
						aria-pressed={repeat}
						onClick={() => setRepeat(!repeat)}
					>
						<FaRepeat aria-hidden="true" />
					</button>
					<p className="wmp-status">
						<span role="status">{says}</span>
						<span className="wmp-clock">
							{clock(position)} / {clock(full)}
						</span>
					</p>
				</div>
			</div>

			<ol className="wmp-list">
				{tracks.map((t, i) => (
					<li key={t.id}>
						<button
							type="button"
							aria-current={i === at ? 'true' : undefined}
							onClick={() => play(i)}
						>
							<span className="wmp-song">{t.name}</span>
							<span className="wmp-time">{t.time}</span>
						</button>
					</li>
				))}
			</ol>

			<div className="wmp-spotify">
				<p>The songs play from Spotify, right here.</p>
				<div ref={slot}>
					{plain && (
						<iframe
							key={track.id}
							src={embedUrl(track.url)}
							title={`${track.name} on Spotify`}
							height="80"
							allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
						/>
					)}
				</div>
			</div>
		</div>
	)
}

export default MediaPlayer
