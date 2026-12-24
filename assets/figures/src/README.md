# Figure sources

Every figure on the site is a JSON spec rendered to SVG by the
`scientific-illustration` skill, except where noted. The art is kept apart from
the words, so a label is a line in a file rather than a pixel.

Re-render one after editing its spec:

    python3 ~/.claude/skills/scientific-illustration/scripts/render_figure.py \
      src/fig-<name>.spec.json -o fig-<name>.svg

Or open `src/fig-<name>.editor.html` in a browser and move, retype or recolour
anything by hand. Save it, then re-render with `--keep-edits <saved svg>` so the
hand edits survive.

| Figure | Spec | Art | Drawn from |
|---|---|---|---|
| `fig-workflow.svg` | `fig-workflow.spec.json` | built-in icons + `art/swab.svg`, `art/tsi.svg`, `art/gel.svg` | the thesis methods: five steps, 154 → 62 → 40 |
| `fig-hilsa.svg` | `fig-hilsa.spec.json` | `art/map.svg`, `art/helix.svg`, `art/network.svg` | two sites, cytochrome *b* 1,114 bp, four haplotypes |
| `fig-design.svg` | `fig-design.spec.json` | `art/design-art.svg` | 11 markets × 2 events × 7 surfaces = 154 samples |
| `fig-wetlands.svg` | `fig-wetlands.spec.json` | `art/wetlands-art.svg` | 104 + 95 + 81 = 165 species, 35 threatened |
| `fig-resistance.svg` | `fig-resistance.spec.json` | none, drawn from the numbers | nine agents against 40 confirmed isolates |
| `fig-station.webp` | none | BioRender | kept as BioRender art, by decision |

## Still outstanding

These are gaps in the record, not in the drawing. Two are printed on the figure
as `[? ... ]` so nobody mistakes them for settled.

- **`fig-resistance`** the susceptibility method (disc diffusion or MIC), the
  breakpoint standard and edition, and whether intermediate isolates were
  counted as resistant. Marked on the figure.
- **`fig-hilsa`** the frequency of each of the four haplotypes and the number of
  individuals per site. The circles are drawn equal until these arrive, because
  in a haplotype network circle size means frequency, and drawing them at
  different sizes without the counts would assert something nobody measured.
- **`fig-station`** its labels are burnt into the BioRender raster. Changing one
  means regenerating the figure in BioRender, which needs AI credits
  (currently zero).

## Conventions

Classes, counts and percentages come from the researcher's own records. Where a
class name came from elsewhere the spec's `provenance` line says so: in
`fig-resistance`, the classes of AMP, AMC, CTX, CAZ and TE follow the CLSI M100
glossary, while those of SXT, CIP, C and IPM are the standard names and were not
read from CLSI directly.

Schematic parts are labelled schematic on the figure itself: the hilsa map is
not georeferenced, and the mutational-step ticks are illustrative.
