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

const DRAWINGS = {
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
