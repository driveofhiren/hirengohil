import React, { useEffect, useRef, useState } from 'react'
import {
	FaChevronLeft,
	FaChevronRight,
	FaFlag,
	FaPaperPlane,
} from 'react-icons/fa6'
import MediaPlayer from '../components/MediaPlayer'
import Icon from './icons'
import useOs from './os'
import sound from './sounds'
import { blank, lay, MINES, outcome, reveal } from './mines'

export const Welcome = () => {
	const os = useOs()
	const { data } = os
	return (
		<div className="welcome">
			<h1>{data.name}</h1>
			<p className="welcome-role">{data.role}</p>
			<p>{data.intro}</p>
			<div className="welcome-go">
				<button type="button" onClick={() => os.open('folder:journey')}>
					<Icon item={{ icon: 'folder' }} />
					My journey
				</button>
				<button type="button" onClick={() => os.open('folder:projects')}>
					<Icon item={{ icon: 'app', letter: 'P' }} />
					Projects
				</button>
				<a href={data.cv} target="_blank" rel="noopener noreferrer">
					<Icon item={{ icon: 'pdf' }} />
					View resume
				</a>
				<button type="button" onClick={() => os.open('mail')}>
					<Icon item={{ icon: 'mail' }} />
					Contact me
				</button>
			</div>
		</div>
	)
}

// The two that follow each other, at the foot of a page
const Turn = ({ id, list, at, spec }) => {
	const os = useOs()
	const to = (by, label, children) => (
		<button
			type="button"
			disabled={!list[at + by]}
			onClick={() => os.become(id, spec(list[at + by]))}
			aria-label={label}
		>
			{children}
		</button>
	)
	return (
		<div className="turn">
			{to(-1, 'Previous', <FaChevronLeft aria-hidden="true" />)}
			<span>
				{at + 1} of {list.length}
			</span>
			{to(1, 'Next', <FaChevronRight aria-hidden="true" />)}
		</div>
	)
}

export const Stop = ({ arg, id }) => {
	const { data } = useOs()
	const at = data.journey.findIndex((s) => s.id === arg)
	const stop = data.journey[at]
	return (
		<article className="doc">
			<div className="doc-page">
				<p className="doc-when">{stop.when}</p>
				<h2>{stop.title}</h2>
				<p className="doc-where">
					<strong>{stop.org}</strong>, {stop.place}
				</p>
				<p className="doc-line">{stop.line}</p>
				{stop.wins?.length > 0 && (
					<ul className="doc-wins">
						{stop.wins.map((win) => (
							<li key={win}>{win}</li>
						))}
					</ul>
				)}
				{stop.points.length > 0 && (
					<>
						<h3>What I did</h3>
						<ul className="doc-points">
							{stop.points.map((point) => (
								<li key={point}>{point}</li>
							))}
						</ul>
					</>
				)}
			</div>
			<Turn id={id} list={data.journey} at={at} spec={(s) => `stop:${s.id}`} />
		</article>
	)
}

