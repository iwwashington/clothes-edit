# The Clothes Edit

A static site (GitHub Pages) listing clothing picks in two sections, Kids and Men's.

To update: add entries to `data.json`. When an item can no longer be bought at all (page gone, discontinued or sold out in every size), move it out of `data.json` into `archive.json` with `removed` and `reason`. The site never shows or links `archive.json`; it is a record of past picks, not likes. Use `status` `pass` or `gone` only for items that stay on the site.
Each item: name, brand, category, price, verdict, why, wear, link (retailer's own product page), added (YYYY-MM-DD), checked (date price and stock were last confirmed), status (open, pass, gone), stock.
Bump `updated` on every change. Keep names, ages, addresses and schedules off this site.
