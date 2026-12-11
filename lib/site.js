export const SITE = "https://www.freeairfortiresnearme.com";
export const SITE_NAME = "Free Air for Tires Near Me";
export const LAST_CHECKED_ISO = "2026-12-10";
export const LAST_CHECKED = "December 10, 2026";
export const MIN_INDEX = 3;
export const CONTACT_EMAIL = "hello@freeairfortiresnearme.com";

export const SOURCE_LABEL = {
  outscraper: "Google Maps",
  osm: "OpenStreetMap",
  chain: "Chain locator",
};

export function fitDescription(text, max = 160) {
  const clean = String(text || "").replace(/\s+/g, " ").replace(/\.{2,}/g, ".").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max - 1);
  const space = slice.lastIndexOf(" ");
  let out = (space > 100 ? slice.slice(0, space) : slice).replace(/[\s,;:–-]+$/, "");
  if (!/[.!?]$/.test(out)) out += ".";
  if (out.length > max) out = `${out.slice(0, max - 1).replace(/[\s,;:–-]+$/, "")}.`;
  return out;
}

export function pageMeta({ title, description, path, index = true }) {
  const summary = fitDescription(description);
  return {
    title,
    description: summary,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title,
      description: summary,
      url: path,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description: summary,
    },
  };
}
