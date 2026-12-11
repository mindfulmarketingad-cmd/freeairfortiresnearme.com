import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import PageHeader from "../../../components/PageHeader";
import StateListing from "../../../components/StateListing";
import StatusBreakdown from "../../../components/StatusBreakdown";
import { cityList, getState, indexable, itemListSchema, kindCounts, states } from "../../../lib/catalog";
import { chainsIn, directorySummary, directoryTitle, getFreeState, placePath, regionForCode } from "../../../lib/directory";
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
          lede={`${directorySummary(state.locations, state.name)} Across ${plural(cities.length, "city", "cities")}: ${kindLine}.${law} Filter the list by city, label, or type, or switch to the map.`}
        />
        <StateListing items={items} cities={cityOptions} stateName={state.name} />
        <AdSlot />
        <div className="split-note">
          <div>
            <h2>Labels in {state.name}</h2>
            <StatusBreakdown list={state.locations} />
            <p><Link href="/map/#colors">What each label means</Link></p>
          </div>
          <div className="method-note">
            <p>
              {region ? <><Link href={`/regions/${region.slug}/`}>{region.name} region</Link>. </> : null}
              {free ? <><Link href={`/states/${state.slug}/free/`}>Free locations in {state.name}</Link>. </> : null}
              {state.code === "CA" ? <><Link href="/guides/california-free-air-law/">California free-air law</Link>. </> : null}
              {state.code === "CT" ? <><Link href="/guides/connecticut-free-air-law/">Connecticut free-air law</Link>. </> : null}
              <Link href="/map/">Open the full map</Link>.
            </p>
            {chains.length ? (
              <p>
                Chains listed here:{" "}
                {chains.map((chain, index) => (
                  <span key={chain.id}>
                    {index ? ", " : ""}
                    <Link href={`/chains/${chain.id}/`}>{chain.name}</Link> ({chain.count})
                  </span>
                ))}
                .
              </p>
            ) : null}
          </div>
        </div>
        <h2>Cities in {state.name}</h2>
        <nav className="city-jump" aria-label="Cities">
          {cities.map((city) => (
            <Link key={city.slug} href={`/states/${state.slug}/${city.slug}/`}>
              {city.name} ({city.locations.length})
            </Link>
          ))}
        </nav>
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
