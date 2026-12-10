import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { brandList } from "../../lib/catalog";
import { ABSENT_BRANDS } from "../../lib/brands";
import { pageMeta } from "../../lib/site";

const description =
  "Chains and tire brands in the free-air directory, with a count for each and a page that lists their locations by state.";

export const metadata = pageMeta({
  title: "Free Air by Chain",
  description,
  path: "/chains/",
});

export default function ChainsPage() {
  const brands = brandList();
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/chains/", label: "By chain" }]} />
        <h1>Free air by chain</h1>
        <p className="lede">
          These are the brands in the current export, not a claim that every store of that brand has a working hose.
          Discount Tire, Les Schwab, QuikTrip, Costco, and Stewart’s Shops have a policy on their own sites. The other
          pages are the matching names from the Google Maps free-air categories, grouped by state. {ABSENT_BRANDS.join(", ")} is not in this export, so there is no page for it.
        </p>
        <div className="state-grid">
          {brands.map((brand) => (
            <Link key={brand.id} href={`/chains/${brand.id}/`} className="state-card">
              <strong>{brand.name}</strong>
              <span>
                {brand.count} {brand.count === 1 ? "location" : "locations"}
                {brand.policy ? " · published policy" : ""}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
