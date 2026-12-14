// What a person can get, in one list: each operating system in each form it comes in. AcornOS is one
// system in two forms, a desktop and a container; the others have one form. The systems bar, the footer,
// the chooser, the comparison table, the download pages, llms.txt and the structured data read this list.
// What a system is made of comes from src/lib/variants.ts and the generated DISTROS.
import { CONTAINER } from "./container"
import { flavorEnabled, href, type DistroId } from "./flavor"
import { formatSize, longDate, RELEASE_LABEL, releaseOf } from "./releases"
import { shownFacts, variantOf } from "./variants"

export type EditionId = "levitate" | "acorn" | "acorn-container" | "ember"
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
	id: EditionId
	distro: DistroId
	/** "AcornOS container"; a system's first form carries the system's own name. */
	name: string
	/** The form, for beside the name in a list; empty when the name already says it. */
	beside: string
	form: Form
	formLabel: string
	/** What it runs on, for a sentence: "a desktop or laptop". */
	runsOn: string
	/** One sentence that helps a reader choose between it and its neighbours. */
	summary: string
	/** Its page, and the page (or section) that says how to get it. */
	path: string
	getPath: string
	getLabel: string
	/** The photograph that stands for it in lists. */
	photo: string
	format: string
	/** "1.0 preview", "Not released yet". */
	status: string
	/** The status with its date and size, where there is one. */
	statusLong: string
	/** The published download, when there is one. */
	download?: { url: string; version: string; size: number }
	facts: Record<FactId, string>
}

/** Where each form runs, as the chooser's headings, in the chooser's order. */
export const PLACES: readonly { form: Form; heading: string }[] = [
	{ form: "desktop", heading: "On a desktop or laptop" },
	{ form: "server", heading: "On a server" },
	{ form: "container", heading: "In a container" },
]

const FORM_LABEL: Record<Form, string> = { desktop: "Desktop", container: "Container", server: "Server" }

const USERLAND: Record<DistroId, string> = { levitate: "GNU tools", acorn: "busybox", ember: "GNU tools" }

const TWO_ROOTS = "Two A/B roots, changed with recab; one mutable root is opt-in"

type Own = Pick<Edition, "id" | "distro" | "form" | "runsOn" | "summary"> & { interface: string }

/** An edition that installs from an ISO. */
function installed(own: Own): Edition {
	const { id, distro, form, runsOn, summary } = own
	const variant = variantOf(distro)
	const release = releaseOf(distro)
	const format = "Live UEFI ISO"
	const status = variant.release
	return {
		id,
		distro,
		form,
		runsOn,
		summary,
		name: variant.name,
		beside: FORM_LABEL[form],
		formLabel: FORM_LABEL[form],
		path: href("/", distro),
		getPath: href("/download/", distro),
		getLabel: release ? `Download ${variant.name}` : "Download page",
		photo: `/photos/${distro}/home-hero.webp`,
		format,
		status,
		statusLong: release ? `${release.version} ${RELEASE_LABEL}, ${longDate(release.date)}, ${formatSize(release.iso.size)}`.replace(" GiB", "\u00a0GiB") : `${status}. The ISO builds from source.`,
		download: release ? { url: release.iso.url, version: release.version, size: release.iso.size } : undefined,
		facts: {
			runsOn: runsOn.replace(/^an? /, "").replace(/^./, (c) => c.toUpperCase()),
			base: variant.base,
			libc: variant.libc,
			init: variant.init,
			userland: USERLAND[distro],
			interface: own.interface,
			kernel: variant.kernel,
			admin: variant.admin,
			changes: TWO_ROOTS,
			format,
			status,
		},
	}
}

const acorn = variantOf("acorn")

const all: Edition[] = [
	installed({
		id: "levitate",
		distro: "levitate",
		form: "desktop",
		runsOn: "a desktop or laptop",
		summary: "Runs most Linux programs as they are shipped, because it uses glibc, with KDE Plasma as its desktop.",
		interface: variantOf("levitate").desktop,
	}),
	installed({
		id: "acorn",
		distro: "acorn",
		form: "desktop",
		runsOn: "a desktop or laptop",
		summary: "Fewer and simpler parts (musl, OpenRC and busybox) with the LXQt desktop. Programs that need glibc, such as Steam, do not run.",
		interface: acorn.desktop,
	}),
	{
		id: "acorn-container",
		distro: "acorn",
		name: "AcornOS container",
		beside: "",
		form: "container",
		formLabel: FORM_LABEL.container,
		runsOn: "a container engine",
		summary: "The base of AcornOS as an OCI image, with musl, busybox and Recipe, for a container engine on a computer you already have.",
		path: href("/container/", "acorn"),
		getPath: `${href("/container/", "acorn")}#build`,
		getLabel: "Build the image",
		photo: "/photos/acorn/quiet.webp",
		format: "OCI image archive (tar)",
		status: "Not published yet",
		statusLong: `Not published yet. The image builds from source and is ${CONTAINER.size}.`,
		facts: {
			runsOn: "Container engine",
			base: shownFacts("acorn", "source").base,
			libc: acorn.libc,
			init: "None is started",
			userland: USERLAND.acorn,
			interface: CONTAINER.command,
			kernel: "The host's",
			admin: "None: the shell starts as root",
			changes: "One root, no recab; build a new image",
			format: "OCI image archive (tar)",
			status: "Not published yet",
		},
	},
	installed({
		id: "ember",
		distro: "ember",
		form: "server",
		runsOn: "a server",
		summary: "No desktop at all. You administer it over SSH, or in a browser with the recweb web console.",
		interface: "SSH, the shell, and the recweb web console on port 9090",
	}),
]

/** The editions the site shows, in the site's order. */
export const EDITIONS: readonly Edition[] = all.filter((edition) => flavorEnabled(edition.distro))

/** The forms of one system. */
export const editionsOf = (distro: DistroId): Edition[] => all.filter((edition) => edition.distro === distro)

/** The edition a page is about: the one whose own page it is, else the system's first form. */
export const editionAt = (pathname: string, distro: DistroId): Edition =>
	editionsOf(distro).find((edition) => edition.path.replace(/\/$/, "") === pathname.replace(/\/$/, "")) ?? editionsOf(distro)[0]!
