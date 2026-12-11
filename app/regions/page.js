import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import PageHeader from "../../components/PageHeader";
import { directoryYear, regionLocations, REGIONS, regionStates } from "../../lib/directory";
import { LAST_CHECKED, pageMeta } from "../../lib/site";

const title = `Free Air For Tires by US Region ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `Tire air places by region: Northeast, Southeast, Midwest, Southwest, and West. Updated ${LAST_CHECKED}.`,
  path: "/regions/",
});

export default function RegionsPage() {
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/regions/", label: "Regions" }]} />
        <PageHeader
          kicker="United States"
          title={title}
          lede="Regions follow the way drivers talk about the country: Northeast, Southeast, Midwest, Southwest, and West. A region page lists the states that have places. Alaska and Rhode Island are not listed yet."
        />
        <div className="state-grid">
          {REGIONS.map((region) => {
            const covered = regionStates(region);
            const count = regionLocations(region).length;
            if (!count) return null;
            return (
              <Link key={region.slug} href={`/regions/${region.slug}/`} className="state-card">
                <strong>{region.name}</strong>
                <span>
                  {count.toLocaleString("en-US")} places · {covered.length} {covered.length === 1 ? "state" : "states"}
                </span>
              </Link>
            );
          })}
        </div>
        <p className="method-note">
          Looking for one state instead? <Link href="/states/">Browse states</Link>. The{" "}
          <Link href="/map/">map</Link> still searches by ZIP.
        </p>
      </div>
    </section>
  );
}
