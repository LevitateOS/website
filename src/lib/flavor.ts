// The site's flavours, one per operating system: LevitateOS, AcornOS and EmberOS. A page's flavour is
// fixed by its URL: LevitateOS pages live at the root, AcornOS pages under /acorn, EmberOS pages under
// /ember. This file is the one place that knows the prefixes. What a person can get of each system
// (AcornOS comes as a desktop and as a container) is src/lib/editions.ts.
import { DISTROS, type DistroId } from "@levitate/docs-content/distros"
import { FEATURES } from "./features"

export type { DistroId }

const PREFIX: Record<DistroId, string> = { levitate: "", acorn: "/acorn", ember: "/ember" }

/** The order the site names the systems in. */
const ORDER: readonly DistroId[] = ["levitate", "acorn", "ember"]

/** Whether a flavour is built and linked. EmberOS stays behind its feature flag. */
export function flavorEnabled(distro: DistroId): boolean {
	return distro !== "ember" || FEATURES.ember
}

/** The enabled flavours, in the site's order. */
export const FLAVORS = ORDER.filter(flavorEnabled).map((id) => DISTROS.find((d) => d.id === id)!)

export const DEFAULT_DISTRO: DistroId = "levitate"

export function distroName(distro: DistroId): string {
	return DISTROS.find((d) => d.id === distro)!.osName
}

/** "AcornOS and EmberOS"; "LevitateOS, AcornOS and EmberOS". */
export function andList(items: readonly string[], word = "and"): string {
	const last = items.at(-1) ?? ""
	return items.length > 1 ? `${items.slice(0, -1).join(", ")} ${word} ${last}` : last
}

/** The names of the systems the site shows: "LevitateOS and AcornOS". */
export const SYSTEM_NAMES = andList(FLAVORS.map((d) => d.osName))

/** How many systems the site shows, as a word: "two". */
export const SYSTEM_COUNT = ["no", "one", "two", "three", "four"][FLAVORS.length] ?? String(FLAVORS.length)

/** A word with a capital, for the start of a sentence. */
export const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1)

/** An internal site path (`/docs/x/#a`) in `distro`'s flavour. */
export function href(path: string, distro: DistroId): string {
	return `${PREFIX[distro]}${path}`
}

/** The path of the current page without its flavour prefix. */
export function unprefixed(pathname: string, distro: DistroId): string {
	const prefix = PREFIX[distro]
	if (!prefix) return pathname
	return pathname === prefix ? "/" : pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname
}

/** Pages only one system has, and the page a reader of another system gets instead. */
const NO_TWIN: readonly { page: RegExp; instead: string }[] = [
	{ page: /^\/releases\//, instead: "/download/" },
	{ page: /^\/container(\/|$)/, instead: "/" },
	{ page: /^\/404(\/|\.html|$)/, instead: "/" },
]

/** The page at `pathname`, which is in `from`'s flavour, as it is in `to`'s flavour. */
export function pageIn(pathname: string, from: DistroId, to: DistroId): string {
	const path = unprefixed(pathname, from)
	const alone = NO_TWIN.find(({ page }) => page.test(path))
	// A system's own release notes stay where they are when the reader stays in that system.
	if (alone && from === to && alone.instead === "/download/") return pathname
	return href(alone?.instead ?? path, to)
}
