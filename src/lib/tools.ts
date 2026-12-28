// The tools of each system: the one list behind the navigation's Tools panel and phone menu, the tools
// pages and llms.txt. What a page says comes from the tool's source (tools/<name>); a sentence that
// differs between systems is chosen by the system here. Recipe has no page of its own: it links to the
// system's Recipe page.
import { CONTAINER } from "./container"
import { hasDocsPage, docsHref } from "./docs"
import { distroName, href, type SystemId } from "./flavor"

/** The groups, in the order the panel and the pages show them. */
export const TOOL_GROUPS = ["Software", "Your agent", "The running system", "Installing"] as const

export interface ToolContent {
	/** The second line of the title: what the person gets. */
	benefit: string
	intro: string
	helps: string
	/** The heading and the text of what the tool does not do. */
	limitTitle: string
	limit: string
	/** What a person types. Absent where nobody types anything. */
	commands?: readonly (readonly [command: string, meaning: string])[]
}

export interface Tool {
	id: string
	group: number
	systems: readonly SystemId[]
	/** The repository on GitHub that holds its source. */
	repo: string
	/** Its line in the list. */
	line: (system: SystemId) => string
	/** Its page's words; Recipe has none. */
	page?: (system: SystemId) => ToolContent
}

const ALL: readonly SystemId[] = ["levitate", "ember", "acornoci", "acorn"]
const INSTALLED_SYSTEMS: readonly SystemId[] = ["levitate", "ember", "acorn"]
const AI_SYSTEMS: readonly SystemId[] = ["levitate", "ember"]

/** AcornOS uses doas, the others sudo. */
const root = (system: SystemId) => (system === "acorn" ? "doas" : "sudo")
const machine = (system: SystemId) => (system === "ember" ? "server" : "computer")
const name = (system: SystemId) => distroName(system)

