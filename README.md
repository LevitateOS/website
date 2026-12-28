# LevitateOS Website

The public site of LevitateOS, EmberOS, AcornOCI and AcornOS, built with Astro. It has a home page and a download page per system, a page that compares the systems, a page for Recipe alone, a privacy page, a page on the update channel (`/security/channel/`, which the installed systems link to when a channel looks stale or untrusted) and the documentation, which it renders from the `@levitate/docs-content` package. It says the systems are independent operating systems whose userlands are built from packages of Fedora, Rocky Linux and Alpine, and it does not call any of them "based on" another distribution. There is no updater here: the site only describes the two roots of an A/B install, and recab is not a web service.

## Status

**Beta.** Builds and deploys. Mobile-first responsive design complete.

| Works | Not done |
|-------|----------|
| Static site builds | All documentation pages |
| System / Light / Dark appearance | Search |
| Syntax highlighting | |
| Mobile-first responsive design | |
| Mobile docs navigation dropdown | |

## Usage

```bash
bun install           # Install deps
bun run dev           # Dev server at localhost:43117
bun run build         # Production build to dist/
bun run preview       # Preview production build
```

## Deployment

Deployed to Cloudflare Pages as `levitateos-docs`.

**Production URL:** https://www.levitateos.org

```bash
bun run deploy    # Build and deploy to production
```

Prerequisites:
- Must be logged into Wrangler (`bunx wrangler login`)
- The Cloudflare account that owns the `levitateos-docs` project

## Design Targets

| Viewport | Size | Notes |
|----------|------|-------|
| Desktop (primary) | 960x1080 | Main target for design/testing |
| iPhone | 393x852 | iPhone 15/16 Pro |
| Android | 412x915 | Pixel 8 / Galaxy S24 |

## Stack

- Astro 5
- Tailwind CSS 4 (utilities resolve to the Field Notes role tokens)
- Shiki (syntax highlighting, with a theme built from the code tokens)
- Bun (package manager)

## Visual identity

Each system has its own photographs and colours (pine for LevitateOS, satin red for
EmberOS, brown and sand for AcornOCI and AcornOS, which share colours and photos but not the mark: AcornOS has the acorn, AcornOCI an acorn looking out of a crate),
Bricolage for headings and Inter for reading and controls. `DESIGN_RULES.md` holds
the rules for new work.

- `design/field-notes-v3/` holds the identity kit's handoff, its tokens as
  delivered, the font sources and the original frame artwork with its
  generation brief. It is reference material and is not served.
- Colours come from the distros: each declares its light and dark look in
  `distro/variants/<id>/distro.toml`, generated into `@levitate/docs-content/distros`
  (`DISTROS[].look`, `profile.appearance`). `src/lib/look.ts` turns the current
  flavour's looks into the `--fn-*` colour properties, emitted in a `<style>` by
  `BaseLayout.astro`. Every flavour opens in dark; a stored footer choice applies on all of them.
- `src/styles/field-notes/tokens.json` is the site's source for type, shape,
  spacing, layout, frame, motion and the site-only colours (the red action and the
  syntax colours). After editing it, run `python3 scripts/export-tokens.py` to
  regenerate `tokens.css`. Components use the `--fn-*` role tokens, never raw hex
  values. `data-product` on an element sets `--fn-brand` to that product's colour
  inside it; `<html>` carries the page's flavour.
- Every surface sets its own foreground. Light lettering appears only on the red
  action and the ending band and footer, which keep the flavour's band colour in
  both appearances.
- Link previews: `public/og/*.png`, drawn by `bun run og` (`scripts/og-images.ts`; each card is a full-bleed photo from `public/photos/<system>/`, a left-to-right scrim, the system's lockup, a Bricolage headline and the URL; one card per system for the home page, Recipe, downloads and docs, chosen by `ogImage` in `BaseLayout.astro`).
  `BaseLayout.astro` also picks the
  favicons (`favicon-acorn.svg/.ico`, `favicon-acorn-<n>x<n>.png`, `apple-touch-icon-acorn.png`,
  made from `brand/acorn-micro-ink.svg`) per flavour; AcornOCI has its own (`favicon-acornoci*`, `apple-touch-icon-acornoci.png`, made from
  `brand/acornoci-micro-ink.svg`: the crate on the same paper background). `manifest.json` is a single static file
  and stays LevitateOS's.
- The strip of photograph above every docs page uses small cuts of `photos/<system>/quiet.webp`
  (`docs-strip-*.webp`), made by `bun scripts/docs-strips.ts`. Run it again after replacing a `quiet.webp`.
- `public/brand/` holds the selected marks (standard and micro) and the outlined
  monochrome lockups: `-ink` on paper, `-paper` on dark surfaces. Use them as
  supplied.
- `public/fonts/field-notes/` holds the self-hosted WOFF2 files (Latin subsets)
  and their SIL OFL licenses. Fonts are never loaded from a third-party CDN.
- Pages with several sections use the numbered margin index
  (`src/components/PageIndex.astro`); the entry for the section in view is
  marked in the brand colour with an underline.
- `data-theme` on `<html>` is the flavour's default appearance (`dark` for
  all of them today). A choice of Light, Dark or System in the footer
  is kept in `localStorage` and applied before first paint on every flavour.

