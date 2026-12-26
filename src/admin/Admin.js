import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'
import bundled from '../content.json'
import Fields, { Desk } from './Fields'
import sections, { problems, tidy } from './sections'
import {
	BRANCH,
	buildState,
	checkKey,
	CONTENT,
	KEY_PAGE,
	load,
	publish,
} from './github'
import { makeResume } from './media'
import './admin.css'

const KEY = 'dashboard-key'

const savedKey = () => {
	try {
		return sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || ''
	} catch (e) {
		return ''
	}
}
const saveKey = (key, stay) => {
	try {
		sessionStorage.removeItem(KEY)
		localStorage.removeItem(KEY)
		if (key) (stay ? localStorage : sessionStorage).setItem(KEY, key)
	} catch (e) {
		// Storage can be blocked. The key is asked for again next time.
	}
}

const SignIn = ({ onOpen, onLook }) => {
	const [key, setKey] = useState('')
	const [stay, setStay] = useState(false)
	const [state, setState] = useState('')

	const enter = async (e) => {
		e.preventDefault()
		setState('Opening...')
		try {
			const site = await load(key.trim())
			await checkKey(key.trim())
			saveKey(key.trim(), stay)
			onOpen(key.trim(), site)
		} catch (error) {
			setState(error.message)
		}
	}

	return (
		<main className="a-sign">
			<h1>Site dashboard</h1>
			<p>Change your site and your resume here, without any code.</p>
			<form onSubmit={enter}>
				<input type="text" name="username" value="dashboard" readOnly hidden />
				<label htmlFor="a-key">Your key</label>
				<input
					id="a-key"
					type="password"
					autoComplete="current-password"
					value={key}
					onChange={(e) => setKey(e.target.value)}
					required
				/>
				<label className="a-tick">
					<input
						type="checkbox"
						checked={stay}
						onChange={(e) => setStay(e.target.checked)}
					/>
					Keep me signed in (only on your own device)
				</label>
				<button type="submit" className="a-main">
					Open
				</button>
				<p className="a-note" role="status">
					{state}
				</p>
			</form>
			<h2>The first time: make your key</h2>
			<ol>
				<li>
					Open{' '}
					<a href={KEY_PAGE} target="_blank" rel="noopener noreferrer">
						GitHub's key page
					</a>{' '}
					and sign in.
				</li>
				<li>
					Under Repository access, choose Only select repositories, then
					hirengohil.
				</li>
				<li>
					Under Permissions, check that Contents says Read and write. If it is
					not there, add it.
				</li>
				<li>Press Generate token, copy it and paste it above.</li>
			</ol>
			<p>
				The key can change this one site only. Treat it like a password: do not
				send it to anyone.
			</p>
			<button type="button" className="a-quiet" onClick={onLook}>
				Just look around without a key
			</button>
		</main>
	)
}

const keysOf = (section) => section.fields.map((field) => field.key)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

