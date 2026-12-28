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

/** Thirteen of the timed jobs; `faster` is left out where the two count as the same. */
export const JOBS: { job: string; rust: string; blood: string; faster?: "rust" | "blood" }[] = [
	{ job: "mcp: start and list its tools", rust: "1.75 ms", blood: "1.51 ms", faster: "blood" },
	{ job: "guest: 20,000 answers", rust: "116 ms", blood: "108 ms", faster: "blood" },
	{ job: "key: sign a 64 MB file", rust: "239 ms", blood: "221 ms", faster: "blood" },
	{ job: "key: check a 64 MB file", rust: "150 ms", blood: "141 ms", faster: "blood" },
	{ job: "firewall: list what is open", rust: "9.7 ms", blood: "9.7 ms" },
	{ job: "agent: list the agents", rust: "2.0 ms", blood: "2.0 ms" },
	{ job: "part: list the disks", rust: "2.7 ms", blood: "2.6 ms" },
	{ job: "ab: say which root runs", rust: "28 ms", blood: "27 ms" },
	{ job: "init: build the start system", rust: "13.9 ms", blood: "18.3 ms", faster: "rust" },
	{ job: "recipe: list all 88 recipes", rust: "25 ms", blood: "8.3 ms", faster: "blood" },
	{ job: "web: open the list of programs", rust: "1.42 s", blood: "0.78 s", faster: "blood" },
	{ job: "web: open the logs", rust: "46 ms", blood: "18 ms", faster: "blood" },
	{ job: "login: check a page's design", rust: "3.0 ms", blood: "4.6 ms", faster: "rust" },
]
