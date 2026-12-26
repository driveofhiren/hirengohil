// Everything the site says is in content.json, which the dashboard at /admin edits
// and the resume PDF is made from (resumePdf.js). This adds what follows from it.
import content from './content.json'
import derive from './derive'

// "See it on the site" in the dashboard shows changes that are not published yet,
// to the person making them only.
const draft = () => {
	try {
		return new URLSearchParams(window.location.search).has('draft')
			? JSON.parse(localStorage.getItem('draft'))
			: null
	} catch (e) {
		return null
	}
}

const mine = draft()

export const isDraft = !!mine

export default derive(mine || content)
