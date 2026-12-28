// Makes the website's photographs from the prompts in design/<set>-photos.md.
//
//   bun scripts/photos.ts <set> [name…] [--write] [--dry-run]
//
// Each image is requested from OpenAI (model gpt-image-2, 1920x1088, high
// quality) and the PNG original is saved under <superproject>/.artifacts/
// website-art/<set>/ together with a contact sheet (contact-sheet.png).
// The LevitateOS photographs were remade at 3840x2160 and also lie there as
// <name>-2880.webp and <name>-3840.webp; src/lib/pictures.ts offers whatever
// sizes exist. public/photos/<set>/<name>.webp (quality 82, 1920x1088) is written only
// with --write; without it no webp is created or replaced. --dry-run prints
// the requests and calls nothing. The key is read only from OPENAI_API_KEY and
// is never printed.
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const superproject = resolve(site, "..", "..")
const ENDPOINT = "https://api.openai.com/v1/images/generations"
const MODEL = "gpt-image-2"
const SIZE = "1920x1088"
const WEBP_QUALITY = "82"
const RETRIES = 2
const PARALLEL = 3
const TOTAL_MS = 20 * 60 * 1000
const REQUEST_MS = 8 * 60 * 1000

const args = process.argv.slice(2)
const flags = new Set(args.filter((word) => word.startsWith("--")))
const words = args.filter((word) => !word.startsWith("--"))
const known = new Set(["--write", "--dry-run"])
for (const flag of flags) if (!known.has(flag)) fail(`Unknown option ${flag}. Options are --write and --dry-run.`)
const [set, ...wanted] = words
if (!set) fail("Usage: bun scripts/photos.ts <set> [name…] [--write] [--dry-run]")
const write = flags.has("--write")
const dryRun = flags.has("--dry-run")

function fail(message: string): never {
	console.error(message)
	process.exit(1)
}

/** The style text and the subjects of design/<set>-photos.md, in file order. */
function readPrompts(file: string): { style: string; images: { name: string; subject: string }[] } {
	if (!existsSync(file)) fail(`There is no prompt file at ${file}.`)
	const sections = new Map<string, string>()
	let current: string | null = null
	for (const line of readFileSync(file, "utf8").split("\n")) {
		const heading = /^##\s+(\S+)\s*$/.exec(line)
		if (heading) {
			current = heading[1]
			sections.set(current, "")
		} else if (current) {
			sections.set(current, `${sections.get(current)} ${line}`)
		}
	}
	const clean = (text: string) => text.replace(/\s+/g, " ").trim()
	const style = clean(sections.get("style") ?? "")
	const images = [...sections].filter(([name]) => name !== "style").map(([name, text]) => ({ name, subject: clean(text) }))
	return { style, images }
}

const { style, images } = readPrompts(join(site, "design", `${set}-photos.md`))
for (const name of wanted) if (!images.some((image) => image.name === name)) fail(`The set ${set} has no image named ${name}. It has: ${images.map((image) => image.name).join(", ")}.`)
const chosen = images.filter((image) => wanted.length === 0 || wanted.includes(image.name))
if (chosen.length === 0) fail(`The set ${set} has no images.`)

const originals = join(superproject, ".artifacts", "website-art", set)
const published = join(site, "public", "photos", set)
const body = (subject: string) => ({ model: MODEL, prompt: `${style} ${subject}`.trim(), size: SIZE, quality: "high", n: 1 })

if (dryRun) {
	for (const image of chosen) {
		console.log(`${image.name}: POST ${ENDPOINT}`)
		console.log("  Authorization: Bearer <OPENAI_API_KEY>")
		console.log(`  ${JSON.stringify(body(image.subject))}`)
		console.log(`  original  ${join(originals, `${image.name}.png`)}`)
		console.log(`  webp      ${join(published, `${image.name}.webp`)} ${write ? "(written)" : "(not written without --write)"}`)
	}
	process.exit(0)
}

const key = process.env.OPENAI_API_KEY
if (!key) fail("OPENAI_API_KEY is not set. Set it in the environment and run again.")

const started = Date.now()
const deadline = started + TOTAL_MS
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))

async function generate(subject: string): Promise<Buffer> {
	let last = "no answer"
	for (let attempt = 0; attempt <= RETRIES; attempt++) {
		const left = deadline - Date.now()
		if (left <= 0) throw new Error("the 20 minute limit was reached")
		if (attempt > 0) await sleep(Math.min(5000 * 2 ** (attempt - 1), Math.max(left, 0)))
		let response: Response
		try {
			response = await fetch(ENDPOINT, {
				method: "POST",
				headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
				body: JSON.stringify(body(subject)),
				signal: AbortSignal.timeout(Math.min(REQUEST_MS, Math.max(left, 1))),
			})
		} catch (error) {
			last = `the request failed (${(error as Error).name})`
			continue
		}
		if (response.status === 429 || response.status >= 500) {
			last = `HTTP ${response.status}`
			continue
		}
		const text = await response.text()
		if (!response.ok) {
			let reason = ""
			try {
				reason = JSON.parse(text)?.error?.message ?? ""
			} catch {}
			throw new Error(`HTTP ${response.status}${reason ? `: ${reason}` : ""}`)
		}
		const item = JSON.parse(text)?.data?.[0]
		if (item?.b64_json) return Buffer.from(item.b64_json, "base64")
		if (item?.url) return Buffer.from(await (await fetch(item.url)).arrayBuffer())
		throw new Error("the answer held no image")
	}
	throw new Error(`gave up after ${RETRIES + 1} tries (${last})`)
}

function magick(...argv: string[]) {
	const run = spawnSync("magick", argv, { encoding: "utf8" })
	if (run.status !== 0) throw new Error(`magick ${argv[0]} failed: ${(run.stderr || run.error?.message || "").trim()}`)
}

mkdirSync(originals, { recursive: true })
if (write) mkdirSync(published, { recursive: true })

let failures = 0
async function one(image: { name: string; subject: string }) {
	const clock = Date.now()
	const seconds = () => `${Math.round((Date.now() - clock) / 1000)}s`
	try {
		const png = await generate(image.subject)
		const original = join(originals, `${image.name}.png`)
		writeFileSync(original, png)
		if (write) {
			const target = join(published, `${image.name}.webp`)
			magick(original, "-resize", `${SIZE}!`, "-quality", WEBP_QUALITY, target)
			console.log(`${image.name}: ok ${seconds()}, original and ${target}`)
		} else {
			console.log(`${image.name}: ok ${seconds()}, original only (pass --write for the webp)`)
		}
	} catch (error) {
		failures++
		console.log(`${image.name}: failed ${seconds()}, ${(error as Error).message}`)
	}
}

const queue = [...chosen]
await Promise.all(
	Array.from({ length: Math.min(PARALLEL, queue.length) }, async () => {
		for (let image = queue.shift(); image; image = queue.shift()) await one(image)
	}),
)

const made = chosen.map((image) => join(originals, `${image.name}.png`)).filter((file) => existsSync(file))
if (made.length > 0) {
	const sheet = join(originals, "contact-sheet.png")
	try {
		magick("montage", ...made, "-tile", "3x", "-geometry", "640x362+6+6", "-background", "#101010", sheet)
		console.log(`contact sheet: ${sheet}`)
	} catch (error) {
		console.log(`contact sheet failed: ${(error as Error).message}`)
	}
}
console.log(`done in ${Math.round((Date.now() - started) / 1000)}s, ${chosen.length - failures} of ${chosen.length} images`)
process.exit(failures > 0 ? 1 : 0)
