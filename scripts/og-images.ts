// Renders the link-preview (Open Graph) cards into public/og/*.png, 1200x630 each.
//
//   bun run og
//
// Every card is one HTML document (fonts, frame art, screenshots and marks come from
// public/, colours from the distros' own looks, text from the site's own data) that the
// Chromium headless shell screenshots. Binary: $OG_CHROME, else the first
// ~/.cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell. If that binary
// misses shared libraries, point LD_LIBRARY_PATH at a directory that has them, for example:
//   LD_LIBRARY_PATH=/path/to/libroot/usr/lib64 bun run og
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs"
import { homedir, tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"
import { DISTROS, type DistroId } from "@levitate/docs-content/distros"
import { docsNav } from "@levitate/docs-content"
import { desktopOn, INIT_NAME, KERNEL_LINE_NAME } from "@levitate/docs-content/pages"

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "..")
const pub = (path: string) => pathToFileURL(join(root, "public", path)).href
const outDir = join(root, "public", "og")

// ---------- per-distro look ----------

const looks = Object.fromEntries(DISTROS.map((d) => [d.id, d.look.dark])) as Record<DistroId, (typeof DISTROS)[number]["look"]["dark"]>

// Frame art and its slice in source pixels (top right bottom left), as the site slices it.
const frames: Record<DistroId, { art: string; slice: string }> = {
	levitate: { art: "art/levitate-frame.webp", slice: "154 154 154 154" }, // 15% 10% of 1536x1024
	acorn: { art: "art/acorn/frame-hero.webp", slice: "155 151 154 152" },
}

const marks: Record<DistroId, string> = {
	levitate: "brand/levitate-lockup-paper.svg",
	acorn: "brand/acorn-lockup-paper.svg",
}

const stack: Record<DistroId, string> = {
	levitate: "glibc · systemd · KDE Plasma",
	acorn: "musl · OpenRC · LXQt",
}

const screenshots: Record<DistroId, string> = {
	levitate: "screenshots/levitate/recipe-browse.webp",
	acorn: "screenshots/acorn/recipe-browse.webp",
}

// ---------- real content ----------

// src/lib/releases.ts needs Vite (import.meta.glob), so its two inputs are read directly.
const releaseData = JSON.parse(readFileSync(join(root, "src/data/releases.json"), "utf8")) as Record<string, { version: string; date: string } | null>
const RELEASE_LABEL = readFileSync(join(root, "src/lib/releases.ts"), "utf8").match(/RELEASE_LABEL = "([^"]+)"/)?.[1] ?? "preview"
const releaseOf = (distro: DistroId) => releaseData[distro === "levitate" ? "levitateos" : "acornos"]
const distroName = (distro: DistroId) => DISTROS.find((d) => d.id === distro)!.osName

/** The ripgrep recipe exactly as RecipePage.astro shows it, lines 9-20 of the code without the blank line. */
function recipeExcerpt(): string[] {
	const page = readFileSync(join(root, "src/components/pages/RecipePage.astro"), "utf8")
	const code = page.match(/const recipeCode = `([\s\S]*?)`\n/)?.[1]
	if (!code) throw new Error("recipeCode not found in RecipePage.astro")
	const lines = code.split("\n")
	const from = lines.findIndex((l) => l.startsWith("const PACKAGE"))
	const to = lines.findIndex((l) => l.startsWith("const FILES"))
	return lines.slice(from, to).filter((l) => l.trim() !== "")
}

