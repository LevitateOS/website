// The site's view of the generated docs: which pages each system has, their URLs, and the
// page text for llms.txt. A system's docs live at /docs/<slug>/ in its flavour; distro pages come
// out in that flavour's version, shared pages are identical. AcornOCI has only the pages that are
// true of a container: no installation, updating, A/B or tool pages.
import {
	docsFor,
	docsNav as allDocsNav,
	plainText,
	type ContentBlock,
	type DocsContent,
	type DocsSlug,
	type NavSection,
	type RichText,
} from "@levitate/docs-content"
import { FEATURES } from "./features"
import { href, sourceOf, type SystemId } from "./flavor"

const distroSlugs = new Set(allDocsNav.flatMap((section) => section.items.filter((i) => i.distro).map((i) => i.slug)))

/** The docs navigation the site shows: a page for a disabled flavour is left out. */
export const docsNav = allDocsNav
	.map((section) => ({ ...section, items: section.items.filter((item) => FEATURES.ember || item.slug !== "emberos") }))
	.filter((section) => section.items.length > 0)

/** AcornOCI's own page. */
const isAcornOci = (slug: string) => slug === "acornoci"

/** What of the docs applies to AcornOCI beside its own page: whole sections, and single pages of Architecture. */
const ACORNOCI_SECTIONS: readonly string[] = ["Package Manager", "Helpers"]
const ACORNOCI_PAGES: readonly DocsSlug[] = ["faq", "how-we-compare", "variants"]

const acornociNav: NavSection[] = [
	{ title: "Getting Started", items: docsNav.flatMap((section) => section.items).filter((item) => isAcornOci(item.slug)) },
	...docsNav
		.map((section) =>
			ACORNOCI_SECTIONS.includes(section.title)
				? section
				: { ...section, items: section.items.filter((item) => (ACORNOCI_PAGES as readonly string[]).includes(item.slug)) },
		)
		.filter((section) => section.items.length > 0),
]

/** The docs navigation of one system. */
export const docsNavOf = (system: SystemId): NavSection[] => (system === "acornoci" ? acornociNav : docsNav)

/** Whether a system's docs have the page. */
export const hasDocsPage = (slug: string, system: SystemId): boolean =>
	docsNavOf(system).some((section) => section.items.some((item) => item.slug === slug))

/** Where a system's docs start. */
export const docsStart = (system: SystemId): string => docLink(system === "acornoci" ? "acornoci" : "getting-started", system)

/** Whether every distro has its own version of the page. */
export function isDistroPage(slug: string): boolean {
	return distroSlugs.has(slug)
}

/** A docs page's URL in a system's flavour; a page that system lacks is the one of the distro it is built from. */
export function docsHref(slug: string, system: SystemId): string {
	return href(`/docs/${slug}/`, hasDocsPage(slug, system) ? system : sourceOf(system).id)
}

/** A hand-written link to a docs page: the slug is typed, so a renamed page fails the typecheck. */
export function docLink(slug: DocsSlug, system: SystemId): string {
	return docsHref(slug, system)
}

