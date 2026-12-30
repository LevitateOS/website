// What has been released, read from src/data/releases.json. That file is written by
// `cargo xtask release site <distro>`: a distro's entry is null until its release exists.
// The release notes are the JSON files src/releases/<os>-<version>.json; what each limit id says is
// src/releases/limits.json.
import data from "../data/releases.json"
import limitsData from "../releases/limits.json"
import { distroOfOs, flavorEnabled, href, sourceOf, type DistroId, type SystemId } from "./flavor"
import type { Before, ContainerNotes, Limit, OsKey, ReleaseNotes, TestedRun } from "../releases/types"

/** The AcornOCI OCI archive published inside an AcornOS release manifest. */
export interface Container {
	url: string
	sha256: string
	size: number
	digest: string
}

export interface Release {
	version: string
	serial: number
	date: string
	iso: { url: string; sha512: string; size: number }
	notes: string
	parts: { name: string; size: number }[]
	/** Present when the AcornOS release folder also carries the AcornOCI image archive. */
	container?: Container
}

/** The fields every system's release has, whether it installs from an ISO or is a container image. */
export interface ReleaseInfo {
	version: string
	serial: number
	date: string
	notes?: string
	iso?: Release["iso"]
	container?: Container
}

/** The key of a flavour in releases.json and in the notes URLs: the os-release ID. */
export const osKey = (distro: DistroId): OsKey => sourceOf(distro).osId

/** The label of a preview release; production releases say so instead. */
export const RELEASE_LABEL = "preview"

/** Whether a release's notes still call it a preview. */
export const isPreview = (notes: ReleaseNotes | undefined): boolean => notes?.limits.includes("preview") ?? true

/**
 * The label of a release: "preview" while its notes list the preview limit, else "production release",
 * which says so when it was tested in virtual machines only.
 */
export const releaseLabelOf = (notes: ReleaseNotes | undefined): string =>
	isPreview(notes) ? RELEASE_LABEL : `production release${hasLimit(notes, "vm-only") ? ", tested in virtual machines only" : ""}`

const releases = data as Record<OsKey, Release | null>

/** The system's ISO release, or null when it has none yet. */
export const releaseOf = (system: SystemId): Release | null => (system === "acornoci" ? null : releases[osKey(system)])

/** AcornOCI's image is published as the `container` entry of the AcornOS release folder. */
export function containerReleaseOf(): ReleaseInfo | null {
	const base = releases["acornos"]
	if (!base?.container) return null
	return { version: base.version, serial: base.serial, date: base.date, notes: base.notes, container: base.container }
}

/** The release of any system, ISO or container. */
export const releaseInfoOf = (system: SystemId): ReleaseInfo | null => (system === "acornoci" ? containerReleaseOf() : releaseOf(system))

/** The words on a download button: "Download the 1.1 preview", or "Download 1.4" for a production release. */
export const downloadLabelOf = (version: string, notes: ReleaseNotes | undefined): string =>
	isPreview(notes) ? `Download the ${version} ${RELEASE_LABEL}` : `Download ${version}`

/** What a release is called in a sentence: the first preview is "first preview", a production release "production release". */
export const previewOf = (release: Pick<Release, "serial">, notes?: ReleaseNotes): string => {
	if (notes && !isPreview(notes)) return release.serial === 1 ? "first production release" : "production release"
	return release.serial === 1 ? `first ${RELEASE_LABEL}` : RELEASE_LABEL
}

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

// The release key the signed manifest is checked against, from the public source repository.
const RELEASE_KEY = "https://raw.githubusercontent.com/LevitateOS/LevitateOS/master/distro/keys/release/2026-11.pub"
export const RELEASE_KEYS_TREE = "https://github.com/LevitateOS/LevitateOS/tree/master/distro/keys/release"
// The key itself, the line in distro/keys/release/2026-11.pub.
export const RELEASE_KEY_VALUE = "9G114LTUFWh3s/hKJGfg2HPtkQcemxX+baWHA/C0ScE="

/** The commands that check the release's signed manifest, and the ISO against the SHA-256 it lists. */
export function signatureCommand(r: Release): string {
	const assets = new URL(".", r.iso.url).href
	const iso = isoFileName(r)
	return [
		"# This release's signed manifest, and the release key from the source repository",
		`curl -LO ${assets}release.json -LO ${assets}release.json.sig`,
		`printf -- '-----BEGIN PUBLIC KEY-----\\nMCowBQYDK2VwAyEA%s\\n-----END PUBLIC KEY-----\\n' "$(curl -sL ${RELEASE_KEY})" > release-key.pem`,
		"",
		"# Check the signature: prints Signature Verified Successfully",
		"base64 -d release.json.sig > release.json.sig.bin",
		"openssl pkeyutl -verify -pubin -inkey release-key.pem -rawin -in release.json -sigfile release.json.sig.bin",
		"",
		`# Check the ISO against the SHA-256 the manifest lists: prints ${iso}: OK`,
		`sed -n '/"iso"/,/}/s/.*"sha256": "\\([0-9a-f]*\\)".*/\\1  ${iso}/p' release.json | sha256sum -c -`,
	].join("\n")
}

