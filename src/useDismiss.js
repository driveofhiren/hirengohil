import { useEffect } from 'react'

// Closes a menu on Escape or a press outside it.
const useDismiss = (open, setOpen, root, button) => {
	useEffect(() => {
		if (!open) return undefined
		const onKey = (e) => {
			if (e.key !== 'Escape') return
			setOpen(false)
			button.current.focus({ preventScroll: true })
		}
		const onPress = (e) => {
			if (!root.current.contains(e.target)) setOpen(false)
		}
		document.addEventListener('keydown', onKey)
		document.addEventListener('pointerdown', onPress)
		return () => {
			document.removeEventListener('keydown', onKey)
			document.removeEventListener('pointerdown', onPress)
		}
	}, [open, setOpen, root, button])
}

export default useDismiss
