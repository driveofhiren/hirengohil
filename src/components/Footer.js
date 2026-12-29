import React, { useState } from 'react'
import {
	FaCheck,
	FaFileLines,
	FaGithub,
	FaInstagram,
	FaLinkedin,
	FaRegCopy,
	FaYoutube,
} from 'react-icons/fa6'

export const SOCIAL_ICONS = {
	github: FaGithub,
	instagram: FaInstagram,
	linkedin: FaLinkedin,
	youtube: FaYoutube,
}

// Many computers have no mail app that a mailto link could open.
const CopyEmail = ({ email }) => {
	const [state, setState] = useState('Copy email')
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(email)
			setState('Email copied')
		} catch (e) {
			setState('Could not copy it')
		}
		setTimeout(() => setState('Copy email'), 2500)
	}
	const Icon = state === 'Email copied' ? FaCheck : FaRegCopy
	return (
		<button type="button" onClick={copy} aria-live="polite">
			<Icon aria-hidden="true" />
			{state}
		</button>
	)
}

const Footer = ({ resumeData }) => (
	<footer id="contact" className="contact">
		<div className="section">
			<h2>Contact</h2>
			<a className="contact-email" href={`mailto:${resumeData.email}`}>
				{resumeData.email}
			</a>
			<div className="contact-more">
				<CopyEmail email={resumeData.email} />
				<a href={resumeData.cv} target="_blank" rel="noopener noreferrer">
					<FaFileLines aria-hidden="true" />
					View resume
				</a>
			</div>
			<ul className="social">
				{resumeData.socialLinks.map(({ icon, label, url }) => {
					const Icon = SOCIAL_ICONS[icon]
					return (
						<li key={url}>
							<a href={url} target="_blank" rel="noopener noreferrer">
								<Icon aria-hidden="true" />
								{label}
							</a>
						</li>
					)
				})}
			</ul>
			<p className="copyright">
				&copy; {new Date().getFullYear()} {resumeData.name}
			</p>
		</div>
	</footer>
)

export default Footer
