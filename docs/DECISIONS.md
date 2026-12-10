# Decisions log

Running notes on decisions made while building, on top of the original project brief.

## 2026-12-10

**Repo and hosting**
- The site lives in `JadenMayoff/JadenMayoff.github.io` (renamed from `JadenMayoff.io`), so it's served from the domain root: `https://jadenmayoff.github.io`, with no `base` path.
- Built with Astro 7 and deployed by `.github/workflows/deploy.yml` (`withastro/action`). In the repo settings, Pages must be set to **Source: GitHub Actions**.
- Fonts are self-hosted through Fontsource rather than the Google Fonts CDN (faster, and no third-party requests).

**Art direction: "the forest is printed in the journal"**
- To get away from the generic vector-illustration look, the landing scene is drawn like a **linocut / ink print**:
  - dark masses with light "carved" gouge marks
  - engraved fog lines and contour hatching on the mountain
  - paper-fibre grain over everything
- The same ink language is used for the journal's sketches, so the landing and the journal feel like one object.
- All shapes are generated at build time (`src/lib/ink.ts`) with a seeded RNG. The hand-cut wobble is baked into the paths, so there are no runtime SVG filters.
- Every colour comes from CSS custom properties registered with `@property`, so the time-of-day moods recolour every layer with smooth 1s transitions. Live interpolation can later set the same variables from JavaScript.
- Dropped from the mockup: the boarded window and the pickaxe (already rejected in the brief).

**Landing**
- The scene sits on a 1440×900 "stage" cropped like `object-fit: cover`, anchored at the bottom centre. HTML pieces (the journal) use `--u` (one scene unit) so they stay locked onto the SVG.
- The journal and "Open the journal" are real links to `/journal/`. JavaScript plays the ~1s cover animation first. Reduced motion, or a modifier-click, skips it.
- `?mood=dawn|day|dusk|night` forces a mood (handy for testing and sharing).
- The sound toggle isn't built yet (no audio). The "Currently" corner is also deferred.

**Commits**
- No Claude attribution or `Co-Authored-By` trailers. Commits use Jaden's own git identity.

## 2026-12-10 (round 2)

- Remote now points to `JadenMayoff/JadenMayoff.github.io` (public, branch `main`).
- **Cabin rebuilt:**
  - The gable reaches up under a thick roof slab with a fascia board and an eave shadow, so there's no gap.
  - Walls are stacked rounded logs with alternating notched ends sticking out past the corners.
  - Added a round loft window.
  - The porch roof sits on two posts.
- **Porch:** the guitar is redrawn with real proportions (body bouts, soundhole, bridge, frets, pegs) and leans by the door. The kettlebell is removed.
- **Weathervane:** a flying-gallop horse with a mane, on an arrow with fletching and a ball.
- **Journal opening:** the cover has a real inside face (an endpaper with "if found, please return to the cabin"). The sequence is: swing open (0.95s), hold, zoom and fade to the forest colour, then navigate (~2s total). The journal page fades in.
- **Background:** engraved fog lines are replaced by soft tapered wisps (the lines read as scanlines). The far treeline is mostly pines with smaller leafy trees.
- **Framing:** `landing.ts` frames the scene on x≈860 (between the stump and the cabin) and publishes the visible region (`--vis-*`). The sun and moon path is remapped into the visible sky above the treeline, kept below the menu, and on tall screens kept to the right half and below the headline.

## 2026-12-10 · Journal and plain view

- **One source of content.** Projects live in `src/content/projects/*.md` (frontmatter
  plus "Observations" and "Field notes" sections). About and Beyond code live in
  `src/data/journal.ts`. The journal and the plain view both render from these, so
  they can't drift apart.
- **Placeholders, not guesses.** Every fact not yet given is in `[brackets]`. Only
  things already shared are written out (guitar, gym, two goldens, a horse, the three
  games). Search for `[` before submitting.
- **Spreads.** About (1) + one spread per project + Beyond code (2). The
  "Entries found" counter counts spreads visited, stored as ids in `fj-found`.
- **Page flip.** A blank leaf turns over the spine (0.72s) and the content swaps
  halfway. Phones and reduced motion get a short slide/fade instead. Works with
  arrow keys, swipe, leaf dots, tabs and deep links (`#about`, `#entries`,
  `#beyond`, or a spread id).
- **No JS?** All spreads show one after another, so nothing is hidden.
- **Ink sketches** are drawn in code (`InkSketch.astro`, `pathLength="1"`) and
  redraw each time their page opens. Eight to choose from per project.
- **Photos** go in `public/` and are referenced from the content (`screenshot:` per
  project). The taped frame gives them a slightly faded, printed look so real
  photos sit naturally on the paper.
- **Plain view** prints cleanly: light background, link URLs written out.
