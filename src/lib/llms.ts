// llms.txt and llms-full.txt, generated from the docs at build time.
import { plainText } from "@levitate/docs-content"
import { HARDWARE, ramFor } from "@levitate/docs-content/pages"
import { CONTAINER } from "./container"
import { EDITIONS, editionsOf } from "./editions"
import { andList, DEFAULT_DISTRO, FLAVORS, href, SYSTEM_NAMES, type DistroId } from "./flavor"
import { allNotes, notesPath, osKey, releaseOf, RELEASE_LABEL, formatSize, isoFileName } from "./releases"
import { variants } from "./variants"
import { docsHref, docsNav, isDistroPage, pageText, pagesOf } from "./docs"

// The canonical host is astro.config.ts's `site`.
const site = String(import.meta.env.SITE ?? "").replace(/\/$/, "")

function header(): string {
	return [
		"# LevitateOS",
		"",
		`> ${SYSTEM_NAMES} are independent x86_64 Linux operating systems whose userlands are built from ${andList(variants.map((v) => v.supplier.packages))} respectively. Software is managed through Recipe: short, readable Rhai files with pinned checksums and static NEEDS grants that you and your own coding agent (Claude Code, Codex, Antigravity, OpenCode) can maintain in a local folder or Git repo. Recipes that launch programs run inside isolated Ginux domains; recipes that do not are host-confined by Recipe. Installed systems default to two A/B roots where the booted root is locked read-only and system changes land in the unlocked other root; mutable single-root mode (without Recab) is an explicit opt-in.`,
		"",
		"Systems and the forms they come in (AcornOS is one system in two forms, a desktop and a container):",
		...EDITIONS.map(({ name, formLabel, facts }) => `- **${name}** (${formLabel.toLowerCase()}): runs on: ${facts.runsOn}; C library: ${facts.libc}; init: ${facts.init}; interface: ${facts.interface}; kernel: ${facts.kernel}; system changes: ${facts.changes}; format: ${facts.format}; status: ${facts.status}.`),
		"",
		"Releases:",
		...FLAVORS.map((d) => {
			const release = releaseOf(d.id)
			if (!release) return `- **${d.osName}**: coming soon, not released yet.`
			return `- **${d.osName}** ${release.version} (${RELEASE_LABEL}, ${release.date}): ISO ${isoFileName(release)} (${formatSize(release.iso.size)}), SHA-512 ${release.iso.sha512}, notes ${release.notes}`
		}),
		`- **AcornOS container**: not published; there is no registry image. \`cargo xtask build container acorn\` builds \`${CONTAINER.archive}\` (${CONTAINER.size}) from source.`,
		"",
		`Hardware for an ISO: ${HARDWARE.cpu}, ${HARDWARE.disk} disk, UEFI with Secure Boot disabled. Memory: ${FLAVORS.map((d) => `${d.osName} ${ramFor(d.profile)}`).join("; ")}.`,
	].join("\n")
}

/** The canonical Markdown URL of a page on this site: `/docs/x/` is `/docs/x.md`, the root `/index.md`. Other URLs stay as they are. */
function markdownUrl(url: string): string {
	if (!url.startsWith(`${site}/`) && url !== site) return url
	const { pathname } = new URL(url)
	if (/\.[a-z][a-z0-9]*$/i.test(pathname)) return url
	return `${site}${pathname === "/" ? "/index" : pathname.replace(/\/$/, "")}.md`
}

/** Every site URL in a text, in its Markdown form. */
const withMarkdownLinks = (text: string) => text.replace(new RegExp(`${site.replace(/[.]/g, "\\.")}[^\\s)>]*`, "g"), (url) => markdownUrl(url.replace(/#.*$/, "")))

/** The page index: every page that has Markdown, and each distro page once per distro. */
export function llmsIndex(): string {
	type Intro = { intro?: Parameters<typeof plainText>[0] }
	const about = (page: Intro | undefined) => (page?.intro ? `: ${plainText(page.intro)}` : "")
	const pages = (id: DistroId) => pagesOf(id) as Record<string, Intro>
	const link = (title: string, path: string) => `- [${title}](${site}${path})`
	const distroSections = FLAVORS.map((d) => {
		const notes = allNotes.filter((n) => n.os === osKey(d.id))
		return [
			`## ${d.osName}`,
			"",
			link(`${d.osName} home`, href("/", d.id)),
			...editionsOf(d.id).slice(1).map((edition) => link(edition.name, edition.path)),
			link(`Recipe (${d.osName})`, href("/recipe/", d.id)),
			link(`Download ${d.osName}`, href("/download/", d.id)),
			...notes.map((n) => link(`${d.osName} ${n.version} release notes`, href(notesPath(n.os, n.version), d.id))),
			link(`Licenses (${d.osName})`, href("/licenses/", d.id)),
			link(`Privacy (${d.osName})`, href("/privacy/", d.id)),
		].join("\n")
	})
	const compare = ["## Compare", "", link(`${SYSTEM_NAMES} compared`, "/systems/")].join("\n")
	const sections = docsNav.map((section) => {
		const lines = section.items.flatMap((item) =>
			isDistroPage(item.slug)
				? FLAVORS.map((d) => `${link(`${item.title} (${d.osName})`, docsHref(item.slug, d.id))}${about(pages(d.id)[item.slug])}`)
				: [`${link(item.title, docsHref(item.slug, "levitate"))}${about(pages("levitate")[item.slug])}`],
		)
		return [`## Docs: ${section.title}`, "", ...lines].join("\n")
	})
	const copies = FLAVORS.filter((d) => d.id !== DEFAULT_DISTRO)
	const copyPaths = copies.map((d) => `\`${href("/docs/<page>.md", d.id)}\``)
	const copyLine =
		copies.length === 1
			? `the ${copies[0]!.osName} copy lives under ${copyPaths[0]}.`
			: `the ${andList(copies.map((d) => d.osName))} copies live under ${andList(copyPaths)}.`
	const how = [
		`Every page on this site is also available as Markdown: append \`.md\` or \`.txt\` to its URL (the root is \`/index.md\` or \`/index.txt\`), or request any page URL with \`Accept: text/markdown\`. Shared docs pages are listed once; ${copyLine}`,
	].join("\n")
	return withMarkdownLinks([header(), how, compare, ...distroSections, ...sections].join("\n\n")) + "\n"
}

/** Every page's text: the shared pages once, and each distro's own pages. */
export function llmsFull(): string {
	const shared = pagesOf("levitate") as Record<string, Parameters<typeof pageText>[0]>
	const parts = [header()]
	for (const d of FLAVORS) {
		const pages = pagesOf(d.id) as Record<string, Parameters<typeof pageText>[0]>
		parts.push(`# ${d.osName}`)
		for (const section of docsNav) {
			for (const item of section.items) if (isDistroPage(item.slug)) parts.push(pageText(pages[item.slug]!))
		}
	}
	parts.push("# Shared pages")
	for (const section of docsNav) {
		for (const item of section.items) if (!isDistroPage(item.slug)) parts.push(pageText(shared[item.slug]!))
	}
	return withMarkdownLinks(parts.join("\n\n---\n\n")) + "\n"
}
