// The pages of BloodLoss and where they are. The order of NAV is the header's.
export const NAV = [
	{ id: "tools", label: "tools", href: "/blood/tools/" },
	{ id: "rust-or-blood", label: "rust or blood", href: "/blood/rust-or-blood/" },
	{ id: "try-it", label: "try it", href: "/blood/try-it/" },
	{ id: "desktop", label: "desktop", href: "/blood/desktop/" },
	{ id: "how-a-tool-wins", label: "how a tool wins", href: "/blood/how-a-tool-wins/" },
	{ id: "log", label: "log", href: "/blood/log/" },
] as const

export type Section = (typeof NAV)[number]["id"]

/** The teaser film and its stills: swap a new cut in here. */
const CUT = 15
export const TEASER = { version: CUT, file: `/photos/blood/teaser-v${CUT}.mp4`, poster: "/photos/blood/eye-closed.webp", posterOpen: "/photos/blood/eye-open.webp" }

export const SOURCE = "https://github.com/LevitateOS/blood"
