import React from 'react'

// The skins of the media player. Each is drawn on a sheet 400 wide and "h" high,
// and "place" says where the real buttons, screen and words lie on the drawing
// (x, y, width, height). skins.css has the colours and what moves to the beat.

// a line of buttons of one size
const row = (x, y, w, h, gap, names) =>
	Object.fromEntries(
		names.map((name, i) => [name, [x + i * (w + gap), y, w, h]])
	)

const ALL = ['play', 'stop', 'prev', 'next', 'shuffle', 'repeat']

const EYE = 'M4 20C40-6 120 20 134 78C138 98 108 104 78 96C36 84 4 56 4 20Z'
const OTHER_EYE =
	'M292 20C256-6 176 20 162 78C158 98 188 104 218 96C260 84 292 56 292 20Z'

// the colours of all the drawings, on the page once for the skin and the chooser
export const SkinPaints = () => (
	<svg className="wmp-paints" aria-hidden="true">
		<defs>
			<linearGradient id="sk-metal" x2="1" y2="0.35">
				<stop stopColor="#e4e6ee" />
				<stop offset="0.35" stopColor="#9ea2b4" />
				<stop offset="0.6" stopColor="#c9ccd9" />
				<stop offset="1" stopColor="#7f8397" />
			</linearGradient>
			<radialGradient id="sk-alien" cx="0.42" cy="0.22" r="0.9">
				<stop stopColor="#f3ffa6" />
				<stop offset="0.4" stopColor="#ace53a" />
				<stop offset="0.8" stopColor="#559f1a" />
				<stop offset="1" stopColor="#2f6d0c" />
			</radialGradient>
			<radialGradient id="sk-ball" cx="0.35" cy="0.3" r="0.8">
				<stop stopColor="#fff" />
				<stop offset="0.35" stopColor="#ffb0e6" />
				<stop offset="1" stopColor="#d01b8f" />
			</radialGradient>
			{/* the visuals show through the eyes */}
			<clipPath id="sk-eyes" clipPathUnits="objectBoundingBox">
				<path transform="scale(0.0033784 0.0096154)" d={EYE + OTHER_EYE} />
			</clipPath>
			<linearGradient id="sk-red" x2="0" y2="1">
				<stop stopColor="#ff6a4d" />
				<stop offset="0.12" stopColor="#e8341c" />
				<stop offset="1" stopColor="#a3150a" />
			</linearGradient>
			<linearGradient id="sk-chrome" x2="0.4" y2="1">
				<stop stopColor="#fff" />
				<stop offset="0.45" stopColor="#9a9eac" />
				<stop offset="0.55" stopColor="#5c6070" />
				<stop offset="1" stopColor="#d6d9e3" />
			</linearGradient>
			<radialGradient id="sk-cone">
				<stop offset="0.3" stopColor="#18181d" />
				<stop offset="1" stopColor="#4c4d57" />
			</radialGradient>
			<linearGradient id="sk-shell" x2="0.3" y2="1">
				<stop stopColor="#5d5b6b" />
				<stop offset="0.2" stopColor="#35343f" />
				<stop offset="1" stopColor="#1d1c24" />
			</linearGradient>
			<clipPath id="sk-window">
				<rect x="96" y="96" width="208" height="64" rx="32" />
			</clipPath>
			<linearGradient id="sk-wood" x2="1" y2="0.2">
				<stop stopColor="#8a4e26" />
				<stop offset="0.5" stopColor="#a86434" />
				<stop offset="1" stopColor="#7b4320" />
			</linearGradient>
			<linearGradient id="sk-shine" x2="1" y2="1">
				<stop offset="0.2" stopColor="#fff" stopOpacity="0" />
				<stop offset="0.42" stopColor="#fff" stopOpacity="0.28" />
				<stop offset="0.5" stopColor="#fff" stopOpacity="0" />
				<stop offset="0.62" stopColor="#fff" stopOpacity="0.2" />
				<stop offset="0.8" stopColor="#fff" stopOpacity="0" />
			</linearGradient>
			<linearGradient id="sk-sun" x2="1" y2="1">
				<stop stopColor="#ffe45c" />
				<stop offset="0.5" stopColor="#ffc814" />
				<stop offset="1" stopColor="#e89a00" />
			</linearGradient>
		</defs>
	</svg>
)

