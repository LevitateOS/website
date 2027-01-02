// The docs: one set for all systems. A page names a system only where the systems differ.
import { code, link, plainText, rich, type ContentBlock, type DocsSlug, type RichText, type Section } from "@levitate/docs-content"
import { AB_LAYOUT, HARDWARE } from "@levitate/docs-content/pages"
import { CONTAINER, CONTAINER_COMMANDS } from "../lib/container"
import { SYSTEM_NAMES } from "../lib/flavor"
import { TOOLS, toolHref, toolName, toolOf, toolSource, toolSystems } from "../lib/tools"
import { rest, take } from "./compose"

export interface Page {
	slug: string
	title: string
	intro: string | RichText
	sections: Section[]
	/** The source pages it is made from, for its dates. */
	from: readonly DocsSlug[]
}

export interface Group {
	title: string
	pages: Page[]
}

const text = (content: string | RichText): ContentBlock => ({ type: "text", content })
const list = (...items: (string | RichText)[]): ContentBlock => ({ type: "list", items })
const bash = (content: string): ContentBlock => ({ type: "code", language: "bash", content })
const command = (description: string, ...lines: string[]): ContentBlock => ({ type: "command", language: "bash", description, command: lines })

/** What a tool is, what a person types and who has it. */
function toolSection(id: string): Section {
	const tool = toolOf(id)
	return {
		title: id,
		content: [
			...(tool.text ?? []).map(text),
			...(tool.commands ? [{ type: "table" as const, headers: ["Command", "What it does"], rows: tool.commands.map((row) => [...row]), monospaceCol: 0 }] : []),
			text(rich`In ${toolSystems(tool)}. ${link("Source on GitHub", toolSource(tool))}.`),
		],
	}
}

/** An install tool: its words, then sections of its reference page, named after the tool. */
const installTool = (id: "recpart" | "recstrap" | "recfstab" | "recsetup" | "recchroot", ...titles: string[]): Section[] => [
	{ title: id, content: (toolOf(id).text ?? []).map(text) },
	...titles.map((title) => take(id, title, { level: 3, title: `${id}: ${title.charAt(0).toLowerCase()}${title.slice(1)}` })),
]

/** The steps of the guide without their pointers to its next page, which is the next section here. */
const guide = (slug: DocsSlug): Section[] =>
	rest(slug).map((section) => ({ ...section, content: section.content.filter((block) => !(block.type === "text" && plainText(block.content).startsWith("Continue to step"))) }))

/** One page of helpers as a part of the helpers page. */
const helperGroup = (slug: DocsSlug, title: string, ...parts: { title: string; as?: string }[]): Section[] => [
	{ title, content: [] },
	...parts.map((part) => take(slug, part.title, { level: 3, title: part.as })),
]

const install: Page = {
	slug: "installation",
	title: "Install",
	intro: "Put the ISO on a USB drive and start the computer from it. A guide beside the terminal takes you, or your agent, through the rest.",
	from: ["getting-started", "installation"],
	sections: [
		{
			title: "What you need",
			content: [
				list(
					rich`A computer with ${HARDWARE.cpuNote}, and UEFI with Secure Boot turned off`,
					"4 GB of memory, or 8 GB with a desktop",
					rich`${HARDWARE.disk} of disk: ${AB_LAYOUT.efi} to start from, ${AB_LAYOUT.root} for each of the two roots, and the rest for your files`,
					"A network connection during the installation, or a folder with the release parts downloaded beforehand",
				),
				text("Installing erases the disk or the partitions you choose. Back up first."),
			],
		},
		{
			title: "Get the ISO",
			content: [
				text(
					rich`The pages of ${link("LevitateOS", "/#download")}, ${link("EmberOS", "/ember/#download")} and ${link("AcornOS", "/acorn/#download")} have the ISO and how to check it. ${link("AcornOCI", "/docs/acornoci")} is a container image: there is nothing to install. The commands below use the name of the LevitateOS ISO.`,
				),
			],
		},
		take("getting-started", "Creating Bootable Media", { title: "Creating bootable media" }),
		take("getting-started", "USB Drive (Linux/macOS)", { title: "USB drive (Linux and macOS)" }),
		take("getting-started", "USB Drive (Windows)", { title: "USB drive (Windows)" }),
		take("getting-started", "Virtual Machine (QEMU)", { title: "Virtual machine (QEMU)" }),
		{
			title: "What you do",
			content: [
				{
					type: "list",
					ordered: true,
					items: [
						"Start from the drive. A root terminal is on the left and the guide on the right; Ctrl-] switches between them.",
						rich`Divide the disk, with ${code("disk-plan")} or ${code("recpart")}.`,
						rich`Copy the system to it, with ${code("base-system")} or ${code("recstrap")} and ${code("recfstab")}.`,
						rich`Choose the time zone, language, keyboard and accounts, with ${code("system-setup")} or ${code("recsetup")}. The desktop or the server software is installed here, through Recipe.`,
						rich`Make the disk start, with ${code("boot-setup")} or ${code("recsetup")}.`,
						"Restart, and take the drive out.",
					],
				},
				text(rich`Each step has a helper app and the plain commands it runs. Use one of the two for a step, not both. ${link("Install, step by step", "/docs/installation-steps")} has every command.`),
			],
		},
		{
			title: "Build an ISO yourself",
			content: [
				text(rich`In a checkout of the ${link("source repository", "https://github.com/LevitateOS/LevitateOS")}, with ${code("levitate")}, ${code("ember")} or ${code("acorn")} as the system:`),
				bash("cargo xtask setup\ncargo xtask build kernel SYSTEM --prebuilt\ncargo xtask build release SYSTEM"),
				text("The last command prints the path of the ISO."),
			],
		},
	],
}