// ---------- Release notes ----------

const modules = import.meta.glob<{ default: ReleaseNotes }>("../releases/*-*.json", { eager: true })

/** Every written release note for a flavour the site shows. */
export const allNotes: ReleaseNotes[] = Object.values(modules)
	.map((mod) => mod.default)
	.filter((notes) => notes.os !== "bloodloss" && flavorEnabled(distroOfOs(notes.os)!))

/** BLOODLOSS has pages of its own: its notes and its release. */
export const bloodNotes: ReleaseNotes[] = Object.values(modules)
	.map((mod) => mod.default)
	.filter((notes) => notes.os === "bloodloss")
export const bloodRelease: Release | null = releases.bloodloss

const limits = limitsData as Record<string, Limit>

/** What one limit says on one OS. A missing id or text is an error, so a page never shows an id. */
export function limitText(id: string, os: OsKey): string {
	const limit = limits[id]
	if (!limit) throw new Error(`release notes name the limit "${id}", which src/releases/limits.json does not have`)
	const text = typeof limit.text === "string" ? limit.text : limit.text[os]
	if (!limit.os.includes(os) || text === undefined) throw new Error(`the limit "${id}" in src/releases/limits.json has no text for ${os}`)
	return text
}

/** One line of "Before you install": a lead, the rest, and the limit in the release notes that a phrase of the rest links to. */
export interface BeforeLine {
	lead: string
	text: string
	link?: { phrase: string; href: string }
}

/** What a limit says before the install on one OS, when it says anything. */
function beforeOf(id: string, os: OsKey): Before | undefined {
	const before = limits[id]?.before
	return before && "order" in before ? before : (before as Partial<Record<OsKey, Before>> | undefined)?.[os]
}

/** The anchor of a limit in the release notes. */
export const limitAnchor = (id: string): string => `limit-${id}`

/**
 * The short list before the install, from the limits this release lists: a line disappears with its
 * limit. The first line always stands; limits that extend it add their sentences.
 */
export function beforeLines(notes: ReleaseNotes): BeforeLine[] {
	const notesHref = notesPath(notes.os, notes.version)
	const listed = new Set(notes.limits)
	const fill = (text: string) => text.replaceAll("{version}", notes.version)
	const own = notes.limits.flatMap((id) => {
		const before = beforeOf(id, notes.os)
		return before ? [{ id, ...before }] : []
	})
	const covered = new Set<string>()
	const lines = own.map((item) => {
		let { lead, text } = item
		for (const [other, said] of Object.entries(item.with ?? {})) {
			if (!listed.has(other)) continue
			;({ lead, text } = said)
			covered.add(other)
		}
		return { ...item, lead, text }
	})
	const extra = lines.filter((line) => line.extends === "erases").map((line) => line.text!)
	const erases: BeforeLine = { lead: "Installing erases the disk you choose.", text: ["Back up first.", ...extra].map(fill).join(" ") }
	const rest = lines
		.filter((line) => !line.extends && !covered.has(line.id))
		.sort((a, b) => a.order - b.order)
		.map((line): BeforeLine => {
			const text = fill(line.text ?? "")
			const phrase = line.link
			if (phrase && !text.includes(phrase)) throw new Error(`the line of the limit "${line.id}" links "${phrase}", which its text does not have`)
			return { lead: fill(line.lead ?? ""), text, link: phrase ? { phrase, href: `${notesHref}#${limitAnchor(line.id)}` } : undefined }
		})
	return [erases, ...rest]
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

const containerModules = import.meta.glob<{ default: ContainerNotes }>("../releases/acornoci/*.json", { eager: true })

/** AcornOCI's release notes. */
export const containerNotes: ContainerNotes[] = Object.values(containerModules).map((mod) => mod.default)

/** The page with the notes of a system's newest published release, when there is one. */
export function latestNotesPath(system: SystemId): string | undefined {
	const release = releaseInfoOf(system)
	if (!release) return undefined
	if (system !== "acornoci") return notesPath(sourceOf(system).osId, release.version)
	return containerNotes.some((notes) => notes.version === release.version) ? href(notesPath(system, release.version), system) : undefined
}

/** Whether a release's notes list a limit. */
export const hasLimit = (notes: ReleaseNotes | undefined, id: string): boolean => notes?.limits.includes(id) ?? false

/** A text with `code` between backticks, split into plain and code pieces. */
export function inline(text: string): { code: boolean; text: string }[] {
	return text.split("`").map((piece, index) => ({ code: index % 2 === 1, text: piece }))
}

/** 2026-11-18 as "18 November 2026". */
export const longDate = (date: string): string =>
	new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
