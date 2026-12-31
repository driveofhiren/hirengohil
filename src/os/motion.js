// How windows come, go and grow in each version of Windows. Everything here answers a
// press, and none of it plays for a visitor who wants less motion.
export const calm = () =>
	!window.matchMedia ||
	window.matchMedia('(prefers-reduced-motion: reduce)').matches

const play = (el, frames, options) => {
	if (!el?.animate || calm()) return Promise.resolve(null)
	const a = el.animate(frames, { fill: 'both', ...options })
	return a.finished.then(
		() => a,
		() => null
	)
}

const box = (r) => ({
	left: `${r.left}px`,
	top: `${r.top}px`,
	width: `${r.width}px`,
})

// XP: only an empty title bar flies between the two places.
const ghost = async (el, from, to) => {
	if (!from || !to || !el.animate || calm()) return null
	const bar = document.createElement('div')
	bar.className = 'os-ghost'
	el.closest('.os').appendChild(bar)
	await play(bar, [box(from), box(to)], { duration: 230, easing: 'linear' })
	bar.remove()
	return null
}

// from one place to another, as a transform around the middle
const towards = (from, to, floor = 0) => {
	const x = to.left + to.width / 2 - from.left - from.width / 2
	const y = to.top + to.height / 2 - from.top - from.height / 2
	const w = Math.max(floor, to.width / from.width)
	const h = Math.max(floor, to.height / from.height)
	return `translate(${x}px, ${y}px) scale(${w}, ${h})`
}

const SETTLE = 'cubic-bezier(0.1, 0.9, 0.2, 1)'
const AWAY = 'cubic-bezier(0.7, 0, 0.84, 0)'

const HIDDEN = {
	win7: {
		opacity: 0,
		transform: 'perspective(1200px) rotateX(9deg) scale(0.9)',
	},
	win8: {
		opacity: 0,
		transform:
			'perspective(1600px) translateX(-22%) rotateY(-70deg) scale(0.6)',
	},
	win10: { opacity: 0, transform: 'scale(0.9)' },
	win11: { opacity: 0, transform: 'translateY(12px) scale(0.94)' },
}
const SHOWN = { opacity: 1, transform: 'none' }

const TIME = { win7: 260, win8: 520, win10: 220, win11: 300 }

const hold = async (el, wait) => {
	el.style.visibility = 'hidden'
	await wait
	el.style.visibility = ''
	return null
}

// "from" is the icon or the taskbar button that was pressed.
export const enter = async (id, el, from) => {
	if (id === 'xp') return hold(el, ghost(el, from, el.getBoundingClientRect()))
	const a = await play(el, [HIDDEN[id], SHOWN], {
		duration: TIME[id],
		easing: SETTLE,
	})
	a?.cancel()
	return null
}

export const restore = async (id, el, task) => {
	if (id === 'xp') return enter(id, el, task)
	if (!task || id === 'win8') return enter(id, el)
	const a = await play(
		el,
		[
			{ opacity: 0, transform: towards(el.getBoundingClientRect(), task, 0.2) },
			SHOWN,
		],
		{ duration: 320, easing: SETTLE }
	)
	a?.cancel()
	return null
}

// These two give back the animation, which holds the window out of sight until the
// caller has taken it away.
export const close = (id, el) => {
	if (id === 'xp') return Promise.resolve(null)
	const out =
		id === 'win8'
			? { opacity: 0, transform: 'translateY(70%) scale(0.4)' }
			: HIDDEN[id]
	return play(el, [SHOWN, out], {
		duration: id === 'win8' ? 360 : 170,
		easing: id === 'win8' ? AWAY : 'ease-in',
	})
}

export const minimise = async (id, el, task) => {
	const now = el.getBoundingClientRect()
	if (id === 'xp') {
		el.style.visibility = 'hidden'
		await ghost(el, now, task)
		return { cancel: () => (el.style.visibility = '') }
	}
	if (id === 'win8' || !task) return close(id, el)
	return play(
		el,
		[SHOWN, { opacity: 0, transform: towards(now, task, 0.15) }],
		{
			duration: id === 'win7' ? 300 : 240,
			easing: 'cubic-bezier(0.5, 0, 0.8, 0.4)',
		}
	)
}

// to full size and back, or into a corner
export const resize = async (id, el, before) => {
	const now = el.getBoundingClientRect()
	if (id === 'xp') return hold(el, ghost(el, before, now))
	const a = await play(
		el,
		[{ transform: towards(now, before) }, { transform: 'none' }],
		{ duration: 240, easing: SETTLE }
	)
	a?.cancel()
	return null
}
