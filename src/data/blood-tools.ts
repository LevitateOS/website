// The eighteen Blood tools, one page each (src/pages/bloodloss/tools/[name].astro).
// Facts: the Blood repository (README.md and docs/perf-comparison.md: sizes and times of section 7, of one computer
// and one Blood version) and each program's own help text. Lines are counted in the sources of both (commit 57a0030):
// every .blood and .c file of the Blood package, and the Rust files it rewrites.
// recipe, bloodlogin and bloodweb: commit 6fdef11, against the Rust programs of the same day, measured with
// bench/on_levitateos_software.py in the Blood repository.

export const GROUPS = ["your agent", "the running system", "installing", "making a release"] as const

export interface Tool {
	name: string
	group: (typeof GROUPS)[number]
	/** Its line in the list of all of them. */
	does: string
	/** The width of its name as a title, in ems. */
	em: number
	/** A picture of public/photos/blood above its name. */
	icon?: string
	/** What it does for the person, under its name. */
	line: string
	text: string[]
	numbers: [value: string, label: string][]
	commands: [command: string, does: string][]
	/** A moment of using it: a title of its own, the title's width in ems, and what happens. */
	moment: { title: string; em: number; text: string }
	/** A picture of it on the screen, above what it does. */
	picture?: { src: string; small: string; width: number; height: number; alt: string }
	/** What the "next" link to this page says under its name. */
	next: string
}

