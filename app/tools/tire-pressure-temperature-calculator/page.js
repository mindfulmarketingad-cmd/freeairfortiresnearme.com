import Link from "next/link";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import PressureCalculator from "../../../components/PressureCalculator";
import { formatChecked } from "../../../lib/format";
import { ATM_PSI, pressureAt, TOOL_PATH, TOOL_PUBLISHED } from "../../../lib/pressure";
import { pageMeta, SITE, SITE_NAME } from "../../../lib/site";

const title = "Tire Pressure Temperature Calculator: PSI Change From Heat and Cold";
const description =
  "Free calculator: how much tire pressure changes when the temperature drops or rises, in °F or °C. Uses the ideal gas law, with a ready-made table for 30 to 44 PSI.";

export const metadata = pageMeta({ title, description, path: TOOL_PATH });

const SET_PSI = [30, 32, 35, 38, 40, 44];
const TEMPS = [90, 70, 50, 30, 10, -10];

const faqs = [
  {
    q: "How much does tire pressure change with temperature?",
    a: "About 1 PSI for every 10°F at typical car pressures. The calculator works it out exactly from the ideal gas law: a tire set to 35 PSI at 70°F reads about 31 PSI at 30°F, with no air lost.",
  },
  {
    q: "Should I add air when it gets cold?",
    a: "Yes, if the cold reading is below the pressure on your driver’s door placard. The placard pressure is meant to be read with cold tires, so fill to it on a cold morning before driving.",
  },
  {
    q: "Why does the calculator add 14.7 to the gauge reading?",
    a: "A tire gauge shows pressure above the air around it. The gas law works on absolute pressure, so the calculation adds about 14.7 PSI of sea-level air pressure, scales by the absolute temperature, then takes the 14.7 back off.",
  },
  {
    q: "Does driving change the reading too?",
    a: "Yes. Driving warms the tires and raises the reading for a while, which is why pressure should be checked cold, before the first drive of the day.",
  },
];

export default function CalculatorPage() {
  const embed = `<a href="${SITE}${TOOL_PATH}">Tire pressure temperature calculator</a> from ${SITE_NAME}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Tire pressure temperature calculator",
        url: `${SITE}${TOOL_PATH}`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        datePublished: TOOL_PUBLISHED,
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      },
    ],
  };

  return (
    <article className="section">
      <div className="wrap prose">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/guides/", label: "Guides" },
            { href: TOOL_PATH, label: "Pressure temperature calculator" },
          ]}
        />
        <header className="page-head">
          <p className="kicker">Free tool</p>
          <h1>Tire pressure temperature calculator</h1>
          <p className="updated-line">Published {formatChecked(TOOL_PUBLISHED)}.</p>
          <p className="lede">
            Enter the pressure on your gauge and the temperature now, then the temperature you expect. The calculator shows what the same tire will read, and what to set it to now so it reads right later.
          </p>
        </header>

        <PressureCalculator />

        <h2>Quick table: what a tire set at 70°F reads at other temperatures</h2>
        <p>Each row is a tire set to that pressure on a 70°F day, with no air added or lost.</p>
        <div className="table-scroll">
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Set at 70°F</th>
                {TEMPS.map((t) => (
                  <th key={t} scope="col">At {t}°F</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SET_PSI.map((p) => (
                <tr key={p}>
                  <th scope="row">{p} PSI</th>
                  {TEMPS.map((t) => (
                    <td key={t}>{pressureAt(p, 70, t).toFixed(1)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <AdSlot />

        <h2>How the calculation works</h2>
        <p>
          A tire holds a nearly fixed volume of air, so its pressure rises and falls with temperature, as the ideal gas law describes. The calculator converts the gauge reading to absolute pressure by adding {ATM_PSI} PSI, the air pressure at sea level, and converts °F to an absolute scale by adding 459.67. It scales the pressure by the ratio of the two absolute temperatures, then subtracts {ATM_PSI} to give a gauge reading again.
        </p>
        <p>
          The result is a calculation, not a measurement of any particular tire. Real tires stretch a little, and a tire sitting in the sun is warmer than the air around it. The numbers land close to the common rule of thumb of about 1 PSI for every 10°F.
        </p>
        <p>
          Your target is the cold pressure on the driver’s door placard, not the maximum printed on the sidewall. See <Link href="/guides/correct-tire-pressure/">correct tire pressure</Link> for how to find it, and <Link href="/blog/why-does-tire-pressure-drop-in-cold-weather/">why tire pressure drops in cold weather</Link> for the science in plain words.
        </p>

        <h2>Common questions</h2>
        {faqs.map((item) => (
          <section key={item.q} className="faq">
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </section>
        ))}

        <h2>Link to this calculator</h2>
        <p>You are welcome to link to this tool from a blog, a shop page or a class handout. Copy this code:</p>
        <pre className="embed-code"><code>{embed}</code></pre>

        <p className="method-note">
          Need air after the numbers? <Link href="/map/">Find free air for tires near you</Link> or read <Link href="/guides/gas-stations-with-free-air/">which gas stations have free air</Link>.
        </p>
        <JsonLd data={schema} />
      </div>
    </article>
  );
}
