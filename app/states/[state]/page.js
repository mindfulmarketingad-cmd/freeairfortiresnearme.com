import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import PageHeader from "../../../components/PageHeader";
import StatRow from "../../../components/StatRow";
import StatusBreakdown from "../../../components/StatusBreakdown";
import { cityList, getState, indexable, itemListSchema, kindCounts, states } from "../../../lib/catalog";
import { chainsIn, directorySummary, directoryTitle, getFreeState, placePath, regionForCode } from "../../../lib/directory";
import { displayAddress, displayName, hoursSummary, kindLabel, plural, sentenceJoin } from "../../../lib/format";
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
          lede={`${directorySummary(state.locations, state.name)} They are spread across ${plural(cities.length, "city", "cities")}: ${[
            kinds.gas ? plural(kinds.gas, "gas station", "gas stations") : "",
            kinds.tire ? plural(kinds.tire, "tire shop", "tire shops") : "",
            kinds.other ? plural(kinds.other, "other stop", "other stops") : "",
          ].filter(Boolean).join(", ").replace(/, ([^,]+)$/, ", and $1")}.${law}`}
        >
          <StatRow
            items={[
              { label: "Places", value: state.locations.length.toLocaleString("en-US") },
              { label: "Cities", value: cities.length.toLocaleString("en-US") },
              { label: "Gas stations", value: kinds.gas.toLocaleString("en-US") },
              { label: "Tire shops", value: kinds.tire.toLocaleString("en-US") },
            ]}
          />
        </PageHeader>
        <div className="split-note">
          <StatusBreakdown list={state.locations} />
          <div className="method-note">
            <p>
              {region ? <><Link href={`/regions/${region.slug}/`}>{region.name} region</Link>. </> : null}
              {free ? <><Link href={`/states/${state.slug}/free/`}>Free locations in {state.name}</Link>. </> : null}
              {state.code === "CA" ? <><Link href="/guides/california-free-air-law/">California free-air law</Link>. </> : null}
              {state.code === "CT" ? <><Link href="/guides/connecticut-free-air-law/">Connecticut free-air law</Link>. </> : null}
              <Link href="/map/">Open the map</Link>.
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
        <AdSlot />
        <nav className="city-jump" aria-label="Cities">
          {cities.map((city) => (
            <a key={city.slug} href={`#${city.slug}`}>
              {city.name} ({city.locations.length})
            </a>
          ))}
        </nav>
        {cities.map((city, index) => (
          <section key={city.slug} className="city-group" id={city.slug}>
            <h2>
              <Link href={`/states/${state.slug}/${city.slug}/`}>{city.name}</Link>
              <span>{city.locations.length}</span>
            </h2>
            <ul className="search-results">
              {city.locations.map((loc) => (
                <li key={loc.id} id={`p-${loc.id}`}>
                  <Link href={placePath(loc)}>
                    <strong>{displayName(loc.name)}</strong>
                    <span>
                      {kindLabel(loc.kind)}
                      {loc.address ? ` · ${displayAddress(loc.address)}` : ""}
                      {loc.postalCode ? ` ${loc.postalCode}` : ""}
                      {hoursSummary(loc.hours) ? ` · ${hoursSummary(loc.hours)}` : ""}
                    </span>
                  </Link>
                  {loc.status === "CLOSED_TEMPORARILY" ? <b>Temporarily closed</b> : null}
                </li>
              ))}
            </ul>
            {index === 1 || (index > 0 && index % 4 === 0) ? <AdSlot /> : null}
          </section>
        ))}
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
