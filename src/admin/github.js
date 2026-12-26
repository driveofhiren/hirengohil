// The site's content lives in its GitHub repository. Publishing is one commit there,
// and Vercel builds the site from it.
const REPO = 'driveofhiren/hirengohil'
export const BRANCH = process.env.REACT_APP_BRANCH || 'main'
export const CONTENT = 'src/content.json'

// opens GitHub's form for a key that can change the files of one repository
export const KEY_PAGE = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams(
	{
		name: 'Portfolio dashboard',
		description: 'Lets the dashboard at /admin change my site',
		target_name: REPO.split('/')[0],
		expires_in: '365',
		contents: 'write',
	}
)}`

const SAYS = {
	401: 'GitHub does not know this key. It may have a letter missing, or be too old.',
	403: 'This key cannot change the site. It needs "Contents: Read and write" for the hirengohil repository.',
	404: 'This key cannot see the site. Pick the hirengohil repository when you make it.',
	409: 'The site was changed somewhere else in the meantime. Try again.',
	422: 'The site was changed somewhere else in the meantime. Try again.',
}

const call = async (key, path, body, method = body ? 'POST' : 'GET') => {
	let answer
	try {
		answer = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
			method,
			cache: 'no-store',
			headers: {
				Accept: 'application/vnd.github+json',
				...(key && { Authorization: `Bearer ${key}` }),
			},
			body: body && JSON.stringify(body),
		})
	} catch (e) {
		throw new Error('GitHub could not be reached. Is the internet on?')
	}
	if (!answer.ok) {
		throw new Error(
			SAYS[answer.status] || `GitHub answered with error ${answer.status}.`
		)
	}
	return answer.json()
}

const readText = (base64) =>
	new TextDecoder().decode(
		Uint8Array.from(atob(base64.replace(/\s/g, '')), (c) => c.charCodeAt(0))
	)

const contentAt = (key, ref) =>
	call(key, `/contents/${CONTENT}?ref=${encodeURIComponent(ref)}`)

// -> { content, version }
export const load = async (key) => {
	const file = await contentAt(key, BRANCH)
	return { content: JSON.parse(readText(file.content)), version: file.sha }
}

// Any key can read a public repository. This one has to be able to write too, so it
// leaves a scrap of text there that belongs to no version of the site.
export const checkKey = (key) =>
	call(key, '/git/blobs', { content: 'key check', encoding: 'utf-8' })

// files: { path: { text } or { base64 } }, all in one commit
export const publish = async (key, { files, message, version }) => {
	const head = (await call(key, `/git/ref/heads/${BRANCH}`)).object.sha
	const now = await contentAt(key, head)
	if (now.sha !== version) {
		throw new Error(
			'The site was changed somewhere else since you opened this page. Reload it, then make your changes again.'
		)
	}
	const tree = await Promise.all(
		Object.entries(files).map(async ([path, { text, base64 }]) => {
			const { sha } = await call(key, '/git/blobs', {
				content: text === undefined ? base64 : text,
				encoding: text === undefined ? 'base64' : 'utf-8',
			})
			return { path, mode: '100644', type: 'blob', sha }
		})
	)
	const { tree: base } = await call(key, `/git/commits/${head}`)
	const made = await call(key, '/git/trees', { base_tree: base.sha, tree })
	const commit = await call(key, '/git/commits', {
		message,
		tree: made.sha,
		parents: [head],
	})
	await call(key, `/git/refs/heads/${BRANCH}`, { sha: commit.sha }, 'PATCH')
	return {
		commit: commit.sha,
		version: made.tree.find((f) => f.path === CONTENT)?.sha,
	}
}

// { state: 'pending', 'success' or 'failure', url }. Anyone may ask, so it goes
// without the key. Every preview has an address of its own.
export const buildState = async (commit) => {
	const { state } = await call(null, `/commits/${commit}/status`)
	if (state !== 'success' || BRANCH === 'main') return { state, url: '/' }
	const [made] = await call(null, `/deployments?sha=${commit}`)
	const [last] = await call(null, `/deployments/${made.id}/statuses`)
	return { state, url: last.environment_url }
}
