// Renders the link-preview (Open Graph) cards into public/og/*.png, 1200x630 each.
//
//   bun run og
//
// Every card is one HTML document: the distro's photograph full-bleed, the site's left-to-right
// dark scrim, the distro mark, a Bricolage headline with its emphasis in the accent colour, one
// supporting line and the URL. Fonts, photos and marks come from public/, colours from the
// distros' own (dark) looks, text from the site's own data. The Chromium headless shell
// screenshots each document. Binary: $OG_CHROME, else the first
// ~/.cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell. If that binary
// misses shared libraries, point LD_LIBRARY_PATH at a directory that has them, for example:
//   LD_LIBRARY_PATH=/path/to/libroot/usr/lib64 bun run og
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs"
import { homedir, tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"
import { DEFAULT_DISTRO, distroName, FLAVORS, href, sourceOf, type SystemId } from "../src/lib/flavor"

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "..")
const pub = (path: string) => pathToFileURL(join(root, "public", path)).href
const outDir = join(root, "public", "og")

// ---------- real content ----------

// src/lib/releases.ts needs Vite (import.meta.glob), so its inputs are read directly.
const releaseData = JSON.parse(readFileSync(join(root, "src/data/releases.json"), "utf8")) as Record<string, { version: string; date: string } | null>
const RELEASE_LABEL = readFileSync(join(root, "src/lib/releases.ts"), "utf8").match(/RELEASE_LABEL = "([^"]+)"/)?.[1] ?? "preview"
/** AcornOCI has none: the file holds ISO releases. */
const releaseOf = (system: SystemId) => (system === "acornoci" ? null : releaseData[sourceOf(system).osId])

/** The hero titles of src/lib/variants.ts, by system: [first line, rest of the title]. */
const heroTitles = new Map(
	[...readFileSync(join(root, "src/lib/variants.ts"), "utf8").matchAll(/id: "(\w+)",\n\t\ttagline:[\s\S]*?title: \{ first: "([^"]*)", second: "([^"]*)", emphasis: "([^"]*)" \}/g)].map(
		(m) => [m[1], [m[2]!, [m[3], m[4]].filter(Boolean).join(" ")] as [string, string]] as const,
	),
)