const steps: Page = {
	slug: "installation-steps",
	title: "Install, step by step",
	intro: "The guide of the install screen, with the helper app and the plain commands of every step.",
	from: ["installation-disk", "installation-base", "installation-config", "installation-boot"],
	sections: [
		...guide("installation-disk"),
		...guide("installation-base"),
		...guide("installation-config"),
		...guide("installation-boot"),
	],
}

const after: Page = {
	slug: "post-installation",
	title: "After installing",
	intro: rich`Sign in, ${link("install your agent", "/docs/agent")} and let it take over, or do it yourself with the commands on this page. They use ${code("sudo")}; on AcornOS ${code("doas")} does the same.`,
	from: ["post-installation"],
	sections: [
		take("post-installation", "Desktop", {
			swaps: [
				["The desktop edition uses KDE Plasma.", "LevitateOS has KDE Plasma, and AcornOS has LXQt."],
				[" The screenshots on the website show development previews with sample data.", ""],
			],
		}),
		take("post-installation", "Software with Recipe", { without: ["These commands require an image"] }),
		take("post-installation", "Settings", { swaps: [["\"LevitateOS (root A, shipped settings)\"", "on LevitateOS \"LevitateOS (root A, shipped settings)\""]] }),
		take("post-installation", "Services"),
		{
			title: "Services and certificates on AcornOS",
			content: [
				text("AcornOS starts its services with OpenRC, and its system log is /var/log/messages."),
				command("Show the services, start one now and at every boot", "rc-status --all", "doas rc-update add SERVICE default", "doas rc-service SERVICE start"),
				text(rich`A local certificate authority goes into ${code("/etc/ca-certificates/local")} as a ${code(".crt")} file in PEM form. ${code("doas update-ca-certificates")} applies it at once.`),
			],
		},
		take("post-installation", "Sign in with keys only"),
		take("post-installation", "Disk Passphrase"),
		take("post-installation", "A Copied Disk"),
		take("post-installation", "Disk Usage"),
	],
}

const agent: Page = {
	slug: "agent",
	title: "Your agent",
	intro: "There is no AI in our systems. You choose the agent, install it with Recipe, and say what it may do.",
	from: ["post-installation"],
	sections: [
		{
			title: "Install one",
			content: [
				bash("recipe install claude-code"),
				text(rich`There are recipes for ${code("codex")}, ${code("opencode")} and others too. Start the agent, and it finds the MCP server of this computer by itself.`),
				text(rich`When it changes the system, the change goes into the other root. ${link("A/B roots", "/docs/atomic-updates")} says how you look at it, start it and go back.`),
				text("You need an account with the maker of the agent. It has its own costs and terms, and what it reads may be sent to them."),
			],
		},
		toolSection("recmcp"),
		toolSection("recagent"),
	],
}

