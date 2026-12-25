// Every theme the visitor can pick. Each one has its own layout, colours and way
// of telling the journey in a css file next to this one, and a small drawing in
// ThemeThumb.js. Spectrum is the default, and src/index.css is where most of it lives.
// "keys" is what the playable bars look like in that theme, for the hint.
// "fonts" is loaded the first time a theme is used.
// "sideways" makes the journey move across the screen as the page scrolls.
import './hr.css'
import './spectrum.css'
import './glass.css'
import './night.css'
import './pop.css'
import './swiss.css'
import './botanic.css'
import './studio.css'
import './voyage.css'
import './metro.css'
import './quest.css'
import './boot.css'

const google = (families) =>
	`https://fonts.googleapis.com/css2?${families
		.map((f) => `family=${f}`)
		.join('&')}&display=swap`

const themes = [
	{
		id: 'hr',
		name: 'HR mode',
		note: 'The full resume, laid out for recruiters',
		keys: 'bars',
		fonts: google(['Source+Sans+3:wght@400;600;700']),
	},
	{
		id: 'spectrum',
		name: 'Spectrum',
		note: 'The original: ten bars that turn into stairs',
		keys: 'bars',
	},
	{
		id: 'glass',
		name: 'Glass',
		note: 'Frosted widgets, a dock and a tube that fills',
		keys: 'bars',
		fonts: google(['Figtree:wght@400;500;600;700;800']),
	},
	{
		id: 'night',
		name: 'Night',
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
		note: 'Stickers, stacked cards and a board game',
		keys: 'dots',
		fonts: google(['Bricolage+Grotesque:opsz,wght@12..96,400..800']),
	},
	{
		id: 'swiss',
		name: 'Swiss',
		note: 'Giant type and giant years on a poster grid',
		keys: 'strips',
		fonts: google(['Inter+Tight:wght@400;500;600;800']),
	},
	{
		id: 'botanic',
		name: 'Botanic',
		note: 'A garden, and a vine that blooms as you scroll',
		keys: 'flowers',
		fonts: google(['Young+Serif', 'Karla:wght@400;500;600;700']),
	},
	{
		id: 'studio',
		name: 'Studio',
		note: 'A drum machine, cassettes and a mixing timeline',
		keys: 'pads',
		fonts: google(['Archivo:wght@400;500;600;700', 'DM+Mono:wght@400;500']),
	},
	{
		id: 'voyage',
		name: 'Voyage',
		note: 'A flight from India to Canada',
		keys: 'windows',
		fonts: google(['B612:wght@400;700', 'B612+Mono:wght@400;700']),
	},
	{
		id: 'metro',
		name: 'Metro',
		note: 'My career as a subway map',
		keys: 'stations',
		fonts: google(['Jost:wght@400;500;600;700']),
	},
	{
		id: 'quest',
		name: 'Quest',
		note: 'A side-scrolling game with ten levels',
		keys: 'blocks',
		sideways: true,
		fonts: google([
			'Atkinson+Hyperlegible:wght@400;700',
			'Jersey+10',
		]),
	},
	{
		id: 'boot',
		name: 'Boot disk',
		note: 'A boot menu for people who fix computers',
		keys: 'entries',
		fonts: google(['VT323']),
	},
]

export const DEFAULT_THEME = 'spectrum'

export default themes
