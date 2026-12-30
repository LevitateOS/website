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
	/** The heading and the text of a moment of use, with the advice that protects you in it. */
	momentTitle: string
	moment: string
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
					intro: "Ask for a program or a job, and your agent gets it done inside the container. recmcp connects the AI agent you already use to AcornOCI.",
					helps: "Your agent gets real work done apart from your computer. It works in the container as an ordinary account, and you're asked before it installs, removes or runs something. recmcp calls no AI model and opens no network port.",
					momentTitle: "Trying something new",
					moment: "Let your agent try an unfamiliar program here first: it runs in the container, not on your computer. Mount only what the job needs, since a command you allow can reach it and the network. If your chat program can't show the question, add --host-asks to the connect command and keep the program's own approval on.",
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
				intro: `Tell your agent what you want done on this ${machine(s)}, and it can do it. recmcp connects the AI agent you already use: it finds and installs software, reads how the system is doing and, when you allow it, changes the system.`,
				helps: `You get the work done by asking, and you decide what changes. An agent program installed on the ${machine(s)} is connected by itself. Before it installs, updates or removes software, you're asked, and only a yes counts. To let it change the system, you give it a level, which ends after 8 hours unless you say otherwise. recmcp calls no AI model and opens no network port.`,
				momentTitle: "When you hand it a bigger job",
				moment: "Give your agent a level for the job, and take it back when you're done. A long job goes on as a run, also when your connection ends, and your agent can follow it later. Read what you're asked: a command you allow can do all your account can. If your chat program can't show the question, keep its own approval on.",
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
			intro: `Hand your agent a whole job and let it run, while your own terminals on the ${machine(s)} keep asking for your password. recagent starts the agent as you, with a sudo that asks for none.`,
			helps: "Your agent can finish a job without stopping for your password: you give it once, at the start. Each start is recorded, you can see what runs, and when the agent ends, the programs it started end with it. Start an agent you trust, because it can do all you can with sudo.",
			momentTitle: "When something fails and you're away",
			moment: "Set a rule, and an agent starts by itself when a service fails, a disk is nearly full, a new release is out or the system fell back to its other root. You write what it should do, such as finding the cause and telling you.",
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
				intro: `Let your agent run the whole ${machine(s)}. recab keeps the system you came from, so you can return to it.`,
				helps: `Your agent can change the system while the one that works stays as it is. There are two roots, A and B, and the one you're using is locked. The agent changes the other one, and you restart into it. If it doesn't start, the ${machine(s)} goes back to the one that did.${running}`,
				momentTitle: "When something turns out wrong",
				moment: `A change your agent made doesn't work out. Run recab boot-other, restart, and you're back in the system you came from.${settings} Only the root is on A and B, so back up your files and /etc. The way back lasts until you copy over it, so copy once you're happy.`,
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
								[`${as} recab copy`, "Make the other root the same as this one. It asks before it erases anything."],
								[`${as} recab merge`, "Bring the other root up to date and keep its own changes."],
								[`${as} recab boot-other`, "Start the other root at the next restart."],
								[`${as} recab update`, "Merge, then install a new version in the other root."],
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
			intro: `recupdate looks once a day for a new release of ${name(s)} and ${s === "ember" ? "notes it in the system log" : "shows a notice"}. The rest is up to you: it downloads or installs only when you ask.`,
			helps: "You know that what you install is the real release: it is accepted only when signed with a key your system already trusts, and each downloaded file is checked. An interrupted download goes on where it stopped. With two roots, the release goes into the other root, and the one you're using stays as it is. To stop the daily check, write check = off in /etc/recupdate.conf.",
			momentTitle: "The day a release is out",
			moment: "You see that it's there and choose when. With two roots, ask your agent to install it, keep working, and restart when it suits you. With one root there is no other root to go back to, so back up first.",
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
			benefit: "Your computer keeps starting, also after an update.",
			intro: `recboot looks after the boot loader, the first thing your ${machine(s)} loads from the disk. It puts it there and keeps it up to date.`,
			helps: "You don't have to look after the boot loader: a service runs recboot at each start. It takes a newer boot loader only after the system has started well, and keeps the previous one as a second choice. It leaves the boot loader of another system on the same disk alone.",
			momentTitle: "When you want to know how it starts",
			moment: "Ask your agent to run recboot status. It shows what is on the boot partition and whether Secure Boot is on.",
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
			intro: "Install, update, read the logs and open a terminal, from a computer or a phone. recweb is the web console of EmberOS, and it comes installed.",
			helps: "You can run the server without remembering commands. Install and update software, prepare the next version of the system and go back if it fails, see services, logs, disks and the network, or open a terminal. It works through the same commands you'd type, so the browser and the command line agree. It has no AI in it.",
			momentTitle: "The first time you open it",
			moment: "Its port stays closed to the network, so you reach it through an SSH tunnel. It makes its own certificate, and your browser asks you about it once. Sign in with your own account on the server, not as root.",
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
			benefit: "Sign in, and your desktop starts.",
			intro: `Touch or keys, one monitor or three: sign in the way that suits you. reclogin is the login screen of ${name(s)}.`,
			helps: "You can use an on-screen keyboard, touch, several monitors and several keyboard layouts. The part you see runs as an account without rights and with no network. If the login screen can't run, you can still sign in on a text console. Automatic login stays off until you turn it on in /etc/reclogin.conf.",
			momentTitle: "When someone borrows your computer",
			moment: "Turn on the guest in /etc/reclogin.conf and they get a session of their own, whose files are erased at logout.",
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
			intro: `Get your disk ready for ${name(s)}, with nothing written until you confirm. You or your agent look first.`,
			helps: "You know what will happen to your disk before it does. recpart shows what is there and plans the new layout. It can use the whole disk, or shrink a Windows or ext4 partition and install next to it, and it can encrypt the new system.",
			momentTitle: "Installing next to Windows",
			moment: "Ask your agent for a plan that keeps Windows. recpart can shrink its partition and shows the new layout before anything happens. Nothing is written until you confirm with DESTROY. Back up first: a plan that takes the whole disk erases it.",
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
			intro: `recstrap copies ${name(s)} from the live ISO to the disk you mounted at /mnt, and checks the copy.`,
			helps: "You get a checked copy of the system. Before it writes, recstrap refuses the system you're running and wants an empty, mounted partition with enough room; after copying, it checks the result. It does this one job, so your agent can run and check each install step on its own.",
			momentTitle: "When your agent does the install",
			moment: "It can check the target first and tell you what it found, then copy. recpart divides and formats the disk before this step, and recsetup sets the system up after it.",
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
			intro: "recfstab writes the list of filesystems your system mounts when it starts, from what is mounted now.",
			helps: "You don't have to write the list by hand. recfstab shows it, and changes nothing until you add --write. It names partitions by their partition ID, which stays the same when a root is made anew.",
			momentTitle: "Before you restart into it",
			moment: "Mount the new system's partitions, run recfstab and read the list. When it looks right, add it with --write.",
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
				intro: `Finish the install with the system set up the way you choose. recsetup sets the time zone, language, keyboard, host name, accounts and services, installs ${software} and makes the disk start.`,
				helps: "You see the whole setup before it happens: plan shows the exact commands and changes nothing, and apply runs them. Your agent can prepare the plan, and you read it first.",
				momentTitle: "If the install is interrupted",
				moment: "Run apply again: the steps that finished are skipped. Passwords are never stored, so give them again. Have a network ready, or the release parts in a folder, for the software setup installs.",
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
			intro: "Fix or finish an installed system without starting it. recchroot opens a shell inside it from the live ISO.",
			helps: "You can work inside the system you just put on the disk, or one that needs repair. recchroot sets up what a shell inside needs, the network included, and takes it all down when you leave, also after a dropped connection. It can run one command and come straight back.",
			momentTitle: "When an installed system needs a fix",
			moment: "Start the live ISO, mount the system's partitions and go in. Set a password or repair a file, then leave. What you change inside is written to the disk.",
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
