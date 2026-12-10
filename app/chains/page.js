import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { brandList } from "../../lib/catalog";
import { ABSENT_BRANDS } from "../../lib/brands";
import { directoryYear } from "../../lib/directory";
import { LAST_CHECKED, pageMeta } from "../../lib/site";

const title = `Free Air For Tires by Chain ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `${title}. Counts are the matching names in the Google Maps export, not a full store locator.`,
  path: "/chains/",
});

export default function ChainsPage() {
  const brands = brandList();
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/chains/", label: "By chain" }]} />
        <h1>{title}</h1>
        <p className="updated-line">Updated {LAST_CHECKED}. A chain page is not the company’s full store list.</p>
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
