import Link from "next/link";
import AdSlot from "../components/AdSlot";
import AirMap from "../components/AirMap";
import JsonLd from "../components/JsonLd";
import { brandList, cityList, states } from "../lib/catalog";
import { coveragePhrase, REGIONS, regionLocations } from "../lib/directory";
import { guides } from "../lib/guides";
import { SITE, SITE_NAME } from "../lib/site";

const title = "Free Air for Tires Near Me | Find a Free Tire Pump";
const description =
  "Free air for tires near me. A map of gas stations with free air, tire shops that top off pressure, and the places a Google Maps export lists for free tire air.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: SITE_NAME, type: "website" },
};

const faqs = [
  {
    q: "Where can I get free air for my tires?",
    a: "Use the map. It starts on the whole country. Search a ZIP code or city, or use your location, and the list on the right follows the area you are looking at. In California and Connecticut, public fuel retailers also have a legal duty to provide air.",
  },
  {
    q: "Do gas stations have to offer free air?",
    a: "There is no nationwide rule. California requires public service stations to provide free air to customers who buy fuel. Connecticut requires licensed fuel retailers to provide a free public compressor during open hours. Elsewhere it depends on the station or the chain.",
  },
  {
    q: "Why does the air machine ask for quarters?",
    a: "Outside those two states, a paid compressor is legal. Ask the cashier before you pay. In California and Connecticut, the statute still requires free air for the people it covers.",
  },
];

export default function HomePage() {
  const featured = states.slice(0, 12);
  const brands = brandList();
  const popular = states
    .flatMap((state) => cityList(state))
    .sort((a, b) => b.locations.length - a.locations.length)
    .slice(0, 12);
  const total = states.reduce((sum, state) => sum + state.locations.length, 0);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE,
        logo: `${SITE}/icon-512.png`,
        email: "hello@freeairfortiresnearme.com",
      },
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE}/map/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };

  return (
    <>
      <link rel="preload" href="/data/map.json" as="fetch" crossOrigin="anonymous" />
      <JsonLd data={schema} />
      <section className="map-stage" id="map">
        <AirMap heading="Free air for tires near me" />
      </section>
      <section className="section">
        <div className="wrap prose">
          <p className="lede">
            {total.toLocaleString("en-US")} places across {coveragePhrase()}, from a Google Maps export for free
            tire air and free air for tires. The map is the way to find free air near me: search a ZIP code or use
            your location, then read the note on the place before you cross town. A listing is the export row plus a
            status, not a promise that the hose works today.
          </p>
          <AdSlot />
        </div>
      </section>
      <section className="section section-paper">
        <div className="wrap">
          <h2>By region</h2>
          <div className="state-grid">
            {REGIONS.map((region) => {
              const count = regionLocations(region).length;
              if (!count) return null;
              return (
                <Link key={region.slug} href={`/regions/${region.slug}/`} className="state-card">
                  <strong>{region.name}</strong>
                  <span>{count.toLocaleString("en-US")} places</span>
                </Link>
              );
            })}
          </div>
          <h2>By state</h2>
          <p>The states with the most listings. <Link href="/states/">Every state</Link>.</p>
          <div className="state-grid">
            {featured.map((state) => (
              <Link key={state.slug} href={`/states/${state.slug}/`} className="state-card">
                <strong>{state.name}</strong>
                <span>{state.locations.length.toLocaleString("en-US")} places</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Popular cities</h2>
          <div className="state-grid">
            {popular.map((city) => (
              <Link key={`${city.stateSlug}-${city.slug}`} href={`/states/${city.stateSlug}/${city.slug}/`} className="state-card">
                <strong>{city.name}</strong>
                <span>{city.stateCode} · {city.locations.length} places</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-paper">
        <div className="wrap">
          <h2>By chain</h2>
          <p>
            Brands that actually appear in this export. A chain page is not a full store locator.{" "}
            <Link href="/chains/">All chains</Link>.
          </p>
          <div className="card-grid">
            {brands.slice(0, 8).map((brand) => (
              <Link key={brand.id} href={`/chains/${brand.id}/`} className="text-card">
                <strong>{brand.name}</strong>
                <span>{brand.count} locations in this directory</span>
              </Link>
            ))}
          </div>
          <AdSlot />
          <h2>Guides</h2>
          <div className="guide-grid">
            {guides.map((guide) => (
              <Link key={guide.slug} href={`/guides/${guide.slug}/`} className="guide-card">
                <strong>{guide.title}</strong>
                <span>{guide.description}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <h2>Questions drivers ask</h2>
          {faqs.map((faq) => (
            <article key={faq.q} className="faq">
              <h3>{faq.q}</h3>
              <p>{faq.a}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
