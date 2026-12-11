import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { states } from "../../lib/catalog";
import { coveragePhrase } from "../../lib/directory";
import { sentenceJoin } from "../../lib/format";
import { LAST_CHECKED, pageMeta } from "../../lib/site";

const count = states.reduce((sum, state) => sum + state.locations.length, 0);
const description =
  "How Free Air for Tires Near Me is checked: Google Maps listings for free tire air, closed businesses removed, and chain policies cited from the companies.";

export const metadata = pageMeta({
  title: "About This Directory",
  description,
  path: "/about/",
});

export default function AboutPage() {
  return (
    <section className="section">
      <div className="wrap prose">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/about/", label: "About" }]} />
        <h1>About Free Air for Tires Near Me</h1>
        <p>
          This is a directory of places in the United States where a driver can get air for tires without paying a
          machine. It is independent. It is not run by a tire chain, a fuel brand, or a state agency.
        </p>
        <h2>Where the listings come from</h2>
        <p>
          Places come from Google Maps listings for free tire air. Each card keeps the name, address, city, state, ZIP,
          phone, hours, and a link back to the map listing. Photos stay on Google’s servers. Permanently closed
          businesses are left off. A temporarily closed place stays, and the card says so.
        </p>
        <p>
          The check date on every listing is {LAST_CHECKED}. This edition has {count.toLocaleString("en-US")} places
          across {sentenceJoin([coveragePhrase()])}
        </p>
        <p>
          Chain pages describe a free-air policy only when the company publishes one, and they link that page.
          The stores listed are the ones whose names match that company, such as “Discount Tire” or “America’s Tire,”
          not every shop with a similar phrase in the name.
        </p>
        <h2>What a listing does not mean</h2>
        <p>
          A Google Maps category is not a technician’s inspection from this morning. Hoses get vandalized, stores
          change hours, and a paid machine can sit next to a legal duty to turn it on. Use the note, and call if the
          trip is long. State-law sentences on a card describe the statute for that kind of station. They are not a
          finding that the inspector has been there.
        </p>
        <p>
          <Link href="/add-a-location/">Add a location</Link> if you have a public source for a place that is missing.
        </p>
      </div>
    </section>
  );
}