const roots: Page = {
	slug: "atomic-updates",
	title: "A/B roots",
	intro:
		"An AI with administrator rights will make a mistake one day, and you need a way to undo it. That's why LevitateOS, EmberOS and AcornOS have two root partitions, A and B. The booted root is locked. The other root is unlocked, and system changes are made there. Start the other root and the roles swap. Only the root filesystem exists twice: your files and settings are shared.",
	from: ["atomic-updates", "recab"],
	sections: [
		take("atomic-updates", "Two Roots"),
		take("atomic-updates", "Changing the System"),
		take("atomic-updates", "Copying to the Other Root"),
		take("atomic-updates", "Settings"),
		take("atomic-updates", "The Boot Default"),
		take("atomic-updates", "Mutable Mode (Optional)"),
		{ title: "Commands", content: take("recab", "Using It").content.filter((block) => block.type === "code").slice(0, 1) },
		take("recab", "Current CLI", { title: "Every command and option" }),
	],
}

const updating: Page = {
	slug: "updating",
	title: "Updating",
	intro: "How your system tells you about a new release, and how you or your agent install it and go back.",
	from: ["updating"],
	sections: [
		take("updating", "How You Learn About a Release", { swaps: [
			["the desktop shows a notice when one does", "a desktop shows a notice when one does; a server leaves it in the system log"],
			[" (LevitateOS 1.1 and AcornOS 1.1, and later releases)", ""],
		] }),
		take("updating", "A/B Installations"),
		take("updating", "Mutable Installations", { swaps: [[" The Updater has not been tested yet.", ""]] }),
		take("updating", "Updates of Single Programs"),
		take("updating", "Software You Installed"),
		take("updating", "Boot Options", { system: "ember", title: "Boot options on EmberOS" }),
	],
}

/** The first blocks of EmberOS's own text: how the disk is mounted without a desktop. */
const serverDisk = take("backup", "Back Up to a USB Disk", { system: "ember" }).content.slice(0, 3)

const backup: Page = {
	slug: "backup",
	title: "Back up your files",
	intro: rich`Your files live in your home folder. System updates keep them, but a failed disk, a reinstall or a deleted file does not: keep encrypted copies on another disk with ${code("restic")}, the backup program of our systems.`,
	from: ["backup"],
	sections: [
		take("backup", "What Is Saved"),
		take("backup", "Install the Backup Program", { swaps: [[" This works on 1.0 too: the recipe comes from the catalog, with no release update.", ""]] }),
		take("backup", "Back Up to a USB Disk"),
		{
			title: "On a server",
			content: [
				...serverDisk,
				text(rich`In the commands on this page, use ${code("/run/backup")} in place of ${code("/run/media/$USER/BACKUP")}, and run ${code("sudo umount /run/backup")} before you unplug the disk.`),
			],
		},
		take("backup", "Backups Without Typing the Password"),
		take("backup", "Read Files Back"),
		take("backup", "After a Reinstall"),
		take("backup", "Limits"),
	],
}

const troubleshooting: Page = {
	slug: "troubleshooting",
	title: "Troubleshooting",
	intro: rich`The problems people run into, and what to do. The commands are those of LevitateOS. On AcornOS, look at services with ${code("rc-service SERVICE status")}, where the network service is ${code("networkmanager")}; boot files there and on EmberOS are named after the system.`,
	from: ["troubleshooting"],
	sections: rest("troubleshooting"),
}

const commands: Page = {
	slug: "cli-reference",
	title: "Recipe commands",
	intro: rich`Everything ${code("recipe")} does from a terminal. ${link("Recipe", "/recipe")} says what it is for.`,
	from: ["cli-reference"],
	sections: rest("cli-reference"),
}

const format: Page = {
	slug: "recipe-format",
	title: "Recipe format",
	intro: "How a recipe is written, for your agent and for you.",
	from: ["recipe-format"],
	sections: rest("recipe-format"),
}

