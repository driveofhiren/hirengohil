import React, { useRef, useState } from 'react'
import { FiPlay } from 'react-icons/fi'

// https://open.spotify.com/track/ID?si=... -> https://open.spotify.com/embed/track/ID
const embedUrl = (url) =>
	url.split('?')[0].replace('spotify.com/', 'spotify.com/embed/')

const Player = ({ track }) => (
	<iframe
		src={embedUrl(track.url)}
		title={`${track.name} on Spotify`}
		height="80"
		loading="lazy"
		allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
	/>
)

const Music = ({ resumeData }) => {
	const [expanded, setExpanded] = useState(false)
	const [track, setTrack] = useState(null)
	const section = useRef(null)

	// Folding the players away would leave the page far below this section.
	const toggle = () => {
		if (expanded) section.current.scrollIntoView({ behavior: 'instant' })
		setExpanded(!expanded)
	}

	return (
		<section ref={section} id="productions" className="music">
			<div className={`section music-grid${expanded ? '' : ' is-compact'}`}>
				<div className="music-intro">
					<h2>Music</h2>
					<p>
						I produce as Spirit Toy. Listen here, or on{' '}
						<a
							href={`https://open.spotify.com/artist/${resumeData.spotifyId}`}
							target="_blank"
							rel="noopener noreferrer"
						>
							Spotify
						</a>{' '}
						and{' '}
						<a
							href={`https://soundcloud.com/${resumeData.soundcloudId}`}
							target="_blank"
							rel="noopener noreferrer"
						>
							SoundCloud
						</a>
						.
					</p>
					{expanded && (
						<iframe
							className="video"
							src="https://www.youtube.com/embed/videoseries?list=PL1t6M0BZsk-SQUiaJHuA74pafr0Szq2NZ"
							title="Spirit Toy videos on YouTube"
							loading="lazy"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
							allowFullScreen
						/>
					)}
				</div>

				{expanded ? (
					<ul className="tracks">
						{resumeData.music.map((t) => (
							<li key={t.id}>
								<Player track={t} />
							</li>
						))}
					</ul>
				) : (
					<div className="music-peek">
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
						<div className="tracks" aria-live="polite">
							{track && <Player key={track.id} track={track} />}
						</div>
					</div>
				)}

				<button
					type="button"
					className="button button-quiet expand"
					aria-expanded={expanded}
					onClick={toggle}
				>
					{expanded ? 'Show fewer players' : 'Show all players and videos'}
				</button>
			</div>
		</section>
	)
}

export default Music
