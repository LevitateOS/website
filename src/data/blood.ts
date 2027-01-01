// The pages of BLOODLOSS and where they are. The order of NAV is the header's.
import { bloodRelease, notesPath } from "../lib/releases"

/** The page of the newest release: its download, how to install it, and what is in it. */
export const RELEASE = notesPath("bloodloss", bloodRelease!.version)

export const NAV = [
	{ id: "desktop", label: "desktop", href: "/bloodloss/desktop/" },
	{ id: "tools", label: "tools", href: "/bloodloss/tools/" },
	{ id: "rust-or-blood", label: "rust or blood", href: "/bloodloss/rust-or-blood/" },
	{ id: "releases", label: "releases", href: RELEASE },
] as const

export type Section = (typeof NAV)[number]["id"]

/** The teaser film and its stills: swap a new cut in here. */
const CUT = 17
export const TEASER = { version: CUT, file: `/photos/blood/teaser-v${CUT}.mp4`, poster: "/photos/blood/eye-closed.webp", posterOpen: "/photos/blood/eye-open.webp" }

/** The film about the tools, on the tools page. A new cut gets a new file name: browsers keep the old file for hours. */
export const TOOLS_FILM = { file: "/photos/blood/tools-v1.mp4", poster: "/photos/blood/tools-film.webp" }

export const SOURCE = "https://github.com/LevitateOS/bloodloss"