## Systems and URLs

A flavour is one operating system. They are named in this order everywhere: LevitateOS,
EmberOS, AcornOCI, AcornOS. Release status follows `src/data/releases.json`.
`src/lib/flavor.ts` has the one table of them. AcornOCI is built from
AcornOS's source, so it is not in the generated `DISTROS`; the table names the distro
whose palette, C library, packages and version it uses.

`src/lib/editions.ts` adds how each system runs, its facts, its one-line description and its
release status; the header, the footer, the four one-line descriptions at the bottom of the home and
download pages, the comparison table, `llms.txt` and the structured data read that list.

The footer of the four home pages names the sponsors, from the list at cmsfor.app. The pages are static, so
`functions/_middleware.ts` writes the names in while it answers (`src/lib/sponsors.ts`), and a new list shows
within minutes, without a deploy. `astro dev` runs no functions: see them with `bun run build` and
`bunx wrangler pages dev dist`.

The bar at the top of every page shows all systems at once, as plain links to the same
page in that system. The flavour is part of the URL, so everything is static.

| Page | LevitateOS | EmberOS | AcornOCI | AcornOS |
|------|------------|---------|----------|---------|
| Home | `/` | `/ember/` | `/acornoci/` | `/acorn/` |
| Recipe | `/recipe/` | `/ember/recipe/` | `/acornoci/recipe/` | `/acorn/recipe/` |
| Docs page | `/docs/<slug>/` | `/ember/docs/<slug>/` | `/acornoci/docs/<slug>/` | `/acorn/docs/<slug>/` |
| Downloads | `/download/` | `/ember/download/` | `/acornoci/download/` | `/acorn/download/` |
| Comparison | `/systems/` | `/ember/systems/` | `/acornoci/systems/` | `/acorn/systems/` |
| Privacy | `/privacy/` | `/ember/privacy/` | `/acornoci/privacy/` | `/acorn/privacy/` |
| Update channel | `/security/channel/` | `/ember/security/channel/` | | `/acorn/security/channel/` |

Each system has its own home page body (`LevitateHomePage.astro`, `EmberHomePage.astro`,
`AcornociHomePage.astro`, `AcornHomePage.astro`), put together from the shared pieces in
`src/components/` (`HomeLayout`, `PageHero`, `HeroActions`, `Section`, `Steps`, `Fit`, `SystemLines`).
The download pages are `DownloadPage.astro` (the systems that install from an ISO, EmberOS until
it has a release) and `AcornociDownloadPage.astro`. AcornOCI has only the docs pages that are true of a container:
`docsNavOf` in `src/lib/docs.ts` picks them, and `/acornoci/docs/` opens its own page.
A link in its pages to a docs page it lacks goes to AcornOS's copy.

Each docs tree renders `pagesOf(<system>)` for every slug: distro pages (nav items
with `distro: true`) come out in that distro's version, shared pages are
identical, and their copies under the other systems name the LevitateOS URL as canonical.
The same goes for `/systems/`.
`src/lib/flavor.ts` owns the prefixes (`href`), and `src/lib/twin.ts` has `pageIn` for the
same page in another system, with a fallback where it has no twin; each variant in
`src/lib/variants.ts` holds the home page's meta tags, headline and first paragraph, and the footer line. The old
`/docs/levitate/*`, `/docs/acorn/*` and `/docs/ember/*` URLs redirect through
`public/_redirects`; the EmberOS lines are added by `scripts/ember-feature.ts`
unless the flag is off.

Each flavour has its own 404 page (`/404.html`, `/acornoci/404.html`, `/acorn/404.html`, and
`/ember/404.html` unless the EmberOS flag is off; the build hooks move them into place, since
Cloudflare Pages serves the nearest `404.html` up the tree). The sitemap lists
only canonical pages.

### Feature flags

