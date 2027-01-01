// The films: one for each system and each tool. A page opens on its film's own scene (FilmHero) and shows moments
// from it further down (FilmMoment).

/** The cut: raise it with a new file, because browsers keep the old one for hours. */
const CUT = 1

interface Film {
	/** What it is called on the play button. */
	name: string
	seconds: number
	/** The side of the picture that is empty, where the headline stands. */
	side: "left" | "right"
	/** The picture starts early: the words keep to a narrower column. */
	narrow?: boolean
	/** The letters on the picture: dark on a day scene, light on a night scene. */
	ink: "dark" | "light"
	/** The second line of the headline and the button, and the letters on that button. */
	accent: string
	onAccent: string
	/** The colour of the wall behind the letters. */
	wall: string
}

const GREEN = { ink: "dark", accent: "#1b5834", onAccent: "#ffffff" } as const
const AUTUMN = { ink: "dark", accent: "#8a3d12", onAccent: "#ffffff" } as const

export const FILMS = {
	levitate: { name: "LevitateOS", seconds: 75, side: "right", wall: "#b4d6ad", ...GREEN },
	ember: { name: "EmberOS", seconds: 73, side: "left", ink: "light", accent: "#f7c6a3", onAccent: "#35090c", wall: "#7d1518" },
	acornoci: { name: "AcornOCI", seconds: 77, side: "left", wall: "#f8ead0", ...AUTUMN },
	acorn: { name: "AcornOS", seconds: 73, side: "left", wall: "#f6e3bd", ...AUTUMN },
	recipe: { name: "Recipe", seconds: 69, side: "left", wall: "#f5ebd0", ...GREEN },
	recab: { name: "recab", seconds: 67, side: "left", narrow: true, wall: "#f5ebd0", ...GREEN },
	recmcp: { name: "recmcp", seconds: 72, side: "left", wall: "#f3dfb8", ...GREEN },
	recagent: { name: "recagent", seconds: 70, side: "left", ink: "light", accent: "#b7e0a5", onAccent: "#0b2a20", wall: "#0d5f68" },
} as const satisfies Record<string, Film>

export type FilmId = keyof typeof FILMS

export const filmFile = (id: FilmId) => `/films/${id}-v${CUT}.mp4`
export const filmPicture = (id: FilmId, moment?: string) => `/photos/films/${id}${moment ? `-${moment}` : ""}.webp`
/** 75 is "1:15". */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