/** A site-internal link in a system's flavour, with the trailing slash the pages are served at. */
function localHref(link: string, system: SystemId): string {
	if (!link.startsWith("/") || link.startsWith("//")) return link
	const [path, hash] = link.split(/(?=#)/)
	const docs = path.match(/^\/docs\/([^/.]+)\/?$/)
	if (docs) return `${docsHref(docs[1], system)}${hash ?? ""}`
	const last = path.slice(path.lastIndexOf("/") + 1)
	const slashed = path.endsWith("/") || last.includes(".") ? path : `${path}/`
	return href(`${slashed}${hash ?? ""}`, system)
}

function localText<T extends string | RichText>(text: T, system: SystemId): T {
	if (typeof text === "string") return text
	return text.map((node) => {
		if (typeof node === "string" || node.type !== "link") return node
		// The page is not built while its flag is off, so a link to it would lead nowhere.
		if (!FEATURES.ember && /^\/docs\/emberos(?![\w-])/.test(node.href)) return node.text
		return { ...node, href: localHref(node.href, system) }
	}) as T
}

function localBlock(block: ContentBlock, system: SystemId): ContentBlock {
	const t = <T extends string | RichText>(text: T) => localText(text, system)
	switch (block.type) {
		case "text":
		case "note":
			return { ...block, content: t(block.content) }
		case "list":
			return {
				...block,
				items: block.items.map((item) =>
					typeof item === "string" || Array.isArray(item)
						? t(item)
						: { ...item, text: t(item.text), children: item.children?.map(t) },
				),
			}
		case "table":
			return { ...block, headers: block.headers.map(t), rows: block.rows.map((row) => row.map(t)) }
		case "interactive":
			return {
				...block,
				intro: block.intro && t(block.intro),
				steps: block.steps.map((step) => ({ ...step, description: t(step.description) })),
			}
		case "qa":
			return {
				...block,
				items: block.items.map((item) => ({
					question: t(item.question),
					answer: item.answer.map((answer) => localBlock(answer, system)),
				})),
			}
		case "code":
		case "command":
			return block
	}
}

/** The page with its internal links pointed into a system's flavour. */
export function localize(content: DocsContent, system: SystemId): DocsContent {
	return {
		...content,
		intro: content.intro && localText(content.intro, system),
		sections: content.sections.map((section) => ({
			...section,
			content: section.content.map((block) => localBlock(block, system)),
		})),
	}
}

/** Every page of a system's docs, by slug. */
export function pagesOf(system: SystemId): Record<string, DocsContent> {
	return Object.fromEntries(Object.entries(docsFor(sourceOf(system).id)).filter(([slug]) => hasDocsPage(slug, system)))
}

function blockText(block: ContentBlock): string[] {
	switch (block.type) {
		case "text":
			return [plainText(block.content)]
		case "note":
			return [`Note: ${plainText(block.content)}`]
		case "code":
			return ["```", block.content, "```"]
		case "command":
			return [
				`${block.description}:`,
				"```",
				...(Array.isArray(block.command) ? block.command : [block.command]),
				"```",
			]
		case "list":
			return block.items.map(
				(item) => `- ${plainText(typeof item === "string" || Array.isArray(item) ? item : item.text)}`,
			)
		case "table":
			return [
				`| ${block.headers.map(plainText).join(" | ")} |`,
				...block.rows.map((row) => `| ${row.map(plainText).join(" | ")} |`),
			]
		case "interactive":
			return block.steps.map((step) => `- \`${step.command}\`: ${plainText(step.description)}`)
		case "qa":
			return block.items.flatMap((item) => [`Q: ${plainText(item.question)}`, ...item.answer.flatMap(blockText)])
	}
}

/** Plain text of one content block (no Markdown fences), for structured data and meta excerpts. */
export function plainBlockText(block: ContentBlock): string {
	switch (block.type) {
		case "text":
		case "note":
			return plainText(block.content).trim()
		case "code":
			return block.content.trim()
		case "command": {
			const cmds = Array.isArray(block.command) ? block.command.join(" ") : block.command
			return `${block.description}: ${cmds}`.trim()
		}
		case "list":
			return block.items
				.map((item) => plainText(typeof item === "string" || Array.isArray(item) ? item : item.text).trim())
				.filter(Boolean)
				.join(" ")
		case "table":
			return block.rows.map((row) => row.map(plainText).join(" — ")).join(". ")
		case "interactive":
			return block.steps.map((step) => `${step.command}: ${plainText(step.description)}`).join(" ")
		case "qa":
			return block.items
				.map((item) => `${plainText(item.question)} ${item.answer.map(plainBlockText).join(" ")}`.trim())
				.join(" ")
	}
}

/** A page as Markdown-ish plain text, for llms-full.txt. */
export function pageText(content: DocsContent): string {
	return [
		`## ${content.title}`,
		...(content.intro ? [plainText(content.intro)] : []),
		...content.sections.flatMap((section) => [
			`${"#".repeat((section.level ?? 2) + 1)} ${section.title}`,
			...section.content.flatMap(blockText),
		]),
	].join("\n\n")
}
