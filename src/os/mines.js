// Minesweeper's rules, for a board of SIDE by SIDE. A cell is { mine, near, open, flag }.
export const SIDE = 9
export const MINES = 10

export const around = (i) => {
	const x = i % SIDE
	const y = (i - x) / SIDE
	const cells = []
	for (let dy = -1; dy <= 1; dy += 1) {
		for (let dx = -1; dx <= 1; dx += 1) {
			const nx = x + dx
			const ny = y + dy
			if ((dx || dy) && nx >= 0 && ny >= 0 && nx < SIDE && ny < SIDE) {
				cells.push(ny * SIDE + nx)
			}
		}
	}
	return cells
}

export const blank = () =>
	Array.from({ length: SIDE * SIDE }, () => ({
		mine: false,
		near: 0,
		open: false,
		flag: false,
	}))

// The mines are laid after the first press, so that it is never one of them.
export const lay = (first, random = Math.random) => {
	const board = blank()
	const free = board
		.map((c, i) => i)
		.filter((i) => i !== first && !around(first).includes(i))
	for (let n = 0; n < MINES; n += 1) {
		const [i] = free.splice(Math.floor(random() * free.length), 1)
		board[i].mine = true
	}
	return board.map((c, i) => ({
		...c,
		near: around(i).filter((j) => board[j].mine).length,
	}))
}

export const reveal = (board, start) => {
	const next = board.map((c) => ({ ...c }))
	const todo = [start]
	while (todo.length) {
		const i = todo.pop()
		const cell = next[i]
		if (cell.open || cell.flag) continue
		cell.open = true
		if (!cell.mine && !cell.near) todo.push(...around(i))
	}
	return next
}

export const outcome = (board) => {
	if (board.some((c) => c.open && c.mine)) return 'lost'
	return board.every((c) => c.mine || c.open) ? 'won' : null
}
