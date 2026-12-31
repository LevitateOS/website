// The systems' own tools: the list on the docs page "The tools" and in llms.txt, and the words of the docs
// sections about them. What a section says comes from the tool's source (tools/<name>).
import { andList, FLAVORS, type SystemId } from "./flavor"
import { movedDoc, TOOL_PAGE } from "./moved"

export interface Tool {
	id: string
	systems: readonly SystemId[]
	/** The repository on GitHub that holds its source. */
	repo: string
	/** Its line in the list. */
	line: string
	/** The words of its docs section, for the tools that have one. */
	text?: readonly string[]
	/** What a person types. */
	commands?: readonly (readonly [command: string, meaning: string])[]
}

const ALL: readonly SystemId[] = ["levitate", "ember", "acornoci", "acorn"]
const INSTALLED: readonly SystemId[] = ["levitate", "ember", "acorn"]

export const TOOLS: readonly Tool[] = [
	{
		id: "recipe",
		systems: ALL,
		repo: "recipe",
		line: "Gets, builds, installs and updates software from recipes you can read.",
	},
	{
		id: "recmcp",
		systems: ALL,
		repo: "recmcp",
		line: "Connects your agent to the system, and asks you before something changes.",
		text: [
			"recmcp connects the AI agent you already use to the system: it finds and installs software, reads how the system is doing and, when you allow it, changes the system. It calls no AI model and opens no network port.",
			"An agent program installed on the computer is connected by itself. Before it installs, updates or removes software, you're asked, and only a yes counts. To let it change the system, you give it a level, which ends after 8 hours unless you say otherwise. A long job goes on as a run, also when your connection ends.",
			"Read what you're asked: a command you allow can do all your account can. If your chat program can't show the question, keep its own approval on.",
		],
		commands: [
			["recmcp connect --list", "Which agent programs are connected."],
			["sudo recmcp allow prepare", "Let your agent prepare the other root. Nothing there runs until you restart into it."],
			["sudo recmcp allow change", "Let it change the system, for 8 hours."],
			["sudo recmcp allow none", "Take it back."],
			["recmcp connect --remove", "Disconnect the agent programs of your account."],
			["claude mcp add --scope user ember -- ssh -T you@your-server recmcp", "On your own computer: connect Claude Code to a server over SSH."],
		],
	},
	{
		id: "recagent",
		systems: INSTALLED,
		repo: "recagent",
		line: "Starts your agent as root, records it, and stops it with one command.",
		text: [
			"recagent starts your agent as you, with a sudo that asks for no password, while your own terminals keep asking. You give your password once, at the start. Each start is recorded, and when the agent ends, the programs it started end with it. Start an agent you trust, because it can do all you can with sudo.",
			"Set a rule, and an agent starts by itself when a service fails, a disk is nearly full, a new release is out or the system fell back to its other root. You write what it should do, such as finding the cause and telling you.",
		],
		commands: [
			["recagent run claude", "Start Claude Code with root. Codex, OpenCode or any program works too."],
			["recagent list", "Which agents run now."],
			["recagent stop", "End them all, with the services they started."],
			["sudo recagent resume", "Allow them again."],
			['sudo recagent rules add web --event service_failed --service nginx --agent claude --instructions "Find out why nginx failed. Say what to do."', "Start an agent when nginx fails."],
		],
	},
	{
		id: "recab",
		systems: INSTALLED,
		repo: "recab",
		line: "Keeps two roots, A and B, so you can go back when your agent breaks something.",
	},
	{
		id: "recupdate",
		systems: INSTALLED,
		repo: "recupdate",
		line: "Finds, checks and installs new versions of the system.",
		text: [
			"recupdate looks once a day for a new release and tells you: with a notice on a desktop, in the system log on a server. It downloads or installs only when you ask.",
			"A release is accepted only when it is signed with a key your system already trusts, and each downloaded file is checked. An interrupted download goes on where it stopped.",
		],
		commands: [
			["recupdate check", "Is there a newer release?"],
			["sudo recab update", "Install it, with two roots."],
			["sudo recupdate apply", "Install it, with one root."],
		],
	},
	{
		id: "recboot",
		systems: INSTALLED,
		repo: "recboot",
		line: "Looks after how the computer starts.",
		text: [
			"recboot looks after the boot loader, the first thing your computer loads from the disk. A service runs it at each start. It takes a newer boot loader only after the system has started well, and keeps the previous one as a second choice. It leaves the boot loader of another system on the same disk alone.",
		],
		commands: [
			["sudo recboot status", "What is on the boot partition, and whether Secure Boot is on."],
			["sudo recboot refresh", "Put the newer boot loader there, if there is one."],
		],
	},
	{
		id: "reclogin",
		systems: ["levitate", "acorn"],
		repo: "reclogin",
		line: "The login screen.",
		text: [
			"reclogin is the login screen of the desktops, with an on-screen keyboard, touch, several monitors and several keyboard layouts. The part you see runs as an account without rights and with no network. If it can't run, you can still sign in on a text console.",
			"Automatic login and the guest are off until you turn them on in /etc/reclogin.conf. A guest gets a session whose files are erased at logout.",
		],
	},
	{
		id: "recweb",
		systems: ["ember"],
		repo: "recweb",
		line: "The server in your browser: software, services, logs and a terminal.",
		text: [
			"recweb is the web console of EmberOS, and it comes installed. Install and update software, prepare the next version of the system, see services, logs, disks and the network, or open a terminal. It works through the same commands you'd type, so the browser and the command line agree. It has no AI in it.",
			"Its port stays closed to the network until you open it. It makes its own certificate, and your browser asks you about it once. Sign in with your own account on the server, not as root.",
		],
		commands: [
			['sudo recfirewall change open 9090/tcp --from private --why "Web console"', "Open it to your own network. Then go to https://your-server:9090."],
			["systemctl status recweb.socket", "Is it waiting for you?"],
		],
	},
	{
		id: "recpart",
		systems: INSTALLED,
		repo: "recpart",
		line: "Shows how the disk will be divided, then divides it.",
		text: [
			"recpart shows what is on the disk and plans the new layout. It can use the whole disk, or shrink a Windows or ext4 partition and install next to it, and it can encrypt the new system. Nothing is written until you confirm with DESTROY.",
		],
	},
	{
		id: "recstrap",
		systems: INSTALLED,
		repo: "recstrap",
		line: "Puts the system on the disk.",
		text: [
			"recstrap copies the system from the live ISO to the disk you mounted at /mnt, and checks the copy. It refuses the system you're running and wants an empty, mounted partition with enough room.",
		],
	},
	{
		id: "recfstab",
		systems: INSTALLED,
		repo: "recstrap",
		line: "Writes down which disk goes where.",
		text: ["recfstab writes the list of filesystems your system mounts when it starts, from what is mounted now. It shows the list, and changes nothing until you add --write."],
	},
	{
		id: "recsetup",
		systems: INSTALLED,
		repo: "recstrap",
		line: "Sets up the new system and makes it start.",
		text: [
			"recsetup sets the time zone, language, keyboard, host name, accounts and services, installs the default software and makes the disk start. plan shows the exact commands and changes nothing; apply runs them. After an interruption, run apply again: the steps that finished are skipped.",
		],
	},
	{
		id: "recchroot",
		systems: INSTALLED,
		repo: "recstrap",
		line: "Opens a shell inside a system that isn't running.",
		text: [
			"recchroot opens a shell from the live ISO inside the system you just put on the disk, or one that needs repair. It sets up what a shell inside needs, the network included, and takes it all down when you leave.",
		],
	},
]

export const toolOf = (id: string): Tool => {
	const tool = TOOLS.find((entry) => entry.id === id)
	if (!tool) throw new Error(`no tool "${id}" in src/lib/tools.ts`)
	return tool
}

export const toolName = (tool: Tool): string => (tool.id === "recipe" ? "Recipe" : tool.id)

/** Where the site explains the tool. */
export const toolHref = (tool: Tool): string => (TOOL_PAGE.test(tool.id) ? `/${tool.id}/` : movedDoc(tool.id)!)

export const toolSource = (tool: Tool): string => `https://github.com/LevitateOS/${tool.repo}`

/** The systems that have the tool, in a sentence. */
export const toolSystems = (tool: Tool): string => andList(FLAVORS.filter(({ id }) => tool.systems.includes(id)).map(({ name }) => name))
