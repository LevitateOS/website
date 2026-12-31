// Puts the site's docs pages together from the texts of @levitate/docs-content. The install guide on the
// ISOs shows those texts page by page, one set for each system; the site has one set for all systems, on
// fewer pages, so it takes the sections it needs and leaves out what another page already says.
import { docsFor, plainText, type ContentBlock, type DocsSlug, type RichText, type Section } from "@levitate/docs-content"
import type { DistroId } from "../lib/flavor"

type Text = string | RichText

/** Words that name one system or an old state, and what the shared page says instead. */
type Swap = readonly [from: string, to: string]

const SHARED_SWAPS: readonly Swap[] = [
	["Boot from the LevitateOS ISO", "Boot from the ISO"],
	["LevitateOS's boot files", "The boot files"],
	["LevitateOS requires UEFI", "The systems need UEFI"],
	["LevitateOS cannot start on it", "our systems cannot start on it"],
	["named LevitateOS", "named after the system"],
	["choose LevitateOS", "choose it"],
	["If LevitateOS is not in the menu", "If it is not in the menu"],
	["LevitateOS is installed", "the system is installed"],
	["does not know LevitateOS's key yet", "does not know our key yet"],
	["start straight into LevitateOS", "start straight into the system"],
]

/** Links that carry the title of a source page, and what they say here. */
const LINK_NAMES: Record<string, string> = {
	"Getting Started": "Install",
	Installation: "Install",
	"Installation Guide": "Install",
	"Base System": "step 6",
	Configuration: "step 10",
	"Boot & Finish": "step 15",
	"Post-Installation": "After installing",
	"Post-Installation: Software with Recipe": "Software with Recipe",
	"CLI Reference": "Recipe commands",
	"Recipe Format": "Recipe format",
	"Acquire Helpers": "Acquire",
	"Command Helpers": "Commands",
	"A/B Roots": "A/B roots",
	"Back Up Your Files": "Back up your files",
}

function swapText<T extends Text>(text: T, swaps: readonly Swap[], used: Set<Swap>): T {
	const plain = (value: string) => {
		let out = value
		for (const swap of swaps) {
			if (!out.includes(swap[0])) continue
			used.add(swap)
			out = out.replaceAll(swap[0], swap[1])
		}
		return out
	}
	if (typeof text === "string") return plain(text) as T
	// A name filled into a text is a piece of its own: join the plain pieces first, so a phrase is found whole.
	const joined: RichText = []
	for (const node of text) {
		const last = joined.at(-1)
		if (typeof node === "string" && typeof last === "string") joined[joined.length - 1] = last + node
		else joined.push(node)
	}
	return joined.map((node) => (typeof node === "string" ? plain(node) : node.type === "code" ? node : { ...node, text: (node.type === "link" && LINK_NAMES[node.text]) || plain(node.text) })) as T
}

/** A block with a change made to each of its texts. Code stays as it is. */
export function mapText(block: ContentBlock, change: <T extends Text>(text: T) => T): ContentBlock {
	switch (block.type) {
		case "text":
		case "note":
			return { ...block, content: change(block.content) }
		case "list":
			return {
				...block,
				items: block.items.map((item) =>
					typeof item === "string" || Array.isArray(item)
						? change(item)
						: { ...item, text: change(item.text), children: item.children?.map((child) => change(child)) },
				),
			}
		case "table":
			return { ...block, headers: block.headers.map((cell) => change(cell)), rows: block.rows.map((row) => row.map((cell) => change(cell))) }
		case "interactive":
			return {
				...block,
				intro: block.intro && change(block.intro),
				steps: block.steps.map((step) => ({ ...step, description: change(step.description) })),
			}
		case "qa":
			return { ...block, items: block.items.map((item) => ({ question: change(item.question), answer: item.answer.map((answer) => mapText(answer, change)) })) }
		case "code":
		case "command":
			return block
	}
}

interface Options {
	/** The system whose version of the page is taken; LevitateOS's by default. */
	system?: DistroId
	/** Further words to change. One that is not found is an error, so a changed source text is noticed. */
	swaps?: readonly Swap[]
	/** Blocks to leave out, by the words they start with. One that is not found is an error. */
	without?: readonly string[]
	/** The heading's level, and its words when they differ. */
	level?: 2 | 3
	title?: string
}

const startOf = (block: ContentBlock): string =>
	block.type === "text" || block.type === "note" ? plainText(block.content) : block.type === "command" ? block.description : block.type === "code" ? block.content : ""

/** One section of a source page, by its title. */
export function take(slug: DocsSlug, title: string, options: Options = {}): Section {
	const { system = "levitate", swaps = [], without = [] } = options
	const section = docsFor(system)[slug].sections.find((entry) => entry.title === title)
	if (!section) throw new Error(`src/docs: the page "${slug}" of @levitate/docs-content has no section "${title}"`)
	const used = new Set<Swap>()
	const change = <T extends Text>(text: T): T => swapText(text, [...swaps, ...SHARED_SWAPS], used)
	const dropped = new Set<string>()
	const content = section.content
		.filter((block) => {
			const cut = without.find((start) => startOf(block).startsWith(start))
			if (cut) dropped.add(cut)
			return !cut
		})
		.map((block) => mapText(block, change))
	for (const swap of swaps) if (!used.has(swap)) throw new Error(`src/docs: "${slug}", "${title}" no longer says "${swap[0]}"`)
	for (const cut of without) if (!dropped.has(cut)) throw new Error(`src/docs: "${slug}", "${title}" has no block that starts with "${cut}"`)
	return { title: options.title ?? section.title, level: options.level ?? section.level, content }
}

/** Every section of a source page but the named ones, in order. */
export function rest(slug: DocsSlug, except: readonly string[] = []): Section[] {
	const titles = docsFor("levitate")[slug].sections.map((section) => section.title)
	for (const title of except) if (!titles.includes(title)) throw new Error(`src/docs: the page "${slug}" of @levitate/docs-content has no section "${title}"`)
	return titles.filter((title) => !except.includes(title)).map((title) => take(slug, title))
}
