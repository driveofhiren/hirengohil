import React, { useContext, useRef, useState } from 'react'
import { FiArrowDown, FiArrowUp, FiPlus, FiTrash2 } from 'react-icons/fi'
import { problem } from './sections'
import {
	askSpotify,
	askYouTube,
	beatsOf,
	shrink,
	trackId,
	videoId,
} from './media'

// { keep(files, pictures), work(promise), busy, pictures, tried }
export const Desk = React.createContext(null)

let count = 0
const useId = () => useRef(`field-${(count += 1)}`).current

const MONTHS =
	'January February March April May June July August September October November December'.split(
		' '
	)

const DateInput = ({ id, value, set, open }) => {
	const [year = '', month = ''] = (value || '').split('-')
	const write = (y, m) => set(m ? `${y}-${m}` : y)
	const now = new Date()
	return (
		<div className="a-date">
			{open && (
				<label className="a-tick">
					<input
						type="checkbox"
						checked={!value}
						onChange={(e) =>
							e.target.checked
								? set('')
								: write(
										now.getFullYear(),
										String(now.getMonth() + 1).padStart(2, '0')
									)
						}
					/>
					{open}
				</label>
			)}
			{(!open || value) && (
				<>
					<select
						aria-label="Month"
						value={month}
						onChange={(e) => write(year, e.target.value)}
					>
						<option value="">No month</option>
						{MONTHS.map((name, i) => (
							<option key={name} value={String(i + 1).padStart(2, '0')}>
								{name}
							</option>
						))}
					</select>
					<input
						id={id}
						inputMode="numeric"
						maxLength="4"
						placeholder="Year"
						value={year}
						onChange={(e) => write(e.target.value, month)}
					/>
				</>
			)}
		</div>
	)
}

const FileButton = ({ accept, children, onFile, disabled }) => {
	const input = useRef(null)
	const [over, setOver] = useState(false)
	return (
		<button
			type="button"
			className={over ? 'a-file is-over' : 'a-file'}
			disabled={disabled}
			onClick={() => input.current.click()}
			onDragOver={(e) => {
				e.preventDefault()
				setOver(true)
			}}
			onDragLeave={() => setOver(false)}
			onDrop={(e) => {
				e.preventDefault()
				setOver(false)
				if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0])
			}}
		>
			{children}
			<input
				ref={input}
				type="file"
				accept={accept}
				hidden
				onClick={(e) => e.stopPropagation()}
				onChange={(e) => {
					if (e.target.files[0]) onFile(e.target.files[0])
					e.target.value = ''
				}}
			/>
		</button>
	)
}

const slug = (words) =>
	words
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')

// Puts a picture in the pile for the next publish and gives its new name. The name
// is new every time, as browsers hold on to pictures they have seen.
const addPicture = async (desk, { folder, sizes, square }, blob, name) => {
	const file = `${slug(name) || 'picture'}-${Date.now().toString(36)}`
	const made = await Promise.all(
		sizes.map(([end, size]) => shrink(blob, size, square))
	)
	desk.keep(
		Object.fromEntries(
			sizes.map(([end], i) => [
				`public/images/${folder}/${file}${end}.webp`,
				{ base64: made[i].base64 },
			])
		),
		{ [`${folder}/${file}`]: made[made.length - 1].url }
	)
	return file
}

const COVER = { folder: 'covers', sizes: [['', 320]], square: true }

