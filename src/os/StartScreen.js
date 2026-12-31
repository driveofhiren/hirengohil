import React from 'react'
import { FaPowerOff, FaShuffle } from 'react-icons/fa6'
import Icon from './icons'
import useOs from './os'
import { surprise } from '../themes'

// Windows 8: the home of the computer is a wall of tiles that runs to the side. A wide
// tile turns over to say more.
const StartScreen = () => {
	const os = useOs()
	const { data, files, theme } = os
	const last = data.journey[data.journey.length - 1]
	const all = Object.fromEntries(
		[...files.programs, ...files.more, ...files.desk].map((i) => [i.id, i])
	)
	const more = {
		welcome: data.intro,
		journey: `Now: ${last.title} at ${last.org}`,
		projects: data.portfolio
			.slice(0, 4)
			.map((p) => p.name)
			.join(', '),
		player: `${data.music.length} songs by Spirit Toy, such as ${data.music[0].name}`,
		mail: data.email,
	}
	const Tile = ({ id, size }) => {
		const item = all[id]
		return (
			<button
				type="button"
				className={`tile8 tile8-${size}`}
				data-id={id}
				onClick={(e) => os.start(item, e.currentTarget.getBoundingClientRect())}
			>
				<span className="tile8-face">
					<Icon item={item} />
					<span className="tile8-name">{item.name}</span>
				</span>
				{more[id] && <span className="tile8-back">{more[id]}</span>}
			</button>
		)
	}
	return (
		<div
			className="screen8"
			onWheel={(e) => {
				if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY
			}}
		>
			<div className="screen8-top">
				<p className="screen8-title">Start</p>
				<div className="screen8-user">
					<button type="button" onClick={() => os.onTheme(surprise(theme.id))}>
						<FaShuffle aria-hidden="true" />
						Switch theme
					</button>
					<button type="button" onClick={() => os.onTheme('boot')}>
						<FaPowerOff aria-hidden="true" />
						Shut down
					</button>
					<span>{data.name}</span>
					<span className="avatar" aria-hidden="true">
						HG
					</span>
				</div>
			</div>
			<div className="screen8-groups">
				<div className="screen8-group">
					<Tile id="welcome" size="big" />
					<Tile id="journey" size="wide" />
					<Tile id="projects" size="wide" />
					<Tile id="mail" size="wide" />
					<Tile id="resume" size="one" />
					<Tile id="skills" size="one" />
				</div>
				<div className="screen8-group">
					<Tile id="player" size="wide" />
					<Tile id="graphics" size="one" />
					<Tile id="videos" size="one" />
					<Tile id="certificates" size="wide" />
					<Tile id="computer" size="one" />
					<Tile id="readme" size="one" />
					<Tile id="mines" size="one" />
					<Tile id="prompt" size="one" />
					<Tile id="bin" size="wide" />
				</div>
			</div>
		</div>
	)
}

export default StartScreen
