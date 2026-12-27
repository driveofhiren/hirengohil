/* eslint-disable no-restricted-globals */
import listen from '../listen'

self.onmessage = ({ data }) => {
	const { notes } = listen(listen.mono(data.channels, data.rate))
	self.postMessage(notes)
}
