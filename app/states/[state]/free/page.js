import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../../components/AdSlot";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import JsonLd from "../../../../components/JsonLd";
import PageHeader from "../../../../components/PageHeader";
import { itemListSchema } from "../../../../lib/catalog";
import { directoryTitle, freeStatePages, getFreeState, placePath, summarizeStatuses } from "../../../../lib/directory";
import { kindLabel } from "../../../../lib/format";
import { pageMeta, SITE } from "../../../../lib/site";

export function generateStaticParams() {
  return freeStatePages().map((entry) => ({ state: entry.state.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { state: slug } = await params;
  const entry = getFreeState(slug);
  if (!entry) return {};
  const title = directoryTitle(`${entry.state.name} free air`);
  return pageMeta({
    title,
    description: `${title}. ${entry.locations.length} places with free air in the listing text, a chain policy, or state law. ${summarizeStatuses(entry.locations)}.`,
    path: `/states/${entry.state.slug}/free/`,
  });
}

export default async function FreeStatePage({ params }) {
  const { state: slug } = await params;
  const entry = getFreeState(slug);
  if (!entry) notFound();
  const { state, locations: list } = entry;
  const title = directoryTitle(`${state.name} free air`);
  const path = `/states/${state.slug}/free/`;
  const cities = new Map();
  for (const loc of list) {
    if (!cities.has(loc.citySlug)) cities.set(loc.citySlug, { name: loc.city, slug: loc.citySlug, locations: [] });
    cities.get(loc.citySlug).locations.push(loc);
  }
  const groups = [...cities.values()].sort((a, b) => b.locations.length - a.locations.length || a.name.localeCompare(b.name));

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/free-air/", label: "Free air" },
            { href: `/states/${state.slug}/`, label: state.name },
            { href: path, label: "Free air" },
          ]}
        />
        <PageHeader
          kicker={state.name}
          title={title}
          lede={`${list.length} places in ${state.name} are marked free by listing text, a published chain policy, or state law. ${summarizeStatuses(list)}. Tire shops without one of those signals are on the main state page.`}
        />
        <p className="method-note">
          <Link href={`/states/${state.slug}/`}>All {state.name} listings</Link>
          {state.code === "CA" ? <> · <Link href="/guides/california-free-air-law/">California law</Link></> : null}
          {state.code === "CT" ? <> · <Link href="/guides/connecticut-free-air-law/">Connecticut law</Link></> : null}
        </p>
        <AdSlot />
        {groups.map((city) => (
          <section key={city.slug} className="city-group">
            <h2>
              <Link href={`/states/${state.slug}/${city.slug}/`}>{city.name}</Link>
              <span>{city.locations.length}</span>
            </h2>
            <ul className="search-results">
              {city.locations.map((loc) => (
                <li key={loc.id}>
                  <Link href={placePath(loc)}>
                    <strong>{loc.name}</strong>
                    <span>
                      {kindLabel(loc.kind)}
                      {loc.address ? ` · ${loc.address}` : ""}
                      {loc.postalCode ? ` ${loc.postalCode}` : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [itemListSchema(list, `${SITE}${path}`)] }} />
      </div>
    </article>
  );
}
