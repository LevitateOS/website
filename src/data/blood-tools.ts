// The fifteen Blood tools, one page each (src/pages/blood/tools/[name].astro).
// Facts: the Blood repository (README.md and docs/perf-comparison.md: sizes and times of section 7, of one computer
// and one Blood version) and each program's own help text. Lines are counted in the sources of both (commit 57a0030):
// every .blood and .c file of the Blood package, and the Rust files it rewrites.

export const STATES = {
	ok: "works like the Rust one",
	part: "one part is missing",
	try: "not tried for real yet",
	no: "don't use it yet",
} as const

export type State = keyof typeof STATES

export const GROUPS = ["your agent", "the running system", "installing", "making a release"] as const

export interface Tool {
	name: string
	group: (typeof GROUPS)[number]
	state: State
	/** Its line in the list of all of them. */
	does: string
	/** The width of its name as a title, in ems. */
	em: number
	/** A picture of public/photos/blood above its name. */
	icon?: string
	/** What it does for the person, under its name. */
	line: string
	/** A box in place of the usual first words, for a tool that must not be used. */
	warning?: string
	text: string[]
	numbers: [value: string, label: string][]
	commands: [command: string, does: string][]
	waits?: boolean
	still: string
	/** What the "next" link to this page says under its name. */
	next: string
}

