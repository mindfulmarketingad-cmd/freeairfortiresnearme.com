import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import PageHeader from "../../components/PageHeader";
import StatRow from "../../components/StatRow";
import { directoryYear, freeIn, freeStatePages, statusCounts } from "../../lib/directory";
import { locations } from "../../lib/catalog";
import { LAST_CHECKED, pageMeta } from "../../lib/site";

const title = `Free Air For Tires ${directoryYear()} Updated`;

export const metadata = pageMeta({
  title,
  description: `Places where the listing says the air is free, the chain publishes a free pressure check, or California or Connecticut law requires it. Updated ${LAST_CHECKED}.`,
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
          lede="These places are here because their own text says the air is free, the chain publishes a free pressure check, or California or Connecticut law requires free air at a public fuel stop. Tire shops and unconfirmed places stay on the state and city pages, with their own labels."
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
          {" · "}
          <Link href="/research/free-tire-air-report/">Free tire air data report</Link>
        </p>
        <div className="state-grid">
          {pages.map((entry) => (
            <Link key={entry.state.slug} href={`/states/${entry.state.slug}/free/`} className="state-card">
              <strong>{entry.state.name}</strong>
              <span>{entry.locations.length} free locations</span>
            </Link>
          ))}
        </div>
        <h2>All listings by state</h2>
        <nav className="city-jump" aria-label="States">
          {pages.map((entry) => (
            <Link key={entry.state.slug} href={`/states/${entry.state.slug}/`}>{entry.state.name}</Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
