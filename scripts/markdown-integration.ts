// Astro integration: after the build, write each page's Markdown at its canonical URL (`/docs/installation/` -> `/docs/installation.md`, `/` -> `/index.md`),
// converted from the page's <main>, so agents asking for `Accept: text/markdown` get the same content.
import { access, readFile, readdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { AstroIntegration } from "astro"
import { parseHTML } from "linkedom"
import TurndownService from "turndown"
// @ts-expect-error turndown-plugin-gfm ships no types
import { gfm } from "turndown-plugin-gfm"

async function pages(dir: string): Promise<string[]> {
	const found: string[] = []
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) found.push(...(await pages(path)))
		else if (entry.name === "index.html") found.push(path)
	}
	return found
}

function converter(): { td: TurndownService; base: { url: string } } {
	const base = { url: "" }
	const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-", emDelimiter: "*" })
	td.use(gfm)
	const absolute = (url: string) => {
		try {
			return new URL(url, base.url).href
		} catch {
			return url
		}
	}
	// Every <pre> is a fenced block with its text exactly; Shiki puts the language in data-language.
	td.addRule("fenced-pre", {
		filter: "pre",
		replacement: (_content, node) => {
			const el = node as unknown as Element
			const language = el.getAttribute("data-language") ?? ""
			const code = (el.textContent ?? "").replace(/\n$/, "")
			return `\n\n\`\`\`${language === "plaintext" ? "" : language}\n${code}\n\`\`\`\n\n`
		},
	})
	td.addRule("links", {
		filter: (node) => node.nodeName === "A" && !!node.getAttribute("href"),
		replacement: (content, node) => {
			const text = content.replace(/\s+/g, " ").trim()
			if (!text) return ""
			const href = absolute((node as unknown as Element).getAttribute("href")!)
			const title = (node as unknown as Element).getAttribute("title")
			return `[${text}](${href}${title ? ` "${title.replace(/"/g, "'")}"` : ""})`
		},
	})
	td.addRule("images", {
		filter: "img",
		replacement: (_content, node) => {
			const el = node as unknown as Element
			const alt = (el.getAttribute("alt") ?? "").trim()
			const src = el.getAttribute("src")
			return alt && src ? `![${alt}](${absolute(src)})` : ""
		},
	})
	// kbd and code are both inline code.
	td.addRule("kbd", { filter: "kbd", replacement: (content) => (content.trim() ? `\`${content}\`` : "") })
	// A description list reads as "- term: description".
	td.addRule("dt", { filter: "dt", replacement: (content) => `\n- ${content.trim()}: ` })
	td.addRule("dd", { filter: "dd", replacement: (content) => `${content.trim()}\n` })
	td.addRule("dl", { filter: "dl", replacement: (content) => `\n\n${content.trim().replace(/\n{2,}/g, "\n")}\n\n` })
	return { td, base }
}

