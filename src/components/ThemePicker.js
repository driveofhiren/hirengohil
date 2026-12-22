import React, { useEffect, useRef, useState } from 'react'
import { LuPalette } from 'react-icons/lu'
import ThemeThumb from './ThemeThumb'
import themes from '../themes'

const ThemePicker = ({ theme, onChange }) => {
	const [open, setOpen] = useState(false)
	const root = useRef(null)
	const toggle = useRef(null)

	useEffect(() => {
		if (!open) return undefined
		root.current.querySelector('input:checked').focus({ preventScroll: true })
		const onKey = (e) => {
			if (e.key !== 'Escape') return
			setOpen(false)
			toggle.current.focus({ preventScroll: true })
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
	}, [open])

	return (
		<div ref={root} className="themes">
			<button
				ref={toggle}
				type="button"
				className="theme-toggle"
				aria-label="Change theme"
				title="Change theme"
				aria-expanded={open}
				aria-controls="theme-panel"
				onClick={() => setOpen(!open)}
			>
				<LuPalette aria-hidden="true" />
			</button>

			{open && (
				<fieldset id="theme-panel" className="theme-panel">
					<legend className="theme-legend">Theme</legend>
					<div className="theme-options">
						{themes.map((t) => (
							<label key={t.id} className="theme-option">
								<input
									type="radio"
									name="theme"
									value={t.id}
									checked={t.id === theme.id}
									onChange={() => onChange(t.id)}
								/>
								<ThemeThumb id={t.id} />
								<span>{t.name}</span>
							</label>
						))}
					</div>
					<p className="theme-note">{theme.note}</p>
				</fieldset>
			)}
		</div>
	)
}

export default ThemePicker
