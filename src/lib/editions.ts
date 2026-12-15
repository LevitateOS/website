// What a person can get, in one list: each operating system, how it runs and how to get it. The system
// tabs, the footer, the one-line descriptions, the comparison table, llms.txt and the structured
// data read this list. What a system is made of comes from src/lib/variants.ts.
import { CONTAINER } from "./container"
import { FLAVORS, href, type SystemId } from "./flavor"
import { memoryOf } from "./hardware"
import { formatSize, releaseInfoOf } from "./releases"
import { variantOf } from "./variants"

export type Form = "desktop" | "container" | "server"

/** The rows of the technical details under the comparison table, in order. */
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
} as const

/** The rows of the comparison table, in order. */
export const COMPARE_LABELS = {
	goodFor: "Good for",
	sees: "What you see",
	glibc: "Runs programs made for glibc",
	twoCopies: "Two copies of the system",
	memory: "Memory",
	size: "Download size",
	status: "Status",
} as const

export type FactId = keyof typeof FACT_LABELS
export type CompareId = keyof typeof COMPARE_LABELS

export interface Edition {
	id: SystemId
	name: string
	form: Form
	formLabel: string
	/** What it runs on, for a sentence: "a desktop or laptop". */
	runsOn: string
	/** What it is, in a sentence or two. */
	summary: string
	/** Its one-line description, after its name: "a desktop for every day." */
	line: string
	/** Its page. */
	path: string
	format: string
	/** "1.0 preview", "Coming soon". */
	status: string
	/** The published download, when there is one. */
	download?: { url: string; version: string; size: number }
	/** The rows of the technical details. */
	facts: Record<FactId, string>
	/** The rows of the comparison table. */
	compare: Record<CompareId, string>
}

const FORM_LABEL: Record<Form, string> = { desktop: "Desktop", container: "Container", server: "Server" }

/** How a system that installs from an ISO comes and changes. */
const INSTALLS = {
	format: "Live UEFI ISO",
	changes: "Two A/B roots, changed with recab; one mutable root is opt-in",
} as const

type Own = Pick<Edition, "form" | "runsOn" | "summary" | "line" | "format"> & {
	userland: string
	interface: string
	changes: string
	/** The first two rows of the comparison table. */
	goodFor: string
	sees: string
}

const OWN: Record<SystemId, Own> = {
	levitate: {
		...INSTALLS,
		form: "desktop",
		runsOn: "a desktop or laptop",
		summary: "Tell your AI what you want. It installs your programs, keeps the system up to date and repairs what breaks.",
		line: "a desktop your AI runs for you.",
		goodFor: "People who want their AI to look after their everyday computer",
		sees: "KDE Plasma desktop",
		userland: "GNU tools",
		interface: variantOf("levitate").desktop,
	},
	ember: {
		...INSTALLS,
		form: "server",
		runsOn: "a server",
		summary: "Tell your AI what the server should do. It installs, updates, watches and repairs it.",
		line: "a server your AI runs for you.",
		goodFor: "People who want their AI to look after a server",
		sees: "A web console in your browser, or SSH",
		userland: "GNU tools",
		interface: "SSH, the shell, and the recweb web console on port 9090",
	},
	acornoci: {
		form: "container",
		runsOn: "a container engine",
		summary: "A small, complete Linux system in a container. Put your coding agent in it and let it install, try and break things there.",
		line: "a computer for your agent.",
		goodFor: "People who want to keep their agent away from their own system",
		sees: "A shell in a container",
		userland: "busybox",
		interface: CONTAINER.command,
		format: "OCI image archive (tar)",
		changes: "One root; build a new image",
	},
	acorn: {
		...INSTALLS,
		form: "desktop",
		runsOn: "a desktop or laptop",
		summary: "Tell your AI what you want. It installs, updates and repairs the whole system, made of few, simple parts.",
		line: "a small desktop your AI can run from top to bottom.",
		goodFor: "People who want a small system their AI can see all of",
		sees: "LXQt desktop",
		userland: "busybox",
		interface: variantOf("acorn").desktop,
	},
}

function edition(id: SystemId): Edition {
	const { form, runsOn, summary, line, format, goodFor, sees, ...own } = OWN[id]
	const variant = variantOf(id)
	const release = releaseInfoOf(id)
	const status = variant.release
	const container = form === "container"
	const download = container && release?.container
		? { url: release.container.url, version: release.version, size: release.container.size }
		: release?.iso
			? { url: release.iso.url, version: release.version, size: release.iso.size }
			: undefined
	return {
		id,
		form,
		runsOn,
		summary,
		line,
		name: variant.name,
		formLabel: FORM_LABEL[form],
		path: href("/", id),
		format,
		status,
		download,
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
		},
		compare: {
			goodFor,
			sees,
			glibc: variant.libc === "glibc" ? "Yes" : "No",
			twoCopies: container ? "No" : "Yes",
			memory: container ? "Shared with your computer" : memoryOf(id),
			size: container && release?.container
				? formatSize(release.container.size)
				: release?.iso
					? formatSize(release.iso.size)
					: container
						? `${CONTAINER.size} image, not released yet`
						: "Not released yet",
			status,
		},
	}
}

/** The editions the site shows, one for each system, in the site's order. */
export const EDITIONS: readonly Edition[] = FLAVORS.map(({ id }) => edition(id))

export const editionOf = (id: SystemId): Edition => EDITIONS.find((entry) => entry.id === id)!