export const TOOLS: Tool[] = [
	{
		name: "recipe",
		group: "your agent",
		does: "Gets, installs, updates and removes your software.",
		em: 3.25,
		icon: "icon-recipe.png",
		line: "You get a new version the day it's out, because your own agent writes the recipe.",
		text: [
			"A recipe is a short file that says where a program comes from and how it's installed. Your agent writes it, and you can read every line.",
			"You see what a program may reach on the network before it runs, and every download is checked against the recipe.",
			"Install something for yourself, or for everyone on the computer.",
		],
		// No size here: the Blood and Rust programs of recipe don't hold the same yet.
		numbers: [
			["8.3 ms", "to list all 88 recipes. In Rust: 25."],
			["0.62 ms", "to say what one recipe does. In Rust: 1.9."],
			["0.47 ms", "to start. In Rust: 1.3."],
		],
		commands: [
			["recipe install ripgrep", "Get it, check it, install it."],
			["recipe info ripgrep", "What it is, and what it may do."],
			["recipe updates", "What has a newer version."],
			["recipe update", "Install those versions."],
			["recipe remove ripgrep", "Take it off again."],
		],
		moment: { title: "This morning's version", em: 11.25, text: "ripgrep has a new version. You ask your agent for it, it updates the recipe, and you see what changed. You say yes, and you have it." },
		next: "where your software comes from.",
	},
	{
		name: "bloodmcp",
		group: "your agent",
		does: "Connects your agent to the system, and asks you first.",
		em: 4.92,
		icon: "icon-mcp.png",
		line: "The agent you already use, connected to your system. It asks, you say yes, it gets to work.",
		text: [
			"It speaks MCP, so Claude Code, Codex, OpenCode and others connect to it. Its 26 tools find and install software, run commands and follow long jobs.",
			"You see what a change would do before you say yes. You can also give your agent more room for a while, and take it back.",
			"There's no AI inside it, and it opens no network port.",
		],
		numbers: [
			["3,191 KiB", "its size. In Rust: 4,637."],
			["0.41 ms", "to start. In Rust: 0.55."],
			["24,435", "lines of Blood, and 1,460 of C. In Rust: 31,718."],
		],
		commands: [
			["mcp connect", "Put it in the settings of the agent programs you have."],
			["mcp connect --list", "Which agents are connected."],
			["sudo mcp allow", "What your agent may change without asking."],
			["sudo mcp allow none", "Take all of that back."],
			["mcp events", "What happens on this computer, one line at a time."],
		],
		moment: { title: "The first time it asks", em: 10.38, text: "You say you'd like a new program. Your agent finds it, and you see where it comes from and what it would do. You say yes, and it's installed." },
		next: "how your agent gets in.",
	},
	{
		name: "bloodagent",
		group: "your agent",
		does: "Starts your agent as root, records it, and stops it.",
		em: 5.94,
		icon: "icon-agent.png",
		line: "One password when your agent starts. One command to stop it, and everything it started.",
		text: [
			"Your agent works as you, in your folder, and sudo inside it asks for nothing more. So it can get on with the job.",
			"Every start is recorded, and one command shows what runs.",
		],
		numbers: [
			["0.35 ms", "for agent to start. In Rust: 0.39."],
		],
		commands: [
			["agent run claude", "Start your agent."],
			["agent list", "See which agents are running."],
			["agent stop", "End them all."],
			["sudo agent resume", "Allow them again."],
			["agent rules", "What starts an agent by itself when something happens."],
		],
		moment: { title: "When you want it stopped", em: 12.61, text: "You type agent stop. Every agent ends, with the services and timers it started through sudo. When you're ready again, you type sudo agent resume." },
		next: "who starts your agent, and stops it.",
	},
	{
		name: "bloodab",
		group: "the running system",
		does: "Keeps two roots, A and B, so you can go back when your agent breaks something.",
		em: 4.17,
		icon: "icon-ab.png",
		line: "Give your agent the whole computer. It works on one root while you use the other, and you can return to the one that worked.",
		text: [
			"The system is on two roots, A and B. Yours is locked while your agent changes the other one, and you restart into it when it suits you.",
			"If it doesn't start, the computer goes back to the one that did. Your files and settings are shared by both, so they come with you.",
			"Once you're happy with the new root, copy it over the old one. Until then, the old one is your way back.",
		],
		numbers: [
			["2,451 KiB", "its size. In Rust: 4,343."],
			["0.40 ms", "to start. In Rust: 0.58."],
		],
		commands: [
			["ab status", "Which root is running, and which starts next."],
			["ab changes", "What one root has that the other hasn't."],
			["ab copy", "Make the other root like the one you're using."],
			["ab compare", "The differences, file by file."],
			["ab update", "Copy, then install a new version in the other root."],
		],
		moment: { title: "When your agent gets it wrong", em: 15.39, text: "Your agent changes B while you keep working in A, and you restart into B. If B doesn't start, you're back in A by itself. If something else is off, you run ab boot-other, restart, and you're in A." },
		next: "the way back.",
	},
	{
		name: "bloodupdate",
		group: "the running system",
		does: "Finds, checks and installs new versions.",
		em: 6.42,
		line: "New versions of your system, checked that they're really ours, installed when you ask.",
		text: [
			"It takes a release only when it's signed with a key your system already trusts. A download that was cut off goes on from where it stopped.",
		],
		numbers: [
			["1,511 KiB", "its size. In Rust: 4,515."],
			["0.38 ms", "to start. In Rust: 0.54."],
		],
		commands: [
			["update check", "Is there a newer version?"],
			["sudo update fetch", "Download it and check it."],
			["sudo update apply", "Install it, on a system that has one root."],
		],
		moment: { title: "A new version is out", em: 9.93, text: "update check tells you. When you say so, it fetches the release, checks it and installs it, and you're up to date." },
		next: "new versions.",
	},
	{
		name: "bloodboot",
		group: "the running system",
		does: "Looks after how the computer starts.",
		em: 5.39,
		line: "Your computer stays able to start, and you can see how it does.",
		text: [
			"boot status shows what's on the boot partition, what the system brought along and what the firmware will try. Looking changes nothing.",
			"init-boot is the first thing that runs when your installed system starts. It asks for your disk password and hands over.",
		],
		numbers: [
			["595 KiB", "the size of boot, the main one of two programs. In Rust: 986."],
			["0.32 ms", "for boot to start. In Rust: 0.40."],
		],
		commands: [
			["boot status", "What starts this computer."],
			["boot status --json", "The same, for your agent."],
			["sudo boot refresh", "Update the loader on the boot partition."],
		],
		moment: { title: "A newer boot loader", em: 10.26, text: "An update brings a newer loader. boot refresh puts it in place and keeps the old one as a second choice. Another system on the same disk keeps its own." },
		next: "how the computer starts.",
	},
	{
		name: "bloodfirewall",
		group: "the running system",
		does: "Decides what may reach this computer.",
		em: 7.42,
		line: "You know who can reach your computer, and why.",
		text: [
			"Every opening says who may come in and what it's for. Your agent can add one, and gives the reason.",
			"Ask what a change would do before it happens, or whether a device can connect and what's in the way.",
		],
		numbers: [
			["1,363 KiB", "its size. In Rust: 2,049."],
			["0.34 ms", "to start. In Rust: 0.46."],
		],
		commands: [
			["firewall state", "What can reach this computer now, and why."],
			["firewall check 8096/tcp --from 192.168.1.20", "Can that device connect? If not, what stops it?"],
			['firewall change open 8096/tcp --from private --why "media server" --preview', "What opening the port would do. Nothing changes."],
			["sudo firewall change close 8096/tcp", "Stop letting it in."],
		],
		moment: { title: "Letting the TV in", em: 8.29, text: "The TV wants your films. You ask your agent. It finds what's in the way, shows what opening the port would do, then opens it, with the reason written beside it." },
		next: "what may reach you.",
	},
	{
		name: "bloodlogin",
		group: "the running system",
		does: "The login screen, which your agent can redesign.",
		em: 5.82,
		line: "The first thing you see is yours. Tell your agent how it should look.",
		text: [
			"It opens on a closed eye with one red thread, a big clock and your name. Want something else? Your agent designs a new page and shows you a picture of it before it goes live.",
			"The part you see has no rights and no network. A separate program checks your password.",
			"It has an on-screen keyboard, room for more than one screen, and a guest who leaves nothing behind.",
		],
		picture: {
			src: "/photos/blood/login.webp",
			small: "/photos/blood/login-960.webp",
			width: 1920,
			height: 1080,
			alt: "The login screen: a closed eye drawn in dots with one red thread, a large clock, the list of people and the password.",
		},
		numbers: [
			["939 KiB", "the size of login-greeter, the one you see, of three programs. In Rust: 6,686."],
			["0.51 ms", "for login-greeter to start. In Rust: 1.25."],
		],
		commands: [
			["login-page guide", "What your agent reads before it designs one."],
			["login-page check --html page.html --css page.css", "Is this page allowed? If not, which line?"],
			["login-page preview --html page.html --css page.css", "A picture of it, before anyone sees it."],
			["login-page list", "The pages you can change."],
			["sudo login-page remove --confirm", "Back to the one it came with."],
		],
		moment: { title: "Your own photo", em: 7.91, text: "You want your own photo there, and a bigger clock. Your agent writes the page and shows you a picture. You say yes, and it's there the next time you log in." },
		next: "the first thing you see.",
	},
	{
		name: "bloodweb",
		group: "the running system",
		does: "Your computer in a browser.",
		em: 4.98,
		line: "Look after your computer from your phone, or from any other computer.",
		text: [
			"Install and update software, see what A has that B hasn't, read the logs, and open a terminal. All in the browser.",
			"You see what a change does before it happens. Close the browser and the work goes on. Open it again and you see how far it is.",
			"You sign in with your own account, and it loads nothing from other websites.",
		],
		numbers: [
			["0.78 s", "to open the list of your programs. In Rust: 1.42."],
			["3,231 KiB", "its size. In Rust: 5,513."],
			["0.37 ms", "to start. In Rust: 0.50."],
		],
		commands: [
			["web", "Open it on port 9090."],
			["web --bind 127.0.0.1:9090", "The same, for this computer alone."],
			["web --idle-exit-secs 600", "Stop when nobody has used it for ten minutes."],
		],
		moment: { title: "From the sofa", em: 6.89, text: "Your computer upstairs has an update waiting. You open it on your phone, see what the update does, and start it. You close the browser, and it finishes." },
		next: "your computer in a browser.",
	},
	{
		name: "bloodpower",
		group: "the running system",
		does: "Shuts down and restarts.",
		em: 6.14,
		line: "Your computer turns off when you say so, without making you wait.",
		text: [
			"It answers to the usual names: poweroff, reboot, halt and shutdown. It stops services properly and writes the disks first.",
			"On systems with OpenRC, such as AcornOS, it skips two seconds of waiting that do nothing.",
		],
		numbers: [
			["0.43 ms", "to start. In Rust: 0.46."],
		],
		commands: [
			["poweroff", "Stop the services and turn off."],
			["reboot", "The same, and start again."],
			["shutdown -r +5", "Restart in five minutes."],
			["poweroff --help", "What else it takes."],
		],
		moment: { title: "Off means now", em: 7.24, text: "You type poweroff. The services stop, the disks are written and the computer is off. There's no fixed pause in between." },
		next: "off and on again.",
	},
	{
		name: "bloodguest",
		group: "the running system",
		does: "Talks to the host when the system runs in a virtual machine.",
		em: 5.89,
		line: "Shut your virtual machine down from the host, and it closes properly.",
		text: [
			"It answers five requests: a ping, two ways to get back in step, what it can do, and shutting down.",
			"Everything else is refused, so the host can't run commands in your system through it.",
		],
		numbers: [
			["0.31 ms", "to start. In Rust: 0.35."],
		],
		commands: [
			["guest", "Answer the host on the usual port."],
			["guest --dry-run-shutdown", "The same, but don't really shut down. For trying."],
			["guest --port /tmp/guest.sock", "Listen somewhere else."],
		],
		moment: { title: "Closing a virtual machine", em: 13.08, text: "On the host you choose shut down. The request arrives, bloodguest runs poweroff, and your system closes the way it would if you'd asked it yourself." },
		next: "the line to the host.",
	},
	{
		name: "bloodpart",
		group: "installing",
		does: "Divides the disk.",
		em: 5.18,
		line: "See what will happen to your disk before anything does.",
		text: [
			"List the disks, look inside one, and see what a plan would change. None of that touches the disk.",
			"Dividing it takes a separate command and the word DESTROY typed out.",
			"It makes the two roots that bloodab needs.",
		],
		numbers: [
			["991 KiB", "its size. In Rust: 1,649."],
			["0.33 ms", "to start. In Rust: 0.46."],
		],
		commands: [
			["part list-disks", "Which disks there are."],
			["part inspect --disk /dev/sda", "What's on one now."],
			["part plan --disk /dev/sda --mode ab", "What would change. Nothing does."],
			["sudo part apply --disk /dev/sda --mode ab --dry-run", "The whole run, without writing."],
		],
		moment: { title: "Before anything is erased", em: 12.98, text: "You list the disks, pick one and ask for a plan. It's what you wanted. You run apply, type DESTROY, and the disk is ready for your system." },
		next: "dividing the disk.",
	},
	{
		name: "bloodstrap",
		group: "installing",
		does: "Puts the system on the disk and sets it up.",
		em: 5.79,
		line: "An empty disk becomes your computer, with your name on it.",
		text: [
			"It's three programs. One unpacks the system onto the disk, one lets you step inside it, and one sets the time zone, the language, the keyboard, the computer's name and your account.",
			"The setting up can show every command before it runs one, and answers in a form your agent reads. So your agent can do this part while you read along.",
		],
		numbers: [
			["479 KiB", "the size of strap, the main one of three programs. In Rust: 892."],
			["0.32 ms", "for strap to start. In Rust: 0.41."],
		],
		commands: [
			["sudo strap /mnt", "Unpack the system onto the disk at /mnt."],
			["sudo chroot /mnt", "Step into it."],
			["setup inspect --root /mnt", "What can be chosen."],
			["setup plan --root /mnt --hostname my-pc --timezone Europe/Brussels", "Show the commands without running them."],
			["sudo setup apply --root /mnt --hostname my-pc --timezone Europe/Brussels", "Run them."],
		],
		moment: { title: "Your agent sets it up", em: 10.22, text: "It asks what can be chosen, plans with your computer's name and time zone, and shows every command. You read along. When you agree, it runs them." },
		next: "the system goes on.",
	},
	{
		name: "bloodfstab",
		group: "installing",
		does: "Writes down which disk goes where.",
		em: 5.67,
		line: "The list of which disk goes where, written for you.",
		text: [
			"Point it at a folder and it prints the list for the disks under it. Nothing is written until you ask.",
			"Your existing entries are safe. It replaces one only when you tell it to.",
		],
		numbers: [
			["723 KiB", "its size. In Rust: 828."],
			["0.33 ms", "to start. In Rust: 0.42."],
			["1,306", "lines of Blood. In Rust: about 1,400."],
		],
		commands: [
			["fstab /mnt", "Print the list for what's at /mnt."],
			["fstab -U /mnt", "The same, naming disks by UUID."],
			["sudo fstab --write /mnt", "Add it to the list in /mnt/etc."],
			["fstab --json /mnt", "For your agent, with the warnings."],
		],
		moment: { title: "During an install", em: 8.76, text: "The new system's disks are mounted at /mnt. One command writes them into the new system's list, so it knows where each one goes when it starts." },
		next: "which disk goes where.",
	},
	{
		name: "bloodinit",
		group: "installing",
		does: "Builds the small system that starts the real one.",
		em: 4.89,
		line: "The small system that finds your real one and starts it, built for your computer.",
		text: [
			"It packs the kernel's drivers, a few tools and a script into one file. One kind starts the installer from a stick, the other starts your installed system.",
			"Building it needs no root.",
		],
		numbers: [
			["1,355 KiB", "its size. In Rust: 2,170."],
			["0.37 ms", "to start. In Rust: 0.48."],
		],
		commands: [
			["init build-tiny --modules-dir modules --busybox busybox-static --iso-label MY_LIVE", "The one that starts the installer."],
			["init build-install --rootfs /mnt --busybox busybox-static --modules-dir /mnt/usr/lib/modules/VERSION", "The one for the installed system."],
		],
		moment: { title: "At the password prompt", em: 11.76, text: "On an encrypted computer, you're first asked for your password. The small system bloodinit packed asks for it, opens the disk and hands over to the real one." },
		next: "what runs before the system.",
	},
	{
		name: "bloodsplit",
		group: "installing",
		does: "Shows the installer and its guide side by side.",
		em: 5.45,
		line: "Install with the guide right beside you.",
		text: [
			"It's a small terminal inside your terminal, with a shell on one side and the guide on the other. Ctrl-] switches, Ctrl-q quits, and Enter restarts a program that has ended.",
			"The installer starts it with the system's colours.",
		],
		numbers: [
			["415 KiB", "its size. In Rust: 782."],
			["0.31 ms", "to start. In Rust: 0.40."],
		],
		commands: [
			["install-split --help", "The options and the keys."],
			[
				"install-split --look surface=#0a0909 --look text=#f1eeea --look text_muted=#99938e --look rule=#3b3533 --look warn=#dc2440 --left bash --right top",
				"Two programs side by side. It wants all five colours.",
			],
		],
		moment: { title: "While you install", em: 8.86, text: "You type on one side and the guide stays on the other. Ctrl-] moves you across. When you've finished, Ctrl-q closes both." },
		next: "the installer and its guide.",
	},
	{
		name: "bloodiso",
		group: "making a release",
		does: "Makes the file you install from.",
		em: 4.51,
		line: "Your own install stick, from one command.",
		text: [
			"It makes a disc image for UEFI computers, with a boot menu and a checksum beside it. It can sign it for Secure Boot with your key.",
			"It runs the programs that do the heavy work, at the same time where it can.",
		],
		numbers: [
			["811 KiB", "its size. In Rust: 945."],
			["0.34 ms", "to start. In Rust: 0.44."],
		],
		commands: [
			["iso --kernel vmlinuz --initrd initramfs.img --rootfs rootfs.erofs --label MY_LIVE --output my.iso --build-uki Normal::live.efi", "An image with one entry in its menu."],
			["iso --help", "Everything else it takes."],
		],
		moment: { title: "The day of a release", em: 9.99, text: "One command takes the kernel and the packed system and writes the disc image, with its checksum beside it. Copy it to a stick, start a computer from it, and the boot menu is there." },
		next: "the file you install from.",
	},
	{
		name: "bloodkey",
		group: "making a release",
		does: "Signs releases.",
		em: 4.82,
		line: "Anyone can check that a release really came from us.",
		text: [
			"It asks for your passphrase at the keyboard only, and it needs no network.",
			"Change one byte of the file, and the check fails.",
		],
		numbers: [
			["767 KiB", "its size. In Rust: 1,035."],
			["221 ms", "to sign a 64 MB file. In Rust: 239."],
		],
		commands: [
			["levitate-release-key sign", "Sign a file."],
			["levitate-release-key verify", "Check a signature."],
		],
		moment: { title: "When a release goes out", em: 12.14, text: "You run sign with your key. It asks for the passphrase at the keyboard, never on a command line. It writes a signature beside the release, and others check it with verify." },
		next: "signing a release.",
	},
]

export const toolUrl = (name: string) => `/bloodloss/tools/${name}/`

/** The one after this one, in the list's order. bloodab hands over to bloodboot; the last one goes back to the list. */
export function nextTool(name: string): Tool | undefined {
	return TOOLS[TOOLS.findIndex((t) => t.name === name) + 1]
}
