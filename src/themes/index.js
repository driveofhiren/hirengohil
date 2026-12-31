// Every theme the visitor can pick. Each one has its own layout, colours and way
// of telling the journey in a css file next to this one, and a small drawing in
// ThemeThumb.js. Spectrum is the default, and src/index.css is where most of it lives.
// "keys" is what the playable bars look like in that theme, for the hint.
// "fonts" is loaded the first time a theme is used.
// "sideways" makes the journey move across the screen as the page scrolls.
// "group" is the theme's shelf in the picker.
// "os" replaces the page with a computer that has a desktop and windows (src/os).
// "desktop" turns sections into windows (desktop.css). "clock" adds the time, and
// "windows" lets a mouse move the window in the hero.
// "opens" makes a press on an icon in the hero go to its stop, as an app would.
// "newestFirst" turns the journey round.
import './spectrum.css'

const google = (families) =>
	`https://fonts.googleapis.com/css2?${families
		.map((f) => `family=${f}`)
		.join('&')}&display=swap`

const OPEN_SANS = google(['Open+Sans:wght@300;400;600;700'])
const INTER = google(['Inter:wght@400;500;600;700'])

const themes = [
	{
		id: 'hr',
		name: 'HR mode',
		group: 'Looks',
		note: 'The full resume, laid out for recruiters',
		keys: 'bars',
		fonts: google(['Source+Sans+3:wght@400;600;700']),
	},
	{
		id: 'spectrum',
		name: 'Spectrum',
		group: 'Looks',
		note: 'The original: ten bars that turn into stairs',
		keys: 'bars',
		newestFirst: true,
	},
	{
		id: 'glass',
		name: 'Glass',
		group: 'Looks',
		note: 'Frosted widgets, a dock and a tube that fills',
		keys: 'bars',
		fonts: google(['Figtree:wght@400;500;600;700;800']),
	},
	{
		id: 'night',
		name: 'Night',
		group: 'Looks',
		note: 'A city at sunset, told like a film script',
		keys: 'buildings',
		fonts: google([
			'Red+Hat+Display:wght@700;900',
			'Red+Hat+Mono:wght@400;600;700',
			'Red+Hat+Text:wght@400;500;600',
		]),
	},
	{
		id: 'pop',
		name: 'Pop',
		group: 'Looks',
		note: 'Stickers, stacked cards and a board game',
		keys: 'dots',
		fonts: google(['Bricolage+Grotesque:opsz,wght@12..96,400..800']),
	},
	{
		id: 'swiss',
		name: 'Swiss',
		group: 'Looks',
		note: 'Giant type and giant years on a poster grid',
		keys: 'strips',
		fonts: google(['Inter+Tight:wght@400;500;600;800']),
	},
	{
		id: 'botanic',
		name: 'Botanic',
		group: 'Worlds',
		note: 'A garden, and a vine that blooms as you scroll',
		keys: 'flowers',
		fonts: google(['Young+Serif', 'Karla:wght@400;500;600;700']),
	},
	{
		id: 'studio',
		name: 'Studio',
		group: 'Worlds',
		note: 'A drum machine, cassettes and a mixing timeline',
		keys: 'pads',
		fonts: google(['Archivo:wght@400;500;600;700', 'DM+Mono:wght@400;500']),
	},
	{
		id: 'voyage',
		name: 'Voyage',
		group: 'Worlds',
		note: 'A flight from India to Canada',
		keys: 'windows',
		fonts: google(['B612:wght@400;700', 'B612+Mono:wght@400;700']),
	},
	{
		id: 'metro',
		name: 'Metro',
		group: 'Worlds',
		note: 'My career as a subway map',
		keys: 'stations',
		fonts: google(['Jost:wght@400;500;600;700']),
	},
	{
		id: 'news',
		name: 'Newspaper',
		group: 'Worlds',
		note: 'Front page news, with a highlighter',
		keys: 'columns',
		fonts: google([
			'UnifrakturMaguntia',
			'Old+Standard+TT:ital,wght@0,400;0,700;1,400',
			'Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400',
		]),
	},
	{
		id: 'boot',
		name: 'Boot disk',
		group: 'PCs',
		note: 'A boot menu for people who fix computers',
		keys: 'entries',
		fonts: google(['VT323']),
	},
	{
		id: 'xp',
		name: 'Windows XP',
		group: 'PCs',
		os: true,
		note: 'A desktop with real windows, a Start menu and that media player',
		fonts: OPEN_SANS,
	},
	{
		id: 'win7',
		name: 'Windows 7',
		group: 'PCs',
		os: true,
		note: 'Glass windows that snap, and a stack of them in 3D',
		fonts: OPEN_SANS,
	},
	{
		id: 'win8',
		name: 'Windows 8',
		group: 'PCs',
		os: true,
		note: 'A Start screen of live tiles that opens into full-screen apps',
		fonts: OPEN_SANS,
	},
	{
		id: 'win10',
		name: 'Windows 10',
		group: 'PCs',
		os: true,
		note: 'Dark, flat windows, with a search and all of them at once',
		fonts: OPEN_SANS,
	},
	{
		id: 'win11',
		name: 'Windows 11',
		group: 'PCs',
		os: true,
		note: 'Round windows, snap layouts and a Start menu in the middle',
		fonts: OPEN_SANS,
	},
	{
		id: 'mac',
		name: 'Mac',
		group: 'Apps and gadgets',
		note: 'A dock that grows, and a trip back through time',
		opens: true,
		keys: 'dock icons',
		desktop: 'mac',
		clock: true,
		windows: true,
		fonts: INTER,
	},
	{
		id: 'iphone',
		name: 'iPhone',
		group: 'Apps and gadgets',
		note: 'A home screen, and a career told in text messages',
		opens: true,
		keys: 'apps',
		fonts: INTER,
	},
	{
		id: 'insta',
		name: 'Instagram',
		group: 'Apps and gadgets',
		note: 'A profile, story highlights and a feed you can like',
		opens: true,
		keys: 'highlights',
		fonts: google(['Grand+Hotel', 'Inter:wght@400;500;600;700']),
	},
	{
		id: 'stream',
		name: 'Streaming',
		group: 'Apps and gadgets',
		note: 'One season, ten episodes, still running',
		opens: true,
		keys: 'posters',
		fonts: google(['Bebas+Neue', 'Hanken+Grotesk:wght@400;500;600;700;800']),
	},
	{
		id: 'code',
		name: 'Code editor',
		group: 'Apps and gadgets',
		note: 'My career as a file you can read line by line',
		keys: 'lines',
		fonts: google([
			'JetBrains+Mono:wght@400;600;700',
			'Inter:wght@400;500;600;700',
		]),
	},
	{
		id: 'quest',
		name: 'Quest',
		group: 'Apps and gadgets',
		note: 'A side-scrolling game with ten levels',
		keys: 'blocks',
		sideways: true,
		fonts: google(['Atkinson+Hyperlegible:wght@400;700', 'Jersey+10']),
	},
]

export const DEFAULT_THEME = 'spectrum'

let others
let Desktop
export const getDesktop = () => Desktop

// The css of every theme but the default one, which most visitors never need, and
// the computer that some of them run.
export const loadStyles = (id) => {
	if (id === DEFAULT_THEME) return Promise.resolve()
	others =
		others ||
		Promise.all([
			import('./others'),
			import('../os/Desktop').then((m) => {
				Desktop = m.default
			}),
		]).catch((error) => {
			others = null
			throw error
		})
	return others
}

export const GROUPS = ['Looks', 'Worlds', 'PCs', 'Apps and gadgets']

// The id of any theme but this one.
export const surprise = (id) => {
	const others = themes.filter((t) => t.id !== id)
	return others[Math.floor(Math.random() * others.length)].id
}

export default themes