const Hifi = () => (
	<>
		<rect width="400" height="236" rx="6" fill="url(#sk-metal)" />
		<path d="M1 235V1h398" fill="none" stroke="#fff" strokeWidth="2" />
		<path d="M399 1v234H1" fill="none" stroke="#55586a" strokeWidth="2" />
		<path
			d="M16 16h120M16 21h120M16 26h120M264 16h120M264 21h120M264 26h120"
			stroke="#5b5f73"
			strokeWidth="1.5"
		/>
		<text
			x="200"
			y="26"
			textAnchor="middle"
			fontFamily="Verdana, sans-serif"
			fontWeight="700"
			fontSize="13"
			letterSpacing="3"
			fill="#2b2d3a"
		>
			HI-FI
		</text>
		<rect x="14" y="38" width="372" height="106" fill="#000" stroke="#55586a" />
		<rect x="154" y="50" width="220" height="42" fill="#06180b" />
		<g className="wmp-lamp" fill="#ff3b30">
			<circle cx="150" cy="21" r="5" />
			<circle cx="250" cy="21" r="5" />
		</g>
	</>
)

const Alien = () => (
	<>
		<path
			d="M150 80C146 48 134 36 112 28M250 80C254 48 266 36 288 28"
			fill="none"
			stroke="#559f1a"
			strokeWidth="8"
			strokeLinecap="round"
		/>
		<g className="wmp-glow" fill="url(#sk-ball)">
			<circle cx="110" cy="24" r="14" />
			<circle cx="290" cy="24" r="14" />
		</g>
		<path
			d="M200 50C90 50 26 122 26 212C26 310 76 336 94 388C110 440 160 468 200 468C240 468 290 440 306 388C324 336 374 310 374 212C374 122 310 50 200 50Z"
			fill="url(#sk-alien)"
			stroke="#1f4a08"
			strokeWidth="2.5"
		/>
		<ellipse
			cx="126"
			cy="112"
			rx="62"
			ry="24"
			fill="#fff"
			opacity="0.45"
			transform="rotate(-33 126 112)"
		/>
		<rect
			x="118"
			y="88"
			width="164"
			height="64"
			rx="14"
			fill="#0d2606"
			stroke="#1f4a08"
			strokeWidth="3"
		/>
		<g transform="translate(52 170)" stroke="#1f4a08" strokeWidth="7">
			<path d={EYE} />
			<path d={OTHER_EYE} />
		</g>
		<path
			d="M188 284q4 6 0 9M212 284q-4 6 0 9"
			fill="none"
			stroke="#1f4a08"
			strokeWidth="4"
			strokeLinecap="round"
		/>
		<path
			d="M92 336C140 322 260 322 308 336C300 392 252 408 200 408C148 408 100 392 92 336Z"
			fill="#0d2606"
			stroke="#1f4a08"
			strokeWidth="3"
		/>
	</>
)

const Speaker = ({ x }) => (
	<g transform={`translate(${x} 266)`}>
		<circle r="60" fill="url(#sk-chrome)" />
		<circle r="52" fill="#131318" />
		<g className="wmp-cone">
			<circle r="48" fill="url(#sk-cone)" />
			<circle r="36" fill="none" stroke="#000" strokeOpacity="0.5" />
			<circle r="26" fill="none" stroke="#000" strokeOpacity="0.5" />
			<circle r="17" fill="url(#sk-chrome)" />
		</g>
	</g>
)

