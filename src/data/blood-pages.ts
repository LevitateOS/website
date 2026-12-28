// What the eighteen tool pages show besides src/data/blood-tools.ts: a drawing of the tool at work, which programs
// and jobs its graphs take from src/data/blood-measures.ts, what it can do, and what it says.
// The samples are the programs' own answers (Blood repository, commit b7913dc) to example data.

/** A drawing of the tool at work, on top of its page. */
export type Scene =
	/** A file, with what a line is for beside it. `mark` lines stand out. */
	| { kind: "file"; name: string; lines: { code: string; note?: string }[] }
	/** All tools of an agent, by what they are for. `reads` names those that only look. */
	| { kind: "wall"; groups: { title: string; tools: [name: string, does: string][] }[]; reads: string[] }
	/** One line of blood per thing, through the same moments. beats: it runs. ticks: it is being changed. flat: it waits. off: it has ended. */
	| { kind: "lanes"; moments: { title: string; text: string }[]; lanes: { name: string; is: ("beats" | "ticks" | "flat" | "off")[]; says: string[] }[] }
	/** One thing after another. `good` is what is there at the end. */
	| { kind: "steps"; steps: { title: string; text: string }[]; good: string }
	/** Who tries to reach what, and whether they get there. */
	| { kind: "reach"; wall: string; lines: { who: string; what: string; passes: boolean; why: string }[] }
	/** A disk before and after, true to scale. */
	| { kind: "disk"; bars: { title: string; parts: { name: string; gib: number; is: "old" | "start" | "root" | "yours"; text: string }[] }[] }
	/** Two programs beside each other in one terminal. */
	| { kind: "split"; left: string[]; right: string[] }
	/** A file and its signature, and the same file with one byte changed. */
	| { kind: "bytes"; rows: { bytes: string; changed?: number; says: string; good: boolean }[] }
	/** Pictures of it. */
	| { kind: "shots"; shots: { src: string; small: string; title: string; text: string; alt: string }[] }

export interface ToolPage {
	scene: Scene
	/** One sentence under the drawing. */
	caption: string
	/** Its programs, by their names in blood-measures.ts, for the graphs of size and start. */
	programs: string[]
	/** What it can do. */
	details: [name: string, does: string][]
	/** What it answers to a command. */
	sample?: { command: string; lines: string[]; note: string }
}

