import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import ListingCard from "../../../components/ListingCard";
import PageHeader from "../../../components/PageHeader";
import StatRow from "../../../components/StatRow";
import { itemListSchema, kindCounts } from "../../../lib/catalog";
import { directorySummary, directoryTitle, getZip, zipPages } from "../../../lib/directory";
import { LAST_CHECKED, pageMeta, SITE } from "../../../lib/site";

export function generateStaticParams() {
  return zipPages.map((entry) => ({ zip: entry.zip }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { zip } = await params;
  const entry = getZip(zip);
  if (!entry) return {};
  const sample = entry.locations[0];
  const title = directoryTitle(`ZIP ${entry.zip}`);
  const near = sample ? ` near ${sample.city}, ${sample.stateCode}` : "";
  return pageMeta({
    title,
    description: `${entry.locations.length.toLocaleString("en-US")} places for tire air in ZIP ${entry.zip}${near}. Updated ${LAST_CHECKED}.`,
    path: `/zips/${entry.zip}/`,
  });
}

export default async function ZipPage({ params }) {
  const { zip } = await params;
  const entry = getZip(zip);
  if (!entry) notFound();
  const kinds = kindCounts(entry.locations);
  const cities = [...new Map(entry.locations.map((loc) => [`${loc.stateSlug}/${loc.citySlug}`, loc])).values()];
  const title = directoryTitle(`ZIP ${entry.zip}`);
  const path = `/zips/${entry.zip}/`;

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/zips/", label: "ZIP codes" },
            { href: path, label: entry.zip },
          ]}
        />
        <PageHeader
          kicker="ZIP code"
          title={title}
          lede={directorySummary(entry.locations, `ZIP ${entry.zip}`)}
        >
          <StatRow
            items={[
              { label: "Places", value: String(entry.locations.length) },
              { label: "Cities", value: String(cities.length) },
              { label: "Tire shops", value: String(kinds.tire) },
            ]}
          />
        </PageHeader>
        <p className="method-note">
          {[...new Map(entry.locations.map((loc) => [loc.stateSlug, loc])).values()].map((loc, index) => (
            <span key={loc.stateSlug}>
              {index ? " · " : ""}
              <Link href={`/states/${loc.stateSlug}/`}>Free air in {loc.state}</Link>
            </span>
          ))}
        </p>
        {cities.length ? (
          <nav className="city-jump" aria-label="Cities in this ZIP">
            {cities.map((loc) => (
              <Link key={`${loc.stateSlug}-${loc.citySlug}`} href={`/states/${loc.stateSlug}/${loc.citySlug}/`}>
                {loc.city}, {loc.stateCode}
              </Link>
            ))}
          </nav>
        ) : null}
        <AdSlot />
        {entry.locations.map((loc) => (
          <ListingCard key={loc.id} loc={loc} showCity />
        ))}
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [itemListSchema(entry.locations, `${SITE}${path}`)] }} />
      </div>
    </article>
  );
}
