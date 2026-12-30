/** Amazon Associates helpers. Search URLs only: no invented ASINs, prices, or ratings. */

export const AMAZON_TAG = "mindfulmar026-20";

export const AFFILIATE_DISCLOSURE =
  "As an Amazon Associate we earn from qualifying purchases. Some links are affiliate links.";

export const AFFILIATE_REL = "sponsored nofollow noopener";

export function amazonSearch(query) {
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG}`;
}

export function isAffiliateHref(href) {
  return /^https?:\/\/(www\.)?amazon\.com\//i.test(String(href || ""));
}