export const Project = ({ arg, id }) => {
	const { data } = useOs()
	const at = data.portfolio.findIndex((p) => p.name === arg)
	const p = data.portfolio[at]
	return (
		<article className="doc">
			<div className="doc-page">
				<p className="doc-when">{p.when}</p>
				<h2>{p.name}</h2>
				<p className="doc-line">{p.description}</p>
				{p.steps?.length > 0 && (
					<ol className="doc-points">
						{p.steps.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
				)}
				{p.tech && (
					<>
						<h3>Made with</h3>
						<p>{p.tech}</p>
					</>
				)}
				{p.url && (
					<a
						className="os-button"
						href={p.url}
						target="_blank"
						rel="noopener noreferrer"
					>
						{p.url.includes('github.com') ? 'See the code' : 'Open it'}
					</a>
				)}
			</div>
			<Turn
				id={id}
				list={data.portfolio}
				at={at}
				spec={(x) => `project:${x.name}`}
			/>
		</article>
	)
}

export const Photo = ({ arg, id }) => {
	const os = useOs()
	const list = os.data.graphics.flatMap((set) => set.items)
	const at = list.findIndex((i) => i.file === arg)
	const spec = (i) => `photo:${i.file}`
	return (
		<div
			className="photo"
			onKeyDown={(e) => {
				const to = list[at + ({ ArrowLeft: -1, ArrowRight: 1 }[e.key] || NaN)]
				if (to) os.become(id, spec(to))
			}}
		>
			<img
				src={`${process.env.PUBLIC_URL}/images/graphics/${arg}.webp`}
				alt={list[at].name}
			/>
			<Turn id={id} list={list} at={at} spec={spec} />
		</div>
	)
}

export const Video = ({ arg }) => {
	const { data } = useOs()
	const { name } = data.videos.find((v) => v.id === arg)
	return (
		<iframe
			className="os-video"
			src={`https://www.youtube.com/embed/${arg}?list=${data.youtubePlaylist}&autoplay=1&rel=0`}
			title={`${name} on YouTube`}
			allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
			allowFullScreen
		/>
	)
}

export const Player = () => {
	const { data } = useOs()
	return (
		<div className="player-room">
			<MediaPlayer tracks={data.music} artist="Spirit Toy" />
		</div>
	)
}

// Skills as the parts of a computer
export const Skills = () => {
	const { data } = useOs()
	const [open, setOpen] = useState([data.skills[0].group])
	const groups = [
		...data.skills.map((s) => ({
			name: s.group,
			icon: 'gear',
			items: s.items.map((name) => ({ name })),
		})),
		...data.certifications.map((c) => ({
			name: c.name,
			icon: 'certificate',
			items: [{ name: 'See the certificate', url: c.url }, ...c.courses],
		})),
	]
	const all = open.length === groups.length
	return (
		<div className="tree">
			<div className="tree-bar">
				<button
					type="button"
					className="os-button"
					onClick={() => setOpen(all ? [] : groups.map((g) => g.name))}
				>
					{all ? 'Fold all' : 'Unfold all'}
				</button>
			</div>
			<p className="tree-root">
				<Icon item={{ icon: 'computer' }} />
				{data.name}
			</p>
			<ul className="tree-groups">
				{groups.map((g) => {
					const on = open.includes(g.name)
					return (
						<li key={g.name}>
							<button
								type="button"
								aria-expanded={on}
								onClick={() =>
									setOpen(
										on ? open.filter((n) => n !== g.name) : [...open, g.name]
									)
								}
							>
								<span className="tree-sign" aria-hidden="true" />
								<Icon item={g} />
								{g.name}
							</button>
							{on && (
								<ul>
									{g.items.map(({ name, url }) => (
										<li key={name}>
											{url ? (
												<a href={url} target="_blank" rel="noopener noreferrer">
													{name}
												</a>
											) : (
												name
											)}
										</li>
									))}
								</ul>
							)}
						</li>
					)
				})}
			</ul>
		</div>
	)
}

export const Mail = () => {
	const { data, files } = useOs()
	const [subject, setSubject] = useState('')
	const [text, setText] = useState('')
	const [copied, setCopied] = useState(false)
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(data.email)
			setCopied(true)
			setTimeout(() => setCopied(false), 2500)
		} catch (e) {
			// It is on the screen to copy by hand.
		}
	}
	const href = `mailto:${data.email}?subject=${encodeURIComponent(
		subject
	)}&body=${encodeURIComponent(text)}`
	return (
		<div className="mail">
			<div className="mail-bar">
				<a className="os-button" href={href}>
					<FaPaperPlane aria-hidden="true" />
					Send with my mail app
				</a>
				<button
					type="button"
					className="os-button"
					onClick={copy}
					aria-live="polite"
				>
					{copied ? 'Email copied' : 'Copy email'}
				</button>
			</div>
			<div className="mail-row">
				<span>To</span>
				<a href={`mailto:${data.email}`}>{data.email}</a>
			</div>
			<label className="mail-row">
				<span>Subject</span>
				<input value={subject} onChange={(e) => setSubject(e.target.value)} />
			</label>
			<textarea
				aria-label="Message"
				placeholder="Write your message here"
				value={text}
				onChange={(e) => setText(e.target.value)}
			/>
			<ul className="mail-links">
				{files.links.map((l) => (
					<li key={l.id}>
						<a href={l.url} target="_blank" rel="noopener noreferrer">
							<Icon item={l} />
							{l.name}
						</a>
					</li>
				))}
			</ul>
		</div>
	)
}

