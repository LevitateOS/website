// Machine-readable published and modified dates derived from git history once per build.
// Falls back cleanly when git metadata is unavailable (e.g. an exported archive).
import { execFileSync } from "node:child_process"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"

export interface PageDates {
	datePublished: string
	dateModified: string
}

const FALLBACK: PageDates = {
	datePublished: "2026-11-06",
	dateModified: "2026-12-09",
}

const websiteRoot = resolve(fileURLToPath(new URL("../..", import.meta.url)))
const contentRoot = resolve(websiteRoot, "../content")

function loadRepoDates(repoDir: string): Map<string, PageDates> {
	const map = new Map<string, PageDates>()
	try {
		const out = execFileSync("git", ["-C", repoDir, "log", "--name-only", "--format=DATE:%cI"], {
			encoding: "utf8",
			maxBuffer: 16 * 1024 * 1024,
		})
		let current = ""
		for (const line of out.split("\n")) {
			if (line.startsWith("DATE:")) {
				current = line.slice(5).trim()
			} else if (line && current) {
				const existing = map.get(line)
				if (!existing) {
					map.set(line, { datePublished: current, dateModified: current })
				} else {
					existing.datePublished = current
				}
			}
		}
	} catch {
		// No git metadata available; callers get FALLBACK.
	}
	return map
}

let websiteDates: Map<string, PageDates> | undefined
let docDates: Map<string, PageDates> | undefined

function getWebsiteDates(): Map<string, PageDates> {
	return (websiteDates ??= loadRepoDates(websiteRoot))
}

function getDocDates(): Map<string, PageDates> {
	if (docDates) return docDates
	const raw = loadRepoDates(contentRoot)
	const bySlug = new Map<string, PageDates>()
	for (const [file, dates] of raw) {
		const match = /^src\/content\/[^/]+\/\d+-(.+)\.ts$/.exec(file)
		if (match) bySlug.set(match[1]!, dates)
	}
	docDates = bySlug
	return bySlug
}

/** ISO 8601 published and modified dates for a website source file (relative to docs/website). */
export function datesForFile(relativePath: string): PageDates {
	return getWebsiteDates().get(relativePath) ?? FALLBACK
}

/** The dates of a docs page: the oldest and the newest of the pages of @levitate/docs-content it is made from. */
export function datesForDocs(slugs: readonly string[]): PageDates {
	const all = slugs.map((slug) => getDocDates().get(slug) ?? FALLBACK)
	return {
		datePublished: all.map((dates) => dates.datePublished).sort()[0]!,
		dateModified: all.map((dates) => dates.dateModified).sort().at(-1)!,
	}
}

/** Formats an ISO 8601 date string as "Month YYYY" (e.g. "December 2026") for visible page headers. */
export function monthYear(iso: string): string {
	return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
}
