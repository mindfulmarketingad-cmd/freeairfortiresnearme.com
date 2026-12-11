import Link from "next/link";
import AdSlot from "../../components/AdSlot";
import AirMap from "../../components/AirMap";
import JsonLd from "../../components/JsonLd";
import { AIR_STATUS } from "../../lib/brands";
import { brandList, cityList, locations, states } from "../../lib/catalog";
import { coveragePhrase, statusCounts } from "../../lib/directory";
import { LAST_CHECKED, MIN_INDEX, pageMeta, SITE, SITE_NAME } from "../../lib/site";

const title = "Free Air for Tires Near Me Map | Every Free Tire Pump";
const description =
  "Map of free air for tires near me. Every gas station and tire shop is its own dot, colored by whether the air is confirmed free, free by chain policy, or free by state law.";

export const metadata = pageMeta({
  title,
  description,
  path: "/map/",
});

/** What each dot color means, in the order a driver should trust it. */
const COLOR_GUIDE = {
  confirmed: {
    means:
      "The business’s own Google Maps listing says, in plain words, that the air or the tire pressure check is free. This is the strongest label in the directory because the claim comes from the place itself.",
    evidence: "A sentence in the listing such as “free air” or “free tire pressure check.”",
    action: "Drive there. If the machine still asks for coins, tell the cashier the listing says the air is free.",
  },
  chain: {
    means:
      "The place belongs to a chain that publishes a free-air or free pressure-check policy, such as Discount Tire, Les Schwab, QuikTrip, Costco, or Stewart’s Shops. The label comes from the company’s policy, not from this one store’s listing.",
    evidence: "The brand name matches a chain whose free-air policy is published on its own site.",
    action: "Expect free air. Some franchised or older stores can differ, so check the machine before you pay.",
  },
  law: {
    means:
      "A public gas station in California or Connecticut. Both states require fuel retailers to provide air. California requires it free for customers who buy fuel. Connecticut requires a free public compressor during open hours.",
    evidence: "The place is a public fuel retailer in a state with a free-air statute.",
    action: "In California, buy fuel and ask the cashier to switch the machine on for free. In Connecticut, the air should be free during open hours.",
  },
  tire: {
    means:
      "A tire shop. Most tire shops will check and top off your tire pressure at no charge during store hours, usually with staff doing the fill rather than a self-serve machine.",
    evidence: "The business is categorized as a tire shop or auto service center.",
    action: "Go during open hours and ask at the counter. A quick pressure top-off is usually free even if you did not buy the tires there.",
  },
  unconfirmed: {
    means:
      "The place is listed on Google Maps under free tire air, but its listing has no free-air sentence and it is not part of a chain with a published policy. The air may be free, coin-operated, or out of service.",
    evidence: "Only the Google Maps category. No sentence or policy backs it up yet.",
    action: "Call ahead if the drive is long, or pick a green, gold, or blue dot nearby instead.",
  },
  paid: {
    means:
      "The listing text says the air costs money, usually a coin or card machine. It is shown so you do not drive across town expecting free air.",
    evidence: "The listing describes paid or coin-operated air.",
    action: "Have quarters or a card ready, or choose a free dot nearby.",
  },
};

