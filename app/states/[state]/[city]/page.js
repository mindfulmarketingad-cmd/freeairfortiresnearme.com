import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../../components/AdSlot";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import JsonLd from "../../../../components/JsonLd";
import ListingCard from "../../../../components/ListingCard";
import PageHeader from "../../../../components/PageHeader";
import StatRow from "../../../../components/StatRow";
import { allCities, cityList, getCity, getState, indexable, itemListSchema, kindCounts } from "../../../../lib/catalog";
import { chainsIn, directorySummary, directoryTitle, hasZipPage, regionForCode, getFreeState } from "../../../../lib/directory";
import { displayName, sentenceJoin } from "../../../../lib/format";
import { LAST_CHECKED, pageMeta, SITE } from "../../../../lib/site";

export function generateStaticParams() {
  return allCities().map((city) => ({ state: city.stateSlug, city: city.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { state: stateSlug, city: citySlug } = await params;
  const city = getCity(stateSlug, citySlug);
  if (!city) return {};
  const sample = city.locations[0]?.name ? displayName(city.locations[0].name) : "";
  const title = directoryTitle(`${city.name}, ${city.stateCode}`);
  const description = sentenceJoin([
    `${city.locations.length.toLocaleString("en-US")} places for tire air in ${city.name}, ${city.stateCode}${sample ? `, including ${sample}` : ""}`,
    `Updated ${LAST_CHECKED}`,
  ]);
  return pageMeta({
    title,
    description,
    path: `/states/${city.stateSlug}/${city.slug}/`,
    index: indexable(city.locations.length),
  });
}

export default async function CityPage({ params }) {
  const { state: stateSlug, city: citySlug } = await params;
  const city = getCity(stateSlug, citySlug);
  const state = getState(stateSlug);
  if (!city || !state) notFound();
  const kinds = kindCounts(city.locations);
  const path = `/states/${city.stateSlug}/${city.slug}/`;
  const nearby = cityList(state).filter((item) => item.slug !== city.slug).slice(0, 8);
  const midpoint = Math.min(5, city.locations.length);
  const region = regionForCode(state.code);
  const chains = chainsIn(city.locations);
  const zips = [...new Set(city.locations.map((loc) => loc.postalCode).filter(hasZipPage))];

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/states/", label: "States" },
            { href: `/states/${state.slug}/`, label: state.name },
            { href: path, label: city.name },
          ]}
        />
        <PageHeader
          kicker={`${city.name}, ${state.name}`}
          title={directoryTitle(`${city.name}, ${city.stateCode}`)}
          lede={`${directorySummary(city.locations, city.name)} Call ahead if you are crossing town for a hose. Equipment goes out of service.`}
        >
          <StatRow
            items={[
              { label: "Places", value: String(city.locations.length) },
              { label: "Gas stations", value: String(kinds.gas) },
              { label: "Tire shops", value: String(kinds.tire) },
            ]}
          />
        </PageHeader>
        <p className="method-note">
          <Link href={`/states/${state.slug}/`}>All {state.name} listings</Link>
          {getFreeState(state.slug) ? <> · <Link href={`/states/${state.slug}/free/`}>Free air in {state.name}</Link></> : null}
          {region ? <> · <Link href={`/regions/${region.slug}/`}>{region.name}</Link></> : null}
          {" · "}
          <Link href="/guides/how-to-use-an-air-pump/">How to use the pump</Link>
          {state.code === "CA" ? <> · <Link href="/guides/california-free-air-law/">California law</Link></> : null}
          {state.code === "CT" ? <> · <Link href="/guides/connecticut-free-air-law/">Connecticut law</Link></> : null}
          {chains.length ? (
            <>
              . Chains here:{" "}
              {chains.map((chain, index) => (
                <span key={chain.id}>
                  {index ? ", " : ""}
                  <Link href={`/chains/${chain.id}/`}>{chain.name}</Link>
                </span>
              ))}
              .
            </>
          ) : "."}
        </p>
        {zips.length ? (
          <nav className="city-jump" aria-label="ZIP codes with their own page">
            {zips.map((zip) => (
              <Link key={zip} href={`/zips/${zip}/`}>ZIP {zip}</Link>
            ))}
          </nav>
        ) : null}
        <AdSlot />
        {city.locations.slice(0, midpoint).map((loc) => (
          <ListingCard key={loc.id} loc={loc} />
        ))}
        {city.locations.length > midpoint ? <AdSlot /> : null}
        {city.locations.slice(midpoint).map((loc) => (
          <ListingCard key={loc.id} loc={loc} />
        ))}
        {nearby.length ? (
          <>
            <h2>More cities in {state.name}</h2>
            <div className="city-jump">
              {nearby.map((item) => (
                <Link key={item.slug} href={`/states/${state.slug}/${item.slug}/`}>
                  {item.name} ({item.locations.length})
                </Link>
              ))}
            </div>
          </>
        ) : null}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [itemListSchema(city.locations, `${SITE}${path}`)],
          }}
        />
      </div>
    </article>
  );
}
