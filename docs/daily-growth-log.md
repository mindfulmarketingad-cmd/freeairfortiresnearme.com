# Daily growth log

## 2026-12-11
- New page: /blog/why-does-tire-pressure-drop-in-cold-weather/ (gas-law explanation, predicted pressure table, winter filling steps, FAQ). Seasonal content gap; the site only covered cold weather inside the slow-leak post.
- Updated: /guides/correct-tire-pressure/. New title and description, cold-weather paragraph, two new FAQs, a monthly routine list, and Keep reading links (including the new post).
- Site improvement: guides now carry Article structured data (datePublished/dateModified) alongside the FAQ schema and article Open Graph dates; the sitemap uses each guide's and post's own updated date (and the newest for /blog/ and /guides/) instead of one site-wide date; guides can list related links.
- GSC: sc-domain:freeairfortiresnearme.com returned no rows for Nov 11 to Dec 9 (new site), so choices came from content gaps.

## 2026-12-12
- New page: /guides/free-tire-pressure-check/ (who checks pressure for free: Discount Tire, Les Schwab, Costco for members, California and Connecticut law, checking with your own gauge). GSC queries with no page aimed at them: "free tire pressure check near me" (pos 6, Detroit page), "check tire pressure near me" (pos 41), "tire pressure free near me" (pos 37), "free air pressure near me" (pos 3.7).
- Updated: /states/texas/el-paso/ (22 impressions, avg position 11.7, the top city page by impressions). New title and description, a local guide (the 5 Discount Tire stores with free checks, 24-hour stops, no Texas free-air law, filling tips), three FAQs with FAQPage schema, and a visible updated date. Built as lib/city-guides.js so other near-page-one city pages can get the same treatment; counts and store lists are computed from the data.
- Site improvement: every city page now lists places with documented free air first (confirmed, chain, law), then tire shops, then unconfirmed, and shows an "Open 24 hours" jump list when any listing is open around the clock. City sitemap entries use a guide's updated date.
- Linkable: /research/free-tire-air-report/ "Is Tire Air Free? What 6,183 U.S. Listings Show" with key findings (14.6% documented free; 8.1% outside CA and CT; 128 of 1,037 24-hour places), state table, chain table, methodology, citation line, Article and Dataset schema, and a free state-level CSV at /research/free-tire-air-by-state.csv (CC BY 4.0). Linked from the homepage, /free-air/, the new guide, and the paid-pumps guide.
- GSC: sc-domain:freeairfortiresnearme.com has its first data, all on Dec 11: 764 impressions, 2 clicks, avg position 12.8. Top queries: "free air for tires near me" (24 impr, pos 9), "free air near me" (16, pos 9.1), "air for tires near me" (12, pos 9.6).

## 2026-12-13
- New page: /guides/gas-stations-with-free-air/ (which gas station chains publish free air: QuikTrip, Stewart's Shops, Costco members' station, California and Connecticut law; names that appear on online lists without a published policy). GSC: "gas stations with free air" (pos 8.8) and "air pump near me" (66 impr, pos 18.9) had no page aimed at them.
- Updated: /states/delaware/wilmington/ (38 impressions, avg position 16.5). New title and description, a local guide (7 tire shops, the 2 open Sundays, the unconfirmed Shell listing, no Delaware free-air law, the nearest published free option computed by distance: America's Tire, Burlington Township, NJ, about 41 miles), three FAQs with FAQPage schema. City guides can now set their own link row.
- Site improvement: every city page shows "Cities near {city}", up to 8 indexable cities within 40 miles across state lines with distance, place count and documented-free count (lib/catalog.js nearbyCities, nearestFree).
- Linkable: /tools/tire-pressure-temperature-calculator/ (°F or °C, ideal gas law with absolute pressure, "what to set now" answer, table for 30 to 44 PSI, FAQ and WebApplication schema, link-to-this-tool snippet). Linked from /guides/, the correct-tire-pressure guide and the cold-weather post; in the sitemap dated 2026-12-13.
- GSC (Nov 13 to Dec 12): Dec 12 had 2,828 impressions, 3 clicks, avg position 14.3 (Dec 11: 764, 2, 12.8).

## 2026-12-19
- Site improvement (homepage only, no new pages): new "Where tire air is usually free" block under Browse, listing the chains with a published free-air or free pressure-check policy (Discount Tire, Les Schwab, QuikTrip, Costco, Stewart's Shops) with their store counts here, plus the California and Connecticut laws, linking the two cited guides and /free-air/. New FAQ "Is the air pump at a gas station free?" (in FAQPage schema). Wording follows the sources already on /guides/gas-stations-with-free-air/ and /guides/free-tire-pressure-check/.
- GSC (Nov 19 to Dec 16): homepage 194 impressions across https://www. and the http apex (both canonicalize to www; the apex 308s). "free air for tires near me" 566 impressions at position 7.8, "air pump near me" 183 at 13.4, "tire air near me" 182.
