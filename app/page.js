import Link from "next/link";
import AdSlot from "../components/AdSlot";
import AirMap from "../components/AirMap";
import JsonLd from "../components/JsonLd";
import SearchPanel from "../components/SearchPanel";
import { AIR_STATUS } from "../lib/brands";
import { brandList, cityList, states } from "../lib/catalog";
import { coveragePhrase, REGIONS, regionLocations } from "../lib/directory";
import { guides } from "../lib/guides";
import { posts } from "../lib/blog";
import { LAST_CHECKED, SITE, SITE_NAME } from "../lib/site";

const title = "Free Air for Tires Near Me | Find a Free Tire Pump";
const description =
  "Free air for tires near me. Search a ZIP code or city, or browse by region, state, chain, and ZIP. Gas stations, tire shops, and the label on each place.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary", title, description },
};

const faqs = [
  {
    q: "Where can I get free air for my tires?",
    a: "Search a ZIP code or city, or open the map and use your location. The list follows the area you are looking at. In California and Connecticut, public fuel retailers also have a legal duty to provide air.",
  },
  {
    q: "Do gas stations have to offer free air?",
    a: "There is no nationwide rule. California requires public service stations to provide free air to customers who buy fuel. Connecticut requires licensed fuel retailers to provide a free public compressor during open hours. Elsewhere it depends on the station or the chain.",
  },
  {
    q: "Is the air pump at a gas station free?",
    a: "Sometimes. QuikTrip store pages list Free Air, Stewart’s Shops says its gas shops have free air with no purchase, and Costco runs a members’ self-inflation station. California and Connecticut require it at fuel stations. Elsewhere it is each station’s choice, so ask inside before you pay.",
  },
  {
    q: "Why does the air machine ask for quarters?",
    a: "Outside those two states, a paid compressor is legal. Ask the cashier before you pay. In California and Connecticut, the statute still requires free air for the people it covers.",
  },
];

// Dec 19, 2026: "free air for tires near me" is 566 impressions at position
// 7.8 and "air pump near me" 183 at 13.4 (Nov 19 to Dec 16), split between
// the www and http apex homepage. The page never said which chains publish
// free air. Wording follows the sources on the two guides linked below.
const FREE_WHERE = {
  "discount-tire": "Free pressure checks and top-offs at the store during open hours, also for tires bought elsewhere (America’s Tire in California).",
  "les-schwab": "Free pressure checks and top-offs at every location during open hours.",
  quiktrip: "Store pages list Free Air where the store offers it; every QuikTrip page we checked on December 11, 2026 did.",
  "stewarts": "Free air at every gas shop, no purchase required, per its gas pages.",
  costco: "A self-inflation station during gas-station hours, for members.",
};

const browse = [
  { href: "/regions/", title: "Regions", detail: "Northeast through the West" },
  { href: "/states/", title: "States", detail: "Every state with a listing" },
  { href: "/chains/", title: "Chains", detail: "Brands and their free-air policies" },
  { href: "/free-air/", title: "Free air", detail: "Confirmed, chain policy, or state law" },
  { href: "/zips/", title: "ZIP codes", detail: "Codes with several places" },
];

