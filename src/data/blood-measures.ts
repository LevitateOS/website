// Rust against Blood, from docs/perf-comparison.md section 7 in the Blood repository (commit 57a0030,
// measured on a computer that runs LevitateOS).
// recipe-guard, web, logind, login-greeter, login-page and the recipe, web and login jobs: commit 6fdef11, against
// the Rust programs of the same day, measured with bench/on_levitateos_software.py in the Blood repository.
// recipe has no size row: its Blood and Rust programs don't hold the same yet.

/** Each program's size in KiB, stripped: Rust, Blood. */
export const SIZES: [name: string, rust: number, blood: number][] = [
	["update", 4515.0, 1510.9],
	["install-split", 782.2, 414.9],
	["strap", 891.6, 478.9],
	["ab", 4342.6, 2450.9],
	["setup", 1551.4, 914.9],
	["part", 1648.5, 990.9],
	["boot", 986.1, 594.9],
	["init", 2170.4, 1354.9],
	["firewall", 2049.3, 1362.9],
	["mcp", 4637.0, 3190.9],
	["key", 1034.5, 766.8],
	["iso", 945.4, 810.8],
	["fstab", 828.4, 722.8],
	["chroot", 408.4, 370.9],
	["init-boot", 543.1, 542.9],
	["agent-launcher", 1306.7, 1390.9],
	["agent-start", 430.0, 462.9],
	["agent-check", 629.9, 738.9],
	["agent", 760.5, 978.9],
	["power", 347.3, 550.8],
	["guest", 429.9, 746.8],
	["web", 5512.9, 3231.2],
	["logind", 2670.3, 587.1],
	["login-greeter", 6686.1, 939.2],
	["login-page", 6646.2, 1087.1],
	["recipe-guard", 695.0, 495.2],
]

/** Each program's time to start (`--version`) in ms: Rust, Blood. */
export const STARTS: [name: string, rust: number, blood: number][] = [
	["guest", 0.347, 0.312],
	["key", 0.383, 0.298],
	["fstab", 0.415, 0.33],
	["iso", 0.436, 0.339],
	["agent", 0.39, 0.345],
	["agent-launcher", 0.383, 0.35],
	["agent-start", 0.347, 0.312],
	["agent-check", 0.417, 0.396],
	["firewall", 0.459, 0.339],
	["init", 0.484, 0.368],
	["part", 0.462, 0.331],
	["boot", 0.404, 0.318],
	["init-boot", 0.287, 0.289],
	["strap", 0.413, 0.316],
	["chroot", 0.36, 0.311],
	["setup", 0.488, 0.355],
	["ab", 0.575, 0.4],
	["mcp", 0.545, 0.406],
	["install-split", 0.395, 0.31],
	["update", 0.538, 0.377],
	["power", 0.455, 0.428],
	["recipe", 1.29, 0.47],
	["recipe-guard", 0.38, 0.32],
	["logind", 0.78, 0.58],
	["login-greeter", 1.25, 0.51],
	["login-page", 0.63, 0.49],
	["web", 0.5, 0.37],
]

export interface Job {
	/** The page of the tool it belongs to. */
	tool: string
	job: string
	rust: number
	blood: number
	unit: "ms"
	/** One of the thirteen that the Rust or Blood page shows. */
	listed?: boolean
	/** How many significant digits are written, where fewer than usual. */
	digits?: number
	/** What is written, where rounding the figures here would give something else. */
	said?: [rust: string, blood: string]
	/** The measurements count the two as the same, though the rounded figures here are 3% apart. */
	same?: boolean
}