const Boombox = () => (
	<>
		<path
			d="M72 60V22q0-14 14-14h228q14 0 14 14v38"
			fill="none"
			stroke="url(#sk-chrome)"
			strokeWidth="13"
		/>
		<path d="M40 332h50v12H40zM310 332h50v12h-50z" fill="#1c1c22" />
		<rect x="4" y="46" width="392" height="290" rx="20" fill="url(#sk-red)" />
		<rect
			x="5.5"
			y="47.5"
			width="389"
			height="287"
			rx="18.5"
			fill="none"
			stroke="#fff"
			strokeOpacity="0.4"
		/>
		<rect x="18" y="60" width="364" height="92" rx="8" fill="#18181d" />
		<rect x="28" y="68" width="232" height="44" rx="3" fill="#2b1500" />
		<rect x="268" y="68" width="104" height="44" rx="3" fill="#2b1500" />
		<path
			d={[...Array(23)]
				.map((_, i) => `M${32 + i * 15.27} 117v${i % 4 ? 5 : 9}`)
				.join('')}
			stroke="#f4c46a"
			strokeWidth="1.5"
		/>
		<Speaker x={76} />
		<Speaker x={324} />
		<rect
			x="144"
			y="218"
			width="112"
			height="78"
			rx="6"
			fill="#000"
			stroke="url(#sk-chrome)"
			strokeWidth="4"
		/>
		<text
			x="200"
			y="317"
			textAnchor="middle"
			fontFamily="Verdana, sans-serif"
			fontStyle="italic"
			fontWeight="700"
			fontSize="12"
			letterSpacing="1.5"
			fill="#fff"
		>
			SPIRIT TOY
		</text>
	</>
)

const Reel = ({ x, className }) => (
	<g transform={`translate(${x} 128)`}>
		<circle className={className} r="52" fill="#4a2a1c" />
		<circle r="21" fill="#f4f1e8" />
		<g className="wmp-reel">
			{/* keeps the middle in the middle while it turns */}
			<circle r="21" fill="none" />
			<circle r="13" fill="#23222a" />
			<path
				d="M0-17v7M14.7-8.500l-6 3.500M14.7 8.500l-6-3.500M0 17v-7M-14.7 8.500l6-3.500M-14.7-8.500l6 3.5"
				stroke="#f4f1e8"
				strokeWidth="5"
			/>
		</g>
	</g>
)

const Cassette = () => (
	<>
		<rect y="200" width="400" height="132" rx="10" fill="#3d3b49" />
		<path d="M0 246h400" stroke="#15141b" strokeWidth="2" />
		<rect x="2" y="2" width="396" height="240" rx="16" fill="url(#sk-shell)" />
		<g className="wmp-lamp" fill="#ff5a36">
			<circle cx="48" cy="212" r="5" />
			<circle cx="352" cy="212" r="5" />
		</g>
		<rect x="22" y="18" width="356" height="164" rx="9" fill="#fbf0d4" />
		<path d="M22 84h356v29H22z" fill="#f0a21c" />
		<path d="M22 113h356v29H22z" fill="#e4572e" />
		<path d="M22 142h356v31q0 9-9 9H31q-9 0-9-9z" fill="#8f2440" />
		<path d="M70 70h294" stroke="#b5a580" strokeWidth="1.5" />
		<rect x="34" y="32" width="28" height="36" rx="4" fill="#1d1c24" />
		<text
			x="48"
			y="58"
			textAnchor="middle"
			fontFamily="Verdana, sans-serif"
			fontWeight="700"
			fontSize="22"
			fill="#fbf0d4"
		>
			A
		</text>
		<rect x="96" y="96" width="208" height="64" rx="32" fill="#0f0e13" />
		<g clipPath="url(#sk-window)">
			<Reel x={130} className="wmp-tape-left" />
			<Reel x={270} className="wmp-tape-right" />
		</g>
		<rect
			x="96"
			y="96"
			width="208"
			height="64"
			rx="32"
			fill="none"
			stroke="#1d1c24"
			strokeWidth="4"
		/>
		<path
			d="M78 242l10-42h224l10 42z"
			fill="#2a2933"
			stroke="#6a687a"
			strokeWidth="1.5"
		/>
		<g fill="#0f0e13">
			<circle cx="126" cy="224" r="8" />
			<circle cx="274" cy="224" r="8" />
			<circle cx="164" cy="220" r="5" />
			<circle cx="236" cy="220" r="5" />
		</g>
		<g fill="#8d8b9c">
			<circle cx="13" cy="13" r="4.5" />
			<circle cx="387" cy="13" r="4.5" />
			<circle cx="13" cy="230" r="4.5" />
			<circle cx="387" cy="230" r="4.5" />
		</g>
	</>
)

