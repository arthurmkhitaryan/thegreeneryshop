# Design System: The Botanical Editorial

Sourced from Stitch `get_project` designTheme.designMd (project `8080185717445274766`).

## Creative North Star: "The Living Canvas"

Intentional asymmetry, overlapping botanical imagery, sophisticated interplay of light and depth. Tranquility of a high-end conservatory.

## Colors & Surfaces

- **No 1px borders** for sections — use background shifts (`surface-container-low` vs `background`).
- **Glass headers:** surface at ~80% opacity + backdrop-blur.
- **Primary CTA:** linear gradient `primary` (#173124) → `primary_container` (#2d4739) at 135deg.

## Typography

- **Display & headlines:** Noto Serif
- **Body & UI:** Plus Jakarta Sans

## Components

- Primary buttons: gradient, `rounded-full`, generous padding.
- Product images: large radius (`rounded-2xl`), optional asymmetric corners.
- Chips: `rounded-full`, `secondary_container` when idle; `primary` when selected.

Full markdown from Stitch is preserved in the API response; key hex values are in `design-tokens.json`.
