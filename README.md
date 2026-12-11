# Free Air for Tires Near Me

Directory of places in the United States that offer free air for tires. The site is a Next.js static export, so Vercel can build it from `main` with no extra configuration.

## Data

Listings live in `data/locations.json`. The primary source is an Outscraper export of Google Maps places in the categories “Free Tire Air” and “Free Air For Tires.” Permanently closed rows are dropped. The raw CSV is not stored in git.

Each record keeps the name, address, city, county, state, ZIP, coordinates, phone, website, rating, review count, hours, photo and street-view URLs (hotlinked, not downloaded), category, Maps link, place id, a free-air note, a source (`outscraper`, `osm`, or `chain`), and a last-checked date.

Chain pages cite the company’s own policy. They are not a full store locator.

## Add listings

Rebuild from a new Outscraper CSV:

```bash
node scripts/build-data.mjs --csv /path/to/export.csv --zcta /path/to/zcta.zip
```

`--zcta` is optional. It refreshes `public/data/zcta.json` from a Census ZCTA gazetteer zip, which the ZIP search uses to find the nearest places.

To add OpenStreetMap or chain-locator rows without replacing the export, put a JSON file in `data/incoming/` (that folder is gitignored) or pass it explicitly:

```bash
node scripts/build-data.mjs --merge data/incoming/osm.json
```

An extra file is either an array or `{ "locations": [ ... ] }`. Each row needs `name`, `city`, `state` or `stateCode`, `lat`/`lng`, and `source` of `osm` or `chain`. The script dedupes on `placeId`, `googleId`, or the same normalized name within 50 meters, and keeps the richer record. Outscraper wins ties.

Then run `npm test`, and commit `data/locations.json`, `data/summary.json`, and `public/data/search-index.json`. Do not commit the raw CSV.

The homepage and `/map` share one Leaflet map (OpenStreetMap tiles, one dot per place, no clustering, CARTO Voyager tiles). Marker color comes from the record: confirmed free text, a published chain policy, California or Connecticut law, tire shop, unconfirmed, or paid. `/states` and `/chains` are the browse hubs. Chain pages exist only for brands that appear in the data.

## Develop

```bash
npm install
npm run icons
npm test
```

`npm test` builds the static site into `out/` and checks that internal links resolve and that the sitemap lists only real, indexable pages. City and state pages with fewer than three listings are generated for drivers and marked `noindex`.
