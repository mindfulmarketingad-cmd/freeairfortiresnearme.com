import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import PageHeader from "../../../components/PageHeader";
import StateListing from "../../../components/StateListing";
import StatusBreakdown from "../../../components/StatusBreakdown";
import { cityList, getState, indexable, itemListSchema, kindCounts, states } from "../../../lib/catalog";
import { chainsIn, directorySummary, directoryTitle, getFreeState, placePath, regionForCode, regionStates, zipPages } from "../../../lib/directory";
import { guides } from "../../../lib/guides";
import { affiliatePosts } from "../../../lib/blog-affiliate";
import { displayAddress, displayName, hoursSummary, plural, sentenceJoin } from "../../../lib/format";
import { LAST_CHECKED, pageMeta, SITE } from "../../../lib/site";

export function generateStaticParams() {
  return states.map((state) => ({ state: state.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { state: stateSlug } = await params;
  const state = getState(stateSlug);
  if (!state) return {};
  const top = cityList(state)
    .slice(0, 3)
    .map((city) => city.name)
    .join(", ");
  const description = sentenceJoin([
    `${state.locations.length.toLocaleString("en-US")} places for tire air in ${state.name}, including ${top}`,
    `Updated ${LAST_CHECKED}`,
  ]);
  return pageMeta({
    title: directoryTitle(state.name),
    description,
    path: `/states/${state.slug}/`,
    index: indexable(state.locations.length),
  });
}

export default async function StatePage({ params }) {
  const { state: stateSlug } = await params;
  const state = getState(stateSlug);
  if (!state) notFound();
  const cities = cityList(state);
  const kinds = kindCounts(state.locations);
  const path = `/states/${state.slug}/`;
  const region = regionForCode(state.code);
  const free = getFreeState(state.slug);
  const chains = chainsIn(state.locations);
  const neighbors = region ? regionStates(region).filter((item) => item.slug !== state.slug) : [];
  const zips = zipPages.filter((entry) => entry.locations.some((loc) => loc.stateSlug === state.slug));
  const stateGuides = guides.filter((guide) => {
    if (guide.slug === "california-free-air-law") return state.code === "CA";
    if (guide.slug === "connecticut-free-air-law") return state.code === "CT";
    return true;
  });
  const law =
    state.code === "CA"
      ? " Public service stations here must offer free air to customers who buy fuel."
      : state.code === "CT"
        ? " Licensed fuel retailers here must offer a free public air compressor during open hours."
        : "";

  const items = state.locations.map((loc) => ({
    id: loc.id,
    name: displayName(loc.name),
    address: loc.address ? displayAddress(loc.address) : "",
    city: loc.city,
    citySlug: loc.citySlug,
    stateCode: loc.stateCode,
    postalCode: loc.postalCode || "",
    kind: loc.kind,
    status: loc.airStatus || "unconfirmed",
    rating: loc.rating || null,
    reviews: loc.reviews || null,
    hours: hoursSummary(loc.hours),
    phone: loc.phone || "",
    lat: loc.lat,
    lng: loc.lng,
    path: placePath(loc),
    chain: loc.chain || "",
    closed: loc.status === "CLOSED_TEMPORARILY",
  }));
  const cityOptions = cities.map((city) => ({ slug: city.slug, name: city.name, count: city.locations.length }));
  const kindLine = [
    kinds.gas ? plural(kinds.gas, "gas station", "gas stations") : "",
    kinds.tire ? plural(kinds.tire, "tire shop", "tire shops") : "",
    kinds.other ? plural(kinds.other, "other stop", "other stops") : "",
  ].filter(Boolean).join(", ").replace(/, ([^,]+)$/, ", and $1");

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/states/", label: "States" },
            { href: path, label: state.name },
          ]}
        />
        <PageHeader
          kicker={region ? region.name : state.code}
          title={directoryTitle(state.name)}
          lede={`${directorySummary(state.locations, state.name)} Across ${plural(cities.length, "city", "cities")}: ${kindLine}.${law} Filter by city, chain, type, or air, use your location to put the nearest places first, or switch to the map.`}
        />
        <StateListing items={items} cities={cityOptions} stateName={state.name} />
        <AdSlot />
        <div className="split-note">
          <div>
            <h2>Labels in {state.name}</h2>
            <StatusBreakdown list={state.locations} />
            <p><Link href="/map/#colors">What each label means</Link></p>
          </div>
          <div>
            <h2>{state.name} at a glance</h2>
            <ul className="link-list">
              {free ? (
                <li><Link href={`/states/${state.slug}/free/`}>Free air in {state.name}</Link><span>{free.locations.length}</span></li>
              ) : null}
              {region ? (
                <li><Link href={`/regions/${region.slug}/`}>{region.name} region</Link><span>{neighbors.length + 1} states</span></li>
              ) : null}
              <li><Link href={`/map/?q=${encodeURIComponent(state.name)}`}>{state.name} on the map</Link><span>{state.locations.length}</span></li>
              <li><Link href="/states/">All states</Link><span>Index</span></li>
            </ul>
          </div>
        </div>
        <section className="related-block">
          <h2>Cities in {state.name}</h2>
          <nav className="city-jump" aria-label={`Cities in ${state.name}`}>
            {cities.map((city) => (
              <Link key={city.slug} href={`/states/${state.slug}/${city.slug}/`}>
                {city.name} ({city.locations.length})
              </Link>
            ))}
          </nav>
        </section>
        {chains.length ? (
          <section className="related-block">
            <h2>Chains in {state.name}</h2>
            <nav className="city-jump" aria-label={`Chains in ${state.name}`}>
              {chains.map((chain) => (
                <Link key={chain.id} href={`/chains/${chain.id}/`}>{chain.name} ({chain.count})</Link>
              ))}
            </nav>
          </section>
        ) : null}
        {zips.length ? (
          <section className="related-block">
            <h2>ZIP codes in {state.name}</h2>
            <nav className="city-jump" aria-label={`ZIP codes in ${state.name}`}>
              {zips.map((entry) => (
                <Link key={entry.zip} href={`/zips/${entry.zip}/`}>ZIP {entry.zip} ({entry.locations.length})</Link>
              ))}
            </nav>
          </section>
        ) : null}
        {neighbors.length ? (
          <section className="related-block">
            <h2>Nearby states</h2>
            <nav className="city-jump" aria-label={`States near ${state.name}`}>
              {neighbors.map((item) => (
                <Link key={item.slug} href={`/states/${item.slug}/`}>{item.name} ({item.locations.length})</Link>
              ))}
            </nav>
          </section>
        ) : null}
        <section className="related-block">
          <h2>Guides for {state.name} drivers</h2>
          <nav className="city-jump" aria-label="Guides">
            {stateGuides.map((guide) => (
              <Link key={guide.slug} href={`/guides/${guide.slug}/`}>{guide.title}</Link>
            ))}
            {affiliatePosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}/`}>{post.title}</Link>
            ))}
          </nav>
        </section>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [itemListSchema(state.locations, `${SITE}${path}`)],
          }}
        />
      </div>
    </article>
  );
}
