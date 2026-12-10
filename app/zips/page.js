import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import PageHeader from "../../components/PageHeader";
import { directoryYear, zipPages } from "../../lib/directory";
import { pageMeta } from "../../lib/site";

const title = `Free Air For Tires by ZIP Code ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `${title}. ZIP codes with at least three places in this directory.`,
  path: "/zips/",
});

export default function ZipsPage() {
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/zips/", label: "ZIP codes" }]} />
        <PageHeader
          kicker="ZIP codes"
          title={title}
          lede={`${zipPages.length} ZIP codes have at least three places. If a ZIP has only one or two, those places are on the city page.`}
        />
        <div className="state-grid">
          {zipPages.map((entry) => {
            const sample = entry.locations[0];
            return (
              <Link key={entry.zip} href={`/zips/${entry.zip}/`} className="state-card">
                <strong>{entry.zip}</strong>
                <span>
                  {entry.locations.length} places
                  {sample ? ` · ${sample.city}, ${sample.stateCode}` : ""}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
