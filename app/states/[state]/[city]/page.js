import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../../components/AdSlot";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import JsonLd from "../../../../components/JsonLd";
import ListingCard from "../../../../components/ListingCard";
import { allCities, cityList, getCity, getState, indexable, itemListSchema, kindCounts } from "../../../../lib/catalog";
import { LAST_CHECKED, pageMeta, SITE } from "../../../../lib/site";

export function generateStaticParams() {
  return allCities().map((city) => ({ state: city.stateSlug, city: city.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { state: stateSlug, city: citySlug } = await params;
  const city = getCity(stateSlug, citySlug);
  if (!city) return {};
  const sample = city.locations[0]?.name;
  const description = `${city.locations.length} free-air ${city.locations.length === 1 ? "listing" : "listings"} in ${city.name}, ${city.stateName}${sample ? `, including ${sample}` : ""}. Checked ${LAST_CHECKED}.`;
  return pageMeta({
    title: `Free Air for Tires in ${city.name}, ${city.stateCode}`,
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
  const nearby = cityList(state).filter((item) => item.slug !== city.slug).slice(0, 6);
  const midpoint = Math.min(5, city.locations.length);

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
        <header className="page-head">
          <p className="kicker">{state.name}</p>
          <h1>Free air for tires in {city.name}, {state.name}</h1>
          <p className="lede">
            {city.locations.length} {city.locations.length === 1 ? "place" : "places"} in {city.name}: {kinds.gas} gas
            {kinds.gas === 1 ? " station" : " stations"}, {kinds.tire} tire {kinds.tire === 1 ? "shop" : "shops"}, and{" "}
            {kinds.other} other. Each card keeps the Google Maps category, the address, and the date it was checked
            ({LAST_CHECKED}). Call ahead if you are crossing town for a hose. Equipment goes out of service.
          </p>
        </header>
        <p>
          <Link href={`/states/${state.slug}/`}>All {state.name} listings</Link>
          {" · "}
          <Link href="/guides/how-to-use-an-air-pump/">How to use the pump</Link>
          {state.code === "CA" ? <> · <Link href="/guides/california-free-air-law/">California law</Link></> : null}
          {state.code === "CT" ? <> · <Link href="/guides/connecticut-free-air-law/">Connecticut law</Link></> : null}
        </p>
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
