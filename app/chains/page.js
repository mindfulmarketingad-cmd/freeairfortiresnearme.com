import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { brandList } from "../../lib/catalog";
import { ABSENT_BRANDS } from "../../lib/brands";
import { directoryYear } from "../../lib/directory";
import { LAST_CHECKED, pageMeta } from "../../lib/site";

const title = `Free Air For Tires by Chain ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `Tire chains in this directory and how many of their stores are listed. A chain page is not the company's full locator. Updated ${LAST_CHECKED}.`,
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
          These are brands with places in this directory, not a claim that every store has a working hose.
          Discount Tire, Les Schwab, Costco, and Stewart’s Shops publish a free-air policy on their own sites. Every QuikTrip in this directory lists Free Air on its own store page, so those stores are marked Confirmed free.
          The other pages group matching store names by state. {ABSENT_BRANDS.join(", ")} is not listed, so there is no page for it.
        </p>
        <div className="state-grid">
          {brands.map((brand) => (
            <Link key={brand.id} href={`/chains/${brand.id}/`} className="state-card">
              <strong>{brand.name}</strong>
              <span>
                {brand.count} {brand.count === 1 ? "location" : "locations"}
                {brand.storePageFree ? " · confirmed free" : brand.policy ? " · published policy" : ""}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
