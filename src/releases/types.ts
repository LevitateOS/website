// The shape of one release's notes, `<os>-<version>.json` beside this file. The website and
// `cargo xtask release` read the same files. Text is plain; `code` between backticks is shown as code.

export type OsKey = "levitateos" | "acornos" | "emberos"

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

/** One limit in limits.json: its text (one for every OS, or one per OS), and the release that removes it per OS (null: not yet). */
export interface Limit {
	os: OsKey[]
	text: string | Partial<Record<OsKey, string>>
	fixed_in: Partial<Record<OsKey, string | null>>
}
