import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { states } from "../../lib/catalog";
import { pageMeta } from "../../lib/site";

const description =
  "Browse free air for tires by state. Every state page lists real places from the Google Maps export, with city pages where those places cluster.";

export const metadata = pageMeta({
  title: "Free Air for Tires by State",
  description,
  path: "/states/",
});

export default function StatesPage() {
  const missing = ["Alaska", "Rhode Island"];
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/states/", label: "States" }]} />
        <h1>Free air for tires by state</h1>
        <p className="lede">
          {states.length} states have at least one open listing. Pages with fewer than three places stay out of the
          sitemap so thin lists are not treated as full city guides. {missing.join(" and ")} have no listings in this
          export.
        </p>
        <div className="state-grid">
          {states.map((state) => (
            <Link key={state.slug} href={`/states/${state.slug}/`} className="state-card">
              <strong>{state.name}</strong>
              <span>
                {state.locations.length} places · {state.cities.size} cities
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
