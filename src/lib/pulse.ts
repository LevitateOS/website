// The red line of BLOODLOSS: a flat trace with heartbeats in it, as SVG path data.

/** A beat: where it is, and how tall (1 is an ordinary one). */
export type Beat = readonly [x: number, height: number]

const beat = ([x, height]: Beat, y: number) => {
	const at = (v: number) => (y + v * height).toFixed(1)
	return `L${x - 30} ${y} Q${x - 23} ${at(-7)} ${x - 16} ${y} L${x - 9} ${y} L${x - 6} ${at(5)} L${x} ${at(-30)} L${x + 6} ${at(11)} L${x + 10} ${y} L${x + 18} ${y} Q${x + 27} ${at(-9)} ${x + 36} ${y}`
}

export const trace = (width: number, y: number, beats: readonly Beat[]) => `M0 ${y} ${beats.map((b) => beat(b, y)).join(" ")} L${width} ${y}`

/** The small second beat that a change in the other root makes. */
export const ticks = (y: number, xs: readonly number[]) => xs.map((x) => `M${x} ${y}l4 3l6 -17l6 19l4 -5`).join("")