export const PAGES: Record<string, ToolPage> = {
	recipe: {
		scene: {
			kind: "file",
			name: "ripgrep.rhai",
			lines: [
				{ code: 'network: ["github.com:443",' },
				{ code: '  "release-assets.githubusercontent.com:443"],', note: "The only places it may reach." },
				{ code: "network_max_bytes: 8388608,", note: "And no more than 8 MB from them." },
				{ code: "" },
				{ code: 'name: "ripgrep", version: "16.0.0",', note: "The one line your agent changes for a new version, with the next two." },
				{ code: 'url: "https://github.com/BurntSushi/ripgrep/releases/…",', note: "Straight from the people who make it." },
				{ code: 'sha256: "54268ab4643c00a290a29b0086066d64…",', note: "One wrong byte in the download, and it stops." },
				{ code: "" },
				{ code: '["rg", "bin/rg", 0o755],', note: "What ends up on your computer, and where." },
				{ code: '["doc/rg.1", "share/man/man1/rg.1"],' },
			],
		},
		caption: "Part of the real recipe for ripgrep, a search tool.",
		programs: ["recipe"],
		details: [
			["A new version, today", "The makers put out a new version. Your agent changes the recipe, you read the difference, and you have it."],
			["You see what it may do", "Before anything runs, you see which addresses it may reach, how much it may download, how long it may take and which files it adds."],
			["Checked to the byte", "Each download has a fingerprint in the recipe. If it doesn't match, nothing is installed."],
			["Kept apart", "What a recipe builds is built in a closed room, away from your files."],
			["Yours, or everyone's", "Install for yourself without a password, or for the whole computer in the root you're not using."],
			["Every step on its own", "Download now, build later, install when you like. Your agent can do any step alone and look at what came out."],
			["Clean afterwards", "Only the program stays. See what takes room, and what removes it."],
		],
		sample: {
			command: "recipe info ripgrep",
			lines: ["Name:        ripgrep", "Version:     16.0.0", "Description: Fast recursive text search with rg", "Steps:       download, install, cleanup", "Files:       5 entries", "Upstream:    github.com/BurntSushi/ripgrep", "Runs:        on the host (it starts no program)"],
			note: "Everything it's going to do, before it does it.",
		},
	},
	bloodmcp: {
		scene: {
			kind: "wall",
			groups: [
				{ title: "your software", tools: [["find_recipes", "Find a program."], ["read_recipe", "What a program does and may use."], ["installed", "What you have, and what has an update."], ["history", "What was installed, updated and removed."], ["install", "Install up to ten at once."], ["update", "Bring them up to date."], ["remove", "Take them off."], ["put_recipe", "Give the system a recipe it wrote."], ["change_sources", "Where recipes come from."], ["clean_up", "Delete downloads and leftovers."]] },
				{ title: "the system", tools: [["system", "What needs attention, first."], ["logs", "What the system wrote down."], ["service", "Start, stop or restart a service."], ["firewall", "Open or close a port."], ["undo_settings", "Put one setting back as it was shipped."], ["restart", "Restart the computer."]] },
				{ title: "a and b", tools: [["prepare_root", "Get the other root ready."], ["root_changes", "What each root has that the other hasn't."], ["start_root", "Choose which root starts next."], ["recover", "Finish a change that was cut off."]] },
				{ title: "your desktop", tools: [["kde_look", "How it looks now, and what else there is."], ["kde_look_set", "Theme, colours, icons, fonts, panel."], ["kde_color_scheme_save", "Make you a colour scheme."], ["kde_icon_theme_save", "Make you a set of icons."], ["kde_wallpaper_save", "Make you a wallpaper."], ["kde_display_get", "Which screens there are."], ["kde_display_set", "Size, scale and place of a screen."], ["kde_power_get", "Battery and power."], ["kde_power_set", "Quiet, balanced or fast."], ["kde_setting_get", "Read any other setting."], ["kde_setting_set", "Change it."]] },
				{ title: "your login screen", tools: [["login_page_guide", "How to design one."], ["login_page_get", "The one you have."], ["login_page_preview", "A picture of a new one."], ["login_page_publish", "Put it in place."], ["login_page_remove", "Back to the one it came with."]] },
				{ title: "you and your agent", tools: [["show", "Open a page for you in the chat."], ["tell_person", "Send a message to your phone."], ["run_status", "How far a job is."], ["stop_run", "Stop a job."], ["page_read", "What a page shows you."], ["page_change", "What you press on a page."]] },
			],
			reads: ["find_recipes", "read_recipe", "installed", "history", "system", "logs", "root_changes", "kde_look", "kde_display_get", "kde_power_get", "kde_setting_get", "login_page_guide", "login_page_get", "login_page_preview", "show", "run_status", "page_read"],
		},
		caption: "All 42. The grey ones only look. The white ones change something.",
		programs: ["mcp"],
		details: [
			["Your own agent", "Claude Code, Codex, OpenCode and other agents that speak MCP. It's connected by itself when you install one with Recipe."],
			["It asks with the facts", "The question names the programs, their versions, where they come from, how much is downloaded and what's new since last time."],
			["Three levels", "Look, prepare or change. You choose how much your agent may do without asking, and for how long. Eight hours, unless you say otherwise."],
			["A desktop that's yours", "Ask for a calmer desktop, a wallpaper of your own or bigger text. Your agent makes it and sets it."],
			["Pages in the chat", "In chat programs that can show them, you see your software, your two roots and a running job as pages with buttons."],
			["Long jobs go on", "Close the chat and the install goes on. Your agent picks it up where it is."],
			["No door to the outside", "There's no AI inside it, and it opens no network port."],
		],
	},
	bloodagent: {
		scene: {
			kind: "lanes",
			moments: [
				{ title: "agent run claude", text: "You type your password, once." },
				{ title: "it works", text: "As you, in your folder, with root when it needs it." },
				{ title: "it starts things", text: "A service, a timer, another program." },
				{ title: "agent stop", text: "No password. All of it ends." },
			],
			lanes: [
				{ name: "your agent", is: ["beats", "beats", "beats", "off"], says: ["starts", "works", "works", "ended"] },
				{ name: "what it started", is: ["flat", "flat", "beats", "off"], says: ["nothing yet", "nothing yet", "runs", "ended"] },
				{ name: "your own work", is: ["beats", "beats", "beats", "beats"], says: ["goes on", "goes on", "goes on", "goes on"] },
			],
		},
		caption: "One command ends your agent and everything it started. Your own programs keep running.",
		programs: ["agent", "agent-launcher", "agent-start", "agent-check"],
		details: [
			["Just type its name", "An agent you installed with Recipe starts this way by itself. Type claude, or click it in the menu."],
			["One password", "You're asked when it starts. After that, sudo inside it asks for nothing, and your own terminals keep asking."],
			["Every start is written down", "Which agent, when, and how it ended. The list shows who's running now."],
			["Stop means stop", "It ends the agent, what it started, and the services and timers it made with sudo. No agent starts again until you allow it."],
			["It can start by itself", "Make a rule: when a service fails, a disk is nearly full, a new release is out or the computer went back to its other root, your agent has a look."],
			["You set the limits", "A rule says whether it may only look or also repair, how long it may take and how often a day it may start."],
		],
		sample: {
			command: "agent rules --help",
			lines: ["EVENT  service_failed, disk_nearly_full, release_available or root_fell_back", "AGENT  claude, codex or opencode", "", "--may look      it reads and changes nothing", "--may fix       it has root through sudo, to repair things", "--longest MIN   minutes one run may take (default 20)", "--per-day N     starts in 24 hours (default 3)"],
			note: "Part of its help: what can start an agent, and how far it may go.",
		},
	},
	bloodab: {
		scene: {
			kind: "lanes",
			moments: [
				{ title: "a normal day", text: "You're in A. It's locked, so nothing can break it." },
				{ title: "a big change", text: "Your agent changes B. You keep working." },
				{ title: "you restart", text: "Now you're in B, and A is as you left it." },
				{ title: "if it's wrong", text: "Restart into A. You're back." },
			],
			lanes: [
				{ name: "root A", is: ["beats", "beats", "flat", "beats"], says: ["in use, locked", "in use, locked", "kept as it was", "in use again"] },
				{ name: "root B", is: ["flat", "ticks", "beats", "flat"], says: ["waits", "being changed", "in use, locked", "for your agent to repair"] },
			],
		},
		caption: "A line that beats is the root you're using.",
		programs: ["ab"],
		details: [
			["The one you use is locked", "Your agent can't break the system you're working in. Changes go into the other root."],
			["It goes back by itself", "If the new root doesn't finish starting, the next start is the old one. You don't have to do anything."],
			["You see what's different", "Programs, the release and files changed by hand, for each root since they were last the same."],
			["Copy when you're happy", "Make the other root like this one, at a moment you choose. Until then the old one is your way back."],
			["Settings can go back too", "Files and settings are shared by both roots. A copy of the settings is saved before a big change, and you can put it back."],
			["Works with encryption", "Both roots can be encrypted, with a password and a recovery key you can change."],
		],
		sample: {
			command: "ab status",
			lines: ["Booted root (locked, read-only): B", "Startup: made default", "Other root (unlocked, read-write): A, mounted at /run/recab/other", "Set as boot default: B", "Next boot, once: nothing picked", "Root A is behind root B", "Root A: checked at this boot, no problem found", "Settings in /etc: shared by both roots"],
			note: "Where you are, where you can go, and what starts next.",
		},
	},
	bloodupdate: {
		scene: {
			kind: "steps",
			steps: [
				{ title: "look", text: "Once a day. It fetches one small signed file." },
				{ title: "whose is it?", text: "Signed with a key your system trusts, or refused." },
				{ title: "download", text: "Cut off? It goes on from where it stopped." },
				{ title: "check again", text: "Every file against the signed list." },
				{ title: "install", text: "When you say so. In the other root, if you have two." },
			],
			good: "You're up to date.",
		},
		caption: "Any step that fails stops it there, and your system stays as it was.",
		programs: ["update"],
		details: [
			["It tells you, once", "One notice for each new release. It never installs a system release by itself."],
			["Single programs too", "A fix for one program comes as that one program, between releases. You don't wait for the next version of the system."],
			["Keys can be withdrawn", "If a key is ever stolen, it goes on a signed list, and what it signs is refused."],
			["A bad connection is fine", "It tries again and goes on from what has arrived."],
			["Cut off halfway? Finish it", "If the power goes during an install, it knows, and offers to finish."],
			["Your agent can follow it", "Every answer comes as words for you, or as data for your agent."],
		],
	},
	bloodboot: {
		scene: {
			kind: "steps",
			steps: [
				{ title: "power on", text: "The firmware looks for something to start." },
				{ title: "the loader", text: "boot keeps it new, and keeps the previous one beside it." },
				{ title: "init-boot", text: "Checks your disk, and asks for its password." },
				{ title: "A or B", text: "The root that started well last time." },
			],
			good: "Your login screen.",
		},
		caption: "Everything between the power button and your login screen.",
		programs: ["boot", "init-boot"],
		details: [
			["Never without a spare", "A new loader goes in only after your system has started well with the old one. The old one stays as the second choice."],
			["It fixes itself", "A damaged loader is replaced at the next start."],
			["Good with other systems", "Windows or another Linux on the same disk? Their loaders are left alone."],
			["Your disk is checked first", "Before your system starts, its disk is checked and small faults are repaired."],
			["Your password, your keyboard", "The disk password is asked in your own keyboard layout, on every screen and console at once."],
			["Secure Boot, in plain sight", "boot status says whether it's on, and whether your system's key is known to the firmware."],
		],
	},
	bloodfirewall: {
		scene: {
			kind: "reach",
			wall: "your computer",
			lines: [
				{ who: "the TV in the living room", what: "8096/tcp", passes: true, why: "Films for the TV" },
				{ who: "your laptop", what: "22/tcp", passes: true, why: "SSH from the laptop" },
				{ who: "a printer", what: "5353/udp", passes: true, why: "Finding printers" },
				{ who: "someone on the internet", what: "22/tcp", passes: false, why: "Only for private addresses" },
				{ who: "anyone", what: "9090/tcp", passes: false, why: "A program listens, but it's closed" },
			],
		},
		caption: "What isn't on the list stays out.",
		programs: ["firewall"],
		details: [
			["Closed until you open it", "What isn't on the list doesn't get in."],
			["Every opening has a reason", "Who may come in, and what for. A year from now you still know why it's there."],
			["Look before you open", "See what a change would do, with what to watch out for, before it's made."],
			["\"Why can't it connect?\"", "Ask about one device and one port. It says what's in the way, and the command that solves it."],
			["One small file", "All of it is in one file you can read. Change it by hand if you like."],
			["Made for your agent", "Your agent asks the same questions, gets the same answers, and has to give a reason too."],
		],
		sample: {
			command: "firewall check 22/tcp --from 8.8.8.8",
			lines: ["A program listens on 22/tcp, but it is open to private addresses only,", "and 8.8.8.8 is not among them.", "  Open it for 8.8.8.8 alone. `why` says what it is for.", "    sudo firewall change open 22/tcp --from 8.8.8.8"],
			note: "What's in the way, and what would solve it.",
		},
	},
	bloodlogin: {
		scene: {
			kind: "shots",
			shots: [
				{ src: "/photos/blood/login-keyboard.webp", small: "/photos/blood/login-keyboard-960.webp", title: "No keyboard?", text: "It has one on the screen.", alt: "The login screen with a keyboard drawn along the bottom." },
				{ src: "/photos/blood/login-guest.webp", small: "/photos/blood/login-guest-960.webp", title: "A guest", text: "Their files are erased when they log out.", alt: "The login screen with Guest chosen and a button to start the guest session." },
				{ src: "/photos/blood/login-return.webp", small: "/photos/blood/login-return-960.webp", title: "Still signed in", text: "Go back to where you were.", alt: "The login screen with a person who is signed in and a button to return to their session." },
				{ src: "/photos/blood/login-shutdown.webp", small: "/photos/blood/login-shutdown-960.webp", title: "Someone else is working", text: "It tells you before you turn it off.", alt: "The login screen asking whether to shut down for everyone, and naming who is signed in." },
			],
		},
		caption: "The same page, in four other moments.",
		programs: ["login-greeter", "login-page", "logind"],
		details: [
			["Any design you like", "Your agent writes the page in HTML and CSS. Your photo, your colours, your clock."],
			["A picture first", "You see the page as it will be, in every state, before anyone logs in with it."],
			["It can't lock you out", "The password field has to be there, readable and on the screen, or the page is refused. F1 always brings back the plain one."],
			["The old ones are kept", "Go back to one of your last ten designs, or to the one it came with."],
			["Three programs, one of them trusted", "The one that draws has no rights and no network. The one that checks your password never draws."],
			["Every screen", "The page is on your main screen, and the others show the picture."],
		],
	},
	bloodweb: {
		scene: {
			kind: "shots",
			shots: [
				{ src: "/photos/blood/web-browse.webp", small: "/photos/blood/web-browse-960.webp", title: "All software", text: "Every one from a recipe you can read.", alt: "The web console: a list of software with a search field and buttons to install or update." },
				{ src: "/photos/blood/web-installed.webp", small: "/photos/blood/web-installed-960.webp", title: "What you have", text: "Update everything with one button. A program that asks for something new waits for your answer.", alt: "The web console: the installed programs, with the versions they can be updated to." },
			],
		},
		caption: "Three of its pages, with example data.",
		programs: ["web"],
		details: [
			["Software", "Browse, read what a program may do, install it, and update everything at once."],
			["A and B", "What each root has that the other hasn't, with the buttons that fit: restart into it, copy, or keep."],
			["The machine", "Services, logs, disks, the network and the firewall, each on its own page."],
			["A terminal", "In the browser, as yourself."],
			["It goes on without you", "Every change is a job of its own. Close the browser, and look at it from another computer."],
			["Your own account", "You sign in as yourself, and never as root. For changes to the whole system it asks your password once more."],
			["Nothing from outside", "No fonts, scripts or pictures from other websites. It sleeps when nobody uses it."],
		],
	},
	bloodpower: {
		scene: {
			kind: "lanes",
			moments: [
				{ title: "poweroff", text: "You type it, or press the button." },
				{ title: "the services stop", text: "Each one is told, and gets to finish." },
				{ title: "the disks are written", text: "So nothing is lost." },
				{ title: "off", text: "Right after, with no fixed wait." },
			],
			lanes: [
				{ name: "your programs", is: ["beats", "off", "off", "off"], says: ["running", "stopped", "stopped", "stopped"] },
				{ name: "the disks", is: ["beats", "beats", "ticks", "off"], says: ["in use", "in use", "last writes", "safe"] },
				{ name: "the computer", is: ["beats", "beats", "beats", "off"], says: ["on", "on", "on", "off"] },
			],
		},
		caption: "In this order, and as fast as your services can stop.",
		programs: ["power"],
		details: [
			["The names you know", "poweroff, reboot, halt and shutdown. One small program answers to all four."],
			["No fixed wait", "Other systems with OpenRC wait two seconds at the end for nothing. This one doesn't."],
			["A little later", "Now, or in as many minutes as you say."],
			["Services first", "They're stopped properly, then the disks are written, then it's off."],
			["If something hangs", "With -f it stops at once, without waiting for the services."],
		],
	},
	bloodguest: {
		scene: {
			kind: "reach",
			wall: "your virtual machine",
			lines: [
				{ who: "are you there?", what: "guest-ping", passes: true, why: "Yes." },
				{ who: "where were we?", what: "guest-sync", passes: true, why: "Two ways to get back in step." },
				{ who: "what can you do?", what: "guest-info", passes: true, why: "These five things." },
				{ who: "please shut down", what: "guest-shutdown", passes: true, why: "It closes the way it would for you." },
				{ who: "run this command", what: "guest-exec", passes: false, why: "Refused" },
				{ who: "give me this file", what: "guest-file-open", passes: false, why: "Refused" },
			],
		},
		caption: "The host can ask how you are and tell you to shut down. It can't look inside.",
		programs: ["guest"],
		details: [
			["A clean shutdown", "Close the machine from the host, and your work inside is saved the way it should be."],
			["Your files stay yours", "The host can't run commands, read files or freeze your disks through it."],
			["It's just there", "It starts by itself in a virtual machine, and never on a real computer."],
			["The usual protocol", "libvirt, virt-manager and Cockpit already speak it."],
			["Try it without risk", "With --dry-run-shutdown it answers, and stays on."],
		],
		sample: {
			command: "virsh shutdown my-machine --mode agent",
			lines: ["Domain 'my-machine' is being shutdown"],
			note: "On the host. Inside, bloodguest runs poweroff.",
		},
	},
	bloodpart: {
		scene: {
			kind: "disk",
			bars: [
				{ title: "before", parts: [{ name: "an old system", gib: 238.5, is: "old", text: "238 GB, whatever was on it" }] },
				{
					title: "after",
					parts: [
						{ name: "start", gib: 1, is: "start", text: "1 GB, what starts the computer" },
						{ name: "root A", gib: 12, is: "root", text: "12 GB, the system" },
						{ name: "root B", gib: 12, is: "root", text: "12 GB, the system again" },
						{ name: "yours", gib: 213.5, is: "yours", text: "213 GB, your files, settings and programs" },
					],
				},
			],
		},
		caption: "A 256 GB disk, true to scale. Two roots take a tenth of it.",
		programs: ["part"],
		details: [
			["A plan first", "Every partition, its size and what happens to it, on your screen. Nothing is written."],
			["Then exactly that plan", "Save the plan and apply it. If the disk has changed since, it refuses."],
			["Keep Windows", "It can make a Windows or ext4 partition smaller and put your system beside it."],
			["Encrypt it", "One option, and both roots and your files are encrypted."],
			["Two roots or one", "Two is what you get. One ordinary root is there if you prefer it."],
			["Never by accident", "It writes only when you type DESTROY, and it won't touch a disk that's in use."],
		],
	},
	bloodstrap: {
		scene: {
			kind: "steps",
			steps: [
				{ title: "strap", text: "Unpacks the whole system onto the empty disk." },
				{ title: "setup inspect", text: "Lists what you can choose." },
				{ title: "setup plan", text: "Shows every command it would run." },
				{ title: "setup apply", text: "Runs them, and stops at the first that fails." },
				{ title: "chroot", text: "Steps inside, if you want to change something yourself." },
			],
			good: "A computer with your name on it.",
		},
		caption: "The disk is ready when it starts, and your computer is ready when it ends.",
		programs: ["strap", "setup", "chroot"],
		details: [
			["Your agent can do it", "Every answer comes as data too. Your agent asks what can be chosen, makes a plan and shows it to you."],
			["All of it in one go", "Name, time zone, language, keyboard, your account, how it starts and which services run."],
			["Checked first", "Is the disk mounted, empty and big enough? It looks before it writes anything."],
			["It won't write over your system", "The disk you're running from is refused."],
			["Step in, step out", "chroot gets everything ready for you inside, and cleans up when you leave."],
		],
	},
	bloodfstab: {
		scene: {
			kind: "file",
			name: "/mnt/etc/fstab",
			lines: [
				{ code: "PARTUUID=8c1f…02  /          ext4  ro,noatime  0 1", note: "The root you start from, locked." },
				{ code: "PARTUUID=8c1f…04  /var       ext4  rw,noatime  0 2", note: "Your files, settings and programs." },
				{ code: "PARTUUID=8c1f…01  /boot      vfat  umask=0077  0 2", note: "What starts the computer. Only root can read it." },
			],
		},
		caption: "Which disk goes where. Your system reads this every time it starts.",
		programs: ["fstab"],
		details: [
			["It looks, you check", "It reads what's mounted under a folder and prints the list. You decide whether it's written."],
			["The right disk, always", "Disks are named by their own number, so a new disk or another cable changes nothing."],
			["Four ways to name them", "By partition number, by filesystem number, or by either label."],
			["Your lines are safe", "An entry that's already there is only replaced when you ask for it."],
			["Warnings as data", "Your agent gets the entries, what's in the file already and anything odd, in one answer."],
		],
	},
	bloodinit: {
		scene: {
			kind: "steps",
			steps: [
				{ title: "drivers", text: "For your disk, and for the keyboard you type your password on." },
				{ title: "a few tools", text: "To check the disk and unlock it." },
				{ title: "your keyboards", text: "Every layout, ready for the password." },
				{ title: "one script", text: "Find the root, check it, unlock it, start it." },
				{ title: "one file", text: "Packed and compressed, with nothing in it you don't need." },
			],
			good: "The first thing that runs, and gone a moment later.",
		},
		caption: "What goes into the small system that starts the big one.",
		programs: ["init"],
		details: [
			["No root needed", "Build it as yourself, from the files of the system it's for."],
			["Two kinds", "One finds the stick you install from. The other starts your installed system."],
			["Knows A and B", "It starts the root that was chosen, and mounts your settings over it."],
			["Unlocks your disk", "Six tries, on every screen. A keyboard that turns out to be in the wrong layout gets a second chance."],
			["If something's wrong", "You get a shell to look around in, and not a black screen."],
			["Checked when it's built", "The script inside is checked before the file is written."],
		],
	},
	bloodsplit: {
		scene: {
			kind: "split",
			left: ["# part list-disks", "/dev/sda", "  size: 238.5 GiB", "  transport: nvme", "", "# part plan --disk /dev/sda --mode ab", "", "# _"],
			right: ["Install your system", "", "1  Choose a disk", "2  Look at the plan", "3  Divide the disk", "4  Unpack the system", "5  Your name and time zone", "6  Restart"],
		},
		caption: "You work in one half. The guide stays in the other.",
		programs: ["install-split"],
		details: [
			["No second screen", "The guide is next to what you type, so your phone can stay in your pocket."],
			["Three keys", "Ctrl-] goes across, Ctrl-q closes, and Enter starts a program again after it ended."],
			["Any two programs", "The installer uses it for a shell and the guide. You can give it any two."],
			["In your colours", "It takes five colours, so it looks like the rest of your system."],
			["Before there's a desktop", "It works on a bare screen, on a computer with nothing installed."],
		],
	},
	bloodiso: {
		scene: {
			kind: "steps",
			steps: [
				{ title: "the kernel", text: "And the small system that starts first." },
				{ title: "your system", text: "Packed into one file." },
				{ title: "a menu", text: "As many entries as you like." },
				{ title: "a signature", text: "With your own key, for Secure Boot." },
				{ title: "a checksum", text: "So people can check their download." },
			],
			good: "One file. Put it on a stick and start a computer.",
		},
		caption: "Everything on an install stick, put together by one command.",
		programs: ["iso"],
		details: [
			["Your own version", "Change the system, give it your name, and make a stick for your family or your company."],
			["Entries for every case", "A normal start, one with plain graphics, one for emergencies. Each is one option."],
			["Secure Boot", "Give it your key and certificate, and what starts is signed."],
			["Extra files", "Put your own files on the stick, or a second layer over the system."],
			["As fast as it can be", "The heavy parts run at the same time."],
		],
	},
	bloodkey: {
		scene: {
			kind: "bytes",
			rows: [
				{ bytes: "4c 65 76 69 74 61 74 65 4f 53 20 72 65 6c 65 61 73 65", says: "Signed by us, and nobody touched it.", good: true },
				{ bytes: "4c 65 76 69 74 61 74 65 4f 53 20 72 65 6c 65 61 73 66", changed: 17, says: "One byte is different. Refused.", good: false },
			],
		},
		caption: "The same file, with one byte changed.",
		programs: ["key"],
		details: [
			["One passphrase, many files", "Sign a whole release at once, and type your passphrase one time."],
			["Only at the keyboard", "It never takes a passphrase from a command line or a script, where others could read it."],
			["Nothing leaves it", "It has no network code. The key is in memory only while it signs, and is wiped after."],
			["A key on paper", "Print it, put it in a safe, and make the key again from the paper."],
			["Two kinds of key", "One for releases. One that stays in a drawer, and can withdraw the first."],
			["No surprises inside", "Keys are Ed25519, locked with the age format, so other programs can open them too."],
		],
	},
}