const minutes = (seconds) => {
	const s = Math.round(seconds)
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const Control = ({ id, field, item, change }) => {
	const desk = useContext(Desk)
	const [note, setNote] = useState('')
	const value = item[field.key]
	const set = (next) => change((was) => ({ ...was, [field.key]: next }))
	const typed = {
		id,
		value: value === undefined ? '' : value,
		placeholder: field.hint,
		onChange: (e) => set(e.target.value),
	}
	// runs something slow, and says how it goes
	const run = async (says, job) => {
		setNote(says)
		try {
			setNote((await desk.work(job())) || '')
		} catch (error) {
			setNote(error.message)
		}
	}
	const says = (
		<p className="a-note" role="status">
			{note}
		</p>
	)

	switch (field.type) {
		case 'area':
			return <textarea {...typed} rows="4" />
		case 'lines':
			return (
				<textarea
					{...typed}
					rows={Math.min(16, Math.max(4, (value || []).length + 2))}
					value={(value || []).join('\n')}
					onChange={(e) =>
						set(e.target.value ? e.target.value.split('\n') : [])
					}
				/>
			)
		case 'number':
			return (
				<input
					{...typed}
					type="number"
					onChange={(e) =>
						set(e.target.value === '' ? '' : Number(e.target.value))
					}
				/>
			)
		case 'pick':
			return (
				<select {...typed}>
					{Object.entries(field.options).map(([key, label]) => (
						<option key={key} value={key}>
							{label}
						</option>
					))}
				</select>
			)
		case 'date':
			return <DateInput id={id} value={value} set={set} open={field.open} />
		case 'picture': {
			const shown =
				value &&
				(desk.pictures[`${field.folder}/${value}`] ||
					`/images/${field.folder}/${value}${
						field.folder === 'graphics' ? '-sm' : ''
					}.webp`)
			return (
				<div className="a-picture">
					{shown && <img src={shown} alt="" />}
					<div>
						<FileButton
							accept="image/*"
							onFile={(file) =>
								run('Making it smaller...', async () =>
									set(
										await addPicture(
											desk,
											field,
											file,
											item.name || file.name.replace(/\.\w+$/, '')
										)
									)
								)
							}
						>
							{value ? 'Choose another picture' : 'Choose or drop a picture'}
						</FileButton>
						{says}
					</div>
				</div>
			)
		}
		case 'spotify': {
			const paste = (url) => {
				set(url)
				const track = trackId(url)
				if (!track) {
					setNote(url ? 'Paste the link of a song, not of an album.' : '')
					return
				}
				run('Asking Spotify...', async () => {
					const { name, cover } = await askSpotify(track)
					const file = await addPicture(desk, COVER, cover, name)
					change((was) => ({
						...was,
						url: `https://open.spotify.com/track/${track}`,
						name,
						cover: file,
						// these were about another song
						...(trackId(was.url) !== trackId(item.url) && {
							fullBeats: false,
							shift: 0,
						}),
					}))
					return `Found ${name}.`
				})
			}
			return (
				<>
					<input {...typed} onChange={(e) => paste(e.target.value.trim())} />
					{says}
				</>
			)
		}
		case 'youtube': {
			const paste = (url) => {
				const video = videoId(url)
				set(video || url)
				if (!video) {
					setNote(url ? 'Paste the link of a video.' : '')
					return
				}
				run('Asking YouTube...', async () => {
					const name = await askYouTube(video)
					change((was) => ({ ...was, name: was.name || name }))
					return `Found ${name}.`
				})
			}
			return (
				<>
					<input {...typed} onChange={(e) => paste(e.target.value.trim())} />
					{says}
				</>
			)
		}
		case 'beats': {
			const track = trackId(item.url)
			const add = (file) =>
				run(
					'Listening to the whole song. This takes a few seconds...',
					async () => {
						const notes = await beatsOf(file)
						desk.keep({
							[`public/beats/${track}.json`]: { text: JSON.stringify(notes) },
						})
						change((was) => ({
							...was,
							fullBeats: true,
							time: was.time || minutes(notes.seconds),
						}))
						return `Done: ${notes.kicks.length} kicks and ${notes.snaps.length} claps in ${minutes(
							notes.seconds
						)}. The song itself is not uploaded.`
					}
				)
			return (
				<>
					<p className="a-state">
						{value
							? 'The skins know the beat of the full song.'
							: 'Not yet. The skins move gently on the full song.'}
					</p>
					<FileButton accept="audio/*" onFile={add} disabled={!track}>
						{value
							? 'Use another file'
							: 'Choose or drop the song (WAV or MP3)'}
					</FileButton>
					{says}
				</>
			)
		}
		default:
			return <input {...typed} type={field.type === 'link' ? 'url' : 'text'} />
	}
}

const Field = ({ field, item, change }) => {
	const id = useId()
	const { tried } = useContext(Desk)
	const [left, setLeft] = useState(false)

	if (field.type === 'list') {
		return (
			<List
				field={field}
				items={item[field.key]}
				change={(fn) =>
					change((was) => ({ ...was, [field.key]: fn(was[field.key]) }))
				}
			/>
		)
	}
	if (field.type === 'tick') {
		return (
			<label className="a-tick">
				<input
					type="checkbox"
					checked={!!item[field.key]}
					onChange={(e) => {
						const { checked } = e.target
						change((was) => ({ ...was, [field.key]: checked }))
					}}
				/>
				{field.label}
			</label>
		)
	}
	const wrong = (left || tried) && problem(field, item)
	return (
		<div className="a-field" onBlur={() => setLeft(true)}>
			<label htmlFor={id}>{field.label}</label>
			{field.help && <p className="a-help">{field.help}</p>}
			<Control id={id} field={field} item={item} change={change} />
			{wrong && <p className="a-wrong">{wrong}</p>}
		</div>
	)
}

const List = ({ field, items, change }) => {
	const { busy } = useContext(Desk)
	const [open, setOpen] = useState(null)
	const order = items.map((_, i) => i)
	if (field.newestFirst) {
		order.sort((a, b) =>
			(items[b].start || '9').localeCompare(items[a].start || '9')
		)
	}

	const add = () => {
		const first = field.addFirst
		change((was) => (first ? [field.blank(), ...was] : [...was, field.blank()]))
		setOpen(first ? 0 : items.length)
	}
	const move = (from, to) => {
		change((was) => {
			const next = [...was]
			next.splice(to, 0, ...next.splice(from, 1))
			return next
		})
		if (open === from) setOpen(to)
		else if (open === to) setOpen(from)
	}
	const remove = (at) => {
		const name = field.title(items[at]) || `this ${field.one}`
		if (!window.confirm(`Remove ${name}?`)) return
		change((was) => was.filter((_, i) => i !== at))
		setOpen(null)
	}

	const adder = (
		<button type="button" className="a-add" onClick={add} disabled={busy}>
			<FiPlus aria-hidden="true" /> Add a {field.one}
		</button>
	)

	return (
		<div className="a-list">
			{field.label && <h3>{field.label}</h3>}
			{(field.addFirst || field.newestFirst) && adder}
			<ul>
				{order.map((i) => {
					const item = items[i]
					const name = field.title(item) || `New ${field.one}`
					const sub = field.sub?.(item)
					return (
						<li key={i} className={open === i ? 'is-open' : undefined}>
							<div className="a-row">
								<button
									type="button"
									className="a-name"
									aria-expanded={open === i}
									onClick={() => setOpen(open === i ? null : i)}
								>
									<strong>{name}</strong>
									{sub && <span>{sub}</span>}
								</button>
								{!field.newestFirst && (
									<>
										<button
											type="button"
											className="a-icon"
											aria-label={`Move ${name} up`}
											disabled={busy || i === 0}
											onClick={() => move(i, i - 1)}
										>
											<FiArrowUp aria-hidden="true" />
										</button>
										<button
											type="button"
											className="a-icon"
											aria-label={`Move ${name} down`}
											disabled={busy || i === items.length - 1}
											onClick={() => move(i, i + 1)}
										>
											<FiArrowDown aria-hidden="true" />
										</button>
									</>
								)}
								<button
									type="button"
									className="a-icon"
									aria-label={`Remove ${name}`}
									disabled={busy}
									onClick={() => remove(i)}
								>
									<FiTrash2 aria-hidden="true" />
								</button>
							</div>
							{open === i && (
								<div className="a-form">
									<Fields
										fields={field.fields}
										item={item}
										change={(fn) =>
											change((was) =>
												was.map((child, n) => (n === i ? fn(child) : child))
											)
										}
									/>
								</div>
							)}
						</li>
					)
				})}
			</ul>
			{!(field.addFirst || field.newestFirst) && adder}
		</div>
	)
}

const Fields = ({ fields, item, change }) =>
	fields.map((field) => (
		<Field key={field.key} field={field} item={item} change={change} />
	))

export default Fields
