import themes, { loadStyles } from '.'
import iphone from './art/iphone.webp'
import mac from './art/mac.webp'
import win10 from './art/win10.webp'
import win11 from './art/win11.webp'
import win7 from './art/win7.webp'
import xp from './art/xp.webp'

// the pictures behind whole pages
const WALLS = { iphone, mac, win10, win11, win7, xp }

const LONGEST = 700 // ms that a theme waits for its fonts and its picture

const families = (url) =>
	[...url.matchAll(/family=([^:&]+)/g)].map((m) => m[1].replace(/\+/g, ' '))

const loadFonts = async ({ id, fonts }) => {
	if (!fonts) return
	if (!document.getElementById(`fonts-${id}`)) {
		const link = document.createElement('link')
		link.id = `fonts-${id}`
		link.rel = 'stylesheet'
		link.href = fonts
		link.ready = new Promise((done) => {
			link.onload = done
			link.onerror = done
		})
		document.head.appendChild(link)
	}
	if (!document.fonts?.load) return
	await document.getElementById(`fonts-${id}`).ready
	await Promise.all(
		families(fonts).flatMap((name) =>
			[400, 700].map((weight) => document.fonts.load(`${weight} 1em "${name}"`))
		)
	)
}

const loadWall = async (id) => {
	if (!WALLS[id]) return
	const image = new Image()
	image.src = WALLS[id]
	await image.decode?.()
}

// Gets all that a theme needs, so that nothing jumps in after it shows. Fails only
// without the css: a font or a picture that is late can come later.
const prepare = async (id) => {
	const rest = Promise.all([
		loadFonts(themes.find((t) => t.id === id)),
		loadWall(id),
	]).catch(() => {})
	await loadStyles(id)
	await Promise.race([rest, new Promise((done) => setTimeout(done, LONGEST))])
}

export default prepare
