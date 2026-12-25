import React, { useEffect, useState } from 'react'

// The visitor's own time, for the themes that look like a computer or a phone.
const Clock = () => {
	const [now, setNow] = useState(() => new Date())

	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), 5000)
		return () => clearInterval(timer)
	}, [])

	return (
		<span className="clock" aria-hidden="true">
			<span className="clock-time">
				{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
			</span>
			<span className="clock-day">
				{now.toLocaleDateString([], {
					weekday: 'short',
					month: 'short',
					day: 'numeric',
				})}
			</span>
			<span className="clock-date">{now.toLocaleDateString()}</span>
		</span>
	)
}

export default Clock
