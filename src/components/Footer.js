import React from 'react'
import { FaGithub, FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa6'

export const SOCIAL_ICONS = {
	github: FaGithub,
	instagram: FaInstagram,
	linkedin: FaLinkedin,
	youtube: FaYoutube,
}

const Footer = ({ resumeData }) => (
	<footer id="contact" className="contact">
		<div className="section">
			<h2>Contact</h2>
			<a className="contact-email" href={`mailto:${resumeData.email}`}>
				{resumeData.email}
			</a>
			<a
				className="contact-phone"
				href={`tel:${resumeData.phone.replace(/[^+\d]/g, '')}`}
			>
				{resumeData.phone}
			</a>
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
