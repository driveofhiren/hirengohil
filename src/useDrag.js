import { useEffect } from 'react'

// Lets a mouse move a window by its title bar, which is the top of the box that
// its own content leaves free. The window can't leave the desktop.
const useDrag = (ref, on) => {
	useEffect(() => {
		const el = ref.current
		if (!on) return undefined
		let x = 0
		let y = 0
		let from = null

		const down = (e) => {
			if (e.target !== el || e.pointerType === 'touch' || e.button) return
			const bar = parseFloat(getComputedStyle(el).paddingTop)
			const box = el.getBoundingClientRect()
			if (e.clientY - box.top > bar) return
			const desk = el.parentNode.getBoundingClientRect()
			from = {
				x: e.clientX - x,
				y: e.clientY - y,
				left: x - (box.left - desk.left),
				right: x + (desk.right - box.right),
				top: y - (box.top - desk.top),
				bottom: y + (desk.bottom - box.top) - 2 * bar,
			}
			e.preventDefault()
		}
		const move = (e) => {
			if (!from) return
			x = Math.max(from.left, Math.min(from.right, e.clientX - from.x))
			y = Math.max(from.top, Math.min(from.bottom, e.clientY - from.y))
			el.style.translate = `${x}px ${y}px`
		}
		const up = () => {
			from = null
		}

		el.addEventListener('pointerdown', down)
		window.addEventListener('pointermove', move)
		window.addEventListener('pointerup', up)
		return () => {
			el.style.translate = ''
			el.removeEventListener('pointerdown', down)
			window.removeEventListener('pointermove', move)
			window.removeEventListener('pointerup', up)
		}
	}, [ref, on])
}

export default useDrag
