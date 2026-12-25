import React, { useRef, useState } from 'react'
import { FaEnvelope, FaFileLines, FaPowerOff, FaShuffle } from 'react-icons/fa6'
import { SOCIAL_ICONS } from './Footer'
import { SECTION_ICONS } from '../icons'
import useDismiss from '../useDismiss'
import { surprise } from '../themes'

// The Start button and its menu, for the Windows themes. It holds real links,
// and shutting down goes where old computers go: the boot disk.
const StartMenu = ({ resumeData, theme, links, onTheme }) => {
	const [open, setOpen] = useState(false)
	const root = useRef(null)
	const button = useRef(null)
	useDismiss(open, setOpen, root, button)
	const close = () => setOpen(false)

	const out = [
		{ label: 'Email me', url: `mailto:${resumeData.email}`, Icon: FaEnvelope },
		{ label: 'View resume', url: resumeData.cv, Icon: FaFileLines },
		...resumeData.socialLinks.map(({ label, url, icon }) => ({
			label,
			url,
			Icon: SOCIAL_ICONS[icon],
		})),
	]

	return (
		<div ref={root} className="start">
			<button
				ref={button}
				type="button"
				className="start-button"
				aria-label="Start menu"
				aria-expanded={open}
				aria-controls="start-menu"
				onClick={() => setOpen(!open)}
			>
				<span className="start-flag" aria-hidden="true">
					<i />
					<i />
					<i />
					<i />
				</span>
			</button>
			{open && (
				<div id="start-menu" className="start-menu">
					<a className="start-user" href="#home" onClick={close}>
						<span className="avatar" aria-hidden="true">
							HG
						</span>
						{resumeData.name}
					</a>
					<ul className="start-main">
						{links.map(([href, label]) => {
							const Icon = SECTION_ICONS[href.slice(1)]
							return (
								<li key={href}>
									<a href={href} onClick={close}>
										<Icon aria-hidden="true" />
										{label}
									</a>
								</li>
							)
						})}
					</ul>
					<ul className="start-side">
						{out.map(({ label, url, Icon }) => (
							<li key={url}>
								<a
									href={url}
									onClick={close}
									{...(url.startsWith('http') && {
										target: '_blank',
										rel: 'noopener noreferrer',
									})}
								>
									<Icon aria-hidden="true" />
									{label}
								</a>
							</li>
						))}
					</ul>
					<div className="start-foot">
						<button type="button" onClick={() => onTheme(surprise(theme.id))}>
							<FaShuffle aria-hidden="true" />
							Switch theme
						</button>
						<button type="button" onClick={() => onTheme('boot')}>
							<FaPowerOff aria-hidden="true" />
							Shut down
						</button>
					</div>
				</div>
			)}
		</div>
	)
}

export default StartMenu
