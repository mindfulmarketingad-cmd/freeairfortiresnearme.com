export const SITE = "https://www.freeairfortiresnearme.com";
export const SITE_NAME = "Free Air for Tires Near Me";
export const LAST_CHECKED_ISO = "2026-12-10";
export const LAST_CHECKED = "December 10, 2026";
export const MIN_INDEX = 3;
export const CONTACT_EMAIL = "hello@freeairfortiresnearme.com";

export const SOURCE_LABEL = {
  outscraper: "Outscraper / Google Maps",
  osm: "OpenStreetMap",
  chain: "Chain locator",
};

export function pageMeta({ title, description, path, index = true }) {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
    },
  };
}