const helpers: Page = {
	slug: "helpers",
	title: "Recipe helpers",
	intro: rich`The functions a recipe can call. They take explicit paths and return explicit results. ${code("man 7 recipe-helpers")} has every signature.`,
	from: ["helpers-overview", "helpers-acquire", "helpers-build", "helpers-install", "helpers-filesystem", "helpers-environment", "helpers-commands", "helpers-http", "helpers-paths"],
	sections: [
		take("helpers-overview", "Where Helpers Run"),
		take("helpers-overview", "Example"),
		...helperGroup(
			"helpers-acquire",
			"Acquire",
			{ title: "Overview", as: "Downloading inside build" },
			{ title: "download" },
			{ title: "git_checkout" },
			{ title: "github_download_release" },
			{ title: "verify_sha256 / verify_sha512 / verify_blake3" },
			{ title: "fetch_sha256" },
		),
		...helperGroup("helpers-build", "Build", { title: "extract" }, { title: "extract_with_format" }, { title: "Root Filesystem Helpers" }),
		take("helpers-overview", "System Tree", { level: 3 }),
		...helperGroup(
			"helpers-install",
			"Install",
			{ title: "Overview", as: "The output folder" },
			{ title: "Copying Files" },
			{ title: "make install and CMake" },
			{ title: "check_disk_space" },
			{ title: "Package Managers in the Domain" },
		),
		...helperGroup(
			"helpers-filesystem",
			"Filesystem",
			{ title: "exists / is_file / is_dir" },
			{ title: "mkdir / rm / mv" },
			{ title: "ln / ln_force / chmod" },
			{ title: "Reading and Writing Files" },
			{ title: "glob_list / glob_exists" },
		),
		...helperGroup("helpers-environment", "Environment", { title: "env" }, { title: "command_exists" }, { title: "Logging" }),
		...helperGroup(
			"helpers-commands",
			"Commands",
			{ title: "Overview", as: "Running programs" },
			{ title: "exec_checked" },
			{ title: "exec_output" },
			{ title: "exec" },
			{ title: "shell / shell_in" },
			{ title: "shell_output / shell_status" },
		),
		...helperGroup("helpers-http", "HTTP", { title: "Overview", as: "Release information" }, { title: "http_get" }, { title: "github_latest_release / github_latest_tag" }, { title: "parse_version" }),
		...helperGroup("helpers-paths", "Paths", { title: "join_path" }, { title: "dirname / basename" }, { title: "String Helpers" }),
	],
}

const contained: Page = {
	slug: "how-recipe-keeps-a-build-contained",
	title: "How builds are contained",
	intro: "What a build can reach, what stays outside, and what the wall does and doesn't do.",
	from: ["how-recipe-keeps-a-build-contained"],
	sections: rest("how-recipe-keeps-a-build-contained"),
}

const own = TOOLS.filter((tool) => ["recupdate", "recboot", "reclogin", "recweb"].includes(tool.id))
const tools: Page = {
	slug: "tools",
	title: "The tools",
	intro: "The small programs that run our systems. Each one does one job, for your agent and for you.",
	from: ["rec-tooling-overview"],
	sections: [
		{
			title: "What each one does",
			content: [
				{
					type: "table",
					headers: ["Tool", "What it does", "In"],
					rows: TOOLS.map((tool) => [rich`${link(toolName(tool), toolHref(tool))}`, tool.line, toolSystems(tool)]),
				},
			],
		},
		...own.map((tool) => toolSection(tool.id)),
	],
}

const installTools: Page = {
	slug: "install-tools",
	title: "The install tools",
	intro: "The five commands behind the install screen, in the order you use them. They work the same on every ISO, with the helper apps or without.",
	from: ["installation-tools-overview", "recpart", "recstrap", "recfstab", "recsetup", "recchroot"],
	sections: [
		take("installation-tools-overview", "Installation Workflow", { title: "The whole installation" }),
		...installTool("recpart", "Usage", "Install Modes", "Disk Encryption", "Examples"),
		...installTool("recstrap", "Usage", "Pre-flight Validation"),
		...installTool("recfstab", "Usage", "Identifier Types", "Filtered Options", "Swap Handling"),
		...installTool("recsetup", "Usage", "Examples", "Request File", "Passwords", "How It Decides", "Error Codes"),
		...installTool("recchroot", "Usage", "Mount Handling", "Cleanup Behavior", "Exit Status"),
	],
}

const differences: Page = {
	slug: "variants",
	title: "How the systems differ",
	intro: rich`${SYSTEM_NAMES} share Recipe, their tools and their build. This page is about what is inside each one; ${link("Compare", "/systems")} helps you choose.`,
	from: ["variants"],
	sections: [take("variants", "Core Utilities", { title: "Core utilities" }), take("variants", "sudo", { swaps: [[" AcornOS 1.1 has no sudo; a newer AcornOS also has sudo-rs", " It also has sudo-rs"]] })],
}

