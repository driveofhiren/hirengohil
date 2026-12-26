const WORDS =
	'zero one two three four five six seven eight nine ten eleven twelve'.split(
		' '
	)

const inWords = (n) => WORDS[n] || String(n)

export default inWords
