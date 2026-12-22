import React, { useEffect, useRef, useState } from 'react'
import themes from '../themes'

const ThemePicker = ({ theme, onChange }) => {
	const [open, setOpen] = useState(false)
	const toggle = useRef(null)
	const panel = useRef(null)

	useEffect(() => {
		if (!open) return undefined
		const checked = panel.current.querySelector('input:checked')
		if (checked) checked.focus({ preventScroll: true })
		const onKey = (e) => {
			if (e.key === 'Escape') close()
		}
		document.addEventListener('keydown', onKey)
		return () => document.removeEventListener('keydown', onKey)
	}, [open])

	const close = () => {
		setOpen(false)
		if (toggle.current) toggle.current.focus({ preventScroll: true })
	}

	return (
		<>
			<button
				ref={toggle}
				type="button"
				className="theme-toggle"
				aria-expanded={open}
				aria-controls="theme-panel"
				onClick={() => (open ? close() : setOpen(true))}
			>
				Themes
			</button>

			{open && (
				<div
					ref={panel}
					id="theme-panel"
					className="theme-panel"
					role="dialog"
					aria-label="Choose a theme"
				>
					<div className="theme-panel-top">
						<p id="theme-title">Choose a theme</p>
						<button type="button" onClick={close}>
							Close
						</button>
					</div>
					<div role="radiogroup" aria-labelledby="theme-title">
						{themes.map((t) => (
							<label key={t.id} className="theme-option">
								<input
									type="radio"
									name="theme"
									value={t.id}
									checked={t.id === theme}
									onChange={() => onChange(t.id)}
								/>
								<span
									className="theme-swatch"
									style={{ background: t.ground }}
									aria-hidden="true"
								>
									{t.bars.map((color, i) => (
										<i
											key={i}
											style={{
												background: color,
												height: `${28 + i * 15}%`,
											}}
										/>
									))}
								</span>
								<span className="theme-label">
									<b>{t.name}</b>
									<span>{t.note}</span>
								</span>
							</label>
						))}
					</div>
				</div>
			)}
		</>
	)
}

export default ThemePicker