const faqs = [
  {
    q: "How do I find free air for tires near me on the map?",
    a: "Tap Use my location, or type a ZIP code, city, or state into the search box. The map moves to that area and the list on the right shows the nearest places first. Every place is its own dot, so you can see exactly where each air pump is.",
  },
  {
    q: "What do the dot colors mean?",
    a: "Green is confirmed free by the business’s own listing. Gold is a chain with a published free-air policy. Blue is a gas station in California or Connecticut, where state law requires free air. Black is a tire shop where staff usually check pressure for free. Gray is unconfirmed. Red is paid air.",
  },
  {
    q: "Which color should I trust the most?",
    a: "Green first, then gold and blue, then black. Green comes from the place’s own words, gold from a company policy, and blue from a state law. A black tire-shop dot is usually free but depends on store hours and staff. Gray and red are the least certain for free air.",
  },
  {
    q: "Why are some dots gray?",
    a: "Gray means the place is listed for free tire air on Google Maps but nothing else backs it up yet: no free-air sentence in the listing and no published chain policy. Many gray places do have free air, but call or check before a long drive.",
  },
  {
    q: "Can I show only free places?",
    a: "Yes. Use the filter next to the search box and pick Free only. That keeps green, gold, blue, and black dots and hides gray and red. You can also pick a single label, such as Free by state law.",
  },
  {
    q: "Is gas station air free everywhere in the United States?",
    a: "No. There is no federal rule. California and Connecticut have state laws that require free air at fuel retailers. Everywhere else it depends on the station or the chain, which is why the map labels each place.",
  },
  {
    q: "How current is the map?",
    a: `Listings were last checked ${LAST_CHECKED}. Permanently closed businesses are removed. A machine can still break between checks, so call if you are driving far.`,
  },
  {
    q: "A place on the map is wrong. How do I fix it?",
    a: "Open the dot, then tap Report. Tell us whether the air is free, paid, or out of service, and the listing is updated on the next check. You can also add a place that is missing.",
  },
];

