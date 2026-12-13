import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../../components/AdSlot";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import JsonLd from "../../../../components/JsonLd";
import ListingCard from "../../../../components/ListingCard";
import PageHeader from "../../../../components/PageHeader";
import StatRow from "../../../../components/StatRow";
import { allCities, cityList, getCity, getState, indexable, itemListSchema, kindCounts, nearbyCities } from "../../../../lib/catalog";
import { chainsIn, directorySummary, directoryTitle, freeFirst, hasZipPage, isOpen24h, regionForCode, getFreeState } from "../../../../lib/directory";
import { getCityGuide } from "../../../../lib/city-guides";
import { displayName, formatChecked, sentenceJoin } from "../../../../lib/format";
import { LAST_CHECKED, pageMeta, SITE } from "../../../../lib/site";

export function generateStaticParams() {
  return allCities().map((city) => ({ state: city.stateSlug, city: city.slug }));
}

export const dynamicParams = false;

const DEFAULT_GUIDE_LINKS = [
  { href: "/chains/discount-tire/", label: "Discount Tire free air policy" },
  { href: "/guides/free-tire-pressure-check/", label: "Where to get a free pressure check" },
  { href: "/guides/correct-tire-pressure/", label: "Correct tire pressure" },
];

export async function generateMetadata({ params }) {
  const { state: stateSlug, city: citySlug } = await params;
  const city = getCity(stateSlug, citySlug);
  if (!city) return {};
  const guide = getCityGuide(stateSlug, citySlug);
  const first = freeFirst(city.locations)[0];
  const sample = first?.name ? displayName(first.name) : "";
  const title = guide ? guide.title(city) : directoryTitle(`${city.name}, ${city.stateCode}`);
  const description = guide
    ? guide.description(city)
    : sentenceJoin([
        `${city.locations.length.toLocaleString("en-US")} places for tire air in ${city.name}, ${city.stateCode}${sample ? `, including ${sample}` : ""}`,
        `Updated ${LAST_CHECKED}`,
      ]);
  const meta = pageMeta({
    title,
    description,
    path: `/states/${city.stateSlug}/${city.slug}/`,
    index: indexable(city.locations.length),
  });
  return meta;
}

export default async function CityPage({ params }) {
  const { state: stateSlug, city: citySlug } = await params;
  const city = getCity(stateSlug, citySlug);
  const state = getState(stateSlug);
  if (!city || !state) notFound();
  const kinds = kindCounts(city.locations);
  const ordered = freeFirst(city.locations);
  const allDay = ordered.filter(isOpen24h);
  const guide = getCityGuide(stateSlug, citySlug);
  const local = guide ? guide.build(city) : null;
  const path = `/states/${city.stateSlug}/${city.slug}/`;
  const nearby = cityList(state).filter((item) => item.slug !== city.slug).slice(0, 8);
  const around = nearbyCities(city, 40, 8);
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
        {local ? (
          <div className="prose city-guide">
            <p className="method-note">Local guide updated {formatChecked(guide.updated)}.</p>
            {local.sections.map((section) => (
              <section key={section.h}>
                <h2>{section.h}</h2>
                {section.p.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
            <p>
              {(guide.links || DEFAULT_GUIDE_LINKS).map((item, index) => (
                <span key={item.href}>
                  {index ? " · " : ""}
                  <Link href={item.href}>{item.label}</Link>
                </span>
              ))}
            </p>
          </div>
        ) : null}
        {allDay.length ? (
          <>
            <h2 className="list-head">Open 24 hours in {city.name}</h2>
            <nav className="city-jump" aria-label={`Places open 24 hours in ${city.name}`}>
              {allDay.map((loc) => (
                <a key={loc.id} href={`#p-${loc.id}`}>{displayName(loc.name)}</a>
              ))}
            </nav>
          </>
        ) : null}
        <p className="method-note">Places with free air documented by the listing, a chain policy, or state law are listed first, then tire shops, then unconfirmed places.</p>
        <AdSlot />
        {ordered.slice(0, midpoint).map((loc) => (
          <ListingCard key={loc.id} loc={loc} />
        ))}
        {ordered.length > midpoint ? <AdSlot /> : null}
        {ordered.slice(midpoint).map((loc) => (
          <ListingCard key={loc.id} loc={loc} />
        ))}
        {local ? (
          <div className="prose">
            <h2>Common questions about tire air in {city.name}</h2>
            {local.faqs.map((item) => (
              <section key={item.q} className="faq">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </section>
            ))}
          </div>
        ) : null}
        {around.length ? (
          <>
            <h2 className="list-head">Cities near {city.name}</h2>
            <ul className="nearby-cities">
              {around.map((entry) => (
                <li key={`${entry.city.stateSlug}-${entry.city.slug}`}>
                  <Link href={`/states/${entry.city.stateSlug}/${entry.city.slug}/`}>
                    {entry.city.name}, {entry.city.stateCode}
                  </Link>
                  {" "}
                  <span className="nearby-meta">
                    {Math.max(1, Math.round(entry.miles))} mi · {entry.city.locations.length} {entry.city.locations.length === 1 ? "place" : "places"}
                    {entry.free ? `, ${entry.free} documented free` : ""}
                  </span>
                </li>
              ))}
            </ul>
            <p className="method-note">Distances are straight-line miles between city centers in this directory, across state lines.</p>
          </>
        ) : null}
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
            "@graph": [
              itemListSchema(ordered, `${SITE}${path}`),
              ...(local
                ? [
                    {
                      "@type": "FAQPage",
                      mainEntity: local.faqs.map((item) => ({
                        "@type": "Question",
                        name: item.q,
                        acceptedAnswer: { "@type": "Answer", text: item.a },
                      })),
                    },
                  ]
                : []),
            ],
          }}
        />
      </div>
    </article>
  );
}