export const TOOLS: readonly Tool[] = [
	{
		id: "recipe",
		group: 0,
		systems: ALL,
		repo: "recipe",
		line: (s) =>
			s === "acornoci"
				? "Installs and updates software from recipes you can read."
				: "Gets, builds, installs and updates software from recipes you can read.",
	},
	{
		id: "recmcp",
		group: 1,
		systems: ["levitate", "ember", "acornoci"],
		repo: "recmcp",
		line: (s) =>
			s === "acornoci"
				? "Connects your agent to the container, and asks you before something changes."
				: "Connects your agent to the system, and asks you before something changes.",
		page: (s) => {
			if (s === "acornoci") {
				return {
					benefit: "Your agent gets to work, and asks before it changes anything.",
					intro: "recmcp connects the AI agent you already use to AcornOCI. It finds and installs software, runs commands and follows long jobs, all inside the container.",
					helps: "The agent works in the container as an ordinary account, not on your computer. Before it installs, removes or runs something, you're asked. recmcp calls no AI model and opens no network port.",
					limitTitle: "What it doesn't protect",
					limit: "A command you allow can do all that the container's account can do, and can use the network. Folders you mount into the container are within its reach. If your chat program can't show recmcp's question, add --host-asks to the connect command: the program's own approval is then the only check.",
					commands: [
						[`podman run -d --init --name acornoci -v acornoci-home:${CONTAINER.home} ${CONTAINER.tag} sleep infinity`, "Start the container, with a home folder that stays."],
						["claude mcp add acornoci -- podman exec -i acornoci recmcp", "Connect Claude Code."],
						["codex mcp add acornoci -- podman exec -i acornoci recmcp", "Or connect Codex."],
					],
				}
			}
			const connect: readonly [string, string] =
				s === "ember"
					? ["claude mcp add --scope user ember -- ssh -T you@your-server recmcp", "On your own computer: connect Claude Code to the server over SSH."]
					: ["recmcp connect --list", "Which agent programs are connected."]
			return {
				benefit: "Your agent does the work. You say yes first.",
				intro: `recmcp connects the AI agent you already use to this ${machine(s)}. It can find and install software, read how the system is doing and, when you allow it, change the system.`,
				helps: `An agent program installed on the ${machine(s)} is connected by itself. Before it installs, updates or removes software, you're asked, and only a yes counts. To let it change the system, you give it a level, which ends after 8 hours unless you say otherwise. recmcp calls no AI model and opens no network port.`,
				limitTitle: "What the question doesn't cover",
				limit: "The question is not a wall. While a level is given, any program of your account can use it without asking you. A command you allow can do all that your account can do, and can use the network. If your chat program can't show recmcp's question, its own approval is the only check.",
				commands: [
					connect,
					["sudo recmcp allow prepare", "Let your agent prepare the other root. Nothing there runs until you restart into it."],
					["sudo recmcp allow change", "Let it change the system, for 8 hours."],
					["sudo recmcp allow none", "Take it back."],
					["recmcp connect --remove", "Disconnect the agent programs of your account."],
				],
			}
		},
	},
	{
		id: "recagent",
		group: 1,
		systems: AI_SYSTEMS,
		repo: "recagent",
		line: () => "Starts your agent as root, records it, and stops it with one command.",
		page: (s) => ({
			benefit: "Give your agent root. Stop it with one command.",
			intro: `recagent starts your AI agent as you, with a sudo that asks for no password. Your own terminals on the ${machine(s)} keep asking.`,
			helps: "Your password is asked once, when the agent starts. Each start is recorded, and you can see what runs. When the agent ends, the programs it started end with it. A rule can also start an agent when a service fails, a disk is nearly full, a new release is out or the system fell back to its other root.",
			limitTitle: "What it doesn't limit",
			limit: "An agent with root can do everything you can do with sudo. recagent makes it visible and lets you stop it, but it doesn't fence it in. The stop is for an agent that doesn't hide itself. Only an administrator's agent can have root.",
			commands: [
				["recagent run claude", "Start Claude Code with root. Codex, OpenCode or any program works too."],
				["recagent list", "Which agents run now."],
				["recagent stop", "End them all, with the services they started."],
				["sudo recagent resume", "Allow them again."],
				['sudo recagent rules add web --event service_failed --service nginx --agent claude --instructions "Find out why nginx failed. Say what to do."', "Start an agent when nginx fails."],
			],
		}),
	},
	{
		id: "recab",
		group: 2,
		systems: INSTALLED_SYSTEMS,
		repo: "recab",
		line: () => "Keeps two roots, A and B, so you can go back when your agent breaks something.",
		page: (s) => {
			const as = root(s)
			const running = s === "ember" ? " Your services keep running on the locked root while it works." : ""
			const settings = s === "acorn" ? "" : " A bad setting has a way back of its own: recab settings."
			return {
				benefit: "Go back when a change goes wrong.",
				intro: `Your agent administers this ${machine(s)}, and one day it gets something wrong. recab keeps the system you came from, so you can return to it.`,
				helps: `The system is on two roots, A and B. The one you're using is locked. Your agent changes the other one, and you restart into it. If it doesn't start, the ${machine(s)} goes back to the one that did.${running}`,
				limitTitle: "What it doesn't undo",
				limit: `Only the root is on A and B. Your files and the settings in /etc are shared by both, so keep backups. The way back lasts until you copy over it.${settings}`,
				commands:
					s === "acorn"
						? [
								["recab status", "Which root is running, and which starts next."],
								["recab compare", "How the two roots differ."],
								[`${as} recab copy`, "Make the other root like the one you're using."],
								[`${as} recab boot-other`, "Start the other root at the next restart."],
								[`${as} recab update`, "Install a new version in the other root."],
							]
						: [
								["recab status", "Which root is running, and which starts next."],
								[`${as} recab changes`, "What each root has that the other hasn't."],
								[`${as} recab copy`, "Bring the other root up to date. Its own changes stay."],
								[`${as} recab boot-other`, "Start the other root at the next restart."],
								[`${as} recab update`, "Copy, then install a new version in the other root."],
							],
			}
		},
	},
	{
		id: "recupdate",
		group: 2,
		systems: INSTALLED_SYSTEMS,
		repo: "recupdate",
		line: () => "Finds, checks and installs new versions of the system.",
		page: (s) => ({
			benefit: "Hear about new releases. Install them when you choose.",
			intro: `recupdate looks once a day for a new release of ${name(s)} and ${s === "ember" ? "notes it in the system log" : "shows a notice"}. It downloads or installs a release only when you ask.`,
			helps: "A release is accepted only when it is signed with a key your system already trusts, and each downloaded file is checked. An interrupted download goes on where it stopped. With two roots, the release goes into the other root, and the one you're using stays as it is.",
			limitTitle: "What it doesn't do",
			limit: "With one root, an update changes the running system and there is no other root to go back to. A program you installed yourself can need reinstalling after a new release. To stop the daily check, write check = off in /etc/recupdate.conf.",
			commands: [
				["recupdate check", "Is there a newer release?"],
				[`${root(s)} recab update`, "Install it, with two roots."],
				[`${root(s)} recupdate apply`, "Install it, with one root."],
			],
		}),
	},
	{
		id: "recboot",
		group: 2,
		systems: AI_SYSTEMS,
		repo: "recboot",
		line: () => "Looks after how the computer starts.",
		page: (s) => ({
			benefit: "A new boot loader only after a good start.",
			intro: `recboot keeps this ${machine(s)} able to start. It puts the boot loader on the disk and keeps it up to date.`,
			helps: "It replaces the boot loader with a newer one only after the system has started well, and keeps the previous one as a second choice. It leaves the boot loader of another system on the same disk alone. A service runs it at each start, so you normally don't have to.",
			limitTitle: "Where it stops",
			limit: "It is for computers that start through UEFI. It looks after the boot loader, not the entries in the boot menu: recab and recupdate write those. It tells you whether Secure Boot is on, and doesn't turn it on or off.",
			commands: [
				["sudo recboot status", "What is on the boot partition, and whether Secure Boot is on."],
				["sudo recboot refresh", "Put the newer boot loader there, if there is one."],
			],
		}),
	},
	{
		id: "recweb",
		group: 2,
		systems: ["ember"],
		repo: "recweb",
		line: () => "The server in your browser: software, services, logs and a terminal.",
		page: () => ({
			benefit: "Look after your server from a browser.",
			intro: "recweb is the web console of EmberOS, for a computer or a phone. It comes installed.",
			helps: "Install and update software, prepare the next version of the system and go back if it fails, and see services, logs, disks and the network. There is a terminal too. It works through the same commands you'd type, so the browser and the command line agree. It has no AI in it.",
			limitTitle: "What to know first",
			limit: "The firewall keeps its port closed, so you reach it through an SSH tunnel. It makes its own certificate, so your browser warns you the first time. You sign in with your own account on the server, not as root.",
			commands: [
				["ssh -L 9090:localhost:9090 you@your-server", "On your computer. Then open https://localhost:9090 in your browser."],
				["systemctl status recweb.socket", "On the server: is it waiting for you?"],
			],
		}),
	},
	{
		id: "reclogin",
		group: 2,
		systems: ["levitate", "acorn"],
		repo: "reclogin",
		line: () => "The login screen.",
		page: (s) => ({
			benefit: "A login screen with no rights of its own.",
			intro: `reclogin is the login screen of ${name(s)}. You sign in, and it starts your desktop.`,
			helps: "The part you see runs as an account without rights, with no network. It has an on-screen keyboard and works with touch, several monitors and several keyboard layouts. Automatic login, and a guest whose files are erased at logout, stay off until you turn them on in /etc/reclogin.conf. If the login screen can't run, you can still sign in on a text console.",
			limitTitle: "What it doesn't do",
			limit: `There is no screen reader, magnifier or high-contrast mode. While a desktop is open, nobody else can sign in at the login screen.${s === "acorn" ? " It has had much less use on AcornOS than on LevitateOS." : ""}`,
		}),
	},
	{
		id: "recpart",
		group: 3,
		systems: INSTALLED_SYSTEMS,
		repo: "recpart",
		line: () => "Shows how the disk will be divided, then divides it.",
		page: (s) => ({
			benefit: "See every change to the disk before it happens.",
			intro: `recpart prepares the disk for ${name(s)}. You or your agent look first, and write only what you confirmed.`,
			helps: "It shows what is on the disk and plans the new layout. It can use the whole disk, or shrink a Windows or ext4 partition and install next to it, and it can encrypt the new system. Nothing is written until you confirm with the word DESTROY.",
			limitTitle: "What it can't save",
			limit: "Unless you give it a layout of your own, it erases the whole disk. Back up first. It can shrink only Windows and ext4 partitions.",
			commands: [
				["recpart list-disks", "The disks in this machine."],
				["recpart inspect --disk /dev/sda", "What is on one of them."],
				["recpart plan --disk /dev/sda --mode ab", "The layout with two roots, before anything happens."],
				["recpart apply --disk /dev/sda --mode ab --dry-run", "The steps it would run. Nothing changes."],
			],
		}),
	},
	{
		id: "recstrap",
		group: 3,
		systems: INSTALLED_SYSTEMS,
		repo: "recstrap",
		line: () => "Puts the system on the disk.",
		page: (s) => ({
			benefit: "The system goes on the disk in one step.",
			intro: `recstrap copies ${name(s)} from the live ISO to the disk you mounted at /mnt.`,
			helps: "It checks the target before it writes: it refuses the system you're running and wants an empty, mounted partition with enough room. Then it copies and checks the result. It does this one job, so your agent can run and check each install step on its own.",
			limitTitle: "What it doesn't do",
			limit: "It doesn't divide or format the disk, create users or make the disk start. recpart and recsetup do that.",
			commands: [
				["recstrap --check /mnt", "Only check the target."],
				["recstrap /mnt", "Copy the system to it."],
			],
		}),
	},
	{
		id: "recfstab",
		group: 3,
		systems: INSTALLED_SYSTEMS,
		repo: "recstrap",
		line: () => "Writes down which disk goes where.",
		page: () => ({
			benefit: "The new system finds its disks.",
			intro: "recfstab writes the list of filesystems the new system mounts when it starts, from what is mounted now.",
			helps: "It prints the list first, so you can read it before it goes anywhere. With --write it adds it to the new system. It names partitions by their partition ID, which stays the same when a root is made anew.",
			limitTitle: "What it doesn't do",
			limit: "It lists only what is mounted, and mounts nothing itself. Mount the partitions first.",
			commands: [
				["recfstab /mnt", "Show the list."],
				["recfstab /mnt --write", "Add it to the new system."],
				["recfstab --write --replace /mnt", "Replace the lines that are already there."],
			],
		}),
	},
	{
		id: "recsetup",
		group: 3,
		systems: INSTALLED_SYSTEMS,
		repo: "recstrap",
		line: () => "Sets up the new system and makes it start.",
		page: (s) => {
			const host = s === "ember" ? "my-server" : "my-pc"
			const software = s === "ember" ? "the server software" : s === "acorn" ? "the LXQt desktop" : "the Plasma desktop"
			const choices = `--root /mnt --hostname ${host} --timezone Europe/Brussels`
			return {
				benefit: "Set up the new system, after seeing every step.",
				intro: `recsetup sets the time zone, language, keyboard, host name, accounts and services, installs ${software} and makes the disk start.`,
				helps: "plan shows the exact commands and changes nothing. apply runs them. If it is cut off, run it again: the steps that finished are skipped.",
				limitTitle: "What it needs",
				limit: "The default software is downloaded during setup, so you need a network, or the release parts in a folder. Passwords are never stored, so you give them again on each run that sets one.",
				commands: [
					["recsetup inspect --root /mnt --list timezones", "The time zones you can choose."],
					[`recsetup plan ${choices}`, "What it would do."],
					[`recsetup apply ${choices}`, "Do it."],
				],
			}
		},
	},
	{
		id: "recchroot",
		group: 3,
		systems: INSTALLED_SYSTEMS,
		repo: "recstrap",
		line: () => "Opens a shell inside a system that isn't running.",
		page: () => ({
			benefit: "Work inside a system that isn't running.",
			intro: "recchroot opens a shell inside an installed system from the live ISO, such as the one you just put on the disk.",
			helps: "It sets up what a shell inside needs, the network included, and takes it all down when you leave, also after a dropped connection. It can run one command and come straight back.",
			limitTitle: "What it doesn't do",
			limit: "It sets nothing up by itself. What you change inside is written to the disk. Mount the system's partitions before you go in.",
			commands: [
				["recchroot /mnt", "Open a shell in the system at /mnt."],
				["recchroot /mnt passwd", "Run one command there: set the root password."],
			],
		}),
	},
]

