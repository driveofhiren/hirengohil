import { readFileSync } from 'fs'
import content from './content.json'
import derive from './derive'
import resumePdf from './resumePdf'
import { problems, tidy } from './admin/sections'

const copy = () => JSON.parse(JSON.stringify(content))

it('has nothing missing or misspelt that the dashboard would refuse', () => {
	expect(problems(content)).toEqual([])
	// so publishing changes only what was changed
	expect(tidy(content)).toEqual(content)
})

it('says what is wrong, and where', () => {
	const bad = copy()
	bad.journey[0].org = ' '
	bad.journey[1].end = '2010-01'
	bad.portfolio[1].url = 'example.com'
	bad.music.push(bad.music[0])
	expect(problems(tidy(bad)).map((p) => p.what)).toEqual([
		'This cannot be empty.',
		'This is before the start.',
		'A link starts with https://',
		'This song is there twice.',
	])
})

it('works out the dates, the order and the ten stops', () => {
	const more = copy()
	more.journey.unshift({
		id: 'new',
		kind: 'work',
		title: 'Forward Deployed Engineer',
		org: 'Somewhere',
		place: 'Toronto, ON',
		start: '2027-02',
		end: '',
		line: 'New.',
		points: [],
		site: true,
	})
	const data = derive(more, new Date(2027, 2, 1))
	expect(data.jobs).toHaveLength(content.journey.length + 1)
	expect(data.journey).toHaveLength(10)
	const last = data.journey[9]
	expect(last.when).toBe('Feb 2027 – Present')
	expect(last).toMatchObject({ year: 2027, to: 2028, short: 'Somewhere' })
	expect(data.jobs[0].when).toBe('Mar 2014 – Jun 2014')
	expect(data.jobs.find((j) => j.id === 'freelance').when).toBe(
		'2021 – Present'
	)
})

it('lays out the resume', async () => {
	const texts = []
	const pages = []
	const page = () => ({
		drawText: (text) => texts.push(text),
		drawLine: () => {},
		node: { addAnnot: () => {} },
	})
	const doc = {
		registerFontkit: () => {},
		embedFont: async () => ({
			widthOfTextAtSize: (text, size) => text.length * size * 0.47,
		}),
		setTitle: () => {},
		setAuthor: () => {},
		setSubject: () => {},
		setKeywords: () => {},
		setLanguage: () => {},
		addPage: () => {
			pages.push(1)
			return page()
		},
		context: { obj: (o) => o, register: () => {} },
		save: async () => 'saved',
	}
	const lib = {
		PDFDocument: { create: async () => doc },
		PDFString: { of: (s) => s },
		rgb: () => {},
	}
	const data = derive(content)
	expect(await resumePdf(data, { lib, fonts: {} })).toBe('saved')
	expect(pages.length).toBeLessThan(4)
	const all = texts.join(' ').replace(/\s+/g, ' ')
	const has = (text) => expect(all).toContain(text)
	const hasNot = (text) => expect(all).not.toContain(text)
	data.jobs.forEach((job) => {
		const title = job.resumeTitle || job.title
		if (job.resume) has(title)
		// a part of another title is fine
		else expect(texts).not.toContain(title)
	})
	data.skills.forEach((s) => (s.resume ? has : hasNot)(`${s.group}:`))
	data.targetRoles.forEach(has)
	data.portfolio.filter((p) => p.resume).forEach((p) => has(p.name))
	data.certifications.forEach((c) => has(c.name))
})

it('has fonts for the resume', () => {
	;['Regular', 'Bold'].forEach((name) =>
		expect(
			readFileSync(`public/fonts/ResumeSans-${name}.ttf`).length
		).toBeGreaterThan(10000)
	)
})
