import React, { useEffect, useRef, useState } from 'react'
import { LuPalette } from 'react-icons/lu'
import ThemeThumb from './ThemeThumb'
import prepare from '../themes/prepare'
import themes, { GROUPS, loadStyles, surprise } from '../themes'
import useDismiss from '../useDismiss'

const ThemePicker = ({ theme, onChange }) => {
	const [open, setOpen] = useState(false)
	const root = useRef(null)
	const toggle = useRef(null)
	useDismiss(open, setOpen, root, toggle)

	useEffect(() => {
		if (!open) return
		// so that the first choice shows at once
		loadStyles().catch(() => {})
		const picked = root.current.querySelector('input:checked')
		const panel = root.current.querySelector('.theme-panel')
		picked.focus({ preventScroll: true })
		panel.scrollTop = picked.parentNode.offsetTop - panel.clientHeight / 2
	}, [open])

	const close = () => {
		setOpen(false)
		toggle.current.focus({ preventScroll: true })
	}

	// The menu has done its job once a theme is picked.
	const pick = (id) => {
		close()
		if (id !== theme.id) onChange(id)
	}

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
					<p className="theme-note">{theme.note}</p>
					{GROUPS.map((group, i) => (
						<div key={group} role="group" aria-label={group}>
							<p className="theme-group" aria-hidden="true">
								{group}
							</p>
							<div className="theme-options">
								{themes
									.filter((t) => t.group === group)
									.map((t) => (
										<label
											key={t.id}
											className="theme-option"
											onPointerEnter={() => prepare(t.id).catch(() => {})}
											// The arrow keys land on the input and only change the
											// theme, so that the list can be tried out one by one.
											onClick={(e) => {
												if (e.target.tagName === 'INPUT') return
												e.preventDefault()
												pick(t.id)
											}}
										>
											<input
												type="radio"
												name="theme"
												value={t.id}
												checked={t.id === theme.id}
												onChange={() => onChange(t.id)}
												onKeyDown={(e) => {
													if (e.key !== 'Enter') return
													e.preventDefault()
													close()
												}}
											/>
											<ThemeThumb id={t.id} />
											<span>{t.name}</span>
										</label>
									))}
								{/* one more in the list: any theme but this one */}
								{i === GROUPS.length - 1 && (
									<button
										type="button"
										className="theme-option"
										onClick={() => pick(surprise(theme.id))}
									>
										<ThemeThumb id="surprise" />
										<span>Surprise me</span>
									</button>
								)}
							</div>
						</div>
					))}
				</fieldset>
			)}
		</div>
	)
}

export default ThemePicker
