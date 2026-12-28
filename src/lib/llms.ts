// llms.txt and llms-full.txt, generated from the docs at build time.
import { plainText } from "@levitate/docs-content"
import { HARDWARE, ramFor } from "@levitate/docs-content/pages"
import { CONTAINER } from "./container"
import { EDITIONS } from "./editions"
import { andList, DEFAULT_DISTRO, FLAVORS, href, INSTALLED, INSTALLED_NAMES, SYSTEM_NAMES, type SystemId } from "./flavor"
import { allNotes, containerNotes, distroOfOs, notesFor, notesPath, releaseInfoOf, releaseLabelOf, formatSize, isoFileName } from "./releases"
import { SUPPLIERS } from "./variants"
import { toolName, toolsOf, TOOLS_INTRO } from "./tools"
import { docsHref, docsNav, docsNavOf, hasDocsPage, isDistroPage, pageText, pagesOf } from "./docs"

// The canonical host is astro.config.ts's `site`.
const site = String(import.meta.env.SITE ?? "").replace(/\/$/, "")

function header(): string {
	return [
		"# LevitateOS",
		"",
		`> ${SYSTEM_NAMES} are independent x86_64 Linux operating systems. Their userlands are built from packages: ${SUPPLIERS.map(({ supplier, systems }) => `${andList(systems)} from ${supplier.packages}`).join("; ")}. Software is managed through Recipe, the package manager where your AI is the maintainer: short, readable Rhai files with pinned checksums and static NEEDS grants that you and your own coding agent (Claude Code, Codex, OpenCode, Antigravity) can maintain in a local folder or Git repo. Recipes that launch programs run inside isolated Ginux domains; recipes that do not are host-confined by Recipe. The systems that install from an ISO (${INSTALLED_NAMES}) default to A/B roots managed by recab: the booted root is locked read-only and system changes land in the unlocked other root so mistakes can break safely; mutable single-root mode is an explicit opt-in. AcornOCI is a disposable container with Recipe inside and one root: when it breaks, throw the container away and start a new one.`,
		"",
		"Systems:",
		...EDITIONS.map(({ name, formLabel, summary, status, facts, compare }) => `- **${name}** (${formLabel.toLowerCase()}): ${summary} Good for: ${compare.goodFor.replace(/^./, (c) => c.toLowerCase())}; runs on: ${facts.runsOn}; C library: ${facts.libc}; init: ${facts.init}; interface: ${facts.interface}; kernel: ${facts.kernel}; system changes: ${facts.changes}; format: ${facts.format}; status: ${status}.`),
		"",
		"Releases:",
		...FLAVORS.map((d) => {
			const release = releaseInfoOf(d.id)
			if (d.id === "acornoci") {
				if (!release?.container) return `- **${d.name}**: coming soon, not released yet; no registry has an image. \`cargo xtask build container acorn\` builds \`${CONTAINER.archive}\` (${CONTAINER.size}, measured on ${CONTAINER.measured}) from source. It leaves out Recipe's ${CONTAINER.compilerSize} compiler image. We ran it with ${CONTAINER.engine}, with and without root: it starts /bin/sh, HTTPS works, and Recipe installs ready-made programs as the account acorn. Recipes that build from source do not work in the container yet. We have not tried Docker or Railway.`
				const container = release.container
				return `- **${d.name}** ${release.version} (${releaseLabelOf(notesFor("acornos", release.version))}, ${release.date}): container image ${CONTAINER.tag} (also :stable and :latest, digest ${container.digest}); OCI archive ${container.url} (${formatSize(container.size)}), SHA-256 ${container.sha256}. It runs ${CONTAINER.command} in Podman and includes recmcp for MCP clients; pull it with \`podman pull ${CONTAINER.tag}\` and start recmcp with \`podman exec -i acornoci recmcp --host-asks\`.`
			}
			if (!release?.iso || !release.notes) return `- **${d.name}**: coming soon, not released yet.`
			const iso = { ...release, iso: release.iso, notes: release.notes, parts: [] }
			const os = d.id === "acorn" ? "acornos" : d.id === "ember" ? "emberos" : "levitateos"
			return `- **${d.name}** ${release.version} (${releaseLabelOf(notesFor(os, release.version))}, ${release.date}): ISO ${isoFileName(iso)} (${formatSize(release.iso.size)}), SHA-512 ${release.iso.sha512}, notes ${release.notes}`
		}),
		"",
		`Hardware for an ISO: ${HARDWARE.cpu}, ${HARDWARE.disk} disk, UEFI with Secure Boot disabled. Memory: ${INSTALLED.map((d) => `${d.name} ${ramFor(d.source.profile)}`).join("; ")}.`,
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
	const pages = (id: SystemId): Record<string, Intro> => pagesOf(id)
	const link = (title: string, path: string) => `- [${title}](${site}${path})`
	const distroSections = FLAVORS.map((d) => {
		const notes = allNotes.filter((n) => distroOfOs(n.os) === d.id)
		return [
			`## ${d.name}`,
			"",
			link(`${d.name} home`, href("/", d.id)),
			link(`Recipe (${d.name})`, href("/recipe/", d.id)),
			link(`Download ${d.name}`, href("/download/", d.id)),
			...notes.map((n) => link(`${d.name} ${n.version} release notes`, href(notesPath(n.os, n.version), d.id))),
			...(d.id === "acornoci" ? containerNotes.map((n) => link(`${d.name} ${n.version} release notes`, href(notesPath(n.os, n.version), d.id))) : []),
			`${link(`${d.name} tools`, href("/tools/", d.id))}: ${TOOLS_INTRO[d.id].lead}`,
			...toolsOf(d.id).filter((tool) => tool.page).map((tool) => `${link(`${toolName(tool)} on ${d.name}`, href(`/tools/${tool.id}/`, d.id))}: ${tool.line(d.id)}`),
			link(`Licenses (${d.name})`, href("/licenses/", d.id)),
			link(`Privacy (${d.name})`, href("/privacy/", d.id)),
		].join("\n")
	})
	const compare = ["## Compare", "", link(`${SYSTEM_NAMES} compared`, "/systems/")].join("\n")
	const sections = docsNav.map((section) => {
		const lines = section.items.flatMap((item) =>
			isDistroPage(item.slug)
				? FLAVORS.filter((d) => hasDocsPage(item.slug, d.id)).map((d) => `${link(`${item.title} (${d.name})`, docsHref(item.slug, d.id))}${about(pages(d.id)[item.slug])}`)
				: [`${link(item.title, docsHref(item.slug, "levitate"))}${about(pages("levitate")[item.slug])}`],
		)
		return [`## Docs: ${section.title}`, "", ...lines].join("\n")
	})
	const copies = FLAVORS.filter((d) => d.id !== DEFAULT_DISTRO)
	const copyPaths = copies.map((d) => `\`${href("/docs/<page>.md", d.id)}\``)
	const copyLine =
		copies.length === 1
			? `the ${copies[0]!.name} copy lives under ${copyPaths[0]}.`
			: `the ${andList(copies.map((d) => d.name))} copies live under ${andList(copyPaths)}.`
	const how = [
		`Every page on this site is also available as Markdown: append \`.md\` or \`.txt\` to its URL (the root is \`/index.md\` or \`/index.txt\`), or request any page URL with \`Accept: text/markdown\`. Shared docs pages are listed once; ${copyLine} AcornOCI has only the pages that apply to it.`,
	].join("\n")
	return withMarkdownLinks([header(), how, compare, ...distroSections, ...sections].join("\n\n")) + "\n"
}

/** Every page's text: the shared pages once, and each distro's own pages. */
export function llmsFull(): string {
	const shared = pagesOf("levitate")
	const parts = [header()]
	for (const d of FLAVORS) {
		const pages = pagesOf(d.id)
		parts.push(`# ${d.name}`)
		if (d.id === "acornoci") parts.push("AcornOCI has no docs pages of its own beside the shared ones below; start with the page AcornOCI.")
		for (const section of docsNavOf(d.id)) {
			for (const item of section.items) if (isDistroPage(item.slug)) parts.push(pageText(pages[item.slug]!))
		}
	}
	parts.push("# Shared pages")
	for (const section of docsNav) {
		for (const item of section.items) if (!isDistroPage(item.slug)) parts.push(pageText(shared[item.slug]!))
	}
	return withMarkdownLinks(parts.join("\n\n---\n\n")) + "\n"
}
