import Explorer from './Explorer'
import {
	Mail,
	Mines,
	Photo,
	Player,
	Project,
	Prompt,
	Readme,
	Skills,
	Stop,
	Video,
	Welcome,
} from './programs'

// What a window shows, and its first size.
const APPS = {
	folder: [Explorer, 860, 560],
	stop: [Stop, 640, 560],
	project: [Project, 600, 460],
	photo: [Photo, 640, 640],
	video: [Video, 800, 482],
	welcome: [Welcome, 680, 480],
	skills: [Skills, 520, 580],
	player: [Player, 900, 610],
	mail: [Mail, 640, 520],
	readme: [Readme, 560, 480],
	prompt: [Prompt, 680, 420],
	mines: [Mines, 330, 500],
}

// 'stop:accenture' to what the window needs
const describe = (spec, { files, data }) => {
	const [kind, ...rest] = spec.split(':')
	const arg = rest.join(':')
	const [View, w, h] = APPS[kind]
	const own = {
		folder: () => files.folders[arg],
		stop: () => {
			const item = files.folders.journey.items.find((i) => i.id === arg)
			return item && { ...item, name: item.stop.org }
		},
		project: () => files.folders.projects.items.find((i) => i.id === arg),
		photo: () => files.folders.graphics.items.find((i) => i.id === arg),
		video: () => files.folders.videos.items.find((i) => i.id === arg),
	}[kind]
	const { name, icon, letter, stop } = own ? own() : files.apps[kind]
	return { View, arg, size: [w, h], name, look: { icon, letter, stop } }
}

export default describe
