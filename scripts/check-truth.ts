// Checks that what the site says about releases and security reporting is backed by its data.
//
//   bun run check:truth
//
// It reads only files inside docs/website, so it runs in the website repository's own CI as well
// as in the superproject's `cargo xtask check` (through the `typecheck` script). It fails when:
//   - a release in src/data/releases.json has no notes file src/releases/<os>-<version>.json;
//   - a notes file names a limit that src/releases/limits.json lacks, or that has no text for its OS;
//   - a limit's `before` line links a phrase its text lacks, or names a limit that does not exist;
//   - the notes of a published release lack "shipped" (the base and kernel it shipped);
//   - the notes of a published release have an empty `tested` or no `tested_source` (`tested` is
//     written by `cargo xtask release site <distro>` from the recorded scenario runs). Notes of a
//     version that is not in src/data/releases.json yet are a draft: the page says "Not published
//     yet", and `release publish` refuses them until `tested` is recorded;
//   - public/.well-known/security.txt is missing, does not parse, or its Expires date has passed.
// Within 60 days of Expires it only warns.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "..")
const releasesDir = join(root, "src/releases")
const failures: string[] = []
const warnings: string[] = []

const readJson = (path: string): unknown => {
	try {
		return JSON.parse(readFileSync(path, "utf8"))
	} catch (error) {
		failures.push(`${path}: ${error instanceof Error ? error.message : String(error)}`)
		return undefined
	}
}

type Before = { lead?: string; text?: string; link?: string; with?: Record<string, unknown> }
type Limit = { os?: string[]; text?: string | Record<string, string>; before?: Before | Record<string, Before> }
const limits = (readJson(join(releasesDir, "limits.json")) ?? {}) as Record<string, Limit>

// A limit's line before the install links a phrase that its own text has, and names limits that exist.
for (const [id, limit] of Object.entries(limits)) {
	const before = limit.before as (Before & { order?: number }) | undefined
	if (!before) continue
	const lines = typeof before.order === "number" ? [before] : (Object.values(before) as Before[])
	for (const line of lines) {
		if (line.link && !line.text?.includes(line.link)) failures.push(`limits.json: the line of "${id}" links "${line.link}", which its text does not have`)
		for (const other of Object.keys(line.with ?? {})) if (!limits[other]) failures.push(`limits.json: the line of "${id}" names the limit "${other}", which does not exist`)
	}
}

// Every published release has notes.
const published = (readJson(join(root, "src/data/releases.json")) ?? {}) as Record<string, { version?: string } | null>
for (const [os, release] of Object.entries(published)) {
	if (!release?.version) continue
	const file = join(releasesDir, `${os}-${release.version}.json`)
	if (!existsSync(file)) failures.push(`${os} ${release.version} is published (src/data/releases.json) but has no notes: write ${file}`)
}

// Every notes file resolves its limits and carries recorded test evidence.
for (const name of readdirSync(releasesDir).filter((n) => /^[a-z]+-[0-9][0-9.]*\.json$/.test(n))) {
	const path = join(releasesDir, name)
	const notes = readJson(path) as
		| { os?: string; limits?: unknown; added_after_release?: Record<string, unknown>; tested?: unknown; tested_source?: unknown }
		| undefined
	if (!notes) continue
	const os = notes.os ?? ""
	const ids = Array.isArray(notes.limits) ? (notes.limits as string[]) : []
	if (!Array.isArray(notes.limits)) failures.push(`${name}: "limits" must be a list of ids from limits.json`)
	for (const id of ids) {
		const limit = limits[id]
		if (!limit) {
			failures.push(`${name}: the limit "${id}" is not in src/releases/limits.json; add its text there`)
			continue
		}
		const text = typeof limit.text === "string" ? limit.text : limit.text?.[os]
		if (!limit.os?.includes(os) || !text) failures.push(`${name}: the limit "${id}" has no text for ${os} in src/releases/limits.json; add it, or drop the id from the notes`)
	}
	for (const [date, added] of Object.entries(notes.added_after_release ?? {})) {
		for (const id of Array.isArray(added) ? (added as string[]) : []) {
			if (!ids.includes(id)) failures.push(`${name}: "${id}", added after release on ${date}, is not in "limits"; add it there too`)
		}
	}
	const isPublished = Object.entries(published).some(([os, release]) => release?.version && `${os}-${release.version}.json` === name)
	const shipped = (notes as { shipped?: { base?: unknown; kernel?: unknown } }).shipped
	if (isPublished && (typeof shipped?.base !== "string" || typeof shipped?.kernel !== "string")) {
		failures.push(`${name}: "shipped" must give the "base" and "kernel" this release shipped, as published (the site shows them beside the release status)`)
	}
	if (isPublished && (!Array.isArray(notes.tested) || notes.tested.length === 0)) {
		failures.push(`${name}: "tested" is empty, so the notes would claim no tests. Run \`cargo xtask release site <distro>\` to record the scenario runs of this release, or pass it --tested-from FILE with a hand-checked list`)
	}
	if (isPublished && notes.tested_source !== "runs" && notes.tested_source !== "hand-checked") {
		failures.push(`${name}: "tested_source" must be "runs" or "hand-checked"; \`cargo xtask release site\` writes it with "tested"`)
	}
}

// security.txt (RFC 9116): present, parseable, not expired.
const securityTxt = join(root, "public/.well-known/security.txt")
if (!existsSync(securityTxt)) {
	failures.push(`${securityTxt} is missing; it tells reporters how to reach us privately (RFC 9116)`)
} else {
	const fields = new Map<string, string[]>()
	for (const [index, raw] of readFileSync(securityTxt, "utf8").split("\n").entries()) {
		const line = raw.trim()
		if (line === "" || line.startsWith("#")) continue
		const match = /^([A-Za-z-]+):\s*(\S.*)$/.exec(line)
		if (!match) {
			failures.push(`security.txt line ${index + 1} is not "Field: value": ${line}`)
			continue
		}
		const key = match[1]!.toLowerCase()
		fields.set(key, [...(fields.get(key) ?? []), match[2]!])
	}
	if (!fields.get("contact")?.length) failures.push("security.txt has no Contact line")
	const expires = fields.get("expires")
	if (expires?.length !== 1) {
		failures.push("security.txt must have exactly one Expires line")
	} else {
		const date = new Date(expires[0]!)
		const days = (date.getTime() - Date.now()) / 86_400_000
		if (Number.isNaN(date.getTime())) failures.push(`security.txt Expires is not a date: ${expires[0]}`)
		else if (days < 0) failures.push(`security.txt expired on ${expires[0]}; move Expires forward a year`)
		else if (days < 60) warnings.push(`security.txt expires on ${expires[0]}; move Expires forward a year`)
	}
}

for (const warning of warnings) console.warn(`warning: ${warning}`)
if (failures.length > 0) {
	for (const failure of failures) console.error(`error: ${failure}`)
	process.exit(1)
}
console.log("check:truth: release notes, limits and security.txt are consistent")
