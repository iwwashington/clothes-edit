# The Clothes Edit

A static site (GitHub Pages) listing clothing picks in two sections, Kids and Men's.

To update: add entries to `data.json`. When an item can no longer be bought at all (page gone, discontinued or sold out in every size), move it out of `data.json` into `archive.json` with `removed` and `reason`. The site never shows or links `archive.json`; it is a record of past picks, not likes. Use `status` `pass` or `gone` only for items that stay on the site.
Each item: name, brand, category, price, verdict, why, wear, link (retailer's own product page), added (YYYY-MM-DD), checked (date price and stock were last confirmed), status (open, pass, gone), stock.
Bump `updated` on every change. Keep names, ages, addresses and schedules off this site.

## Looks (curated)
Each section can carry a `looks` array. The site shows these instead of auto-picking an outfit per issue.
- Each look: `{"note": "one line on the color or texture idea", "items": ["Brand | Item name", ...]}`. Two to four items; the first is the large photo.
- Items are matched to entries in that section by brand and name (case-insensitive), so if you rename an item, update its looks too.
- No occasion names. Build looks on purpose from the style rules: one point of personality per outfit, proven color pairs, texture over print.
- When an item is archived or no longer `open`, the site drops it from the look; a look with fewer than two pieces left is hidden. On refresh, replace the missing piece with another open item that works, or remove the look.
- If `looks` is missing or empty, the site falls back to the old automatic look per issue.
