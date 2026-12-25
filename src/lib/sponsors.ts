// The sponsors in the footer of the home pages. The list is kept at cmsfor.app, which gives a few of
// them at a time and moves on every three hours. The home pages are static files, so
// functions/_middleware.ts asks for the list and writes it into the page while it answers: a new list
// shows without a deploy, and no script or picture of another site reaches the visitor.

export interface Sponsor {
	name: string
	/** Where the link goes. It says that the visitor came from this site, and nothing about them. */
	href: string
	/** What it is, in a few words. */
	category: string | null
}

/** The site at cmsfor.app, the same one as the blog. Four at a time: the footer has four columns of links. */
const LIST = "https://cmsfor.app/api/v1/sites/site_be918336a5a3812bd1de/sponsors.json?show=4"
const FRESH_MS = 5 * 60_000
const RETRY_MS = 60_000
const TIMEOUT_MS = 1_500

let held: { until: number; sponsors: readonly Sponsor[] } | undefined

/** The sponsors in an answer of cmsfor. Throws when it is not such an answer, or a link is not https. */
function check(answer: unknown): Sponsor[] {
	const list = (answer as { sponsors?: unknown } | null)?.sponsors
	if (!Array.isArray(list)) throw new Error("no list of sponsors")
	return list.map((item: Partial<Record<keyof Sponsor, unknown>> | null) => {
		const { name, href, category } = item ?? {}
		if (typeof name !== "string" || !name.trim()) throw new Error("a sponsor without a name")
		if (typeof href !== "string" || !href.startsWith("https://") || !URL.canParse(href)) throw new Error(`the link of ${name} is not https`)
		return { name, href, category: typeof category === "string" && category.trim() ? category : null }
	})
}

async function read(last: readonly Sponsor[]): Promise<readonly Sponsor[]> {
	try {
		const answer = await fetch(LIST, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) })
		if (!answer.ok) throw new Error(`status ${answer.status}`)
		held = { until: Date.now() + FRESH_MS, sponsors: check(await answer.json()) }
	} catch (error) {
		console.error("sponsors: cmsfor.app gave no usable list, the last one stays:", error)
		held = { until: Date.now() + RETRY_MS, sponsors: last }
	}
	return held.sponsors
}

/**
 * The sponsors to show now. Never throws, and takes at most a second and a half, only when nothing is held yet:
 * an old list is given at once and refreshed after the answer (`later` is the function's `waitUntil`).
 */
export async function sponsorsNow(later: (work: Promise<unknown>) => void): Promise<readonly Sponsor[]> {
	if (!held) return read([])
	const { until, sponsors } = held
	if (until <= Date.now()) {
		held = { until: Date.now() + RETRY_MS, sponsors } // the visitors of the next seconds do not all ask
		later(read(sponsors))
	}
	return sponsors
}

const escaped = (text: string): string =>
	text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** The items of the footer's list. Its label, place and styles are in components/layout/Footer.astro. */
export function sponsorItems(sponsors: readonly Sponsor[]): string {
	return sponsors
		.map(({ name, href, category }) => `<li><a href="${escaped(href)}" rel="noopener"><span>${escaped(name)}</span>${category ? ` <small>${escaped(category)}</small>` : ""}</a></li>`)
		.join("")
}