const server: Page = {
	slug: "emberos",
	title: "EmberOS, the server",
	intro: "EmberOS is a server built to be run by your AI. It has no desktop: your agent works over SSH, and you can look in from your browser.",
	from: ["emberos"],
	sections: rest("emberos"),
}

const container: Page = {
	slug: "acornoci",
	title: "AcornOCI, the base image",
	intro: "AcornOCI is a small base image for any container. When something fills its disk, your agent starts by itself and repairs it.",
	from: ["acornoci"],
	sections: [
		{
			title: "Start it",
			content: [
				bash(CONTAINER_COMMANDS.pull),
				text(rich`You get a shell as root, in ${code("/")}. The tags ${code("stable")} and ${code("latest")} name the newest image. Name a version in your own images, so that they stay the same until you change it.`),
				text(rich`To load the downloaded archive instead, run ${code(`podman pull oci-archive:${CONTAINER.archive}`)} and give the image it prints a tag with ${code("podman tag")}.`),
			],
		},
		{
			title: "Build your image on it",
			content: [
				{ type: "code", language: "text", content: CONTAINER_COMMANDS.image, filename: "Containerfile" },
				text("Your program starts as it does on any base image, as process 1 and as root."),
			],
		},
		{
			title: "It repairs itself",
			content: [
				text("At 90% full, the agent in the container starts as root. It finds what fills the disk, makes room and repairs the cause. Your program keeps running and nobody is asked. What the agent did is in the log."),
				command("Give the agent its key, and read what it did", CONTAINER_COMMANDS.run, "podman logs shop"),
				list(
					rich`The agents are ${code("claude-code")}, ${code("codex")} and ${code("opencode")}. Without one the container is an ordinary one.`,
					"It starts at most three times a day and works for twenty minutes at most. When something outside the container fills the disk, it does not start.",
					rich`${code("podman exec shop recagent stop")} turns it off, and ${code("recagent resume")} on again.`,
					rich`An image with an ENTRYPOINT of its own begins it with ${code("/usr/bin/recagent serve --")}. With USER set to another account than root, only your program runs.`,
				),
			],
		},
		{
			title: "Look after it from outside",
			content: [
				text("recmcp, the MCP server in the image, lets the agent on your computer look into a running container, install software and run commands there. You're asked before something changes."),
				command("Connect Claude Code, or Codex", "claude mcp add shop -- podman exec -i shop recmcp", "codex mcp add shop -- podman exec -i shop recmcp"),
			],
		},
		{
			title: "Install a program",
			content: [
				command("For everyone in the container", CONTAINER_COMMANDS.install),
				command("For one account", "adduser -D app", "su - app -c 'recipe install jq'"),
				text("The image is built on musl, so it takes programs made for musl or linked statically."),
			],
		},
		{
			title: "Coming from Alpine",
			content: [
				list(
					rich`The same C library and the same BusyBox commands: a static or musl program runs unchanged`,
					rich`${code("apk add")} becomes ${code("recipe --system install")}, and a program comes from its makers instead of a package repository`,
					rich`The list of packages in ${code("/lib/apk/db/installed")} is there, for vulnerability scanners`,
				),
			],
		},
		{
			title: "What is in it",
			content: [
				list(
					rich`A shell, BusyBox and musl, with HTTPS and the CA certificates, from Alpine Linux packages`,
					rich`Recipe and its catalog, ${code("recmcp")} and ${code("recagent")}`,
					rich`${code("bash")} and ${code("sudo")}, which agents work with`,
					rich`An ordinary account, ${code("acorn")}, which recmcp works as`,
				),
				text("It has no kernel, no init system and no desktop."),
			],
		},
		{
			title: "Build it from source",
			content: [
				text(rich`In a checkout of the ${link("source repository", "https://github.com/LevitateOS/LevitateOS")}. ${code("IMAGE_ID")} is the number the ${code("pull")} command prints.`),
				bash(CONTAINER_COMMANDS.build),
			],
		},
	],
}

export const GROUPS: readonly Group[] = [
	{ title: "Install", pages: [install, steps, after] },
	{ title: "Run it", pages: [agent, roots, updating, backup, troubleshooting] },
	{ title: "Recipe", pages: [commands, format, helpers, contained] },
	{ title: "Reference", pages: [tools, installTools, differences, server, container] },
]

export const PAGES: readonly Page[] = GROUPS.flatMap((group) => group.pages)
