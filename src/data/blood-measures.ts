// Rust against Blood, from docs/perf-comparison.md section 7 in the Blood repository (commit b7913dc against the Rust
// programs of the same day, measured on a computer that runs LevitateOS).
// recipe, recipe-guard, logind, login-greeter and login-page haven't changed since commit 6fdef11, which is what was timed.
// recipe has no size row: its Blood and Rust programs don't hold the same yet.

/** Each program's size in KiB, stripped: Rust, Blood. */
export const SIZES: [name: string, rust: number, blood: number][] = [
	["update", 4546.5, 1526.9],
	["install-split", 787.6, 414.9],
	["strap", 898.0, 482.9],
	["ab", 4400.1, 2458.9],
	["setup", 1571.7, 930.9],
	["part", 1667.1, 998.9],
	["boot", 946.4, 582.9],
	["init", 2187.8, 1358.9],
	["firewall", 2056.7, 1370.9],
	["mcp", 5224.9, 3874.9],
	["key", 1038.0, 778.8],
	["iso", 922.5, 842.8],
	["fstab", 832.2, 730.8],
	["chroot", 409.9, 374.9],
	["init-boot", 541.6, 546.9],
	["agent-launcher", 1313.6, 1394.9],
	["agent-start", 430.0, 462.9],
	["agent-check", 630.0, 738.9],
	["agent", 760.7, 982.9],
	["power", 347.7, 266.8],
	["guest", 430.6, 758.8],
	["web", 5512.7, 3390.9],
	["logind", 2670.3, 587.1],
	["login-greeter", 6686.1, 939.2],
	["login-page", 6646.2, 1087.1],
	["recipe-guard", 695.0, 495.2],
]

/** Each program's time to start (`--version`) in ms: Rust, Blood. */
export const STARTS: [name: string, rust: number, blood: number][] = [
	["guest", 0.347, 0.309],
	["key", 0.402, 0.325],
	["fstab", 0.436, 0.344],
	["iso", 0.522, 0.422],
	["agent", 0.395, 0.352],
	["agent-launcher", 0.400, 0.354],
	["agent-start", 0.387, 0.346],
	["agent-check", 0.359, 0.319],
	["firewall", 0.485, 0.372],
	["init", 0.465, 0.359],
	["part", 0.453, 0.316],
	["boot", 0.413, 0.317],
	["init-boot", 0.291, 0.299],
	["strap", 0.413, 0.322],
	["chroot", 0.351, 0.312],
	["setup", 0.477, 0.353],
	["ab", 0.607, 0.425],
	["mcp", 0.538, 0.397],
	["install-split", 0.386, 0.301],
	["update", 0.497, 0.351],
	["power", 0.359, 0.310],
	["recipe", 1.29, 0.47],
	["recipe-guard", 0.38, 0.32],
	["logind", 0.78, 0.58],
	["login-greeter", 1.25, 0.51],
	["login-page", 0.63, 0.49],
	["web", 0.627, 0.46],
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
	{ tool: "bloodmcp", job: "start and list its tools", rust: 2.26, blood: 1.87, unit: "ms", listed: true },
	{ tool: "bloodguest", job: "20,000 answers", rust: 119, blood: 109, unit: "ms", listed: true },
	{ tool: "bloodkey", job: "sign a 64 MB file", rust: 237, blood: 221, unit: "ms", listed: true },
	{ tool: "bloodkey", job: "check a 64 MB file", rust: 149, blood: 140, unit: "ms", listed: true },
	{ tool: "bloodkey", job: "check a 1 MB file", rust: 3.0, blood: 2.93, unit: "ms" },
	{ tool: "bloodkey", job: "lock a key", rust: 449, blood: 441, unit: "ms" },
	{ tool: "bloodkey", job: "unlock a key", rust: 446, blood: 439, unit: "ms" },
	{ tool: "bloodfirewall", job: "list what is open", rust: 9.6, blood: 9.5, unit: "ms", listed: true },
	{ tool: "bloodfirewall", job: "preview a change", rust: 10, blood: 9.5, unit: "ms" },
	{ tool: "bloodfirewall", job: "check a port", rust: 9.6, blood: 9.5, unit: "ms" },
	{ tool: "bloodagent", job: "list the agents", rust: 2.0, blood: 1.97, unit: "ms", listed: true },
	{ tool: "bloodagent", job: "find the program to start", rust: 0.38, blood: 0.37, unit: "ms" },
	{ tool: "bloodpart", job: "list the disks", rust: 2.8, blood: 2.8, unit: "ms", listed: true },
	{ tool: "bloodab", job: "say which root runs", rust: 27.3, blood: 27.3, unit: "ms", listed: true, digits: 2 },
	{ tool: "bloodinit", job: "build the start system", rust: 13.6, blood: 18.3, unit: "ms", listed: true },
	{ tool: "recipe", job: "list all 88 recipes", rust: 25.5, blood: 8.3, unit: "ms", listed: true, said: ["25 ms", "8.3 ms"] },
	{ tool: "recipe", job: "say what one recipe does", rust: 1.9, blood: 0.62, unit: "ms" },
	{ tool: "recipe", job: "say what is installed", rust: 1.45, blood: 0.53, unit: "ms" },
	{ tool: "recipe", job: "fingerprint a 64 MB file", rust: 147, blood: 172, unit: "ms" },
	{ tool: "bloodweb", job: "open the list of programs", rust: 1432, blood: 776, unit: "ms", listed: true },
	{ tool: "bloodweb", job: "open the programs to browse", rust: 1425, blood: 709, unit: "ms" },
	{ tool: "bloodweb", job: "open the storage page", rust: 1091, blood: 639, unit: "ms" },
	{ tool: "bloodweb", job: "open the two roots", rust: 50.5, blood: 27.2, unit: "ms" },
	{ tool: "bloodweb", job: "open the logs", rust: 53.3, blood: 17.9, unit: "ms", listed: true },
	{ tool: "bloodweb", job: "open the services", rust: 649, blood: 579, unit: "ms" },
	{ tool: "bloodweb", job: "open the network page", rust: 1086, blood: 1001, unit: "ms" },
	{ tool: "bloodweb", job: "open the sources", rust: 571, blood: 577, unit: "ms" },
	{ tool: "bloodweb", job: "open the firewall page", rust: 0.23, blood: 0.64, unit: "ms" },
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
