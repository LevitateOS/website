# LevitateOS Website

The public site of LevitateOS and AcornOS, built with Astro. It has a home page, a download page, a page for Recipe alone, a privacy page, a page on the update channel (`/security/channel/`, which the installed systems link to when a channel looks stale or untrusted) and the documentation, which it renders from the `@levitate/docs-content` package. It says the two systems are independent operating systems whose userlands are built from Fedora and Alpine packages, and it does not call either one "based on" another distribution. There is no updater here: the site only describes the two roots of an A/B install, and recab is not a web service.

## Status

**Beta.** Builds and deploys. Mobile-first responsive design complete.

| Works | Not done |
|-------|----------|
| Static site builds | All documentation pages |
| System / Light / Dark appearance | Search |
| Syntax highlighting | |
| Mobile-first responsive design | |
| Mobile hamburger navigation | |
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

The site uses Field Notes v3 for LevitateOS and AcornOS: warm paper and a dark
night, each flavour in its own colours (pine for LevitateOS, brown and sand for
AcornOS), Newsreader for statements and headings,
Instrument Sans for reading and controls, and a native monospace for code. The
homepage opens inside a dark botanical frame; red is kept for the one primary
action per page and the occasional note. Square corners throughout. The EmberOS
flavour (satin red) is built but off by default: see “Feature flags” below.

- `design/field-notes-v3/` holds the identity kit's handoff, its tokens as
  delivered, the font sources and the original frame artwork with its
  generation brief. It is reference material and is not served.
- Colours come from the distros: each declares its light and dark look in
  `distro/variants/<id>/distro.toml`, generated into `@levitate/docs-content/distros`
  (`DISTROS[].look`, `profile.appearance`). `src/lib/look.ts` turns the current
  flavour's looks into the `--fn-*` colour properties, emitted in a `<style>` by
  `BaseLayout.astro`. Both flavours open in dark, LevitateOS in green and AcornOS in brown; a stored footer
  choice applies on both.
- `src/styles/field-notes/tokens.json` is the site's source for type, shape,
  spacing, layout, frame, motion and the site-only colours (the red action and the
  syntax colours). After editing it, run `python3 scripts/export-tokens.py` to
  regenerate `tokens.css`. Components use the `--fn-*` role tokens, never raw hex
  values. `data-product` on an element sets `--fn-brand` to that product's colour
  inside it; `<html>` carries the page's flavour.
- Every surface sets its own foreground. Light lettering appears only on the red
  action and the ending band and footer, which keep the flavour's band colour in
  both appearances.
- Link previews: `public/og/*.png`, drawn by `bun run og` (`scripts/og-images.ts`; each card is a full-bleed photo from `public/photos/<distro>/`, a left-to-right scrim, the distro mark, a Bricolage headline and the URL; one card per distro for the home page, Recipe, downloads and docs, chosen by `ogImage` in `BaseLayout.astro`).
  `BaseLayout.astro` also picks the
  favicons (`favicon-acorn.svg/.ico`, `favicon-acorn-<n>x<n>.png`, `apple-touch-icon-acorn.png`,
  made from `brand/acorn-micro-ink.svg`) per flavour. `manifest.json` is a single static file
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
  both today). A choice of Light, Dark or System in the footer
  is kept in `localStorage` and applied before first paint on both flavours.

## Flavours and URLs

The site has two live flavours, LevitateOS and AcornOS, chosen by the logos in the top
bar. A third, EmberOS, is fully written but disabled behind its feature flag; when
enabled it adds `/ember/` and the same routes under it. Beside the flavour links,
after a thin rule, is a smaller third entry, Recipe: it is not a
flavour but a link to the Recipe page of the current flavour (a one-colour mark,
`public/brand/recipe-ink.svg`, drawn as a CSS mask so it takes the text colour, and the
name as live text; on narrow screens it shrinks to its mark). The flavour is part of the URL, so everything is static and the switch is a
plain link to the same page in the other flavour.

