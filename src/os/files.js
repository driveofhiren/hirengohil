// The computer's folders, made from content.json. An item opens a window ("open") or a
// page of its own ("url").
const KINDS = {
	work: 'Work',
	freelance: 'Freelance',
	volunteer: 'Volunteer work',
	study: 'Education',
}

const files = (data) => {
	const stops = [...data.journey].reverse().map((stop) => ({
		id: stop.id,
		name: `${stop.org}, ${stop.brief}`,
		type: KINDS[stop.kind],
		date: stop.when,
		icon: 'page',
		stop,
		open: `stop:${stop.id}`,
	}))
	const projects = data.portfolio.map((p) => ({
		id: p.name,
		name: p.name,
		type: p.url ? 'Project, online' : 'Project',
		date: p.when,
		icon: 'app',
		letter: p.name[0],
		open: `project:${p.name}`,
	}))
	const images = data.graphics.flatMap((set) =>
		set.items.map((item) => ({
			id: item.file,
			name: item.name,
			type: set.title,
			icon: 'image',
			picture: `${process.env.PUBLIC_URL}/images/graphics/${item.file}-sm.webp`,
			open: `photo:${item.file}`,
		}))
	)
	const videos = data.videos.map((v) => ({
		id: v.id,
		name: v.name,
		type: 'Video',
		icon: 'video',
		picture: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`,
		open: `video:${v.id}`,
	}))
	// the ones that can be opened
	const certificates = data.certifications
		.flatMap((c) => [
			{
				id: c.name,
				name: c.name,
				type: 'Certificate',
				icon: 'certificate',
				url: c.url,
			},
			...c.courses.map((course) => ({
				id: `${c.name} ${course.name}`,
				name: course.name,
				type: c.name,
				icon: 'certificate',
				url: course.url,
			})),
		])
		.filter((c) => c.url)

	const apps = {
		welcome: { name: 'Welcome', icon: 'user' },
		skills: { name: 'Skills', icon: 'gear' },
		player: { name: 'Media player', icon: 'music' },
		mail: { name: 'Contact me', icon: 'mail' },
		readme: { name: 'Read me', icon: 'text' },
		mines: { name: 'Minesweeper', icon: 'mine' },
		prompt: { name: 'Command prompt', icon: 'prompt' },
	}
	const app = (id) => ({ id, type: 'Program', open: id, ...apps[id] })
	const resume = {
		id: 'resume',
		name: 'Resume.pdf',
		type: 'PDF, the full resume',
		icon: 'pdf',
		url: data.cv,
	}

	const folders = {
		computer: { name: 'Computer', icon: 'computer' },
		journey: {
			name: 'My journey',
			icon: 'folder',
			view: 'details',
			items: stops,
		},
		projects: { name: 'Projects', icon: 'folder', items: projects },
		graphics: {
			name: 'Graphics',
			icon: 'folder',
			view: 'pictures',
			items: images,
		},
		videos: { name: 'Videos', icon: 'folder', view: 'pictures', items: videos },
		certificates: {
			name: 'Certificates',
			icon: 'folder',
			view: 'details',
			items: certificates,
		},
		bin: {
			name: 'Recycle Bin',
			icon: 'bin',
			items: [
				{
					id: 'crash',
					name: 'Do not open.exe',
					type: 'You have been warned',
					icon: 'app',
					letter: '!',
					open: 'crash',
				},
			],
		},
	}
	const folder = (id) => ({
		id,
		type: 'Folder',
		name: folders[id].name,
		icon: folders[id].icon,
		open: `folder:${id}`,
	})
	folders.computer.items = [
		folder('journey'),
		folder('projects'),
		app('skills'),
		folder('graphics'),
		folder('videos'),
		folder('certificates'),
		app('player'),
		app('mail'),
		resume,
	]

	const links = data.socialLinks.map((l) => ({
		id: l.url,
		name: l.label,
		type: 'Link',
		social: l.icon,
		url: l.url,
	}))

	const desk = [
		folder('computer'),
		folder('journey'),
		folder('projects'),
		app('skills'),
		resume,
		app('mail'),
		app('player'),
		folder('graphics'),
		folder('videos'),
		app('readme'),
		app('mines'),
		app('prompt'),
		folder('bin'),
	]

	return {
		folders,
		apps,
		desk,
		places: [
			'computer',
			'journey',
			'projects',
			'graphics',
			'videos',
			'certificates',
		].map(folder),
		programs: [
			app('welcome'),
			folder('journey'),
			folder('projects'),
			app('skills'),
			app('player'),
			app('mail'),
			app('mines'),
			app('prompt'),
		],
		more: [
			folder('computer'),
			folder('graphics'),
			folder('videos'),
			folder('certificates'),
			app('readme'),
			resume,
			...links.slice(0, 2),
		],
		links,
		// what the search in the Start menu looks through
		all: [
			app('welcome'),
			...desk,
			folder('certificates'),
			...stops,
			...projects,
			...data.skills.map((s) => ({
				id: `skill-${s.group}`,
				name: s.group,
				type: 'Skills',
				icon: 'gear',
				words: s.items.join(' '),
				open: 'skills',
			})),
			...images,
			...videos,
			...certificates,
			...links,
		],
	}
}

export default files

export const search = (all, text) => {
	const words = text.toLowerCase().split(/\s+/).filter(Boolean)
	if (!words.length) return []
	const hit = (item) => {
		const name = item.name.toLowerCase()
		const rest = [
			name,
			item.type,
			item.words,
			item.stop?.title,
			item.stop?.place,
		]
			.join(' ')
			.toLowerCase()
		if (!words.every((w) => rest.includes(w))) return 0
		return name.startsWith(words[0]) ? 3 : name.includes(words[0]) ? 2 : 1
	}
	return all
		.map((item) => [hit(item), item])
		.filter(([n]) => n)
		.sort((a, b) => b[0] - a[0])
		.slice(0, 8)
		.map(([, item]) => item)
}