const Turntable = () => (
	<>
		<rect width="400" height="470" rx="14" fill="url(#sk-wood)" />
		<path
			d="M0 40Q200 58 400 34M0 96q220-20 400 8M0 210q180 26 400 4M0 286q200-22 400 6M0 352q240 16 400-8M0 420q200-16 400 4"
			fill="none"
			stroke="#5c2f13"
			strokeOpacity="0.45"
			strokeWidth="2"
		/>
		<rect
			x="1.5"
			y="1.5"
			width="397"
			height="467"
			rx="12.5"
			fill="none"
			stroke="#ffd9ad"
			strokeOpacity="0.55"
			strokeWidth="1.5"
		/>
		<circle cx="168" cy="170" r="154" fill="#d8dae2" />
		<circle cx="168" cy="170" r="150" fill="#5d606c" />
		<circle cx="168" cy="170" r="144" fill="#0f0f12" />
		<g fill="none" stroke="#33343c">
			{[136, 129, 122, 115, 108, 101, 94, 87, 80, 73, 66].map((r) => (
				<circle key={r} cx="168" cy="170" r={r} />
			))}
		</g>
		<circle cx="168" cy="170" r="144" fill="url(#sk-shine)" />
		<circle cx="168" cy="170" r="54" fill="#d23c62" />
		<circle
			cx="350"
			cy="62"
			r="30"
			fill="#3a3c46"
			stroke="#d8dae2"
			strokeWidth="4"
		/>
		{/* comes down on the edge of the record and ends by the label */}
		<g className="wmp-arm">
			<path
				d="M350 34v196"
				stroke="#eceef4"
				strokeWidth="7"
				strokeLinecap="round"
			/>
			<path d="M340 24h20v24h-20z" fill="#1b1c22" />
			<path
				d="M341 222h18v26l-4 10h-10l-4-10z"
				fill="#d23c62"
				stroke="#eceef4"
				strokeWidth="1.5"
			/>
		</g>
		<circle cx="350" cy="62" r="11" fill="#d8dae2" />
		<circle className="wmp-lamp" cx="350" cy="306" r="9" fill="#ff4a2e" />
		<rect x="16" y="336" width="250" height="44" rx="4" fill="#1d120a" />
		<rect x="274" y="336" width="110" height="44" rx="4" fill="#1d120a" />
	</>
)

const Pocket = () => (
	<>
		<path d="M46 214h22v44H46zM332 190h22v92h-22z" fill="#23252e" />
		<path
			d="M98 4h204q38 0 38 38l-10 198 10 198q0 38-38 38H98q-38 0-38-38l10-198L60 42Q60 4 98 4Z"
			fill="url(#sk-sun)"
			stroke="#8a5a00"
			strokeWidth="3"
		/>
		<path
			d="M98 10h204q32 0 32 32"
			fill="none"
			stroke="#fff"
			strokeOpacity="0.7"
			strokeWidth="4"
			strokeLinecap="round"
		/>
		<rect x="80" y="22" width="240" height="188" rx="16" fill="#23252e" />
		<rect x="89" y="31" width="222" height="170" rx="5" fill="#cfe3b4" />
		<path d="M89 100h222" stroke="#1c3514" strokeOpacity="0.35" />
		<path
			d="M200 224q104 0 114 104q2 14 0 28q-10 104-114 104t-114-104q-2-14 0-28q10-104 114-104Z"
			fill="#23252e"
			stroke="#8a5a00"
			strokeWidth="3"
		/>
		<circle cx="200" cy="342" r="50" fill="#0e0f14" />
	</>
)

