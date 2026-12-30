// The shape of one release's notes, `<os>-<version>.json` beside this file. The website and
// `cargo xtask release` read the same files. Text is plain; `code` between backticks is shown as code.

export type OsKey = "levitateos" | "acornos" | "emberos" | "bloodloss"

/** One recorded scenario run that proved something about this release. */
export interface TestedRun {
	/** The scenario key: install, runtime, desktop-boot, ... */
	scenario: string
	/** The install layout the run used: `ab` or `mutable`. */
	mode?: string
	flavour?: string
	/** The run's id, the name of its folder under `.artifacts/out/<distro>/scenarios/<scenario>/`. */
	run: string
	/** When the run finished, RFC 3339 UTC. */
	finished: string
}

/** A security fix this release carries: a package, its old and new version, and the advisory ids. */
export interface SecurityFix {
	name: string
	from: string
	to: string
	ids: string[]
}

export interface ReleaseNotes {
	os: OsKey
	version: string
	/** What the release shipped: the package base (name and version) and the kernel version, as published. Not read from current source. */
	shipped: { base: string; kernel: string }
	/** What the release is, in order: independence first, then where its userland comes from. */
	what: string[]
	/** What is new since the previous release, in plain words. Optional. */
	new?: string[]
	/** What was fixed since the previous release. Optional. */
	fixed?: string[]
	/** What is in the ISO. */
	contents: string[]
	/** The installation, step by step. */
	install: string[]
	/** Steps and cautions for people updating from the previous release. Optional. */
	updating?: string[]
	/** The ids of what this release lacks, keys of limits.json. Shown here and on the download page. */
	limits: string[]
	/** Limits found after the release was published, by the date they were added. Their ids are also in `limits`. */
	added_after_release?: Record<string, string[]>
	security: SecurityFix[]
	/**
	 * What recorded runs proved. Written by `cargo xtask release site <distro>` from the scenario run
	 * manifests, never by hand: a run counts when its inputs lead back to this release's build.
	 */
	tested: TestedRun[]
	/** `runs` when `tested` comes from the run manifests; `hand-checked` when it was copied from a checked list (`--tested-from`). */
	tested_source: "runs" | "hand-checked"
}

/**
 * How a limit reads in the short list "Before you install" on the download page: a bold lead and the
 * rest. `{version}` is the release's version. A limit without one has no line there; it is only in the notes.
 */
export interface Before {
	/** Where the line stands in the list. */
	order: number
	lead?: string
	text?: string
	/** A phrase in `text` that links to this limit in the release notes. */
	link?: string
	/** The line is not its own: its text goes into the line "Installing erases the disk you choose." */
	extends?: "erases"
	/** What to say instead when these other limits are listed too: they then have no line of their own. */
	with?: Record<string, { lead: string; text?: string }>
}

/** One limit in limits.json: its text (one for every OS, or one per OS), its line before the install, and the release that removes it per OS (null: not yet). */
export interface Limit {
	os: OsKey[]
	text: string | Partial<Record<OsKey, string>>
	before?: Before | Partial<Record<OsKey, Before>>
	fixed_in: Partial<Record<OsKey, string | null>>
}

/**
 * AcornOCI's notes, `acornoci/<version>.json` beside this file. It is a container image published with an
 * AcornOS release, not an ISO, so `cargo xtask release` does not read them and its limits are written out here.
 * Text is plain; `code` between backticks is shown as code.
 */
export interface ContainerNotes {
	os: "acornoci"
	version: string
	what: string[]
	/** What is in the image. */
	contents: string[]
	/** Getting and starting it, step by step. */
	run: string[]
	limits: string[]
}