export const Readme = () => {
	const { data } = useOs()
	return (
		<textarea
			className="notes"
			aria-label="Read me"
			spellCheck="false"
			defaultValue={[
				data.name,
				data.role,
				'',
				data.summary,
				'',
				'How this computer works',
				'- Double-click an icon to open it. On a phone, one tap is enough.',
				'- Drag a window by its title bar, and pull its edges to resize it.',
				'- The Start button leads to everything.',
				'- Try the search, the game and the command prompt.',
				'',
				'You can type here. Nothing is saved.',
			].join('\n')}
		/>
	)
}

const HELP = {
	help: 'lists the commands',
	dir: 'shows what is in a folder: dir projects',
	open: 'opens anything by name: open journey',
	about: 'who I am',
	email: 'how to reach me',
	cls: 'clears the screen',
	exit: 'closes this window',
}

export const Prompt = ({ id }) => {
	const os = useOs()
	const { data, files, theme } = os
	const [lines, setLines] = useState([
		`${data.name} [${theme.name}]`,
		'Type help and press Enter.',
		'',
	])
	const [text, setText] = useState('')
	const past = useRef({ list: [], at: 0 })
	const end = useRef(null)

	useEffect(() => {
		const box = end.current.parentNode
		box.scrollTop = box.scrollHeight
	}, [lines])

	const say = (line) => {
		const [word, ...rest] = line.trim().split(/\s+/)
		const about = rest.join(' ').toLowerCase()
		switch (word.toLowerCase()) {
			case '':
				return []
			case 'help':
				return Object.entries(HELP).map(([k, v]) => `${k.padEnd(8)}${v}`)
			case 'dir':
			case 'ls': {
				const folder =
					files.folders[about.replace(/^my /, '') || 'computer'] || null
				return folder
					? folder.items.map((i) => `${(i.type || '').padEnd(24)}${i.name}`)
					: [`There is no folder called "${about}". Try: dir projects`]
			}
			case 'open':
			case 'start': {
				const item =
					about && files.all.find((i) => i.name.toLowerCase().includes(about))
				if (!item) return [`Nothing here is called "${about}".`]
				os.start(item)
				return [`Opening ${item.name}`]
			}
			case 'about':
			case 'whoami':
				return [data.name, data.role, data.intro]
			case 'email':
				return [data.email, ...files.links.map((l) => `${l.name}: ${l.url}`)]
			case 'exit':
				os.close(id)
				return []
			default:
				return [`"${word}" is not a command here. Type help to see them all.`]
		}
	}

	const run = (e) => {
		e.preventDefault()
		past.current.list.push(text)
		past.current.at = past.current.list.length
		setText('')
		if (/^\s*(cls|clear)\s*$/i.test(text)) setLines([])
		else setLines([...lines, `C:\\Hiren>${text}`, ...say(text), ''])
	}

	return (
		// a press anywhere types, as in the real one
		<form
			className="prompt"
			onSubmit={run}
			onClick={(e) => {
				if (!window.getSelection().toString()) {
					e.currentTarget.querySelector('input').focus()
				}
			}}
		>
			<div aria-live="polite">
				{lines.map((line, i) => (
					<p key={i}>{line || '\u00a0'}</p>
				))}
			</div>
			<label ref={end}>
				<span>C:\Hiren&gt;</span>
				<input
					aria-label="Command"
					autoCapitalize="none"
					autoComplete="off"
					spellCheck="false"
					data-focus
					value={text}
					onChange={(e) => setText(e.target.value)}
					onKeyDown={(e) => {
						const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]
						if (!by) return
						e.preventDefault()
						const p = past.current
						p.at = Math.max(0, Math.min(p.list.length, p.at + by))
						setText(p.list[p.at] || '')
					}}
				/>
			</label>
		</form>
	)
}

