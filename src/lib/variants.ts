// One description of each variant, used by the homepage entries and the downloads page.
// Keep status honest: a variant is released only when src/data/releases.json has its entry.
// The init, privilege tool, desktop and kernel come from the generated DISTROS
// (`cargo xtask gen`); the base release is typed here until the generator emits it.
import { CONTAINER } from "./container"
import { desktopOn, INIT_NAME, KERNEL_LINE_NAME } from "@levitate/docs-content/pages"
import { FLAVORS, sourceOf, systemOf, type DistroId, type SystemId } from "./flavor"
import { notesFor, osKey, releaseOf, RELEASE_LABEL } from "./releases"

export interface Supplier {
	name: string
	href: string
	packages: string
}

export interface Variant {
	id: SystemId
	name: string
	/** One line under the name, in the footer. */
	tagline: string
	/** The homepage's meta tags; the title is also the default of a page that names none. */
	meta: { title: string; description: string }
	/** The homepage's opening: the headline in two lines (the second is in the accent colour) and the first paragraph. */
	hero: { title: [string, string]; lead: string }
	/** Who supplies the packages its userland is built from. */
	supplier: Supplier
	base: string
	libc: string
	init: string
	admin: string
	desktop: string
	kernel: string
	/** "1.0 preview", "Coming soon". */
	release: string
}

// The package base of each distro in the current source, with how its packages are described.
// Typed here until the generator emits it.
const SOURCE_BASE: Record<DistroId, { name: string; packages: string }> = {
	levitate: { name: "Fedora 45", packages: "RPM packages, signed and locked" },
	acorn: { name: "Alpine Linux 3.25", packages: "APK packages" },
	ember: { name: "Rocky Linux 10", packages: "RPM packages, signed and locked" },
}

/**
 * The base and the kernel a system is shown with. The one place that chooses: when the system has a
 * published release, what that release shipped (from its notes); otherwise what the current source has.
 * The kernel keeps its line name in brackets.
 */
function shownFacts(id: SystemId): { base: string; kernel: string } {
	const d = sourceOf(id)
	const release = releaseOf(id)
	const shipped = release ? notesFor(osKey(d.id), release.version)?.shipped : undefined
	if (release && !shipped) throw new Error(`the release ${release.version} of ${id} has no notes with "shipped"; add them to src/releases`)
	const base = shipped?.base ?? SOURCE_BASE[d.id].name
	const kernel = shipped?.kernel ?? d.kernel.version
	return {
		base: `${base} ${SOURCE_BASE[d.id].packages}`,
		kernel: `${kernel} (${KERNEL_LINE_NAME[d.profile.kernel_line]})`,
	}
}

const derived = (id: SystemId) => {
	const d = sourceOf(id)
	const release = releaseOf(id)
	return {
		name: systemOf(id).name,
		libc: d.profile.libc,
		init: INIT_NAME[d.profile.init],
		admin: d.profile.privilege,
		desktop: desktopOn(d.profile.desktop),
		...shownFacts(id),
		release: release ? `${release.version} ${RELEASE_LABEL}` : "Coming soon",
	}
}

const ALPINE: Supplier = {
	name: "Alpine Linux",
	href: "https://alpinelinux.org",
	packages: "Alpine Linux APK packages",
}

const allVariants: Variant[] = [
	{
		id: "levitate",
		tagline: "Change anything. Keep what works.",
		meta: {
			title: "LevitateOS: let your agent change your system",
			description: "A Linux desktop that keeps two copies of itself. Changes go into the copy you aren't using, so the one that works is still there.",
		},
		hero: {
			title: ["Let your agent change your system.", "Keep the one that works."],
			lead: "LevitateOS is a Linux desktop that keeps two copies of itself. You use one, and changes go into the other. If the changed copy won't start, you still have the one you were using.",
		},
		supplier: { name: "Fedora", href: "https://fedoraproject.org", packages: "signed Fedora 45 RPM packages" },
		...derived("levitate"),
	},
	{
		id: "ember",
		tagline: "Change the server. Keep the one that runs.",
		meta: {
			title: "EmberOS: change a server without betting it on the change",
			description: "A Linux server that keeps two copies of itself. Changes go into the copy that isn't running. Coming soon.",
		},
		hero: {
			title: ["Update your server.", "Keep the one that works."],
			lead: "EmberOS is a Linux server that keeps two copies of itself. Your services keep running on one while changes go into the other. You choose when to restart into it.",
		},
		supplier: { name: "Rocky Linux", href: "https://rockylinux.org", packages: "signed Rocky Linux 10 RPM packages" },
		...derived("ember"),
	},
	{
		id: "acornoci",
		tagline: "A computer of its own, for your agent.",
		meta: {
			title: "AcornOCI: give your agent a computer of its own",
			description: "A small, complete Linux system in a container. Put your coding agent in it and let it work away from your own system. Coming soon.",
		},
		hero: {
			title: ["Give your agent", "a computer of its own."],
			lead: "AcornOCI is a small, complete Linux system in a container. Put your coding agent in it and let it install, try and break things there. It only sees the folders you share.",
		},
		supplier: ALPINE,
		...derived("acornoci"),
		init: "None is started",
		admin: "None: the shell starts as root",
		desktop: CONTAINER.command,
		kernel: "The host's",
	},
	{
		id: "acorn",
		tagline: "Small enough to get to know.",
		meta: {
			title: "AcornOS: a Linux desktop small enough to get to know",
			description: "A light Linux desktop made of few, simple parts. It keeps two copies of itself, so you can change it and go back.",
		},
		hero: {
			title: ["A desktop small enough", "to get to know."],
			lead: "AcornOS is a light Linux desktop made of few, simple parts. Look inside, change what you like, and keep the copy that works while you learn.",
		},
		supplier: ALPINE,
		...derived("acorn"),
	},
]

export const variantOf = (id: SystemId) => allVariants.find((v) => v.id === id)!

/** The variants the site shows, in its order: a flavour whose feature flag is off is left out. */
export const variants: Variant[] = FLAVORS.map(({ id }) => variantOf(id))

/** Who supplies the packages, once each, with the systems built from them. */
export const SUPPLIERS: readonly { supplier: Supplier; systems: string[] }[] = [...new Set(variants.map((v) => v.supplier))].map(
	(supplier) => ({ supplier, systems: variants.filter((v) => v.supplier === supplier).map((v) => v.name) }),
)
