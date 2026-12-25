import React from 'react'

// A tiny drawing of each theme's layout, 96 by 60.
const rects = (fill, list, rx = 0) =>
	list.map(([x, y, w, h], i) => (
		<rect key={i} x={x} y={y} width={w} height={h} rx={rx} fill={fill} />
	))

const dots = (list) =>
	list.map(([cx, cy, r, fill], i) => (
		<circle key={i} cx={cx} cy={cy} r={r} fill={fill} />
	))

const MIX = [
	'#0a5cc0',
	'#ffc91f',
	'#b80f28',
	'#00604a',
	'#ff8fd0',
	'#113a2d',
	'#d62976',
	'#57b4ec',
	'#1b1e27',
	'#ff5c1a',
	'#e6e5e1',
	'#4cb944',
	'#0000a8',
	'#f0a294',
	'#0c0c10',
	'#e4002b',
	'#8fe3ee',
	'#1d0f52',
	'#5aa9ff',
	'#ffd60a',
	'#006466',
	'#e0402e',
	'#c3c8c8',
	'#7a3db8',
]

const DRAWINGS = {
	// a die on top of a bit of every theme
	surprise: (
		<>
			{MIX.map((c, i) => (
				<rect key={c} x={(i % 6) * 16} y={Math.floor(i / 6) * 15} width="16.5" height="15.5" fill={c} />
			))}
			<g transform="rotate(-12 48 30)">
				<rect x="32" y="14" width="32" height="32" rx="7" fill="#fff" stroke="#111" strokeWidth="2.5" />
				{dots([[40, 22, 3, '#111'], [56, 22, 3, '#111'], [48, 30, 3, '#111'], [40, 38, 3, '#111'], [56, 38, 3, '#111']])}
			</g>
		</>
	),
	hr: (
		<>
			<rect width="96" height="60" fill="#fff" />
			{rects('#1f4e79', [[8, 9, 20, 5]])}
			{rects('#9fb3c6', [[8, 18, 16, 2], [8, 22, 18, 2], [8, 34, 10, 2], [8, 39, 12, 2], [8, 44, 9, 2]])}
			{rects('#1f4e79', [[40, 9, 14, 3], [40, 36, 14, 3]])}
			{rects('#c9d5e0', [[40, 17, 48, 2], [40, 23, 44, 2], [40, 29, 46, 1], [40, 44, 48, 2], [40, 50, 40, 2]])}
			{rects('#d6dee6', [[33, 0, 1, 60]])}
		</>
	),
	spectrum: (
		<>
			<rect width="96" height="60" fill="#eaf4f4" />
			{rects('#212f45', [[7, 9, 34, 7], [7, 18, 30, 7]])}
			{['#006466', '#0b525b', '#1b3a4b', '#212f45', '#312244', '#4d194d'].map(
				(c, i) => (
					<rect key={c} x={i * 16} y={[52, 48, 50, 34, 24, 8][i]} width="16.5" height="60" fill={c} />
				)
			)}
		</>
	),
	glass: (
		<>
			<defs>
				<linearGradient id="thumb-glass" x2="1" y2="1">
					<stop stopColor="#7fb2ff" />
					<stop offset=".55" stopColor="#ff9cc4" />
					<stop offset="1" stopColor="#ffc78a" />
				</linearGradient>
			</defs>
			<rect width="96" height="60" fill="url(#thumb-glass)" />
			<g fillOpacity=".62">
				{rects('#fff', [[6, 6, 48, 24], [58, 6, 32, 24], [6, 34, 26, 13], [36, 34, 30, 13], [70, 34, 20, 13]], 4)}
			</g>
			{rects('#fff', [[26, 51, 44, 6]], 3)}
			{rects('#121a33', [[11, 19, 26, 6]])}
		</>
	),
	night: (
		<>
			<defs>
				<linearGradient id="thumb-night" x2="0" y2="1">
					<stop stopColor="#10131a" />
					<stop offset=".6" stopColor="#43204a" />
					<stop offset="1" stopColor="#b84e5f" />
				</linearGradient>
			</defs>
			<rect width="96" height="60" fill="url(#thumb-night)" />
			{dots([[48, 50, 17, '#ffad5f']])}
			{rects('#eef0f5', [[24, 10, 48, 8]])}
			{rects('#0b0d12', [[0, 44, 14, 16], [14, 36, 12, 24], [26, 48, 14, 12], [40, 53, 14, 7], [54, 46, 12, 14], [66, 34, 13, 26], [79, 42, 17, 18]])}
		</>
	),
	pop: (
		<>
			<rect width="96" height="60" fill="#ffd60a" />
			<g stroke="#111" strokeWidth="1.5">
				<rect x="8" y="8" width="38" height="13" fill="#ff8fd0" transform="rotate(-4 27 14)" />
				<rect x="18" y="22" width="38" height="13" fill="#5aa9ff" transform="rotate(3 37 28)" />
				{dots([[8, 56, 11, '#ff6a4d'], [28, 58, 9, '#fff'], [46, 55, 11, '#1cc781'], [67, 58, 9, '#ff8fd0'], [87, 54, 12, '#5aa9ff']])}
			</g>
		</>
	),
	swiss: (
		<>
			<rect width="96" height="60" fill="#e4002b" />
			{rects('#fff', [[70, 6, 26, 3], [58, 10.5, 38, 3], [64, 15, 32, 3], [40, 19.5, 56, 3], [24, 24, 72, 3], [32, 28.5, 64, 3], [5, 38, 86, 17]])}
			{rects('#0a0a0a', [[5, 6, 18, 2], [5, 10, 14, 2]])}
		</>
	),
	botanic: (
		<>
			<rect width="96" height="60" fill="#113a2d" />
			{rects('#fbe6e1', [[33, 14, 30, 6], [36, 23, 24, 6]])}
			{rects('#6fae78', [[9, 16, 1.5, 44], [21, 30, 1.5, 30], [34, 45, 1.5, 15], [60, 47, 1.5, 13], [73, 28, 1.5, 32], [86, 14, 1.5, 46]])}
			{dots([[10, 15, 7, '#f0a294'], [22, 30, 5.5, '#e8c468'], [35, 45, 5, '#f9d5cf'], [61, 46, 5, '#efb06a'], [74, 27, 5.5, '#f9d5cf'], [87, 13, 7, '#e8c468']])}
			{dots([[10, 15, 2.2, '#113a2d'], [22, 30, 1.8, '#113a2d'], [74, 27, 1.8, '#113a2d'], [87, 13, 2.2, '#113a2d']])}
		</>
	),
	studio: (
		<>
			<rect width="96" height="60" fill="#c3c8c8" />
			{rects('#f1f3f2', [[6, 5, 84, 50]], 3)}
			{rects('#17191a', [[11, 10, 48, 19]], 2)}
			{rects('#ff5c1a', [[15, 15, 24, 4]])}
			{dots([[69, 15, 4, '#2a2d2f'], [81, 15, 4, '#ff5c1a'], [69, 26, 4, '#2a2d2f'], [81, 26, 4, '#2a2d2f']])}
			{rects('#2a2d2f', [[11, 34, 13, 7], [26.5, 34, 13, 7], [42, 34, 13, 7], [57.5, 34, 13, 7], [73, 34, 13, 7], [26.5, 44, 13, 7], [42, 44, 13, 7], [57.5, 44, 13, 7], [73, 44, 13, 7]], 1)}
			{rects('#ff5c1a', [[11, 44, 13, 7]], 1)}
		</>
	),
	voyage: (
		<>
			<rect width="96" height="60" fill="#e4e8ea" />
			{rects('#0d2b45', [[7, 7, 34, 6]])}
			{['#1b2357', '#7a4a8c', '#f09a74', '#ffcf8a', '#9ed8f4', '#57b4ec'].map((c, i) => (
				<rect key={c} x={7 + i * 14} y="22" width="11" height="18" rx="5" fill={c} stroke="#fff" strokeWidth="1.5" />
			))}
			{rects('#0d2b45', [[0, 49, 96, 11]])}
			{rects('#ffc72c', [[7, 53, 20, 3]])}
		</>
	),
	metro: (
		<>
			<rect width="96" height="60" fill="#fff" />
			<g fill="none" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
				<path stroke="#0a5cc0" d="M16 53H48" />
				<path stroke="#00853f" d="M58 47H66L72 41H82" />
				<path stroke="#e8a200" d="M40 36L52 24H64L78 10H90" />
				<path stroke="#d3222a" d="M6 46H42L54 34H66L88 14" />
			</g>
			<g fill="#fff" stroke="#111" strokeWidth="1.5">
				{[[8, 46], [28, 46], [47, 53], [59, 34], [84, 18]].map(([cx, cy]) => (
					<circle key={cx} cx={cx} cy={cy} r="2.8" />
				))}
			</g>
			{rects('#111', [[7, 8, 30, 5], [7, 16, 20, 5]])}
		</>
	),
	xp: (
		<>
			<rect width="96" height="60" fill="#6db4f2" />
			<path d="M0 40Q26 24 52 36T96 30V60H0z" fill="#6fae2e" />
			<path d="M0 46Q30 36 60 46T96 42V60H0z" fill="#4f8f1f" />
			{rects('#fff', [[62, 8, 16, 5], [68, 5, 12, 5]], 2.5)}
			{rects('#1553d8', [[14, 9, 50, 32]], 2)}
			{rects('#fff', [[15.5, 16, 47, 23.5]])}
			{rects('#e2542b', [[57.5, 10.7, 4, 4]], 1)}
			{rects('#1553d8', [[20, 21, 24, 4]])}
			{rects('#b9c6de', [[20, 28, 34, 2], [20, 32, 28, 2]])}
			{rects('#2360d8', [[0, 52, 96, 8]])}
			{rects('#3a9a34', [[0, 52, 24, 8]], 2)}
		</>
	),
	win7: (
		<>
			<defs>
				<radialGradient id="thumb-win7" cx=".6" cy=".4">
					<stop stopColor="#8fe3ff" />
					<stop offset="1" stopColor="#0b4f94" />
				</radialGradient>
			</defs>
			<rect width="96" height="60" fill="url(#thumb-win7)" />
			<g stroke="#fff" strokeOpacity=".8">
				<rect x="10" y="8" width="46" height="32" rx="3" fill="#cfe9fb" fillOpacity=".6" />
				<rect x="40" y="17" width="44" height="28" rx="3" fill="#cfe9fb" fillOpacity=".75" />
			</g>
			{rects('#fff', [[43, 23, 38, 19]])}
			{rects('#1b4f8f', [[47, 27, 20, 3]])}
			{rects('#b4c8da', [[47, 33, 28, 2], [47, 37, 22, 2]])}
			<rect y="51" width="96" height="9" fill="#0d2f52" fillOpacity=".8" />
			{dots([[7, 55, 5, '#e6f5ff'], [7, 55, 3.6, '#2f80c8']])}
			{rects('#9fd2f5', [[17, 53, 7, 5], [27, 53, 7, 5], [37, 53, 7, 5]], 1)}
		</>
	),
	win8: (
		<>
			<rect width="96" height="60" fill="#1d0f52" />
			{rects('#fff', [[7, 7, 30, 4]])}
			{rects('#1b66c9', [[7, 17, 23, 11]])}
			{rects('#0f7b34', [[32, 17, 11, 11]])}
			{rects('#b5410b', [[45, 17, 23, 11]])}
			{rects('#7a3db8', [[70, 17, 11, 11]])}
			{rects('#00707f', [[7, 30, 11, 11]])}
			{rects('#bf1a5a', [[20, 30, 23, 11]])}
			{rects('#8a5600', [[45, 30, 11, 11]])}
			{rects('#2456c7', [[58, 30, 23, 11]])}
			{rects('#a4262c', [[7, 43, 23, 11]])}
			{rects('#00695c', [[32, 43, 23, 11]])}
			{rects('#7a3db8', [[57, 43, 11, 11]])}
			{rects('#0b0b0b', [[86, 0, 10, 60]])}
			{rects('#fff', [[89.5, 14, 3, 3], [89.5, 22, 3, 3], [89.5, 30, 3, 3], [89.5, 38, 3, 3]])}
		</>
	),
	win10: (
		<>
			<rect width="96" height="60" fill="#04172e" />
			<path d="M96 0L44 22v16l52 22z" fill="#0f5fae" />
			<path d="M96 10L52 25v11l44 14z" fill="#59b7f5" />
			{rects('#1f1f1f', [[4, 8, 48, 44]])}
			{rects('#0078d7', [[8, 13, 17, 8], [27, 13, 8, 8]])}
			{rects('#107c10', [[37, 13, 11, 8]])}
			{rects('#ca5010', [[8, 23, 8, 8]])}
			{rects('#5c2d91', [[18, 23, 17, 8]])}
			{rects('#0078d7', [[37, 23, 11, 8], [18, 33, 8, 8], [8, 33, 8, 8]])}
			{rects('#c30052', [[28, 33, 20, 8]])}
			{rects('#101010', [[0, 52, 96, 8]])}
			{rects('#fff', [[4, 54, 1.8, 1.8], [6.2, 54, 1.8, 1.8], [4, 56.2, 1.8, 1.8], [6.2, 56.2, 1.8, 1.8]])}
			{rects('#3b3b3b', [[14, 54, 26, 4]])}
		</>
	),
	win11: (
		<>
			<rect width="96" height="60" fill="#c9dcf4" />
			<g fill="#1f6fe5">
				{[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a, i) => (
					<ellipse
						key={a}
						cx="48"
						cy="16"
						rx="9"
						ry="16"
						fill={i % 2 ? '#4f9bff' : '#1555c8'}
						transform={`rotate(${a} 48 30)`}
					/>
				))}
			</g>
			{rects('#fff', [[26, 14, 44, 28]], 4)}
			{rects('#1b1b1f', [[31, 20, 24, 4]], 1)}
			{rects('#b7c2d2', [[31, 27, 32, 2], [31, 31, 26, 2]])}
			{rects('#1f6fe5', [[31, 35, 12, 4]], 1.5)}
			{rects('#eef4fc', [[0, 51, 96, 9]])}
			{rects('#1f6fe5', [[32, 53.5, 4, 4], [40, 53.5, 4, 4], [48, 53.5, 4, 4], [56, 53.5, 4, 4]], 1)}
		</>
	),
	mac: (
		<>
			<defs>
				<linearGradient id="thumb-mac" x2="1" y2="1">
					<stop stopColor="#4b2a8a" />
					<stop offset=".5" stopColor="#c04a9c" />
					<stop offset="1" stopColor="#2f7fe0" />
				</linearGradient>
			</defs>
			<rect width="96" height="60" fill="url(#thumb-mac)" />
			{rects('#f3eef8', [[0, 0, 96, 4]])}
			{rects('#fff', [[17, 10, 62, 32]], 3)}
			{dots([[21, 13.5, 1.3, '#ff5f57'], [25, 13.5, 1.3, '#febc2e'], [29, 13.5, 1.3, '#28c840']])}
			{rects('#7a4fd8', [[22, 19, 34, 6]], 1)}
			{rects('#c9c9d2', [[22, 29, 40, 2], [22, 33, 32, 2]])}
			<rect x="20" y="47" width="56" height="10" rx="3.5" fill="#fff" fillOpacity=".5" />
			{rects('#1746c0', [[23, 49, 6, 6], [47, 49, 6, 6]], 1.5)}
			{rects('#0c9a5b', [[31, 49, 6, 6], [55, 49, 6, 6]], 1.5)}
			{rects('#d8327a', [[39, 49, 6, 6], [66, 49, 6, 6]], 1.5)}
		</>
	),
	iphone: (
		<>
			<rect width="96" height="60" fill="#e6e9fb" />
			{rects('#111114', [[8, 14, 26, 6], [8, 23, 22, 6]], 1)}
			{rects('#0060d0', [[8, 36, 14, 5]], 2.5)}
			<defs>
				<linearGradient id="thumb-iphone" x2=".4" y2="1">
					<stop stopColor="#14508a" />
					<stop offset="1" stopColor="#d8709a" />
				</linearGradient>
			</defs>
			<rect x="52" y="3" width="32" height="62" rx="6" fill="url(#thumb-iphone)" stroke="#17171a" strokeWidth="2.5" />
			{rects('#000', [[62, 6, 12, 3]], 1.5)}
			{rects('#fff', [[60, 12, 16, 5], [62, 23, 5, 5], [56, 39, 5, 5]], 1)}
			{rects('#0a62d8', [[56, 23, 5, 5], [68, 31, 5, 5]], 1.5)}
			{rects('#0f9a3a', [[69, 23, 5, 5], [62, 39, 5, 5]], 1.5)}
			{rects('#e0641a', [[75, 23, 5, 5], [56, 31, 5, 5]], 1.5)}
			{rects('#d81e5a', [[62, 31, 5, 5], [75, 31, 5, 5]], 1.5)}
		</>
	),
	insta: (
		<>
			<defs>
				<linearGradient id="thumb-insta" y1="1" x2="1" y2="0">
					<stop stopColor="#f7b733" />
					<stop offset=".5" stopColor="#d62976" />
					<stop offset="1" stopColor="#4f5bd5" />
				</linearGradient>
			</defs>
			<rect width="96" height="60" fill="#fff" />
			<circle cx="19" cy="15" r="8.5" fill="#212f45" stroke="url(#thumb-insta)" strokeWidth="2.2" />
			{rects('#101214', [[34, 8, 28, 4]], 1)}
			{rects('#b9bfc6', [[34, 15, 44, 2], [34, 19, 36, 2]])}
			<g fill="#eef1f4" stroke="url(#thumb-insta)" strokeWidth="1.5">
				{[14, 28, 42, 56, 70, 84].map((cx) => (
					<circle key={cx} cx={cx} cy="32" r="4.2" />
				))}
			</g>
			<g fill="url(#thumb-insta)">
				<path d="M8 41h26v19H8zM35 41h26v19H35zM62 41h26v19H62z" />
			</g>
		</>
	),
	stream: (
		<>
			<defs>
				<linearGradient id="thumb-stream" x2="1" y2=".3">
					<stop offset=".25" stopColor="#0c0c10" />
					<stop offset="1" stopColor="#e0402e" />
				</linearGradient>
			</defs>
			<rect width="96" height="60" fill="url(#thumb-stream)" />
			{rects('#fff', [[7, 8, 40, 11]])}
			{rects('#fff', [[7, 24, 11, 4]], 1)}
			{rects('#6b6b7a', [[20, 24, 11, 4]], 1)}
			{rects('#0c0c10', [[0, 34, 96, 26]])}
			{['#0a8f8f', '#d8731a', '#3a6be0', '#c22560', '#a03ad0'].map((c, i) => (
				<React.Fragment key={c}>
					<text x={5 + i * 18} y="56" fontSize="21" fontWeight="700" fill="none" stroke="#9a9aac">
						{i + 1}
					</text>
					<rect x={14 + i * 18} y="37" width="8" height="19" rx="1" fill={c} />
				</React.Fragment>
			))}
		</>
	),
	code: (
		<>
			<rect width="96" height="60" fill="#1b1e27" />
			{rects('#14161d', [[0, 0, 20, 60], [20, 0, 76, 7]])}
			{rects('#1b1e27', [[20, 0, 22, 7]])}
			{rects('#82b1ff', [[20, 0, 22, 1.5]])}
			{rects('#5d6880', [[4, 11, 12, 2], [4, 16, 10, 2], [4, 21, 13, 2], [4, 26, 9, 2], [24, 14, 4, 2], [24, 20, 4, 2], [24, 26, 4, 2], [24, 32, 4, 2], [24, 38, 4, 2], [24, 44, 4, 2]])}
			{rects('#d3a1ff', [[32, 14, 16, 2], [32, 44, 3, 2]])}
			{rects('#82b1ff', [[36, 20, 10, 2], [36, 26, 10, 2], [36, 32, 10, 2], [36, 38, 10, 2]])}
			{rects('#b5e08c', [[48, 20, 24, 2], [48, 26, 18, 2], [48, 32, 28, 2], [48, 38, 14, 2]])}
			{rects('#ff9e80', [[50, 14, 14, 2]])}
			{rects('#2b5fc4', [[0, 55, 96, 5]])}
		</>
	),
	news: (
		<>
			<rect width="96" height="60" fill="#e6e5e1" />
			<text x="48" y="15" fontSize="14" textAnchor="middle" fontFamily="'UnifrakturMaguntia', serif" fill="#161616">
				Hiren Gohil
			</text>
			{rects('#161616', [[7, 19, 82, 1.5], [7, 21.5, 82, 0.7], [7, 26, 48, 4], [7, 32, 36, 4]])}
			{rects('#ffe94a', [[7, 40, 20, 3]])}
			{rects('#8f8e8a', [[7, 45, 22, 1.2], [7, 48, 22, 1.2], [7, 51, 22, 1.2], [7, 54, 18, 1.2], [33, 41, 22, 1.2], [33, 44, 22, 1.2], [33, 47, 22, 1.2], [33, 50, 22, 1.2], [33, 53, 15, 1.2]])}
			{rects('#161616', [[60, 48, 5, 8], [66.5, 42, 5, 14], [73, 36, 5, 20], [60, 56, 30, 1]])}
			{rects('#a3121a', [[79.5, 26, 7, 30]])}
		</>
	),
	truck: (
		<>
			<rect width="96" height="60" fill="#b80f28" />
			{rects('#00604a', [[0, 0, 96, 6]])}
			{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
				<path key={i} d={`M${i * 8} 6h8l-4 5z`} fill={i % 2 ? '#fff' : '#ffc91f'} />
			))}
			<g stroke="#ffc91f" strokeWidth="1.5">
				{rects('#00604a', [[5, 15, 15, 27], [76, 15, 15, 27]], 2)}
			</g>
			{dots([[12.5, 24, 5, '#0a4fa8'], [83.5, 24, 5, '#0a4fa8'], [12.5, 24, 2.8, '#ff5fa2'], [83.5, 24, 2.8, '#ff5fa2'], [12.5, 36, 2.5, '#ff8a1f'], [83.5, 36, 2.5, '#ff8a1f']])}
			{rects('#0a4fa8', [[26.5, 17.5, 45, 9]], 2)}
			{rects('#ffc91f', [[25, 16, 45, 9]], 2)}
			{rects('#fff', [[32, 31, 32, 2], [36, 35, 24, 2]])}
			{rects('#0d3f8c', [[0, 45, 96, 15]])}
			{[12, 28, 44, 60, 76].map((x) => (
				<path key={x} d={`M${x} 51h4l5-3v9l-5-3h-4z`} fill="#ffc91f" />
			))}
		</>
	),
	quest: (
		<>
			<rect width="96" height="60" fill="#8fe3ee" />
			{rects('#fff', [[58, 8, 16, 4], [54, 12, 24, 4]])}
			{rects('#3fa66b', [[0, 38, 28, 12], [6, 32, 16, 6], [60, 40, 36, 10], [68, 34, 20, 6]])}
			{rects('#ffc845', [[30, 24, 8, 8], [44, 18, 8, 8], [58, 24, 8, 8], [78, 16, 8, 8]])}
			{rects('#4cb944', [[0, 48, 96, 4]])}
			{rects('#a5512f', [[0, 52, 96, 8]])}
			{rects('#1b1436', [[42, 36, 12, 9], [43, 45, 3, 3], [50, 45, 3, 3]])}
			{rects('#7cf2c8', [[47, 39, 1.5, 2], [51, 39, 1.5, 2]])}
		</>
	),
	boot: (
		<>
			<rect width="96" height="60" fill="#0000a8" />
			{rects('#a8a8a8', [[0, 0, 96, 5], [58, 12, 32, 40]])}
			<path d="M6.5 12.500h46v39h-46z" fill="none" stroke="#fff" strokeWidth="1.5" />
			{rects('#fff', [[11, 18, 26, 2], [11, 23, 30, 2], [11, 36, 24, 2], [11, 41, 31, 2], [11, 46, 20, 2]])}
			{rects('#ffff54', [[9, 27, 41, 6]])}
			{rects('#0000a8', [[11, 29, 28, 2], [62, 17, 22, 3], [62, 24, 24, 2], [62, 29, 20, 2]])}
		</>
	),
}

const ThemeThumb = ({ id }) => (
	<svg className="theme-thumb" viewBox="0 0 96 60" aria-hidden="true">
		{DRAWINGS[id]}
	</svg>
)

export default ThemeThumb
