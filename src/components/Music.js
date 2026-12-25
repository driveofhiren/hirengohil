import React, { useLayoutEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiPlay, FiX } from 'react-icons/fi'
import MediaPlayer from './MediaPlayer'
import { coverUrl, embedUrl } from '../spotify'

const Out = ({ href, children }) => (
	<a href={href} target="_blank" rel="noopener noreferrer">
		{children}
	</a>
)

// A short list of songs or videos. The one that is picked opens its player in
// place, and a button shows the rest of the list.
const MediaList = ({ kind, title, items, count, player, more }) => {
	const [all, setAll] = useState(false)
	const [open, setOpen] = useState(null)
	const root = useRef(null)
	const row = useRef(null)
	const spot = useRef(0)

	// A player that closes further up would pull the picked row away. It stays
	// where it was pressed, and moves only to fit its own player on the screen.
	useLayoutEffect(() => {
		if (!open) return
		const moved = row.current.getBoundingClientRect().top - spot.current
		if (moved) window.scrollBy({ top: moved, behavior: 'instant' })
		row.current.scrollIntoView({ block: 'nearest' })
	}, [open])

	const pick = (item) => (e) => {
		spot.current = e.currentTarget.parentNode.getBoundingClientRect().top
		setOpen(item === open ? null : item)
	}

	const toggle = () => {
		if (all) {
			if (items.indexOf(open) >= count) setOpen(null)
			// Folding would leave the page far below this list.
			if (root.current.getBoundingClientRect().top < 0) {
				root.current.scrollIntoView({ behavior: 'instant' })
			}
		}
		setAll(!all)
	}

	return (
		<div ref={root} className={`media media-${kind}`}>
			<h3>{title}</h3>
			<ul>
				{(all ? items : items.slice(0, count)).map((item) => (
					<li key={item.id} ref={item === open ? row : null}>
						<button
							type="button"
							className="media-row"
							aria-expanded={item === open}
							onClick={pick(item)}
						>
							<img src={item.art} alt="" loading="lazy" />
							<span className="media-text">
								<span className="media-name">{item.name}</span>
								{item.by && <span className="media-by">{item.by}</span>}
							</span>
							{item.time && <span className="media-time">{item.time}</span>}
							{item === open ? (
								<FiX aria-hidden="true" />
							) : (
								<FiPlay aria-hidden="true" />
							)}
						</button>
						{item === open && player(item)}
					</li>
				))}
			</ul>
			<div className="media-foot">
				<button
					type="button"
					className="button button-quiet expand"
					aria-expanded={all}
					onClick={toggle}
				>
					{all ? `Show fewer ${kind}` : `Show all ${items.length} ${kind}`}
				</button>
				{more}
			</div>
		</div>
	)
}

const songPlayer = (song) => (
	<iframe
		className="song"
		src={embedUrl(song.url)}
		title={`${song.name} on Spotify`}
		height="80"
		allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
	/>
)

const Music = ({ resumeData, theme }) => {
	const channel = `https://www.youtube.com/${resumeData.youtubeId}`

	const songs = resumeData.music.map((song) => ({
		...song,
		by: song.year,
		art: coverUrl(song),
	}))
	const videos = resumeData.videos.map((video) => ({
		...video,
		art: `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`,
	}))

	// the player goes on to the next in the playlist by itself
	const videoPlayer = (video) => (
		<iframe
			className="video"
			src={`https://www.youtube.com/embed/${video.id}?list=${resumeData.youtubePlaylist}&autoplay=1&rel=0`}
			title={`${video.name} on YouTube`}
			allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
			allowFullScreen
		/>
	)

	return (
		<section id="productions" className="music">
			<div className="section music-grid">
				<div className="music-intro">
					<h2>Music</h2>
					<p>
						I produce as Spirit Toy. Listen here, or on{' '}
						<Out
							href={`https://open.spotify.com/artist/${resumeData.spotifyId}`}
						>
							Spotify
						</Out>
						,{' '}
						<Out href={`https://soundcloud.com/${resumeData.soundcloudId}`}>
							SoundCloud
						</Out>{' '}
						and <Out href={channel}>YouTube</Out>.
					</p>
				</div>

				{theme.player ? (
					<MediaPlayer tracks={resumeData.music} artist="Spirit Toy" />
				) : (
					<MediaList
						kind="songs"
						title="Songs"
						items={songs}
						count={5}
						player={songPlayer}
					/>
				)}

				{/* on its own the list is three across */}
				<MediaList
					kind="videos"
					title="Videos"
					items={videos}
					count={theme.player ? 6 : 5}
					player={videoPlayer}
					more={
						<Out href={`${channel}/playlists`}>
							YouTube playlists <FiArrowUpRight aria-hidden="true" />
						</Out>
					}
				/>
			</div>
		</section>
	)
}

export default Music