const SKINS = [
	{
		id: 'hifi',
		name: 'Hi-fi',
		h: 236,
		key: '#eceef5',
		look: { mode: 'Bars', bars: ['#18a818', '#e0d020', '#e03018'], light: 3 },
		Art: Hifi,
		place: {
			led: [28, 52, 116, 38],
			title: [156, 52, 216, 38],
			canvas: [28, 100, 344, 36],
			seek: [16, 150, 368, 24],
			...row(16, 182, 56, 40, 6.4, ALL),
		},
	},
	{
		id: 'alien',
		name: 'Alien',
		h: 472,
		key: '#d6ff5e',
		round: true,
		look: { mode: 'Swirl', pair: true },
		Art: Alien,
		place: {
			title: [126, 93, 148, 30],
			led: [126, 124, 148, 22],
			canvas: [52, 170, 296, 104],
			seek: [110, 300, 180, 24],
			play: [167, 334, 66, 66],
			prev: [112, 343, 48, 48],
			next: [240, 343, 48, 48],
			stop: [132, 414, 40, 40],
			shuffle: [180, 418, 40, 40],
			repeat: [228, 414, 40, 40],
		},
	},
	{
		id: 'boombox',
		name: 'Boombox',
		h: 346,
		key: '#d6d9e3',
		look: { mode: 'Bars', bars: ['#ff7a1a', '#ffb52e', '#fff0a8'], light: 4 },
		Art: Boombox,
		place: {
			title: [32, 70, 224, 40],
			led: [272, 70, 96, 40],
			seek: [26, 126, 348, 24],
			...row(20, 157, 55, 42, 6, ALL),
			canvas: [146, 220, 108, 74],
		},
	},
	{
		id: 'cassette',
		name: 'Cassette',
		h: 334,
		key: '#f4f1e8',
		look: { mode: 'Scope' },
		Art: Cassette,
		place: {
			title: [72, 30, 290, 40],
			canvas: [172, 108, 56, 40],
			seek: [12, 252, 376, 24],
			...row(12, 282, 57.6, 42, 6, ALL),
		},
	},
	{
		id: 'turntable',
		name: 'Turntable',
		h: 470,
		key: '#eceef4',
		round: true,
		look: { mode: 'Bars', bars: ['#d98a3a', '#ffc873', '#fff1cf'], light: 3 },
		Art: Turntable,
		place: {
			cover: [114, 116, 108, 108],
			title: [22, 338, 238, 40],
			canvas: [278, 340, 102, 36],
			seek: [16, 384, 368, 24],
			...row(31, 412, 48, 48, 10, ALL),
		},
	},
	{
		id: 'pocket',
		name: 'Pocket',
		h: 480,
		key: '#ffc814',
		round: true,
		look: {
			mode: 'Bars',
			bars: ['#1c3514', '#1c3514', '#1c3514'],
			paper: '#cfe3b4',
			light: 4,
		},
		Art: Pocket,
		place: {
			cover: [97, 39, 54, 54],
			title: [158, 39, 146, 54],
			canvas: [97, 106, 206, 58],
			seek: [97, 170, 206, 24],
			play: [161, 303, 78, 78],
			prev: [98, 319, 46, 46],
			next: [256, 319, 46, 46],
			stop: [177, 398, 46, 46],
			shuffle: [137, 251, 46, 46],
			repeat: [217, 251, 46, 46],
		},
	},
	{
		id: 'jelly',
		name: 'Jelly',
		h: 410,
		key: '#ffffff',
		round: true,
		look: { mode: 'Swirl' },
		place: {
			canvas: [108, 38, 184, 184],
			title: [96, 232, 208, 30],
			seek: [110, 264, 180, 24],
			play: [163, 310, 74, 74],
			prev: [100, 304, 52, 52],
			next: [248, 304, 52, 52],
			stop: [44, 246, 46, 46],
			shuffle: [38, 176, 44, 44],
			repeat: [318, 176, 44, 44],
			led: [306, 246, 58, 46],
		},
	},
]

// a skin's drawing; the small one in the chooser has its buttons drawn on too
export const SkinArt = ({ skin, keys }) => (
	<span
		className="wmp-art"
		style={{ aspectRatio: `400 / ${skin.h}` }}
		aria-hidden="true"
	>
		{!skin.Art && (
			<span className="wmp-goo">
				<i />
				<i />
			</span>
		)}
		<svg viewBox={`0 0 400 ${skin.h}`}>
			{skin.Art && <skin.Art />}
			{keys && (
				<g fill={skin.key}>
					{ALL.map((name) => {
						const [x, y, width, height] = skin.place[name]
						return (
							<rect
								key={name}
								x={x}
								y={y}
								width={width}
								height={height}
								rx={skin.round ? height / 2 : 4}
							/>
						)
					})}
				</g>
			)}
		</svg>
	</span>
)

// where a part goes: 100cqw is the width of the skin
export const spot = (skin, name) => {
	if (!skin) return undefined
	if (!skin.place[name]) return { display: 'none' }
	const [left, top, width, height] = skin.place[name].map((n) => `${n / 4}cqw`)
	return { position: 'absolute', left, top, width, height }
}

export default SKINS
