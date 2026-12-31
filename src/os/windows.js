// The window manager: which windows there are, where they stand and which is on top.
// A window is { id, spec, x, y, w, h, zone, min, phase }.
// "spec" says what it shows, such as 'mail' or 'stop:accenture' (apps.js).
// "zone" is the part of the desk that a snapped window fills, as fractions
// [x, y, w, h], so it still fits when the screen changes. "phase" is 'close' or
// 'min' while the window plays its way out.
export const FULL = [0, 0, 1, 1]

export const none = { list: [], order: [], next: 1 }

const change = (state, id, by) => ({
	...state,
	list: state.list.map((w) => (w.id === id ? { ...w, ...by } : w)),
})

const raise = (state, id) => ({
	...state,
	order: [...state.order.filter((o) => o !== id), id],
})

const lower = (state, id) => ({
	...state,
	order: [id, ...state.order.filter((o) => o !== id)],
})

// the window on top that is not on its way out
export const onTop = ({ list, order }) => {
	const up = order.filter((id) => {
		const w = list.find((x) => x.id === id)
		return !w.min && !w.phase
	})
	return up[up.length - 1]
}

const windows = (state, action) => {
	const { type, id } = action
	switch (type) {
		case 'open': {
			const same = state.list.find((w) => w.spec === action.spec)
			if (same) {
				return raise(
					change(state, same.id, { min: false, phase: undefined }),
					same.id
				)
			}
			const { spec, size, desk } = action
			const w = Math.min(size[0], desk.w - 16)
			const h = Math.min(size[1], desk.h - 16)
			// each new one a little lower and to the right, like the real ones
			const step = ((state.next - 1) % 6) * 28
			const x = Math.max(8, Math.min((desk.w - w) / 2 + step, desk.w - w - 8))
			const y = Math.max(8, Math.min((desk.h - h) / 3 + step, desk.h - h - 8))
			const win = { id: state.next, spec, x, y, w, h, zone: null, min: false }
			return {
				list: [...state.list, win],
				order: [...state.order, win.id],
				next: state.next + 1,
			}
		}
		case 'focus':
			return raise(change(state, id, { min: false, phase: undefined }), id)
		case 'back':
			return lower(state, id)
		case 'leave':
			return change(state, id, { phase: action.phase })
		case 'left': {
			const win = state.list.find((w) => w.id === id)
			if (!win?.phase) return state
			if (win.phase === 'min') {
				return change(lower(state, id), id, { min: true, phase: undefined })
			}
			return {
				...state,
				list: state.list.filter((w) => w.id !== id),
				order: state.order.filter((o) => o !== id),
			}
		}
		case 'place':
			return change(state, id, action.to)
		// the same window, showing something else
		case 'become': {
			const other = state.list.find((w) => w.spec === action.spec)
			if (other && other.id !== id) {
				return raise(
					change(change(state, id, { phase: 'close' }), other.id, {
						min: false,
					}),
					other.id
				)
			}
			return change(state, id, { spec: action.spec })
		}
		// show the desktop
		case 'clear':
			return {
				...state,
				list: state.list.map((w) => (w.min ? w : { ...w, phase: 'min' })),
			}
		case 'reset':
			return { ...none, next: state.next }
		default:
			return state
	}
}

export default windows

// Where a window stands on a desk of this size.
export const placeOf = (win, desk, full) => {
	const zone = full ? FULL : win.zone
	if (zone) {
		return {
			x: Math.round(zone[0] * desk.w),
			y: Math.round(zone[1] * desk.h),
			w: Math.round(zone[2] * desk.w),
			h: Math.round(zone[3] * desk.h),
		}
	}
	// its title bar can always be reached
	return {
		x: Math.max(110 - win.w, Math.min(win.x, desk.w - 80)),
		y: Math.max(0, Math.min(win.y, desk.h - 32)),
		w: win.w,
		h: win.h,
	}
}

// Where a window goes when it is dropped at the edge of the desk.
export const zoneAt = (x, y, desk, { snap, quarters }) => {
	if (!snap) return null
	const left = x <= 6
	const right = x >= desk.w - 6
	if (quarters && (left || right)) {
		const side = left ? 0 : 0.5
		if (y < desk.h * 0.15) return [side, 0, 0.5, 0.5]
		if (y > desk.h * 0.85) return [side, 0.5, 0.5, 0.5]
	}
	if (left) return [0, 0, 0.5, 1]
	if (right) return [0.5, 0, 0.5, 1]
	return y <= 4 ? FULL : null
}
