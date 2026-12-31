# LevitateOS Website

The public site of LevitateOS, EmberOS, AcornOCI and AcornOS, built with Astro. It has a home page per system with its download, one page that compares the systems, one for Recipe, one with all releases, one set of docs composed from the `@levitate/docs-content` package, and the legal pages, among them the update channel (`/security/channel/`, which the installed systems link to when a channel looks stale or untrusted). It says the systems are independent operating systems whose userlands are built from packages of Fedora, Rocky Linux and Alpine, and it does not call any of them "based on" another distribution. There is no updater here: the site only describes the two roots of an A/B install, and recab is not a web service.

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
- Link previews: `public/og/*.png`, drawn by `bun run og` (`scripts/og-images.ts`; each card is a full-bleed photo from `public/photos/<system>/`, a left-to-right scrim, the system's lockup, a Bricolage headline and the URL; one card per system for its home page and its newest release, one for Recipe and one for the docs, chosen by `ogImage` in `BaseLayout.astro`).
  `BaseLayout.astro` also picks the
  favicons (`favicon-acorn.svg/.ico`, `favicon-acorn-<n>x<n>.png`, `apple-touch-icon-acorn.png`,
  made from `brand/acorn-micro-ink.svg`) per flavour; AcornOCI has its own (`favicon-acornoci*`, `apple-touch-icon-acornoci.png`, made from
  `brand/acornoci-micro-ink.svg`: the crate on the same paper background). `manifest.json` is a single static file
  and stays LevitateOS's.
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
newest release; the header, the footer, the comparison table, `llms.txt` and the structured data read that list.

The footer of the four home pages names the sponsors, from the list at cmsfor.app. The pages are static, so
`functions/_middleware.ts` writes the names in while it answers (`src/lib/sponsors.ts`), and a new list shows
within minutes, without a deploy. `astro dev` runs no functions: see them with `bun run build` and
`bunx wrangler pages dev dist`.

The bar at the top of every page has two rows: a tab per system, which always opens its home page, with a
quiet drop at the end that leads to BLOODLOSS; and under it the shared pages, the same links everywhere.

| Page | Address |
|------|---------|
| A system, with its download (`#download`) and how to check it (`#verify`) | `/`, `/ember/`, `/acornoci/`, `/acorn/` |
| Recipe | `/recipe/` |
| Comparison | `/systems/` |
| Docs | `/docs/<slug>/` |
| Releases and their notes | `/releases/`, `/releases/<os>/<version>/` |
| Legal | `/privacy/`, `/licenses/`, `/security/channel/` |

Each system has its own home page body (`LevitateHomePage.astro` and so on). LevitateOS, EmberOS and AcornOS
have the same calm order: the hero, the download (`Download.astro`: one panel with the only button below the
hero), three quiet ideas (`Quiet.astro`: a heading, a sentence or two and one link, with a lot of room), and a
photograph that leads to the comparison. Keep it that way: a new thing to say belongs in the docs, or takes
the place of an idea. AcornOCI's page is put together from `Section`, `AcornociDownload`, `Verify`, `Fit` and
`SystemLines`.

The docs are one set for all systems and name a system only where they differ. `src/docs/pages.ts` lists the
pages and takes their sections from `@levitate/docs-content` (whose own pages, one set per system, are the
install guide on the ISOs) through `src/docs/compose.ts`, which stops the build when a section or a
phrase it changes is gone.

`src/lib/moved.ts` says where every page of the older site went. `functions/_middleware.ts` redirects
those addresses, their Markdown forms included, and the docs' links go through it too. Installed systems
open some of them, so keep them working; `astro dev` runs no functions, so check them with `wrangler pages dev`.

Each flavour has its own 404 page (`/404.html`, `/acornoci/404.html`, `/acorn/404.html`, and
`/ember/404.html` unless the EmberOS flag is off; the build hooks move them into place, since
Cloudflare Pages serves the nearest `404.html` up the tree). The sitemap lists
only canonical pages.

### Feature flags

`src/lib/features.ts` holds the build-time flags. EmberOS is on by default, so a plain `bun run deploy` keeps it on the live
site. Set `PUBLIC_FEATURE_EMBER=false` for the dev server or the build to leave it out:

```bash
PUBLIC_FEATURE_EMBER=false bun run dev
PUBLIC_FEATURE_EMBER=false bun run build
```

With the flag off, `src/ember/` is never routed, the EmberOS links and docs page
are left out of navigation and `llms.txt`, EmberOS releases are not listed, and
`scripts/ember-feature.ts` removes the Ember-only files in `public/` from the
build output. There is no runtime switch on the deployed site.

### Before you install

The short list on the page of a BLOODLOSS release comes from the limits the release's notes list
(`src/releases/limits.json`): a limit with a `before` entry has a line there, in `order`, and the line
disappears when a later release's notes no longer list the limit. "Installing erases the disk you
choose." always stands; a limit with `extends: "erases"` adds its sentence to that line. `with` says
what to write when other limits are listed too, `link` names a phrase that links to the limit in the
release notes (each limit there has the id `limit-<id>`), and `{version}` is the release's version.

The Recipe page (`RecipePage.astro`) runs in this order: hero, the three steps, the ripgrep example with
three margin notes, the wall (linking to "What the wall does and doesn't do" in the docs page
`how-recipe-keeps-a-build-contained`), four short ideas in two columns (disk, updates, scopes, sources), the
install section (`#get`, with the script-reading steps and the manual packages as fold-outs; it is left out
while `STANDALONE_RELEASE` is null) and "Good to know" over a photograph.

## Structure

```
src/
├── pages/
│   ├── index.astro, systems.astro, recipe.astro, privacy.astro, docs/[slug].astro, releases/
│   ├── llms.txt.ts, llms-full.txt.ts   # the site as plain text for language models
│   ├── acornoci/        # AcornOCI's home page and 404
│   └── acorn/           # the same for AcornOS
├── ember/               # the same for EmberOS, injected unless PUBLIC_FEATURE_EMBER=false
├── components/
│   ├── pages/           # page bodies
│   ├── Section, Steps, Fit, SystemLines, Fold, PageHero, HeroActions, Download, Quiet, Verify, HomeLayout   # the pieces the pages are made of
│   ├── layout/          # Header (the systems and the shared pages), Footer, Sidebar
│   └── docs/            # Content block renderers
├── docs/                # the docs pages: which there are and what they are made from
├── layouts/
│   └── BaseLayout.astro
├── lib/
│   ├── features.ts      # the build-time feature flags (EmberOS is on unless PUBLIC_FEATURE_EMBER=false)
│   ├── flavor.ts        # the systems: order, names, prefixes and the distro each is built from
│   ├── moved.ts         # where the pages of the older site went
│   ├── docs.ts          # the docs pages with their links, and their text
│   ├── editions.ts      # every system, with its facts, one-line description and newest release
│   ├── hardware.ts      # what a system needs: memory and disk
│   ├── container.ts     # facts and commands of the AcornOCI image
│   ├── variants.ts      # per-flavour meta tags, headline and footer line, filtered by the flags
│   └── look.ts          # a flavour's looks as `--fn-*` colour properties
└── styles/
    └── global.css
```

`scripts/ember-feature.ts` injects the EmberOS routes, and moves its 404 into place unless the flag is off; with the flag off it removes the EmberOS-only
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

## Mobile Responsiveness

The site follows **mobile-first design principles**:

- Base styles target mobile devices
- Progressive enhancement via `sm:`, `md:`, `lg:` breakpoints
- On a phone the header has the same two rows, with each mark above its name
- Dropdown navigation for docs pages on mobile
- Horizontally scrollable code blocks
- The comparison table becomes one definition list per system under 760px

## License

MIT or Apache-2.0