export default function MapPage() {
  const counts = statusCounts(locations);
  const total = locations.length;
  const freeTotal = counts.confirmed + counts.chain + counts.law + counts.tire;
  const topStates = states.slice(0, 16);
  const topCities = states
    .flatMap((state) => cityList(state))
    .filter((city) => city.locations.length >= MIN_INDEX)
    .sort((a, b) => b.locations.length - a.locations.length)
    .slice(0, 24);
  const brands = brandList().slice(0, 10);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: title,
        url: `${SITE}/map/`,
        description,
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE },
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
      <section className="map-stage">
        <AirMap heading="Free Air for Tires Near Me" />
      </section>

      <section className="section">
        <div className="wrap intro-grid">
          <div className="prose">
            <p className="kicker">Interactive map</p>
            <h2>Every free air pump, one dot each</h2>
            <p>
              This map shows {total.toLocaleString("en-US")} places across {coveragePhrase()} where drivers look for
              air for their tires. Nothing is grouped or hidden behind a cluster: each gas station, travel center,
              and tire shop is its own dot, placed at its real address. {freeTotal.toLocaleString("en-US")} of them
              carry a free-air label backed by the business’s own listing, a published chain policy, a state law,
              or a tire shop’s usual free pressure check.
            </p>
            <p>
              Search a ZIP code, city, or state, or let the map use your location. The list beside the map follows
              whatever area is on screen and puts the closest places first, with directions, phone numbers, hours,
              and Google ratings.
            </p>
          </div>
          <dl className="stat-row">
            <div><dt>Places</dt><dd>{total.toLocaleString("en-US")}</dd></div>
            <div><dt>Free label</dt><dd>{freeTotal.toLocaleString("en-US")}</dd></div>
            <div><dt>States</dt><dd>{states.length}</dd></div>
            <div><dt>Checked</dt><dd>{LAST_CHECKED.replace(/,.*$/, "")}</dd></div>
          </dl>
        </div>
      </section>

      <section className="section section-paper" id="colors">
        <div className="wrap">
          <p className="kicker">Map key</p>
          <h2>What each dot color means</h2>
          <p className="lede">
            The color is the most important thing on the map. It tells you how sure we are that the air is free, and
            where that claim comes from. Here is every color, what puts a place in it, and what to do when you get
            there.
          </p>
          <div className="color-key">
            {Object.entries(AIR_STATUS).map(([key, status]) => {
              const guide = COLOR_GUIDE[key];
              return (
                <article key={key} className="color-card" style={{ "--status": status.color }}>
                  <header>
                    <i />
                    <h3>{status.label}</h3>
                    <span>{counts[key].toLocaleString("en-US")} places</span>
                  </header>
                  <p>{guide.means}</p>
                  <dl>
                    <div>
                      <dt>What puts it here</dt>
                      <dd>{guide.evidence}</dd>
                    </div>
                    <div>
                      <dt>What to do</dt>
                      <dd>{guide.action}</dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
          <p>
            The labels rank from most to least certain: green, then gold and blue, then black, then gray. Red is
            shown only so you can skip it. Pick <strong>Free only</strong> in the map filter to hide gray and red.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="kicker">How to use it</p>
          <h2>Find air in under a minute</h2>
          <ol className="steps">
            <li>
              <span className="step-num">01</span>
              <h3>Search</h3>
              <p>Tap Use my location, or type a ZIP code, a city like “Austin, TX,” or a state name.</p>
            </li>
            <li>
              <span className="step-num">02</span>
              <h3>Read the color</h3>
              <p>Hover a dot to see its name, tap it for the address, hours, rating, and label. Green, gold, and blue are your best bets.</p>
            </li>
            <li>
              <span className="step-num">03</span>
              <h3>Drive</h3>
              <p>Hit Directions to open your navigation app, or Call first if the drive is long.</p>
            </li>
          </ol>
          <AdSlot />
        </div>
      </section>

      <section className="section section-paper">
        <div className="wrap">
          <h2>Free air by state</h2>
          <p>
            Each state page lists every place in that state, grouped by city, with the same color labels as the map.{" "}
            <Link href="/states/">See all states</Link>.
          </p>
          <div className="state-grid">
            {topStates.map((state) => (
              <Link key={state.slug} href={`/states/${state.slug}/`} className="state-card">
                <strong>{state.name}</strong>
                <span>{state.locations.length.toLocaleString("en-US")} places</span>
              </Link>
            ))}
          </div>
          <h2 className="spaced">Cities with the most free air</h2>
          <div className="state-grid">
            {topCities.map((city) => (
              <Link key={`${city.stateSlug}-${city.slug}`} href={`/states/${city.stateSlug}/${city.slug}/`} className="state-card">
                <strong>{city.name}</strong>
                <span>{city.stateCode} · {city.locations.length} places</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap intro-grid">
          <div className="prose">
            <h2>Free air laws and chain policies</h2>
            <p>
              There is no federal law that makes gas station air free. Two states have their own rules.{" "}
              <Link href="/guides/california-free-air-law/">California</Link> requires service stations to give free
              air and water to customers who buy fuel, and to post a sign saying so.{" "}
              <Link href="/guides/connecticut-free-air-law/">Connecticut</Link> requires fuel retailers to keep a free
              air compressor working during open hours. Those stations show up blue on the map.
            </p>
            <p>
              Outside those states, free air depends on the business. Several chains publish a free-air or free
              pressure-check policy and show up gold. Tire shops, shown black, usually top off pressure at no charge.{" "}
              <Link href="/guides/why-some-air-pumps-charge/">Why some air pumps charge</Link> explains the rest.
            </p>
            <p>
              Before you fill up, check the number on the sticker inside the driver’s door, not the number on the tire.{" "}
              <Link href="/guides/correct-tire-pressure/">Correct tire pressure</Link> and{" "}
              <Link href="/guides/how-to-use-an-air-pump/">how to use an air pump</Link> walk through it.
            </p>
          </div>
          <div>
            <h3>Chains on the map</h3>
            <ul className="link-list">
              {brands.map((brand) => (
                <li key={brand.id}>
                  <Link href={`/chains/${brand.id}/`}>{brand.name}</Link>
                  <span>{brand.count}</span>
                </li>
              ))}
            </ul>
            <p><Link href="/chains/">All chains</Link></p>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="wrap prose">
          <h2>Map questions</h2>
          {faqs.map((faq) => (
            <article key={faq.q} className="faq">
              <h3>{faq.q}</h3>
              <p>{faq.a}</p>
            </article>
          ))}
          <p>
            Missing a place? <Link href="/add-a-location/">Add a location</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