| Page | LevitateOS | AcornOS | EmberOS (flagged) |
|------|------------|---------|-------------------|
| Home | `/` | `/acorn/` | `/ember/` |
| Recipe | `/recipe/` | `/acorn/recipe/` | `/ember/recipe/` |
| Docs page | `/docs/<slug>/` | `/acorn/docs/<slug>/` | `/ember/docs/<slug>/` |
| Downloads | `/download/` | `/acorn/download/` | `/ember/download/` |
| Privacy | `/privacy/` | `/acorn/privacy/` | `/ember/privacy/` |

Each docs tree renders `docsFor(<distro>)` for every slug: distro pages (nav items
with `distro: true`) come out in that distro's version, shared pages are
identical, and their AcornOS copies name the LevitateOS URL as canonical.
`src/lib/flavor.ts` owns the prefixes (`href`, `siblingHref`); the per-flavour
homepage copy is on each variant in `src/lib/variants.ts`. The old
`/docs/levitate/*`, `/docs/acorn/*` and `/docs/ember/*` URLs redirect through
`public/_redirects`; the EmberOS lines are added by `scripts/ember-feature.ts`
only when the flag is on.

Each flavour has its own 404 page (`/404.html`, `/acorn/404.html`, and
`/ember/404.html` when enabled; the build hooks move them into place, since
Cloudflare Pages serves the nearest `404.html` up the tree). The sitemap lists
only canonical pages.

### Feature flags

`src/lib/features.ts` holds the build-time flags. EmberOS is off by default; set
`PUBLIC_FEATURE_EMBER=true` for the dev server or the build to include it:

```bash
PUBLIC_FEATURE_EMBER=true bun run dev
PUBLIC_FEATURE_EMBER=true bun run build
```

With the flag off, `src/ember/` is never routed, the EmberOS links and docs page
are left out of navigation and `llms.txt`, EmberOS releases are not listed, and
`scripts/ember-feature.ts` removes the Ember-only files in `public/` from the
build output. Turn the flag on to work on the flavour; there is no runtime
switch on the deployed site.

The Recipe page (`RecipePage.astro`) runs in this order: hero, the four steps, your disk,
finding software, before install, scopes, sources, "A recipe states facts" (the ripgrep
example), updates, proprietary software and C libraries (a side-by-side pair, `.story-pair`, stacked below 960px), what Recipe does not do, Ginux (head
with its credit to Greg Kurtzer, the three-part wall, the two ways, NEEDS, the limits) and the
ending band. Everything about the new Recipe is marked as written, not built or run yet.

## Structure

```
src/
├── pages/
│   ├── index.astro, download.astro, recipe.astro, privacy.astro, docs/[slug].astro
│   ├── llms.txt.ts, llms-full.txt.ts   # the site as plain text for language models
│   └── acorn/           # the same routes for AcornOS
├── ember/               # the EmberOS routes, injected only with PUBLIC_FEATURE_EMBER=true
├── components/
│   ├── pages/           # Home, Download, Recipe, Privacy and 404 bodies, taking a `distro`
│   ├── layout/          # Header (flavour switch), Footer, Sidebar
│   └── docs/            # Content block renderers
├── layouts/
│   └── BaseLayout.astro
├── lib/
│   ├── features.ts      # the build-time feature flags (EmberOS is off by default)
│   ├── flavor.ts        # flavour prefixes and the switch's target
│   ├── variants.ts      # per-flavour homepage copy, filtered by the flags
│   └── look.ts          # a flavour's looks as `--fn-*` colour properties
└── styles/
    └── global.css
```

`scripts/ember-feature.ts` injects the EmberOS routes, moves its 404 into place and
adds its redirects when the flag is on; with the flag off it removes the EmberOS-only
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
- Hamburger menu for mobile header navigation
- Dropdown navigation for docs pages on mobile
- Horizontally scrollable code blocks
- Responsive download cards and requirements table

## License

MIT or Apache-2.0
