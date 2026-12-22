// Every look the visitor can pick. The styles for each id live in themes.css.
// "ground" and "bars" draw the small preview in the picker.
// "fonts" is loaded the first time a theme is used.
const google = (families) =>
	`https://fonts.googleapis.com/css2?${families
		.map((f) => `family=${f}`)
		.join('&')}&display=swap`

const themes = [
	{
		id: 'hr',
		name: 'HR mode',
		note: 'Clean and simple, for recruiters',
		ground: '#ffffff',
		bars: ['#c9d5e0', '#a5b9cc', '#7393b3', '#45709a', '#1f4e79'],
		fonts: google(['Source+Sans+3:wght@400;600;700']),
	},
	{
		id: 'spectrum',
		name: 'Spectrum',
		note: 'Teal to plum, the original',
		ground: '#eaf4f4',
		bars: ['#006466', '#144552', '#212f45', '#312244', '#4d194d'],
	},
	{
		id: 'glass',
		name: 'Glass',
		note: 'Frosted panels, bright colour',
		ground: 'linear-gradient(135deg, #7fb2ff, #ff9cc4 55%, #ffc78a)',
		bars: ['#ffffff80', '#ffffff99', '#ffffffa6', '#ffffffb3', '#ffffffcc'],
		fonts: google(['Figtree:wght@400;500;600;700;800']),
	},
	{
		id: 'night',
		name: 'Night',
		note: 'Dark, with a sunset glow',
		ground: '#10131a',
		bars: ['#ffc46b', '#ff955a', '#fb6f6c', '#dd5f98', '#a676d8'],
		fonts: google([
			'Red+Hat+Display:wght@700;900',
			'Red+Hat+Text:wght@400;500;600',
		]),
	},
	{
		id: 'pop',
		name: 'Pop',
		note: 'Bright blocks, thick outlines',
		ground: '#ffd60a',
		bars: ['#ff6a4d', '#ffffff', '#5aa9ff', '#ff8fd0', '#1cc781'],
		fonts: google(['Bricolage+Grotesque:opsz,wght@12..96,400..800']),
	},
	{
		id: 'swiss',
		name: 'Swiss',
		note: 'Poster red on a strict grid',
		ground: '#e4002b',
		bars: ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'],
		fonts: google(['Inter+Tight:wght@400;500;600;800']),
	},
	{
		id: 'botanic',
		name: 'Botanic',
		note: 'Deep green, blush, serif type',
		ground: '#113a2d',
		bars: ['#f9d5cf', '#f0a294', '#e8c468', '#9cc27f', '#6fae78'],
		fonts: google(['Young+Serif', 'Karla:wght@400;500;600;700']),
	},
	{
		id: 'studio',
		name: 'Studio',
		note: 'Like a hardware synth',
		ground: '#d5d8d8',
		bars: ['#ff5c1a', '#2a2d2f', '#f6f7f6', '#f6f7f6', '#2a2d2f'],
		fonts: google(['Archivo:wght@400;500;600;700', 'DM+Mono:wght@400;500']),
	},
]

export const DEFAULT_THEME = 'spectrum'

export default themes
