# Framing Finder: project context for Claude

## What this is
A web app for astrophotographers: pick your telescope + camera combos ("rigs"), see every Messier/Caldwell object (plus popular extras) rated for how well it frames on each rig. It started as a long horizontal poster image, and the web version is a vertical list.

**Product focus (owner's instruction): keep it about framing and rig suitability. Don't over-complicate.** It's aimed at a general audience, so custom rigs and filters matter. Avoid feature creep such as weather, moon phase or full planning suites unless the owner asks for them.

Owner: Carl, an astrophotographer in NC/SC (~35°N). His gear: RedCat 51, ASI294MC, Celestron C6 (with a 0.63x reducer), Seestar S30 (original). He's considering an Askar 103APO and an ASI2600MC. The default rigs in `data/presets.js` reflect this.

## Architecture
- Plain HTML/CSS/JS with no build step and no framework. It works from `file://` because data is loaded as `<script>` (`data/objects.js`), not fetched.
- `js/fit.js` holds all the maths and is pure. It's shared by the browser and Node tests. Keep logic there, not in `app.js`.
- `js/app.js` is a single IIFE: state in `S`, persisted to localStorage key `framing-finder.v1` (wrapped in try/catch).
- `tools/` contains Python generators. `catalog.py` pulls from OpenNGC (via `pyongc`) and `build_data.py` writes `data/objects.{json,js}` and `img/thumbs/*.webp`. `thumbs.py` draws the stylised thumbnails with numpy (no photos: deliberate, to avoid copyright issues).

## Fit model (js/fit.js)
- Geometry: effective FL = focal × reducer. Scale = 206.265 × pixel / FL (″/px). Field = sensor mm / FL in radians × 3437.75 (arcmin).
- `fill = max(maj / longSide, mnr / shortSide)`. The object's long axis is assumed aligned to the sensor's long side (no rotation yet).
- Verdicts:
  - over 105% is a mosaic, with a panel count at 15% overlap
  - 90–105% is tight
  - 30–90% is the sweet spot
  - below 30%, smaller objects are graded by resolution elements across = maj × 60 / FWHM, where FWHM = sqrt((2 × scale)² + seeing² + (116 / aperture)²): 200 or more is good, 90 or more is fair, anything less is poor
- Seeing (default 2.5″) and latitude (default 35°) are user settings. Max altitude = 90 − |lat − dec|.
- These thresholds were tuned by eye against Carl's experience, so they're worth revisiting with real feedback.

## Data notes
- 244 objects: M1–M110, C1–C109 (C60 and C61 merged as the Antennae), and 26 extras (ids X1…X26: framings and popular IC/Sh2/NGC targets). Extras' RA/Dec are hand-entered in `catalog.py` (`XRA` plus tuples).
- Sizes are imaging extent. Catalog dimensions are overridden in `OV` for many nebulae and clusters (for example M42 85×60, M31 190×60, NGC 7000 120×100). Treat sizes as approximate.
- `thumbGeneric: true` means the object uses a generic per-type illustration (shown dimmed).
- OpenNGC is CC-BY-SA 4.0, so keep the attribution.

## Ideas discussed / likely next steps
- Object rotation / position angle in the framing preview (drag to rotate the sensor)
- Shareable rig links (encode rigs in the URL hash)
- More presets: cameras (QHY, Player One, DSLRs), scopes, other smart telescopes
- Optional "best months" column from RA (data already includes RA in hours)
- Deploy as a static site (GitHub Pages / Netlify / Cloudflare Pages)
- Optional: regenerate the long horizontal poster PNG from the same data (originally made in a chat session; the logic matches fit.js)

## Conventions
- Run `node tests/fit.test.js` after changing `fit.js`.
- Keep it dependency-free unless there's a strong reason.
- Sentence case in UI text. Dark theme for night use.
