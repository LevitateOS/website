// The site's flavours, one per operating system: LevitateOS, EmberOS, AcornOCI and AcornOS. A page's
// flavour is fixed by its URL: LevitateOS pages live at the root, the others under their own prefix.
// This file is the one place that knows the systems, their order, their names and their prefixes.
// What each is and how a person gets it is src/lib/editions.ts; which pages a system lacks is
// src/lib/twin.ts.
import { DISTROS, type Distro as AnyDistro } from "@levitate/docs-content/distros"
import { FEATURES } from "./features"

/** A generated distro record of a system on this site. BLOODLOSS has its own pages, src/pages/bloodloss. */
export type Distro = Exclude<AnyDistro, { id: "bloodloss" }>
export type DistroId = Distro["id"]

/**
 * A system on this site. AcornOCI has no entry in the generated DISTROS, because it is built from
 * AcornOS's source. Components take it as their `distro` prop.
 */
export type SystemId = DistroId | "acornoci"

export interface System {
	id: SystemId
	name: string
	/** Where its pages live; empty for the root. */
	prefix: string
	/** The distro whose source it is built from: its palette, C library, packages and source version. */
	source: Distro
}

const isShown = (d: AnyDistro): d is Distro => d.id !== "bloodloss"
const SHOWN: readonly Distro[] = DISTROS.filter(isShown)
const distro = (id: DistroId): Distro => SHOWN.find((d) => d.id === id)!

export const distroOfOs = (os: string): DistroId | undefined => SHOWN.find((d) => d.osId === os)?.id

/** Every system, in the order the site names them in. */
const SYSTEMS: readonly System[] = [
	{ id: "levitate", name: distro("levitate").osName, prefix: "", source: distro("levitate") },
	{ id: "ember", name: distro("ember").osName, prefix: "/ember", source: distro("ember") },
	{ id: "acornoci", name: "AcornOCI", prefix: "/acornoci", source: distro("acorn") },
	{ id: "acorn", name: distro("acorn").osName, prefix: "/acorn", source: distro("acorn") },
]

export const systemOf = (id: SystemId): System => SYSTEMS.find((system) => system.id === id)!

/** The generated record of the distro a system is built from. */
export const sourceOf = (id: SystemId): Distro => systemOf(id).source

/** Whether a flavour is built and linked. EmberOS stays behind its feature flag. */
export function flavorEnabled(id: SystemId): boolean {
	return id !== "ember" || FEATURES.ember
}

/** The enabled flavours, in the site's order. */
export const FLAVORS: readonly System[] = SYSTEMS.filter(({ id }) => flavorEnabled(id))

export const DEFAULT_DISTRO = "levitate" satisfies SystemId

export const distroName = (id: SystemId): string => systemOf(id).name

/** "EmberOS and AcornOS"; "LevitateOS, EmberOS and AcornOS". */
export function andList(items: readonly string[], word = "and"): string {
	const last = items.at(-1) ?? ""
	return items.length > 1 ? `${items.slice(0, -1).join(", ")} ${word} ${last}` : last
}

/** The names of the systems the site shows: "LevitateOS, AcornOCI and AcornOS". */
export const SYSTEM_NAMES = andList(FLAVORS.map((system) => system.name))

/** The systems that install from an ISO: every one but the container system. */
export const INSTALLED = FLAVORS.filter(({ id }) => id !== "acornoci")
export const INSTALLED_NAMES = andList(INSTALLED.map((system) => system.name))

/** How many systems the site shows, as a word: "four". */
export const SYSTEM_COUNT = ["no", "one", "two", "three", "four"][FLAVORS.length] ?? String(FLAVORS.length)

/** A word with a capital, for the start of a sentence. */
export const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1)

/** An internal site path (`/docs/x/#a`) in a system's flavour. */
export function href(path: string, id: SystemId): string {
	return `${systemOf(id).prefix}${path}`
}

/** The path of the current page without its flavour prefix. */
export function unprefixed(pathname: string, id: SystemId): string {
	const { prefix } = systemOf(id)
	if (!prefix) return pathname
	return pathname === prefix ? "/" : pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname
}