`src/lib/features.ts` holds the build-time flags. EmberOS is on by default (it has been
announced as coming soon since 2026-12-14), so a plain `bun run deploy` keeps it on the live
site. Set `PUBLIC_FEATURE_EMBER=false` for the dev server or the build to leave it out:

```bash
PUBLIC_FEATURE_EMBER=false bun run dev
PUBLIC_FEATURE_EMBER=false bun run build
```

What the site says about EmberOS's status follows `src/data/releases.json`: with no release
entry every page reads "Coming soon", and the labels go away when an entry is added.

With the flag off, `src/ember/` is never routed, the EmberOS links and docs page
are left out of navigation and `llms.txt`, EmberOS releases are not listed, and
`scripts/ember-feature.ts` removes the Ember-only files in `public/` from the
build output. There is no runtime switch on the deployed site.

### Before you install

The short list on the download page comes from the limits the release's notes list
(`src/releases/limits.json`): a limit with a `before` entry has a line there, in `order`, and the line
disappears when a later release's notes no longer list the limit. "Installing erases the disk you
choose." always stands; a limit with `extends: "erases"` adds its sentence to that line. `with` says
what to write when other limits are listed too, `link` names a phrase that links to the limit in the
release notes (each limit there has the id `limit-<id>`), and `{version}` is the release's version.

The Recipe page (`RecipePage.astro`) runs in this order: hero, the three steps, the ripgrep example with
three margin notes, the wall (linking to "What the wall does and doesn't do" in the docs page
`how-recipe-keeps-a-build-contained`), four short ideas in two columns (disk, updates, scopes, sources), the
install section (`#get`, with the script-reading steps and the manual packages as fold-outs; it is left out
while `STANDALONE_RELEASE` is null) and "Good to know" over a photograph. It is the same text on all four systems.

## Structure

```
src/
├── pages/
│   ├── index.astro, systems.astro, download.astro, recipe.astro, privacy.astro, docs/[slug].astro
│   ├── llms.txt.ts, llms-full.txt.ts   # the site as plain text for language models
│   ├── acornoci/        # the routes of AcornOCI; its docs are the pages that apply to a container
│   └── acorn/           # the same routes for AcornOS
├── ember/               # the EmberOS routes, injected unless PUBLIC_FEATURE_EMBER=false
├── components/
│   ├── pages/           # page bodies, taking a `distro` (a system id)
│   ├── Section, Steps, Fit, SystemLines, Fold, PageHero, HeroActions, HomeLayout   # the pieces the home and download pages are made of
│   ├── layout/          # Header (system tabs and pages), Footer, Sidebar
│   └── docs/            # Content block renderers
├── layouts/
│   └── BaseLayout.astro
├── lib/
│   ├── features.ts      # the build-time feature flags (EmberOS is on unless PUBLIC_FEATURE_EMBER=false)
│   ├── flavor.ts        # the systems: order, names, prefixes and the distro each is built from
│   ├── twin.ts          # the same page in another system
│   ├── docs.ts          # which docs pages each system has, and their URLs
│   ├── editions.ts      # every system, with its facts, one-line description and status
│   ├── hardware.ts      # what a system needs: memory and disk
│   ├── container.ts     # facts and commands of the AcornOCI image
│   ├── variants.ts      # per-flavour meta tags, headline and footer line, filtered by the flags
│   └── look.ts          # a flavour's looks as `--fn-*` colour properties
└── styles/
    └── global.css
```

`scripts/ember-feature.ts` injects the EmberOS routes, moves its 404 into place and
adds its redirects unless the flag is off; with the flag off it removes the EmberOS-only
files from the build output.

## Content Source

Documentation content comes from `@levitate/docs-content` workspace package. This README is about the website renderer, not the content.

### Dev vs Build Behavior

- Website uses live discovery from `docs/content/src/content/**` in both dev and build.
- No manual docs-content build step is required to update sidebar/routes for website.
- `docs/content` build is only needed when you want to regenerate `docs/content/src/generated/index.ts` for non-Vite consumers.

## Adding Pages

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---

<BaseLayout title="Page Title">
  <main>Content here</main>
</BaseLayout>
```

## Known Limitations

- No search functionality
- Documentation content still being written

## Mobile Responsiveness

The site follows **mobile-first design principles**:

- Base styles target mobile devices
- Progressive enhancement via `sm:`, `md:`, `lg:` breakpoints
- On a phone the header is two rows: every system in equal columns, then the page links
- Dropdown navigation for docs pages on mobile
- Horizontally scrollable code blocks
- The comparison table becomes one definition list per system under 760px

## License

MIT or Apache-2.0
