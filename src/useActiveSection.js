import { useEffect, useState } from 'react'

// The id of the section crossing the middle of the screen, or null.
const useActiveSection = (ids) => {
	const [active, setActive] = useState(null)

	useEffect(() => {
		if (!window.IntersectionObserver) return undefined
		const seen = new Set()
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((e) =>
					e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)
				)
				setActive(ids.find((id) => seen.has(id)) || null)
			},
			{ rootMargin: '-45% 0px -55% 0px' }
		)
		ids.forEach((id) => {
			const el = document.getElementById(id)
			if (el) observer.observe(el)
		})
		return () => observer.disconnect()
	}, [ids])

	return active
}

export default useActiveSection
