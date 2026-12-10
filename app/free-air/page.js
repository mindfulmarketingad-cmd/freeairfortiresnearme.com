import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import PageHeader from "../../components/PageHeader";
import StatRow from "../../components/StatRow";
import { directoryYear, freeIn, freeStatePages, statusCounts } from "../../lib/directory";
import { locations } from "../../lib/catalog";
import { pageMeta } from "../../lib/site";

const title = `Free Air For Tires ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `${title}. Places marked free by listing text, a published chain policy, or the California or Connecticut air law. Unconfirmed export rows are not included.`,
  path: "/free-air/",
});

export default function FreeAirPage() {
  const pages = freeStatePages();
  const total = freeIn(locations).length;
  const counts = statusCounts(locations);
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/free-air/", label: "Free air" }]} />
        <PageHeader
          kicker="Free air"
          title={title}
          lede="A place is counted here only when the listing text says the air is free, the chain publishes a free-air or free pressure-check policy, or it is a public fuel retailer in California or Connecticut. Tire shops and unconfirmed export rows stay on the state and city pages, with their own labels."
        >
          <StatRow
            items={[
              { label: "Free-air places", value: total.toLocaleString("en-US") },
              { label: "Listing text", value: String(counts.confirmed) },
              { label: "Chain policy", value: String(counts.chain) },
              { label: "State law", value: String(counts.law) },
            ]}
          />
        </PageHeader>
        <p className="method-note">
          <Link href="/guides/california-free-air-law/">California free-air law</Link>
          {" · "}
          <Link href="/guides/connecticut-free-air-law/">Connecticut free-air law</Link>
          {" · "}
          <Link href="/about/">How a status is chosen</Link>
        </p>
        <div className="state-grid">
          {pages.map((entry) => (
            <Link key={entry.state.slug} href={`/states/${entry.state.slug}/free/`} className="state-card">
              <strong>{entry.state.name}</strong>
              <span>{entry.locations.length} free-air places</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
