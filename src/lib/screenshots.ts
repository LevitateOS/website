import type { DocsSlug } from "@levitate/docs-content";
import type { DistroId } from "./flavor";
import { srcset } from "./pictures";

/** The note under screenshots that show sample data. */
export const SAMPLE_NOTE = "Screenshot with sample data.";

// Uncropped captures. LevitateOS has each at double size too (`-2200`, `-3840`), for sharp screens.
const images = {
	desktop: {
		width: 1920,
		height: 1080,
		title: "The desktop.",
		caption: "Default wallpaper, launcher icon, and panel layout.",
	},
	"desktop-recipe": {
		width: 1920,
		height: 1080,
		title: "Recipe on the desktop.",
		caption: "Browse and inspect software directly from the desktop.",
	},
	"desktop-apps": {
		width: 1920,
		height: 1080,
		title: "Built-in desktop utilities.",
		caption: "Recipe for software, Recab for A/B roots, and Recdirstat for disk usage.",
	},
	"recipe-browse": {
		width: 1100,
		height: 700,
		title: "Browse software in Recipe.",
		caption: "Search the catalog, filter by category, and open any entry to inspect its recipe.",
	},
	"recipe-detail": {
		width: 1100,
		height: 700,
		title: "Inspect before installing.",
		caption:
			"See what a package installs, what its recipe may use, and every build step before anything runs.",
	},
	"recipe-before-install": {
		width: 1100,
		height: 700,
		title: "Review scope and grants.",
		caption:
			"Confirm whether it is for you or for everyone, and check what the build may use before starting.",
	},
	"recipe-installed": {
		width: 1100,
		height: 700,
		title: "Installed software.",
		caption: "Track every installed program, its version, and available actions in one view.",
	},
	"recipe-updates": {
		width: 1100,
		height: 700,
		title: "On-demand updates.",
		caption: "Packages with newer recipes are flagged so you can update one program at a time.",
	},
	"recab-overview": {
		width: 1100,
		height: 700,
		title: "Both A/B roots at a glance.",
		caption: "Recab shows the booted root, which is locked, and the other root, which is unlocked for changes.",
	},
	"recab-ready": {
		width: 1100,
		height: 700,
		title: "Boot into the other root.",
		caption: "Recab shows the locked booted root beside the unlocked other root and lets you restart into the other one.",
	},
	"disk-browse": {
		width: 1100,
		height: 700,
		title: "Map where disk space goes.",
		caption: "Directory sizes and treemap view highlight what takes the most room on disk.",
	},
	"disk-compare": {
		width: 1100,
		height: 700,
		title: "Compare both A/B roots.",
		caption: "Recdirstat compares files and disk usage across both A/B roots so differences stay visible.",
	},
	"console-overview": {
		width: 1440,
		height: 900,
		title: "The web console.",
		caption: "recweb in a browser: the server's state on one page, with its other pages in the menu on the left.",
	},
	"console-services": {
		width: 1440,
		height: 900,
		title: "Services in the web console.",
		caption: "recweb in a browser: the server's services, with the console's other pages in the menu on the left.",
	},
	"console-recipe": {
		width: 1440,
		height: 900,
		title: "Recipe in the web console.",
		caption: "The same catalog as the recipe command: search it, read a recipe, and install it for yourself or for everyone.",
	},
	"console-roots": {
		width: 1440,
		height: 900,
		title: "Both A/B roots in the web console.",
		caption: "recab's view of the server: the locked booted root beside the unlocked other root.",
	},
} as const;

/** What the two desktop captures show on each system that has a desktop. */
const desktops: Partial<Record<DistroId, string>> = {
	levitate: "LevitateOS on Plasma, with its own wallpaper and the leaf start button at the bottom left.",
	acorn: "AcornOS on LXQt, with its own wallpaper and the acorn start button at the bottom left.",
};

export type ScreenshotId = keyof typeof images;

export function screenshot(id: ScreenshotId, distro: DistroId) {
	const image = images[id];
	const caption = (id === "desktop" || id === "desktop-recipe" ? desktops[distro] : undefined) ?? image.caption;
	const src = `/screenshots/${distro}/${id}.webp`;
	const large = srcset(src, image.width, [image.width * 2]);
	return {
		...image,
		caption,
		src,
		srcset: large,
		/** The largest file there is, for "View full size". */
		full: large ? src.replace(/\.webp$/, `-${image.width * 2}.webp`) : src,
		alt: `Screenshot: ${image.title}`,
	};
}

// Website illustrations stay with the website; terminal docs keep their text-only model.
export const docsScreenshots = {
	"post-installation": {
		desktop: ["desktop-apps"],
		"software-with-recipe": ["recipe-browse", "recipe-before-install"],
		"the-two-roots": ["recab-ready"],
		"disk-usage": ["disk-browse", "disk-compare"],
	},
	"cli-reference": { "user-package-lifecycle": ["recipe-installed", "recipe-updates"] },
	"recipe-format": { "two-uses-one-format": ["recipe-detail"] },
	"atomic-updates": {
		"two-roots": ["recab-overview"],
		"how-a-change-lands": ["recab-ready"],
	},
	recab: {
		"the-two-roots": ["recab-overview"],
		"using-it": ["recab-ready"],
	},
} as const satisfies Partial<Record<DocsSlug, Record<string, readonly ScreenshotId[]>>>;
