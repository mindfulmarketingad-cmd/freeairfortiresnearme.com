import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { cityList, getState, indexable, itemListSchema, kindCounts, states } from "../../../lib/catalog";
import { hoursSummary, kindLabel } from "../../../lib/format";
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
  const description = `${state.locations.length} places for free tire air in ${state.name}, including ${top}. Addresses, hours, and sources checked ${LAST_CHECKED}.`;
  return pageMeta({
    title: `Free Air for Tires in ${state.name}`,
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
        <header className="page-head">
          <p className="kicker">{state.code}</p>
          <h1>Free air for tires in {state.name}</h1>
          <p className="lede">
            {state.locations.length} open places in {cities.length} {cities.length === 1 ? "city" : "cities"}:
            {" "}
            {kinds.gas} gas stations, {kinds.tire} tire shops, and {kinds.other} other listings.
            {law} Listings were checked {LAST_CHECKED}. A short city list is still here for drivers, and it is kept
            out of the public sitemap when it has fewer than three places.
          </p>
        </header>
        {state.code === "CA" ? <p><Link href="/guides/california-free-air-law/">Read the California free-air law</Link></p> : null}
        {state.code === "CT" ? <p><Link href="/guides/connecticut-free-air-law/">Read the Connecticut free-air law</Link></p> : null}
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
                  <Link href={`/states/${state.slug}/${city.slug}/#p-${loc.id}`}>
                    <strong>{loc.name}</strong>
                    <span>
                      {kindLabel(loc.kind)}
                      {loc.address ? ` · ${loc.address}` : ""}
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