/** A system's tools, in the order they are listed. */
export const toolsOf = (system: SystemId): Tool[] => TOOLS.filter((tool) => tool.systems.includes(system))

/** A system's groups that have a tool. */
export const toolGroupsOf = (system: SystemId): { title: (typeof TOOL_GROUPS)[number]; tools: Tool[] }[] =>
	TOOL_GROUPS.map((title, group) => ({ title, tools: toolsOf(system).filter((tool) => tool.group === group) })).filter(
		(entry) => entry.tools.length > 0,
	)

/** Whether a system has a tool with a page of its own. */
export const hasToolPage = (id: string, system: SystemId): boolean =>
	toolsOf(system).some((tool) => tool.id === id && tool.page)

export const toolName = (tool: Tool): string => (tool.id === "recipe" ? "Recipe" : tool.id)

/** Where a tool's name leads: its page, or for Recipe the Recipe page. */
export const toolHref = (tool: Tool, system: SystemId): string =>
	href(tool.page ? `/tools/${tool.id}/` : "/recipe/", system)

/** The docs page about the tool, when the system's docs have one. */
export const toolGuide = (tool: Tool, system: SystemId): string | undefined =>
	hasDocsPage(tool.id, system) ? docsHref(tool.id, system) : undefined

export const toolSource = (tool: Tool): string => `https://github.com/LevitateOS/${tool.repo}`

/** The words at the top of a system's tools page: the title in two lines and a lead. */
export const TOOLS_INTRO: Record<SystemId, { title: readonly [string, string]; lead: string }> = {
	levitate: {
		title: ["The tools that", "run LevitateOS."],
		lead: "Your agent uses these to look after the computer, and so can you. Each one does one job, and you can read how.",
	},
	ember: {
		title: ["The tools that", "run EmberOS."],
		lead: "Your agent uses these to look after the server, over SSH or from your browser. Each one does one job, and you can read how.",
	},
	acornoci: {
		title: ["The two tools", "inside AcornOCI."],
		lead: "A container needs less. No disk to divide, nothing to start: your agent gets software, and a way to ask you.",
	},
	acorn: {
		title: ["The tools that", "run AcornOS."],
		lead: "A small desktop with few parts. Each tool does one job, and you can read how.",
	},
}
