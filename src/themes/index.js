// Every theme the visitor can pick. Each one has its own layout and colours in
// a css file next to this one, and a small drawing in ThemeThumb.js. Spectrum is
// the default and lives in src/index.css.
// "keys" is what the playable bars look like in that theme, for the hint.
// "fonts" is loaded the first time a theme is used.
import './hr.css'
import './glass.css'
import './night.css'
import './pop.css'
import './swiss.css'
import './botanic.css'
import './studio.css'

const google = (families) =>
	`https://fonts.googleapis.com/css2?${families
		.map((f) => `family=${f}`)
		.join('&')}&display=swap`

const themes = [
	{
		id: 'hr',
		name: 'HR mode',
		note: 'Resume layout for recruiters',
		keys: 'bars',
		fonts: google(['Source+Sans+3:wght@400;600;700']),
	},
	{
		id: 'spectrum',
		name: 'Spectrum',
		note: 'The original, with playable bars',
		keys: 'bars',
	},
	{
		id: 'glass',
		name: 'Glass',
		note: 'Frosted widgets and a floating dock',
		keys: 'bars',
		fonts: google(['Figtree:wght@400;500;600;700;800']),
	},
	{
		id: 'night',
		name: 'Night',
		note: 'A city at sunset, told like a film',
		keys: 'buildings',
		fonts: google([
			'Red+Hat+Display:wght@700;900',
			'Red+Hat+Text:wght@400;500;600',
		]),
	},
	{
		id: 'pop',
		name: 'Pop',
		note: 'Stickers, stacked cards and bouncing dots',
		keys: 'dots',
		fonts: google(['Bricolage+Grotesque:opsz,wght@12..96,400..800']),
	},
	{
		id: 'swiss',
		name: 'Swiss',
		note: 'Giant type on a poster grid',
		keys: 'strips',
		fonts: google(['Inter+Tight:wght@400;500;600;800']),
	},
	{
		id: 'botanic',
		name: 'Botanic',
		note: 'A garden of playable flowers',
		keys: 'flowers',
		fonts: google(['Young+Serif', 'Karla:wght@400;500;600;700']),
	},
	{
		id: 'studio',
		name: 'Studio',
		note: 'A drum machine with cassettes',
		keys: 'pads',
		fonts: google(['Archivo:wght@400;500;600;700', 'DM+Mono:wght@400;500']),
	},
]

export const DEFAULT_THEME = 'spectrum'

export default themes
