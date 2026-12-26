import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import { TextEncoder, TextDecoder } from 'util'
import Admin from './Admin'
import content from '../content.json'

jest.mock('./media', () => ({}))

let root
let sent

const base64 = (text) => Buffer.from(text).toString('base64')

beforeEach(() => {
	global.TextDecoder = TextDecoder
	global.TextEncoder = TextEncoder
	sessionStorage.clear()
	localStorage.clear()
	window.scrollTo = jest.fn()
	sent = []
	global.fetch = jest.fn(async (url, { method, headers, body }) => {
		const path = url.split('/hirengohil')[1]
		const answer = (o, status = 200) => ({
			ok: status === 200,
			status,
			json: async () => o,
		})
		const key = headers.Authorization
		if (!/good|read/.test(key)) return answer({}, 401)
		if (/read/.test(key) && method !== 'GET') return answer({}, 403)
		if (method !== 'GET') sent.push([path, JSON.parse(body)])
		if (path.startsWith('/contents')) {
			return answer({ sha: 'v1', content: base64(JSON.stringify(content)) })
		}
		return answer({ object: { sha: 'c1' }, tree: [], sha: 'made' })
	})
	root = document.createElement('div')
	document.body.appendChild(root)
	act(() => {
		ReactDOM.render(<Admin />, root)
	})
})

afterEach(() => {
	ReactDOM.unmountComponentAtNode(root)
	root.remove()
})

const button = (text) =>
	[...root.querySelectorAll('button')].find((b) => b.textContent.includes(text))
const click = (el) =>
	act(async () => {
		el.click()
		await new Promise((done) => setTimeout(done, 20))
	})
const type = (el, text) =>
	act(async () => {
		const proto =
			el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement
		Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, text)
		el.dispatchEvent(new Event('input', { bubbles: true }))
	})
const says = () => root.querySelector('[role="status"]').textContent

it('does not open with a wrong key, and does not keep it', async () => {
	await type(root.querySelector('#a-key'), 'bad')
	await click(button('Open'))
	expect(says()).toContain('does not know this key')
	expect(root.querySelector('.a-shell')).toBeNull()
	expect(sessionStorage).toHaveLength(0)
	expect(localStorage).toHaveLength(0)
})

it('does not open with a key that can only read', async () => {
	await type(root.querySelector('#a-key'), 'read')
	await click(button('Open'))
	expect(says()).toContain('Contents: Read and write')
	expect(root.querySelector('.a-shell')).toBeNull()
	expect(sessionStorage).toHaveLength(0)
})

it('says whether you are signed in', async () => {
	const badge = () => root.querySelector('.a-badge').textContent
	await click(button('Just look around'))
	expect(badge()).toContain('Just looking')
	await click(button('Sign in'))
	await type(root.querySelector('#a-key'), 'good')
	await click(button('Open'))
	expect(badge()).toBe('Signed in. Publish changes your live site')
	expect(button('Sign out')).toBeTruthy()
})

it('publishes a changed skill as one commit', async () => {
	await type(root.querySelector('#a-key'), 'good')
	await click(button('Open'))
	expect(localStorage).toHaveLength(0)
	expect(button('Publish').disabled).toBe(true)
	sent.length = 0 // the check of the key

	await click(button('Skills'))
	await click(button(content.skills[0].group))
	const box = root.querySelector('textarea')
	await type(box, `${box.value}\n Solution design \n\n`)
	expect(says()).toBe('Changed: Skills')
	await click(button('Publish'))
	expect(says()).toContain('Published')

	const [blob, tree, commit, ref] = sent
	const saved = JSON.parse(blob[1].content)
	expect(saved.skills[0].items).toEqual([
		...content.skills[0].items,
		'Solution design',
	])
	expect({ ...saved, skills: 0 }).toEqual({ ...content, skills: 0 })
	expect(tree[1].tree.map((f) => f.path)).toEqual(['src/content.json'])
	expect(commit[1].message).toBe('Update skills')
	expect(ref[0]).toBe('/git/refs/heads/main')
})

it('does not publish a job without a company', async () => {
	await type(root.querySelector('#a-key'), 'good')
	await click(button('Open'))
	await click(button('Jobs and studies'))
	await click(button('Add a job'))
	sent.length = 0
	await click(button('Publish'))
	expect(says()).toContain('cannot be empty')
	expect(sent).toEqual([])
})
