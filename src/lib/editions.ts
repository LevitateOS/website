// What a person can get, in one list: each operating system, how it runs and how to get it. The system
// tabs, the footer, the chooser, the comparison table, the download pages, llms.txt and the structured
// data read this list. What a system is made of comes from src/lib/variants.ts.
import { CONTAINER } from "./container"
import { FLAVORS, href, type SystemId } from "./flavor"
import { formatSize, longDate, RELEASE_LABEL, releaseOf } from "./releases"
import { variantOf } from "./variants"

export type Form = "desktop" | "container" | "server"

/** The rows of the comparison table, in order. */
export const FACT_LABELS = {
	runsOn: "Runs on",
	base: "Built from",
	libc: "C library",
	init: "Init",
	userland: "Userland",
	interface: "Interface",
	kernel: "Kernel",
	admin: "Administrator tool",
	changes: "System changes",
	format: "Format",
	status: "Status",
} as const

export type FactId = keyof typeof FACT_LABELS

export interface Edition {
	id: SystemId
	name: string
	form: Form
	formLabel: string
	/** What it runs on, for a sentence: "a desktop or laptop". */
	runsOn: string
	/** One sentence that helps a reader choose between it and its neighbours. */
	summary: string
	/** Its page, and the page that says how to get it. */
	path: string
	getPath: string
	getLabel: string
	/** The photograph that stands for it in lists. */
	photo: string
	format: string
	/** "1.0 preview", "Coming soon". */
	status: string
	/** The status with its date and size, where there is one. */
	statusLong: string
	/** The published download, when there is one. */
	download?: { url: string; version: string; size: number }
	facts: Record<FactId, string>
}

/** Where each system runs, as the chooser's headings, in the chooser's order. */
export const PLACES: readonly { form: Form; heading: string }[] = [
	{ form: "desktop", heading: "On a desktop or laptop" },
	{ form: "server", heading: "On a server" },
	{ form: "container", heading: "In a container" },
]

const FORM_LABEL: Record<Form, string> = { desktop: "Desktop", container: "Container", server: "Server" }

/** How a system that installs from an ISO comes and changes. */
const INSTALLS = {
	format: "Live UEFI ISO",
	changes: "Two A/B roots, changed with recab; one mutable root is opt-in",
	unreleased: "The ISO builds from source.",
} as const

type Own = Pick<Edition, "form" | "runsOn" | "summary" | "format"> & {
	userland: string
	interface: string
	changes: string
	/** What can be had before the first release, after "Coming soon." */
	unreleased: string
}

const OWN: Record<SystemId, Own> = {
	levitate: {
		...INSTALLS,
		form: "desktop",
		runsOn: "a desktop or laptop",
		summary: "Runs most Linux programs as they are shipped, because it uses glibc, with KDE Plasma as its desktop.",
		userland: "GNU tools",
		interface: variantOf("levitate").desktop,
	},
	ember: {
		...INSTALLS,
		form: "server",
		runsOn: "a server",
		summary: "No desktop at all. You administer it over SSH, or in a browser with the recweb web console.",
		userland: "GNU tools",
		interface: "SSH, the shell, and the recweb web console on port 9090",
	},
	acornoci: {
		form: "container",
		runsOn: "a container engine",
		summary: "A shell, busybox, musl and Recipe in an OCI image, for a container engine on a computer you already have.",
		userland: "busybox",
		interface: CONTAINER.command,
		format: "OCI image archive (tar)",
		changes: "One root; build a new image",
		unreleased: "The image builds from source.",
	},
	acorn: {
		...INSTALLS,
		form: "desktop",
		runsOn: "a desktop or laptop",
		summary: "Fewer and simpler parts (musl, OpenRC and busybox) with the LXQt desktop. Programs that need glibc, such as Steam, do not run.",
		userland: "busybox",
		interface: variantOf("acorn").desktop,
	},
}

function edition(id: SystemId): Edition {
	const { form, runsOn, summary, format, ...own } = OWN[id]
	const variant = variantOf(id)
	const release = releaseOf(id)
	const status = variant.release
	return {
		id,
		form,
		runsOn,
		summary,
		name: variant.name,
		formLabel: FORM_LABEL[form],
		path: href("/", id),
		getPath: href("/download/", id),
		getLabel: release ? `Download ${variant.name}` : "Download page",
		photo: `/photos/${id}/home-hero.webp`,
		format,
		status,
		statusLong: release
			? `${release.version} ${RELEASE_LABEL}, ${longDate(release.date)}, ${formatSize(release.iso.size)}`.replace(" GiB", "\u00a0GiB")
			: `${status}. ${own.unreleased}`,
		download: release ? { url: release.iso.url, version: release.version, size: release.iso.size } : undefined,
		facts: {
			runsOn: runsOn.replace(/^an? /, "").replace(/^./, (c) => c.toUpperCase()),
			base: variant.base,
			libc: variant.libc,
			init: variant.init,
			userland: own.userland,
			interface: own.interface,
			kernel: variant.kernel,
			admin: variant.admin,
			changes: own.changes,
			format,
			status,
		},
	}
}

/** The editions the site shows, one for each system, in the site's order. */
export const EDITIONS: readonly Edition[] = FLAVORS.map(({ id }) => edition(id))

export const editionOf = (id: SystemId): Edition => EDITIONS.find((entry) => entry.id === id)!
