// The docs as the site shows them: the pages of src/docs with their links pointed at the site's addresses,
// and their text for llms-full.txt and the meta descriptions.
import { plainText, type ContentBlock, type RichText } from "@levitate/docs-content"
import { mapText } from "../docs/compose"
import { GROUPS, PAGES, type Page } from "../docs/pages"
import { FEATURES } from "./features"
import { movedDoc } from "./moved"

const isShown = (page: Page) => FEATURES.ember || page.slug !== "emberos"

/** The docs navigation. */
export const docsNav = GROUPS.map((group) => ({ ...group, pages: group.pages.filter(isShown) }))

export const docsHref = (slug: string): string => `/docs/${slug}/`

/** Where the docs open. */
export const DOCS_START = docsHref("installation")

/** A link inside a text, at the address its page has here, with the trailing slash the pages are served at. */
function siteHref(target: string): string {
	if (!target.startsWith("/") || target.startsWith("//")) return target
	const [path, hash = ""] = target.split(/(?=#)/) as [string, string?]
	const slug = path.match(/^\/docs\/([^/.]+)\/?$/)?.[1]
	const moved = slug && movedDoc(slug)
	if (moved) return hash && !moved.includes("#") ? `${moved}${hash}` : moved
	const last = path.slice(path.lastIndexOf("/") + 1)
	return `${path.endsWith("/") || last.includes(".") ? path : `${path}/`}${hash}`
}

function siteLinks<T extends string | RichText>(text: T): T {
	if (typeof text === "string") return text
	return text.map((node) => (typeof node !== "string" && node.type === "link" ? { ...node, href: siteHref(node.href) } : node)) as T
}

/** Every page of the docs, ready to show. */
export const docsPages: readonly Page[] = PAGES.filter(isShown).map((page) => ({
	...page,
	intro: siteLinks(page.intro),
	sections: page.sections.map((section) => ({ ...section, content: section.content.map((block) => mapText(block, siteLinks)) })),
}))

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
export function pageText(content: Page): string {
	return [
		`## ${content.title}`,
		plainText(content.intro),
		...content.sections.flatMap((section) => [
			`${"#".repeat((section.level ?? 2) + 1)} ${section.title}`,
			...section.content.flatMap(blockText),
		]),
	].join("\n\n")
}