const MAX_CODE_CHARS = 38
function truncate(line: string): string {
	return line.length <= MAX_CODE_CHARS ? line : `${line.slice(0, MAX_CODE_CHARS - 1)}…`
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

function highlight(line: string): string {
	const out: string[] = []
	const re = /("[^"]*…?"?)|(\b[A-Z][A-Z_]+\b)|(\bconst\b)|(\b\d[\w.]*\b)|([#{}:;,]+)|(\s+)|(\w+)|(.)/g
	let m: RegExpExecArray | null
	while ((m = re.exec(line))) {
		const [t, str, constant, kw, num, punct] = m
		if (str) out.push(`<span class="s">${esc(t)}</span>`)
		else if (constant) out.push(`<span class="c">${esc(t)}</span>`)
		else if (kw) out.push(`<span class="k">${esc(t)}</span>`)
		else if (num) out.push(`<span class="c">${esc(t)}</span>`)
		else if (punct) out.push(`<span class="p">${esc(t)}</span>`)
		else out.push(esc(t))
	}
	// A string cut by the truncation has no closing quote: the pattern above still takes it whole.
	return out.join("")
}

const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

// ---------- cards ----------

interface Card {
	file: string
	distro: DistroId
	/** The mark at the top: a distro lockup, or the Recipe mark with its name. */
	brand: "distro" | "recipe"
	/** Headline lines; *text* is the italic emphasis. */
	headline: string[]
	size: number
	line: string
	footLeft: string
	footRight: string
	media: "screenshot" | "code" | "docs" | "facts"
	mediaWidth: number
}

const cards: Card[] = []
for (const distro of ["levitate", "acorn"] as const) {
	const acorn = distro === "acorn"
	const name = distroName(distro)
	const domain = acorn ? "levitateos.org/acorn" : "levitateos.org"
	const release = releaseOf(distro)

	cards.push({
		file: acorn ? "acorn.png" : "levitate.png",
		distro,
		brand: "distro",
		headline: acorn ? ["The fewest parts", "*that do the job.*"] : ["Know what", "you *run.*"],
		size: acorn ? 84 : 108,
		line: acorn ? "The small, strict sibling of LevitateOS." : "A Linux distribution built around readable recipes, with two A/B roots.",
		footLeft: domain,
		footRight: stack[distro],
		media: "screenshot",
		mediaWidth: acorn ? 372 : 450,
	})
	cards.push({
		file: acorn ? "recipe-acorn.png" : "recipe.png",
		distro,
		brand: "recipe",
		headline: ["Read it,", "then *trust it.*"],
		size: 100,
		line: "The software manager of LevitateOS and AcornOS.",
		footLeft: `${domain}/recipe`,
		footRight: "Download · Build · Install · Clean up",
		media: "code",
		mediaWidth: 440,
	})
	cards.push({
		file: acorn ? "download-acorn.png" : "download.png",
		distro,
		brand: "distro",
		headline: ["Download", `*${name}*`],
		size: acorn ? 100 : 100,
		line: `${name} ${release?.version ?? ""} (${RELEASE_LABEL})`.replace("  ", " "),
		footLeft: `${domain}/download`,
		footRight: stack[distro],
		media: "facts",
		mediaWidth: 476,
	})
	cards.push({
		file: acorn ? "docs-acorn.png" : "docs.png",
		distro,
		brand: "distro",
		headline: ["The", "*docs.*"],
		size: 104,
		line: "Install it, use Recipe, and change your system in the other root.",
		footLeft: `${domain}/docs`,
		footRight: "Documentation",
		media: "docs",
		mediaWidth: 400,
	})
}

/** Facts about a release, from releases.json and the distro data; a fact the data lacks is left out. */
function factsOf(distro: DistroId): [string, string][] {
	const d = DISTROS.find((x) => x.id === distro)!
	const release = releaseOf(distro)
	const facts: [string, string | undefined][] = [
		["Released", release ? longDate(release.date) : undefined],
		["Kernel", d.kernel?.version ? `${d.kernel.version} (${KERNEL_LINE_NAME[d.profile.kernel_line]})` : undefined],
		["Desktop", d.profile.desktop ? desktopOn(d.profile.desktop) : undefined],
		["Init", d.profile.init ? INIT_NAME[d.profile.init] : undefined],
	]
	return facts.filter((f): f is [string, string] => Boolean(f[1]))
}

function render(card: Card): string {
	const look = looks[card.distro]
	const frame = frames[card.distro]
	const headline = card.headline
		.map((l) => `<span>${esc(l).replace(/\*(.+?)\*/g, "<em>$1</em>")}</span>`)
		.join("")
	const brand =
		card.brand === "recipe"
			? `<div class="brand recipe"><img src="${pub("brand/recipe-paper.svg")}" alt=""><b>Recipe</b></div>`
			: `<div class="brand"><img src="${pub(marks[card.distro])}" alt=""></div>`

	let media = ""
	if (card.media === "screenshot") {
		media = `<div class="shot"><img src="${pub(screenshots[card.distro])}" alt=""></div>`
	} else if (card.media === "code") {
		const lines = recipeExcerpt().map(truncate)
		media = `<div class="code"><div class="bar">Rhai</div><pre>${lines.map(highlight).join("\n")}</pre></div>`
	} else if (card.media === "facts") {
		media = `<dl class="facts">${factsOf(card.distro).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
	} else {
		const sections = docsNav.map((s) => s.title).slice(0, 6)
		media = `<ol class="docs">${sections.map((t, i) => `<li><i>${String(i + 1).padStart(2, "0")}</i>${esc(t)}</li>`).join("")}</ol>`
	}

	return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Newsreader";src:url("${pub("fonts/field-notes/newsreader-normal.woff2")}") format("woff2");font-style:normal;font-weight:400 600}
@font-face{font-family:"Newsreader";src:url("${pub("fonts/field-notes/newsreader-italic.woff2")}") format("woff2");font-style:italic;font-weight:400 600}
@font-face{font-family:"Instrument Sans";src:url("${pub("fonts/field-notes/instrument-sans.woff2")}") format("woff2");font-weight:400 600}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden;background:${look.band}}
.card{position:absolute;inset:0;border:solid transparent;border-width:54px;
  border-image:url("${pub(frame.art)}") ${frame.slice} / 54px stretch;background:${look.band}}
.panel{position:absolute;inset:-1px;background:${look.surface};padding:30px 44px 28px;display:flex;flex-direction:column;color:${look.text};font-family:"Instrument Sans",sans-serif}
.brand{height:44px;display:flex;align-items:center}
.brand img{height:44px;width:auto;display:block}
.brand.recipe img{height:34px;margin-right:12px}
.brand.recipe b{font:500 40px/1 "Newsreader",serif;letter-spacing:-.01em;color:#F2EEE4}
.body{flex:1;display:flex;align-items:center;justify-content:space-between;gap:32px;min-height:0}
.text{min-width:0}
h1{font:400 ${card.size}px/.94 "Newsreader",serif;letter-spacing:-.045em;color:${look.accent}}
h1 span{display:block;white-space:nowrap}
h1 em{font-style:italic;letter-spacing:-.055em}
.line{white-space:pre-line;margin-top:22px;font-size:27px;line-height:1.36;color:${look.text};max-width:${card.media === "code" ? 520 : 540}px}
.foot{display:flex;justify-content:space-between;font-size:20px;font-weight:500;letter-spacing:.11em;text-transform:uppercase;color:${look.textSecondary};border-top:1px solid ${look.rule};padding-top:14px}
.shot{width:${card.mediaWidth}px;flex:none;border:2px solid ${look.rule};box-shadow:0 18px 40px rgba(0,0,0,.5);line-height:0}
.shot img{width:100%;display:block}
.code{width:${card.mediaWidth}px;flex:none;background:${look.surfaceSunken};border:2px solid ${look.rule};box-shadow:0 18px 40px rgba(0,0,0,.45)}
.code .bar{background:${look.surface};border-bottom:1px solid ${look.hairline};padding:7px 16px;font-size:20px;color:${look.textMuted}}
.code pre{padding:16px 16px 18px;font:400 18px/1.4 ui-monospace,"SFMono-Regular","Cascadia Code","Source Code Pro",Menlo,Consolas,monospace;color:${look.text};white-space:pre;overflow:hidden}
.code .k{color:${look.ok}}.code .s{color:${look.accent === "#e4cba6" ? "#E4CBA6" : "#E4CBA6"}}.code .c{color:${look.bad}}.code .p{color:${look.textMuted}}
.docs{width:${card.mediaWidth}px;flex:none;list-style:none;border-top:1px solid ${look.rule}}
.docs li{font:400 32px/1 "Newsreader",serif;letter-spacing:-.01em;padding:15px 0;border-bottom:1px solid ${look.rule};color:${look.text}}
.facts{width:${card.mediaWidth}px;flex:none;border-top:1px solid ${look.rule}}
.facts div{display:flex;align-items:baseline;gap:16px;padding:21px 0;border-bottom:1px solid ${look.rule}}
.facts dt{width:134px;flex:none;font:500 20px/1 "Instrument Sans",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:${look.textMuted}}
.facts dd{font:400 26px/1.1 "Newsreader",serif;letter-spacing:-.01em;color:${look.text}}
.docs i{font:500 20px/1 "Instrument Sans",sans-serif;font-style:normal;letter-spacing:.1em;color:${look.textMuted};margin-right:0;display:inline-block;width:56px}
</style></head><body><div class="card"><div class="panel">${brand}
<div class="body"><div class="text"><h1>${headline}</h1><p class="line">${esc(card.line)}</p></div>${media}</div>
<div class="foot"><span>${esc(card.footLeft)}</span><span>${esc(card.footRight)}</span></div></div></div></body></html>`
}

// ---------- screenshot ----------

function chrome(): string {
	if (process.env.OG_CHROME) return process.env.OG_CHROME
	const base = join(homedir(), ".cache/ms-playwright")
	const dirs = existsSync(base) ? readdirSync(base).filter((d) => d.startsWith("chromium_headless_shell-")).sort() : []
	for (const d of dirs) {
		const bin = join(base, d, "chrome-linux/headless_shell")
		if (existsSync(bin)) return bin
	}
	throw new Error("No Chromium headless shell found: set OG_CHROME")
}

mkdirSync(outDir, { recursive: true })
const work = mkdtempSync(join(tmpdir(), "og-cards-"))
const bin = chrome()
for (const card of cards) {
	const html = join(work, card.file.replace(/\.png$/, ".html"))
	writeFileSync(html, render(card))
	const out = join(outDir, card.file)
	const run = spawnSync(
		bin,
		["--no-sandbox", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${out}`, pathToFileURL(html).href],
		{ stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" },
	)
	if (run.status !== 0) throw new Error(`${card.file}: chrome exited ${run.status}\n${run.stderr}`)
	console.log(`wrote ${out}`)
}
