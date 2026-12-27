// What can be edited in the dashboard. Every field is a part of content.json.
const ID = () => `new-${Date.now().toString(36)}`

const text = (key, label, more) => ({ key, label, type: 'text', ...more })
const area = (key, label, more) => ({ key, label, type: 'area', ...more })
const link = (key, label, more) => ({ key, label, type: 'link', ...more })
const lines = (key, label, more) => ({ key, label, type: 'lines', ...more })
const tick = (key, label, more) => ({ key, label, type: 'tick', ...more })
const list = (key, label, more) => ({ key, label, type: 'list', ...more })
const must = { required: true }

const sections = [
	{
		id: 'about',
		name: 'About you',
		fields: [
			text('name', 'Name', must),
			text('role', 'Line under your name on the site', must),
			area('intro', 'Intro on the site', must),
			text('headline', 'Line under your name on the resume', must),
			area('summary', 'Summary on the resume', must),
			lines('targetRoles', 'Job titles you want, for the resume', {
				help: 'One per line. Companies search resumes by job title.',
			}),
			text('location', 'Where you live', must),
			text('phone', 'Phone', must),
			text('email', 'Email', must),
			link('website', 'Website', must),
			list('socialLinks', 'Profiles', {
				one: 'profile',
				title: (p) => p.label,
				blank: () => ({ icon: 'linkedin', label: '', url: '' }),
				fields: [
					text('label', 'Name', must),
					link('url', 'Link', must),
					{
						key: 'icon',
						label: 'Icon',
						type: 'pick',
						options: {
							linkedin: 'LinkedIn',
							github: 'GitHub',
							instagram: 'Instagram',
							youtube: 'YouTube',
						},
					},
				],
			}),
			text('pageTitle', 'Title in Google and on the browser tab', must),
			area('pageDescription', 'Description in Google', must),
		],
	},
	{
		id: 'jobs',
		name: 'Jobs and studies',
		note: 'They sort themselves by date. The site shows the ten latest.',
		fields: [
			list('journey', null, {
				one: 'job or study',
				newestFirst: true,
				title: (j) => j.title,
				sub: (j) => j.org,
				blank: () => ({
					id: ID(),
					kind: 'work',
					title: '',
					org: '',
					place: '',
					start: '',
					end: '',
					line: '',
					points: [],
					site: true,
					resume: true,
					resumePoints: [],
				}),
				fields: [
					{
						key: 'kind',
						label: 'Kind',
						type: 'pick',
						options: {
							work: 'Job',
							freelance: 'Freelance',
							volunteer: 'Volunteer or intern',
							study: 'Study',
						},
					},
					text('title', 'Job title or degree', must),
					text('org', 'Company or school', must),
					text('place', 'Place', { ...must, hint: 'Toronto, ON' }),
					{ key: 'start', label: 'Started', type: 'date', required: true },
					{ key: 'end', label: 'Ended', type: 'date', open: 'Still going on' },
					area('line', 'In one sentence, for the site', must),
					lines('wins', 'Your best results', {
						help: 'One or two, one per line. They show without opening the list.',
					}),
					lines('points', 'What you did', {
						help: 'One per line.',
					}),
					tick('site', 'Show it on the site'),
					tick('resume', 'Show it on the resume'),
					text('resumeTitle', 'Job title on the resume', {
						help: 'Only if it should be shorter there.',
					}),
					lines('resumePoints', 'What you did, on the resume', {
						help: 'One per line. Leave it empty to use the list above. Start with what you did and end with the result.',
					}),
					text('brief', 'In two or three words', {
						help: 'For the bars at the top of the site.',
						hint: 'graphic designer',
					}),
					text('short', 'Short company name', {
						help: 'Only if the name is long.',
					}),
					text('legalName', 'Full company name', {
						help: 'Only if the resume should show another name.',
					}),
					text('code', 'Airport code', {
						help: 'For the travel theme: the nearest airport, like YYZ.',
					}),
				],
			}),
			text('journeyLine', 'The journey in one line', {
				...must,
				help: 'It follows "Twelve years and ten stops," on the site.',
			}),
		],
	},
	{
		id: 'skills',
		name: 'Skills',
		fields: [
			list('skills', null, {
				one: 'group',
				title: (s) => s.group,
				sub: (s) => s.items.join(', '),
				blank: () => ({ group: '', items: [], resume: true }),
				fields: [
					text('group', 'Group', must),
					lines('items', 'Skills', { ...must, help: 'One per line.' }),
					tick('resume', 'Show them on the resume'),
				],
			}),
		],
	},
	{
		id: 'projects',
		name: 'Projects',
		note: 'The first four that are ticked as large get a large tile. The rest go in the list under them.',
		fields: [
			list('portfolio', null, {
				one: 'project',
				title: (p) => p.name,
				sub: (p) => p.description,
				blank: () => ({
					name: '',
					start: '',
					end: '',
					description: '',
					tech: '',
					url: '',
					featured: false,
					resume: true,
				}),
				fields: [
					text('name', 'Name', must),
					area('description', 'What it does', must),
					text('tech', 'Made with', { hint: 'React, Node.js' }),
					link('url', 'Link', { help: 'Leave it empty if there is none yet.' }),
					{ key: 'start', label: 'Started', type: 'date' },
					{ key: 'end', label: 'Ended', type: 'date', open: 'Still going on' },
					tick('featured', 'Large tile'),
					{
						key: 'picture',
						label: 'Picture',
						type: 'picture',
						folder: 'projects',
						sizes: [['', 1280]],
						help: 'A wide screenshot looks best. It shows on the large tile.',
					},
					lines('steps', 'How it works, in steps', {
						help: 'One per line. They show on the large tile.',
					}),
					tick('demo', 'Put the song demo with this project'),
					tick('resume', 'Show it on the resume'),
					area('resumeText', 'What it does, on the resume', {
						help: 'Leave it empty to use the text above.',
					}),
				],
			}),
		],
	},
	{
		id: 'certificates',
		name: 'Certificates',
		fields: [
			list('certifications', null, {
				one: 'certificate',
				title: (c) => c.name,
				sub: (c) => c.courses.map((course) => course.name).join(', '),
				blank: () => ({ name: '', courses: [] }),
				fields: [
					text('name', 'Certificate, or who gave the courses', must),
					link('url', 'Link'),
					list('courses', 'Courses', {
						one: 'course',
						title: (c) => c.name,
						blank: () => ({ name: '' }),
						fields: [text('name', 'Course', must), link('url', 'Link')],
					}),
				],
			}),
		],
	},
	{
		id: 'music',
		name: 'Music',
		note: 'Paste a Spotify link and the name and cover fill themselves in. Beats for the short preview are found by themselves when you publish.',
		fields: [
			list('music', null, {
				one: 'song',
				addFirst: true,
				title: (s) => s.name,
				sub: (s) => s.year,
				blank: () => ({
					name: '',
					url: '',
					time: '',
					year: new Date().getFullYear(),
					cover: '',
					fullBeats: false,
					shift: 0,
				}),
				fields: [
					{
						key: 'url',
						label: 'Spotify link',
						type: 'spotify',
						required: true,
					},
					text('name', 'Name', must),
					{
						key: 'cover',
						label: 'Cover',
						type: 'picture',
						folder: 'covers',
						sizes: [['', 320]],
						square: true,
						required: true,
					},
					{ key: 'fullBeats', label: 'Beats for the full song', type: 'beats' },
					text('time', 'Length', {
						...must,
						hint: '3:45',
						shape: /^\d+:\d\d$/,
					}),
					{ key: 'year', label: 'Year', type: 'number', required: true },
					{
						key: 'shift',
						label: 'Move the beats, in milliseconds',
						type: 'number',
						help: 'Only if the skin is off on the full song. Too early: try 100. Too late: try -100.',
					},
				],
			}),
			text('spotifyId', 'Spotify artist id'),
			text('soundcloudId', 'SoundCloud name'),
		],
	},
	{
		id: 'videos',
		name: 'Videos',
		fields: [
			list('videos', null, {
				one: 'video',
				addFirst: true,
				title: (v) => v.name,
				sub: (v) => v.by,
				blank: () => ({ id: '', name: '', by: '' }),
				fields: [
					{ key: 'id', label: 'YouTube link', type: 'youtube', required: true },
					text('name', 'Name', must),
					text('by', 'Small line under it', { hint: 'Remix of ...' }),
				],
			}),
			text('youtubeId', 'YouTube channel name', { hint: '@spirittoy5420' }),
			text('youtubePlaylist', 'YouTube playlist id', {
				help: 'The player goes on to the next video of this playlist.',
			}),
		],
	},
	{
		id: 'graphics',
		name: 'Graphics',
		note: 'Ticked pictures show before "Show all" is pressed. Six of them look best.',
		fields: [
			list('graphics', null, {
				one: 'set',
				title: (g) => g.title,
				sub: (g) => g.items.map((item) => item.name).join(', '),
				blank: () => ({ id: ID(), title: '', description: '', items: [] }),
				fields: [
					text('title', 'Title', must),
					area('description', 'Description', must),
					list('items', 'Pictures', {
						one: 'picture',
						title: (p) => p.name,
						blank: () => ({ file: '', name: '', peek: false }),
						fields: [
							{
								key: 'file',
								label: 'Picture',
								type: 'picture',
								folder: 'graphics',
								sizes: [
									['', 1400],
									['-sm', 720],
								],
								required: true,
							},
							text('name', 'What it shows', must),
							tick('peek', 'Show it from the start'),
						],
					}),
				],
			}),
		],
	},
]

