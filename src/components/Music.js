import React from 'react'

// https://open.spotify.com/track/ID?si=... -> https://open.spotify.com/embed/track/ID
const embedUrl = (url) =>
	url.split('?')[0].replace('spotify.com/', 'spotify.com/embed/')

const Music = ({ resumeData }) => (
	<section id="productions" className="music">
		<div className="section music-grid">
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
				<iframe
					className="video"
					src="https://www.youtube.com/embed/videoseries?list=PL1t6M0BZsk-SQUiaJHuA74pafr0Szq2NZ"
					title="Spirit Toy videos on YouTube"
					loading="lazy"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					allowFullScreen
				/>
			</div>
			<ul className="tracks">
				{resumeData.music.map((track) => (
					<li key={track.id}>
						<iframe
							src={embedUrl(track.url)}
							title={`${track.name} on Spotify`}
							height="80"
							loading="lazy"
							allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
						/>
					</li>
				))}
			</ul>
		</div>
	</section>
)

export default Music
