import React, { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiPlay } from 'react-icons/fi'
import { FaYoutube } from 'react-icons/fa6'
import MediaPlayer from './MediaPlayer'
import { embedUrl } from '../spotify'

const Player = ({ track }) => (
	<iframe
		src={embedUrl(track.url)}
		title={`${track.name} on Spotify`}
		height="80"
		loading="lazy"
		allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
	/>
)

const Out = ({ href, children }) => (
	<a href={href} target="_blank" rel="noopener noreferrer">
		{children}
	</a>
)

// Small pictures of every video. The one that is picked plays above them, and
// the player goes on to the next in the playlist by itself.
const Videos = ({ videos, playlist, channel }) => {
	const [video, setVideo] = useState(null)
	const player = useRef(null)

	useEffect(() => {
		if (video) player.current.scrollIntoView({ block: 'center' })
	}, [video])

	return (
		<div className="videos">
			<h3>Videos</h3>
			{video && (
				<iframe
					ref={player}
					key={video.id}
					className="video"
					src={`https://www.youtube.com/embed/${video.id}?list=${playlist}&autoplay=1&rel=0`}
					title={`${video.name} on YouTube`}
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					allowFullScreen
				/>
			)}
			<ul className="clips">
				{videos.map((v) => (
					<li key={v.id}>
						<button
							type="button"
							className="clip"
							aria-pressed={v === video}
							onClick={() => setVideo(v === video ? null : v)}
						>
							<span className="clip-shot">
								<img
									src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
									alt=""
									loading="lazy"
								/>
								<FiPlay aria-hidden="true" />
							</span>
							<span className="clip-name">{v.name}</span>
							{v.by && <span className="clip-by">{v.by}</span>}
						</button>
					</li>
				))}
				<li>
					<a
						className="clip clip-more"
						href={`${channel}/playlists`}
						target="_blank"
						rel="noopener noreferrer"
					>
						<span className="clip-shot">
							<FaYoutube aria-hidden="true" />
						</span>
						<span className="clip-name">
							All playlists <FiArrowUpRight aria-hidden="true" />
						</span>
					</a>
				</li>
			</ul>
		</div>
	)
}

const Music = ({ resumeData, theme }) => {
	const [expanded, setExpanded] = useState(false)
	const [track, setTrack] = useState(null)
	const section = useRef(null)
	const channel = `https://www.youtube.com/${resumeData.youtubeId}`

	// Folding the players away would leave the page far below this section.
	const toggle = () => {
		if (expanded) section.current.scrollIntoView({ behavior: 'instant' })
		setExpanded(!expanded)
	}

	return (
		<section ref={section} id="productions" className="music">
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
					<div className="music-peek">
						{!expanded && (
							<ul className="track-names">
								{resumeData.music.map((t) => (
									<li key={t.id}>
										<button
											type="button"
											aria-pressed={t === track}
											onClick={() => setTrack(t === track ? null : t)}
										>
											<FiPlay aria-hidden="true" />
											{t.name}
										</button>
									</li>
								))}
							</ul>
						)}
						<div className="tracks" aria-live="polite">
							{(expanded ? resumeData.music : [track])
								.filter(Boolean)
								.map((t) => (
									<Player key={t.id} track={t} />
								))}
						</div>
						<button
							type="button"
							className="button button-quiet expand"
							aria-expanded={expanded}
							onClick={toggle}
						>
							{expanded ? 'Show song names' : 'Show all players'}
						</button>
					</div>
				)}

				<Videos
					videos={resumeData.videos}
					playlist={resumeData.youtubePlaylist}
					channel={channel}
				/>
			</div>
		</section>
	)
}

export default Music
