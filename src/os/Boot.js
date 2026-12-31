import React, { useEffect, useState } from 'react'
import { Flag } from './Taskbar'

const VERSION = { xp: 'XP', win7: '7', win8: '8', win10: '10', win11: '11' }

// The computer starts: a loading screen, then the sign-in. A press or a key skips it.
export const Boot = ({ theme, data, onDone }) => {
	const [stage, setStage] = useState('load')

	useEffect(() => {
		const timer = setTimeout(
			() => (stage === 'load' ? setStage('hello') : onDone()),
			stage === 'load' ? 2000 : 1200
		)
		return () => clearTimeout(timer)
	}, [stage, onDone])

	useEffect(() => {
		window.addEventListener('keydown', onDone)
		return () => window.removeEventListener('keydown', onDone)
	}, [onDone])

	return (
		<div className="boot-screen" data-stage={stage} onClick={onDone}>
			{stage === 'load' ? (
				<>
					<div className="boot-logo">
						<Flag />
						<p>
							Hiren <span>{VERSION[theme.id]}</span>
						</p>
					</div>
					<div className="boot-wait" aria-hidden="true">
						<i />
						<i />
						<i />
						<i />
						<i />
					</div>
					<p className="boot-skip">Press anywhere to skip</p>
				</>
			) : (
				<div className="boot-user" role="status">
					<span className="avatar" aria-hidden="true">
						HG
					</span>
					<p>
						<strong>{data.name}</strong>
						Welcome
					</p>
				</div>
			)}
		</div>
	)
}

// The file in the Recycle Bin that says not to open it
export const Crash = ({ data, onDone }) => {
	useEffect(() => {
		window.addEventListener('keydown', onDone)
		return () => window.removeEventListener('keydown', onDone)
	}, [onDone])
	return (
		<div
			className="crash"
			role="alertdialog"
			aria-label="Blue screen"
			onClick={onDone}
		>
			<p className="crash-face" aria-hidden="true">
				:(
			</p>
			<p>
				You opened the file that says “Do not open”. Curiosity is a good sign,
				and nothing is broken: this blue screen is only a joke.
			</p>
			<p>
				If a real one ever shows up, {data.name} supports computers for a
				living.
			</p>
			<p>Stop code: TOO_CURIOUS</p>
			<p>Press any key to restart.</p>
		</div>
	)
}
