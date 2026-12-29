// The pages of BloodLoss and where they are. The order of NAV is the header's.
export const NAV = [
	{ id: "tools", label: "tools", href: "/bloodloss/tools/" },
	{ id: "rust-or-blood", label: "rust or blood", href: "/bloodloss/rust-or-blood/" },
	{ id: "try-it", label: "try it", href: "/bloodloss/try-it/" },
	{ id: "desktop", label: "desktop", href: "/bloodloss/desktop/" },
	{ id: "how-a-tool-wins", label: "how a tool wins", href: "/bloodloss/how-a-tool-wins/" },
	{ id: "log", label: "log", href: "/bloodloss/log/" },
] as const

export type Section = (typeof NAV)[number]["id"]

/** The teaser film and its stills: swap a new cut in here. */
const CUT = 16
export const TEASER = { version: CUT, file: `/photos/blood/teaser-v${CUT}.mp4`, poster: "/photos/blood/eye-closed.webp", posterOpen: "/photos/blood/eye-open.webp" }

export const SOURCE = "https://github.com/LevitateOS/bloodloss"
