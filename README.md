# Framing Finder

A small web app that rates every Messier and Caldwell object (plus popular extras such as Heart + Soul, Sadr and the Leo Triplet) for how well it frames on a given telescope + camera combination.

- Vertical list sorted by angular size, with a fit bar per rig (sweet spot / good / fair / tight / mosaic / too small)
- Add your own rigs from presets or custom specs (aperture, focal length, reducer, pixel size, resolution)
- Filters: search, catalog, object type, minimum altitude for your latitude, "fits well on rig X", sorting
- Click a target for framing previews: the object drawn inside each rig's field, with mosaic panels when it doesn't fit
- **Mount & payload** tab: add up each rig's weight (scope, reducer, camera, guide scope or OAG, guide camera, ASIAIR, focuser, rotator, filters, dew heaters, power, dovetails…) and check it against a mount for payload, tracking precision and guiding setup, in kg or lb
- Rigs and settings are saved in the browser (localStorage)

## Run it

No build step. Open `index.html` directly in a browser, or serve the folder:

```
python3 -m http.server 8000   # then open http://localhost:8000
```

## Tests

```
node tests/fit.test.js
node tests/payload.test.js
```

## Regenerating the data

```
cd tools
pip install pyongc numpy pillow
python catalog.py      # OpenNGC sizes + positions -> objs_raw.json
python build_data.py   # -> ../data/objects.json, ../data/objects.js, ../img/thumbs/*.webp
```

## Layout

```
index.html          page shell
css/styles.css      styles (dark theme, responsive; stacks rig cells under 760px)
js/fit.js           pure framing/suitability logic (no DOM; also runs in Node)
js/payload-calc.js  pure mount/payload logic (no DOM; also runs in Node)
js/payload.js       UI: Mount & payload tab
css/payload.css     styles for the Mount & payload tab
js/app.js           UI: rigs, form, filters, list, framing previews
data/objects.js     generated catalog (window.OBJECTS)
data/presets.js     scope/camera presets + default rigs (hand-edited)
img/thumbs/         generated stylised thumbnails (illustrations, not photos)
tools/              Python generators for data and thumbnails
tests/              Node tests for fit.js
```

Thumbnails are procedurally drawn illustrations, so there are no image-licensing issues. Sizes come from the OpenNGC catalog (CC-BY-SA 4.0, credit required) with hand overrides for nebulae where imaging extent differs from catalog size.
