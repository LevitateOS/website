// The pages of Blood OS and where they are. The order of NAV is the header's.
export const NAV = [
	{ id: "tools", label: "tools", href: "/blood/tools/" },
	{ id: "rust-or-blood", label: "rust or blood", href: "/blood/rust-or-blood/" },
	{ id: "try-it", label: "try it", href: "/blood/try-it/" },
	{ id: "desktop", label: "desktop", href: "/blood/desktop/" },
	{ id: "how-a-tool-wins", label: "how a tool wins", href: "/blood/how-a-tool-wins/" },
	{ id: "log", label: "log", href: "/blood/log/" },
] as const

export type Section = (typeof NAV)[number]["id"]

export const SOURCE = "https://github.com/LevitateOS/blood"