export const Mines = () => {
	const [board, setBoard] = useState(blank)
	const [time, setTime] = useState(0)
	const [flagging, setFlagging] = useState(false)
	const begun = board.some((c) => c.mine)
	const end = outcome(board)
	const flags = board.filter((c) => c.flag).length

	useEffect(() => {
		if (!begun || end) return undefined
		const timer = setInterval(() => setTime((t) => Math.min(999, t + 1)), 1000)
		return () => clearInterval(timer)
	}, [begun, end])

	const flag = (i) => {
		if (end || board[i].open) return
		setBoard(board.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c)))
	}
	const press = (i) => {
		if (end) return
		if (flagging) {
			flag(i)
			return
		}
		if (board[i].flag) return
		const next = reveal(begun ? board : lay(i), i)
		const now = outcome(next)
		if (now) sound(now === 'won' ? 'win' : 'bang')
		setBoard(next)
	}
	const again = () => {
		setBoard(blank())
		setTime(0)
	}
	const count = (n) => String(Math.max(0, n)).padStart(3, '0')

	return (
		<div className="mines" data-end={end || undefined}>
			<div className="mines-top">
				<span aria-label={`${MINES - flags} mines left`}>
					{count(MINES - flags)}
				</span>
				<button type="button" onClick={again} aria-label="New game">
					<svg viewBox="0 0 32 32" aria-hidden="true">
						<circle cx="16" cy="16" r="14" fill="#ffd829" stroke="#3a2f00" />
						{end === 'lost' ? (
							<path d="M8 9l5 5m0-5l-5 5M19 9l5 5m0-5l-5 5M10 24q6-5 12 0" />
						) : (
							<>
								<path d="M10 20q6 6 12 0" />
								{end === 'won' ? (
									<path d="M6 11h20l-2 5h-6l-2-4-2 4H8z" fill="#111" />
								) : (
									<path d="M11 11v2M21 11v2" strokeWidth="3" />
								)}
							</>
						)}
					</svg>
				</button>
				<span aria-hidden="true">{count(time)}</span>
			</div>
			<div className="mines-board" onContextMenu={(e) => e.preventDefault()}>
				{board.map((c, i) => {
					const show = c.open || (end === 'lost' && c.mine)
					return (
						<button
							key={i}
							type="button"
							className="cell"
							data-open={show || undefined}
							data-near={(c.open && c.near) || undefined}
							data-hit={(c.open && c.mine) || undefined}
							aria-label={`Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}: ${
								show
									? c.mine
										? 'mine'
										: `${c.near} mines near`
									: c.flag
										? 'flag'
										: 'closed'
							}`}
							onClick={() => press(i)}
							onContextMenu={(e) => {
								e.preventDefault()
								flag(i)
							}}
							onKeyDown={(e) => {
								if (e.key.toLowerCase() === 'f') flag(i)
							}}
						>
							{show ? (
								c.mine ? (
									<span className="cell-mine" />
								) : (
									c.near || ''
								)
							) : (
								c.flag && <FaFlag aria-hidden="true" />
							)}
						</button>
					)
				})}
			</div>
			<label className="mines-flag">
				<input
					type="checkbox"
					checked={flagging}
					onChange={(e) => setFlagging(e.target.checked)}
				/>
				Put flags
			</label>
			<p className="mines-say" aria-live="polite">
				{end === 'won'
					? `You did it in ${time} seconds.`
					: end === 'lost'
						? 'That was a mine. Press the face to try again.'
						: 'Find the 10 mines. Right-click puts a flag.'}
			</p>
		</div>
	)
}
