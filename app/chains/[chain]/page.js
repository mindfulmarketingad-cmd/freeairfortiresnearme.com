import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import ListingCard from "../../../components/ListingCard";
import { brandList, indexable, itemListSchema } from "../../../lib/catalog";
import { getChain } from "../../../lib/chains";
import PageHeader from "../../../components/PageHeader";
import { directoryYear } from "../../../lib/directory";
import { LAST_CHECKED, pageMeta, SITE } from "../../../lib/site";

export function generateStaticParams() {
  return brandList().map((brand) => ({ chain: brand.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { chain: slug } = await params;
  const brand = brandList().find((item) => item.id === slug);
  if (!brand) return {};
  const policy = getChain(slug);
  const title = `Free Air For Tires at ${brand.name} ${directoryYear()} Updated`;
  const description = policy
    ? `${title}. ${policy.description}`
    : `${title}. ${brand.count} ${brand.name} places from the Google Maps free-air export, grouped by state. Not a company-wide policy.`;
  return pageMeta({
    title,
    description,
    path: `/chains/${brand.id}/`,
    index: indexable(brand.count),
  });
}

export default async function ChainPage({ params }) {
  const { chain: slug } = await params;
  const brand = brandList().find((item) => item.id === slug);
  if (!brand) notFound();
  const policy = getChain(slug);
  const byState = new Map();
  for (const loc of brand.locations) {
    if (!byState.has(loc.stateSlug)) byState.set(loc.stateSlug, { name: loc.state, slug: loc.stateSlug, locations: [] });
    byState.get(loc.stateSlug).locations.push(loc);
  }
  const groups = [...byState.values()].sort((a, b) => b.locations.length - a.locations.length || a.name.localeCompare(b.name));
  const path = `/chains/${brand.id}/`;

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/chains/", label: "By chain" },
            { href: path, label: brand.name },
          ]}
        />
        <PageHeader
          kicker={`${brand.count} in this directory`}
          title={`Free Air For Tires at ${brand.name} ${directoryYear()} Updated`}
        >
          {policy ? <h2>{policy.title}</h2> : null}
        </PageHeader>
        <div className="prose">
          {policy ? (
            policy.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          ) : (
            <>
              <p>
                {brand.count} places named {brand.name} are in the Google Maps export for Free Tire Air and Free Air
                For Tires, checked {LAST_CHECKED}. The category is why they are listed. It is not a written promise
                from {brand.name} that every store has free air, and this is not the company’s full store list.
              </p>
              <p>
                On the map, public listings in California and Connecticut are marked as free by state law. Tire shops
                are marked separately because a shop will often check pressure during store hours. Other{" "}
                {brand.name} stops stay unconfirmed unless the listing text itself says the air is free.
              </p>
            </>
          )}
          <p>
            Locations are grouped by state. <Link href={`/states/`}>Browse every state</Link> for places that are not this brand.
          </p>
        </div>
        {policy ? (
          <>
            <h2>Sources</h2>
            <ul className="source-list">
              {policy.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} rel="noopener noreferrer">{source.label}</a>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <AdSlot />
        <h2>Locations by state</h2>
        {groups.map((group) => (
          <section key={group.slug} className="city-group">
            <h3>
              <Link href={`/states/${group.slug}/`}>{group.name}</Link>
              <span>{group.locations.length}</span>
            </h3>
            {group.locations.map((loc) => (
              <ListingCard key={loc.id} loc={loc} showCity />
            ))}
          </section>
        ))}
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [itemListSchema(brand.locations, `${SITE}${path}`)] }} />
      </div>
    </article>
  );
}