function convert(html: string, pageUrl: string, td: TurndownService, base: { url: string }): string | undefined {
	const { document } = parseHTML(html)
	base.url = pageUrl
	const main = document.querySelector("main")
	if (!main) return undefined
	for (const el of main.querySelectorAll('[aria-hidden="true"], svg, button, script, style, noscript, .code-marks, .code-head__kind, .code-notes__n, .numbered__n')) el.remove()
	// The same facts follow as a description list, which Markdown can carry.
	for (const el of main.querySelectorAll('[data-markdown="skip"]')) el.remove()
	for (const img of main.querySelectorAll("img")) if (!(img.getAttribute("alt") ?? "").trim()) img.remove()
	// Shiki highlights Rhai with the Rust grammar; a .rhai file label says what it really is.
	for (const specimen of main.querySelectorAll(".code-specimen")) {
		const name = specimen.querySelector(".code-head__name")?.textContent ?? ""
		const pre = specimen.querySelector("pre")
		if (pre && /\.rhai\b/.test(name) && pre.getAttribute("data-language") === "rust") pre.setAttribute("data-language", "rhai")
	}
	// A code block's header (label and source) becomes one plain line above the fence.
	for (const head of main.querySelectorAll(".code-head")) {
		const text = [...head.querySelectorAll(".code-head__name, .code-head__source")].map((s) => (s.textContent ?? "").trim()).filter(Boolean).join(" ")
		const p = document.createElement("p")
		p.textContent = text
		head.replaceWith(text ? p : document.createTextNode(""))
	}
	// The page's own table of contents repeats its headings.
	for (const toc of main.querySelectorAll(".toc")) toc.remove()
	// Other navigation (previous and next page) becomes a list of its links.
	for (const nav of main.querySelectorAll("nav")) {
		const list = document.createElement("ul")
		for (const a of nav.querySelectorAll("a")) {
			const li = document.createElement("li")
			li.append(a.cloneNode(true))
			list.append(li)
		}
		nav.replaceWith(list)
	}
	// A link holding several spans ("Download the ISO" "1.6 GiB") keeps them apart.
	for (const a of main.querySelectorAll("a")) for (const child of [...a.children]) if (child.previousSibling) child.before(document.createTextNode(" "))
	// A heading that is only a self-link (a permalink anchor) is just its text.
	for (const h of main.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
		const a = h.children.length === 1 && h.children[0]!.tagName === "A" ? h.children[0]! : undefined
		if (a && (h.textContent ?? "").trim() === (a.textContent ?? "").trim()) a.replaceWith(...[...a.childNodes])
	}
	// A heading set in several spans ("Let your agent build." "Keep your system intact.") reads as one line.
	for (const h of main.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
		for (const child of [...h.children].slice(1)) child.before(document.createTextNode(" "))
		for (const br of h.querySelectorAll("br")) br.replaceWith(document.createTextNode(" "))
	}
	// The animated name (/bloodloss/) reads as its text, not as its picture.
	for (const name of main.querySelectorAll("blood-loss")) name.replaceWith(document.createTextNode(name.querySelector("img")?.getAttribute("alt") ?? ""))
	// A linked image that points at itself is just the image.
	for (const a of main.querySelectorAll("a")) {
		const img = a.children.length === 1 && a.children[0]!.tagName === "IMG" ? a.children[0]! : undefined
		if (img && a.getAttribute("href") === img.getAttribute("src") && !(a.textContent ?? "").trim()) a.replaceWith(img)
	}
	let body = td.turndown(main.innerHTML)
	body = body
		.replace(/[ \t]+$/gm, "")
		.replace(/\n{3,}/g, "\n\n")
		.trim()
	const title = document.querySelector("title")?.textContent?.trim() ?? ""
	const description = document.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? ""
	const url = document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? pageUrl
	const q = (s: string) => JSON.stringify(s)
	return `---\ntitle: ${q(title)}\ndescription: ${q(description)}\nurl: ${q(url)}\n---\n\n${body}\n`
}

export function markdownPages(site: string): AstroIntegration {
	return {
		name: "markdown-pages",
		hooks: {
			"astro:build:done": async ({ dir }) => {
				const root = fileURLToPath(dir)
				const { td, base } = converter()
				let written = 0
				for (const file of await pages(root)) {
					const html = await readFile(file, "utf8")
					// Skip redirect stubs.
					if (/http-equiv=["']?refresh/i.test(html)) continue
					const route = file.slice(root.length - 1, -"index.html".length)
					if (/\/404\/$/.test(route)) continue
					const markdown = convert(html, new URL(route, site).href, td, base)
					if (!markdown) continue
					const name = route === "/" ? "index" : route.slice(1, -1)
					// The .md and .txt names must be free: a page called llms or robots would overwrite a real file.
					for (const ext of ["md", "txt"]) {
						const exists = await access(join(root, `${name}.${ext}`)).then(() => true, () => false)
						if (exists) throw new Error(`markdown-pages: ${name}.${ext} already exists in the build output; page ${route} would overwrite it`)
					}
					await writeFile(join(root, `${name}.md`), markdown)
					await writeFile(join(root, `${name}.txt`), markdown)
					written++
				}
				console.log(`markdown-pages: wrote ${written} Markdown pages (.md and .txt)`)
			},
		},
	}
}