/** What each system's own cards say: how large the home headline can be, and the supporting lines. */
const AB_DOCS = "Install the system, manage software with Recipe, and work across two A/B roots."
const UNRELEASED_ISO = "A live x86_64 UEFI ISO, not released yet."
const texts: Record<SystemId, { size: number; home: string; unreleased: string; docs: string }> = {
	levitate: { size: 62, home: "Independent Linux with Recipe, Ginux build isolation, and locked/unlocked A/B roots.", unreleased: UNRELEASED_ISO, docs: AB_DOCS },
	ember: { size: 62, home: "Independent headless Linux built from Rocky Linux 10 packages, with Recipe, Ginux isolation, and two A/B roots.", unreleased: UNRELEASED_ISO, docs: AB_DOCS },
	acornoci: { size: 60, home: "A shell, busybox, musl and Recipe in an OCI image. Coming soon.", unreleased: "An OCI image for x86_64, not released yet.", docs: "Build the image, load it into a container engine, and manage software with Recipe." },
	acorn: { size: 100, home: "Independent musl, OpenRC, and busybox Linux with Recipe, Ginux isolation, and two A/B roots.", unreleased: UNRELEASED_ISO, docs: AB_DOCS },
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

// ---------- cards ----------

interface Card {
	file: string
	system: SystemId
	/** The mark at the top: the system's lockup, or the Recipe mark with its name. */
	brand: "distro" | "recipe"
	photo: string
	/** The two headline lines: the second is in the accent colour. */
	headline: [string, string]
	size: number
	line: string
	url: string
}

const cards: Card[] = []
for (const { id: system } of FLAVORS) {
	const suffix = system === DEFAULT_DISTRO ? "" : `-${system}`
	const name = distroName(system)
	const text = texts[system]
	const domain = `levitateos.org${href("", system)}`
	const release = releaseOf(system)
	const photo = (n: string) => `photos/${system}/${n}.webp`

	cards.push({
		file: `${system}.png`,
		system,
		brand: "distro",
		photo: photo("home-hero"),
		headline: heroTitles.get(system)!,
		size: text.size,
		line: text.home,
		url: domain,
	})
	cards.push({
		file: `recipe${suffix}.png`,
		system,
		brand: "recipe",
		photo: photo("recipe-hero"),
		headline: ["Read the recipe.", "Isolate the build."],
		size: 80,
		line: "Personal package manager for you and your coding agent.",
		url: `${domain}/recipe`,
	})
	cards.push({
		file: `download${suffix}.png`,
		system,
		brand: "distro",
		photo: photo("download-hero"),
		headline: [release ? `${name} ${release.version}` : name, release ? `${RELEASE_LABEL}.` : "coming soon."],
		size: 92,
		line: release ? `Live x86_64 UEFI ISO. Published ${longDate(release.date)}.` : text.unreleased,
		url: `${domain}/download`,
	})
	cards.push({
		file: `docs${suffix}.png`,
		system,
		brand: "distro",
		photo: photo("quiet"),
		headline: ["The", "docs."],
		size: 112,
		line: text.docs,
		url: `${domain}/docs`,
	})
}

function render(card: Card): string {
	const look = sourceOf(card.system).look.dark
	const brand =
		card.brand === "recipe"
			? `<div class="brand recipe"><img src="${pub("brand/recipe-paper.svg")}" alt=""><b>Recipe</b></div>`
			: `<div class="brand"><img src="${pub(`brand/${card.system}-lockup-paper.svg`)}" alt=""></div>`
	return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Bricolage Grotesque";src:url("${pub("fonts/bricolage-grotesque.woff2")}") format("woff2");font-weight:200 800}
@font-face{font-family:"Inter";src:url("${pub("fonts/inter.woff2")}") format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden;background:${look.surfaceSunken}}
.card{position:absolute;inset:0;background:${look.surfaceSunken} url("${pub(card.photo)}") center/cover no-repeat;color:${look.text};font-family:"Inter",sans-serif}
.scrim{position:absolute;inset:0;background:linear-gradient(90deg,${look.surfaceSunken}F2 0%,${look.surfaceSunken}EB 40%,${look.surfaceSunken}8C 62%,transparent 88%)}
.copy{position:absolute;inset:0;padding:52px 64px 48px;display:flex;flex-direction:column}
.brand{height:44px;display:flex;align-items:center}
.brand img{height:44px;width:auto;display:block}
.brand.recipe img{height:34px;margin-right:12px}
.brand.recipe b{font:500 40px/1 "Bricolage Grotesque",serif;letter-spacing:-.01em;color:${look.text}}
.body{flex:1;display:flex;flex-direction:column;justify-content:center;width:660px}
h1{font:500 ${card.size}px/.96 "Bricolage Grotesque",serif;letter-spacing:-.04em;color:${look.text}}
h1 span{display:block;white-space:nowrap}
h1 .accent{color:${look.accent}}
.line{margin-top:26px;font-size:28px;line-height:1.35;color:${look.textSecondary};max-width:560px}
.url{font-size:24px;font-weight:500;letter-spacing:.02em;color:${look.textSecondary}}
</style></head><body><div class="card"><div class="scrim"></div><div class="copy">${brand}
<div class="body"><h1><span>${esc(card.headline[0])}</span><span class="accent">${esc(card.headline[1])}</span></h1><p class="line">${esc(card.line)}</p></div>
<div class="url">${esc(card.url)}</div></div></div></body></html>`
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
		["--no-sandbox", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=15000", `--screenshot=${out}`, pathToFileURL(html).href],
		{ stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" },
	)
	if (run.status !== 0) throw new Error(`${card.file}: chrome exited ${run.status}\n${run.stderr}`)
	console.log(`wrote ${out}`)
}
