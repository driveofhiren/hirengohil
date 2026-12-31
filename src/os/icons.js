import React from 'react'
import { SOCIAL_ICONS } from '../components/Footer'
import { stopIcon } from '../icons'

// Drawn for this site. The theme sets the colours, so that they shine in XP and
// lie flat in Windows 10 (os.css).
const Fill = ({ id, a, b }) => (
	<linearGradient id={`os-${id}`} x2="0.4" y2="1">
		<stop style={{ stopColor: `var(--${a})` }} />
		<stop offset="1" style={{ stopColor: `var(--${b})` }} />
	</linearGradient>
)

// once on the desktop, for all the icons
export const Fills = () => (
	<svg className="os-fills" width="0" height="0" aria-hidden="true">
		<defs>
			<Fill id="yellow" a="y1" b="y2" />
			<Fill id="blue" a="b1" b="b2" />
			<Fill id="grey" a="g1" b="g2" />
			<Fill id="red" a="r1" b="r2" />
			<Fill id="green" a="n1" b="n2" />
			<Fill id="white" a="w1" b="w2" />
			<Fill id="dark" a="d1" b="d2" />
		</defs>
	</svg>
)

const paper = (
	<path
		d="M10 4h20l9 9v29a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
		fill="url(#os-white)"
		stroke="var(--edge-soft)"
	/>
)
const corner = (
	<path d="M30 4l9 9h-9z" fill="var(--w2)" stroke="var(--edge-soft)" />
)