export default function HomePage() {
  const featured = states.slice(0, 12);
  const brands = brandList();
  const policyBrands = brands.filter((brand) => brand.policy && FREE_WHERE[brand.id]);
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
      <div className="home-flow">
        <section className="home-hero">
          <div className="wrap home-hero-grid">
            <div>
              <p className="kicker">United States directory</p>
              <h1>Free air for tires near me</h1>
              <p className="lede">
                {total.toLocaleString("en-US")} places across {coveragePhrase()} where a driver can look for air.
                Search a ZIP code or city, then read the label on the place before you drive.
              </p>
              <p className="updated-line">Updated {LAST_CHECKED}. Source: Google Maps.</p>
            </div>
            <SearchPanel />
          </div>
        </section>
        <section className="section section-tight home-browse">
          <div className="wrap">
            <h2>Browse the directory</h2>
            <nav className="browse-index" aria-label="Browse">
              {browse.map((item) => (
                <Link key={item.href} href={item.href}>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </Link>
              ))}
            </nav>
          </div>
        </section>
        <section className="section section-tight">
          <div className="wrap">
            <h2>Where tire air is usually free</h2>
            <p>
              Most air machines are run by the individual station, so a nearby pump can be free at one corner and
              coin-operated at the next. These are the places that put free air in writing:
            </p>
            <ul className="free-where">
              {policyBrands.map((brand) => (
                <li key={brand.id}>
                  <Link href={`/chains/${brand.id}/`}><strong>{brand.name}</strong></Link>{" "}
                  <span>{FREE_WHERE[brand.id]} {brand.count.toLocaleString("en-US")} {brand.count === 1 ? "store" : "stores"} in this directory.</span>
                </li>
              ))}
              <li>
                <strong>California and Connecticut fuel stations.</strong>{" "}
                <span>
                  California requires free air for customers who buy fuel. Connecticut requires licensed fuel retailers
                  to offer a free public compressor while open.
                </span>
              </li>
            </ul>
            <p>
              <Link href="/guides/gas-stations-with-free-air/">Gas stations with free air</Link>
              {" · "}
              <Link href="/guides/free-tire-pressure-check/">Where to get a free pressure check</Link>
              {" · "}
              <Link href="/free-air/">Every place labeled free</Link>
            </p>
          </div>
        </section>
        <section className="map-stage map-embed home-map" id="map">
          <AirMap heading="Places on the map" headingLevel={2} />
        </section>
      </div>
      <section className="section section-steps">
        <div className="wrap">
          <h2>Three steps to full tires</h2>
          <ol className="steps">
            <li>
              <span className="step-num">01</span>
              <h3>Search</h3>
              <p>Allow location or type a city or ZIP. Dots load for the area you are looking at.</p>
            </li>
            <li>
              <span className="step-num">02</span>
              <h3>Check</h3>
              <p>
                Green means confirmed free, gold and blue mean free by chain policy or state law, gray means
                unconfirmed. Tap a dot for the address and details.
              </p>
            </li>
            <li>
              <span className="step-num">03</span>
              <h3>Drive</h3>
              <p>Hit Directions to open your navigation app and head straight to the pump.</p>
            </li>
          </ol>
          <p><Link href="/map/#colors">What every dot color means</Link></p>
        </div>
      </section>
      <section className="section">
        <div className="wrap home-verify">
          <div>
            <h2>How a place is checked</h2>
            <p>
              Each card keeps the name, address, phone, and hours from the Google Maps listing, plus the date it was
              checked ({LAST_CHECKED}). Permanently closed businesses are left off. A temporarily closed place stays
              and says so.
            </p>
            <p>
              The label is not a visit from this morning. Call if the drive is long. A hose can be out of service even
              when the law or the chain policy says the air should be free.
            </p>
            <p>
              <Link href="/about/">Read how the directory is built</Link>
              {" · "}
              <Link href="/research/free-tire-air-report/">What our listings show about free air</Link>
            </p>
          </div>
          <div>
            <h2>What the labels mean</h2>
            <ul className="label-key">
              {Object.entries(AIR_STATUS).map(([key, status]) => (
                <li key={key}>
                  <i style={{ background: status.color }} />
                  <span>
                    <strong>{status.label}</strong>
                    {status.hint}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap">
          <AdSlot />
        </div>
      </section>
      <section className="section section-paper">
        <div className="wrap">
          <h2>Regions</h2>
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
          <h2>States with the most places</h2>
          <p>
            <Link href="/states/">Every state</Link>
          </p>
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
          <h2>Cities</h2>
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
          <h2>Chains</h2>
          <p>
            A chain page is the stores of that brand in this directory, not every location the company operates.{" "}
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
          <h2>From the blog</h2>
          <div className="guide-grid">
            {posts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}/`} className="guide-card">
                <strong>{post.title}</strong>
                <span>{post.description}</span>
              </Link>
            ))}
          </div>
          <p><Link href="/blog/">All blog posts</Link></p>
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
