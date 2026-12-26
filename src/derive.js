// Shared by the site and by the script that makes the resume, so no import here.
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

// '2024-05' or '2024'
const say = (date) => {
	const [year, month] = date.split('-')
	return month ? `${MONTHS[month - 1]} ${year}` : year
}

const period = ({ start, end }) =>
	start ? `${say(start)} – ${end ? say(end) : 'Present'}` : ''

// in years, for the themes that draw time to scale
const from = (date) => {
	const [year, month = 1] = date.split('-').map(Number)
	return year + (month - 1) / 12
}
const to = (date) => {
	const [year, month = 12] = date.split('-').map(Number)
	return year + month / 12
}

// The themes draw ten bars, notes and colours, one for each stop.
const STOPS = 10

const derive = (content, today = new Date()) => {
	const next = today.getFullYear() + 1
	const jobs = content.journey
		.map((job) => ({
			...job,
			when: period(job),
			year: Number(job.start.slice(0, 4)),
			from: Number(from(job.start).toFixed(2)),
			to: job.end ? Number(to(job.end).toFixed(2)) : next,
			short: job.short || job.org,
			brief: job.brief || job.title.toLowerCase(),
			code: job.code || job.place.slice(0, 3).toUpperCase(),
		}))
		.sort((a, b) => a.from - b.from)
	return {
		...content,
		cv: '/Hiren-Gohil-Resume.pdf',
		jobs,
		journey: jobs.filter((job) => job.site).slice(-STOPS),
		portfolio: content.portfolio.map((p) => ({ ...p, when: period(p) })),
		music: content.music.map((song, i) => ({
			...song,
			id: `${i}-${song.url}`,
		})),
	}
}

module.exports = derive
