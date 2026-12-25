// https://open.spotify.com/track/ID?si=... -> https://open.spotify.com/embed/track/ID
export const embedUrl = (url) =>
	url.split('?')[0].replace('spotify.com/', 'spotify.com/embed/')

// https://open.spotify.com/track/ID?si=... -> spotify:track:ID
export const trackUri = (url) =>
	`spotify:track:${url.split('?')[0].split('/').pop()}`

export const coverUrl = ({ cover }) =>
	`${process.env.PUBLIC_URL}/images/covers/${cover}.webp`

let api = null

// Spotify's own script, which lets our buttons work its player. It is fetched
// once, the first time a song is played.
// https://developer.spotify.com/documentation/embeds/references/iframe-api
export const loadSpotify = () => {
	api =
		api ||
		new Promise((resolve, reject) => {
			const script = document.createElement('script')
			const fail = () => {
				api = null
				reject(new Error('Spotify did not load'))
			}
			const timer = setTimeout(fail, 7000)
			window.onSpotifyIframeApiReady = (ready) => {
				clearTimeout(timer)
				resolve(ready)
			}
			script.src = 'https://open.spotify.com/embed/iframe-api/v1'
			script.async = true
			script.onerror = () => {
				clearTimeout(timer)
				fail()
			}
			document.body.appendChild(script)
		})
	return api
}
