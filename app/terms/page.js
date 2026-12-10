import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { pageMeta } from "../../lib/site";

const description =
  "Terms and disclaimer for Free Air for Tires Near Me. Listings can be out of date, legal summaries are not legal advice, and the site is provided as-is.";

export const metadata = pageMeta({
  title: "Terms and Disclaimer",
  description,
  path: "/terms/",
});

export default function TermsPage() {
  return (
    <section className="section">
      <div className="wrap prose">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/terms/", label: "Terms" }]} />
        <h1>Terms and disclaimer</h1>
        <p>Last updated December 10, 2026. By using this site you agree to these terms.</p>
        <h2>Listings are information, not a guarantee</h2>
        <p>
          Places are included because they appeared in a Google Maps export for free tire air, or because a cited
          company policy or statute describes free air for that kind of business. A listing can be wrong, closed for
          the afternoon, or missing a working hose. Hours, phone numbers, and ratings change. Check the source link
          on the card, and call the business if the trip is out of your way.
        </p>
        <h2>Not legal advice</h2>
        <p>
          The <Link href="/guides/california-free-air-law/">California</Link> and{" "}
          <Link href="/guides/connecticut-free-air-law/">Connecticut</Link> pages summarize public statutes and an
          official research report. They are not legal advice, not a substitute for the statute, and not a statement
          that a particular station is in compliance today. Read the linked official text before you rely on it.
        </p>
        <h2>No affiliation</h2>
        <p>
          Names of chains and agencies are used to identify them and to cite their pages. The site is not affiliated
          with, endorsed by, or sponsored by those companies or by Google. Trademarks belong to their owners.
        </p>
        <h2>Acceptable use</h2>
        <p>
          Do not use the site to scrape in a way that degrades it, to submit false locations, or to present a listing
          as an official inspection. Suggestions must be yours to send and must point at a public source.
        </p>
        <h2>Disclaimer of warranties and liability</h2>
        <p>
          The site is provided as-is and as available. To the fullest extent the law allows, we disclaim warranties of
          accuracy, fitness for a particular purpose, and non-infringement. We are not liable for a wasted trip, a
          damaged tire, a dispute with a station, or any other loss that results from using the directory or the
          guides. Some states do not allow certain disclaimers, so parts of this section may not apply to you.
        </p>
        <h2>Changes</h2>
        <p>
          Pages can be updated as the dataset grows. The check date on a listing is the date that record was prepared,
          not a promise of a later visit.
        </p>
      </div>
    </section>
  );
}
