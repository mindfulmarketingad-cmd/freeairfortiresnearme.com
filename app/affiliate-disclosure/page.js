import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { pageMeta } from "../../lib/site";

const description =
  "Affiliate disclosure for Free Air for Tires Near Me. As an Amazon Associate we earn from qualifying purchases. Some links are affiliate links.";

export const metadata = pageMeta({
  title: "Affiliate Disclosure",
  description,
  path: "/affiliate-disclosure/",
});

export default function AffiliateDisclosurePage() {
  return (
    <section className="section">
      <div className="wrap prose">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/affiliate-disclosure/", label: "Affiliate disclosure" }]} />
        <h1>Affiliate disclosure</h1>
        <p>Last updated December 30, 2026.</p>
        <p>
          As an Amazon Associate we earn from qualifying purchases. Some links are affiliate links.
        </p>
        <h2>Amazon Associates</h2>
        <p>
          Some articles on this site link to Amazon. If you buy through those links, we may earn a commission at no
          extra cost to you. Amazon sets the price, the listing, and the checkout. We do not publish prices, star
          ratings, or review counts, because those figures change.
        </p>
        <p>
          Affiliate links use the Amazon Associates tag for this site. They open in a new tab and are marked as
          sponsored. Buying a product is optional. The directory, maps, and free-air guides work without any purchase.
        </p>
        <h2>How we choose products</h2>
        <p>
          Buying guides describe product categories and the features that matter for tire pressure, portable inflators,
          and temporary puncture kits. We name a brand only as an example of a maker that sells in that category. We do
          not claim to have laboratory-tested every listing.
        </p>
        <h2>Advertising</h2>
        <p>
          This site is also set up for Google AdSense. Ads are labeled Advertisement and are separate from affiliate
          product links. See the <Link href="/privacy/">privacy policy</Link> for cookie and opt-out details.
        </p>
        <h2>Questions</h2>
        <p>
          Email <a href="mailto:hello@freeairfortiresnearme.com">hello@freeairfortiresnearme.com</a> with questions about
          this disclosure. Related pages: <Link href="/blog/">blog</Link>, <Link href="/terms/">terms</Link>.
        </p>
      </div>
    </section>
  );
}
