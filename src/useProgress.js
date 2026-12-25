import { useEffect } from 'react'

// Tells the css how far the visitor is along the journey: --p on the section
// runs from 0 to 1 (--pc is the same out of 100), and every stop they have
// come to gets data-reached.
//
// In a sideways theme the section is much taller than the screen, and css
// moves the stops across a view that sticks while the page scrolls past it.
const useProgress = (section, theme) => {
	useEffect(() => {
		const el = section.current
		const stops = [...el.querySelectorAll('.stop')]
		const list = el.querySelector('.stops')
		let frame
		let rest

		const sideways = () =>
			theme.sideways &&
			!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

		const update = () => {
			frame = null
			const line = window.innerHeight * 0.6
			let p
			if (sideways()) {
				const box = el.getBoundingClientRect()
				p = -box.top / (box.height - window.innerHeight)
				stops.forEach((s) =>
					s.toggleAttribute(
						'data-reached',
						s.getBoundingClientRect().left < window.innerWidth * 0.45
					)
				)
			} else {
				const box = list.getBoundingClientRect()
				p = (line - box.top) / box.height
				stops.forEach((s) =>
					s.toggleAttribute('data-reached', s.getBoundingClientRect().top < line)
				)
			}
			p = Math.min(1, Math.max(0, p || 0))
			el.style.setProperty('--p', p.toFixed(4))
			el.style.setProperty('--pc', Math.round(p * 100))
		}

		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update)
			if (!theme.sideways) return
			el.setAttribute('data-moving', '')
			clearTimeout(rest)
			rest = setTimeout(() => el.removeAttribute('data-moving'), 140)
		}

		// A stop that is off to the side can't be scrolled to by the browser.
		const goTo = (stop) => {
			const i = stops.indexOf(stop)
			const box = el.getBoundingClientRect()
			window.scrollTo({
				top:
					window.scrollY +
					box.top +
					(box.height - window.innerHeight) * (i / (stops.length - 1)),
			})
		}
		const onHash = () => {
			const stop = stops.find((s) => `#${s.id}` === window.location.hash)
			if (stop && sideways()) goTo(stop)
		}
		const onFocus = (e) => {
			const stop = e.target.closest('.stop')
			if (!stop || !sideways() || !e.target.matches(':focus-visible')) return
			const box = stop.getBoundingClientRect()
			if (box.left < 0 || box.right > window.innerWidth) goTo(stop)
		}

		update()
		window.addEventListener('scroll', onScroll, { passive: true })
		window.addEventListener('resize', onScroll)
		window.addEventListener('hashchange', onHash)
		el.addEventListener('focusin', onFocus)
		return () => {
			cancelAnimationFrame(frame)
			clearTimeout(rest)
			window.removeEventListener('scroll', onScroll)
			window.removeEventListener('resize', onScroll)
			window.removeEventListener('hashchange', onHash)
			el.removeEventListener('focusin', onFocus)
		}
	}, [section, theme])
}

export default useProgress
