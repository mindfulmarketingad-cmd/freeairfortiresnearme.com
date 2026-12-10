import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { states } from "../../lib/catalog";
import { coveragePhrase, directoryYear, regionForCode } from "../../lib/directory";
import { LAST_CHECKED, pageMeta } from "../../lib/site";

const title = `Free Air For Tires by State ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `${title}. ${coveragePhrase()} have listings from the Google Maps free-air export. Alaska and Rhode Island do not.`,
  path: "/states/",
});

export default function StatesPage() {
  const missing = ["Alaska", "Rhode Island"];
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/states/", label: "States" }]} />
        <h1>{title}</h1>
        <p className="updated-line">Updated {LAST_CHECKED}. Source: Google Maps free-air export.</p>
        <p className="lede">
          {coveragePhrase()} have at least one open listing. {missing.join(" and ")} have none in this export.
          A city page with fewer than three places stays out of the sitemap.{" "}
          <Link href="/regions/">Browse by region</Link>.
        </p>
        <div className="state-grid">
          {states.map((state) => {
            const region = regionForCode(state.code);
            return (
              <Link key={state.slug} href={`/states/${state.slug}/`} className="state-card">
                <strong>{state.name}</strong>
                <span>
                  {state.locations.length} places · {state.cities.size} cities
                  {region ? ` · ${region.name}` : ""}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