// without the empty lines and spaces that typing leaves behind
export const tidy = (value) => {
	if (typeof value === 'string') return value.trim()
	if (Array.isArray(value)) return value.map(tidy).filter((v) => v !== '')
	if (value && typeof value === 'object') {
		return Object.fromEntries(
			Object.entries(value).map(([key, v]) => [key, tidy(v)])
		)
	}
	return value
}

const empty = (value) =>
	value === undefined ||
	value === null ||
	(Array.isArray(value) ? !value.length : !String(value).trim())

// what is wrong with one field, or nothing
export const problem = (field, item) => {
	const value = item[field.key]
	if (empty(value)) return field.required ? 'This cannot be empty.' : ''
	if (field.type === 'link' && !/^https?:\/\/\S+\.\S+/.test(value)) {
		return 'A link starts with https://'
	}
	if (
		field.type === 'date' &&
		!/^(19|20)\d\d(-(0[1-9]|1[0-2]))?$/.test(value)
	) {
		return 'Write the year with four numbers.'
	}
	if (field.shape && !field.shape.test(value))
		return `Write it like ${field.hint}`
	if (field.key === 'end' && (!item.start || value < item.start)) {
		return 'This is before the start.'
	}
	return ''
}

const LINKS = ['spotify', 'youtube']

// every problem as { section, where, what }
export const problems = (content) => {
	const found = []
	const look = (section, fields, item, where) =>
		fields.forEach((field) => {
			if (field.type === 'list') {
				const links = field.fields.find((f) => LINKS.includes(f.type))
				const seen = links ? item[field.key].map((c) => c[links.key]) : []
				const twice = seen.findIndex((l, i) => l && seen.indexOf(l) !== i)
				if (twice >= 0) {
					found.push({
						section: section.id,
						where: `${section.name}, ${field.title(item[field.key][twice])}`,
						what: `This ${field.one} is there twice.`,
					})
				}
				item[field.key].forEach((child) =>
					look(section, field.fields, child, [
						...where,
						field.title(child) || `new ${field.one}`,
					])
				)
				return
			}
			const what = problem(field, item)
			if (what) {
				found.push({
					section: section.id,
					where: [section.name, ...where, field.label].join(', '),
					what,
				})
			}
		})
	sections.forEach((section) => look(section, section.fields, content, []))
	return found
}

export default sections
