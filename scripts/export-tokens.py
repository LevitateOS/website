"""Export src/styles/field-notes/tokens.json to tokens.css (standard library only).

tokens.json is the single source for the Field Notes type, shape, spacing,
layout, shape, motion and the site-only colours (syntax colours).
The surface, text, brand and band colours come from DISTROS[].look through
src/lib/look.ts, not from here. Run this after editing it:

    python3 scripts/export-tokens.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "src/styles/field-notes"
data = json.loads((ROOT / "tokens.json").read_text())


def rem(px):
    return f"{px / 16:g}rem"


def block(selector, props, extra=""):
    body = "\n".join(f"  {name}: {value};" for name, value in props.items())
    return f"{selector} {{\n{extra}{body}\n}}"


t = data["type"]
layout = data["layout"]
shape = data["shape"]

site_colors = {f"--fn-{key}": value for key, value in data["site_colors"].items()}


def scale(prefix, key):
    spec = t[key]
    return {
        f"--fn-text-{prefix}": spec["size"],
        f"--fn-leading-{prefix}": spec["line_height"],
        f"--fn-tracking-{prefix}": f"{spec['tracking_em']}em",
        f"--fn-weight-{prefix}": spec["weight"],
    }


static = {
    "--fn-font-display": f'"{t["display_family"]}", "Inter", system-ui, sans-serif',
    "--fn-font-ui": f'"{t["ui_family"]}", system-ui, sans-serif',
    "--fn-font-code": f'"{t["code_family"]}", ui-monospace, "SFMono-Regular", "Cascadia Code", Menlo, Consolas, monospace',
    **scale("hero", "hero"),
    **scale("display", "display"),
    **scale("section", "section"),
    **scale("headline", "headline"),
    "--fn-text-body": f"{t['body']['size_px']}px",
    "--fn-leading-body": t["body"]["line_height"],
    "--fn-text-lead": t["lead"],
    "--fn-text-action": f"{t['action_px']}px",
    "--fn-text-support": f"{t['support_px']}px",
    "--fn-text-small": f"{t['small_px']}px",
    "--fn-text-label": f"{t['label_px']}px",
    "--fn-text-eyebrow": f"{t['eyebrow_px']}px",
    "--fn-tracking-eyebrow": f"{t['eyebrow_tracking_em']}em",
    "--fn-radius-panel": f"{shape['radius_panel_px']}px",
    "--fn-radius-card": f"{shape['radius_card_px']}px",
    "--fn-radius-code": f"{shape['radius_code_px']}px",
    "--fn-radius-pill": f"{shape['radius_pill_px']}px",
    "--fn-rule-width": f"{shape['rule_width_px']}px",
    "--fn-control-min": f"{shape['control_min_px']}px",
    **{f"--fn-space-{i + 1}": f"{px}px" for i, px in enumerate(data["spacing_px"])},
    "--fn-page-max": f"{layout['page_max_px']}px",
    "--fn-page-padding": layout["page_padding"],
    "--fn-section-gap": f"{layout['section_gap_px']}px",
    "--fn-hero-min": f"{layout['hero_min_px']}px",
    "--fn-band-height": f"{layout['band_px']}px",
    "--fn-reading-max": f"{layout['reading_max_px']}px",
    "--fn-docs-nav": f"{layout['docs_nav_px']}px",
    "--fn-duration-control": f"{data['motion']['control_ms']}ms",
    "--fn-ease": data["motion"]["easing"],
    "--fn-shadow-panel": data["shadow"]["panel"],
}

out = [
    "/* Generated from tokens.json by scripts/export-tokens.py. Do not edit by hand. */",
    "/* Surface, text, brand and band colours are emitted per flavour by src/lib/look.ts. */",
    block(":root", {**static, **site_colors, "--fn-brand": "var(--fn-levitate)"}),
    "@media (prefers-reduced-motion: reduce) {\n"
    + block(":root", {"--fn-duration-control": "0ms"})
    + "\n}",
    "",
]
(ROOT / "tokens.css").write_text("\n".join(out))
print("Exported src/styles/field-notes/tokens.css")