export const TOOLS: Tool[] = [
	{
		name: "bloodmcp",
		group: "your agent",
		state: "part",
		does: "Connects your agent to the system, and asks you first.",
		em: 4.92,
		icon: "icon-mcp.png",
		line: "Your agent needs a way into the system that isn't a bare shell. bloodmcp is that way in, and it asks you first.",
		text: [
			"It speaks MCP, so the agent you already use can connect, such as Claude Code, Codex or OpenCode. It has 26 tools, for finding and installing software, running commands and following long jobs.",
			"Before a change you're asked, and you see what it would do. You can also give your agent more room for a while, and take it back.",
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
		still: "One part is missing: an agent can't leave a line open and be told when something happens. It has to ask for the list. Its cryptography is Blood's own, which nobody has checked from the outside, and it has never worked on a live system's services.",
		next: "how your agent gets in.",
	},
	{
		name: "bloodagent",
		group: "your agent",
		state: "try",
		does: "Starts your agent as root, records it, and stops it.",
		em: 5.94,
		icon: "icon-agent.png",
		line: "An agent that stops at every turn for your password is a nuisance. An agent with root that you can't find again is worse. bloodagent deals with both.",
		text: [
			"You type your password once, when your agent starts. It runs as you, in your folder, and sudo inside it asks for nothing more.",
			"Every start is recorded. One command shows what runs, and one ends all of it, with the services and timers that were started through sudo.",
			"It doesn't limit what root can do. It shows you what's running and lets you end it.",
		],
		numbers: [
			["979 KiB", "the size of agent, the main one of four programs. In Rust: 761."],
			["0.35 ms", "for agent to start. In Rust: 0.39."],
			["8,979", "lines of Blood in all four, and 1,188 of C. In Rust: 7,099."],
		],
		commands: [
			["agent run claude", "Start your agent."],
			["agent list", "See which agents are running."],
			["agent stop", "End them all."],
			["sudo agent resume", "Allow them again."],
			["agent rules", "What starts an agent by itself when something happens."],
		],
		still: "Its messages and answers match the Rust tool's. But it has never started an agent for real, or put up the walls that keep one to looking. Those are the tests that count.",
		next: "who starts your agent, and stops it.",
	},
	{
		name: "bloodab",
		group: "the running system",
		state: "try",
		does: "Keeps two roots, A and B, so you can go back when your agent breaks something.",
		em: 4.17,
		icon: "icon-ab.png",
		line: "You let an agent run your computer. One day it gets something wrong. bloodab is how you get back.",
		text: [
			"The system is on two roots, A and B. The one you're using is locked. Your agent changes the other one, and you restart into it.",
			"If it doesn't start, the computer goes back to the one that did. The way back lasts until you copy over it.",
			"Your files and settings are shared by both roots, so keep backups.",
		],
		numbers: [
			["2,451 KiB", "its size. In Rust: 4,343."],
			["27 ms", "to say which root is running. In Rust: 28."],
			["20,206", "lines of Blood, and 3,600 of C. In Rust: 18,136."],
		],
		commands: [
			["ab status", "Which root is running, and which starts next."],
			["ab changes", "What one root has that the other hasn't."],
			["ab copy", "Make the other root like the one you're using."],
			["ab compare", "The differences, file by file."],
			["ab update", "Copy, then install a new version in the other root."],
		],
		still: "Its answers match the Rust tool's. But it has never copied or updated a real computer. That's the next test, and the one that counts.",
		next: "the way back.",
	},
	{
		name: "bloodupdate",
		group: "the running system",
		state: "no",
		does: "Finds, checks and installs new versions.",
		em: 6.42,
		line: "Finds out whether there's a new version, checks that it's really ours, and installs it.",
		warning: "It checks signatures with Blood's own cryptography, which nobody has checked from the outside. Don't let it update a computer.",
		text: ["It's the one that shrank the most, and that isn't enough to trust it with your system."],
		numbers: [
			["1,511 KiB", "its size. In Rust: 4,515."],
			["0.38 ms", "to start. In Rust: 0.54."],
			["9,593", "lines of Blood, and 1,622 of C. In Rust: 6,232."],
		],
		commands: [
			["update check", "Is there a newer version?"],
			["sudo update fetch", "Download it and check it."],
			["sudo update apply", "Install it, on a system that has one root."],
		],
		waits: true,
		still: "An outside check of Blood's cryptography. After that, real use: it has never picked up a real download that was cut off, or installed a real release.",
		next: "new versions.",
	},
	{
		name: "bloodboot",
		group: "the running system",
		state: "try",
		does: "Looks after how the computer starts.",
		em: 5.39,
		line: "The part you only think about when the screen stays black. bloodboot keeps the boot loader in order.",
		text: [
			"It shows what's on the boot partition, what the system brought along and what the firmware will try. Looking changes nothing.",
			"Refreshing puts a newer loader in place and writes the firmware's entries.",
			"A second program, init-boot, is the first thing that runs when an installed system starts. It asks for the disk password and hands over.",
		],
		numbers: [
			["595 KiB", "the size of boot, the main one of two programs. In Rust: 986."],
			["0.32 ms", "for boot to start. In Rust: 0.40."],
			["5,091", "lines of Blood in both, and 1,026 of C. In Rust: 4,532."],
		],
		commands: [
			["boot status", "What starts this computer."],
			["boot status --json", "The same, for your agent."],
			["sudo boot refresh", "Update the loader on the boot partition."],
		],
		still: "It has never refreshed a real computer's loader, and init-boot has never started one.",
		next: "how the computer starts.",
	},
	{
		name: "bloodfirewall",
		group: "the running system",
		state: "try",
		does: "Decides what may reach this computer.",
		em: 7.42,
		line: "Something on your computer is listening, and you'd like to know who can reach it. bloodfirewall says who, and why.",
		text: [
			"Every opening says who may come in and what it's for. Your agent can add one, and has to give the reason.",
			"It can show what a change would do before anything changes. It can also say whether a device can connect, and if not, what's in the way.",
		],
		numbers: [
			["1,363 KiB", "its size. In Rust: 2,049."],
			["0.34 ms", "to start. In Rust: 0.46."],
			["8,165", "lines of Blood, and 1,081 of C. In Rust: 7,543."],
		],
		commands: [
			["firewall state", "What can reach this computer now, and why."],
			["firewall check 8096/tcp --from 192.168.1.20", "Can that device connect? If not, what stops it?"],
			['firewall change open 8096/tcp --from private --why "media server" --preview', "What opening the port would do. Nothing changes."],
			["sudo firewall change close 8096/tcp", "Stop letting it in."],
		],
		still: "It has never put its rules into a running system. Its answers and previews match the Rust tool's, but the holding is untested.",
		next: "what may reach you.",
	},
	{
		name: "bloodpower",
		group: "the running system",
		state: "ok",
		does: "Shuts down and restarts.",
		em: 6.14,
		line: "Turns the computer off, or restarts it, without making you wait.",
		text: [
			"It answers to the usual names: poweroff, reboot, halt and shutdown. It stops the services properly, writes the disks, and then turns the machine off.",
			"It was written for AcornOS, to skip two seconds of waiting that did nothing.",
			"It came out bigger than in Rust. In a program this small, what Blood brings along weighs more than the program.",
		],
		numbers: [
			["551 KiB", "its size. In Rust: 347."],
			["0.43 ms", "to start. In Rust: 0.46."],
			["390", "lines of Blood. In Rust: 241."],
		],
		commands: [
			["poweroff", "Stop the services and turn off."],
			["reboot", "The same, and start again."],
			["shutdown -r +5", "Restart in five minutes."],
			["poweroff --help", "What else it takes."],
		],
		still: "Its messages and exit codes match the Rust tool's byte for byte. But its one home is AcornOS, and Blood can't build for AcornOS's C library yet.",
		next: "off and on again.",
	},
	{
		name: "bloodguest",
		group: "the running system",
		state: "ok",
		does: "Talks to the host when the system runs in a virtual machine.",
		em: 5.89,
		line: "When your system runs in a virtual machine, the host needs a way to ask it to shut down nicely. bloodguest is that way, and not much more.",
		text: [
			"It knows five requests: a ping, two ways to get back in step, what it can do, and shutting down. Everything else is refused, including running a command on your system.",
			"On a computer that isn't a virtual machine, it says so and leaves.",
		],
		numbers: [
			["747 KiB", "its size. In Rust: 430."],
			["0.31 ms", "to start. In Rust: 0.35."],
			["489", "lines of Blood. In Rust: 268."],
		],
		commands: [
			["guest", "Answer the host on the usual port."],
			["guest --dry-run-shutdown", "The same, but don't really shut down. For trying."],
			["guest --port /tmp/guest.sock", "Listen somewhere else."],
		],
		still: "The check played it a whole conversation and got the same answers as from the Rust one. Next is a long life inside real virtual machines.",
		next: "the line to the host.",
	},
	{
		name: "bloodpart",
		group: "installing",
		state: "try",
		does: "Divides the disk.",
		em: 5.18,
		line: "Before a system goes on a disk, the disk has to be divided. This is the step where a mistake costs you everything on it.",
		text: [
			"So it shows first. You can list the disks, look inside one, and see what a plan would change. None of that touches the disk.",
			"Dividing it for real takes a separate command, and the word DESTROY typed out.",
			"It knows the layout with two roots that bloodab needs.",
		],
		numbers: [
			["991 KiB", "its size. In Rust: 1,649."],
			["0.33 ms", "to start. In Rust: 0.46."],
			["8,054", "lines of Blood, and 782 of C. In Rust: 6,554."],
		],
		commands: [
			["part list-disks", "Which disks there are."],
			["part inspect --disk /dev/sda", "What's on one now."],
			["part plan --disk /dev/sda --mode ab", "What would change. Nothing does."],
			["sudo part apply --disk /dev/sda --mode ab --dry-run", "The whole run, without writing."],
		],
		still: "It has never divided a real disk. Don't let it near one you need.",
		next: "dividing the disk.",
	},
	{
		name: "bloodstrap",
		group: "installing",
		state: "try",
		does: "Puts the system on the disk and sets it up.",
		em: 5.79,
		line: "The disk is ready and empty. bloodstrap puts a system on it and sets it up for you.",
		text: [
			"It's three programs. One unpacks the system onto the disk, one lets you step inside it, and one sets the time zone, the language, the keyboard, the computer's name and your account.",
			"The setting up can print every command before it runs one, and answers in a form your agent reads. So the agent can do this part, and you can read along.",
		],
		numbers: [
			["479 KiB", "the size of strap, the main one of three programs. In Rust: 892."],
			["0.32 ms", "for strap to start. In Rust: 0.41."],
			["7,628", "lines of Blood in all three, and 1,866 of C. In Rust: 6,591."],
		],
		commands: [
			["sudo strap /mnt", "Unpack the system onto the disk at /mnt."],
			["sudo chroot /mnt", "Step into it."],
			["setup inspect --root /mnt", "What can be chosen."],
			["setup plan --root /mnt --hostname my-pc --timezone Europe/Brussels", "Show the commands without running them."],
			["sudo setup apply --root /mnt --hostname my-pc --timezone Europe/Brussels", "Run them."],
		],
		still: "Its help and error messages match the Rust ones. It has never set up a real computer.",
		next: "the system goes on.",
	},
	{
		name: "bloodfstab",
		group: "installing",
		state: "ok",
		does: "Writes down which disk goes where.",
		em: 5.67,
		line: "Every Linux system keeps a list of which disk goes where. bloodfstab writes it from what's in use now, so you don't have to.",
		text: [
			"Point it at a folder and it prints the list for the disks under it. Nothing is written until you ask.",
			"If the list already has an entry for the same place, it refuses to write, unless you tell it to replace it.",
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
		still: "It prints what the Rust one prints. The comparison only read, so writing the list is the part to try on a real installation.",
		next: "which disk goes where.",
	},
	{
		name: "bloodinit",
		group: "installing",
		state: "ok",
		does: "Builds the small system that starts the real one.",
		em: 4.89,
		line: "Before your system can start, something small has to find it. bloodinit builds that something.",
		text: [
			"It packs the kernel's drivers, a few tools and a script into one file. One kind starts the installer from a stick, the other starts the installed system.",
			"It needs no root to do it.",
		],
		numbers: [
			["1,355 KiB", "its size. In Rust: 2,170."],
			["0.37 ms", "to start. In Rust: 0.48."],
			["5,220", "lines of Blood, the scripts it packs among them, and 1,167 of C. In Rust: 3,211."],
		],
		commands: [
			["init build-tiny --modules-dir modules --busybox busybox-static --iso-label MY_LIVE", "The one that starts the installer."],
			["init build-install --rootfs /mnt --busybox busybox-static --modules-dir /mnt/usr/lib/modules/VERSION", "The one for the installed system."],
		],
		still: "From the same input it packed the same 418 entries as the Rust one. Building takes longer: 18 ms against 14. That's worth fixing.",
		next: "what runs before the system.",
	},
	{
		name: "bloodsplit",
		group: "installing",
		state: "try",
		does: "Shows the installer and its guide side by side.",
		em: 5.45,
		line: "Installing from a terminal is easier with the instructions next to it. bloodsplit puts a shell on one side and the guide on the other.",
		text: [
			"It's a small terminal inside your terminal: two panes, Ctrl-] to switch, Ctrl-q to quit. Enter restarts a program that has ended.",
			"It was written for the installer, which starts it with the system's colours.",
			"It takes more than twice the lines of the Rust one, because it carries its own terminal emulator. The Rust one borrows that.",
		],
		numbers: [
			["415 KiB", "its size. In Rust: 782."],
			["0.31 ms", "to start. In Rust: 0.40."],
			["3,516", "lines of Blood, and 465 of C. In Rust: 1,516."],
		],
		commands: [
			["install-split --help", "The options and the keys."],
			[
				"install-split --look surface=#0a0909 --look text=#f1eeea --look text_muted=#99938e --look rule=#3b3533 --look warn=#dc2440 --left bash --right top",
				"Two programs side by side. It wants all five colours.",
			],
		],
		still: "Its check started both panes with nobody at the keyboard. Nobody has worked in it by hand yet.",
		next: "the installer and its guide.",
	},
	{
		name: "bloodiso",
		group: "making a release",
		state: "ok",
		does: "Makes the file you install from.",
		em: 4.51,
		line: "Turns a kernel and a packed system into one file you can put on a USB stick and start.",
		text: [
			"It makes a disc image for UEFI computers, with a boot menu and a checksum beside it. It can sign it for Secure Boot with your key.",
			"Other programs do most of the work. It tells them what to do, at the same time where it can.",
			"The first version took twice as long as the Rust one, because of how it started them. That's fixed.",
		],
		numbers: [
			["811 KiB", "its size. In Rust: 945."],
			["0.34 ms", "to start. In Rust: 0.44."],
			["1,272", "lines of Blood. In Rust: 1,186."],
		],
		commands: [
			["iso --kernel vmlinuz --initrd initramfs.img --rootfs rootfs.erofs --label MY_LIVE --output my.iso --build-uki Normal::live.efi", "An image with one entry in its menu."],
			["iso --help", "Everything else it takes."],
		],
		still: "Both make an image with the same files and the same menu. The comparison didn't start a computer from either, and that's next.",
		next: "the file you install from.",
	},
	{
		name: "bloodkey",
		group: "making a release",
		state: "no",
		does: "Signs releases.",
		em: 4.82,
		line: "Signs a release, so that others can check it came from us.",
		warning: "Nobody has checked Blood's cryptography from the outside. A key made or used here can't be trusted yet.",
		text: ["It's here to measure, and it measures well. That isn't enough to trust it with a real key."],
		numbers: [
			["767 KiB", "its size. In Rust: 1,035."],
			["221 ms", "to sign a 64 MB file. In Rust: 239."],
			["1,506", "lines of Blood. In Rust: 752."],
		],
		commands: [
			["levitate-release-key sign", "Sign a file."],
			["levitate-release-key verify", "Check a signature."],
		],
		waits: true,
		still: "An outside check of Blood's cryptography. Until then, releases are signed with the Rust one.",
		next: "signing a release.",
	},
]

export const toolUrl = (name: string) => `/blood/tools/${name}/`

/** The one after this one, in the list's order. bloodab hands over to bloodboot; the last one goes back to the list. */
export function nextTool(name: string): Tool | undefined {
	return TOOLS[TOOLS.findIndex((t) => t.name === name) + 1]
}
