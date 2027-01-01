// The films: one for each system and each tool. A page opens on its film's own scene (FilmHero) and shows moments
// from it further down (FilmMoment).

/** The cut: raise it with a new file, because browsers keep the old one for hours. */
const CUT = 2

interface Film {
	/** What it is called on the play button. */
	name: string
	seconds: number
	/** The second line of the film's headline, and the button. */
	accent: string
	/** The dark wall on the left of the scene, where the words stand. */
	wall: string
}

export const FILMS = {
	levitate: { name: "LevitateOS", seconds: 75, accent: "#c5d7ba", wall: "#15251d" },
	ember: { name: "EmberOS", seconds: 75, accent: "#efb798", wall: "#1c0506" },
	acornoci: { name: "AcornOCI", seconds: 72, accent: "#eac28e", wall: "#1a0e06" },
	acorn: { name: "AcornOS", seconds: 76, accent: "#e9c18b", wall: "#1a0e06" },
	recipe: { name: "Recipe", seconds: 70, accent: "#c7d7ba", wall: "#0d1a12" },
	recab: { name: "recab", seconds: 69, accent: "#ebc38a", wall: "#0a212e" },
	recmcp: { name: "recmcp", seconds: 74, accent: "#e8c38c", wall: "#0e1910" },
	recagent: { name: "recagent", seconds: 78, accent: "#edc28a", wall: "#06222d" },
} as const satisfies Record<string, Film>

export type FilmId = keyof typeof FILMS

export const filmFile = (id: FilmId) => `/films/${id}-v${CUT}.mp4`
export const filmPicture = (id: FilmId, moment?: string) => `/photos/films/${id}${moment ? `-${moment}` : ""}.webp`
/** 75 is "1:15". */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
