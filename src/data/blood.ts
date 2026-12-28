// The pages of Bloodloss and where they are. The order of NAV is the header's.
export const NAV = [
	{ id: "tools", label: "tools", href: "/blood/tools/" },
	{ id: "rust-or-blood", label: "rust or blood", href: "/blood/rust-or-blood/" },
	{ id: "try-it", label: "try it", href: "/blood/try-it/" },
	{ id: "desktop", label: "desktop", href: "/blood/desktop/" },
	{ id: "how-a-tool-wins", label: "how a tool wins", href: "/blood/how-a-tool-wins/" },
	{ id: "log", label: "log", href: "/blood/log/" },
] as const

export type Section = (typeof NAV)[number]["id"]

/** The name, as it is drawn in the tall letters: one word whose 6th and 9th letters are faded, so BLOOD OS shows in it. */
export const NAME = "Bloodloss"
export const NAME_HTML = 'Blood<span class="faded">l</span>os<span class="faded">s</span>'
export const NAME_FADE = 0.55

export const SOURCE = "https://github.com/LevitateOS/blood"
