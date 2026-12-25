import React from 'react'
import Clock from './Clock'

// Drawings that a theme needs in the hero or the journey and css can't make.
// Every one is decoration: the words and controls live in the page itself.

// Rows of characters to an svg, one square per character.
const Pixels = ({ rows, colors, className }) => (
	<svg
		className={className}
		viewBox={`0 0 ${rows[0].length} ${rows.length}`}
		shapeRendering="crispEdges"
	>
		{Object.entries(colors).map(([char, fill]) => (
			<path
				key={char}
				fill={fill}
				d={rows
					.flatMap((row, y) =>
						[...row.matchAll(new RegExp(`${char}+`, 'g'))].map(
							(run) =>
								`M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`
						)
					)
					.join('')}
			/>
		))}
	</svg>
)

// Quest's hero, a computer on its feet with headphones on.
const BODY = [
	'...hhhhhhhh...',
	'..h........h..',
	'..cccccccccc..',
	'.hcsssssssschh',
	'hhcsssesssechh',
	'hhcsssesssechh',
	'hhcsssssssschh',
	'.hcssssmmmsch.',
	'..cssssssssc..',
	'..cccccccccc..',
	'...cgccccrc...',
	'...cccccccc...',
]
const STAND = ['....ll..ll....', '....ll..ll....', '....bbb.bbb...']
const STRIDE = ['....ll..ll....', '..bll....ll...', '..bb.....bbb..']

const SPRITE = {
	h: '#ff5d5d',
	c: '#fff3d6',
	s: '#1b1436',
	e: '#7cf2c8',
	m: '#7cf2c8',
	g: '#8b7fb5',
	r: '#ff5d5d',
	l: '#1b1436',
	b: '#1b1436',
}

const Walker = () => (
	<>
		<Pixels className="walk-a" rows={[...BODY, ...STAND]} colors={SPRITE} />
		<Pixels className="walk-b" rows={[...BODY, ...STRIDE]} colors={SPRITE} />
	</>
)

const HERO = {
	// The time on the phone's screen.
	iphone: () => <Clock />,
	quest: ({ hits }) => (
		<div className="walker">
			{/* the key starts the jump again on every hit */}
			<div key={hits} className={hits ? 'jump is-jumping' : 'jump'}>
				<Walker />
			</div>
		</div>
	),
	// The stations sit on these lines, placed in metro.css in the same units.
	metro: () => (
		<svg className="map-lines" viewBox="0 0 1440 720" fill="none">
			<g strokeWidth="16" strokeLinejoin="round">
				<path stroke="var(--study)" d="M290 664H720" />
				<path stroke="var(--volunteer)" d="M880 574H1000L1066 508H1160" />
				<path
					stroke="var(--freelance)"
					d="M600 508L778 330H1026L1246 110H1440"
				/>
				<path
					stroke="var(--work)"
					d="M95 598H640L798 440H980L1130 290H1170L1290 170H1350"
				/>
			</g>
			<g stroke="var(--ink)" strokeWidth="5">
				<path
					d="M720 664V524M880 574V440"
					strokeDasharray="2 11"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	),
}

// The painted truck, seen from above.
const Truck = () => (
	<svg className="truck" viewBox="0 0 60 132">
		<rect x="3" y="18" width="5" height="16" rx="2" fill="#111" />
		<rect x="52" y="18" width="5" height="16" rx="2" fill="#111" />
		<rect x="3" y="98" width="5" height="16" rx="2" fill="#111" />
		<rect x="52" y="98" width="5" height="16" rx="2" fill="#111" />
		<rect
			x="6"
			y="2"
			width="48"
			height="88"
			rx="4"
			fill="#c8102e"
			stroke="#ffc91f"
			strokeWidth="3"
		/>
		<rect
			x="12"
			y="8"
			width="36"
			height="76"
			rx="2"
			fill="#00754a"
			stroke="#fff"
			strokeWidth="1.5"
		/>
		<g fill="#ff5fa2" stroke="#fff" strokeWidth="1">
			<circle cx="30" cy="25" r="10" />
			<circle cx="30" cy="66" r="10" />
		</g>
		<g fill="#ffc91f">
			<circle cx="30" cy="25" r="4" />
			<circle cx="30" cy="66" r="4" />
			<path d="M30 38l5 8-5 8-5-8z" />
		</g>
		<rect
			x="8"
			y="93"
			width="44"
			height="34"
			rx="7"
			fill="#ff8a1f"
			stroke="#ffc91f"
			strokeWidth="3"
		/>
		<path d="M13 113h34l-3 9H16z" fill="#bfe6ff" />
		<rect x="17" y="98" width="26" height="9" rx="2" fill="#0057b8" />
		<circle cx="14" cy="128" r="3" fill="#fff7c2" />
		<circle cx="46" cy="128" r="3" fill="#fff7c2" />
	</svg>
)

const JOURNEY = {
	truck: Truck,
	quest: () => (
		<div className="walker">
			<Walker />
		</div>
	),
	metro: () => <span className="train" />,
	voyage: () => (
		<>
			<svg
				className="flight-path"
				viewBox="0 0 2 100"
				preserveAspectRatio="none"
			>
				<path d={wave()} fill="none" vectorEffect="non-scaling-stroke" />
			</svg>
			<svg className="plane" viewBox="0 0 48 48">
				<path d="M24 46c-1.8 0-3-3-3.2-7L20.5 30 4 21v-4l16.5 4L21 11l-5-4V4.500l8 2 8-2V7l-5 4 .5 10L44 17v4l-16.5 9-.3 9c-.2 4-1.4 7-3.2 7z" />
			</svg>
		</>
	),
}

// Two and a half turns of a sine, the same curve voyage.css flies the plane on.
function wave() {
	const points = []
	for (let y = 0; y <= 100; y += 1) {
		const x = 1 + 0.96 * Math.sin((y / 100) * 5 * Math.PI)
		points.push(`${x.toFixed(3)} ${y}`)
	}
	return `M${points.join('L')}`
}

const Scenery = ({ theme, part = 'hero', hits }) => {
	const Drawing = (part === 'hero' ? HERO : JOURNEY)[theme]
	return Drawing ? (
		<div className={`scenery scenery-${part}`} aria-hidden="true">
			<Drawing hits={hits} />
		</div>
	) : null
}

export default Scenery