const Admin = () => {
	const [key, setKey] = useState(savedKey)
	const [site, setSite] = useState(null) // { content, version } as published
	const [content, setContent] = useState(null)
	const [files, setFiles] = useState({})
	const [pictures, setPictures] = useState({})
	const [at, setAt] = useState(sections[0].id)
	const [jobs, setJobs] = useState(0)
	const [tried, setTried] = useState(false)
	const [state, setState] = useState({ text: '' })
	const [first] = useState(key)
	const here = useRef(true)

	const open = (next, loaded) => {
		setKey(next)
		setSite(loaded)
		setContent(loaded.content)
	}

	useEffect(() => {
		document.title = 'Site dashboard'
		if (first) {
			load(first)
				.then((loaded) => open(first, loaded))
				.catch(() => setKey(''))
		}
		return () => {
			here.current = false
		}
	}, [first])

	const changed = useMemo(
		() =>
			site && content
				? sections.filter((section) =>
						keysOf(section).some((k) => !same(site.content[k], content[k]))
					)
				: [],
		[site, content]
	)

	useEffect(() => {
		if (!changed.length) return undefined
		const stop = (e) => {
			e.preventDefault()
			e.returnValue = ''
		}
		window.addEventListener('beforeunload', stop)
		return () => window.removeEventListener('beforeunload', stop)
	}, [changed])

	if (!site || !content) {
		return key ? (
			<main className="a-sign">
				<p role="status">Opening...</p>
			</main>
		) : (
			<SignIn
				onOpen={open}
				onLook={() => open('', { content: bundled, version: null })}
			/>
		)
	}

	const desk = {
		pictures,
		tried,
		busy: jobs > 0,
		keep: (more, shown = {}) => {
			setFiles((was) => ({ ...was, ...more }))
			setPictures((was) => ({ ...was, ...shown }))
		},
		work: async (job) => {
			setJobs((n) => n + 1)
			try {
				return await job
			} finally {
				setJobs((n) => n - 1)
			}
		},
	}

	// what would be published, if nothing is wrong with it
	const ready = () => {
		const next = tidy(content)
		const wrong = problems(next)
		if (!wrong.length) return next
		setTried(true)
		setAt(wrong[0].section)
		setState({
			bad: true,
			text: `${wrong[0].where}: ${wrong[0].what}${
				wrong.length > 1 ? ` And ${wrong.length - 1} more.` : ''
			}`,
		})
		return null
	}

	// A tab that opens after a wait is blocked, so it opens first and is filled later.
	const show = async (fill) => {
		const next = ready()
		if (!next) return
		const tab = window.open('', '_blank')
		if (!tab) {
			setState({ bad: true, text: 'Your browser blocked the new tab.' })
			return
		}
		try {
			tab.location.href = await fill(next)
			setState({ text: '' })
		} catch (error) {
			tab.close()
			setState({ bad: true, text: error.message })
		}
	}

	// noopener, or the new tab would get a copy of this one's storage and the key in it
	const showSite = () => {
		const next = ready()
		if (!next) return
		localStorage.setItem('draft', JSON.stringify(next))
		window.open('/?draft', '_blank', 'noopener')
		setState({ text: '' })
	}

	const follow = async (commit) => {
		for (let i = 0; i < 24; i += 1) {
			await wait(15000)
			if (!here.current) return
			const { state: built, url } = await buildState(commit).catch(() => ({}))
			if (built === 'success') {
				setState({
					text:
						BRANCH === 'main'
							? 'Your changes are live.'
							: 'Your new preview is ready.',
					link: url,
				})
				return
			}
			if (built === 'failure' || built === 'error') {
				setState({
					bad: true,
					text: 'The site could not be built, so visitors still see the last version.',
				})
				return
			}
		}
	}

	const send = async () => {
		const next = ready()
		if (!next) return
		// only files that something still uses
		const text = JSON.stringify(next, null, '\t')
		const used = Object.entries(files).filter(([path]) =>
			text.includes(
				path
					.split('/')
					.pop()
					.replace(/(-sm)?\.\w+$/, '')
			)
		)
		const names = changed.map((section) => section.name.toLowerCase())
		setState({ text: 'Publishing...' })
		try {
			const { commit, version } = await desk.work(
				publish(key, {
					files: {
						...Object.fromEntries(used),
						[CONTENT]: { text: `${text}\n` },
					},
					message: `Update ${names.join(', ')}`,
					version: site.version,
				})
			)
			setSite({ content: next, version })
			setContent(next)
			setFiles({})
			setTried(false)
			setState({ text: 'Published. The site changes in about two minutes.' })
			follow(commit)
		} catch (error) {
			setState({ bad: true, text: error.message })
		}
	}

	const undo = () => {
		if (!window.confirm('Undo everything since you last published?')) return
		setContent(site.content)
		setFiles({})
		setTried(false)
		setState({ text: '' })
	}

	const section = sections.find((s) => s.id === at)

	return (
		<Desk.Provider value={desk}>
			<div className="a-shell">
				<header className="a-top">
					<h1>Site dashboard</h1>
					<p className={key ? 'a-badge is-in' : 'a-badge'}>
						{key
							? `Signed in. Publish changes ${
									BRANCH === 'main' ? 'your live site' : 'this preview only'
								}`
							: 'Just looking. Sign in to publish'}
					</p>
					<a href="/" target="_blank" rel="noopener noreferrer">
						View site <FiArrowUpRight aria-hidden="true" />
					</a>
					<button
						type="button"
						className="a-link"
						onClick={() => {
							if (
								changed.length &&
								!window.confirm('Leave this page and lose your changes?')
							) {
								return
							}
							saveKey('')
							setKey('')
							setSite(null)
							setContent(null)
						}}
					>
						{key ? 'Sign out' : 'Sign in'}
					</button>
				</header>
				<nav className="a-nav" aria-label="Parts of the site">
					{sections.map((s) => (
						<button
							key={s.id}
							type="button"
							aria-current={s.id === at ? 'page' : undefined}
							onClick={() => {
								setAt(s.id)
								window.scrollTo(0, 0)
							}}
						>
							{s.name}
							{changed.includes(s) && (
								<span className="a-dot" aria-label="changed" role="img" />
							)}
						</button>
					))}
				</nav>
				<main className="a-page">
					<h2>{section.name}</h2>
					{section.note && <p className="a-help">{section.note}</p>}
					<Fields
						key={section.id}
						fields={section.fields}
						item={content}
						change={(fn) => {
							setContent(fn)
							setState((was) => (was.bad ? { text: '' } : was))
						}}
					/>
				</main>
				<footer className="a-bar">
					<p role="status" className={state.bad ? 'a-wrong' : undefined}>
						{state.text ||
							(changed.length
								? `Changed: ${changed.map((s) => s.name).join(', ')}`
								: 'Nothing changed yet')}
						{state.link && (
							<>
								{' '}
								<a href={state.link} target="_blank" rel="noopener noreferrer">
									Open it
								</a>
							</>
						)}
					</p>
					<div>
						<button
							type="button"
							className="a-quiet"
							disabled={!changed.length || desk.busy}
							onClick={undo}
						>
							Undo
						</button>
						<button
							type="button"
							className="a-quiet"
							disabled={desk.busy}
							onClick={() => show(makeResume)}
						>
							See resume
						</button>
						<button
							type="button"
							className="a-quiet"
							disabled={desk.busy}
							onClick={showSite}
						>
							See site
						</button>
						<button
							type="button"
							className="a-main"
							disabled={!key || !changed.length || desk.busy}
							onClick={send}
						>
							Publish
						</button>
					</div>
				</footer>
			</div>
		</Desk.Provider>
	)
}

export default Admin
