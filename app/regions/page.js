import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import PageHeader from "../../components/PageHeader";
import { directoryYear, regionLocations, REGIONS, regionStates } from "../../lib/directory";
import { pageMeta } from "../../lib/site";

const title = `Free Air For Tires by US Region ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `${title}. Five regions cover every state in this directory, with counts taken from the Google Maps free-air export.`,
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
          lede="Regions follow the way drivers talk about the country: Northeast, Southeast, Midwest, Southwest, and West. Each page only includes states that have listings in this export. Alaska and Rhode Island currently have none."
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