const ART = {
	folder: (
		<>
			<path
				d="M4 11a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"
				fill="var(--y3)"
			/>
			<path
				d="M4 18a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"
				fill="url(#os-yellow)"
			/>
			<path d="M6 17.500h36" stroke="#fff" strokeOpacity="var(--shine)" />
		</>
	),
	computer: (
		<>
			<rect
				x="4"
				y="6"
				width="40"
				height="28"
				rx="3"
				fill="url(#os-grey)"
				stroke="var(--edge-soft)"
			/>
			<rect
				x="7.500"
				y="9.500"
				width="33"
				height="21"
				rx="1"
				fill="url(#os-blue)"
			/>
			<path
				d="M8 10h32L8 26z"
				fill="#fff"
				fillOpacity="calc(var(--shine) * 0.4)"
			/>
			<path d="M20 34h8l2 6H18z" fill="var(--g2)" />
			<rect
				x="13"
				y="39.500"
				width="22"
				height="3.500"
				rx="1.500"
				fill="url(#os-grey)"
				stroke="var(--edge-soft)"
			/>
		</>
	),
	page: (
		<>
			{paper}
			{corner}
			<path
				d="M14 26h19M14 31h19M14 36h12"
				stroke="var(--b2)"
				strokeWidth="1.800"
			/>
		</>
	),
	text: (
		<>
			{paper}
			{corner}
			<path
				d="M14 18h19M14 23h19M14 28h19M14 33h19M14 38h10"
				stroke="#7b8798"
				strokeWidth="1.600"
			/>
		</>
	),
	pdf: (
		<>
			{paper}
			{corner}
			<rect x="4" y="22" width="30" height="13" rx="2" fill="url(#os-red)" />
			<text
				x="19"
				y="32"
				textAnchor="middle"
				fill="#fff"
				fontSize="9.500"
				fontWeight="700"
				fontFamily="Arial, sans-serif"
			>
				PDF
			</text>
		</>
	),
	certificate: (
		<>
			<rect
				x="5"
				y="8"
				width="38"
				height="27"
				rx="2"
				fill="url(#os-white)"
				stroke="var(--edge-soft)"
			/>
			<path
				d="M11 15h17M11 20h12M11 25h9"
				stroke="#7b8798"
				strokeWidth="1.800"
			/>
			<path d="M29 31l-2 12 6-4 6 4-2-12z" fill="var(--r2)" />
			<circle cx="33" cy="27" r="7" fill="url(#os-yellow)" stroke="var(--y3)" />
		</>
	),
	image: (
		<>
			<rect
				x="4"
				y="8"
				width="40"
				height="32"
				rx="2"
				fill="url(#os-white)"
				stroke="var(--edge-soft)"
			/>
			<rect x="7" y="11" width="34" height="26" fill="url(#os-blue)" />
			<circle cx="32" cy="18" r="3.500" fill="var(--y1)" />
			<path d="M7 37V31l9-9 9 9 5-5 11 9v2z" fill="url(#os-green)" />
		</>
	),
	video: (
		<>
			<rect x="4" y="9" width="40" height="30" rx="3" fill="url(#os-dark)" />
			<path
				d="M8 12h4v4H8zM8 22h4v4H8zM8 32h4v4H8zM36 12h4v4h-4zM36 22h4v4h-4zM36 32h4v4h-4z"
				fill="#fff"
			/>
			<path d="M20 17l11 7-11 7z" fill="#fff" />
		</>
	),
	music: (
		<>
			<circle cx="24" cy="24" r="20" fill="url(#os-blue)" stroke="var(--b2)" />
			<circle cx="24" cy="24" r="14.500" fill="url(#os-yellow)" />
			<path d="M20 16.500l12 7.500-12 7.500z" fill="#fff" stroke="var(--y3)" />
			<path
				d="M8 18a17 17 0 0 1 32 0q-16-7-32 0z"
				fill="#fff"
				fillOpacity="calc(var(--shine) * 0.5)"
			/>
		</>
	),
	mail: (
		<>
			<rect
				x="4"
				y="10"
				width="40"
				height="28"
				rx="2.500"
				fill="url(#os-white)"
				stroke="var(--edge-soft)"
			/>
			<path
				d="M5 37l15-14M43 37L28 23"
				stroke="#9aa6b8"
				strokeWidth="1.500"
				fill="none"
			/>
			<path
				d="M4.500 12L24 28l19.500-16"
				fill="url(#os-blue)"
				stroke="var(--b2)"
			/>
		</>
	),
	gear: (
		<>
			<path
				d="M20.500 4h7l1.200 5.200 3.600 1.500 4.500-2.900 5 5-2.900 4.500 1.500 3.600L45.600 22v5l-5.200 1.800-1.500 3.600 2.900 4.500-5 5-4.500-2.900-3.600 1.500L27.500 45h-7l-1.200-4.500-3.600-1.500-4.500 2.900-5-5 2.900-4.500-1.500-3.600L2.400 27v-5l5.200-1.100 1.500-3.600-2.900-4.500 5-5 4.500 2.900 3.600-1.500z"
				fill="url(#os-grey)"
				stroke="var(--edge-soft)"
			/>
			<circle
				cx="24"
				cy="24.500"
				r="9"
				fill="url(#os-blue)"
				stroke="var(--b2)"
			/>
		</>
	),
	user: (
		<>
			<rect x="4" y="4" width="40" height="40" rx="6" fill="url(#os-green)" />
			<circle cx="24" cy="19" r="8" fill="#fff" />
			<path d="M9 44c0-10 6-14.500 15-14.500S39 34 39 44z" fill="#fff" />
		</>
	),
	mine: (
		<>
			<rect
				x="4"
				y="4"
				width="40"
				height="40"
				rx="3"
				fill="url(#os-grey)"
				stroke="var(--edge-soft)"
			/>
			<path
				d="M24 9v30M9 24h30M13.500 13.500l21 21M34.500 13.500l-21 21"
				stroke="#22262e"
				strokeWidth="2.600"
			/>
			<circle cx="24" cy="24" r="10" fill="#22262e" />
			<circle cx="20.500" cy="20.500" r="2.600" fill="#fff" />
		</>
	),
	prompt: (
		<>
			<rect
				x="3"
				y="7"
				width="42"
				height="34"
				rx="2"
				fill="url(#os-grey)"
				stroke="var(--edge-soft)"
			/>
			<rect x="5.500" y="13" width="37" height="25.500" fill="#0c0c0c" />
			<path
				d="M10 19l6 5-6 5M19 31h9"
				fill="none"
				stroke="#fff"
				strokeWidth="2.400"
			/>
		</>
	),
	bin: (
		<>
			<path
				d="M9 14h30l-3.500 28a2.500 2.500 0 0 1-2.500 2H15a2.500 2.500 0 0 1-2.500-2z"
				fill="url(#os-white)"
				stroke="var(--edge-soft)"
			/>
			<ellipse
				cx="24"
				cy="13"
				rx="16"
				ry="4.500"
				fill="var(--g1)"
				stroke="var(--edge-soft)"
			/>
			<path
				d="M17 23l1.500 15M24 23v15M31 23l-1.500 15"
				stroke="var(--b2)"
				strokeWidth="2"
			/>
		</>
	),
	app: (
		<>
			<rect
				x="4"
				y="6"
				width="40"
				height="36"
				rx="3"
				fill="url(#os-white)"
				stroke="var(--edge-soft)"
			/>
			<path d="M4 9a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v5H4z" fill="url(#os-blue)" />
		</>
	),
}

const Icon = ({ item }) => {
	const Social = SOCIAL_ICONS[item.social]
	if (Social)
		return <Social className="os-icon os-icon-line" aria-hidden="true" />
	const Emblem = item.stop && stopIcon(item.stop)
	return (
		<span className="os-icon">
			<svg viewBox="0 0 48 48" aria-hidden="true">
				{ART[item.icon]}
				{item.letter && (
					<text
						x="24"
						y="35"
						textAnchor="middle"
						fill="var(--b2)"
						fontSize="19"
						fontWeight="700"
						fontFamily="Arial, sans-serif"
					>
						{item.letter}
					</text>
				)}
			</svg>
			{Emblem && <Emblem className="os-emblem" aria-hidden="true" />}
		</span>
	)
}

export default Icon
