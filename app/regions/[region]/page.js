import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import PageHeader from "../../../components/PageHeader";
import StatRow from "../../../components/StatRow";
import StatusBreakdown from "../../../components/StatusBreakdown";
import { cityList, kindCounts } from "../../../lib/catalog";
import {
  chainsIn,
  regionTitle,
  freeIn,
  regionLocations,
  REGIONS,
  regionStates,
  regionIntro,
} from "../../../lib/directory";
import { sentenceJoin } from "../../../lib/format";
import { LAST_CHECKED, pageMeta, SITE } from "../../../lib/site";

export function generateStaticParams() {
  return REGIONS.filter((region) => regionLocations(region).length > 0).map((region) => ({ region: region.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { region: slug } = await params;
  const region = REGIONS.find((item) => item.slug === slug);
  if (!region) return {};
  const list = regionLocations(region);
  if (!list.length) return {};
  const title = regionTitle(region.name);
  return pageMeta({
    title,
    description: sentenceJoin([
      `${list.length.toLocaleString("en-US")} places in the ${region.name}, covering ${region.covers}`,
      `Updated ${LAST_CHECKED}`,
    ]),
    path: `/regions/${region.slug}/`,
  });
}

export default async function RegionPage({ params }) {
  const { region: slug } = await params;
  const region = REGIONS.find((item) => item.slug === slug);
  if (!region) notFound();
  const covered = regionStates(region);
  const list = regionLocations(region);
  if (!list.length) notFound();
  const kinds = kindCounts(list);
  const cities = covered
    .flatMap((state) => cityList(state))
    .sort((a, b) => b.locations.length - a.locations.length)
    .slice(0, 12);
  const chains = chainsIn(list).slice(0, 8);
  const title = regionTitle(region.name);
  const path = `/regions/${region.slug}/`;

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/regions/", label: "Regions" },
            { href: path, label: region.name },
          ]}
        />
        <PageHeader kicker="US region" title={title} lede={regionIntro(region, list)}>
          <StatRow
            items={[
              { label: "Places", value: list.length.toLocaleString("en-US") },
              { label: "States", value: String(covered.length) },
              { label: "Free-air marks", value: freeIn(list).length.toLocaleString("en-US") },
              { label: "Tire shops", value: kinds.tire.toLocaleString("en-US") },
            ]}
          />
        </PageHeader>
        <div className="split-note">
          <StatusBreakdown list={list} />
          <div className="method-note">
            <p>
              A free-air mark means the place’s own text says the air is free, the chain publishes a free-air policy, or
              the stop is a public fuel retailer in California or Connecticut. Tire shops are counted on their own,
              because staff usually check pressure during store hours. Other places stay unconfirmed until one of those
              things is true.
            </p>
            <p>
              <Link href="/states/">All states</Link>
              {" · "}
              <Link href="/free-air/">Free-air places</Link>
              {" · "}
              <Link href="/map/">Map</Link>
            </p>
          </div>
        </div>
        <h2>States in the {region.name}</h2>
        <div className="state-grid">
          {covered.map((state) => (
            <Link key={state.slug} href={`/states/${state.slug}/`} className="state-card">
              <strong>{state.name}</strong>
              <span>{state.locations.length.toLocaleString("en-US")} places</span>
            </Link>
          ))}
        </div>
        <AdSlot />
        <h2>Cities with the most listings</h2>
        <div className="state-grid">
          {cities.map((city) => (
            <Link key={`${city.stateSlug}-${city.slug}`} href={`/states/${city.stateSlug}/${city.slug}/`} className="state-card">
              <strong>{city.name}</strong>
              <span>{city.stateCode} · {city.locations.length} places</span>
            </Link>
          ))}
        </div>
        {chains.length ? (
          <>
            <h2>Chains in this region</h2>
            <div className="city-jump">
              {chains.map((chain) => (
                <Link key={chain.id} href={`/chains/${chain.id}/`}>
                  {chain.name} ({chain.count})
                </Link>
              ))}
            </div>
          </>
        ) : null}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: title,
            url: `${SITE}${path}`,
            numberOfItems: covered.length,
            itemListElement: covered.map((state, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: state.name,
              url: `${SITE}/states/${state.slug}/`,
            })),
          }}
        />
      </div>
    </article>
  );
}
