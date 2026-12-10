import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { states } from "../../lib/catalog";
import { coveragePhrase } from "../../lib/directory";
import { LAST_CHECKED, pageMeta } from "../../lib/site";

const count = states.reduce((sum, state) => sum + state.locations.length, 0);
const description =
  "How Free Air for Tires Near Me is built: a Google Maps export via Outscraper, permanently closed places removed, and chain policies cited from the companies.";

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
          The primary file is the site owner’s Outscraper export of Google Maps places in the categories “Free Tire
          Air” and “Free Air For Tires.” The raw spreadsheet is not published. The site keeps a slim record: name,
          address, city, county, state, ZIP, coordinates, phone, website, rating, review count, hours, a photo link,
          category, the Google Maps link, and the place id. Photo URLs are hotlinked, not downloaded.
        </p>
        <p>
          Permanently closed businesses were removed. Temporarily closed places stay, with that status on the card.
          The check date on every listing is {LAST_CHECKED}. The current build has {count.toLocaleString("en-US")} places
          across {coveragePhrase()}. County is blank on most rows in the export, so the site does not publish county
          pages that would undercount a county. ZIP pages are limited to codes with at least three listings. Every
          listing also has its own page.
        </p>
        <p>
          Chain pages are separate. They describe a policy only when the company publishes it, and they link the
          source. Locations on those pages are the export rows whose names match that company, such as “Discount Tire”
          or “America’s Tire,” not every shop with a similar phrase in the name.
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
          The generator can also merge OpenStreetMap or chain-locator files later. Those records are labeled with
          their own source and deduped against this export.
        </p>
      </div>
    </section>
  );
}
