// What has been released, read from src/data/releases.json. That file is written by
// `cargo xtask release site <distro>`: a distro's entry is null until its release exists.
// The release notes are the JSON files src/releases/<os>-<version>.json; what each limit id says is
// src/releases/limits.json.
import data from "../data/releases.json"
import limitsData from "../releases/limits.json"
import { flavorEnabled, type DistroId } from "./flavor"
import type { Limit, OsKey, ReleaseNotes, TestedRun } from "../releases/types"

export interface Release {
	version: string
	serial: number
	date: string
	iso: { url: string; sha512: string; size: number }
	notes: string
	parts: { name: string; size: number }[]
}

/** The key of a flavour in releases.json and in the notes URLs. */
export const osKey = (distro: DistroId): OsKey => (distro === "levitate" ? "levitateos" : distro === "acorn" ? "acornos" : "emberos")

export const distroOfOs = (os: string): DistroId | undefined => (os === "levitateos" ? "levitate" : os === "acornos" ? "acorn" : os === "emberos" ? "ember" : undefined)

/** The first releases are previews; every released version is labelled so. */
export const RELEASE_LABEL = "preview"

const releases = data as Record<OsKey, Release | null>

/** The distro's release, or null when it has none yet. */
export const releaseOf = (distro: DistroId): Release | null => releases[osKey(distro)]

/** The distros that have a release and are enabled on the site. */
export const released = (): DistroId[] => (["levitate", "acorn", "ember"] as const).filter((d) => flavorEnabled(d) && releaseOf(d) !== null)

/** A byte count for people: 1.1 GiB, 640 MiB. */
export function formatSize(bytes: number): string {
	const gib = bytes / 2 ** 30
	if (gib >= 1) return `${gib.toFixed(1)} GiB`
	return `${Math.max(1, Math.round(bytes / 2 ** 20))} MiB`
}

/** The ISO's file name, from its URL. */
export const isoFileName = (release: Release): string => decodeURIComponent(new URL(release.iso.url).pathname.split("/").pop() ?? "")

/** The command that checks a downloaded ISO against the published SHA-512. */
export const verifyCommand = (release: Release): string => `echo "${release.iso.sha512}  ${isoFileName(release)}" | sha512sum -c -`

// ---------- Release notes ----------

const modules = import.meta.glob<{ default: ReleaseNotes }>("../releases/*-*.json", { eager: true })

/** Every written release note for a flavour the site shows. */
export const allNotes: ReleaseNotes[] = Object.values(modules)
	.map((mod) => mod.default)
	.filter((notes) => flavorEnabled(distroOfOs(notes.os)!))

const limits = limitsData as Record<string, Limit>

/** What one limit says on one OS. A missing id or text is an error, so a page never shows an id. */
export function limitText(id: string, os: OsKey): string {
	const limit = limits[id]
	if (!limit) throw new Error(`release notes name the limit "${id}", which src/releases/limits.json does not have`)
	const text = typeof limit.text === "string" ? limit.text : limit.text[os]
	if (!limit.os.includes(os) || text === undefined) throw new Error(`the limit "${id}" in src/releases/limits.json has no text for ${os}`)
	return text
}

/** The ids added after the release, with the date they were added, newest date first. */
export function addedAfterRelease(notes: ReleaseNotes): { date: string; ids: string[] }[] {
	return Object.entries(notes.added_after_release ?? {})
		.map(([date, ids]) => ({ date, ids }))
		.sort((a, b) => b.date.localeCompare(a.date))
}

/** The limits the release was published with: every limit not added afterwards. */
export function originalLimits(notes: ReleaseNotes): string[] {
	const added = new Set(Object.values(notes.added_after_release ?? {}).flat())
	return notes.limits.filter((id) => !added.has(id))
}

/** Every limit of a release as text, those added after the release first. */
export const allLimitTexts = (notes: ReleaseNotes): string[] => [
	...addedAfterRelease(notes).flatMap((group) => group.ids),
	...originalLimits(notes),
].map((id) => limitText(id, notes.os))

const SCENARIO_ORDER = ["install", "test-installed-boot", "automated-login", "runtime", "login", "other-root", "desktop-boot"]
const SCENARIO_NAMES: Record<string, string> = { "test-installed-boot": "installed boot" }
const MODE_NAMES: Record<string, string> = { ab: "A/B", mutable: "mutable" }

/**
 * The "tested" sentence, from the recorded runs: "Verified in virtual machines under libvirt on 18 November
 * 2026: install (A/B, mutable), installed boot, ...". Null when nothing was recorded.
 */
export function testedSentence(notes: ReleaseNotes): string | null {
	if (notes.tested.length === 0) return null
	const byScenario = new Map<string, TestedRun[]>()
	for (const run of notes.tested) byScenario.set(run.scenario, [...(byScenario.get(run.scenario) ?? []), run])
	const rank = (scenario: string) => (SCENARIO_ORDER.includes(scenario) ? SCENARIO_ORDER.indexOf(scenario) : SCENARIO_ORDER.length)
	const scenarios = [...byScenario.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
	const parts = scenarios.map((scenario, index) => {
		const name = SCENARIO_NAMES[scenario] ?? scenario.replaceAll("-", " ")
		const modes = [...new Set(byScenario.get(scenario)!.flatMap((run) => (run.mode ? [MODE_NAMES[run.mode] ?? run.mode] : [])))]
		// The modes are named once, on the first scenario: the others ran on the installs it made.
		return index === 0 && modes.length > 0 ? `${name} (${modes.join(", ")})` : name
	})
	const days = [...new Set(notes.tested.map((run) => run.finished.slice(0, 10)))].sort()
	const when = days.length === 1 ? `on ${longDate(days[0])}` : `between ${longDate(days[0])} and ${longDate(days[days.length - 1])}`
	const source = notes.tested_source === "hand-checked" ? " (checked by hand from the run logs)" : ""
	return `Verified in virtual machines under libvirt ${when}: ${parts.join(", ")}${source}.`
}

/** The notes of one release, when they are written. */
export const notesFor = (os: string, version: string): ReleaseNotes | undefined => allNotes.find((n) => n.os === os && n.version === version)

/** The route of one release's notes, in a flavour. */
export const notesPath = (os: string, version: string) => `/releases/${os}/${version}/`

/** A text with `code` between backticks, split into plain and code pieces. */
export function inline(text: string): { code: boolean; text: string }[] {
	return text.split("`").map((piece, index) => ({ code: index % 2 === 1, text: piece }))
}

/** 2026-11-18 as "18 November 2026". */
export const longDate = (date: string): string =>
	new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
