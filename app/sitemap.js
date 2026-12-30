import { allCities, brandList, indexable, states } from "../lib/catalog";
import { allPlaceParams, freeStatePages, REGIONS, regionLocations, zipPages } from "../lib/directory";
import { guides } from "../lib/guides";
import { posts } from "../lib/blog";
import { cityGuideDates } from "../lib/city-guides";
import { LAST_CHECKED_ISO, SITE } from "../lib/site";

export const dynamic = "force-static";

export default function sitemap() {
  const paths = ["/", "/map/", "/states/", "/regions/", "/chains/", "/free-air/", "/research/free-tire-air-report/", "/tools/tire-pressure-temperature-calculator/", "/zips/", "/guides/", "/blog/", "/about/", "/contact/", "/privacy/", "/terms/", "/affiliate-disclosure/", "/add-a-location/"];
  for (const state of states) {
    if (indexable(state.locations.length)) paths.push(`/states/${state.slug}/`);
  }
  for (const city of allCities()) {
    if (indexable(city.locations.length)) paths.push(`/states/${city.stateSlug}/${city.slug}/`);
  }
  for (const { state, city, place } of allPlaceParams()) {
    paths.push(`/states/${state}/${city}/${place}/`);
  }
  for (const entry of freeStatePages()) paths.push(`/states/${entry.state.slug}/free/`);
  for (const region of REGIONS) {
    if (regionLocations(region).length) paths.push(`/regions/${region.slug}/`);
  }
  for (const entry of zipPages) paths.push(`/zips/${entry.zip}/`);
  for (const brand of brandList()) {
    if (indexable(brand.count)) paths.push(`/chains/${brand.id}/`);
  }
  const dated = new Map();
  for (const guide of guides) {
    paths.push(`/guides/${guide.slug}/`);
    if (guide.updated) dated.set(`/guides/${guide.slug}/`, guide.updated);
  }
  for (const post of posts) {
    paths.push(`/blog/${post.slug}/`);
    if (post.updated) dated.set(`/blog/${post.slug}/`, post.updated);
  }
  for (const entry of cityGuideDates()) dated.set(entry.path, entry.updated);
  dated.set("/research/free-tire-air-report/", "2026-12-12");
  dated.set("/tools/tire-pressure-temperature-calculator/", "2026-12-13");
  dated.set("/affiliate-disclosure/", "2026-12-30");
  const newest = (list) => list.map((item) => item.updated).filter(Boolean).sort().pop();
  if (newest(posts)) dated.set("/blog/", newest(posts));
  if (newest(guides)) dated.set("/guides/", newest(guides));

  return paths.map((path, index) => ({
    url: `${SITE}${path === "/" ? "/" : path}`,
    lastModified: dated.get(path) || LAST_CHECKED_ISO,
    priority: index === 0 ? 1 : 0.7,
  }));
}