export const JOBS: Job[] = [
	{ tool: "bloodmcp", job: "start and list its tools", rust: 1.75, blood: 1.51, unit: "ms", listed: true },
	{ tool: "bloodguest", job: "20,000 answers", rust: 116, blood: 108, unit: "ms", listed: true },
	{ tool: "bloodkey", job: "sign a 64 MB file", rust: 239, blood: 221, unit: "ms", listed: true },
	{ tool: "bloodkey", job: "check a 64 MB file", rust: 150, blood: 141, unit: "ms", listed: true },
	{ tool: "bloodkey", job: "check a 1 MB file", rust: 3.05, blood: 2.89, unit: "ms" },
	{ tool: "bloodkey", job: "lock a key", rust: 447, blood: 440, unit: "ms" },
	{ tool: "bloodkey", job: "unlock a key", rust: 447, blood: 438, unit: "ms" },
	{ tool: "bloodfirewall", job: "list what is open", rust: 9.7, blood: 9.7, unit: "ms", listed: true },
	{ tool: "bloodfirewall", job: "preview a change", rust: 10, blood: 9.8, unit: "ms" },
	{ tool: "bloodfirewall", job: "check a port", rust: 9.6, blood: 9.7, unit: "ms" },
	{ tool: "bloodagent", job: "list the agents", rust: 2.0, blood: 2.0, unit: "ms", listed: true },
	{ tool: "bloodagent", job: "find the program to start", rust: 0.39, blood: 0.38, unit: "ms" },
	{ tool: "bloodpart", job: "list the disks", rust: 2.7, blood: 2.6, unit: "ms", listed: true, same: true },
	{ tool: "bloodab", job: "say which root runs", rust: 27.6, blood: 27.2, unit: "ms", listed: true, digits: 2 },
	{ tool: "bloodinit", job: "build the start system", rust: 13.9, blood: 18.3, unit: "ms", listed: true },
	{ tool: "recipe", job: "list all 88 recipes", rust: 25.5, blood: 8.3, unit: "ms", listed: true, said: ["25 ms", "8.3 ms"] },
	{ tool: "recipe", job: "say what one recipe does", rust: 1.9, blood: 0.62, unit: "ms" },
	{ tool: "recipe", job: "say what is installed", rust: 1.45, blood: 0.53, unit: "ms" },
	{ tool: "recipe", job: "fingerprint a 64 MB file", rust: 147, blood: 172, unit: "ms" },
	{ tool: "bloodweb", job: "open the list of programs", rust: 1420, blood: 780, unit: "ms", listed: true },
	{ tool: "bloodweb", job: "open the programs to browse", rust: 1420, blood: 710, unit: "ms" },
	{ tool: "bloodweb", job: "open the storage page", rust: 1100, blood: 640, unit: "ms" },
	{ tool: "bloodweb", job: "open the two roots", rust: 52, blood: 27, unit: "ms" },
	{ tool: "bloodweb", job: "open the logs", rust: 46, blood: 18, unit: "ms", listed: true },
	{ tool: "bloodweb", job: "open the services", rust: 660, blood: 580, unit: "ms" },
	{ tool: "bloodweb", job: "open the network page", rust: 1070, blood: 1020, unit: "ms" },
	{ tool: "bloodweb", job: "open the sources", rust: 570, blood: 580, unit: "ms" },
	{ tool: "bloodweb", job: "open the firewall page", rust: 0.25, blood: 0.65, unit: "ms" },
	{ tool: "bloodlogin", job: "check a page's design", rust: 3.0, blood: 4.6, unit: "ms", listed: true },
	{ tool: "bloodlogin", job: "draw a picture of a page", rust: 136, blood: 349, unit: "ms" },
]

/** Who wins a job. */
export const winner = ({ rust, blood, same }: Job) => (same ? undefined : faster(rust, blood))

/** Who wins: Blood, Rust, or neither when they differ by less than 3%. */
export const faster = (rust: number, blood: number) => (Math.abs(1 - blood / rust) < 0.03 ? undefined : blood < rust ? "blood" : "rust")

const time = (ms: number, seconds: boolean, digits?: number) => {
	if (seconds) return `${(ms / 1000).toFixed(2)} s`
	if (digits) return `${ms.toPrecision(digits)} ms`
	const n = ms < 1 ? ms.toFixed(2) : ms < 10 ? ms.toFixed(2).replace(/0$/, "") : ms < 100 ? ms.toFixed(1).replace(/\.0$/, "") : ms.toFixed(0)
	return `${n} ms`
}

/** The two times of one row as written, both in seconds when either is a second or more. */
export const times = (rust: number, blood: number, { digits, said }: Pick<Job, "digits" | "said"> = {}): [rust: string, blood: string] => {
	const seconds = Math.max(rust, blood) >= 1000
	return said ?? [time(rust, seconds, digits), time(blood, seconds, digits)]
}

/** How Blood differs from Rust, in words: "7.1× smaller", "8% slower", "the same". */
export const difference = (rust: number, blood: number, [less, more]: readonly [string, string], same?: boolean) => {
	const wins = !same && faster(rust, blood)
	if (!wins) return "the same"
	const ratio = Math.max(rust, blood) / Math.min(rust, blood)
	const word = blood < rust ? less : more
	if (ratio >= 1.15) return `${ratio.toFixed(1)}× ${word}`
	// "8% faster" is about speed, "8% smaller" about the size itself.
	const share = less === "smaller" ? Math.abs(1 - blood / rust) : ratio - 1
	return `${Math.round(share * 100)}% ${word}`
}
