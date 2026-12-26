// Lays out the resume from content.json. One column and real text, so that the
// software companies sort resumes with can read it. Used by scripts/site.js for
// the site, and by the dashboard to show it before it is published.
const PAGE = [612, 792] // US letter, in points
const MARGIN = 40
const SIZE = 10
const LINE = 12.2
const INK = [0.13, 0.13, 0.16]
const BLUE = [0.1, 0.3, 0.55]
const WIDTH = PAGE[0] - MARGIN * 2

const KINDS = [
	['Professional Experience', ['work', 'freelance']],
	['Volunteer Experience', ['volunteer']],
]

const host = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
const newest = (a, b) => b.to - a.to || b.from - a.from

// lib is { PDFDocument, PDFString, rgb } of pdf-lib, fontkit is its font reader, and
// fonts are the files { regular, bold }. data is what derive.js gives.
const resumePdf = async (data, { lib, fontkit, fonts }) => {
	const doc = await lib.PDFDocument.create()
	doc.registerFontkit(fontkit)
	const regular = await doc.embedFont(fonts.regular)
	const bold = await doc.embedFont(fonts.bold)
	const color = (c) => lib.rgb(...c)
	doc.setTitle(`${data.name} - Resume`)
	doc.setAuthor(data.name)
	doc.setSubject(data.headline)
	doc.setKeywords(data.targetRoles)
	doc.setLanguage('en-CA')

	let page
	let y
	const turn = () => {
		page = doc.addPage(PAGE)
		y = PAGE[1] - MARGIN
	}
	turn()
	// starts a new page unless this much still fits
	const room = (height) => y - height < MARGIN && turn()

	const link = (url, x, base, width, size) => {
		const annotation = doc.context.obj({
			Type: 'Annot',
			Subtype: 'Link',
			Rect: [x, base - 2, x + width, base + size - 1],
			Border: [0, 0, 0],
			A: { Type: 'Action', S: 'URI', URI: lib.PDFString.of(encodeURI(url)) },
		})
		page.node.addAnnot(doc.context.register(annotation))
	}

	// parts: [{ text, bold, url }] become lines of words
	const wrap = (parts, width, size) => {
		const lines = [[]]
		let used = 0
		parts.forEach((part) => {
			const font = part.bold ? bold : regular
			part.text.split(/(?<=\s)/).forEach((word) => {
				if (used + font.widthOfTextAtSize(word.trimEnd(), size) > width) {
					lines.push([])
					used = 0
				}
				const line = lines[lines.length - 1]
				const last = line[line.length - 1]
				if (last && last.part === part) last.text += word
				else line.push({ part, font, text: word })
				used += font.widthOfTextAtSize(word, size)
			})
		})
		return lines
	}

	const write = (parts, options = {}) => {
		const { indent = 0, size = SIZE, line = LINE, center, bullet } = options
		const lines = wrap(parts, WIDTH - indent, size)
		lines.forEach((words, n) => {
			room(line)
			y -= line
			const wide = words.reduce(
				(sum, w) => sum + w.font.widthOfTextAtSize(w.text, size),
				0
			)
			let x = MARGIN + (center ? (WIDTH - wide) / 2 : indent)
			if (bullet && n === 0) {
				const at = { x: x - 10, y, size, font: regular, color: color(INK) }
				page.drawText('•', at)
			}
			words.forEach(({ part, font, text }) => {
				const width = font.widthOfTextAtSize(text, size)
				const shade = color(part.color || (part.url ? BLUE : INK))
				page.drawText(text, { x, y, size, font, color: shade })
				if (part.url) link(part.url, x, y, width, size)
				x += width
			})
		})
	}

	const heading = (text, next = 40) => {
		// a heading stays with what it is about
		room(next + 24)
		y -= 9
		write([{ text, bold: true, color: BLUE }], { size: 13, line: 14 })
		y -= 3
		page.drawLine({
			start: { x: MARGIN, y },
			end: { x: PAGE[0] - MARGIN, y },
			thickness: 0.7,
			color: color(BLUE),
		})
		y -= 1
	}

	const joined = (list) =>
		list.flatMap((part, i) => (i ? [{ text: ' | ' }, part] : [part]))

	write([{ text: data.name, bold: true }], { size: 22, line: 22, center: true })
	y -= 2
	write([{ text: data.headline, bold: true, color: BLUE }], {
		size: 11.5,
		line: 15,
		center: true,
	})
	write(
		joined([
			{ text: data.location },
			{ text: data.phone, url: `tel:${data.phone.replace(/[^+\d]/g, '')}` },
			{ text: data.email, url: `mailto:${data.email}` },
		]),
		{ center: true }
	)
	const profiles = data.socialLinks
		.filter(({ icon }) => icon === 'linkedin' || icon === 'github')
		.map(({ url }) => url)
	write(
		joined(
			[data.website, ...profiles].map((url) => ({ text: host(url), url }))
		),
		{ center: true }
	)

	heading('Summary')
	write([{ text: data.summary }])
	if (data.targetRoles.length) {
		y -= 2
		write([
			{ text: 'Target roles: ', bold: true },
			{ text: data.targetRoles.join(', ') },
		])
	}

	heading('Skills')
	const skills = data.skills.filter((s) => s.resume)
	skills.forEach(({ group, items }) => {
		write([{ text: `${group}: `, bold: true }, { text: items.join(', ') }])
	})

	KINDS.forEach(([title, kinds]) => {
		const jobs = data.jobs
			.filter((job) => job.resume && kinds.includes(job.kind))
			.sort(newest)
		if (jobs.length) heading(title, 60)
		jobs.forEach((job) => {
			room(LINE * 4)
			y -= 3
			write([{ text: job.resumeTitle || job.title, bold: true }])
			write(
				joined(
					[job.legalName || job.org, job.place, job.when].map((text) => ({
						text,
					}))
				)
			)
			const points = job.resumePoints?.length ? job.resumePoints : job.points
			points.forEach((text) => write([{ text }], { indent: 14, bullet: true }))
		})
	})

	const projects = data.portfolio.filter((p) => p.resume)
	if (projects.length) heading('Projects')
	projects.forEach((p) => {
		// addresses that only a computer could love are left out
		const tech = p.tech ? ` ${p.tech}.` : ''
		const short = p.url && !/\d{6}/.test(p.url) && host(p.url)
		write(
			[
				{ text: p.name, bold: true, ...(p.url && { url: p.url }) },
				...(short ? [{ text: ` (${short})`, url: p.url }] : []),
				{ text: `${p.when ? ` | ${p.when}` : ''}: ` },
				{ text: p.resumeText || `${p.description}${tech}` },
			],
			{ indent: 14, bullet: true }
		)
	})

	const studies = data.jobs
		.filter((job) => job.resume && job.kind === 'study')
		.sort(newest)
	if (studies.length) heading('Education')
	studies.forEach((s) => {
		room(LINE * 2)
		write([{ text: s.title, bold: true }])
		write(joined([s.org, s.place, s.when].map((text) => ({ text }))))
	})

	if (data.certifications.length) heading('Certifications')
	data.certifications.forEach((c) => {
		const courses = c.courses.map((course) => course.name).join('; ')
		write(
			[
				{ text: c.name, bold: true, ...(c.url && { url: c.url }) },
				...(courses ? [{ text: `: ${courses}` }] : []),
			],
			{ indent: 14, bullet: true }
		)
	})

	return doc.save()
}

module.exports = resumePdf
